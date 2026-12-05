import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "npm:@supabase/server@^1";

const ADMIN_EMAIL = "fbgwflooring@gmail.com";
const MAX_ATTEMPTS = 5;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

async function hashCode(code: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(code),
  );

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i++) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return difference === 0;
}

function createSessionToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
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
        const email = String(body.email || "").trim().toLowerCase();
        const code = String(body.code || "").trim();

       if (
          email !== ADMIN_EMAIL ||
          !/^\d{6}$/.test(code)
        ) {
          return json({ error: "Código incorrecto o vencido." }, 401);
        }

        const hashSecret = Deno.env.get("OTP_HASH_SECRET");

        if (!hashSecret || hashSecret.length < 32) {
          console.error("Falta un OTP_HASH_SECRET válido.");
          return json({ error: "Servicio temporalmente no disponible." }, 500);
        }

        const { data: challenge, error: challengeError } =
          await ctx.supabaseAdmin
            .from("admin_otp_challenges")
            .select("id,email,code_hash,expires_at,attempts")
            .eq("email", email)
            .is("consumed_at", null)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (challengeError) {
          console.error("Error consultando el código temporal.");
          return json({ error: "No se pudo verificar el código." }, 500);
        }

        if (!challenge) {
          return json({ error: "Código incorrecto o vencido." }, 401);
        }

        if (challenge.attempts >= MAX_ATTEMPTS) {
          return json({
            error: "Demasiados intentos. Solicita un nuevo código.",
          }, 429);
        }

        const now = new Date();

        if (new Date(challenge.expires_at).getTime() <= now.getTime()) {
          return json({ error: "El código ha vencido. Solicita otro." }, 401);
        }

        const submittedHash = await hashCode(code, hashSecret);

        if (!safeEqual(submittedHash, challenge.code_hash)) {
          const { data: recordedAttempts, error: attemptError } =
            await ctx.supabaseAdmin.rpc("increment_admin_otp_attempt", {
              p_challenge_id: challenge.id,
              p_max_attempts: MAX_ATTEMPTS,
            });

          if (attemptError) {
            console.error("No se pudo actualizar el contador de intentos.");
            return json({ error: "No se pudo verificar el código." }, 500);
          }

          if (recordedAttempts === null) {
            return json({
              error: "El código ya fue utilizado, venció o agotó sus intentos.",
            }, 429);
          }

          if (recordedAttempts >= MAX_ATTEMPTS) {
            return json({
              error: "Demasiados intentos. Solicita un nuevo código.",
            }, 429);
          }

          return json({ error: "Código incorrecto." }, 401);
        }

        const consumedAt = new Date().toISOString();

        const { data: consumed, error: consumeError } =
          await ctx.supabaseAdmin
            .from("admin_otp_challenges")
            .update({ consumed_at: consumedAt })
            .eq("id", challenge.id)
            .is("consumed_at", null)
            .gt("expires_at", consumedAt)
            .lt("attempts", MAX_ATTEMPTS)
            .select("id")
            .maybeSingle();

        if (consumeError || !consumed) {
          console.error("No se pudo consumir el código temporal.");
          return json({
            error: "El código ya fue utilizado o ha vencido.",
          }, 409);
        }

        const sessionToken = createSessionToken();
        const tokenHash = await hashToken(sessionToken);
        const expiresAt = new Date(
          Date.now() + SESSION_TTL_MS,
        ).toISOString();

        const { error: sessionError } = await ctx.supabaseAdmin
          .from("admin_sessions")
          .insert({
            email,
            token_hash: tokenHash,
            expires_at: expiresAt,
          });

        if (sessionError) {
          console.error("No se pudo crear la sesión administrativa.");
          return json({ error: "No se pudo crear la sesión." }, 500);
        }

        return json({
          verified: true,
          sessionToken,
          expiresAt,
        });
      } catch (error) {
        console.error("Error interno verificando OTP:", error);
        return json({ error: "Error interno del servicio." }, 500);
      }
    },
  ),
};
