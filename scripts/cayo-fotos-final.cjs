const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");

const root = process.cwd();
const folder = path.join(root, "public/productos");
const review = path.resolve(root, "../Cayo-Fotos-Nuevas");
const manifest = path.join(review, "fotos.json");

fs.mkdirSync(review, { recursive: true });

const { loadTS } = require("./init-db.cjs");

const { products } = loadTS(
    "src/features/catalog/data/store.ts"
);

const key = value => String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const hash = data =>
    crypto.createHash("sha256").update(data).digest("hex");

const escape = value => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const blocked = new Set();

const sources = {
    "alicate-universal-8-pulgadas":
        "https://www.promart.pe/alicate-8-universal-uso-rudo-mango-pvc-profesional-17308-truper-1001328205/p",

    "amoladora-angular-4-1-2-pulgadas":
        "https://www.promart.pe/amoladora-4-1-2-d4120-900w/p",

    "atornillador-inalambrico-12v":
        "https://mundoconstructor.com.pe/producto/taladro-atornillador-inalambrico-1-4-12v-2-baterias-4-0ah-cargador-df033dsmj-makita/",

    "arena-fina-para-tarrajeo-40-kg":
        "https://ferreteriacromat.pe/producto/arena-fina-bolsa-40-kg/",

    "arena-gruesa-bolsa-40-kg":
        "https://ferreteriacromat.pe/producto/arena-gruesa-bolsa-40kg/",

    "bloque-de-concreto-39-x-19-x-14-cm":
        "https://bloquesdelpacifico.com/producto/bloque-de-concreto-b14/"
};

async function request(url, limit = 6000000) {
    const target = new URL(url);

    if (target.protocol !== "https:") {
        throw Error("URL no segura");
    }

    if (blocked.has(target.hostname)) {
        throw Error("Proveedor bloqueado");
    }

    const response = await fetch(url, {
        signal: AbortSignal.timeout(12000),
        headers: {
            "User-Agent": "CayoCatalogReview/1.0",
            "Accept": "*/*"
        }
    });

    if ([401,403,429].includes(response.status)) {
        blocked.add(target.hostname);
    }

    if (!response.ok) {
        await response.body?.cancel();
        throw Error("HTTP " + response.status);
    }

    if (new URL(response.url).protocol !== "https:") {
        await response.body?.cancel();
        throw Error("Redireccion no segura");
    }

    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;

    try {
        while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            total += value.length;

            if (total > limit) {
                throw Error("Archivo demasiado grande");
            }

            chunks.push(Buffer.from(value));
        }
    } finally {
        await reader.cancel().catch(() => {});
    }

    return {
        bytes: Buffer.concat(chunks),
        url: response.url
    };
}

function extension(buffer) {
    if (buffer.length < 1000) return null;

    if (
        buffer[0] === 255 &&
        buffer[1] === 216 &&
        buffer[2] === 255
    ) return "jpg";

    if (
        buffer.subarray(0,8).equals(
            Buffer.from([137,80,78,71,13,10,26,10])
        )
    ) return "png";

    if (
        buffer.toString("ascii",0,4) === "RIFF" &&
        buffer.toString("ascii",8,12) === "WEBP"
    ) return "webp";

    return null;
}

async function fromPage(url) {
    const result = await request(url);
    const html = result.bytes.toString("utf8");

    for (const match of html.matchAll(
        /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    )) {
        try {
            const queue = [JSON.parse(match[1])];

            while (queue.length) {
                const item = queue.shift();

                if (!item || typeof item !== "object") continue;

                if (Array.isArray(item)) {
                    queue.push(...item);
                    continue;
                }

                if ([item["@type"]].flat().includes("Product")) {
                    const img = [item.image].flat()[0];

                    const imageUrl = typeof img === "string"
                        ? img
                        : img?.url || img?.contentUrl;

                    if (imageUrl) {
                        return {
                            image: new URL(imageUrl,result.url).href,
                            title: item.name || "",
                            source: url
                        };
                    }
                }

                if (item["@graph"]) queue.push(item["@graph"]);
            }
        } catch {}
    }

    return null;
}

const ignored = new Set([
    "de","para","con","y","en","la","el",
    "pulgada","pulgadas","pack","x"
]);

function words(value) {
    return key(value).split("-")
        .filter(w => w && !ignored.has(w));
}

