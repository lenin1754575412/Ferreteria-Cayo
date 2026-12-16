import {
  Header,
} from "@/features/navigation";

import {
  Footer,
} from "@/features/layout";

import {
  CategoryGrid,
  ProductGrid,
  categoryFromSlug,
  filterProducts,
  makeSubcategories,
  type CategoryGridItem,
} from "@/features/catalog";

import {
  PageHero,
} from "@/shared/ui";
import { getCatalogProducts } from "@/features/catalog/server/product.repository";
import { getSubcategoryCards } from "@/features/catalog/lib/subcategoryProducts";

export const dynamic = "force-dynamic";

export default async function SubcategoryPage(
  props: {
    params: Promise<{
      slug: string;
    }>;
  }
) {
  const params = await props.params;

  const title =
    categoryFromSlug(
      params.slug
    );

  const subcategories =
    makeSubcategories(
      title
    );

  const products = filterProducts(await getCatalogProducts(), { categoria: title });
  const categoryItems: CategoryGridItem[] = getSubcategoryCards(title, products, subcategories);

  return (
    <>

      <Header />

      <PageHero
        title={title}
        description="Productos seleccionados para tus proyectos."
      />

      <div className="crumb">

        <div className="wrap">
          ⌂ Inicio / Productos / {title}
        </div>

      </div>

      <main className="wrap">

        {categoryItems.length > 0 && (
          <>
            <h2 className="title small-title">Explora {title}</h2>
            <CategoryGrid items={categoryItems} compact />
          </>
        )}

        <div className="section-head deals-head">

          <div>

            <span className="eyebrow dark">
              RECOMENDADOS
            </span>

            <h2 className="title">
              Productos de {title}
            </h2>

          </div>

        </div>

        <ProductGrid
          products={products}
          compact
        />

      </main>

      <Footer />

    </>
  );
}
