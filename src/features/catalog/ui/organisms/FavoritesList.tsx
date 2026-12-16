"use client";
import Link from "next/link";
import { useFavoriteIds } from "../molecules/FavoriteButton";
import { ProductGrid } from "./ProductGrid";
import type { Product } from "../../data/store";
export function FavoritesList({ products }: { products: Product[] }) {
  const ids = useFavoriteIds();
  const favorites = products.filter(p => ids.includes(p.id));
  return favorites.length ? <ProductGrid products={favorites} /> : <div className="empty"><h2>Aún no tienes favoritos disponibles</h2><p>Guarda productos con el icono de corazón.</p><Link className="btn" href="/productos">Explorar catálogo</Link></div>;
}
