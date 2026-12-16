import { Header } from "@/features/navigation";
import { Footer } from "@/features/layout";
import { FavoritesList } from "@/features/catalog/ui/organisms/FavoritesList";
import { getCatalogProducts } from "@/features/catalog/server/product.repository";
export const dynamic = "force-dynamic";
export const metadata = { title: "Mis favoritos", robots: { index: false, follow: true } };
export default async function FavoritesPage() {
  const products = await getCatalogProducts();
  return <><Header/><main className="wrap cayo-favorites-page"><h1>Mis favoritos</h1><p>Productos guardados en este navegador.</p><FavoritesList products={products}/></main><Footer/></>;
}
