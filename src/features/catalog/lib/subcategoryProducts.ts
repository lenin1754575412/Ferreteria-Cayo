import type { Product } from "../data/store";

const groups: Record<string, Record<string, string[]>> = {
  "Herramientas Manuales": {
    Martillos: ["martillo"], Llaves: ["llave"], Alicates: ["alicate"],
    Destornilladores: ["destornillador"], "Medición": ["cinta métrica", "medidor", "flexómetro"]
  },
  "Herramientas Eléctricas": {
    Taladros: ["taladro"], Amoladoras: ["amoladora"], Atornilladores: ["atornillador"],
    Sierras: ["sierra"], Lijadoras: ["lijadora"]
  },
  "Materiales de Construcción": {
    Adhesivos: ["pegamento", "adhesivo"], Selladores: ["sellador"], Siliconas: ["silicona"],
    Espumas: ["espuma"], Yeso: ["yeso"]
  },
  "Pinturas y Acabados": {
    Pinturas: ["pintura"], Esmaltes: ["esmalte"], Rodillos: ["rodillo"], Brochas: ["brocha"],
    Acabados: ["pintura", "esmalte", "barniz", "acabado"]
  },
  "Iluminación": {
    "Focos LED": ["foco led"], Reflectores: ["reflector"], "Paneles LED": ["panel led"],
    Extensiones: ["extensión"], Accesorios: ["accesorio", "adaptador", "enchufe", "interruptor", "tomacorriente"]
  },
  "Tuberías y Fontanería": {
    "Tubos PVC": ["tubo pvc"], Codos: ["codo"], Tees: ["tee"], "Pegamentos PVC": ["pegamento pvc"],
    "Grifería": ["grifo", "ducha", "llave angular", "flexible de abasto", "válvula"]
  },
  "Cerraduras y Seguridad": {
    Candados: ["candado"], Cerraduras: ["cerradura"], Cerrojos: ["cerrojo"],
    Manijas: ["manija"], Seguridad: ["candado", "cerradura", "cerrojo", "seguridad"]
  },
  "Accesorios de Ferretería": {
    Tornillos: ["tornillo"], Clavos: ["clavo"], Tarugos: ["tarugo"],
    Tuercas: ["tuerca", "arandela"], Cintas: ["cinta"]
  },
  "Equipos de Protección": {
    Guantes: ["guante"], Lentes: ["lente"], Cascos: ["casco"], Mascarillas: ["mascarilla"], Chalecos: ["chaleco"]
  },
  "Puertas y Ventanas": {
    Manijas: ["manija"], Bisagras: ["bisagra"], Rieles: ["riel"], Burletes: ["burlete"], Pasadores: ["pasador"]
  },
  "Herramientas de Jardín": {
    Palas: ["pala"], Rastrillos: ["rastrillo"], Tijeras: ["tijera"], Mangueras: ["manguera"], Riego: ["regadera", "manguera", "riego"]
  },
  "Cemento y Áridos": {
    Cemento: ["cemento"], Mortero: ["mortero"], Arena: ["arena"], Piedra: ["piedra"],
    "Material de obra": ["ladrillo", "bloque", "mortero", "cemento", "arena", "piedra"]
  }
};

function key(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

export function matchesSubcategory(product: Product, title: string) {
  const group = Object.entries(groups).find(([category]) => key(category) === key(product.cat))?.[1];
  const terms = group && Object.entries(group).find(([name]) => key(name) === key(title))?.[1];
  if (!terms) return false;
  const name = key(product.name);
  if (key(title) === "cerraduras" && name.includes("manija")) return false;
  return terms.some(term => name.includes(key(term)));
}

function usablePhoto(image?: string) {
  return Boolean(image && !/foto-pendiente|placeholder|\/categorias\/|\/subcategorias\//i.test(image));
}

export function getSubcategoryCards(
  category: string,
  products: Product[],
  items: { title: string; img: string }[]
) {
  const used = new Set<string>();
  return items.flatMap(item => {
    const matched = products.filter(p => p.active !== false && key(p.cat) === key(category) && matchesSubcategory(p, item.title));
    if (!matched.length) return [];
    const photos = matched.flatMap(p => [p.img, ...(p.images ?? [])]).filter(usablePhoto);
    const image = photos.find(photo => !used.has(photo)) || photos[0] || item.img;
    used.add(image);
    const query = new URLSearchParams({ categoria: category, subcategoria: item.title });
    return [{ title: item.title, image, href: "/productos?" + query.toString() }];
  });
}
