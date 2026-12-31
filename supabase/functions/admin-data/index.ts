import { withSupabase } from "npm:@supabase/server@^1";
import { createCore, HttpError } from "./core.js";
import { createSheetsClient, SheetsError } from "./sheets.js";

const ADMIN_EMAIL = "fbgwflooring@gmail.com";

function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Una sola instancia del cliente por ejecución de la función (reutiliza el token de Google).
let core: ReturnType<typeof createCore> | null = null;
function getCore() {
  if (core) return core;
  const raw = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
  const sheetId = Deno.env.get("GOOGLE_SHEET_ID");
  if (!raw || !sheetId) {
    throw new SheetsError("Falta configurar GOOGLE_SERVICE_ACCOUNT_JSON o GOOGLE_SHEET_ID en Supabase.", 503);
  }
  core = createCore(createSheetsClient({ serviceAccount: raw, spreadsheetId: sheetId }));
  return core;
}

export default {
  fetch: withSupabase(
    { auth: "publishable" },
    async (req, ctx) => {
      if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);

      try {
        const body = await req.json();
        const token = String(body.token || "").trim();
        if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) {
          return json({ error: "Sesión no válida." }, 401);
        }

        // La sesión se valida en el servidor en cada operación.
        const { data: session, error } = await ctx.supabaseAdmin
          .from("admin_sessions")
          .select("email")
          .eq("token_hash", await hashToken(token))
          .is("revoked_at", null)
          .gt("expires_at", new Date().toISOString())
          .maybeSingle();

        if (error) {
          console.error("Error consultando la sesión administrativa.");
          return json({ error: "No se pudo validar la sesión." }, 500);
        }
        if (!session || session.email !== ADMIN_EMAIL) {
          return json({ error: "Sesión vencida o inválida." }, 401);
        }

        const action = String(body.action || "");
        const result = await getCore().run(action, body.payload ?? {});
        return json({ ok: true, ...result });
      } catch (e) {
        if (e instanceof HttpError) return json({ error: e.message }, e.status);
        if (e instanceof SheetsError) {
          console.error("Google Sheets:", e.message);
          return json({ error: e.message }, e.status || 502);
        }
        console.error("Error interno en admin-data:", e);
        return json({ error: "Error interno del servicio." }, 500);
      }
    },
  ),
};
