export const dynamic="force-dynamic";
import Link from "next/link";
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

  const pageSize = 24;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const requested = Number(searchParams.pagina);
  const page = Number.isSafeInteger(requested) && requested >= 1 ? Math.min(requested, pageCount) : 1;
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  function pageHref(target: number) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (key !== 'pagina' && typeof value === 'string' && value) query.set(key, value);
    }
    if (target > 1) query.set('pagina', String(target));
    return '/productos' + (query.size ? '?' + query.toString() : '');
  }

  const title =
    searchParams.ofertas === "1"
      ? "Ofertas"
      : searchParams.subcategoria || searchParams.categoria ||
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
          subcategoria={searchParams.subcategoria}
          marca={searchParams.marca}
          precio={searchParams.precio}
          ordenar={searchParams.ordenar}
          stock={searchParams.stock === "1"}
          ofertas={searchParams.ofertas === "1"}
        />

        <section className="catalog">
          <div className="cayo-catalog-tools"><Link href="/favoritos">♥ Mis favoritos</Link>{filtered.length > 0 && <span>Página {page} de {pageCount}</span>}</div>
          <ProductGrid products={visible} />
          {pageCount > 1 && <nav className="cayo-pagination" aria-label="Páginas del catálogo">
            {page > 1 && <Link href={pageHref(page-1)}>Anterior</Link>}
            {Array.from({length:pageCount},(_,i)=>i+1).filter(n=>n===1||n===pageCount||Math.abs(n-page)<=2).map(n=><Link key={n} href={pageHref(n)} aria-current={n===page?"page":undefined}>{n}</Link>)}
            {page < pageCount && <Link href={pageHref(page+1)}>Siguiente</Link>}
          </nav>}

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
