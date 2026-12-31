// Prueba del cliente real de Google Sheets contra una API de Google simulada
// (verifica la firma RS256 del JWT, las URL, la creación de hojas y el ciclo completo con core.js).
import assert from "node:assert/strict";
import { generateKeyPairSync, createVerify } from "node:crypto";
import { createSheetsClient } from "./sheets.js";
import { createCore, SHEETS } from "./core.js";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs8", format: "pem" });
const sa = { client_email: "bot@proj.iam.gserviceaccount.com", private_key: pem };
const SHEET_ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789";

// Google simulado
const tabs = {};           // title -> array de filas (array de valores)
const log = [];
let tokenCalls = 0;
async function fakeFetch(url, init = {}) {
  url = String(url);
  const json = (obj, status = 200) => ({ ok: status < 400, status, json: async () => obj });
  if (url === "https://oauth2.googleapis.com/token") {
    tokenCalls++;
    const body = new URLSearchParams(String(init.body));
    assert.equal(body.get("grant_type"), "urn:ietf:params:oauth:grant-type:jwt-bearer");
    const [h, c, s] = body.get("assertion").split(".");
    const v = createVerify("RSA-SHA256"); v.update(h + "." + c);
    assert.ok(v.verify(publicKey, Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64")), "firma JWT inválida");
    const claim = JSON.parse(Buffer.from(c, "base64url").toString());
    assert.equal(claim.iss, sa.client_email);
    assert.equal(claim.scope, "https://www.googleapis.com/auth/spreadsheets");
    return json({ access_token: "tok-123", expires_in: 3600 });
  }
  assert.equal(init.headers.Authorization, "Bearer tok-123");
  const u = new URL(url);
  assert.ok(u.pathname.startsWith(`/v4/spreadsheets/${SHEET_ID}`), "ruta inesperada " + u.pathname);
  const rest = decodeURIComponent(u.pathname.slice(`/v4/spreadsheets/${SHEET_ID}`.length));
  log.push((init.method || "GET") + " " + rest + u.search);
  if (rest === "") return json({ sheets: Object.keys(tabs).map((title) => ({ properties: { title } })) });
  if (rest === ":batchUpdate") {
    for (const r of JSON.parse(init.body).requests) tabs[r.addSheet.properties.title] = [];
    return json({});
  }
  const m = rest.match(/^\/values\/'([^']+)'!(.+?)(:append)?$/);
  if (!m) return json({}, 400);
  const [, title, a1, isAppend] = m;
  if (!tabs[title]) return json({}, 400);
  if (isAppend) {
    assert.equal(u.searchParams.get("valueInputOption"), "RAW");
    tabs[title].push(...JSON.parse(init.body).values);
    return json({});
  }
  if ((init.method || "GET") === "PUT") {
    assert.equal(u.searchParams.get("valueInputOption"), "RAW");
    const row = Number(a1.match(/^A(\d+)$/)[1]);
    tabs[title][row - 1] = JSON.parse(init.body).values[0];
    return json({});
  }
  if (a1 === "A1:Z1") return json({ values: tabs[title][0] ? [tabs[title][0]] : undefined });
  if (a1 === "A:Z") return json({ values: tabs[title].map((r) => r.slice()) });
  return json({}, 400);
}

const gs = createSheetsClient({ serviceAccount: JSON.stringify(sa), spreadsheetId: SHEET_ID, fetchFn: fakeFetch });
const core = createCore(gs);

// Hoja vacía -> crea las 3 hojas con encabezados
let l = await core.run("list");
assert.deepEqual(Object.keys(tabs).sort(), ["Deudas", "Pagos", "Presupuestos"]);
for (const t of Object.keys(SHEETS)) assert.deepEqual(tabs[t][0], SHEETS[t]);
assert.deepEqual(l.estimates, []);
console.log("  ✓ crea las hojas Presupuestos, Deudas y Pagos con encabezados");

// Ciclo completo contra la API simulada
await core.run("saveEstimate", {
  id: "E-sheet0001", number: "P-100", client: "María =HYPERLINK(\"x\")", date: "2026-12-30", validUntil: "2027-01-30",
  description: "Piso", discount: 0,
  items: [{ category: "service", name: "Instalación", quantity: 100, price: 6 }],
});
await core.run("setEstimateStatus", { id: "E-sheet0001", status: "approved" });
const { debt } = await core.run("createDebtFromEstimate", { estimateId: "E-sheet0001", dueDate: "2027-01-20" });
assert.equal(debt.total, 600);
await core.run("recordPayment", { id: "PAY-sheet01", debtId: debt.id, date: "2026-12-31", amount: 250, method: "zelle", service: "Instalación" });
l = await core.run("list");
assert.equal(l.debts[0].paid, 250);
assert.equal(l.debts[0].balance, 350);
assert.equal(l.debts[0].status, "partial");
assert.equal(l.payments[0].receiptNo, "R-2026-0001");
console.log("  ✓ presupuesto → aprobado → deuda → pago parcial → saldo 350 (contra la API simulada)");

// Todo se guarda como RAW (una celda que empieza con "=" no se ejecuta como fórmula)
assert.ok(log.every((x) => !x.includes("USER_ENTERED")));
assert.equal(tabs.Presupuestos[1][2], 'María =HYPERLINK("x")');
console.log("  ✓ escritura RAW: texto con «=» no se interpreta como fórmula");

// Releer con una instancia nueva (otra ejecución de la función) devuelve lo mismo
const core2 = createCore(createSheetsClient({ serviceAccount: sa, spreadsheetId: SHEET_ID, fetchFn: fakeFetch }));
const l2 = await core2.run("list");
assert.equal(l2.debts[0].balance, 350);
assert.equal(l2.estimates[0].client, 'María =HYPERLINK("x")');
console.log("  ✓ una instancia nueva lee los mismos datos desde la hoja");

assert.equal(tokenCalls, 2, "el token se reutiliza dentro de la misma instancia");
console.log("  ✓ el token de Google se reutiliza (2 instancias = 2 solicitudes de token)");

// Encabezados manipulados -> se niega a escribir
tabs.Pagos[0][0] = "otra-cosa";
const bad = createCore(createSheetsClient({ serviceAccount: sa, spreadsheetId: SHEET_ID, fetchFn: fakeFetch }));
await assert.rejects(() => bad.run("list"), /encabezados/i);
console.log("  ✓ si alguien cambia los encabezados, se niega a escribir (protege los datos)");

// Errores de permiso
const denied = createSheetsClient({
  serviceAccount: sa, spreadsheetId: SHEET_ID,
  fetchFn: async (url, init) => String(url).includes("oauth2") ? fakeFetch(url, init) : { ok: false, status: 403, json: async () => ({}) },
});
await assert.rejects(() => denied.ensure(), /permiso de editor/);
console.log("  ✓ sin permiso de editor devuelve un mensaje claro");
console.log("\nCliente de Sheets: OK");
