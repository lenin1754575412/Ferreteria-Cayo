import { neon } from "@neondatabase/serverless";
import { products as initialProducts, type Product } from "@/features/catalog/data/store";
import { AuthError } from "./neon-auth";

export async function products(
  includeInactive = false
): Promise<Product[]> {
  const url = process.env.DATABASE_URL;

  if (!url) {
    if (includeInactive) {
      throw new AuthError("Falta DATABASE_URL en el servidor.", 503);
    }
    return initialProducts.filter(product => product.active !== false);
  }

  const sql = neon(url);

  const rows = await sql`
    SELECT p.*, c.name AS cat
    FROM products p
    JOIN categories c ON c.id = p.category_id
    WHERE (${includeInactive}::boolean OR p.active = 1)
    ORDER BY p.name
  `;

  return rows.map(p => {
    const images: string[] = JSON.parse(p.images_json);
    const specs = JSON.parse(p.specs_json);

    return {
      id: p.id,
      sku: p.sku,
      slug: p.slug,
      name: p.name,
      cat: p.cat,
      brand: p.brand,
      description: p.description,
      price: Number(p.price_cents) / 100,
      priceUsd: Number(p.usd_cents) / 100,
      oldPrice: p.old_price_cents == null
        ? undefined
        : Number(p.old_price_cents) / 100,
      stock: Number(p.stock),
      img: images[0] || "/productos/foto-pendiente.svg",
      images,
      specs: {
        ...specs,
        Stock: `${p.stock} unidades`
      },
      weight: Number(p.weight),
      dimensions: p.dimensions,
      warranty: p.warranty,
      badge: p.badge || undefined,
      active: Number(p.active) === 1,
      featured: Number(p.featured) === 1
    };
  });
}
