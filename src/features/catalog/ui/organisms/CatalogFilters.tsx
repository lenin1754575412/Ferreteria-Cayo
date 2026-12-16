"use client";

import { useState } from "react";
import { SlidersHorizontal, RotateCcw } from "lucide-react";

import type { Product } from "../../data/store";
import { products as initialProducts } from "../../data/store";
import { filterProducts } from "../../lib/filterProducts";

const prices = [
  ["", "Todos los precios"],
  ["0-50", "Menos de S/ 50"],
  ["50-100", "S/ 50 - S/ 100"],
  ["100-250", "Mas de S/ 100 hasta S/ 250"],
  ["250+", "Mas de S/ 250"]
];

type Props = {
  products?: Product[];
  q?: string;
  categoria?: string;
  subcategoria?: string;
  marca?: string;
  precio?: string;
  ordenar?: string;
  stock?: boolean;
  ofertas?: boolean;
};

export function CatalogFilters(props: Props) {
  const products = props.products ?? initialProducts;

  const [category, setCategory] = useState(props.categoria ?? "");
  const [brand, setBrand] = useState(props.marca ?? "");
  const [price, setPrice] = useState(props.precio ?? "");
  const [sort, setSort] = useState(props.ordenar ?? "");
  const [stock, setStock] = useState(Boolean(props.stock));
  const [offers, setOffers] = useState(Boolean(props.ofertas));

  const chosenSubcategory = category === (props.categoria ?? "") ? props.subcategoria : undefined;

  const categories = Array.from(
    new Set(products.map(p => p.cat).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "es"));

  const categoryProducts = filterProducts(products, {
    q: props.q,
    categoria: category,
    subcategoria: chosenSubcategory
  });

  const brands = Array.from(
    new Set(categoryProducts.map(p => p.brand).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "es"));

  const available = filterProducts(products, {
    q: props.q,
    categoria: category,
    subcategoria: chosenSubcategory,
    marca: brand,
    stock: stock ? "1" : "",
    ofertas: offers ? "1" : ""
  });

  const results = filterProducts(available, {
    precio: price
  });

  return (
    <aside className="filters cayo-smart-filters">
      <form action="/productos" method="get">

        <h3>
          <SlidersHorizontal size={20} />
          Filtrar productos
        </h3>

        {props.q && (
          <input type="hidden" name="q" value={props.q} />
        )}

        {chosenSubcategory && (
          <>
            <input type="hidden" name="subcategoria" value={chosenSubcategory} />
            <p>Subcategoría: <strong>{chosenSubcategory}</strong></p>
            <a className="clear-filter" href={"/productos?" + new URLSearchParams({ categoria: category }).toString()}>
              Ver toda la categoría
            </a>
          </>
        )}

        <label htmlFor="cayo-category">Categoría</label>

        <select
          id="cayo-category"
          name="categoria"
          value={category}
          onChange={e => {
            setCategory(e.target.value);
            setBrand("");
            setPrice("");
          }}
        >
          <option value="">Todas las categorías</option>

          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat} ({filterProducts(products, {
                q: props.q,
                categoria: cat
              }).length})
            </option>
          ))}
        </select>

        <label htmlFor="cayo-brand">Marca</label>

        <select
          id="cayo-brand"
          name="marca"
          value={brand}
          onChange={e => {
            setBrand(e.target.value);
            setPrice("");
          }}
        >
          <option value="">Todas las marcas</option>

          {brands.map(item => (
            <option key={item} value={item}>
              {item} ({filterProducts(categoryProducts, {
                marca: item
              }).length})
            </option>
          ))}
        </select>

        <label htmlFor="cayo-price">Precio</label>

        <select
          id="cayo-price"
          name="precio"
          value={price}
          onChange={e => setPrice(e.target.value)}
        >
          {prices.map(([value, label]) => {
            const count = filterProducts(available, {
              precio: value
            }).length;

            return (
              <option
                key={value}
                value={value}
                disabled={Boolean(value) && count === 0 && value !== price}
              >
                {label} ({count})
              </option>
            );
          })}
        </select>

        <label htmlFor="cayo-sort">Ordenar</label>

        <select
          id="cayo-sort"
          name="ordenar"
          value={sort}
          onChange={e => setSort(e.target.value)}
        >
          <option value="">Recomendados</option>
          <option value="precio-asc">Menor precio</option>
          <option value="precio-desc">Mayor precio</option>
          <option value="nombre">Nombre A - Z</option>
        </select>

        <label className="filter-check">
          <input
            type="checkbox"
            name="stock"
            value="1"
            checked={stock}
            onChange={e => {
              setStock(e.target.checked);
              setPrice("");
            }}
          />
          Solo disponibles
        </label>

        <label className="filter-check">
          <input
            type="checkbox"
            name="ofertas"
            value="1"
            checked={offers}
            onChange={e => {
              setOffers(e.target.checked);
              setPrice("");
            }}
          />
          Solo ofertas
        </label>

        <div className="cayo-filter-count" aria-live="polite">
          {results.length} {results.length === 1
            ? "producto disponible con estos filtros"
            : "productos disponibles con estos filtros"}
        </div>

        {results.length === 0 && (
          <p className="cayo-filter-warning">
            Cambia el precio, la marca o la categoría
            para encontrar más productos.
          </p>
        )}

        <button className="btn filter-button" type="submit">
          Ver {results.length} {results.length === 1
            ? "producto"
            : "productos"}
        </button>

        <a href="/productos" className="clear-filter">
          <RotateCcw size={15} />
          Limpiar filtros
        </a>

      </form>
    </aside>
  );
}
