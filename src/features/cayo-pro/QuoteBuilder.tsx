"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/features/cart";
const money=(n:number)=>new Intl.NumberFormat("es-PE",{style:"currency",currency:"PEN"}).format(n);
export function QuoteBuilder() {
 const {items,subtotal,setQuantity,removeItem}=useCart();
 const [customer,setCustomer]=useState("");const [reference,setReference]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 const download = async () => {
    if (!items.length || busy) return;

    setBusy(true);
    setMessage("");

    try {
      const { downloadQuote } = await import("./quotePdf");

      await downloadQuote(
        items,
        subtotal,
        customer,
        reference
      );

      setMessage("PDF generado correctamente.");
    } catch {
      setMessage("No se pudo generar el PDF. Intenta nuevamente.");
    } finally {
      setBusy(false);
    }
  };
return <div className="cayo-pro"><div className="cayo-pro-heading"><div><span className="cayo-pro-topline">COTIZACIONES</span><h1>Prepara tu presupuesto</h1><p>Usa los productos que agregaste al carrito. Descarga un PDF listo para compartir.</p></div><Link className="cayo-pro-secondary" href="/catalogo-pro">Agregar productos</Link></div>
 <div className="cayo-pro-panel"><div className="cayo-pro-two"><label>Nombre del cliente<input maxLength={80} value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Nombre o razón social" /></label><label>Proyecto (opcional)<input maxLength={80} value={reference} onChange={e=>setReference(e.target.value)} placeholder="Obra, reparación, etc." /></label></div>
 {items.length===0?<div className="cayo-pro-empty">El carrito está vacío. <Link href="/catalogo-pro">Ver catálogo</Link></div>:<div className="cayo-pro-quote-items">{items.map(({product,quantity})=><div className="cayo-pro-quote-row" key={product.id}><div><strong>{product.name}</strong><small>{money(product.price)} por unidad</small></div><label>Cantidad<input type="number" min="1" max={product.stock} value={quantity} onChange={e=>setQuantity(product.id,Number(e.target.value)||1)} /></label><strong>{money(quantity*product.price)}</strong><button type="button" className="cayo-pro-secondary" onClick={()=>removeItem(product.id)}>Quitar</button></div>)}</div>}
 <div className="cayo-pro-quote-total"><span>Total referencial</span><strong>{money(subtotal)}</strong></div><p className="cayo-pro-note">La cotización no es una factura ni confirma stock, descuentos o entrega.</p><button type="button" className="cayo-pro-button" disabled={!items.length||busy} onClick={download}>{busy?"Generando…":"Descargar cotización PDF"}</button>{message&&<p role="status">{message}</p>}</div></div>;
}
