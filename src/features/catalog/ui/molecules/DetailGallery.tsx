"use client";
import { useRef, useState } from "react";
import { ZoomIn, X } from "lucide-react";
import type { Product } from "../../data/store";
export function DetailGallery({ product }: { product: Product }) {
  const sources = Array.from(new Set([product.img, ...(product.images ?? [])].filter(Boolean)));
  const [active, setActive] = useState(0);
  const current = sources[active] || sources[0] || "/productos/foto-pendiente.svg";
  const dialog = useRef<HTMLDialogElement>(null);
  return <div className="cayo-detail-gallery">
    <button type="button" className="cayo-gallery-main" aria-label="Ampliar fotografía" onClick={() => dialog.current?.showModal()}>
      <img src={current} alt={product.name} />
      <span><ZoomIn size={16} /> Ampliar imagen</span>
    </button>
    {sources.length > 1 && <div className="cayo-gallery-thumbs">
      {sources.map((src, index) => <button key={src} type="button" aria-label={"Ver imagen " + (index + 1)} aria-pressed={index === active} onClick={() => setActive(index)}><img src={src} alt="" loading="lazy" /></button>)}
    </div>}
    <dialog ref={dialog} className="cayo-zoom-dialog" aria-label={product.name} onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}>
      <button type="button" className="cayo-zoom-close" aria-label="Cerrar imagen" onClick={() => dialog.current?.close()}><X size={24}/></button>
      <img src={current} alt={product.name} />
    </dialog>
  </div>;
}
