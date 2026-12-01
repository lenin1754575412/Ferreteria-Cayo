const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const root = process.cwd();

const folder = path.join(root, "public", "productos");

const normalize = text =>
  String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const photos = {};

for (const file of fs.readdirSync(folder)) {
  if (!/\.(jpg|jpeg|png|webp|avif)$/i.test(file)) continue;

  const key = normalize(
    file.replace(/\.[^.]+$/, "")
  );

  photos[key] = "/productos/" + encodeURIComponent(file);
}

const destination = path.join(
  root,
  "src/features/catalog/data/individualPhotos.ts"
);

fs.writeFileSync(
  destination,
  "export const individualPhotos: Record<string, string> = " +
  JSON.stringify(photos, null, 2) + ";\n",
  "utf8"
);

const { loadTS } = require("./init-db.cjs");

const { products } = loadTS(
  "src/features/catalog/data/store.ts"
);

const escape = value => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

const codes = {
  "herramientas-manuales": "hm",
  "herramientas-electricas": "he",
  "accesorios-de-ferreteria": "af",
  "equipos-de-proteccion": "ep",
  "puertas-y-ventanas": "pv"
};

const counters = {};

const rows = products.map(product => {
  const category = normalize(product.cat);

  counters[category] = (counters[category] || 0) + 1;

  const key = normalize(product.name);
  const filename = key + ".jpg";

  const code = codes[category];

  const candidate = code
    ? path.join(
        root,
        "public/productos-reales",
        code + String(counters[category]).padStart(3, "0") + ".jpg"
      )
    : "";

  const hasCandidate = candidate && fs.existsSync(candidate);

  return {
    name: product.name,
    brand: product.brand,
    filename,
    current: photos[key],
    candidate: hasCandidate ? candidate : ""
  };
});

const report = path.resolve(
  root, "..", "Cayo-Revision-Fotografias.html"
);

const cards = rows.map(p => `
  <article>
    ${p.current
      ? `<img src="${escape(pathToFileURL(
          path.join(folder, decodeURIComponent(p.current.split("/").pop()))
        ).href)}">`
      : p.candidate
        ? `<img src="${escape(pathToFileURL(p.candidate).href)}">`
        : `<div class="missing">Foto pendiente</div>`}

    <h3>${escape(p.name)}</h3>
    <p>${escape(p.brand)}</p>

    <strong>${p.current
      ? "Fotografia asignada"
      : p.candidate
        ? "Fotografia candidata: verificar"
        : "Sin fotografia individual"}</strong>

    <p>Guardar imagen con este nombre:</p>
    <code>${escape(p.filename)}</code>

    ${p.candidate
      ? `<p><a href="${escape(pathToFileURL(p.candidate).href)}">Abrir foto candidata</a></p>`
      : ""}
  </article>
`).join("");

fs.writeFileSync(report, `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Revision de fotografias Cayo</title>
<style>
body{font:15px Arial;background:#f4f6f8;color:#142333;padding:25px}
h1{margin-bottom:8px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
article{background:white;border:1px solid #ddd;border-radius:12px;padding:15px;overflow-wrap:anywhere}
img,.missing{width:100%;height:180px;object-fit:contain;background:#f5f5f5}
.missing{display:grid;place-items:center;color:#77818b}
code{font-size:12px;background:#fff4c5;padding:5px}
strong{color:#8a6800}
</style>
</head>
<body>
<h1>Ferreteria Cayo - Fotografias</h1>
<p>Verifica las fotos candidatas antes de asignarlas.</p>
<p>Carpeta de fotos: ${escape(folder)}</p>
<div class="grid">${cards}</div>
</body>
</html>
`, "utf8");

console.log("PRODUCTOS DEL CATALOGO:", rows.length);
console.log("FOTOS ASIGNADAS:", rows.filter(p => p.current).length);
console.log("FOTOS CANDIDATAS:", rows.filter(p => p.candidate && !p.current).length);
console.log("PENDIENTES:", rows.filter(p => !p.current).length);
console.log("INFORME:", report);