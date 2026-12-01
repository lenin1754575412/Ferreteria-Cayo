import Link from "next/link";
import { Tag, ArrowRight, Percent } from "lucide-react";
import { Header } from "@/features/navigation";
import { Footer } from "@/features/layout";
import { ProductGrid } from "@/features/catalog";
import { getCatalogProducts } from "@/features/catalog/server/product.repository";

export const dynamic = "force-dynamic";

export default async function Promociones() {
  const products = await getCatalogProducts();

  const offers = products
    .filter(product =>
      product.active !== false &&
      Number(product.oldPrice) > Number(product.price)
    )
    .sort((a, b) => {
      const discountA = 1 - a.price / Number(a.oldPrice);
      const discountB = 1 - b.price / Number(b.oldPrice);

      return discountB - discountA;
    });

  return (
    <>
      <Header />

      <section className="cayo-promo-heading">
        <div className="wrap">

          <div className="cayo-promo-crumb">
            <Link href="/">Inicio</Link>
            <span>/</span>
            <span>Promociones</span>
          </div>

          <div className="cayo-promo-label">
            <Tag size={17} />
            OFERTAS ESPECIALES
          </div>

          <h1>Promociones y descuentos</h1>

          <p className="cayo-promo-description">
            Encuentra las mejores oportunidades
            para tus proyectos.
          </p>

          <div className="cayo-promo-summary">

            <div className="cayo-promo-count">
              <Percent size={19} />
              {offers.length} {offers.length === 1
                ? "producto en oferta"
                : "productos en oferta"}
            </div>

            <Link href="/productos">
              Ver catálogo completo
              <ArrowRight size={17} />
            </Link>

          </div>
        </div>
      </section>

      <main className="wrap cayo-promo-content">

        <div className="cayo-promo-title">
          <h2>Descubre nuestras ofertas</h2>
          <span>Ordenado por mayor descuento</span>
        </div>

        {offers.length > 0 ? (
          <ProductGrid products={offers} />
        ) : (
          <div className="empty">
            <Tag size={36} />
            <h2>No hay promociones disponibles</h2>
            <p>Explora nuestro catálogo de productos.</p>
            <Link href="/productos" className="btn">
              Ver productos
            </Link>
          </div>
        )}

      </main>

      <Footer />
    </>
  );
}