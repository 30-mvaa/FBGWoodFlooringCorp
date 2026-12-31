/* ==========================================================
   FBG Admin — módulo Contabilidad
   Deudas (cuentas por cobrar), pagos, dashboard, gráficos e historial por cliente.
   Los datos viven en Google Sheets (vía FBGStore). Los comprobantes se generan
   con el módulo existente «Comprobantes de servicio» (FBGReceipts).
   ========================================================== */
(function () {
  "use strict";

  var S = window.FBGStore;
  var $ = function (id) { return document.getElementById(id); };
  var panel = $("accountingPanel");
  var openBtn = $("openAccountingButton");
  var closeBtn = $("closeAccountingButton");
  var body = $("accBody");
  var tabsEl = $("accTabs");
  var formEl = $("accForm");

  if (!S || !panel || !openBtn || !closeBtn || !body || !tabsEl || !formEl) return;

  var T = S.util.T, esc = S.util.esc, fmt = S.util.fmt, uid = S.util.uid;

  var tab = "summary";
  var debtFilter = "all";
  var debtSearch = "";
  var clientQuery = "";
  var form = null;     // formulario abierto: { type, id, ... }

  // ---------- etiquetas ----------
  var DEBT_STATUS = {
    pending: ["Pendiente", "Pending"],
    partial: ["Pago parcial", "Partially paid"],
    paid: ["Pagada", "Paid"],
    overdue: ["Vencida", "Overdue"]
  };
  var EST_STATUS = {
    pending: ["Pendiente", "Pending"], sent: ["Enviado", "Sent"], approved: ["Aprobado", "Approved"],
    rejected: ["Rechazado", "Rejected"], expired: ["Vencido", "Expired"]
  };
  var METHOD = {
    cash: ["Efectivo", "Cash"], zelle: ["Zelle", "Zelle"], check: ["Cheque", "Check"],
    card: ["Tarjeta", "Card"], transfer: ["Transferencia", "Bank transfer"], other: ["Otro", "Other"]
  };
  function lbl(map, key) { var m = map[key] || map.other || [key, key]; return T(m[0], m[1]); }

  function debtView(d) { return d.balance > 0 && d.overdue ? "overdue" : d.status; }

  // ---------- ventana ----------
  function setModal(openIt) {
    var backdrop = $("modalBackdrop");
    if (backdrop) backdrop.classList.toggle("hidden", !openIt);
    document.body.classList.toggle("modal-open", openIt);
  }

  function openPanel() {
    ["receiptPanel", "budgetPanel"].forEach(function (id) { var p = $(id); if (p) p.classList.add("hidden"); });
    panel.classList.remove("hidden");
    panel.scrollTop = 0;
    setModal(true);
    render();
    S.refresh().catch(function () {});
  }

  function closePanel() {
    panel.classList.add("hidden");
    setModal(false);
    openBtn.focus({ preventScroll: true });
  }

  openBtn.addEventListener("click", openPanel);
  closeBtn.addEventListener("click", closePanel);
  S.syncBar($("accSync"));

  // ---------- helpers de cálculo ----------
  var round2 = function (n) { return Math.round(n * 100) / 100; };
  function sum(arr, fn) { return round2(arr.reduce(function (s, x) { return s + fn(x); }, 0)); }

  function metrics() {
    var st = S.state;
    var today = st.today || S.util.localDate();
    var month = today.slice(0, 7);
    var open = st.debts.filter(function (d) { return d.balance > 0; });
    return {
      totalDebts: sum(st.debts, function (d) { return d.total; }),
      collected: sum(st.payments, function (p) { return p.amount; }),
      pending: sum(open, function (d) { return d.balance; }),
      todayPayments: st.payments.filter(function (p) { return p.date === today; }),
      monthPayments: st.payments.filter(function (p) { return p.date.slice(0, 7) === month; }),
      pendingCount: open.length,
      paidCount: st.debts.filter(function (d) { return d.status === "paid"; }).length,
      overdueCount: open.filter(function (d) { return d.overdue; }).length,
      today: today
    };
  }

  function lastMonths(today, n) {
    var y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7));
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var mm = m - i, yy = y;
      while (mm < 1) { mm += 12; yy -= 1; }
      out.push(yy + "-" + String(mm).padStart(2, "0"));
    }
    return out;
  }

  function monthLabel(key) {
    var d = new Date(key + "-15T12:00:00");
    return d.toLocaleDateString(T("es-US", "en-US"), { month: "short" }).replace(".", "");
  }

  // ---------- gráficos SVG (sin librerías) ----------
  function niceMax(v) {
    if (v <= 0) return 100;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  }
  function short(v) { return v >= 1000 ? "$" + (v / 1000).toFixed(v % 1000 ? 1 : 0) + "k" : "$" + Math.round(v); }

  function chartFrame(maxV, inner, title) {
    var W = 560, H = 230, L = 46, R = 10, Tp = 14, B = 30;
    var grid = "";
    for (var i = 0; i <= 4; i++) {
      var y = Tp + (H - Tp - B) * (1 - i / 4);
      grid += '<line x1="' + L + '" y1="' + y + '" x2="' + (W - R) + '" y2="' + y + '" class="ch-grid"/>' +
        '<text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="ch-axis">' + short(maxV * i / 4) + "</text>";
    }
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(title) + '" class="chart">' + grid + inner(W, H, L, R, Tp, B) + "</svg>";
  }

  function barChart(items, title) {
    var maxV = niceMax(Math.max.apply(null, items.map(function (x) { return x.value; }).concat([0])));
    return chartFrame(maxV, function (W, H, L, R, Tp, B) {
      var plotW = W - L - R, plotH = H - Tp - B, slot = plotW / items.length, bw = Math.min(46, slot * 0.6), out = "";
      items.forEach(function (it, i) {
        var h = plotH * (it.value / maxV);
        var x = L + slot * i + (slot - bw) / 2;
        out += '<rect x="' + x + '" y="' + (Tp + plotH - h) + '" width="' + bw + '" height="' + Math.max(h, it.value > 0 ? 2 : 0) +
          '" rx="4" class="ch-bar"><title>' + esc(it.label + ": " + fmt(it.value)) + "</title></rect>";
        if (it.value > 0) out += '<text x="' + (x + bw / 2) + '" y="' + (Tp + plotH - h - 5) + '" text-anchor="middle" class="ch-val">' + short(it.value) + "</text>";
        out += '<text x="' + (x + bw / 2) + '" y="' + (H - 10) + '" text-anchor="middle" class="ch-axis">' + esc(it.label) + "</text>";
      });
      return out;
    }, title);
  }

  function lineChart(labels, series, title) {
    var all = [];
    series.forEach(function (s) { all = all.concat(s.values); });
    var maxV = niceMax(Math.max.apply(null, all.concat([0])));
    return chartFrame(maxV, function (W, H, L, R, Tp, B) {
      var plotW = W - L - R, plotH = H - Tp - B, step = labels.length > 1 ? plotW / (labels.length - 1) : 0, out = "";
      labels.forEach(function (lb, i) {
        out += '<text x="' + (L + step * i) + '" y="' + (H - 10) + '" text-anchor="middle" class="ch-axis">' + esc(lb) + "</text>";
      });
      series.forEach(function (s) {
        var pts = s.values.map(function (v, i) { return [L + step * i, Tp + plotH * (1 - v / maxV)]; });
        out += '<polyline fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round" points="' +
          pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '"/>';
        pts.forEach(function (p, i) {
          out += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="' + s.color + '"><title>' +
            esc(s.name + " · " + labels[i] + ": " + fmt(s.values[i])) + "</title></circle>";
        });
      });
      return out;
    }, title);
  }

  // ---------- pestañas ----------
  var TABS = [
    ["summary", "Resumen", "Summary"],
    ["payments", "Comprobantes", "Receipts"],
    ["estimates", "Presupuestos", "Estimates"],
    ["debts", "Deudas", "Debts"],
    ["clients", "Clientes", "Clients"]
  ];

  function renderTabs() {
    tabsEl.innerHTML = TABS.map(function (t) {
      return '<button type="button" role="tab" aria-selected="' + (tab === t[0]) + '" class="acc-tab' + (tab === t[0] ? " on" : "") +
        '" data-tab="' + t[0] + '">' + esc(T(t[1], t[2])) + "</button>";
    }).join("");
    $("accTitle").textContent = T("Contabilidad", "Accounting");
    $("accIntro").textContent = T("Comprobantes (lo cobrado), presupuestos (lo enviado) y deudas (lo que falta por pagar): cada uno por separado.", "Receipts (money collected), estimates (sent to customers) and debts (still unpaid): each one separate.");
    closeBtn.textContent = T("Volver", "Back");
  }

  tabsEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tab]");
    if (!b) return;
    tab = b.dataset.tab;
    closeForm();
    render();
  });

  // ---------- vistas ----------
  function sectionHead(title, note) {
    return '<h3 class="acc-sub sec">' + esc(title) + "</h3>" + (note ? '<p class="acc-hint sec-note">' + esc(note) + "</p>" : "");
  }

  function kpiGrid(items) {
    return '<div class="kpi-grid">' + items.map(function (k) {
      return '<div class="kpi ' + k[2] + '"><span>' + esc(k[0]) + "</span><strong>" + esc(k[1]) + "</strong>" + (k[3] ? "<small>" + esc(k[3]) + "</small>" : "") + "</div>";
    }).join("") + "</div>";
  }

  function viewSummary() {
    var m = metrics();
    var st = S.state;
    var months = lastMonths(m.today, 6);
    var income = months.map(function (k) {
      return { label: monthLabel(k), value: sum(st.payments.filter(function (p) { return p.date.slice(0, 7) === k; }), function (p) { return p.amount; }) };
    });

    var html = sectionHead(T("1. Comprobantes · lo que se cobró", "1. Receipts · money collected"),
      T("Cada comprobante que generas es un cobro.", "Every receipt you issue is a payment collected."));
    html += kpiGrid([
      [T("Cobrado hoy", "Collected today"), fmt(sum(m.todayPayments, function (p) { return p.amount; })), "", m.todayPayments.length + " " + T("comprobante(s)", "receipt(s)")],
      [T("Cobrado este mes", "Collected this month"), fmt(sum(m.monthPayments, function (p) { return p.amount; })), "", m.monthPayments.length + " " + T("comprobante(s)", "receipt(s)")],
      [T("Total cobrado", "Total collected"), fmt(m.collected), "ok", st.payments.length + " " + T("comprobante(s)", "receipt(s)")]
    ]);
    html += '<div class="chart-grid one"><figure class="chart-card"><figcaption>' + esc(T("Cobrado por mes (últimos 6 meses)", "Collected per month (last 6 months)")) + "</figcaption>" +
      barChart(income, T("Cobrado por mes", "Collected per month")) + "</figure></div>";

    html += sectionHead(T("2. Deudas · servicios que no se pagaron completos", "2. Debts · services not paid in full"),
      T("Solo incluye lo que un cliente todavía debe.", "Only what a customer still owes."));
    html += kpiGrid([
      [T("Falta por cobrar", "Still owed"), fmt(m.pending), "bad", m.pendingCount + " " + T("deuda(s) abierta(s)", "open debt(s)")],
      [T("Deudas vencidas", "Overdue debts"), String(m.overdueCount), "bad", ""],
      [T("Deudas pagadas", "Paid debts"), String(m.paidCount), "ok", ""]
    ]);

    var est = st.estimates;
    var byStatus = function (k) { return est.filter(function (e) { return (e.expired ? "expired" : e.status) === k; }).length; };
    html += sectionHead(T("3. Presupuestos · solo cotizaciones enviadas", "3. Estimates · quotes sent to customers"),
      T("No son dinero cobrado ni deuda.", "They are neither money collected nor debt."));
    html += kpiGrid([
      [T("Presupuestos hechos", "Estimates made"), String(est.length), "", ""],
      [T("Enviados / pendientes", "Sent / pending"), String(byStatus("sent") + byStatus("pending")), "warn", ""],
      [T("Aprobados", "Approved"), String(byStatus("approved")), "ok", ""],
      [T("Rechazados / vencidos", "Rejected / expired"), String(byStatus("rejected") + byStatus("expired")), "", ""]
    ]);

    if (!st.loaded) html += '<p class="hist-empty">' + esc(T("Cargando datos…", "Loading data…")) + "</p>";
    return html;
  }

  function badge(d) {
    var v = debtView(d);
    return '<span class="badge st-' + v + '">' + esc(lbl(DEBT_STATUS, v)) + "</span>";
  }

  function debtPayments(d) {
    return S.state.payments.filter(function (p) { return p.debtId === d.id; })
      .sort(function (a, b) { return (a.date + a.createdAt).localeCompare(b.date + b.createdAt); });
  }

  function payLabel(p, ps) {
    var i = ps.findIndex(function (x) { return x.id === p.id; });
    return i <= 0 ? T("Abono inicial", "Initial payment") : T("Abono ", "Payment ") + (i + 1);
  }

  function paidPct(d) { return d.total > 0 ? Math.max(0, Math.min(100, Math.round(d.paid / d.total * 100))) : 0; }

  function debtInfoHtml(d) {
    var ps = debtPayments(d);
    return "<strong>" + esc(T("Deuda registrada el ", "Debt registered on ")) + esc(d.createdDate) + "</strong> · " + esc(T("Vence ", "Due ")) + esc(d.dueDate) +
      "<br>" + esc(T("Valor total ", "Total ")) + "<strong>" + esc(fmt(d.total)) + "</strong> · " + esc(T("Abonado ", "Paid so far ")) + "<strong>" + esc(fmt(d.paid)) + "</strong> · " + esc(T("Falta ", "Remaining ")) + "<strong>" + esc(fmt(d.balance)) + "</strong>" +
      '<span class="debt-bar"><i style="width:' + paidPct(d) + '%"></i></span>' +
      (ps.length ? "<br>" + ps.map(function (p) { return esc(payLabel(p, ps)) + ": " + esc(fmt(p.amount)) + " (" + esc(p.date) + ")"; }).join("<br>") : "<br>" + esc(T("Sin abonos todavía", "No payments yet")));
  }

  function debtHistHtml(d) {
    var ps = debtPayments(d);
    if (!ps.length) return '<span class="c-hist"><small>' + esc(T("Sin abonos todavía", "No payments yet")) + "</small></span>";
    return '<details class="c-hist"><summary>' + esc(T("Abonos", "Payments")) + " (" + ps.length + ")</summary><ul>" +
      ps.map(function (p) { return "<li><em>" + esc(payLabel(p, ps)) + "</em><span>" + esc(p.date) + "</span><strong>" + esc(fmt(p.amount)) + "</strong><span>" + esc(lbl(METHOD, p.method)) + " · " + esc(p.receiptNo) + "</span></li>"; }).join("") + "</ul></details>";
  }

  function viewDebts() {
    var q = debtSearch.toLowerCase();
    var list = S.state.debts.filter(function (d) {
      if (debtFilter !== "all" && debtView(d) !== debtFilter) return false;
      if (q && (d.client + " " + d.concept + " " + d.refNumber).toLowerCase().indexOf(q) === -1) return false;
      return true;
    }).sort(function (a, b) { return (a.balance > 0 ? 0 : 1) - (b.balance > 0 ? 0 : 1) || a.dueDate.localeCompare(b.dueDate); });

    var opts = [["all", T("Todas", "All")], ["pending", lbl(DEBT_STATUS, "pending")], ["partial", lbl(DEBT_STATUS, "partial")],
      ["overdue", lbl(DEBT_STATUS, "overdue")], ["paid", lbl(DEBT_STATUS, "paid")]];

    var html = '<div class="acc-toolbar">' +
      '<select id="accDebtFilter" aria-label="' + esc(T("Filtrar por estado", "Filter by status")) + '">' +
      opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === debtFilter ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>" +
      '<input id="accDebtSearch" type="search" value="' + esc(debtSearch) + '" placeholder="' + esc(T("Buscar cliente, concepto o referencia", "Search customer, concept or reference")) + '">' +
      '<button type="button" class="primary" data-act="new-debt">' + esc(T("+ Nueva deuda", "+ New debt")) + "</button></div>";

    if (!list.length) {
      return html + '<p class="hist-empty">' + esc(S.state.loaded ? T("No hay deudas que coincidan.", "No debts match.") : T("Cargando datos…", "Loading data…")) + "</p>";
    }

    html += '<div class="acc-table" role="table">' +
      '<div class="acc-row head" role="row"><span>' + esc(T("Cliente / concepto", "Customer / concept")) + "</span><span>" + esc(T("Registrada / vence", "Registered / due")) +
      "</span><span>" + esc(T("Valor total", "Total")) + "</span><span>" + esc(T("Abonado", "Paid so far")) + "</span><span>" + esc(T("Falta", "Remaining")) +
      "</span><span>" + esc(T("Estado", "Status")) + "</span><span></span></div>";

    list.forEach(function (d) {
      html += '<div class="acc-row st-row-' + debtView(d) + '" role="row">' +
        '<span class="c-main" data-l="' + esc(T("Cliente", "Customer")) + '"><strong>' + esc(d.client) + "</strong><small>" + esc(d.concept) +
        (d.refNumber ? " · " + esc(d.refNumber) : "") + '</small><span class="debt-bar" title="' + paidPct(d) + '%"><i style="width:' + paidPct(d) + '%"></i></span></span>' +
        '<span data-l="' + esc(T("Registrada / vence", "Registered / due")) + '"><strong>' + esc(d.createdDate) + "</strong><small>" + esc(T("Vence ", "Due ")) + esc(d.dueDate) + "</small></span>" +
        '<span data-l="' + esc(T("Valor total", "Total")) + '"><strong>' + esc(fmt(d.total)) + "</strong></span>" +
        '<span data-l="' + esc(T("Abonado", "Paid so far")) + '" class="amt-paid">' + esc(fmt(d.paid)) + "<small>" + paidPct(d) + "%</small></span>" +
        '<span data-l="' + esc(T("Falta", "Remaining")) + '"><strong>' + esc(fmt(d.balance)) + "</strong></span>" +
        '<span data-l="' + esc(T("Estado", "Status")) + '">' + badge(d) + "</span>" +
        '<span class="c-act">' +
        (d.balance > 0 ? '<button type="button" class="primary" data-act="pay-debt" data-id="' + esc(d.id) + '">' + esc(T("Abonar", "Add payment")) + "</button>" : "") +
        "</span>" + debtHistHtml(d) + "</div>";
    });
    return html + "</div>";
  }

  function viewPayments() {
    var list = S.state.payments.slice().sort(function (a, b) { return (b.date + b.createdAt).localeCompare(a.date + a.createdAt); });
    var html = '<div class="acc-toolbar"><span class="acc-hint">' + esc(T("Comprobantes emitidos (cobros)", "Receipts issued (payments collected)")) + " · " + list.length + "</span>" +
      '<button type="button" class="primary" data-act="new-receipt">' + esc(T("+ Nuevo comprobante", "+ New receipt")) + "</button></div>";
    if (!list.length) return html + '<p class="hist-empty">' + esc(S.state.loaded ? T("Aún no has generado comprobantes.", "No receipts issued yet.") : T("Cargando datos…", "Loading data…")) + "</p>";

    html += '<div class="acc-table pay" role="table"><div class="acc-row head" role="row"><span>' + esc(T("Cliente / comprobante", "Customer / receipt")) + "</span><span>" +
      esc(T("Fecha", "Date")) + "</span><span>" + esc(T("Cobrado", "Collected")) + "</span><span>" + esc(T("Método", "Method")) + "</span><span>" +
      esc(T("Tipo", "Type")) + "</span><span></span></div>";
    list.forEach(function (p) {
      var d = p.debtId ? S.debtById(p.debtId) : null;
      html += '<div class="acc-row" role="row"><span class="c-main" data-l="' + esc(T("Cliente", "Customer")) + '"><strong>' + esc(p.client) + "</strong><small>" +
        esc(p.receiptNo) + (p.service ? " · " + esc(p.service) : "") + "</small></span>" +
        '<span data-l="' + esc(T("Fecha", "Date")) + '">' + esc(p.date) + "</span>" +
        '<span data-l="' + esc(T("Cobrado", "Collected")) + '"><strong>' + esc(fmt(p.amount)) + "</strong></span>" +
        '<span data-l="' + esc(T("Método", "Method")) + '">' + esc(lbl(METHOD, p.method)) + "</span>" +
        '<span data-l="' + esc(T("Tipo", "Type")) + '">' + (d ? esc(payLabel(p, debtPayments(d))) + " <small>" + esc(T("de una deuda", "on a debt")) + "</small>" : esc(T("Cobro directo", "Direct payment"))) + "</span>" +
        '<span class="c-act"><button type="button" class="secondary-action" data-act="receipt" data-id="' + esc(p.id) + '">' + esc(T("Ver / imprimir", "View / print")) + "</button></span></div>";
    });
    return html + "</div>";
  }

  var estFilter = "all", estSearch = "";
  function viewEstimates() {
    var q = estSearch.toLowerCase();
    var list = S.state.estimates.filter(function (e) {
      var v = e.expired ? "expired" : e.status;
      if (estFilter !== "all" && v !== estFilter) return false;
      if (q && (e.client + " " + e.number).toLowerCase().indexOf(q) === -1) return false;
      return true;
    }).sort(function (a, b) { return (b.date + b.createdAt).localeCompare(a.date + a.createdAt); });
    var opts = [["all", T("Todos", "All")]].concat(Object.keys(EST_STATUS).map(function (k) { return [k, lbl(EST_STATUS, k)]; }));
    var html = '<div class="acc-toolbar">' +
      '<select id="accEstFilter" aria-label="' + esc(T("Filtrar por estado", "Filter by status")) + '">' +
      opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === estFilter ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>" +
      '<input id="accEstSearch" type="search" value="' + esc(estSearch) + '" placeholder="' + esc(T("Buscar cliente o número", "Search customer or number")) + '">' +
      '<button type="button" class="primary" data-act="new-estimate">' + esc(T("+ Nuevo presupuesto", "+ New estimate")) + "</button></div>" +
      '<p class="acc-hint sec-note">' + esc(T("Los presupuestos solo se envían al cliente. No generan deuda ni cobro.", "Estimates are only sent to the customer. They create no debt or payment.")) + "</p>";
    if (!list.length) return html + '<p class="hist-empty">' + esc(S.state.loaded ? T("No hay presupuestos que coincidan.", "No estimates match.") : T("Cargando datos…", "Loading data…")) + "</p>";
    html += '<div class="acc-table est" role="table"><div class="acc-row head" role="row"><span>' + esc(T("Cliente / número", "Customer / number")) + "</span><span>" +
      esc(T("Fecha", "Date")) + "</span><span>" + esc(T("Válido hasta", "Valid until")) + "</span><span>" + esc(T("Total cotizado", "Quoted total")) + "</span><span>" + esc(T("Estado", "Status")) + "</span><span></span></div>";
    list.forEach(function (e) {
      var v = e.expired ? "expired" : e.status;
      html += '<div class="acc-row" role="row"><span class="c-main" data-l="' + esc(T("Cliente", "Customer")) + '"><strong>' + esc(e.client) + "</strong><small>" + esc(e.number) + "</small></span>" +
        '<span data-l="' + esc(T("Fecha", "Date")) + '">' + esc(e.date) + "</span>" +
        '<span data-l="' + esc(T("Válido hasta", "Valid until")) + '">' + esc(e.validUntil || "—") + "</span>" +
        '<span data-l="' + esc(T("Total cotizado", "Quoted total")) + '"><strong>' + esc(fmt(e.total)) + "</strong></span>" +
        '<span data-l="' + esc(T("Estado", "Status")) + '"><span class="badge st-' + v + '">' + esc(lbl(EST_STATUS, v)) + "</span></span>" +
        '<span class="c-act"><button type="button" class="secondary-action" data-act="open-est" data-id="' + esc(e.id) + '">' + esc(T("Abrir", "Open")) + "</button></span></div>";
    });
    return html + "</div>";
  }

  // ---------- clientes ----------
  function norm(s) { return String(s || "").trim().toLowerCase(); }

  function allClients() {
    var map = {};
    [S.state.estimates, S.state.debts, S.state.payments].forEach(function (arr) {
      arr.forEach(function (x) { if (x.client && !map[norm(x.client)]) map[norm(x.client)] = x.client; });
    });
    return Object.keys(map).sort().map(function (k) { return map[k]; });
  }

  function viewClients() {
    var clients = allClients();
    var html = '<div class="acc-toolbar"><input id="accClient" list="accClientList" type="search" value="' + esc(clientQuery) + '" placeholder="' +
      esc(T("Escribe o elige un cliente", "Type or choose a customer")) + '" autocomplete="off"><datalist id="accClientList">' +
      clients.map(function (c) { return '<option value="' + esc(c) + '">'; }).join("") + "</datalist></div>";

    var key = norm(clientQuery);
    if (!key) return html + '<p class="hist-empty">' + esc(T("Elige un cliente para ver su historial financiero.", "Choose a customer to see their financial history.")) + "</p>";

    var est = S.state.estimates.filter(function (e) { return norm(e.client) === key; });
    var debts = S.state.debts.filter(function (d) { return norm(d.client) === key; });
    var pays = S.state.payments.filter(function (p) { return norm(p.client) === key; });
    if (!est.length && !debts.length && !pays.length) {
      return html + '<p class="hist-empty">' + esc(T("No hay movimientos para ese cliente.", "No activity for that customer.")) + "</p>";
    }

    var collected = sum(pays, function (p) { return p.amount; });
    var owed = sum(debts, function (d) { return d.balance; });
    html += kpiGrid([
      [T("Comprobantes · cobrado", "Receipts · collected"), fmt(collected), "ok", pays.length + " " + T("comprobante(s)", "receipt(s)")],
      [T("Deudas · falta pagar", "Debts · still owed"), fmt(owed), owed > 0 ? "bad" : "ok", debts.length + " " + T("deuda(s)", "debt(s)")],
      [T("Presupuestos · hechos", "Estimates · made"), String(est.length), "", T("solo cotizaciones", "quotes only")]
    ]);

    html += sectionHead(T("Comprobantes (cobros)", "Receipts (payments)"), "");
    html += pays.length ? '<div class="acc-table hist" role="table">' + pays.slice().sort(function (a, b) { return (b.date + b.createdAt).localeCompare(a.date + a.createdAt); }).map(function (p) {
      return '<div class="acc-row" role="row"><span data-l="' + esc(T("Fecha", "Date")) + '">' + esc(p.date) + '</span><span class="c-main" data-l="' + esc(T("Comprobante", "Receipt")) +
        '"><strong>' + esc(p.receiptNo) + "</strong><small>" + esc(p.service || "") + " · " + esc(lbl(METHOD, p.method)) + "</small></span>" +
        '<span class="amt ok" data-l="' + esc(T("Cobrado", "Collected")) + '">' + esc(fmt(p.amount)) + "</span>" +
        '<span class="c-act"><button type="button" class="secondary-action" data-act="receipt" data-id="' + esc(p.id) + '">' + esc(T("Ver", "View")) + "</button></span></div>";
    }).join("") + "</div>" : '<p class="hist-empty">' + esc(T("Sin comprobantes.", "No receipts.")) + "</p>";

    html += sectionHead(T("Deudas", "Debts"), "");
    html += debts.length ? '<div class="acc-table hist" role="table">' + debts.map(function (d) {
      return '<div class="acc-row" role="row"><span data-l="' + esc(T("Registrada", "Registered")) + '">' + esc(d.createdDate) + '</span><span class="c-main" data-l="' + esc(T("Concepto", "Concept")) +
        '"><strong>' + esc(d.concept) + "</strong><small>" + esc(T("Total ", "Total ")) + esc(fmt(d.total)) + " · " + esc(T("Abonado ", "Paid ")) + esc(fmt(d.paid)) + "</small></span>" +
        '<span class="amt ' + (d.balance > 0 ? "warn" : "ok") + '" data-l="' + esc(T("Falta", "Remaining")) + '">' + esc(fmt(d.balance)) + "</span>" +
        '<span class="c-act">' + badge(d) + "</span></div>";
    }).join("") + "</div>" : '<p class="hist-empty">' + esc(T("Sin deudas.", "No debts.")) + "</p>";

    html += sectionHead(T("Presupuestos (solo cotizados)", "Estimates (quotes only)"), "");
    html += est.length ? '<div class="acc-table hist" role="table">' + est.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (e) {
      var v = e.expired ? "expired" : e.status;
      return '<div class="acc-row" role="row"><span data-l="' + esc(T("Fecha", "Date")) + '">' + esc(e.date) + '</span><span class="c-main" data-l="' + esc(T("Presupuesto", "Estimate")) +
        '"><strong>' + esc(e.number) + "</strong><small>" + esc(lbl(EST_STATUS, v)) + "</small></span>" +
        '<span class="amt" data-l="' + esc(T("Cotizado", "Quoted")) + '">' + esc(fmt(e.total)) + "</span>" +
        '<span class="c-act"><button type="button" class="secondary-action" data-act="open-est" data-id="' + esc(e.id) + '">' + esc(T("Abrir", "Open")) + "</button></span></div>";
    }).join("") + "</div>" : '<p class="hist-empty">' + esc(T("Sin presupuestos.", "No estimates.")) + "</p>";
    return html;
  }

  // ---------- formularios ----------
  function closeForm() { form = null; formEl.classList.add("hidden"); formEl.innerHTML = ""; }

  function field(id, label, input, full) {
    return '<div class="receipt-field' + (full ? " receipt-field-full" : "") + '"><label for="' + id + '">' + esc(label) + "</label>" + input + "</div>";
  }

  function openDebtForm(debt) {
    form = { type: "debt", id: debt ? debt.id : uid("D") };
    var linked = debt && debt.refType === "estimate";
    var today = S.state.today || S.util.localDate();
    var due = debt ? debt.dueDate : (function () { var d = new Date(today + "T12:00:00"); d.setDate(d.getDate() + 30); return d.toISOString().slice(0, 10); })();
    formEl.innerHTML = '<form id="debtForm" class="acc-form-inner"><h3>' + esc(debt ? T("Editar deuda", "Edit debt") : T("Nueva deuda", "New debt")) + "</h3>" +
      '<div class="receipt-fields-grid">' +
      field("fdClient", T("Cliente", "Customer"), '<input id="fdClient" required maxlength="120" value="' + esc(debt ? debt.client : "") + '"' + (linked ? " disabled" : "") + ">") +
      field("fdConcept", T("Concepto", "Concept"), '<input id="fdConcept" required maxlength="300" value="' + esc(debt ? debt.concept : "") + '">', true) +
      field("fdCreated", T("Fecha de registro", "Registration date"), '<input id="fdCreated" type="date" required value="' + esc(debt ? debt.createdDate : today) + '">') +
      field("fdDue", T("Fecha de vencimiento", "Due date"), '<input id="fdDue" type="date" required value="' + esc(due) + '">') +
      field("fdTotal", T("Valor total (USD)", "Total amount (USD)"), '<input id="fdTotal" type="number" min="0.01" step="0.01" inputmode="decimal" required value="' + (debt ? debt.total : "") + '"' + (linked ? " disabled" : "") + ">") +
      (debt ? "" :
        field("fdPaid", T("Abona ($)", "Down payment ($)"), '<input id="fdPaid" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00">') +
        field("fdMethod", T("Método del abono", "Payment method"), '<select id="fdMethod">' + Object.keys(METHOD).map(function (k) { return '<option value="' + k + '">' + esc(lbl(METHOD, k)) + "</option>"; }).join("") + "</select>")) +
      "</div>" + (linked ? '<p class="hist-note">' + esc(T("Cuenta generada desde un presupuesto: el cliente y el total no se pueden cambiar.", "Created from an estimate: customer and total cannot be changed.")) + "</p>" : "") +
      '<div class="receipt-actions"><button type="submit" class="primary">' + esc(T("Guardar deuda", "Save debt")) + '</button><button type="button" class="secondary-action" data-act="cancel-form">' + esc(T("Cancelar", "Cancel")) + "</button></div>" +
      '<p class="receipt-status" id="accFormStatus" role="status"></p></form>';
    formEl.classList.remove("hidden");
    formEl.scrollIntoView({ block: "nearest" });
    $("fdClient").focus({ preventScroll: true });
  }

  function openPaymentForm(debtId) {
    form = { type: "payment", id: uid("PAY"), done: null };
    var today = S.state.today || S.util.localDate();
    var open = S.state.debts.filter(function (d) { return d.balance > 0; }).sort(function (a, b) { return a.client.localeCompare(b.client); });
    var d0 = debtId ? S.debtById(debtId) : null;
    if (d0) {
      formEl.innerHTML = '<form id="payForm" class="acc-form-inner"><h3>' + esc(T("Abonar a la deuda", "Add a payment")) + "</h3>" +
        '<p class="hist-note"><strong>' + esc(d0.client) + "</strong> · " + esc(d0.concept) + "</p>" +
        '<p class="hist-note" id="fpInfo">' + debtInfoHtml(d0) + "</p>" +
        '<input type="hidden" id="fpDebt" value="' + esc(d0.id) + '"><input type="hidden" id="fpClient" value="' + esc(d0.client) + '"><input type="hidden" id="fpService" value="' + esc(d0.concept.slice(0, 160)) + '">' +
        '<div class="receipt-fields-grid">' +
        field("fpAmount", T("Valor a abonar (USD)", "Amount to pay (USD)"), '<input id="fpAmount" type="number" min="0.01" max="' + d0.balance + '" step="0.01" inputmode="decimal" required autofocus placeholder="0.00">' +
          '<button type="button" class="secondary-action" id="fpFull" data-act="pay-full">' + esc(T("Pagar saldo completo", "Pay full balance")) + "</button>", true) +
        "</div>" +
        '<details class="pay-more"><summary>' + esc(T("Más opciones (fecha, método, notas)", "More options (date, method, notes)")) + "</summary>" +
        '<div class="receipt-fields-grid">' +
        field("fpDate", T("Fecha de pago", "Payment date"), '<input id="fpDate" type="date" required value="' + esc(today) + '">') +
        field("fpMethod", T("Método de pago", "Payment method"), '<select id="fpMethod">' + Object.keys(METHOD).map(function (k) { return '<option value="' + k + '">' + esc(lbl(METHOD, k)) + "</option>"; }).join("") + "</select>") +
        field("fpNotes", T("Observaciones", "Notes"), '<textarea id="fpNotes" rows="2" maxlength="1000"></textarea>', true) +
        "</div></details>" +
        '<div class="receipt-actions"><button type="submit" class="primary" id="fpSubmit">' + esc(T("Abonar", "Add payment")) + '</button><button type="button" class="secondary-action" data-act="cancel-form">' + esc(T("Cancelar", "Cancel")) + "</button></div>" +
        '<p class="receipt-status" id="accFormStatus" role="status"></p></form>';
      formEl.classList.remove("hidden");
      formEl.scrollIntoView({ block: "nearest" });
      var fa = $("fpAmount"); if (fa) fa.focus({ preventScroll: true });
      return;
    }
    formEl.innerHTML = '<form id="payForm" class="acc-form-inner"><h3>' + esc(T("Registrar pago", "Record payment")) + "</h3>" +
      '<div class="receipt-fields-grid">' +
      field("fpDebt", T("Deuda relacionada", "Related debt"),
        '<select id="fpDebt"><option value="">' + esc(T("— Sin deuda (pago suelto) —", "— No debt (stand-alone payment) —")) + "</option>" +
        open.map(function (d) { return '<option value="' + esc(d.id) + '"' + (d0 && d0.id === d.id ? " selected" : "") + ">" + esc(d.client + " · " + d.concept.slice(0, 40) + " · " + T("saldo ", "balance ") + fmt(d.balance)) + "</option>"; }).join("") + "</select>", true) +
      field("fpClient", T("Cliente", "Customer"), '<input id="fpClient" required maxlength="120" value="' + esc(d0 ? d0.client : "") + '"' + (d0 ? " readonly" : "") + ">") +
      field("fpDate", T("Fecha de pago", "Payment date"), '<input id="fpDate" type="date" required value="' + esc(today) + '">') +
      field("fpAmount", T("Valor recibido (USD)", "Amount received (USD)"), '<input id="fpAmount" type="number" min="0.01" step="0.01" inputmode="decimal" required value="' + (d0 ? d0.balance.toFixed(2) : "") + '"' + (d0 ? ' max="' + d0.balance + '"' : "") + ">" +
        '<button type="button" class="secondary-action" id="fpFull" data-act="pay-full"' + (d0 ? "" : " hidden") + ">" + esc(T("Pagar saldo completo", "Pay full balance")) + "</button>") +
      field("fpMethod", T("Método de pago", "Payment method"), '<select id="fpMethod">' + Object.keys(METHOD).map(function (k) { return '<option value="' + k + '">' + esc(lbl(METHOD, k)) + "</option>"; }).join("") + "</select>") +
      field("fpService", T("Servicio o concepto del comprobante", "Service or receipt concept"), '<input id="fpService" required maxlength="160" value="' + esc(d0 ? d0.concept.slice(0, 160) : "") + '">', true) +
      field("fpNotes", T("Observaciones", "Notes"), '<textarea id="fpNotes" rows="2" maxlength="1000"></textarea>', true) +
      "</div>" +
      '<p class="hist-note" id="fpInfo">' + (d0 ? debtInfoHtml(d0) : "") + "</p>" +
      '<div class="receipt-actions"><button type="submit" class="primary" id="fpSubmit">' + esc(T("Registrar pago", "Record payment")) + '</button><button type="button" class="secondary-action" data-act="cancel-form">' + esc(T("Cancelar", "Cancel")) + "</button></div>" +
      '<p class="receipt-status" id="accFormStatus" role="status"></p></form>';
    formEl.classList.remove("hidden");
    formEl.scrollIntoView({ block: "nearest" });
  }

  function formStatus(msg, type) {
    var el = $("accFormStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "receipt-status" + (type ? " " + type : "");
  }

  formEl.addEventListener("change", function (e) {
    if (e.target.id !== "fpDebt") return;
    var d = e.target.value ? S.debtById(e.target.value) : null;
    var client = $("fpClient"), amount = $("fpAmount"), service = $("fpService");
    if (d) {
      client.value = d.client; client.readOnly = true;
      amount.max = String(d.balance); if (!amount.value) amount.value = d.balance.toFixed(2);
      if (!service.value) service.value = d.concept.slice(0, 160);
      $("fpInfo").innerHTML = debtInfoHtml(d); $("fpFull").hidden = false;
    } else {
      client.readOnly = false; amount.removeAttribute("max"); $("fpInfo").textContent = ""; $("fpFull").hidden = true;
    }
  });

  formEl.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!form) return;

    if (form.type === "debt") {
      var btn = e.target.querySelector("button[type=submit]");
      btn.disabled = true;
      formStatus(T("Guardando en Google Sheets…", "Saving to Google Sheets…"));
      var existing = S.debtById(form.id);
      var total = Number($("fdTotal").value);
      var paid0 = $("fdPaid") ? Number($("fdPaid").value || 0) : 0;
      if (paid0 < 0 || paid0 > total) {
        formStatus(T("El abono no puede ser mayor que el valor total.", "The down payment cannot exceed the total."), "error");
        btn.disabled = false; return;
      }
      try {
        await S.saveDebt({
          id: form.id, client: $("fdClient").value.trim(), concept: $("fdConcept").value.trim(), refNumber: existing ? existing.refNumber : "",
          createdDate: $("fdCreated").value, dueDate: $("fdDue").value, total: total
        });
      } catch (err) { formStatus(err.message, "error"); btn.disabled = false; return; }
      if (!(paid0 > 0)) { closeForm(); render(); return; }
      try {
        var pr = await S.recordPayment({
          id: form.payId || (form.payId = uid("PAY")), debtId: form.id, client: $("fdClient").value.trim(), date: $("fdCreated").value,
          amount: paid0, method: $("fdMethod").value, service: $("fdConcept").value.trim().slice(0, 160), notes: "", lang: S.util.lang()
        });
        formEl.innerHTML = '<div class="acc-done"><h3>' + esc(T("Deuda y abono registrados", "Debt and payment recorded")) + "</h3><p>" +
          esc(fmt(pr.payment.amount) + " · " + pr.payment.client + " · " + pr.payment.receiptNo) + "</p>" +
          (pr.debt ? "<p>" + esc(T("Saldo pendiente: ", "Outstanding balance: ") + fmt(pr.debt.balance)) + "</p>" : "") +
          '<div class="receipt-actions"><button type="button" class="primary" data-act="receipt" data-id="' + esc(pr.payment.id) + '">' +
          esc(T("Generar comprobante", "Generate receipt")) + "</button>" +
          (pr.debt && pr.debt.balance > 0 ? '<button type="button" class="secondary-action" data-act="pay-debt" data-id="' + esc(pr.debt.id) + '">' + esc(T("Registrar otro abono", "Record another payment")) + "</button>" : "") +
          '<button type="button" class="secondary-action" data-act="cancel-form">' + esc(T("Cerrar", "Close")) + "</button></div></div>";
        render();
      } catch (err2) {
        render();
        formStatus(T("La deuda se guardó, pero el abono no: ", "The debt was saved, but the payment was not: ") + err2.message + " " + T("Regístralo con el botón Abonar.", "Record it with the Add payment button."), "error");
        btn.disabled = false;
      }
      return;
    }

    if (form.type === "payment") {
      var sb = $("fpSubmit");
      sb.disabled = true;
      formStatus(T("Registrando pago…", "Recording payment…"));
      try {
        var res = await S.recordPayment({
          id: form.id, debtId: $("fpDebt").value, client: $("fpClient").value.trim(), date: $("fpDate").value,
          amount: Number($("fpAmount").value), method: $("fpMethod").value, service: $("fpService").value.trim(),
          notes: $("fpNotes").value.trim(), lang: S.util.lang()
        });
        form.done = res.payment;
        formEl.innerHTML = '<div class="acc-done"><h3>' + esc(T("Pago registrado", "Payment recorded")) + "</h3><p>" +
          esc(fmt(res.payment.amount) + " · " + res.payment.client + " · " + res.payment.receiptNo) + "</p>" +
          (res.debt ? '<p class="debt-result ' + (res.debt.balance > 0 ? "open" : "closed") + '">' + (res.debt.balance > 0
            ? esc(T("Sigue pendiente. Falta ", "Still open. Remaining ") + fmt(res.debt.balance) + " " + T("de ", "of ") + fmt(res.debt.total))
            : esc(T("✓ Deuda completada. Saldo $0.00", "✓ Debt paid in full. Balance $0.00"))) + "</p>" : "") +
          '<div class="receipt-actions"><button type="button" class="primary" data-act="receipt" data-id="' + esc(res.payment.id) + '">' +
          esc(T("Generar comprobante", "Generate receipt")) + "</button>" +
          (res.debt && res.debt.balance > 0 ? '<button type="button" class="primary" data-act="pay-debt" data-id="' + esc(res.debt.id) + '">' + esc(T("Registrar otro abono", "Record another payment")) + "</button>" : "") +
          '<button type="button" class="secondary-action" data-act="cancel-form">' + esc(T("Cerrar", "Close")) + "</button></div></div>";
        render();
      } catch (err) {
        // Con el mismo id, reintentar nunca duplica el pago
        formStatus(err.message, "error");
        sb.disabled = false;
      }
    }
  });

  // ---------- acciones ----------
  panel.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b || b.closest(".sync-bar")) return;
    var act = b.dataset.act, id = b.dataset.id;
    if (act === "new-debt") openDebtForm(null);
    else if (act === "edit-debt") openDebtForm(S.debtById(id));
    else if (act === "pay-debt") openPaymentForm(id);
    else if (act === "pay-full") { var dd = S.debtById($("fpDebt").value); if (dd) $("fpAmount").value = dd.balance.toFixed(2); }
    else if (act === "new-payment") openPaymentForm("");
    else if (act === "cancel-form") closeForm();
    else if (act === "open-est" && window.FBGBudgets) { closePanel(); window.FBGBudgets.open(id); }
    else if (act === "new-estimate") { closePanel(); var bb = document.getElementById("openBudgetButton"); if (bb) bb.click(); }
    else if (act === "new-receipt") { closePanel(); var rb = document.getElementById("openReceiptButton"); if (rb) rb.click(); }
    else if (act === "receipt" && window.FBGReceipts) { closePanel(); window.FBGReceipts.openForPayment(id); }
  });

  panel.addEventListener("input", function (e) {
    if (e.target.id === "accDebtSearch") { debtSearch = e.target.value; renderBody(); keepFocus("accDebtSearch"); }
    if (e.target.id === "accClient") { clientQuery = e.target.value; renderBody(); keepFocus("accClient"); }
    if (e.target.id === "accEstSearch") { estSearch = e.target.value; renderBody(); keepFocus("accEstSearch"); }
  });
  panel.addEventListener("change", function (e) {
    if (e.target.id === "accDebtFilter") { debtFilter = e.target.value; renderBody(); }
    if (e.target.id === "accEstFilter") { estFilter = e.target.value; renderBody(); }
  });

  function keepFocus(id) {
    var el = $(id);
    if (el) { el.focus({ preventScroll: true }); var v = el.value; el.value = ""; el.value = v; }
  }

  // ---------- render ----------
  function renderBody() {
    body.innerHTML = tab === "summary" ? viewSummary() : tab === "debts" ? viewDebts() : tab === "payments" ? viewPayments() : tab === "estimates" ? viewEstimates() : viewClients();
  }

  function render() {
    renderTabs();
    renderBody();
  }

  S.on(function () {
    if (panel.classList.contains("hidden")) return;
    // No se re-dibuja la lista mientras se escribe en un buscador (evita perder el foco)
    var a = document.activeElement;
    if (a && (a.id === "accDebtSearch" || a.id === "accClient" || a.id === "accEstSearch")) return;
    render();
  });
})();
