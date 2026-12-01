export const dynamic="force-dynamic";
import {
  Header
} from "@/features/navigation";

import {
  Footer
} from "@/features/layout";

import {
  CatalogFilters,
  ProductGrid,
  filterProducts,
  type CatalogSearchParams
} from "@/features/catalog";

import {
  getCatalogProducts
} from "@/features/catalog/server/product.repository";



export default async function Productos(
  props: {
    searchParams: Promise<CatalogSearchParams>;
  }
) {
  const searchParams = await props.searchParams;

  const products =
    await getCatalogProducts();

  const filtered =
    filterProducts(
      products,
      searchParams
    );

  const title =
    searchParams.ofertas === "1"
      ? "Ofertas"
      : searchParams.categoria ||
        (
          searchParams.q
            ? `Resultados para “${searchParams.q}”`
            : "Nuestros productos"
        );

  return (
    <>

      <Header />

      <section className="cayo-catalog-heading">
  <div className="wrap">

    <div className="cayo-catalog-crumb">
      <a href="/">Inicio</a>
      <span>/</span>
      <a href="/productos">Productos</a>
    </div>

    <span className="cayo-catalog-label">
      CATÁLOGO CAYO
    </span>

    <h1>
      {title.startsWith("Resultados para")
        ? "Resultados de búsqueda"
        : title}
    </h1>

    {title.startsWith("Resultados para") && (
      <p className="cayo-catalog-query">
        {title.replace(/^Resultados para\s*/, "")}
      </p>
    )}

    <p className="cayo-catalog-count">
      {filtered.length} {filtered.length === 1
        ? "producto encontrado"
        : "productos encontrados"}
    </p>

  </div>
</section>

      <main className="wrap products-layout">

        <CatalogFilters
          products={products}
          q={searchParams.q}
          categoria={searchParams.categoria}
          marca={searchParams.marca}
          precio={searchParams.precio}
          ordenar={searchParams.ordenar}
          stock={searchParams.stock === "1"}
          ofertas={searchParams.ofertas === "1"}
        />

        <section className="catalog">

          <ProductGrid
            products={filtered}
          />

          {filtered.length === 0 ? (
            <div className="empty">

              <h2>
                No encontramos productos
              </h2>

              <a
                className="btn"
                href="/productos"
              >
                Ver catálogo completo
              </a>

            </div>
          ) : null}

        </section>

      </main>

      <Footer />

    </>
  );
}