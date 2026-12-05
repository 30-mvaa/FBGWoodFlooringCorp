import { withSupabase } from "npm:@supabase/server@^1";

function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export default {
  fetch: withSupabase(
    { auth: "publishable" },
    async (req, ctx) => {
      if (req.method !== "POST") {
        return json({ error: "Método no permitido." }, 405);
      }

      try {
        const body = await req.json();
        const token = String(body.token || "").trim();

        if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) {
          return json({ valid: false, error: "Sesión no válida." }, 401);
        }

        const tokenHash = await hashToken(token);
        const now = new Date().toISOString();

        if (body.revoke === true) {
          const { error } = await ctx.supabaseAdmin
            .from("admin_sessions")
            .update({ revoked_at: now })
            .eq("token_hash", tokenHash)
            .is("revoked_at", null);

          if (error) {
            console.error("No se pudo revocar la sesión.");
            return json({ error: "No se pudo cerrar la sesión." }, 500);
          }

          return json({ valid: false, revoked: true });
        }

        const { data: session, error } = await ctx.supabaseAdmin
          .from("admin_sessions")
          .select("id,email,expires_at")
          .eq("token_hash", tokenHash)
          .is("revoked_at", null)
          .gt("expires_at", now)
          .maybeSingle();

        if (error) {
          console.error("Error consultando la sesión administrativa.");
          return json({ error: "No se pudo validar la sesión." }, 500);
        }

        if (!session) {
      return json({ valid: false, error: "Sesión vencida o inválida." }, 401);
        }

        return json({
          valid: true,
          email: session.email,
          expiresAt: session.expires_at,
        });
      } catch (error) {
        console.error("Error interno validando sesión:", error);
        return json({ error: "Error interno del servicio." }, 500);
      }
    },
  ),
};
