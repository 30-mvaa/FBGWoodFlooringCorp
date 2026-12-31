(function () {
  "use strict";

  var byId = function (id) {
    return document.getElementById(id);
  };

  var openButton = byId("openReceiptButton");
  var closeButton = byId("closeReceiptButton");
  var panel = byId("receiptPanel");
  var form = byId("receiptForm");

  if (!openButton || !closeButton || !panel || !form || !window.FBGStore) return;

  var language = byId("receiptLanguage");
  var client = byId("receiptClient");
  var date = byId("receiptDate");
  var service = byId("receiptService");
  var work = byId("receiptWork");
  var description = byId("receiptDescription");
  var price = byId("receiptPrice");
  var translateButton = byId("translateReceiptButton");
  var generateButton = byId("generateReceiptButton");
  var downloadButton = byId("downloadReceiptButton");
  var shareButton = byId("shareReceiptButton");
  var shareArea = byId("receiptShareArea");
  var status = byId("receiptStatus");
  var lastBlob = null;
  var lastFilename = "FBG-Service-Receipt.pdf";

  // ---- Contabilidad: pago relacionado, método, historial ----
  var S = window.FBGStore;
  var debtSelect = byId("receiptDebt");
  var methodSelect = byId("receiptMethod");
  var payDate = byId("receiptPayDate");
  var numberField = byId("receiptNumber");
  var notesField = byId("receiptNotes");
  var debtInfo = byId("receiptDebtInfo");
  var newButton = byId("newReceiptButton");
  var printButton = byId("printReceiptButton");
  var historyList = byId("receiptHistoryList");
  var historySearch = byId("receiptHistorySearch");
  var lockNote = byId("receiptLockNote");
  var currentPaymentId = null;   // identifica el pago de este formulario (evita duplicados)
  var registered = null;         // pago ya registrado en Contabilidad
  var saving = false;

  function localDate() {
    var now = new Date();
    var offset = now.getTimezoneOffset();
    return new Date(now.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 10);
  }

  date.value = localDate();

  // Texto según el idioma elegido (es / en)
  function L(es, en) {
    return language.value === "es" ? es : en;
  }

  function showStatus(message, type) {
    status.textContent = message || "";
    status.className = "receipt-status" + (type ? " " + type : "");
  }

  function updateLanguage() {
    var spanish = language.value === "es";

    byId("receiptTitle").textContent = spanish
      ? "Generador de comprobantes"
      : "Service receipt generator";

    document.querySelector('label[for="receiptClient"]').textContent =
      spanish ? "Nombre del cliente" : "Customer name";
    document.querySelector('label[for="receiptDate"]').textContent =
      spanish ? "Fecha del servicio" : "Service date";
    document.querySelector('label[for="receiptService"]').textContent =
      spanish ? "Servicio realizado" : "Service provided";
    document.querySelector('label[for="receiptWork"]').textContent =
      spanish ? "Trabajo realizado" : "Work performed";
    document.querySelector('label[for="receiptDescription"]').textContent =
      spanish ? "Descripción" : "Description";
    document.querySelector('label[for="receiptPrice"]').textContent =
      spanish ? "Importe recibido (USD)" : "Amount received (USD)";

    translateButton.textContent = spanish
      ? "Traducir al español"
      : "Translate to Spanish";
    translateButton.classList.toggle("hidden", spanish);

    setGenerateLabel(spanish);

    downloadButton.textContent = spanish
      ? "Descargar PDF"
      : "Download PDF";

    shareButton.textContent = spanish
      ? "Compartir PDF"
      : "Share PDF";

    byId("receiptReadyText").textContent = spanish
      ? "Tu comprobante PDF está listo."
      : "Your PDF is ready.";

    applyNewLabels(spanish);
  }

  var METHODS = {
    cash: ["Efectivo", "Cash"], zelle: ["Zelle", "Zelle"], check: ["Cheque", "Check"],
    card: ["Tarjeta", "Card"], transfer: ["Transferencia", "Bank transfer"], other: ["Otro", "Other"]
  };
  function methodLabel(key, spanish) {
    var m = METHODS[key] || METHODS.other;
    return spanish ? m[0] : m[1];
  }

  var NEW_LABELS = {
    receiptDebt:    ["Deuda relacionada (opcional)", "Related debt (optional)"],
    receiptMethod:  ["Método de pago", "Payment method"],
    receiptPayDate: ["Fecha de pago", "Payment date"],
    receiptNumber:  ["Número de comprobante", "Receipt number"],
    receiptNotes:   ["Observaciones (opcional)", "Notes (optional)"]
  };

  function setGenerateLabel(spanish) {
    if (spanish === undefined) spanish = language.value === "es";
    generateButton.textContent = registered
      ? (spanish ? "Generar PDF" : "Generate PDF")
      : (spanish ? "Generar PDF y registrar pago" : "Generate PDF and record payment");
  }

  function applyNewLabels(spanish) {
    Object.keys(NEW_LABELS).forEach(function (id) {
      var l = document.querySelector('label[for="' + id + '"]');
      if (l) l.textContent = spanish ? NEW_LABELS[id][0] : NEW_LABELS[id][1];
    });
    Array.prototype.forEach.call(methodSelect.options, function (o) { o.textContent = methodLabel(o.value, spanish); });
    byId("receiptHistoryTitle").textContent = spanish ? "Historial de comprobantes y pagos" : "Receipts and payment history";
    historySearch.placeholder = spanish ? "Buscar por cliente o número" : "Search by customer or number";
    newButton.textContent = spanish ? "Nuevo comprobante" : "New receipt";
    printButton.textContent = spanish ? "Imprimir" : "Print";
    byId("receiptPrivacyText").textContent = spanish
      ? "El comprobante y el pago se registran en tu hoja de Google Sheets (pestaña «Pagos»). La traducción externa solo recibe los campos de trabajo realizado y descripción."
      : "The receipt and payment are recorded in your Google Sheets («Pagos» tab). The external translation only receives the work performed and description fields.";
    fillDebts();
    renderHistory();
    renderLockNote();
  }

  function splitText(text, maxLength) {
    var words = text.trim().split(/\s+/);
    var chunks = [];
    var current = "";

    words.forEach(function (word) {
      if ((current + " " + word).trim().length > maxLength && current) {
        chunks.push(current);
        current = word;
      } else {
        current = (current + " " + word).trim();
      }
    });

    if (current) chunks.push(current);
    return chunks;
  }

  function decodeHtml(value) {
    var element = document.createElement("textarea");
    element.innerHTML = value;
    return element.value;
  }

  async function translateText(text) {
    var chunks = splitText(text, 350);
    var translated = [];

    for (var i = 0; i < chunks.length; i++) {
      var url = "https://api.mymemory.translated.net/get?q=" +
        encodeURIComponent(chunks[i]) +
        "&langpair=en|es";

      var response = await fetch(url);

      if (!response.ok) {
        throw new Error(L("El servicio de traducción no respondió correctamente.", "The translation service did not respond correctly."));
      }

      var data = await response.json();

      if (!data.responseData || !data.responseData.translatedText) {
        throw new Error(L("No se recibió una traducción válida.", "No valid translation was received."));
      }

      translated.push(decodeHtml(data.responseData.translatedText));
    }

    return translated.join(" ");
  }

  // Ventana flotante: el módulo se abre sobre el panel (ya no ocupa toda la pantalla)
  function setModal(openIt) {
    var backdrop = byId("modalBackdrop");
    if (backdrop) backdrop.classList.toggle("hidden", !openIt);
    document.body.classList.toggle("modal-open", openIt);
  }

  function openPanel() {
    ["budgetPanel", "accountingPanel"].forEach(function (pid) {
      var other = byId(pid);
      if (other) other.classList.add("hidden");
    });
    panel.classList.remove("hidden");
    panel.scrollTop = 0;
    setModal(true);
    S.refresh().catch(function () {});
    client.focus({ preventScroll: true });
  }

  openButton.addEventListener("click", openPanel);

  closeButton.addEventListener("click", function () {
    panel.classList.add("hidden");
    setModal(false);
    openButton.focus({ preventScroll: true });
  });

  language.addEventListener("change", function () {
    updateLanguage();
    shareArea.classList.add("hidden");
    lastBlob = null;
    showStatus("");
  });

  translateButton.addEventListener("click", async function () {
    var workText = work.value.trim();
    var descriptionText = description.value.trim();

    if (!workText && !descriptionText) {
      showStatus(L("Escribe el trabajo realizado o la descripción antes de traducir.", "Enter the work performed or the description before translating."), "error");
      return;
    }

    translateButton.disabled = true;
    showStatus(L("Traduciendo únicamente trabajo realizado y descripción...", "Translating only the work performed and description..."));

    try {
      if (workText) work.value = await translateText(workText);
      if (descriptionText) description.value = await translateText(descriptionText);

      language.value = "es";
      updateLanguage();
      shareArea.classList.add("hidden");
      lastBlob = null;
      showStatus("Traducción completada. Revisa el texto antes de generar el PDF.", "success");
    } catch (error) {
      console.error("FBG Receipt - Translation:", error);
      showStatus(
        L("No se pudo completar la traducción. Comprueba tu conexión e inténtalo de nuevo; también puedes traducir el texto manualmente.",
          "The translation could not be completed. Check your connection and try again; you can also translate the text manually."),
        "error"
      );
    } finally {
      translateButton.disabled = false;
    }
  });

  function loadLogo() {
    return new Promise(function (resolve) {
      var image = new Image();
      image.onload = function () {
        try {
          var canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          var context = canvas.getContext("2d");
          context.drawImage(image, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } catch (error) {
          resolve(null);
        }
      };
      image.onerror = function () {
        resolve(null);
      };
      image.src = "assets/logo-fbg.png";
    });
  }

  function addWrappedText(doc, text, x, y, maxWidth, lineHeight) {
    var lines = doc.splitTextToSize(String(text || ""), maxWidth);
    doc.text(lines, x, y);
    return y + lines.length * lineHeight;
  }

  async function createPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error(L("No se pudo cargar la biblioteca PDF. Recarga la página e inténtalo de nuevo.", "The PDF library could not be loaded. Reload the page and try again."));
    }

    var spanish = language.value === "es";
    var doc = new window.jspdf.jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    var navy = [7, 19, 43];
    var blue = [35, 111, 235];
    var gold = [196, 157, 54];
    var dark = [38, 48, 66];
    var muted = [105, 115, 132];
    var left = 20;
    var width = 170;

    doc.setFillColor(navy[0], navy[1], navy[2]);
    doc.rect(0, 0, 210, 48, "F");

    var logo = await loadLogo();
    if (logo) {
      try {
        doc.addImage(logo, "PNG", left, 9, 32, 25, undefined, "FAST");
      } catch (error) {
        console.warn("No se pudo insertar el logo en el PDF.", error);
      }
    }

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("FBG WOOD FLOORING CORP.", logo ? 58 : left, 20);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(205, 220, 244);
    doc.text("2542 Bouck Ave, Bronx, New York 10469", logo ? 58 : left, 26);
    doc.text(
      spanish ? "COMPROBANTE DE SERVICIO" : "SERVICE RECEIPT",
      logo ? 58 : left,
      34
    );

    doc.setFillColor(gold[0], gold[1], gold[2]);
    doc.rect(0, 48, 210, 2, "F");

    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(19);
    doc.text(
      spanish ? "Comprobante de servicio" : "Service receipt",
      left,
      67
    );

    var y = 84;
    var labelX = left;
    var valueX = 67;

    function field(label, value) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(muted[0], muted[1], muted[2]);
      doc.text(label, labelX, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(dark[0], dark[1], dark[2]);
      y = addWrappedText(doc, value, valueX, y, 120, 5) + 7;
    }

    function prettyDate(iso) {
      return new Date(iso + "T12:00:00").toLocaleDateString(
        spanish ? "es-US" : "en-US",
        { year: "numeric", month: "long", day: "numeric" }
      );
    }

    field(spanish ? "Comprobante N.º:" : "Receipt #:", numberField.value.trim() || "—");
    field(spanish ? "Cliente:" : "Customer:", client.value.trim());
    field(spanish ? "Fecha del servicio:" : "Service date:", prettyDate(date.value));
    field(spanish ? "Fecha de pago:" : "Payment date:", prettyDate(payDate.value || date.value));
    field(spanish ? "Método de pago:" : "Payment method:", methodLabel(methodSelect.value, spanish));
    field(spanish ? "Servicio:" : "Service:", service.value.trim());

    y += 3;
    doc.setDrawColor(220, 226, 236);
    doc.line(left, y, 190, y);
    y += 12;

    function section(title, content) {
      if (!String(content || "").trim()) return;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(blue[0], blue[1], blue[2]);
      doc.text(title, left, y);
      y += 7;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(dark[0], dark[1], dark[2]);
      y = addWrappedText(doc, content, left, y, width, 5) + 10;
    }

    section(
      spanish ? "Trabajo realizado" : "Work performed",
      work.value.trim()
    );

    section(
      spanish ? "Descripción" : "Description",
      description.value.trim()
    );

    if (notesField.value.trim()) {
      section(spanish ? "Observaciones" : "Notes", notesField.value.trim());
    }

    if (y > 245) {
      doc.addPage();
      y = 25;
    }

    doc.setFillColor(244, 247, 252);
    doc.roundedRect(left, y, width, 25, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(spanish ? "IMPORTE RECIBIDO" : "AMOUNT RECEIVED", left + 7, y + 10);

    doc.setFontSize(17);
    doc.setTextColor(blue[0], blue[1], blue[2]);
    doc.text(
      "$" + Number(price.value).toFixed(2) + " USD",
      183,
      y + 17,
      { align: "right" }
    );

    y += 33;

    // Si el pago está asociado a una deuda: saldo anterior y saldo pendiente
    var bal = balanceInfo();
    if (bal) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(muted[0], muted[1], muted[2]);
      doc.text(spanish ? "Saldo anterior:" : "Previous balance:", left + 7, y);
      doc.text("$" + bal.before.toFixed(2) + " USD", 183, y, { align: "right" });
      y += 7;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(dark[0], dark[1], dark[2]);
      doc.text(spanish ? "Saldo pendiente:" : "Remaining balance:", left + 7, y);
      doc.text("$" + bal.after.toFixed(2) + " USD", 183, y, { align: "right" });
      y += 10;
    } else {
      y += 4;
    }

    doc.setDrawColor(220, 226, 236);
    doc.line(left, y, 190, y);
    y += 9;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    doc.text(
      spanish
        ? "Gracias por confiar en FBG Wood Flooring Corp."
        : "Thank you for choosing FBG Wood Flooring Corp.",
      105,
      y,
      { align: "center" }
    );

    doc.setFontSize(8);
    doc.text(
      "fbgwflooring@gmail.com  |  WhatsApp +1 (917) 861-1492",
      105,
      280,
      { align: "center" }
    );
    doc.text("FBG Wood Flooring Corp.", 105, 286, { align: "center" });

    var safeDate = date.value || localDate();
    var safeClient = client.value.trim()
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 35);

    lastFilename = "FBG-Receipt-" + safeClient + "-" + safeDate + ".pdf";
    lastBlob = doc.output("blob");

    return lastBlob;
  }

  // ---------- registro del pago + comprobante ----------
  function newPaymentId() { return S.util.uid("PAY"); }

  function balanceInfo() {
    // Saldo antes y después de ESTE pago (solo si está asociado a una deuda)
    var p = registered;
    if (!p || !p.debtId) return null;
    var debt = S.debtById(p.debtId);
    if (!debt) return null;
    var paidThrough = 0;
    S.state.payments.forEach(function (x) {
      if (x.debtId === p.debtId && (x.createdAt < p.createdAt || x.id === p.id)) paidThrough += Math.round(x.amount * 100);
    });
    var after = Math.max(0, Math.round(debt.total * 100) - paidThrough) / 100;
    return { before: Math.round((after + p.amount) * 100) / 100, after: after };
  }

  function setLocked(value) {
    [client, date, service, work, description, price, translateButton, debtSelect, methodSelect, payDate, notesField].forEach(function (el) {
      if (el) el.disabled = value;
    });
    renderLockNote();
  }

  function renderLockNote() {
    if (!lockNote) return;
    if (!registered) { lockNote.classList.add("hidden"); lockNote.textContent = ""; return; }
    var spanish = language.value === "es";
    lockNote.classList.remove("hidden");
    lockNote.textContent = spanish
      ? "Pago registrado (" + registered.receiptNo + "). Los datos quedan bloqueados para no duplicar el registro; puedes volver a generar el PDF. Para otro pago pulsa «Nuevo comprobante»."
      : "Payment recorded (" + registered.receiptNo + "). Data is locked to avoid duplicate records; you can regenerate the PDF. For another payment press “New receipt”.";
  }

  function resetReceipt() {
    registered = null;
    currentPaymentId = newPaymentId();
    form.reset();
    setLocked(false);
    language.value = language.value || "en";
    date.value = localDate();
    payDate.value = localDate();
    methodSelect.value = "cash";
    numberField.value = "";
    numberField.placeholder = language.value === "es" ? "Se asigna al registrar el pago" : "Assigned when the payment is recorded";
    client.readOnly = false;
    price.removeAttribute("max");
    shareArea.classList.add("hidden");
    lastBlob = null;
    showStatus("");
    fillDebts();
    updateLanguage();
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (saving) return;
    if (!form.reportValidity()) return;

    var amount = Number(price.value);
    if (!Number.isFinite(amount) || amount <= 0) {
      showStatus(L("Ingresa un importe recibido mayor que cero.", "Enter an amount received greater than zero."), "error");
      return;
    }

    if (!date.value || !payDate.value) {
      showStatus(L("Selecciona la fecha del servicio y la fecha de pago.", "Select the service date and the payment date."), "error");
      return;
    }

    saving = true;
    generateButton.disabled = true;
    shareArea.classList.add("hidden");
    showStatus(L("Registrando el pago y generando el comprobante…", "Recording the payment and generating the receipt…"));

    try {
      var provisional = "R-" + localDate().replace(/-/g, "") + "-" + String(Math.floor(1000 + Math.random() * 9000));
      var offlineNo = "";

      if (!registered) {
        var body = {
          id: currentPaymentId,
          debtId: debtSelect.value,
          client: client.value.trim(),
          date: payDate.value,
          serviceDate: date.value,
          amount: amount,
          method: methodSelect.value,
          receiptNo: "",
          notes: notesField.value.trim(),
          service: service.value.trim(),
          work: work.value.trim(),
          description: description.value.trim(),
          lang: language.value
        };

        try {
          var res = await S.recordPayment(body, {
            queuePatch: function (b) { b.receiptNo = provisional; return b; }
          });
          registered = res.payment;
          numberField.value = registered.receiptNo;
          setLocked(true);
          setGenerateLabel();
        } catch (error) {
          if (error.queued) {
            // Sin conexión: el PDF se genera con un número provisional y el pago queda en cola.
            offlineNo = provisional;
            numberField.value = provisional;
          } else {
            throw error;
          }
        }
      }

      await createPdf();
      shareArea.classList.remove("hidden");

      var spanish = language.value === "es";
      if (offlineNo) {
        showStatus(spanish
          ? "PDF generado, pero el pago quedó pendiente de sincronizar (sin conexión). Usa «Reintentar» cuando vuelvas a tener internet."
          : "PDF generated, but the payment is queued (offline). Use “Retry” when you are back online.", "error");
      } else {
        showStatus(spanish
          ? "Pago registrado y comprobante generado correctamente."
          : "Payment recorded and receipt generated successfully.", "success");
      }
    } catch (error) {
      console.error("FBG Receipt - registro/PDF:", error);
      showStatus(error.message || L("No se pudo generar el PDF.", "The PDF could not be generated."), "error");
    } finally {
      saving = false;
      generateButton.disabled = false;
    }
  });

  downloadButton.addEventListener("click", function () {    if (!lastBlob) return;

    var url = URL.createObjectURL(lastBlob);
    var link = document.createElement("a");
    link.href = url;
    link.download = lastFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  });

  shareButton.addEventListener("click", async function () {
    if (!lastBlob) return;

    var file = new File([lastBlob], lastFilename, {
      type: "application/pdf"
    });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "FBG Wood Flooring Corp. - Service Receipt"
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          showStatus(L("No se pudo abrir la opción para compartir. Descarga el PDF y adjúntalo manualmente.", "Sharing could not be opened. Download the PDF and attach it manually."), "error");
        }
      }
    } else {
      showStatus(L("Este navegador no permite compartir archivos directamente. Descarga el PDF y adjúntalo a WhatsApp o correo.", "This browser cannot share files directly. Download the PDF and attach it to WhatsApp or email."));
      downloadButton.click();
    }
  });


  // ---------- imprimir ----------
  printButton.addEventListener("click", function () {
    if (!lastBlob) return;
    var url = URL.createObjectURL(lastBlob);
    var frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    frame.src = url;
    var done = false;
    frame.onload = function () {
      if (done) return;
      done = true;
      try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) { window.open(url, "_blank"); }
      setTimeout(function () { frame.remove(); URL.revokeObjectURL(url); }, 60000);
    };
    document.body.appendChild(frame);
    setTimeout(function () { if (!done) { done = true; window.open(url, "_blank"); } }, 2500);
  });

  newButton.addEventListener("click", resetReceipt);

  // ---------- deudas abiertas ----------
  function fillDebts() {
    var spanish = language.value === "es";
    var current = debtSelect.value;
    var open = S.state.debts.filter(function (d) { return d.balance > 0; })
      .sort(function (a, b) { return a.client.localeCompare(b.client); });
    var html = '<option value="">' + S.util.esc(spanish ? "— Sin deuda (pago suelto) —" : "— No debt (stand-alone payment) —") + "</option>";
    open.forEach(function (d) {
      html += '<option value="' + S.util.esc(d.id) + '">' + S.util.esc(d.client + " · " + d.concept.slice(0, 40) + " · " +
        (spanish ? "saldo " : "balance ") + S.util.fmt(d.balance)) + "</option>";
    });
    // Si el pago registrado pertenece a una deuda ya saldada, mantenerla visible
    if (registered && registered.debtId && !open.some(function (d) { return d.id === registered.debtId; })) {
      var dd = S.debtById(registered.debtId);
      if (dd) html += '<option value="' + S.util.esc(dd.id) + '">' + S.util.esc(dd.client + " · " + dd.concept.slice(0, 40)) + "</option>";
    }
    debtSelect.innerHTML = html;
    debtSelect.value = registered ? registered.debtId : (Array.prototype.some.call(debtSelect.options, function (o) { return o.value === current; }) ? current : "");
    applyDebt(false);
  }

  function applyDebt(userChanged) {
    var spanish = language.value === "es";
    var d = debtSelect.value ? S.debtById(debtSelect.value) : null;
    if (d && !registered) {
      client.value = d.client;
      client.readOnly = true;
      price.max = String(d.balance);
      if (userChanged && !price.value) price.value = d.balance.toFixed(2);
      debtInfo.classList.remove("hidden");
      debtInfo.textContent = (spanish ? "Saldo pendiente: " : "Outstanding balance: ") + S.util.fmt(d.balance) +
        " (" + (spanish ? "total " : "total ") + S.util.fmt(d.total) + ")";
    } else {
      if (!registered) client.readOnly = false;
      price.removeAttribute("max");
      debtInfo.classList.toggle("hidden", !d);
      if (d) debtInfo.textContent = (spanish ? "Saldo pendiente: " : "Outstanding balance: ") + S.util.fmt(d.balance);
    }
  }

  debtSelect.addEventListener("change", function () { applyDebt(true); shareArea.classList.add("hidden"); lastBlob = null; });

  // ---------- historial ----------
  function renderHistory() {
    var spanish = language.value === "es";
    var q = historySearch.value.trim().toLowerCase();
    var list = S.state.payments.filter(function (p) {
      return !q || (p.receiptNo + " " + p.client).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) { return (b.date + b.createdAt).localeCompare(a.date + a.createdAt); });

    if (!list.length) {
      historyList.innerHTML = '<p class="hist-empty">' + S.util.esc(S.state.loaded
        ? (spanish ? "Aún no hay comprobantes registrados." : "No receipts recorded yet.")
        : (spanish ? "Cargando historial…" : "Loading history…")) + "</p>";
      return;
    }

    historyList.innerHTML = list.map(function (p) {
      var d = p.debtId ? S.debtById(p.debtId) : null;
      return '<article class="hist-card">' +
        '<div class="hist-main"><strong>' + S.util.esc(p.receiptNo) + " · " + S.util.esc(p.client) + "</strong>" +
        "<span>" + S.util.esc(p.date) + " · " + S.util.esc(S.util.fmt(p.amount)) + " · " + S.util.esc(methodLabel(p.method, spanish)) +
        (d ? " · " + S.util.esc(spanish ? "saldo " : "balance ") + S.util.esc(S.util.fmt(d.balance)) : "") + "</span></div>" +
        '<div class="hist-actions"><button type="button" class="secondary-action" data-id="' + S.util.esc(p.id) + '">' +
        S.util.esc(spanish ? "Ver / imprimir" : "View / print") + "</button></div></article>";
    }).join("");
  }

  historyList.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-id]");
    if (b) openForPayment(b.dataset.id);
  });
  historySearch.addEventListener("input", renderHistory);

  // ---------- cargar un pago ya registrado (reimprimir o venir desde Contabilidad) ----------
  async function openForPayment(paymentId) {
    openPanel();
    if (!S.state.loaded) { try { await S.refresh(); } catch (e) {} }
    var p = S.paymentById(paymentId);
    if (!p) { showStatus(L("No se encontró el pago.", "Payment not found."), "error"); return; }

    registered = p;
    currentPaymentId = p.id;
    language.value = p.lang === "es" ? "es" : "en";
    fillDebts();
    client.value = p.client;
    date.value = p.serviceDate || p.date;
    payDate.value = p.date;
    methodSelect.value = p.method;
    service.value = p.service;
    work.value = p.work;
    description.value = p.description;
    notesField.value = p.notes;
    price.value = Number(p.amount).toFixed(2);
    numberField.value = p.receiptNo;
    debtSelect.value = p.debtId || "";
    updateLanguage();
    setLocked(true);

    try {
      await createPdf();
      shareArea.classList.remove("hidden");
      showStatus(language.value === "es" ? "Comprobante listo para descargar, compartir o imprimir." : "Receipt ready to download, share or print.", "success");
    } catch (e) {
      showStatus(e.message, "error");
    }
    panel.scrollTop = 0;
  }

  window.FBGReceipts = { openForPayment: openForPayment };

  S.on(function () {
    fillDebts();
    renderHistory();
  });
  S.syncBar(byId("receiptSync"));

  resetReceipt();
})();
