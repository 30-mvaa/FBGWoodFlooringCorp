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
        "El servicio de autenticación no está configurado."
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
        "No se pudo conectar con el servidor. Verifica tu conexión."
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
        "Error del servidor. Código HTTP: " + response.status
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
        "El servicio de autenticación no está configurado.",
        "error"
      );
      return;
    }

    pendingEmail = emailInput.value.trim().toLowerCase();

    if (!pendingEmail) {
      message("Ingresa tu correo electrónico.", "error");
      return;
    }

    requestButton.disabled = true;
    requestButton.textContent = "Enviando…";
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
        "Si el correo está autorizado, recibirás un código temporal por Telegram.",
        "success"
      );

      codeInput.focus();

    } catch (error) {
      console.error("FBG Admin - Solicitud OTP:", error);

      message(
        error.message || "No se pudo solicitar el código.",
        "error"
      );

    } finally {
      requestButton.disabled = false;
      requestButton.textContent = "Enviar código a Telegram";
    }
  });

  // ==========================================
  // VERIFICAR CÓDIGO OTP
  // ==========================================

  otpForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!endpointReady()) {
      message(
        "El servicio de autenticación no está configurado.",
        "error"
      );
      return;
    }

    var code = codeInput.value.trim();

    if (!pendingEmail) {
      message(
        "Primero debes solicitar un código de acceso.",
        "error"
      );
      showEmailForm();
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      message(
        "Ingresa un código válido de seis dígitos.",
        "error"
      );
      return;
    }

    verifyButton.disabled = true;
    verifyButton.textContent = "Verificando…";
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
          "El servidor no devolvió una sesión válida."
        );
      }

      // Confirmar que el token realmente funciona
      var valid = await validateSession(
        result.sessionToken
      );

      if (!valid) {
        throw new Error(
          "No se pudo validar la sesión creada."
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
        error.message || "Código incorrecto o vencido.",
        "error"
      );

    } finally {
      verifyButton.disabled = false;
      verifyButton.textContent = "Verificar e ingresar";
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
    logoutButton.textContent = "Cerrando sesión…";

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
      logoutButton.textContent = "Cerrar sesión";

      message("Sesión cerrada.", "success");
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
        "No se pudo configurar la conexión de autenticación.",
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
          "Tu sesión expiró. Solicita un nuevo código.",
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
        "No se pudo comprobar tu sesión. Vuelve a iniciar sesión.",
        "error"
      );
    }
  }

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  showLogin();
  restoreSession();

})();
