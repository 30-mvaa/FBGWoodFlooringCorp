
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const ADMIN_EMAIL = "fbgwflooring@gmail.com";

function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

async function hashCode(code: string, secret: string) {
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

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return json({ error: "Solicitud no válida." }, 400);
        }

        // Respuesta genérica para no revelar qué correos están autorizados.
        const genericResponse = {
          success: true,
          message: "Si el correo está autorizado, recibirás un código.",
        };

        if (email !== ADMIN_EMAIL) {
          return json(genericResponse);
        }

        const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
        const telegramChatId = Deno.env.get("TELEGRAM_CHAT_ID");
        const hashSecret = Deno.env.get("OTP_HASH_SECRET");

        if (!telegramToken || !telegramChatId || !hashSecret || hashSecret.length < 32) {
          console.error("Falta configurar un secreto de autenticación válido.");
          return json({ error: "Servicio temporalmente no disponible." }, 500);
        }

        // Generar código aleatorio de seis dígitos.
        const random = new Uint32Array(1);
        crypto.getRandomValues(random);
        const code = String(random[0] % 1000000).padStart(6, "0");

        const codeHash = await hashCode(code, hashSecret);
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

        // Atomic database operation: rate-limit, invalidate previous challenges,
        // and insert the new challenge in one transaction.
        const { data: challengeId, error: createError } =
          await ctx.supabaseAdmin.rpc("create_admin_otp_challenge", {
            p_email: email,
            p_code_hash: codeHash,
            p_expires_at: expiresAt,
          });

        if (createError) {
          console.error("No se pudo registrar el código temporal.");
          return json({ error: "No se pudo procesar la solicitud." }, 500);
        }

        if (!challengeId) {
          return json({
            error: "Has solicitado demasiados códigos. Inténtalo más tarde.",
          }, 429);
        }

        // Enviar el código directamente al chat privado de Telegram.
        const telegramResponse = await fetch(
          `https://api.telegram.org/bot${telegramToken}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: telegramChatId,
              text:
                `FBG WOOD FLOORING CORP\n\n` +
                `Código de acceso administrativo: ${code}\n\n` +
                `Válido durante 5 minutos.\n` +
                `Si no solicitaste este acceso, ignora este mensaje.`,
            }),
          },
        );

        const telegramResult = await telegramResponse.json();

        if (!telegramResponse.ok || telegramResult.ok !== true) {
          // Eliminar el desafío que no pudo entregarse.
          await ctx.supabaseAdmin
            .from("admin_otp_challenges")
            .delete()
            .eq("email", email)
            .eq("code_hash", codeHash);

          console.error("Telegram no confirmó la entrega del mensaje.");
          return json({ error: "No se pudo enviar el código." }, 502);
        }

        return json(genericResponse);
      } catch (error) {
        console.error("Error interno al solicitar el código:", error);
        return json({ error: "Error interno del servicio." }, 500);
      }
    },
  ),
};