async function searchProduct(product) {
    const query = product.name + " " +
        (product.brand === "Cayo" ? "" : product.brand);

    const url =
        "https://www.promart.pe/api/catalog_system/pub/products/search?ft=" +
        encodeURIComponent(query.trim()) +
        "&_from=0&_to=9";

    const response = await request(url);

    const items = JSON.parse(
        response.bytes.toString("utf8")
    );

    if (!Array.isArray(items)) return null;

    const expected = words(product.name);

    const numbers = expected.filter(
        w => /^\d/.test(w)
    );

    const matches = items.map(item => {
        const title = item.productName || "";
        const tokens = words(title);

        const brandOK =
            product.brand === "Cayo" ||
            key(item.brand) === key(product.brand) ||
            tokens.includes(key(product.brand));

        const numbersOK =
            numbers.every(n => tokens.includes(n));

        const score = expected.filter(
            word => tokens.includes(word)
        ).length / Math.max(1, expected.length);

        const sku = item.items?.find(
            i => i.images?.length
        );

        return {
            title,
            score,
            brandOK,
            numbersOK,
            image: sku?.images?.[0]?.imageUrl,
            source: item.link || url
        };
    }).filter(item =>
        item.image &&
        item.brandOK &&
        item.numbersOK &&
        item.score >= 0.65
    ).sort((a,b) => b.score - a.score);

    return matches[0] || null;
}

