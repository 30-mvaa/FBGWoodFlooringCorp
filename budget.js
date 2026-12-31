(function () {
  "use strict";

  var openButton = document.getElementById("openBudgetButton");
  var closeButton = document.getElementById("closeBudgetButton");
  var panel = document.getElementById("budgetPanel");
  var form = document.getElementById("budgetForm");
  var S = window.FBGStore;

  if (!openButton || !closeButton || !panel || !form || !S) {
    console.error("No se encontraron los elementos del módulo de presupuesto.");
    return;
  }

  var esc = S.util.esc;
  var fmt = S.util.fmt;
  var $ = function (id) { return document.getElementById(id); };

  var receiptPanel = $("receiptPanel");
  var itemsContainer = $("budgetItems");
  var addButton = $("addBudgetItem");
  var discountInput = $("budgetDiscount");
  var totalOutput = $("budgetTotal");
  var status = $("budgetStatus");
  var downloadButton = $("downloadBudgetButton");
  var shareButton = $("shareBudgetButton");
  var printButton = $("printBudgetButton");
  var saveButton = $("saveBudgetButton");
  var newButton = $("newBudgetButton");
  var languageSelect = $("budgetLanguage");
  var statusSelect = $("budgetStatusSelect");
  var numberInput = $("budgetNumber");
  var validInput = $("budgetValid");
  var dateInput = $("budgetDate");
  var historyList = $("budgetHistoryList");
  var historyFilter = $("budgetHistoryFilter");
  var historySearch = $("budgetHistorySearch");
  var banner = $("budgetEditBanner");

  if (!itemsContainer || !addButton || !discountInput || !totalOutput || !status ||
      !downloadButton || !shareButton || !languageSelect || !saveButton) {
    console.error("Faltan elementos obligatorios del formulario de presupuesto.");
    return;
  }

  var english = false;
  var lastPdf = null;
  var lastFilename = "";
  var editingId = null;        // null = presupuesto nuevo
  var locked = false;          // ya generó una cuenta por cobrar
  var numberAuto = true;
  var saving = false;

  // ---------- textos ----------
  function t(es, en) { return english ? en : es; }

  var STATUS = {
    pending:  ["Pendiente", "Pending"],
    sent:     ["Enviado", "Sent"],
    approved: ["Aprobado", "Approved"],
    rejected: ["Rechazado", "Rejected"],
    expired:  ["Vencido", "Expired"]
  };
  function statusLabel(key) { return english ? STATUS[key][1] : STATUS[key][0]; }

  var LABELS = {
    title:      ["Generador de presupuestos", "Estimate generator"],
    intro:      ["Crea, guarda y consulta presupuestos para tus clientes.", "Create, save and review estimates for your customers."],
    back:       ["Volver", "Back"],
    lang:       ["Idioma del presupuesto", "Estimate language"],
    client:     ["Cliente", "Customer"],
    date:       ["Fecha de elaboración", "Date prepared"],
    number:     ["Número de presupuesto", "Estimate number"],
    valid:      ["Válido hasta", "Valid until"],
    state:      ["Estado", "Status"],
    description:["Descripción del proyecto / servicio", "Project / service description"],
    items:      ["Servicios, materiales y costos", "Services, materials and costs"],
    add:        ["+ Agregar concepto", "+ Add item"],
    subService: ["Servicios", "Services"],
    subMaterial:["Materiales", "Materials"],
    subAdditional:["Costos adicionales", "Additional costs"],
    subtotal:   ["Subtotal", "Subtotal"],
    discount:   ["Descuento (USD, opcional)", "Discount (USD, optional)"],
    grandTotal: ["TOTAL USD", "TOTAL USD"],
    notes:      ["Observaciones", "Notes"],
    save:       ["Guardar presupuesto", "Save estimate"],
    generate:   ["Generar PDF", "Generate PDF"],
    download:   ["Descargar PDF", "Download PDF"],
    share:      ["Compartir PDF", "Share PDF"],
    print:      ["Imprimir", "Print"],
    fresh:      ["Nuevo presupuesto", "New estimate"],
    history:    ["Historial de presupuestos", "Estimate history"],
    search:     ["Buscar por cliente o número", "Search by customer or number"],
    all:        ["Todos los estados", "All statuses"],
    privacy:    ["Los presupuestos guardados se almacenan en tu hoja de Google Sheets «Presupuestos». Solo se accede con tu sesión.", "Saved estimates are stored in your Google Sheets «Presupuestos» sheet. Access requires your signed-in session."]
  };

  var CAT = {
    service:    { es: "Servicio", en: "Service", qty: ["Área (ft²)", "Area (sq ft)"], price: ["Precio por ft² (USD)", "Price per sq ft (USD)"] },
    material:   { es: "Material", en: "Material", qty: ["Cantidad", "Quantity"], price: ["Precio unitario (USD)", "Unit price (USD)"] },
    additional: { es: "Costo adicional", en: "Additional cost", qty: ["Cantidad", "Quantity"], price: ["Precio unitario (USD)", "Unit price (USD)"] }
  };

  function applyLabels() {
    panel.querySelectorAll("[data-bl]").forEach(function (el) {
      var l = LABELS[el.getAttribute("data-bl")];
      if (l) el.textContent = english ? l[1] : l[0];
    });
    historySearch.placeholder = t(LABELS.search[0], LABELS.search[1]);
    // opciones del filtro y del estado
    [historyFilter, statusSelect].forEach(function (sel) {
      if (!sel) return;
      Array.prototype.forEach.call(sel.options, function (o) {
        if (STATUS[o.value]) o.textContent = statusLabel(o.value);
        if (o.value === "all") o.textContent = t(LABELS.all[0], LABELS.all[1]);
      });
    });
    itemsContainer.querySelectorAll(".budget-item-row").forEach(refreshRowLabels);
  }

  function effectiveUnit(category, unitValue) {
    return category === "service" ? "ft2" : category === "material" ? (unitValue === "ft2" ? "ft2" : "unit") : "unit";
  }

  function refreshRowLabels(row) {
    var cat = row.querySelector(".budget-item-cat");
    var c = CAT[cat.value] || CAT.service;
    var unitSel = row.querySelector(".budget-item-unit");
    var isMat = cat.value === "material";
    unitSel.style.display = isMat ? "" : "none";
    row.classList.toggle("has-unit", isMat);
    unitSel.options[0].textContent = "ft²";
    unitSel.options[1].textContent = english ? "Unit" : "Unidad";
    unitSel.setAttribute("aria-label", t("Medida del material", "Material measure"));
    var inFt = effectiveUnit(cat.value, unitSel.value) === "ft2";
    Array.prototype.forEach.call(cat.options, function (o) { o.textContent = english ? CAT[o.value].en : CAT[o.value].es; });
    var name = row.querySelector(".budget-item-name");
    var qty = row.querySelector(".budget-item-qty");
    var price = row.querySelector(".budget-item-price");
    var ph = t("Descripción", "Description");
    name.placeholder = ph; name.setAttribute("aria-label", ph);
    var q = inFt ? t("Área (ft²)", "Area (sq ft)") : t("Cantidad", "Quantity");
    qty.placeholder = q; qty.setAttribute("aria-label", q);
    var p = inFt ? t("Precio por ft² (USD)", "Price per sq ft (USD)") : t("Precio unitario (USD)", "Unit price (USD)");
    price.placeholder = p; price.setAttribute("aria-label", p);
    cat.setAttribute("aria-label", t("Tipo de concepto", "Item type"));
    row.querySelector(".budget-remove-item").setAttribute("aria-label", t("Eliminar concepto", "Remove item"));
  }

  function updateLanguage() {
    english = languageSelect.value === "en";
    applyLabels();
    renderHistory();
    renderBanner();
  }

  function setStatus(message, type) {
    status.textContent = message || "";
    status.classList.toggle("error", type === "error");
    status.classList.toggle("success", type === "success");
  }

  function invalidate() { lastPdf = null; }

  // ---------- ventana ----------
  function setModal(openIt) {
    var backdrop = $("modalBackdrop");
    if (backdrop) backdrop.classList.toggle("hidden", !openIt);
    document.body.classList.toggle("modal-open", openIt);
  }

  function openPanel() {
    ["receiptPanel", "accountingPanel"].forEach(function (id) {
      var p = $(id); if (p) p.classList.add("hidden");
    });
    panel.classList.remove("hidden");
    panel.scrollTop = 0;
    setModal(true);
    S.refresh().then(function () { applyAutoNumber(); }).catch(function () {});
    $("budgetClient").focus({ preventScroll: true });
  }

  function closePanel() {
    panel.classList.add("hidden");
    setModal(false);
    openButton.focus({ preventScroll: true });
  }

  // ---------- conceptos ----------
  function addRow(values) {
    values = values || {};
    var row = document.createElement("div");
    row.className = "budget-item-row";

    var cat = document.createElement("select");
    cat.className = "budget-item-cat";
    ["service", "material", "additional"].forEach(function (k) {
      var o = document.createElement("option"); o.value = k; cat.appendChild(o);
    });
    cat.value = values.category || "service";

    var name = document.createElement("input");
    name.type = "text"; name.className = "budget-item-name"; name.maxLength = 180; name.required = true;
    name.value = values.name || "";

    var unit = document.createElement("select");
    unit.className = "budget-item-unit";
    ["ft2", "unit"].forEach(function (k) { var o = document.createElement("option"); o.value = k; unit.appendChild(o); });
    unit.value = values.unit === "ft2" || values.unit === "unit" ? values.unit : ((values.category || "service") === "service" ? "ft2" : "unit");

    var quantity = document.createElement("input");
    quantity.type = "number"; quantity.className = "budget-item-qty";
    quantity.min = "0.01"; quantity.step = "0.01"; quantity.required = true; quantity.inputMode = "decimal";
    quantity.value = values.quantity != null ? values.quantity : "1";

    var price = document.createElement("input");
    price.type = "number"; price.className = "budget-item-price";
    price.min = "0"; price.step = "0.01"; price.required = true; price.inputMode = "decimal";
    price.value = values.price != null ? values.price : "";

    var lineTotal = document.createElement("strong");
    lineTotal.className = "budget-item-total";
    lineTotal.textContent = "$0.00";

    var remove = document.createElement("button");
    remove.type = "button"; remove.className = "budget-remove-item"; remove.textContent = "×";

    cat.addEventListener("change", function () {
      // material: por defecto en ft² (se puede cambiar a unidad); costo adicional: unidad
      if (cat.value === "material") unit.value = "ft2";
      else if (cat.value === "additional") unit.value = "unit";
      else unit.value = "ft2";
    });

    [cat, name, unit, quantity, price].forEach(function (input) {
      input.addEventListener("input", function () { refreshRowLabels(row); calculate(); invalidate(); });
      input.addEventListener("change", function () { refreshRowLabels(row); calculate(); invalidate(); });
    });

    remove.addEventListener("click", function () {
      if (itemsContainer.children.length > 1) {
        row.remove();
      } else {
        name.value = ""; quantity.value = "1"; price.value = ""; cat.value = "service"; unit.value = "ft2";
        refreshRowLabels(row);
      }
      calculate(); invalidate();
    });

    row.append(cat, name, unit, quantity, price, lineTotal, remove);
    itemsContainer.appendChild(row);
    refreshRowLabels(row);
    calculate();
  }

  function r2(n) { return Math.round(n * 100) / 100; }

  function getData() {
    var items = Array.from(itemsContainer.querySelectorAll(".budget-item-row")).map(function (row) {
      var quantity = Number(row.querySelector(".budget-item-qty").value);
      var price = Number(row.querySelector(".budget-item-price").value);
      return {
        category: row.querySelector(".budget-item-cat").value,
        name: row.querySelector(".budget-item-name").value.trim(),
        unit: effectiveUnit(row.querySelector(".budget-item-cat").value, row.querySelector(".budget-item-unit").value),
        quantity: quantity,
        price: price,
        total: r2(quantity * price)
      };
    });

    function sum(cat) {
      return r2(items.filter(function (i) { return i.category === cat; })
        .reduce(function (s, i) { return s + (Number.isFinite(i.total) ? i.total : 0); }, 0));
    }

    var service = sum("service"), material = sum("material"), additional = sum("additional");
    var subtotal = r2(service + material + additional);
    var discount = r2(Number(discountInput.value) || 0);

    return {
      items: items, service: service, material: material, additional: additional,
      subtotal: subtotal, discount: discount, total: Math.max(0, r2(subtotal - discount))
    };
  }

  function calculate() {
    var data = getData();
    itemsContainer.querySelectorAll(".budget-item-row").forEach(function (row, i) {
      row.querySelector(".budget-item-total").textContent = fmt(data.items[i].total || 0);
    });
    $("budgetSubService").textContent = fmt(data.service);
    $("budgetSubMaterial").textContent = fmt(data.material);
    $("budgetSubAdditional").textContent = fmt(data.additional);
    $("budgetSubtotal").textContent = fmt(data.subtotal);
    totalOutput.textContent = fmt(data.total);
    return data;
  }

  function field(id) {
    var el = $(id);
    return el ? el.value.trim() : "";
  }

  function validateData(data) {
    if (!field("budgetClient") || !field("budgetDate") || !field("budgetNumber") || !field("budgetDescription")) {
      throw new Error(t("Completa cliente, fecha, número y descripción.", "Complete customer, date, estimate number and description."));
    }
    if (!data.items.length || data.items.some(function (item) {
      return !item.name || !Number.isFinite(item.quantity) || item.quantity <= 0 ||
        !Number.isFinite(item.price) || item.price < 0;
    })) {
      throw new Error(t("Completa correctamente todos los conceptos.", "Complete all items correctly."));
    }
    if (!(data.subtotal > 0)) {
      throw new Error(t("El presupuesto debe tener un importe mayor que cero.", "The estimate must have an amount greater than zero."));
    }
    if (!Number.isFinite(data.discount) || data.discount < 0) {
      throw new Error(t("El descuento no puede ser negativo.", "Discount cannot be negative."));
    }
    if (data.discount > data.subtotal) {
      throw new Error(t("El descuento no puede superar el subtotal.", "Discount cannot exceed the subtotal."));
    }
  }

  // ---------- número y fechas por defecto ----------
  function addDays(iso, days) {
    var d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + days);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function nextNumber() {
    var year = S.util.localDate().slice(0, 4);
    var max = 0;
    S.state.estimates.forEach(function (e) {
      var m = /^P-(\d{4})-(\d+)$/.exec(e.number || "");
      if (m && m[1] === year) max = Math.max(max, Number(m[2]));
    });
    if (!S.state.loaded) return "P-" + year + "-" + String(Math.floor(1000 + Math.random() * 9000));
    return "P-" + year + "-" + String(max + 1).padStart(4, "0");
  }

  function applyAutoNumber() {
    if (editingId || !numberAuto) return;
    numberInput.value = nextNumber();
  }

  // ---------- formulario nuevo / cargar ----------
  function setLocked(value) {
    locked = value;
    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.tagName === "BUTTON" || el === languageSelect) return;
      el.disabled = value;
    });
    addButton.disabled = value;
    itemsContainer.querySelectorAll(".budget-remove-item").forEach(function (b) { b.disabled = value; });
    saveButton.disabled = value;
    if (value) statusSelect.disabled = true;
  }

  function renderBanner() {
    if (!banner) return;
    if (!editingId) { banner.classList.add("hidden"); banner.textContent = ""; return; }
    var est = S.estimateById(editingId);
    banner.classList.remove("hidden");
    var txt = t("Editando presupuesto ", "Editing estimate ") + field("budgetNumber");
    if (locked && est) {
      txt += " — " + t("ya generó su cuenta por cobrar y está en solo lectura.", "it already generated its receivable and is read-only.");
    }
    banner.textContent = txt;
  }

  function resetForm() {
    editingId = null;
    numberAuto = true;
    setLocked(false);
    form.reset();
    languageSelect.value = english ? "en" : "es";
    itemsContainer.innerHTML = "";
    dateInput.value = S.util.localDate();
    validInput.value = addDays(dateInput.value, 30);
    statusSelect.value = "pending";
    discountInput.value = "0";
    addRow();
    applyAutoNumber();
    invalidate();
    updateLanguage();
    setStatus("");
    renderBanner();
    shareState();
  }

  function loadEstimate(est) {
    editingId = est.id;
    numberAuto = false;
    form.reset();
    setLocked(false);
    languageSelect.value = est.lang === "es" ? "es" : "en";
    english = languageSelect.value === "en";
    $("budgetClient").value = est.client;
    dateInput.value = est.date;
    numberInput.value = est.number;
    validInput.value = est.validUntil || "";
    $("budgetDescription").value = est.description;
    $("budgetNotes").value = est.notes || "";
    discountInput.value = est.discount || 0;
    statusSelect.value = est.status;
    itemsContainer.innerHTML = "";
    var items = [];
    try { items = JSON.parse(est.items || "[]"); } catch (e) {}
    if (!items.length) items = [{ category: "service", name: "", quantity: 1, price: "" }];
    items.forEach(addRow);
    calculate();
    invalidate();
    updateLanguage();
    if (est.debtId) setLocked(true);
    renderBanner();
    setStatus("");
    shareState();
    panel.scrollTop = 0;
  }

  function shareState() {
    var has = Boolean(editingId);
    if (newButton) newButton.classList.toggle("hidden", !has);
  }

  // ---------- guardar ----------
  function payload() {
    var data = calculate();
    validateData(data);
    return {
      id: editingId || S.util.uid("E"),
      number: field("budgetNumber"),
      client: field("budgetClient"),
      date: field("budgetDate"),
      validUntil: field("budgetValid"),
      status: statusSelect.value,
      lang: languageSelect.value,
      description: field("budgetDescription"),
      items: data.items.map(function (i) {
        return { category: i.category, name: i.name, unit: i.unit, quantity: i.quantity, price: i.price };
      }),
      discount: data.discount,
      notes: field("budgetNotes")
    };
  }

  async function save() {
    if (saving || locked) return null;
    var body;
    try { body = payload(); } catch (e) { setStatus(e.message, "error"); return null; }
    saving = true;
    saveButton.disabled = true;
    setStatus(t("Guardando en Google Sheets…", "Saving to Google Sheets…"));
    try {
      var res = await S.saveEstimate(body);
      editingId = body.id;
      numberAuto = false;
      renderBanner();
      shareState();
      setStatus(t("Presupuesto guardado.", "Estimate saved.") + " " + fmt(res.estimate.total), "success");
      return res.estimate;
    } catch (e) {
      if (e.queued) editingId = body.id;   // el reintento reutiliza el mismo id: no se duplica
      setStatus(e.message, "error");
      return null;
    } finally {
      saving = false;
      saveButton.disabled = locked;
    }
  }

  // ---------- PDF ----------
  function createPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error(t("No se pudo cargar jsPDF. Recarga la página e inténtalo de nuevo.", "Could not load jsPDF. Reload the page and try again."));
    }

    var data = calculate();
    validateData(data);

    var doc = new window.jspdf.jsPDF();
    var navy = [7, 20, 45];
    var blue = [0, 145, 230];
    var gold = [220, 174, 72];

    var client = field("budgetClient");
    var date = field("budgetDate");
    var number = field("budgetNumber");
    var valid = field("budgetValid");
    var description = field("budgetDescription");
    var notes = field("budgetNotes");

    var labels = english ? {
      header: "PROJECT ESTIMATE", number: "Estimate #: ", date: "Date: ", valid: "Valid until: ", client: "Prepared for: ",
      description: "Project description", item: "Description", area: "Qty / Area", price: "Unit price", total: "Total",
      service: "Services", material: "Materials", additional: "Additional costs",
      subtotal: "Subtotal:", discount: "Discount:", grandTotal: "TOTAL USD:", notes: "Notes", cont: "(continued)",
      footer: "FBG Wood Flooring Corp. | Thank you for your consideration."
    } : {
      header: "PRESUPUESTO DE PROYECTO", number: "Presupuesto N.º: ", date: "Fecha: ", valid: "Válido hasta: ", client: "Preparado para: ",
      description: "Descripción del proyecto", item: "Descripción", area: "Cant. / Área", price: "Precio unit.", total: "Total",
      service: "Servicios", material: "Materiales", additional: "Costos adicionales",
      subtotal: "Subtotal:", discount: "Descuento:", grandTotal: "TOTAL USD:", notes: "Observaciones", cont: "(continuación)",
      footer: "FBG Wood Flooring Corp. | Gracias por considerar nuestros servicios."
    };

    doc.setFillColor(navy[0], navy[1], navy[2]);
    doc.rect(0, 0, 210, 43, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("FBG WOOD FLOORING CORP.", 14, 19);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("2542 Bouck Ave, Bronx, New York 10469", 14, 25.5);
    doc.setFontSize(10);
    doc.text(labels.header, 14, 32);

    doc.setDrawColor(gold[0], gold[1], gold[2]);
    doc.setLineWidth(1);
    doc.line(14, 36, 196, 36);

    var y = 54;
    doc.setTextColor(35, 45, 60);
    doc.setFontSize(10);
    function pretty(iso) {
      return iso ? new Date(iso + "T12:00:00").toLocaleDateString(english ? "en-US" : "es-US",
        { year: "numeric", month: "long", day: "numeric" }) : iso;
    }
    doc.text(labels.number + number, 14, y);
    doc.text(labels.date + pretty(date), 14, y + 8);
    doc.text(labels.client + client, 14, y + 16);
    if (valid) {
      doc.text(labels.valid + pretty(valid), 14, y + 24);
      y += 8;
    }

    y += 30;
    doc.setFont("helvetica", "bold");
    doc.text(labels.description, 14, y);
    doc.setFont("helvetica", "normal");
    y += 7;

    var descriptionLines = doc.splitTextToSize(description, 180);
    doc.text(descriptionLines, 14, y);
    y += descriptionLines.length * 5 + 9;

    function tableHeader() {
      doc.setFillColor(blue[0], blue[1], blue[2]);
      doc.rect(14, y, 182, 10, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(labels.item, 17, y + 7);
      doc.text(labels.area, 108, y + 7);
      doc.text(labels.price, 140, y + 7);
      doc.text(labels.total, 177, y + 7);
      y += 16;
      doc.setTextColor(35, 45, 60);
      doc.setFont("helvetica", "normal");
    }

    if (y > 240) { doc.addPage(); y = 22; }
    tableHeader();

    [["service", labels.service], ["material", labels.material], ["additional", labels.additional]].forEach(function (g) {
      var rows = data.items.filter(function (i) { return i.category === g[0]; });
      if (!rows.length) return;

      if (y + 14 > 265) { doc.addPage(); y = 20; tableHeader(); }
      doc.setFillColor(232, 238, 248);
      doc.rect(14, y - 5, 182, 7, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(7, 20, 45);
      doc.text(g[1], 17, y);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(35, 45, 60);
      y += 8;

      rows.forEach(function (item) {
        var lines = doc.splitTextToSize(item.name, 85);
        var height = Math.max(8, lines.length * 5);
        if (y + height > 265) { doc.addPage(); y = 20; tableHeader(); }
        doc.setFontSize(10);
        doc.text(lines, 17, y);
        var ft = item.unit === "ft2" || (!item.unit && item.category === "service");
        doc.text(Number(item.quantity).toFixed(2) + (ft ? " ft\u00B2" : ""), 108, y);
        doc.text(fmt(item.price) + (ft ? "/ft\u00B2" : ""), 140, y);
        doc.text(fmt(item.total), 194, y, { align: "right" });
        y += height + 3;
      });
    });

    y += 4;
    if (y > 225) { doc.addPage(); y = 25; }

    doc.setDrawColor(190, 200, 215);
    doc.line(120, y, 196, y);
    y += 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    function line(label, value) {
      doc.text(label, 125, y);
      doc.text(value, 196, y, { align: "right" });
      y += 7;
    }
    if (data.service) line(labels.service + ":", fmt(data.service));
    if (data.material) line(labels.material + ":", fmt(data.material));
    if (data.additional) line(labels.additional + ":", fmt(data.additional));
    if (data.discount) {
      line(labels.subtotal, fmt(data.subtotal));
      line(labels.discount, "-" + fmt(data.discount));
    }
    y += 4;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(blue[0], blue[1], blue[2]);
    doc.text(labels.grandTotal, 125, y);
    doc.text(fmt(data.total), 196, y, { align: "right" });
    y += 15;

    if (notes) {
      if (y > 255) { doc.addPage(); y = 22; }
      doc.setTextColor(35, 45, 60);
      doc.setFontSize(10);
      doc.text(labels.notes, 14, y);
      doc.setFont("helvetica", "normal");
      y += 7;
      doc.splitTextToSize(notes, 180).forEach(function (l) {
        if (y > 278) { doc.addPage(); y = 20; }
        doc.text(l, 14, y);
        y += 5;
      });
    }

    var pages = doc.getNumberOfPages();
    for (var p = 1; p <= pages; p++) {
      doc.setPage(p);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(110, 120, 135);
      doc.text(labels.footer, 14, 287);
      doc.text("fbgwflooring@gmail.com  |  WhatsApp +1 (917) 861-1492", 196, 287, { align: "right" });
    }

    lastPdf = doc.output("blob");
    lastFilename = "FBG-Estimate-" + number.replace(/[^a-z0-9_-]/gi, "-") + ".pdf";
    return lastPdf;
  }

  function downloadPdf() {
    if (!lastPdf) createPdf();
    var url = URL.createObjectURL(lastPdf);
    var link = document.createElement("a");
    link.href = url;
    link.download = lastFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    setStatus(t("PDF del presupuesto generado y descargado.", "Estimate PDF generated and downloaded."), "success");
  }

  function printPdf() {
    if (!lastPdf) createPdf();
    var url = URL.createObjectURL(lastPdf);
    var frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    frame.src = url;
    var done = false;
    frame.onload = function () {
      if (done) return; done = true;
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch (e) {
        window.open(url, "_blank");
      }
      setTimeout(function () { frame.remove(); URL.revokeObjectURL(url); }, 60000);
    };
    document.body.appendChild(frame);
    // Respaldo para navegadores que no imprimen PDF dentro de un iframe
    setTimeout(function () { if (!done) { done = true; window.open(url, "_blank"); } }, 2500);
  }

  // ---------- historial ----------
  function effectiveStatus(e) { return e.expired ? "expired" : e.status; }

  function renderHistory() {
    if (!historyList) return;
    var filter = historyFilter.value;
    var q = historySearch.value.trim().toLowerCase();
    var list = S.state.estimates.filter(function (e) {
      if (filter !== "all" && effectiveStatus(e) !== filter) return false;
      if (q && (e.number + " " + e.client).toLowerCase().indexOf(q) === -1) return false;
      return true;
    }).sort(function (a, b) {
      return (b.date + b.createdAt).localeCompare(a.date + a.createdAt);
    });

    if (!list.length) {
      historyList.innerHTML = '<p class="hist-empty">' + esc(S.state.loaded
        ? t("No hay presupuestos que coincidan.", "No estimates match.")
        : t("Cargando historial…", "Loading history…")) + "</p>";
      return;
    }

    historyList.innerHTML = list.map(function (e) {
      var st = effectiveStatus(e);
      var opts = ["pending", "sent", "approved", "rejected"].map(function (k) {
        return '<option value="' + k + '"' + (k === e.status ? " selected" : "") + ">" + esc(statusLabel(k)) + "</option>";
      }).join("");
      var action = e.debtId ? '<span class="hist-note">' + esc(t("Presupuesto antiguo vinculado a una deuda (solo lectura).", "Older estimate linked to a debt (read-only).")) + "</span>" : "";
      return '<article class="hist-card" data-id="' + esc(e.id) + '">' +
        '<div class="hist-main"><strong>' + esc(e.number) + " · " + esc(e.client) + "</strong>" +
        "<span>" + esc(e.date) + " · " + esc(fmt(e.total)) + "</span></div>" +
        '<span class="badge st-' + st + '">' + esc(statusLabel(st)) + "</span>" +
        '<div class="hist-actions">' +
        '<button type="button" class="secondary-action" data-act="edit" data-id="' + esc(e.id) + '">' +
        esc(e.debtId ? t("Ver", "View") : t("Editar", "Edit")) + "</button>" +
        '<button type="button" class="secondary-action" data-act="pdf" data-id="' + esc(e.id) + '">PDF</button>' +
        (e.debtId ? "" : '<select class="hist-state" data-act="state" data-id="' + esc(e.id) + '" aria-label="' + esc(t("Cambiar estado", "Change status")) + '">' + opts + "</select>") +
        "</div>" + action + "</article>";
    }).join("");
  }

  historyList.addEventListener("click", async function (ev) {
    var btn = ev.target.closest("button[data-act]");
    if (!btn) return;
    var est = S.estimateById(btn.dataset.id);
    if (!est) return;
    if (btn.dataset.act === "edit") { loadEstimate(est); }
    if (btn.dataset.act === "pdf") {
      loadEstimate(est);
      try { createPdf(); downloadPdf(); } catch (e) { setStatus(e.message, "error"); }
    }
    if (btn.dataset.act === "debt") {
      var due = btn.parentElement.querySelector(".hist-due").value;
      btn.disabled = true;
      try {
        var r = await S.createDebtFromEstimate({ estimateId: est.id, dueDate: due });
        setStatus(r.existing
          ? t("Este presupuesto ya tenía su cuenta por cobrar (no se duplicó).", "This estimate already had its receivable (not duplicated).")
          : t("Cuenta por cobrar generada por ", "Receivable created for ") + fmt(r.debt.total) + ".", "success");
        if (editingId === est.id) { var fresh = S.estimateById(est.id); if (fresh) loadEstimate(fresh); }
      } catch (e) {
        setStatus(e.message, "error");
        btn.disabled = false;
      }
    }
  });

  historyList.addEventListener("change", async function (ev) {
    var sel = ev.target.closest("select[data-act='state']");
    if (!sel) return;
    try {
      await S.setEstimateStatus({ id: sel.dataset.id, status: sel.value });
      if (editingId === sel.dataset.id) statusSelect.value = sel.value;
      setStatus(t("Estado actualizado.", "Status updated."), "success");
    } catch (e) {
      setStatus(e.message, "error");
      renderHistory();
    }
  });

  historyFilter.addEventListener("change", renderHistory);
  historySearch.addEventListener("input", renderHistory);

  // Mantener el historial al día cuando cambian los datos
  S.on(function () {
    renderHistory();
    applyAutoNumber();
    if (editingId) {
      var cur = S.estimateById(editingId);
      if (cur && cur.debtId && !locked) { loadEstimate(cur); }
    }
  });
  S.syncBar($("budgetSync"));

  // ---------- eventos ----------
  languageSelect.addEventListener("change", function () {
    updateLanguage();
    invalidate();
    setStatus("");
  });

  openButton.addEventListener("click", openPanel);
  closeButton.addEventListener("click", closePanel);
  addButton.addEventListener("click", function () { addRow(); invalidate(); });
  discountInput.addEventListener("input", function () { calculate(); invalidate(); });
  numberInput.addEventListener("input", function () { numberAuto = false; });
  form.addEventListener("input", invalidate);
  saveButton.addEventListener("click", function () { save(); });
  if (newButton) newButton.addEventListener("click", resetForm);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    try {
      createPdf();
      downloadPdf();
    } catch (error) {
      setStatus(error.message || t("No se pudo generar el presupuesto.", "Could not generate the estimate."), "error");
    }
  });

  downloadButton.addEventListener("click", function () {
    try { downloadPdf(); } catch (error) {
      setStatus(error.message || t("No se pudo descargar el presupuesto.", "Could not download the estimate."), "error");
    }
  });

  if (printButton) {
    printButton.addEventListener("click", function () {
      try { printPdf(); } catch (error) {
        setStatus(error.message || t("No se pudo imprimir.", "Could not print."), "error");
      }
    });
  }

  shareButton.addEventListener("click", async function () {
    try {
      if (!lastPdf) createPdf();
      var file = new File([lastPdf], lastFilename, { type: "application/pdf" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "FBG Wood Flooring Corp. - Project Estimate" });
        setStatus(t("Presupuesto compartido correctamente.", "Estimate shared successfully."), "success");
      } else {
        downloadPdf();
        setStatus(t("Tu navegador no permite compartir archivos directamente. Se descargó el PDF.",
          "Your browser cannot share files directly. The PDF was downloaded instead."), "success");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setStatus(error.message || t("No se pudo compartir el presupuesto.", "Could not share the estimate."), "error");
      }
    }
  });

  // Puente para otros módulos (Contabilidad abre un presupuesto desde su referencia)
  window.FBGBudgets = {
    open: function (estimateId) {
      openPanel();
      var est = S.estimateById(estimateId);
      if (est) loadEstimate(est);
    }
  };

  // Inicio
  english = languageSelect.value === "en";
  resetForm();
})();
