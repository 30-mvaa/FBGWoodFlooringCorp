/* ==========================================================
   FBG Admin — capa de datos compartida (presupuestos, deudas, pagos)
   Habla con la Edge Function `admin-data`, que guarda todo en Google Sheets.
   No contiene credenciales: solo usa la URL/clave pública y el token de sesión.
   ========================================================== */
(function () {
  "use strict";

  var SESSION_KEY = "fbgAdminSession";
  var QUEUE_KEY = "fbgPendingOps";
  var LANG_KEY = "fbgAdminLang";
  var WRITES = { saveEstimate: 1, setEstimateStatus: 1, createDebtFromEstimate: 1, saveDebt: 1, recordPayment: 1 };

  var listeners = [];
  var state = {
    estimates: [], debts: [], payments: [],
    today: "", syncedAt: "",
    status: "idle",          // idle | syncing | ok | error
    message: "",
    loaded: false,
    pending: 0,
    authLost: false
  };

  // ---------- utilidades ----------
  function lang() {
    try { return localStorage.getItem(LANG_KEY) === "es" ? "es" : "en"; } catch (e) { return "en"; }
  }
  function T(es, en) { return lang() === "es" ? es : en; }

  function uid(prefix) {
    var bytes = new Uint8Array(9);
    (window.crypto || window.msCrypto).getRandomValues(bytes);
    var s = Array.prototype.map.call(bytes, function (b) { return b.toString(36).padStart(2, "0"); }).join("");
    return prefix + "-" + s.slice(0, 14);
  }

  function fmt(n) {
    var v = Number(n) || 0;
    return (v < 0 ? "-$" : "$") + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function localDate() {
    var now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---------- cola de operaciones pendientes (solo fallos de conexión) ----------
  function readQueue() {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch (e) { return []; }
  }
  function writeQueue(q) {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch (e) { /* sin almacenamiento */ }
    state.pending = q.length;
  }
  state.pending = readQueue().length;

  function emit() {
    listeners.slice().forEach(function (fn) { try { fn(state); } catch (e) { console.error(e); } });
  }
  function on(fn) { listeners.push(fn); }

  function setStatus(status, message) {
    state.status = status;
    state.message = message || "";
    emit();
  }

  // ---------- red ----------
  function endpoint() {
    var c = window.FBG_ADMIN_CONFIG || {};
    return c.supabaseUrl && c.supabaseAnonKey ? c : null;
  }

  function NetError(message) { var e = new Error(message); e.network = true; return e; }

  async function raw(action, payload) {
    var cfg = endpoint();
    if (!cfg) throw new Error(T("El servicio no está configurado.", "The service is not configured."));
    var token = "";
    try { token = sessionStorage.getItem(SESSION_KEY) || ""; } catch (e) {}
    if (!token) { state.authLost = true; throw Object.assign(new Error(T("Tu sesión venció. Vuelve a ingresar.", "Your session expired. Please sign in again.")), { auth: true }); }

    var res;
    try {
      res = await fetch(cfg.supabaseUrl + "/functions/v1/admin-data", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey },
        body: JSON.stringify({ token: token, action: action, payload: payload || {} })
      });
    } catch (e) {
      throw NetError(T("Sin conexión con el servidor.", "Could not reach the server."));
    }

    var data = {};
    try { data = await res.json(); } catch (e) {}
    if (res.status === 401) {
      state.authLost = true;
      throw Object.assign(new Error(T("Tu sesión venció. Vuelve a ingresar.", "Your session expired. Please sign in again.")), { auth: true });
    }
    if (!res.ok) {
      var err = new Error(data.error || T("Error del servidor.", "Server error.") + " (" + res.status + ")");
      err.http = res.status;
      throw err;
    }
    state.authLost = false;
    return data;
  }

  // ---------- API pública ----------
  async function refresh() {
    setStatus("syncing");
    try {
      var d = await raw("list");
      state.estimates = d.estimates || [];
      state.debts = d.debts || [];
      state.payments = d.payments || [];
      state.today = d.today || localDate();
      state.syncedAt = d.syncedAt || new Date().toISOString();
      state.loaded = true;
      setStatus("ok");
      return state;
    } catch (e) {
      setStatus("error", e.message);
      throw e;
    }
  }

  // Escritura: si no hay conexión, queda en cola (las operaciones son idempotentes por id) y se puede reintentar.
  async function write(action, payload, opts) {
    if (!WRITES[action]) throw new Error("Acción no válida.");
    setStatus("syncing");
    try {
      var d = await raw(action, payload);
      try { await refresh(); } catch (e) { /* los datos ya se guardaron; el refresco puede fallar sin perder nada */ }
      return d;
    } catch (e) {
      if (e.network) {
        var q = readQueue();
        // Permite fijar valores definitivos antes de encolar (p. ej. número de comprobante provisional).
        var queuedPayload = opts && opts.queuePatch ? opts.queuePatch(JSON.parse(JSON.stringify(payload))) : payload;
        q.push({ action: action, payload: queuedPayload, at: new Date().toISOString() });
        writeQueue(q);
        setStatus("error", e.message);
        var queued = new Error(T("Sin conexión. Quedó pendiente de sincronizar; podrás reintentar.", "No connection. It is queued and can be retried."));
        queued.queued = true;
        throw queued;
      }
      setStatus(e.auth ? "error" : "ok", e.auth ? e.message : "");
      throw e;
    }
  }

  var retrying = false;
  async function retry() {
    if (retrying) return { done: 0, failed: 0, left: state.pending };
    retrying = true;
    var done = 0, failed = 0;
    try {
      var q = readQueue();
      var rest = [];
      setStatus("syncing");
      for (var i = 0; i < q.length; i++) {
        try {
          await raw(q[i].action, q[i].payload);
          done++;
        } catch (e) {
          if (e.network || e.auth) { rest = q.slice(i); break; }
          failed++;   // rechazada por el servidor (p. ej. ya existía); se descarta
        }
      }
      writeQueue(rest);
      try { await refresh(); } catch (e) { setStatus("error", e.message); }
    } finally {
      retrying = false;
    }
    return { done: done, failed: failed, left: state.pending };
  }

  // Reintento automático al recuperar la conexión
  window.addEventListener("online", function () { if (state.pending) retry(); });

  // Cambio de idioma (el selector lo gestiona admin.js; avisamos a los módulos)
  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest(".lang-switch button")) {
      setTimeout(emit, 0);
    }
  });

  // ---------- consultas ----------
  function debtById(id) {
    for (var i = 0; i < state.debts.length; i++) if (state.debts[i].id === id) return state.debts[i];
    return null;
  }
  function estimateById(id) {
    for (var i = 0; i < state.estimates.length; i++) if (state.estimates[i].id === id) return state.estimates[i];
    return null;
  }
  function paymentById(id) {
    for (var i = 0; i < state.payments.length; i++) if (state.payments[i].id === id) return state.payments[i];
    return null;
  }


  // ---------- barra de sincronización (estado + reintentar) ----------
  function syncBar(el) {
    if (!el) return;
    function draw() {
      var st = state.status;
      var cls = st === "ok" ? "ok" : st === "syncing" ? "busy" : st === "error" ? "bad" : "idle";
      var text;
      if (st === "syncing") text = T("Sincronizando con Google Sheets…", "Syncing with Google Sheets…");
      else if (st === "ok") {
        var d = state.syncedAt ? new Date(state.syncedAt) : null;
        text = T("Sincronizado", "Synced") + (d ? " · " + d.toLocaleTimeString(lang() === "es" ? "es-US" : "en-US", { hour: "2-digit", minute: "2-digit" }) : "");
      } else if (st === "error") text = state.message || T("Error de sincronización", "Sync error");
      else text = T("Sin sincronizar aún", "Not synced yet");
      if (state.pending) text += " · " + state.pending + " " + T("pendiente(s)", "pending");
      var retry = st === "error" || state.pending > 0;
      el.className = "sync-bar " + cls;
      el.innerHTML = '<span class="sync-dot" aria-hidden="true"></span><span class="sync-text">' + esc(text) + "</span>" +
        (retry ? '<button type="button" class="sync-btn" data-act="sync-retry">' + T("Reintentar", "Retry") + "</button>" : "") +
        '<button type="button" class="sync-btn" data-act="sync-refresh" aria-label="' + T("Actualizar", "Refresh") + '">↻</button>';
    }
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (!b) return;
      if (b.dataset.act === "sync-retry") { (state.pending ? retry() : refresh()).catch(function () {}); }
      if (b.dataset.act === "sync-refresh") refresh().catch(function () {});
    });
    on(draw);
    draw();
  }

  window.FBGStore = {
    state: state, on: on, emit: emit,
    refresh: refresh, retry: retry,
    saveEstimate: function (p) { return write("saveEstimate", p); },
    setEstimateStatus: function (p) { return write("setEstimateStatus", p); },
    createDebtFromEstimate: function (p) { return write("createDebtFromEstimate", p); },
    saveDebt: function (p) { return write("saveDebt", p); },
    recordPayment: function (p, opts) { return write("recordPayment", p, opts); },
    syncBar: syncBar,
    debtById: debtById, estimateById: estimateById, paymentById: paymentById,
    util: { T: T, lang: lang, uid: uid, fmt: fmt, esc: esc, localDate: localDate }
  };
})();
