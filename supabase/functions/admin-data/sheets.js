// Cliente mínimo de Google Sheets (cuenta de servicio). Funciona en Deno (Supabase) y en Node 18+.
import { SHEETS } from "./core.js";

const SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const COLS = (title) => SHEETS[title];

function b64url(input) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToDer(pem) {
  const body = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bin = atob(body);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

export class SheetsError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function parseServiceAccount(raw) {
  let sa;
  try {
    sa = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    throw new SheetsError("GOOGLE_SERVICE_ACCOUNT_JSON no es un JSON válido.", 500);
  }
  if (!sa || !sa.client_email || !sa.private_key) {
    throw new SheetsError("La cuenta de servicio no tiene client_email o private_key.", 500);
  }
  return { client_email: sa.client_email, private_key: String(sa.private_key).replace(/\\n/g, "\n") };
}

export function createSheetsClient({ serviceAccount, spreadsheetId, fetchFn = fetch, now = () => Date.now() }) {
  if (!/^[A-Za-z0-9_-]{20,}$/.test(spreadsheetId || "")) {
    throw new SheetsError("GOOGLE_SHEET_ID no es válido.", 500);
  }
  const sa = parseServiceAccount(serviceAccount);
  let keyPromise = null;
  let token = null;
  let tokenExp = 0;
  let ready = false;

  function getKey() {
    keyPromise ??= crypto.subtle.importKey(
      "pkcs8", pemToDer(sa.private_key), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"],
    );
    return keyPromise;
  }

  async function accessToken() {
    if (token && now() < tokenExp - 60_000) return token;
    const iat = Math.floor(now() / 1000);
    const claim = { iss: sa.client_email, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat, exp: iat + 3600 };
    const unsigned = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." + b64url(JSON.stringify(claim));
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", await getKey(), new TextEncoder().encode(unsigned));
    const res = await fetchFn("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: unsigned + "." + b64url(sig),
      }),
    });
    if (!res.ok) throw new SheetsError("Google rechazó las credenciales de la cuenta de servicio.", 502);
    const data = await res.json();
    token = data.access_token;
    tokenExp = now() + (Number(data.expires_in) || 3600) * 1000;
    return token;
  }

  async function api(path, init = {}) {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}${path}`;
    const res = await fetchFn(url, {
      ...init,
      headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json", ...(init.headers || {}) },
    });
    if (!res.ok) {
      if (res.status === 403) throw new SheetsError("La cuenta de servicio no tiene permiso de editor sobre la hoja.", 502);
      if (res.status === 404) throw new SheetsError("No se encontró la hoja de Google. Revisa GOOGLE_SHEET_ID.", 502);
      if (res.status === 429) throw new SheetsError("Google Sheets limitó las solicitudes. Reintenta en un minuto.", 503);
      throw new SheetsError(`Google Sheets respondió ${res.status}.`, 502);
    }
    return res.json();
  }

  const range = (title, a1) => encodeURIComponent(`'${title}'!${a1}`);
  const rowValues = (title, obj) => COLS(title).map((c) => {
    const v = obj[c];
    return v === undefined || v === null ? "" : v;
  });

  async function ensure() {
    if (ready) return;
    const meta = await api("?fields=sheets.properties.title");
    const have = new Set((meta.sheets || []).map((s) => s.properties.title));
    const missing = Object.keys(SHEETS).filter((t) => !have.has(t));
    if (missing.length) {
      await api(":batchUpdate", {
        method: "POST",
        body: JSON.stringify({ requests: missing.map((title) => ({ addSheet: { properties: { title, gridProperties: { frozenRowCount: 1 } } } })) }),
      });
    }
    for (const title of Object.keys(SHEETS)) {
      const cols = COLS(title);
      const head = await api(`/values/${range(title, "A1:Z1")}`);
      const current = (head.values && head.values[0]) || [];
      if (current.length === 0) {
        await api(`/values/${range(title, "A1")}?valueInputOption=RAW`, {
          method: "PUT", body: JSON.stringify({ values: [cols] }),
        });
      } else if (cols.some((c, i) => current[i] !== c)) {
        throw new SheetsError(`Los encabezados de la hoja «${title}» no coinciden con el formato esperado.`, 500);
      }
    }
    ready = true;
  }

  return {
    ensure,
    async readAll(title) {
      const cols = COLS(title);
      const data = await api(`/values/${range(title, "A:Z")}?valueRenderOption=UNFORMATTED_VALUE`);
      const rows = data.values || [];
      return rows.slice(1).map((r, i) => {
        const obj = { _row: i + 2 };
        cols.forEach((c, idx) => { obj[c] = r[idx]; });
        return obj;
      });
    },
    async append(title, obj) {
      await api(`/values/${range(title, "A1")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
        method: "POST", body: JSON.stringify({ values: [rowValues(title, obj)] }),
      });
    },
    async update(title, rowNumber, obj) {
      if (!Number.isInteger(rowNumber) || rowNumber < 2) throw new SheetsError("Fila no válida.", 500);
      await api(`/values/${range(title, "A" + rowNumber)}?valueInputOption=RAW`, {
        method: "PUT", body: JSON.stringify({ values: [rowValues(title, obj)] }),
      });
    },
  };
}
