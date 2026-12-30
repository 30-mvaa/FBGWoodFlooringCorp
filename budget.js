(function () {
  "use strict";

  var openButton = document.getElementById("openBudgetButton");
  var closeButton = document.getElementById("closeBudgetButton");
  var panel = document.getElementById("budgetPanel");
  var form = document.getElementById("budgetForm");

  if (!openButton || !closeButton || !panel || !form) {
    console.error("No se encontraron los elementos del módulo de presupuesto.");
    return;
  }

  var dashboard = document.getElementById("dashboard");
  var moduleGrid = document.querySelector(".receipt-module-grid");
  var receiptPanel = document.getElementById("receiptPanel");
  var itemsContainer = document.getElementById("budgetItems");
  var addButton = document.getElementById("addBudgetItem");
  var discountInput = document.getElementById("budgetDiscount");
  var subtotalOutput = document.getElementById("budgetSubtotal");
  var totalOutput = document.getElementById("budgetTotal");
  var status = document.getElementById("budgetStatus");
  var downloadButton = document.getElementById("downloadBudgetButton");
  var shareButton = document.getElementById("shareBudgetButton");
  var languageSelect = document.getElementById("budgetLanguage");
  var english = false;

  if (!itemsContainer || !addButton || !discountInput || !subtotalOutput ||
      !totalOutput || !status || !downloadButton || !shareButton || !languageSelect) {
    console.error("Faltan elementos obligatorios del formulario de presupuesto.");
    return;
  }

  var lastPdf = null;
  var lastFilename = "";

  var dateInput = document.getElementById("budgetDate");
  if (dateInput && !dateInput.value) {
    var today = new Date();
    dateInput.value = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 10);
  }

  function money(value) {
    return "$" + Number(value || 0).toFixed(2);
  }

  function setStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle("error", Boolean(isError));
  }

  function t(spanish, englishText) {
    return english ? englishText : spanish;
  }

  function updateLanguage() {
    english = Boolean(languageSelect && languageSelect.value === "en");
    var labels = {
      title: t("Generador de presupuestos", "Estimate generator"),
      intro: t("Prepara una cotización para tu cliente.", "Prepare a project estimate for your customer."),
      back: t("Volver", "Back"),
      client: t("Cliente", "Customer"),
      date: t("Fecha", "Date"),
      number: t("Número de presupuesto", "Estimate number"),
      description: t("Descripción del proyecto", "Project description"),
      items: t("Servicios y materiales", "Services and materials"),
      add: t("+ Agregar concepto", "+ Add item"),
      subtotal: t("Subtotal", "Subtotal"),
      discount: t("Descuento (USD)", "Discount (USD)"),
      grandTotal: t("TOTAL USD", "TOTAL USD"),
      notes: t("Notas y condiciones", "Notes and terms"),
      generate: t("Generar presupuesto PDF", "Generate estimate PDF"),
      download: t("Descargar PDF", "Download PDF"),
      share: t("Compartir PDF", "Share PDF"),
      privacy: t("Los datos se utilizan para generar el documento en este dispositivo. No se almacenan en una base de datos.", "Your information is used to generate this document on this device. It is not stored in a database."),
      itemPlaceholder: t("Servicio o material", "Service or material"),
      areaPlaceholder: t("Área en ft²", "Area in sq ft"),
      pricePlaceholder: t("Precio por ft² (USD)", "Price per sq ft (USD)")
    };

    panel.querySelector(".receipt-heading h2").textContent = labels.title;
    panel.querySelector(".receipt-heading p").textContent = labels.intro;
    closeButton.textContent = labels.back;
    document.querySelector('label[for="budgetClient"]').textContent = labels.client;
    document.querySelector('label[for="budgetDate"]').textContent = labels.date;
    document.querySelector('label[for="budgetNumber"]').textContent = labels.number;
    document.querySelector('label[for="budgetDescription"]').textContent = labels.description;
    panel.querySelector(".budget-items-heading h3").textContent = labels.items;
    addButton.textContent = labels.add;
    panel.querySelector(".budget-summary > div:first-child span").textContent = labels.subtotal;
    document.querySelector('label[for="budgetDiscount"]').textContent = labels.discount;
    panel.querySelector(".budget-grand-total span").textContent = labels.grandTotal;
    document.querySelector('label[for="budgetNotes"]').textContent = labels.notes;
    form.querySelector('button[type="submit"]').textContent = labels.generate;
    downloadButton.textContent = labels.download;
    shareButton.textContent = labels.share;
    panel.querySelector(".receipt-privacy").textContent = labels.privacy;

    itemsContainer.querySelectorAll(".budget-item-row").forEach(function (row) {
      var name = row.querySelector(".budget-item-name");
      var quantity = row.querySelector(".budget-item-qty");
      var price = row.querySelector(".budget-item-price");
      var remove = row.querySelector(".budget-remove-item");
      name.placeholder = labels.itemPlaceholder;
      name.setAttribute("aria-label", labels.itemPlaceholder);
      quantity.placeholder = labels.areaPlaceholder;
      quantity.setAttribute("aria-label", labels.areaPlaceholder);
      price.placeholder = labels.pricePlaceholder;
      price.setAttribute("aria-label", labels.pricePlaceholder);
      remove.setAttribute("aria-label", t("Eliminar concepto", "Remove item"));
    });
  }

  // Ventana flotante: el módulo se abre sobre el panel (ya no ocupa toda la pantalla)
  function setModal(openIt) {
    var backdrop = document.getElementById("modalBackdrop");
    if (backdrop) backdrop.classList.toggle("hidden", !openIt);
    document.body.classList.toggle("modal-open", openIt);
  }

  function openPanel() {
    if (receiptPanel) receiptPanel.classList.add("hidden");
    panel.classList.remove("hidden");
    panel.scrollTop = 0;
    setModal(true);
    var first = document.getElementById("budgetClient");
    if (first) first.focus({ preventScroll: true });
  }

  function closePanel() {
    panel.classList.add("hidden");
    setModal(false);
    if (openButton) openButton.focus({ preventScroll: true });
  }

  function addRow() {
    var row = document.createElement("div");
    row.className = "budget-item-row";

    var name = document.createElement("input");
    name.type = "text";
    name.className = "budget-item-name";
    name.placeholder = t("Servicio o material", "Service or material");
    name.maxLength = 180;
    name.required = true;
    name.setAttribute("aria-label", t("Servicio o material", "Service or material"));

    var quantity = document.createElement("input");
    quantity.type = "number";
    quantity.className = "budget-item-qty";
    quantity.min = "0.01";
    quantity.step = "0.01";
    quantity.value = "1";
    quantity.required = true;
    quantity.placeholder = t("Área en ft²", "Area in sq ft");
    quantity.setAttribute("aria-label", t("Área en pies cuadrados", "Area in square feet"));

    var price = document.createElement("input");
    price.type = "number";
    price.className = "budget-item-price";
    price.min = "0";
    price.step = "0.01";
    price.placeholder = t("Precio por ft² (USD)", "Price per sq ft (USD)");
    price.required = true;
    price.setAttribute("aria-label", t("Precio por pie cuadrado", "Price per square foot"));

    var lineTotal = document.createElement("strong");
    lineTotal.className = "budget-item-total";
    lineTotal.textContent = "$0.00";

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "budget-remove-item";
    remove.textContent = "×";
    remove.setAttribute("aria-label", t("Eliminar concepto", "Remove item"));

    [name, quantity, price].forEach(function (input) {
      input.addEventListener("input", function () {
        calculate();
        lastPdf = null;
      });
    });

    remove.addEventListener("click", function () {
      if (itemsContainer.children.length > 1) {
        row.remove();
        calculate();
        lastPdf = null;
      } else {
        name.value = "";
        quantity.value = "1";
        price.value = "";
        calculate();
        lastPdf = null;
      }
    });

    row.append(name, quantity, price, lineTotal, remove);
    itemsContainer.appendChild(row);
    calculate();
  }

  function getData() {
    var items = Array.from(itemsContainer.querySelectorAll(".budget-item-row"))
      .map(function (row) {
        var name = row.querySelector(".budget-item-name").value.trim();
        var quantity = Number(row.querySelector(".budget-item-qty").value);
        var price = Number(row.querySelector(".budget-item-price").value);

        return {
          name: name,
          quantity: quantity,
          price: price,
          total: quantity * price
        };
      });

    var subtotal = items.reduce(function (sum, item) {
      return sum + (Number.isFinite(item.total) ? item.total : 0);
    }, 0);

    var discount = Number(discountInput.value) || 0;

    return {
      items: items,
      subtotal: subtotal,
      discount: discount,
      total: Math.max(0, subtotal - discount)
    };
  }

  function calculate() {
    var data = getData();

    itemsContainer.querySelectorAll(".budget-item-row").forEach(function (row, index) {
      var item = data.items[index];
      row.querySelector(".budget-item-total").textContent = money(item.total);
    });

    subtotalOutput.textContent = money(data.subtotal);
    totalOutput.textContent = money(data.total);

    return data;
  }

  function field(id) {
    var element = document.getElementById(id);
    return element ? element.value.trim() : "";
  }

  function validateData(data) {
    if (!field("budgetClient") || !field("budgetDate") ||
        !field("budgetNumber") || !field("budgetDescription")) {
      throw new Error(t(
        "Completa los datos del cliente, fecha, número y descripción.",
        "Complete the customer, date, estimate number and project description."
      ));
    }

    if (!data.items.length || data.items.some(function (item) {
      return !item.name ||
        !Number.isFinite(item.quantity) ||
        item.quantity <= 0 ||
        !Number.isFinite(item.price) ||
        item.price <= 0;
    })) {
      throw new Error(t(
        "Completa correctamente todos los servicios y materiales.",
        "Complete all service and material items correctly."
      ));
    }

    if (!Number.isFinite(data.discount) || data.discount < 0) {
      throw new Error(t("El descuento no puede ser negativo.", "Discount cannot be negative."));
    }

    if (data.discount > data.subtotal) {
      throw new Error(t("El descuento no puede superar el subtotal.", "Discount cannot exceed the subtotal."));
    }
  }

  function createPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error(t(
        "No se pudo cargar jsPDF. Recarga la página e inténtalo de nuevo.",
        "Could not load jsPDF. Reload the page and try again."
      ));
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
    var description = field("budgetDescription");
    var notes = field("budgetNotes");
      var labels = english ? {
        header: "PROJECT ESTIMATE",
        number: "Estimate #: ",
        date: "Date: ",
        client: "Prepared for: ",
        description: "Project description",
        item: "Description",
       area: "Area (sq ft)",
        price: "Price / sq ft",
        total: "Total",
        subtotal: "Subtotal:",
        discount: "Discount:",
        grandTotal: "TOTAL USD:",
        notes: "Notes / Terms",
        footer: "FBG Wood Flooring Corp. | Thank you for your consideration."
      } : {
        header: "PRESUPUESTO DE PROYECTO",
        number: "Presupuesto N.º: ",
        date: "Fecha: ",
        client: "Preparado para: ",
        description: "Descripción del proyecto",
        item: "Descripción",
        area: "Área (pies²)",
        price: "Precio / pie²",
        total: "Total",
        subtotal: "Subtotal:",
        discount: "Descuento:",
        grandTotal: "TOTAL USD:",
        notes: "Notas / Condiciones",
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
    var formattedDate = date
      ? new Date(date + "T12:00:00").toLocaleDateString(
          english ? "en-US" : "es-US",
          { year: "numeric", month: "long", day: "numeric" }
        )
      : date;
    doc.text(labels.number + number, 14, y);
    doc.text(labels.date + formattedDate, 14, y + 8);
    doc.text(labels.client + client, 14, y + 16);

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
      doc.text(labels.area, 112, y + 7);
      doc.text(labels.price, 145, y + 7);
      doc.text(labels.total, 180, y + 7);
      y += 16;
      doc.setTextColor(35, 45, 60);
      doc.setFont("helvetica", "normal");
    }

    if (y > 250) {
      doc.addPage();
      y = 22;
    }

    tableHeader();

    data.items.forEach(function (item) {
      var lines = doc.splitTextToSize(item.name, 100);
      var height = Math.max(8, lines.length * 5);

      if (y + height > 265) {
        doc.addPage();
        y = 20;
        tableHeader();
      }

      doc.text(lines, 17, y);
      doc.text(Number(item.quantity).toFixed(2), 125, y);
      doc.text(money(item.price), 155, y);
      doc.text(money(item.total), 177, y);
      y += height + 3;
    });

    y += 5;

    if (y > 245) {
      doc.addPage();
      y = 25;
    }

    doc.setDrawColor(190, 200, 215);
    doc.line(125, y, 196, y);
    y += 9;

    doc.setFontSize(10);
    doc.text(labels.subtotal, 145, y);
    doc.text(money(data.subtotal), 196, y, { align: "right" });
    y += 8;

    doc.text(labels.discount, 145, y);
    doc.text(money(data.discount), 196, y, { align: "right" });
    y += 11;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(blue[0], blue[1], blue[2]);
    doc.text(labels.grandTotal, 145, y);
    doc.text(money(data.total), 196, y, { align: "right" });
    y += 15;

    if (notes) {
      if (y > 255) {
        doc.addPage();
        y = 22;
      }

      doc.setTextColor(35, 45, 60);
      doc.setFontSize(10);
      doc.text(labels.notes, 14, y);
      doc.setFont("helvetica", "normal");
      y += 7;

      var noteLines = doc.splitTextToSize(notes, 180);
      noteLines.forEach(function (line) {
        if (y > 278) {
          doc.addPage();
          y = 20;
        }
        doc.text(line, 14, y);
        y += 5;
      });
    }

    doc.setFontSize(8);
    doc.setTextColor(110, 120, 135);
    doc.text(labels.footer, 14, 287);

    lastPdf = doc.output("blob");
    lastFilename = "FBG-Estimate-" +
      number.replace(/[^a-z0-9_-]/gi, "-") + ".pdf";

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

    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);

    setStatus(t("Presupuesto PDF generado y descargado correctamente.", "Estimate PDF generated and downloaded successfully."), false);
  }

  if (languageSelect) {
    languageSelect.addEventListener("change", function () {
      updateLanguage();
      lastPdf = null;
      setStatus("");
    });
  }

  openButton.addEventListener("click", openPanel);
  closeButton.addEventListener("click", closePanel);
  addButton.addEventListener("click", addRow);

  discountInput.addEventListener("input", function () {
    calculate();
    lastPdf = null;
  });

  form.addEventListener("input", function () {
    lastPdf = null;
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    try {
      createPdf();
      downloadPdf();
    } catch (error) {
      setStatus(error.message || t("No se pudo generar el presupuesto.", "Could not generate the estimate."), true);
    }
  });

  downloadButton.addEventListener("click", function () {
    try {
      downloadPdf();
    } catch (error) {
      setStatus(error.message || t("No se pudo descargar el presupuesto.", "Could not download the estimate."), true);
    }
  });

  shareButton.addEventListener("click", async function () {
    try {
      if (!lastPdf) createPdf();

      var file = new File([lastPdf], lastFilename, {
        type: "application/pdf"
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "FBG Wood Flooring Corp. - Project Estimate"
        });
        setStatus(t("Presupuesto compartido correctamente.", "Estimate shared successfully."), false);
      } else {
        downloadPdf();
        setStatus(t(
          "Tu navegador no permite compartir archivos directamente. Se descargó el PDF.",
          "Your browser cannot share files directly. The PDF was downloaded instead."
        ), false);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setStatus(error.message || t("No se pudo compartir el presupuesto.", "Could not share the estimate."), true);
      }
    }
  });

  addRow();
  updateLanguage();
  calculate();
})();
