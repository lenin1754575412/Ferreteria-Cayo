"use client";

import { ShoppingCart, Minus, Plus } from "lucide-react";
import { useState } from "react";

import {
  useCart
} from "@/features/cart";

import type {
  Product
} from "@/features/catalog";

export function AddToCartButton({
  product, withQuantity = false
}: {
  product: Product;
  withQuantity?: boolean;
}) {

  const {
    addItem, items
  } = useCart();
  const [chosen, setChosen] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = items.find(item => item.product.id === product.id)?.quantity ?? 0;
  const remaining = Math.max(0, product.stock - inCart);
  const quantity = Math.max(1, Math.min(chosen, remaining));

  return (
    <div className="cayo-purchase-tools">
      {withQuantity && remaining > 0 && (
        <div className="cayo-quantity">
          <span>Cantidad</span>
          <button type="button" aria-label="Reducir cantidad" disabled={quantity <= 1} onClick={() => { setChosen(Math.max(1, quantity - 1)); setAdded(false); }}><Minus size={17}/></button>
          <output aria-live="polite">{quantity}</output>
          <button type="button" aria-label="Aumentar cantidad" disabled={quantity >= remaining} onClick={() => { setChosen(quantity + 1); setAdded(false); }}><Plus size={17}/></button>
        </div>
      )}
    <button
      className="btn product-btn"
      disabled={remaining <= 0}
      onClick={() => { addItem(product, withQuantity ? quantity : 1); setAdded(true); setChosen(1); }}
      type="button"
    >
      <ShoppingCart size={16} />

      {product.stock <= 0 ? "Agotado" : remaining <= 0 ? "Stock en el carrito" : "Agregar al carrito"}
    </button>
    {withQuantity && added && <p className="cayo-cart-feedback" role="status">Producto agregado al carrito.</p>}
    </div>
  );
}