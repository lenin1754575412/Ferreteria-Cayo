import type { Product } from "../data/store";
import { matchesSubcategory } from "./subcategoryProducts";

export type CatalogSearchParams = {
  q?: string;
  categoria?: string;
  subcategoria?: string;
  marca?: string;
  precio?: string;
  ordenar?: string;
  stock?: string;
  ofertas?: string;
  pagina?: string;
};

export function normalize(value: unknown) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function filterProducts(
  products: Product[],
  params: CatalogSearchParams
) {
  const words = normalize(params.q)
    .split(/\s+/)
    .filter(Boolean);

  const result = products.filter(product => {
    if (product.active === false) return false;
    if (params.subcategoria && !matchesSubcategory(product, params.subcategoria)) return false;

    const text = normalize([
      product.name,
      product.cat,
      product.brand,
      product.description,
      product.sku
    ].join(" "));

    if (!words.every(word => text.includes(word))) {
      return false;
    }

    if (
      params.categoria &&
      normalize(product.cat) !== normalize(params.categoria)
    ) return false;

    if (
      params.marca &&
      normalize(product.brand) !== normalize(params.marca)
    ) return false;

    const price = Number(product.price);

    if (params.stock === "1" && product.stock <= 0) {
      return false;
    }

    if (
      params.ofertas === "1" &&
      !(Number(product.oldPrice) > price)
    ) return false;

    if (params.precio === "0-50" && price >= 50) {
      return false;
    }

    if (
      params.precio === "50-100" &&
      (price < 50 || price > 100)
    ) return false;

    if (
      params.precio === "100-250" &&
      (price <= 100 || price > 250)
    ) return false;

    if (params.precio === "250+" && price <= 250) {
      return false;
    }

    return true;
  });

  if (params.ordenar === "precio-asc") {
    result.sort((a, b) => a.price - b.price);
  }

  if (params.ordenar === "precio-desc") {
    result.sort((a, b) => b.price - a.price);
  }

  if (params.ordenar === "nombre") {
    result.sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  return result;
}
