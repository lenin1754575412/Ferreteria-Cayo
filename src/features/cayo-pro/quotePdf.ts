type QuoteItem = {
  product: {
    name: string;
    brand?: string;
    sku?: string;
    price: number;
  };
  quantity: number;
};

const money = (n: number) =>
  "S/ " + n.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const clean = (value: string) =>
  value.replace(/\s+/g, " ").trim();

export async function downloadQuote(
  items: readonly QuoteItem[],
  subtotal: number,
  customer: string,
  reference: string
) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    unit: "mm",
    format: "a4",
    orientation: "portrait"
  });

  const now = new Date();

  const parts = new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(now);

  const get = (type: string) =>
    parts.find(part => part.type === type)?.value || "";

  const date = `${get("day")}/${get("month")}/${get("year")}`;

  const code =
    `COT-${get("year")}${get("month")}${get("day")}-${Math.floor(Math.random() * 9000 + 1000)}`;

  doc.setProperties({
    title: `Cotizaci\u00f3n ${code}`,
    author: "Ferreteria Cayo",
    subject: "Cotizacion comercial"
  });

  function header() {
    doc.setFillColor(32, 33, 36);
    doc.rect(0, 0, 210, 32, "F");

    doc.setFillColor(255, 190, 0);
    doc.rect(0, 32, 210, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 190, 0);
    doc.text("FERRETER\u00cdA", 14, 9);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(26);
    doc.text("CAYO", 13, 20);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Herramientas y construcci\u00f3n", 14, 26);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("COTIZACI\u00d3N", 196, 12, {
      align: "right"
    });

    doc.setFontSize(10);
    doc.setTextColor(255, 190, 0);
    doc.text(code, 196, 20, { align: "right" });

    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(date, 196, 26, { align: "right" });
  }

  header();

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const clientLines: string[] = doc.splitTextToSize(
    clean(customer) || "No indicado", 81
  );

  const projectLines: string[] = doc.splitTextToSize(
    clean(reference) || "No especificado", 81
  );

  const infoHeight =
    16 + Math.max(clientLines.length, projectLines.length) * 4.5;

  doc.setFillColor(245, 245, 245);
  doc.roundedRect(14, 41, 182, infoHeight, 2, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);

  doc.text("CLIENTE", 19, 48);
  doc.text("PROYECTO", 111, 48);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(30, 30, 30);

  doc.text(clientLines, 19, 55);
  doc.text(projectLines, 111, 55);

  let y = 41 + infoHeight + 9;

  function tableHeader() {
    doc.setFillColor(32, 33, 36);
    doc.roundedRect(14, y, 182, 10, 1, 1, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);

    doc.text("#", 18, y + 6.5);
    doc.text("PRODUCTO", 27, y + 6.5);
    doc.text("CANT.", 121, y + 6.5, { align: "center" });
    doc.text("P. UNIT.", 157, y + 6.5, { align: "right" });
    doc.text("IMPORTE", 193, y + 6.5, { align: "right" });

    y += 10;
  }

  tableHeader();

  items.forEach(({ product, quantity }, index) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);

    const names: string[] = doc.splitTextToSize(
      clean(product.name), 81
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);

    const brand = clean(product.brand || "");
    const sku = clean(product.sku || "");

    const validSku = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,39}$/.test(sku)
      && !/\.(jpg|jpeg|png|webp|svg|gif)/i.test(sku);

    const details = [
      brand ? "Marca: " + brand : "",
      validSku ? "C\u00f3digo: " + sku : ""
    ].filter(Boolean).join(" | ");

    const meta: string[] = details
      ? doc.splitTextToSize(details, 81)
      : [];

    const height = Math.max(
      15,
      10 + names.length * 4.5 + meta.length * 3.5
    );

    const reserve = index === items.length - 1 ? 50 : 0;

    if (y + height + reserve > 265) {
      doc.addPage();
      header();
      y = 42;
      tableHeader();
    }

    if (index % 2 === 0) {
      doc.setFillColor(248, 248, 248);
      doc.rect(14, y, 182, height, "F");
    }

    doc.setTextColor(32, 33, 36);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    doc.text(String(index + 1), 18, y + 7);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(names, 27, y + 6);

    if (meta.length) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(meta, 27, y + 6 + names.length * 4.5);
    }

    doc.setTextColor(32, 33, 36);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");

    doc.text(String(quantity), 121, y + 7, {
      align: "center"
    });

    doc.text(money(product.price), 157, y + 7, {
      align: "right"
    });

    doc.setFont("helvetica", "bold");

    doc.text(money(product.price * quantity), 193, y + 7, {
      align: "right"
    });

    y += height;

    doc.setDrawColor(225, 225, 225);
    doc.line(14, y, 196, y);
  });

  y += 7;

  if (y + 43 > 267) {
    doc.addPage();
    header();
    y = 42;
  }

  // Commercial conditions
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(14, y, 90, 43, 2, 2, "F");

  doc.setTextColor(32, 33, 36);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Condiciones comerciales", 19, y + 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  const conditions = doc.splitTextToSize(
    "Precios y disponibilidad sujetos a confirmaci\u00f3n. Esta cotizaci\u00f3n no acredita compra, reserva ni pago. El costo de env\u00edo no est\u00e1 incluido.",
    80
  );

  doc.text(conditions, 19, y + 14);

  // Order summary
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(111, y, 85, 43, 2, 2, "F");

  doc.setFontSize(10);
  doc.text("Subtotal", 116, y + 8);
  doc.text(money(subtotal), 191, y + 8, {
    align: "right"
  });

  doc.setFontSize(9);
  doc.text("Env\u00edo", 116, y + 17);
  doc.text("Por coordinar", 191, y + 17, {
    align: "right"
  });

  doc.setFillColor(255, 190, 0);
  doc.roundedRect(111, y + 24, 85, 19, 2, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("TOTAL REFERENCIAL", 116, y + 30);

  doc.setFontSize(17);
  doc.text(money(subtotal), 191, y + 39, {
    align: "right"
  });

  // Footer on every page
  const pages = doc.getNumberOfPages();

  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setDrawColor(255, 190, 0);
    doc.line(14, 274, 196, 274);

    doc.setTextColor(95, 95, 95);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);

    doc.text(
      "Ferreter\u00eda Cayo | Leymebamba, Chachapoyas, Amazonas, Per\u00fa",
      14, 280
    );

    doc.text(
      "WhatsApp: 992 110 555 | ferreteria-cayo.vercel.app",
      14, 286
    );

    doc.text(`P\u00e1gina ${page} de ${pages}`, 196, 286, {
      align: "right"
    });
  }

  doc.save(`${code}.pdf`);
}