const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS
  });
}

function clean(value, maxLength) {
  return String(value ?? "").trim().slice(0, maxLength);
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") {
    return json({ success: false, error: "Método no permitido." }, 405);
  }

  const origin = request.headers.get("Origin");
  // Browser form submissions must originate from this exact site origin.
  if (!origin || origin !== new URL(request.url).origin) {
    return json({ success: false, error: "Solicitud no válida." }, 403);
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ success: false, error: "Formato de solicitud no válido." }, 415);
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return json({ success: false, error: "No se pudo leer el formulario." }, 400);
  }

  if (rawBody.length > 12000) {
    return json({ success: false, error: "El mensaje es demasiado largo." }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json({ success: false, error: "No se pudo leer el formulario." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ success: false, error: "Los datos enviados no son válidos." }, 400);
  }

  // Honeypot: silently accept automated submissions without forwarding them.
  if (clean(body["bot-field"], 200)) {
    return json({ success: true });
  }

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 40);
  const email = clean(body.email, 160);
  const service = clean(body.service, 120);
  const message = clean(body.message, 2500);
  const language = body.lang === "es" ? "Español" : "English";

  if (!name || !phone || !service) {
    return json({
      success: false,
      error: "Completa tu nombre, teléfono y servicio."
    }, 400);
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ success: false, error: "El correo electrónico no es válido." }, 400);
  }

  const botToken = env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return json({
      success: false,
      error: "El formulario no está configurado todavía. Llámanos al +1 917-861-1492."
    }, 503);
  }

  const text = [
    "NEW WEBSITE INQUIRY — FBG WOOD FLOORING CORP.",
    "",
    `Language: ${language}`,
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email || "Not provided"}`,
    `Service: ${service}`,
    "",
    "Project details:",
    message || "Not provided"
  ].join("\n");

  try {
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          disable_web_page_preview: true
        }),
        signal: AbortSignal.timeout(8000)
      }
    );

    const telegramResult = await telegramResponse.json();

    if (!telegramResponse.ok || telegramResult.ok !== true) {
      return json({
        success: false,
        error: "No se pudo enviar tu solicitud. Llámanos al +1 917-861-1492."
      }, 502);
    }

    return json({ success: true });
  } catch {
    return json({
      success: false,
      error: "No se pudo enviar tu solicitud. Llámanos al +1 917-861-1492."
    }, 502);
  }
}
