(function () {
  "use strict";

  // ==========================================
  // CONFIGURACIÓN
  // ==========================================

  var config = window.FBG_ADMIN_CONFIG || {};
  var SESSION_KEY = "fbgAdminSession";

  // Elementos del formulario
  var emailForm = document.getElementById("emailForm");
  var otpForm = document.getElementById("otpForm");
  var emailInput = document.getElementById("adminEmail");
  var codeInput = document.getElementById("otpCode");

  // Elementos de estado y botones
  var status = document.getElementById("status");
  var requestButton = document.getElementById("requestButton");
  var verifyButton = document.getElementById("verifyButton");
  var backButton = document.getElementById("backButton");
  var logoutButton = document.getElementById("logoutButton");

  // Contenedores
  var loginCard = document.getElementById("loginCard");
  var dashboard = document.getElementById("dashboard");

  var pendingEmail = "";

  // ==========================================
  // IDIOMA (ES / EN) — textos del panel
  // Los elementos HTML con data-i18n="clave" se traducen solos.
  // Los generadores (receipt.js / budget.js) siguen el mismo idioma.
  // ==========================================

  var LANG_KEY = "fbgAdminLang";
  var I18N = {
    es: {
      docTitle: "Acceso administrativo | FBG Wood Flooring Corp.",
      asideKicker: "Portal administrativo", asideCopy: "Comprobantes y presupuestos para tus clientes, en un solo lugar.",
      backSite: "← Volver al sitio web", eyebrow: "ÁREA PRIVADA", loginTitle: "Acceso administrativo",
      loginIntro: "Ingresa con el correo empresarial autorizado. Te enviaremos un código temporal a Telegram.",
      emailLabel: "Correo empresarial", emailPh: "correo@empresa.com", requestBtn: "Enviar código a Telegram",
      otpLabel: "Código de verificación", otpHint: "El código es temporal y solo puede utilizarse una vez.",
      verifyBtn: "Verificar e ingresar", changeEmail: "Cambiar correo", secNote: "Acceso restringido · Sesión protegida",
      dashTitle: "Panel administrativo", dashSub: "Centro de gestión del negocio", logout: "Cerrar sesión",
      verified: "Acceso verificado", verifiedSub: "La autenticación fue aceptada por el servidor.",
      m1Title: "Comprobantes de servicio", m1Text: "Crear un comprobante PDF en inglés o español y compartirlo con el cliente.",
      m2Title: "Realizar presupuesto", m2Text: "Crear presupuestos con servicios, materiales y precios.", openGen: "Abrir generador →", m3Title: "Contabilidad", m3Text: "Comprobantes cobrados, presupuestos enviados y deudas pendientes, por separado.", openAcc: "Abrir contabilidad →",
      rIntro: "Completa los datos del servicio para crear un PDF.", back: "Volver", rLang: "Idioma del comprobante",
      bLang: "Idioma del presupuesto",
      rPrivacy: "No guardamos los datos del cliente ni el comprobante en una base de datos. La traducción externa solo recibe los campos de trabajo realizado y descripción.",
      foot: "Presupuestos, deudas y pagos se guardan en tu hoja de Google Sheets. Los PDF se generan en este dispositivo.",
      notConfigured: "El servicio de autenticación no está configurado.", netError: "No se pudo conectar con el servidor. Verifica tu conexión.",
      serverError: "Error del servidor. Código HTTP: ", needEmail: "Ingresa tu correo electrónico.", sending: "Enviando…",
      codeSent: "Si el correo está autorizado, recibirás un código temporal por Telegram.", requestFail: "No se pudo solicitar el código.",
      needCodeFirst: "Primero debes solicitar un código de acceso.", badCode6: "Ingresa un código válido de seis dígitos.",
      verifying: "Verificando…", noSession: "El servidor no devolvió una sesión válida.", sessionInvalid: "No se pudo validar la sesión creada.",
      wrongCode: "Código incorrecto o vencido.", loggingOut: "Cerrando sesión…", loggedOut: "Sesión cerrada.",
      noAuthConfig: "No se pudo configurar la conexión de autenticación.", expired: "Tu sesión expiró. Solicita un nuevo código.",
      checkFail: "No se pudo comprobar tu sesión. Vuelve a iniciar sesión."
    },
    en: {
      docTitle: "Admin access | FBG Wood Flooring Corp.",
      asideKicker: "Admin portal", asideCopy: "Receipts and estimates for your customers, all in one place.",
      backSite: "← Back to website", eyebrow: "PRIVATE AREA", loginTitle: "Admin access",
      loginIntro: "Sign in with your authorized business email. We will send a temporary code to Telegram.",
      emailLabel: "Business email", emailPh: "email@company.com", requestBtn: "Send code to Telegram",
      otpLabel: "Verification code", otpHint: "The code is temporary and can only be used once.",
      verifyBtn: "Verify and sign in", changeEmail: "Change email", secNote: "Restricted access · Protected session",
      dashTitle: "Admin panel", dashSub: "Business management center", logout: "Sign out",
      verified: "Access verified", verifiedSub: "The server accepted your authentication.",
      m1Title: "Service receipts", m1Text: "Create a PDF receipt in English or Spanish and share it with the customer.",
      m2Title: "Create an estimate", m2Text: "Create estimates with services, materials and prices.", openGen: "Open generator →", m3Title: "Accounting", m3Text: "Receipts collected, estimates sent and debts still owed, kept separate.", openAcc: "Open accounting →",
      rIntro: "Fill in the service details to create a PDF.", back: "Back", rLang: "Receipt language",
      bLang: "Estimate language",
      rPrivacy: "We do not store customer data or the receipt in a database. The external translation only receives the work performed and description fields.",
      foot: "Estimates, debts and payments are stored in your Google Sheets. PDFs are generated on this device.",
      notConfigured: "The authentication service is not configured.", netError: "Could not reach the server. Check your connection.",
      serverError: "Server error. HTTP code: ", needEmail: "Enter your email address.", sending: "Sending…",
      codeSent: "If the email is authorized, you will receive a temporary code on Telegram.", requestFail: "Could not request the code.",
      needCodeFirst: "Request an access code first.", badCode6: "Enter a valid six-digit code.",
      verifying: "Verifying…", noSession: "The server did not return a valid session.", sessionInvalid: "The new session could not be validated.",
      wrongCode: "Incorrect or expired code.", loggingOut: "Signing out…", loggedOut: "Signed out.",
      noAuthConfig: "The authentication connection could not be set up.", expired: "Your session expired. Request a new code.",
      checkFail: "Could not verify your session. Please sign in again."
    }
  };

  // Idioma por defecto: INGLÉS (se cambia con el selector ES / EN y se recuerda)
  var lang = "en";
  try { lang = localStorage.getItem(LANG_KEY) === "es" ? "es" : "en"; } catch (e) {}

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.es[key] || key;
  }

  // Sincroniza el idioma de los generadores (PDF) con el del panel
  function syncGenerators() {
    ["receiptLanguage", "budgetLanguage"].forEach(function (id) {
      var sel = document.getElementById(id);
      if (sel && sel.value !== lang) {
        sel.value = lang;
        sel.dispatchEvent(new Event("change"));
      }
    });
  }

  function applyLang(fromUser) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph")));
    });
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (fromUser) { status.textContent = ""; syncGenerators(); }
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".lang-switch button");
    if (!b) return;
    lang = b.getAttribute("data-lang") === "en" ? "en" : "es";
    try { localStorage.setItem(LANG_KEY, lang); } catch (err) {}
    applyLang(true);
  });

  // receipt.js y budget.js cargan después (defer): se sincronizan al terminar de cargar
  document.addEventListener("DOMContentLoaded", function () { applyLang(false); syncGenerators(); });
  window.FBG_ADMIN_T = function () { return lang; };

  // ==========================================
  // VALIDACIÓN DE ELEMENTOS
  // ==========================================

  var requiredElements = [
    emailForm,
    otpForm,
    emailInput,
    codeInput,
    status,
    requestButton,
    verifyButton,
    backButton,
    logoutButton,
    loginCard,
    dashboard
  ];

  if (requiredElements.some(function (element) {
    return !element;
  })) {
    console.error(
      "FBG Admin: faltan elementos HTML necesarios para el panel."
    );
    return;
  }

  // ==========================================
  // MENSAJES
  // ==========================================

  function message(text, type) {
    status.textContent = text || "";
    status.className = "status" + (type ? " " + type : "");
  }

  // ==========================================
  // CONFIGURACIÓN DE SUPABASE
  // ==========================================

  function endpointReady() {
    return (
      /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(
        config.supabaseUrl || ""
      ) &&
      typeof config.supabaseAnonKey === "string" &&
      config.supabaseAnonKey.length > 20
    );
  }

  // ==========================================
  // LLAMADAS A EDGE FUNCTIONS
  // ==========================================

  async function callFunction(name, payload) {
    if (!endpointReady()) {
      throw new Error(
        t("notConfigured")
      );
    }

    var response;

    try {
      response = await fetch(
        config.supabaseUrl + "/functions/v1/" + name,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": config.supabaseAnonKey
          },
          body: JSON.stringify(payload)
        }
      );
    } catch (error) {
      throw new Error(
        t("netError")
      );
    }

    var data = {};

    try {
      data = await response.json();
    } catch (error) {
      data = {};
    }

    if (!response.ok) {
      throw new Error(
        data.error ||
        data.message ||
        t("serverError") + response.status
      );
    }

    return data;
  }

  // ==========================================
  // CONTROL DE PANTALLAS
  // ==========================================

  function showLogin() {
    dashboard.classList.add("hidden");
    loginCard.classList.remove("hidden");
  }

  function showDashboard() {
    loginCard.classList.add("hidden");
    dashboard.classList.remove("hidden");
  }

  function showEmailForm() {
    otpForm.classList.add("hidden");
    emailForm.classList.remove("hidden");
    codeInput.value = "";
    message("");
  }

  // ==========================================
  // VALIDACIÓN DE SESIÓN
  // ==========================================

  async function validateSession(token) {
    if (!token || typeof token !== "string") {
      return false;
    }

    var result = await callFunction(
      "admin-check-session",
      {
        token: token
      }
    );

    return result && result.valid === true;
  }

  // ==========================================
  // SOLICITAR CÓDIGO OTP
  // ==========================================

  emailForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!endpointReady()) {
      message(
        t("notConfigured"),
        "error"
      );
      return;
    }

    pendingEmail = emailInput.value.trim().toLowerCase();

    if (!pendingEmail) {
      message(t("needEmail"), "error");
      return;
    }

    requestButton.disabled = true;
    requestButton.textContent = t("sending");
    message("");

    try {
      await callFunction(
        "admin-request-otp",
        {
          email: pendingEmail
        }
      );

      emailForm.classList.add("hidden");
      otpForm.classList.remove("hidden");

      message(
        t("codeSent"),
        "success"
      );

      codeInput.focus();

    } catch (error) {
      console.error("FBG Admin - Solicitud OTP:", error);

      message(
        error.message || t("requestFail"),
        "error"
      );

    } finally {
      requestButton.disabled = false;
      requestButton.textContent = t("requestBtn");
    }
  });

  // ==========================================
  // VERIFICAR CÓDIGO OTP
  // ==========================================

  otpForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!endpointReady()) {
      message(
        t("notConfigured"),
        "error"
      );
      return;
    }

    var code = codeInput.value.trim();

    if (!pendingEmail) {
      message(
        t("needCodeFirst"),
        "error"
      );
      showEmailForm();
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      message(
        t("badCode6"),
        "error"
      );
      return;
    }

    verifyButton.disabled = true;
    verifyButton.textContent = t("verifying");
    message("");

    try {
      var result = await callFunction(
        "admin-verify-otp",
        {
          email: pendingEmail,
          code: code
        }
      );

      if (
        !result ||
        result.verified !== true ||
        typeof result.sessionToken !== "string" ||
        !result.sessionToken
      ) {
        throw new Error(
          t("noSession")
        );
      }

      // Confirmar que el token realmente funciona
      var valid = await validateSession(
        result.sessionToken
      );

      if (!valid) {
        throw new Error(
          t("sessionInvalid")
        );
      }

      // Guardar el token real de sesión
      sessionStorage.setItem(
        SESSION_KEY,
        result.sessionToken
      );

      codeInput.value = "";
      pendingEmail = "";

      showDashboard();
      message("");

    } catch (error) {
      console.error("FBG Admin - Verificación OTP:", error);

      message(
        error.message || t("wrongCode"),
        "error"
      );

    } finally {
      verifyButton.disabled = false;
      verifyButton.textContent = t("verifyBtn");
    }
  });

  // ==========================================
  // VOLVER AL FORMULARIO DE CORREO
  // ==========================================

  backButton.addEventListener("click", function () {
    showEmailForm();
    pendingEmail = "";
  });

  // ==========================================
  // CERRAR SESIÓN
  // ==========================================

  logoutButton.addEventListener("click", async function () {
    var token = sessionStorage.getItem(SESSION_KEY);

    logoutButton.disabled = true;
    logoutButton.textContent = t("loggingOut");

    try {
      if (token && endpointReady()) {
        await callFunction(
          "admin-check-session",
          {
            token: token,
            revoke: true
          }
        );
      }

    } catch (error) {
      console.error(
        "FBG Admin - Error al revocar sesión:",
        error
      );

    } finally {
      // Limpiar siempre la sesión del navegador
      sessionStorage.removeItem(SESSION_KEY);

      pendingEmail = "";
      codeInput.value = "";
      emailInput.value = "";

      dashboard.classList.add("hidden");
      loginCard.classList.remove("hidden");

      showEmailForm();

      logoutButton.disabled = false;
      logoutButton.textContent = t("logout");

      message(t("loggedOut"), "success");

      // Al cerrar sesión, volver a la página principal del sitio
      window.location.replace("index.html");
    }
  });

  // ==========================================
  // RESTAURAR SESIÓN AL RECARGAR LA PÁGINA
  // ==========================================

  async function restoreSession() {
    var token = sessionStorage.getItem(SESSION_KEY);

    if (!token) {
      showLogin();
      return;
    }

    if (!endpointReady()) {
      sessionStorage.removeItem(SESSION_KEY);
      showLogin();

      message(
        t("noAuthConfig"),
        "error"
      );

      return;
    }

    try {
      var valid = await validateSession(token);

      if (valid) {
        showDashboard();
        message("");
      } else {
        sessionStorage.removeItem(SESSION_KEY);
        showLogin();

        message(
          t("expired"),
          "error"
        );
      }

    } catch (error) {
      console.error(
        "FBG Admin - Restauración de sesión:",
        error
      );

      sessionStorage.removeItem(SESSION_KEY);
      showLogin();

      message(
        t("checkFail"),
        "error"
      );
    }
  }


  // ==========================================
  // VENTANAS FLOTANTES (módulos): cerrar con Esc o clic en el fondo
  // ==========================================

  function closeOpenModule() {
    var open = document.querySelector(".receipt-panel:not(.hidden)");
    if (!open) return;
    var btn = open.querySelector(".modal-close");
    if (btn) btn.click();
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeOpenModule();
  });

  var backdrop = document.getElementById("modalBackdrop");
  if (backdrop) backdrop.addEventListener("click", closeOpenModule);

  // Al cerrar sesión, cerrar cualquier módulo abierto
  logoutButton.addEventListener("click", closeOpenModule);

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  applyLang(false);
  showLogin();
  restoreSession();

})();
