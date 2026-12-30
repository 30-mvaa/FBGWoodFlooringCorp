(function () {
  "use strict";

  var byId = function (id) {
    return document.getElementById(id);
  };

  var openButton = byId("openReceiptButton");
  var closeButton = byId("closeReceiptButton");
  var panel = byId("receiptPanel");
  var form = byId("receiptForm");

  if (!openButton || !closeButton || !panel || !form) return;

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
      spanish ? "Precio (USD)" : "Price (USD)";

    translateButton.textContent = spanish
      ? "Traducir al español"
      : "Translate to Spanish";
    translateButton.classList.toggle("hidden", spanish);

    generateButton.textContent = spanish
      ? "Generar PDF"
      : "Generate PDF";

    downloadButton.textContent = spanish
      ? "Descargar PDF"
      : "Download PDF";

    shareButton.textContent = spanish
      ? "Compartir PDF"
      : "Share PDF";

    byId("receiptReadyText").textContent = spanish
      ? "Tu comprobante PDF está listo."
      : "Your PDF is ready.";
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

  openButton.addEventListener("click", function () {
    var other = byId("budgetPanel");
    if (other) other.classList.add("hidden");
    panel.classList.remove("hidden");
    panel.scrollTop = 0;
    setModal(true);
    client.focus({ preventScroll: true });
  });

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

    field(spanish ? "Cliente:" : "Customer:", client.value.trim());
    field(
      spanish ? "Fecha:" : "Date:",
      new Date(date.value + "T12:00:00").toLocaleDateString(
        spanish ? "es-US" : "en-US",
        { year: "numeric", month: "long", day: "numeric" }
      )
    );
    field(spanish ? "Servicio:" : "Service:", service.value.trim());

    y += 3;
    doc.setDrawColor(220, 226, 236);
    doc.line(left, y, 190, y);
    y += 12;

    function section(title, content) {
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

    if (y > 245) {
      doc.addPage();
      y = 25;
    }

    doc.setFillColor(244, 247, 252);
    doc.roundedRect(left, y, width, 25, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(spanish ? "TOTAL DEL SERVICIO" : "SERVICE TOTAL", left + 7, y + 10);

    doc.setFontSize(17);
    doc.setTextColor(blue[0], blue[1], blue[2]);
    doc.text(
      "$" + Number(price.value).toFixed(2) + " USD",
      183,
      y + 17,
      { align: "right" }
    );

    y += 43;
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

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!form.reportValidity()) return;

    if (!Number.isFinite(Number(price.value)) || Number(price.value) < 0) {
      showStatus(L("Ingresa un precio válido.", "Enter a valid price."), "error");
      return;
    }

    if (!date.value) {
      showStatus(L("Selecciona la fecha del servicio.", "Select the service date."), "error");
      return;
    }

    generateButton.disabled = true;
    shareArea.classList.add("hidden");
    showStatus(language.value === "es" ? "Generando comprobante PDF..." : "Generating PDF...");

    try {
      await createPdf();
      shareArea.classList.remove("hidden");
      showStatus(
        language.value === "es"
          ? "Comprobante generado correctamente."
          : "Receipt generated successfully.",
        "success"
      );
    } catch (error) {
      console.error("FBG Receipt - PDF:", error);
      showStatus(error.message || L("No se pudo generar el PDF.", "The PDF could not be generated."), "error");
    } finally {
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

  updateLanguage();
})();
