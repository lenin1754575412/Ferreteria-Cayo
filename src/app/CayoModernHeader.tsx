"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/features/cart";
import { AccountBar } from "@/features/account/ui/AccountBar";

import {
  MapPin, Truck, ShieldCheck, Headphones,
  Phone, House, Search, ShoppingCart, Menu,
  Drill, PaintBucket, BrickWall, Lightbulb,
  Droplets, Flower2
} from "lucide-react";

import s from "./cayo-modern.module.css";

const categories = [
  { name: "Construcción", Icon: BrickWall },
  { name: "Herramientas", Icon: Drill },
  { name: "Pinturas", Icon: PaintBucket },
  { name: "Sanitarios", Icon: Droplets },
  { name: "Electricidad", Icon: Lightbulb },
  { name: "Jardinería", Icon: Flower2 },
  { name: "Hogar", Icon: House },
];

export default function CayoModernHeader() {
  const { count } = useCart();
  const [menu, setMenu] = useState(false);

  function categoryUrl(name: string) {
    return "/productos?categoria=" + encodeURIComponent(name);
  }

  return (
    <div className={s.header}>
        <div className={s.topbar}>
          <div className={s.topinner}>
            <span><MapPin /> Leymebamba, Chachapoyas</span>
<a href="/ubicacion" className="cayo-top-location" aria-label="Como llegar a Ferreteria Cayo">
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M3 11L22 2L13 21L11 13L3 11Z" />
  </svg>
  <span>C&oacute;mo llegar</span>
</a>
            <span><Truck /> Envíos a todo el Perú</span>
            <span><ShieldCheck /> Calidad garantizada</span>
            <span><Headphones /> Atención personalizada</span>
            <a href="tel:+51992110555">
              <Phone /> 992 110 555
            </a>
          </div>
        </div>

        <header className={s.headinner}>
          <Link href="/" className={s.logo}>
            <House size={48} strokeWidth={1.8} />
            <div>
              <small>FERRETERÍA</small>
              <strong>CAYO</strong>
            </div>
          </Link>

          <form action="/productos" className={s.search}>
            <Search size={21} />
            <input
              name="q"
              placeholder="¿Qué producto estás buscando?"
              aria-label="Buscar productos"
            />
            <button aria-label="Buscar">
              <Search size={23} />
            </button>
          </form>

          <div className={s.account}>
<button
  type="button"
  className={s.exploreButton}
  onClick={() => window.dispatchEvent(new Event("cayo:explore"))}
  aria-label="Abrir buscador rapido"
  title="Explorar (Ctrl+K)"
>
  <Search size={19} />
  <span>Explorar</span>
  <kbd>Ctrl K</kbd>
</button>
            <AccountBar compact />

            <Link href="/carrito" className={s.cart}>
              <div className={s.cartIcon}>
                <ShoppingCart size={27} />
                <b>{count}</b>
              </div>
              <span>Mi carrito</span>
            </Link>
          </div>
        </header>

        <nav className={`${s.nav} cayo-nav-professional`}>
          <div className={s.navinner}>
            <div className={s.categoryMenu}>
              <button
                className={s.yellow}
                onClick={() => setMenu(!menu)}
                aria-expanded={menu}
              >
                <Menu size={20} /> Categorías
              </button>

              {menu && (
                <div className={s.menuPanel}>
                  {categories.map(({ name, Icon }) => (
                    <Link key={name} href={categoryUrl(name)}>
                      <Icon size={19} /> {name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/productos">Productos</Link>
            <Link href="/ofertas">
              Ofertas <span className={s.hot}>HOT</span>
            </Link>
            <Link href={categoryUrl("Construcción")}>Construcción</Link>
            <Link href="/herramientas">Herramientas</Link>
            <Link href={categoryUrl("Pinturas")}>Pinturas</Link>
            <Link href="/marcas">Marcas</Link>
          </div>
        </nav>
      </div>
  );
}