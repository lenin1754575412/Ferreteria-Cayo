"use client";

import {
  MessageCircle,
  PackageCheck
} from "lucide-react";

import type {
  Product
} from "../../data/store";

import {
  AddToCartButton
} from "@/features/cart/ui/AddToCartButton";

import {
  contactConfig
} from "@/features/contact";

export function ProductDetail({
  product
}: {
  product: Product;
}) {

  const message =
    encodeURIComponent(
      `Hola Ferretería Cayo, quiero consultar por ${product.name}, SKU ${product.sku}`
    );

  return (
    <div className="product-detail">

      <div className="product-detail-image">
        <div className="product-gallery">{(product.images || []).slice(1).map((src,index)=><img key={index} src={src} alt={`${product.name} vista ${index+2}`} />)}</div>

        <img
          src={product.img}
          alt={product.name}
        />

      </div>

      <div className="product-detail-info">

        {product.brand && product.brand.trim().toLowerCase() !== "cayo" ? (
    <p className="product-brand">
        {product.brand}
    </p>
) : null}

        <h1>
          {product.name}
        </h1>

        <p>Categoría: {product.cat}{typeof product.priceUsd === "number" && Number.isFinite(product.priceUsd) && product.priceUsd > 0 ? ` · Precio USD: $ ${product.priceUsd.toFixed(2)}` : null}</p>
        {typeof product.weight === "number" && product.weight > 0 && (
  <p>Peso: {product.weight} kg</p>
)}

{product.dimensions && product.dimensions.trim() && !/por completar|pendiente/i.test(product.dimensions) && (
  <p>Dimensiones: {product.dimensions}</p>
)}

{product.warranty && product.warranty.trim() && !/por completar|pendiente/i.test(product.warranty) && (
  <p>Garantía: {product.warranty}</p>
)}
        {product.sku && !/[\/\\]|\.(jpg|jpeg|png|webp)/i.test(product.sku) && (<p className="sku">SKU: {product.sku}</p>)}

        <div className="detail-price">

          {product.oldPrice ? (
            <span className="old-price">
              S/ {product.oldPrice.toFixed(2)}
            </span>
          ) : null}

          <strong>
            S/ {product.price.toFixed(2)}
          </strong>

        </div>

        <p>
          {product.description}
        </p>

        <p
          className={
            product.stock > 0
              ? "stock-ok"
              : "stock-out"
          }
        >
          <PackageCheck size={17} />

          {product.stock > 0
            ? `${product.stock} unidades disponibles`
            : "Agotado"}
        </p>

        <AddToCartButton
          product={product}
        />

        <a
          className="btn btn-whatsapp"
          target="_blank"
          rel="noreferrer"
          href={
            `https://wa.me/${contactConfig.phoneWhatsApp}?text=${message}`
          }
        >
          <MessageCircle size={17} />
          Consultar por WhatsApp
        </a>

        {product.specs ? (
          <div className="specs">

            <h3>
              Especificaciones
            </h3>

            {Object.entries(
              product.specs
            ).filter(([key, value]) => !/por completar|pendiente/i.test(String(value)) && !(key.toLowerCase() === "sku" && /[\/\\]|\.(jpg|jpeg|png|webp)/i.test(String(value)))).map(
              ([key, value]) => (
                <div
    key={key}
    className="spec-row"
    hidden={/^(marca|brand)$/i.test(key.trim()) && String(value).trim().toLowerCase() === "cayo"}
>
                  <b>
                    {key}
                  </b>

                  <span>
                    {value}
                  </span>
                </div>
              )
            )}

          </div>
        ) : null}

      </div>

    </div>
  );
}