async function scan() {
    const rows = [];
    const seen = new Set();

    for (const product of products) {
        const slug = key(product.name);

        const row = {
            id: rows.length + 1,
            name: product.name,
            brand: product.brand,
            slug
        };

        try {
            let candidate = null;

            if (sources[slug]) {
                try {
                    candidate = await fromPage(sources[slug]);
                } catch {}
            }

            if (!candidate) {
                candidate = await searchProduct(product);
            }

            if (!candidate) {
                throw Error("Sin coincidencia suficiente");
            }

            const result = await request(candidate.image);
            const ext = extension(result.bytes);

            if (!ext) {
                throw Error("Formato no admitido");
            }

            const fingerprint = hash(result.bytes);

            if (seen.has(fingerprint)) {
                throw Error("Imagen repetida");
            }

            seen.add(fingerprint);

            row.file = slug + "." + ext;
            row.source = candidate.source;
            row.title = candidate.title;

            fs.writeFileSync(
                path.join(review,row.file),
                result.bytes
            );

        } catch (error) {
            row.error = error.message;
        }

        rows.push(row);

        console.log(
            "[" + rows.length + "/" + products.length + "]",
            row.file ? "DESCARGADA:" : "SIN COINCIDENCIA:",
            product.name
        );

        await new Promise(
            resolve => setTimeout(resolve,600)
        );
    }

    fs.writeFileSync(
        manifest,
        JSON.stringify(rows,null,2)
    );

    const cards = rows.map(row => `
        <article>
            <h3>${row.id}. ${escape(row.name)}</h3>
            <p>${escape(row.brand)}</p>

            ${row.file
                ? `<img src="${escape(pathToFileURL(
                    path.join(review,row.file)
                ).href)}">`
                : `<p>Sin imagen descargada</p>`}

            <p>${escape(row.title || row.error || "")}</p>

            ${row.source
                ? `<a href="${escape(row.source)}">Proveedor</a>`
                : ""}

            <p><a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
                row.name + " " + row.brand
            )}">Buscar imagen exacta</a></p>
        </article>
    `).join("");

    fs.writeFileSync(
        path.join(review,"revision.html"),
        `<!DOCTYPE html>
        <html lang="es">
        <meta charset="UTF-8">
        <title>Fotografias Cayo</title>

        <style>
          body{
            font:15px Arial;
            background:#f3f5f7;
            color:#142333;
            padding:25px
          }
          main{
            display:grid;
            grid-template-columns:repeat(
                auto-fit,minmax(240px,1fr)
            );
            gap:18px
          }
          article{
            background:white;
            padding:16px;
            border-radius:12px;
            border:1px solid #ddd
          }
          img{
            width:100%;
            height:220px;
            object-fit:contain
          }
          a{color:#1556bb}
        </style>

        <h1>Ferreteria Cayo - Fotografias</h1>
        <p>Descargadas: ${
            rows.filter(r => r.file).length
        } de ${rows.length}</p>

        <p>Verificar marca, modelo, medidas
        y permiso de uso antes de instalar.</p>

        <main>${cards}</main>
        </html>`
    );

    console.log("==========================");
    console.log("TOTAL:",products.length);
    console.log(
        "DESCARGADAS:",rows.filter(r => r.file).length
    );
    console.log(
        "FALTANTES:",rows.filter(r => !r.file).length
    );
    console.log("==========================");
}

function apply() {
    const answer = String(process.argv[3] || "");
    const ids = new Set(
        answer.split(",").map(v => Number(v.trim()))
    );

    const rows = JSON.parse(
        fs.readFileSync(manifest,"utf8")
    );

    const selected = rows.filter(
        row => row.file && ids.has(row.id)
    );

    if (!selected.length) {
        console.log("No se aprobaron fotografias.");
        return;
    }

    const backup = path.join(
        review,
        "respaldo-" + Date.now()
    );

    fs.mkdirSync(backup,{recursive:true});

    const mapPath = path.join(
        root,
        "src/features/catalog/data/individualPhotos.ts"
    );

    const repoPath = path.join(
        root,
        "src/features/catalog/server/product.repository.ts"
    );

    fs.copyFileSync(
        mapPath,path.join(backup,"individualPhotos.ts")
    );

    fs.copyFileSync(
        repoPath,path.join(backup,"product.repository.ts")
    );

    const known = new Set(
        products.map(p => key(p.name))
    );

    const plans = selected.map(row => {
        if (
            !known.has(row.slug) ||
            path.basename(row.file) !== row.file ||
            key(path.parse(row.file).name) !== row.slug
        ) throw Error("Archivo incompatible");

        const bytes = fs.readFileSync(
            path.join(review,row.file)
        );

        if (!extension(bytes)) {
            throw Error("Imagen invalida");
        }

        return {row,bytes};
    });

    // Detectar copias antiguas incorrectas.

    const oldDir = path.join(
        root,"public/productos-reales"
    );

    const oldHashes = new Set();

    if (fs.existsSync(oldDir)) {
        for (const file of fs.readdirSync(oldDir)) {
            const p = path.join(oldDir,file);

            if (
                fs.statSync(p).isFile() &&
                /\.(jpg|jpeg|png|webp)$/i.test(file)
            ) {
                oldHashes.add(hash(fs.readFileSync(p)));
            }
        }
    }

    // Respaldar las imagenes originales.

    for (const file of fs.readdirSync(folder)) {
        const p = path.join(folder,file);

        if (
            fs.statSync(p).isFile() &&
            /\.(jpg|jpeg|png|webp|avif)$/i.test(file)
        ) {
            fs.copyFileSync(p,path.join(backup,file));

            const oldCopy = oldHashes.has(
                hash(fs.readFileSync(p))
            );

            const replacement = selected.some(
                row => row.slug === key(path.parse(file).name)
            );

            if (oldCopy || replacement) {
                fs.unlinkSync(p);
            }
        }
    }

    for (const {row,bytes} of plans) {
        fs.writeFileSync(
            path.join(folder,row.file),bytes
        );

        console.log("INSTALADA:",row.name);
    }

    // Reconstruir el mapa de fotografias.

    const photos = {};

    for (const file of fs.readdirSync(folder)) {
        if (!/\.(jpg|jpeg|png|webp|avif)$/i.test(file)) {
            continue;
        }

        const slug = key(path.parse(file).name);

        if (known.has(slug)) {
            photos[slug] =
                "/productos/" + encodeURIComponent(file);
        }
    }

    fs.writeFileSync(
        mapPath,
        "export const individualPhotos: Record<string, string> = " +
        JSON.stringify(photos,null,2) + ";\n",
        "utf8"
    );

    // Priorizar las fotografias individuales.

    let repo = fs.readFileSync(repoPath,"utf8");

    repo = repo.replace(
        /\.\.\.customPhotos,\s*\.\.\.\(individual \? \[individual\] : \[\]\)/,
        "...(individual ? [individual] : []),\n      ...customPhotos"
    );

    fs.writeFileSync(repoPath,repo,"utf8");

    console.log("==========================");
    console.log("FOTOS INSTALADAS:",selected.length);
    console.log("PRODUCTOS CON FOTO:",Object.keys(photos).length);
    console.log(
        "RESTANTES:",products.length - Object.keys(photos).length
    );
    console.log("RESPALDO:",backup);
    console.log("==========================");
}

async function main() {
    if (process.argv[2] === "--apply") {
        apply();
    } else {
        await scan();
    }
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});