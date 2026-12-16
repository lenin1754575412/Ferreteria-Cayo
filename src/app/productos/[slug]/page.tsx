export const dynamic="force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import {
  notFound
} from "next/navigation";

import {
  Header
} from "@/features/navigation";

import {
  Footer
} from "@/features/layout";

import {
  ProductGrid
} from "@/features/catalog";

import {
  ProductDetail
} from "@/features/catalog/ui/organisms/ProductDetail";

import {
  getCatalogProducts,
  getProductBySlug
} from "@/features/catalog/server/product.repository";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Producto no encontrado', robots: { index: false } };
  const description = product.description.slice(0, 160);
  const url = '/productos/' + encodeURIComponent(product.slug);
  return { title: product.name, description, alternates: { canonical: url }, openGraph: { title: product.name, description, url, images: product.img ? [{ url: product.img, alt: product.name }] : [] } };
}

export default async function ProductPage(
  props: {
    params: Promise<{
      slug: string;
    }>;
  }
) {
  const params = await props.params;

  const product =
    await getProductBySlug(
      params.slug
    );

  if (!product) {
    notFound();
  }

  const products =
    await getCatalogProducts();

  const related =
    products
      .filter(
        (item) =>
          item.cat === product.cat &&
          item.id !== product.id
      )
      .slice(0, 4);

  return (
    <>

      <Header />

      <div className="crumb">
        <div className="wrap">
          <Link href="/">Inicio</Link> / <Link href="/productos">Productos</Link> / {product.name}
        </div>
      </div>

      <main className="wrap cayo-product-detail-page">

        <ProductDetail
          product={product}
        />

        {related.length > 0 ? (
          <>
            <div className="section-head">
              <div>
                <span className="eyebrow dark">
                  TAMBIÉN TE PUEDE INTERESAR
                </span>

                <h2 className="title">
                  Productos relacionados
                </h2>
              </div>
            </div>

            <ProductGrid
              products={related}
            />
          </>
        ) : null}

      </main>

      <Footer />

    </>
  );
}