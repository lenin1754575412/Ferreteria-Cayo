"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useId } from "react";
import { AccountBar } from "@/features/account/ui/AccountBar";
import { useCart } from "@/features/cart";
import { megaMenus, type MenuKey } from "@/features/navigation/data/menu";
import { MapPin, Phone, House, Search, ShoppingCart, Menu, Navigation, ChevronDown } from "lucide-react";
import s from "./CayoSharedHeader.module.css";

const extraLinks = [
  { label: "Marcas", href: "/marcas" },
  { label: "Envíos", href: "/envios" },
  { label: "Blog", href: "/blog" },
  { label: "Contacto", href: "/contacto" },
  { label: "Colores de pintura", href: "/colores-pintura" },
  { label: "Todas las herramientas", href: "/herramientas" },
];

export default function CayoModernHeader() {
  const { count } = useCart();
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState<MenuKey | null>(null);
  const nav = useRef<HTMLElement>(null);
  const activeButton = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();
  const privatePage = /^\/(gestion|cuenta|login|registro|mis-pedidos|pago-resultado|pagos-cayo)(\/|$)/.test(pathname);

  useEffect(() => { setOpen(null); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) setOpen(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(null);
        activeButton.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function menuButton(key: MenuKey, label: string, primary = false) {
    return (
      <button type="button" className={primary ? s.categories : s.navButton + " " + s.desktop}
        aria-expanded={open === key} aria-controls={open === key ? panelId : undefined}
        onClick={event => {
          activeButton.current = event.currentTarget;
          setOpen(current => current === key ? null : key);
        }}>
        {primary && <Menu size={20} aria-hidden="true" />}
        {label} <ChevronDown className={open === key ? s.rotated : ""} size={15} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className={s.header + " cayo-unified-header"}>
      <div className={s.topbar}>
        <div className={s.topinner}>
          <span className={s.location}><MapPin size={17} aria-hidden="true" /> Leymebamba, Chachapoyas</span>
          <Link href="/ubicacion"><Navigation size={17} aria-hidden="true" /> Cómo llegar</Link>
          <a href="tel:+51992110555"><Phone size={17} aria-hidden="true" /> 992 110 555</a>
        </div>
      </div>
      <header className={s.headinner}>
        <Link href="/" className={s.logo} aria-label="Ferretería Cayo - Inicio">
          <House size={46} strokeWidth={2} aria-hidden="true" />
          <span><small>FERRETERÍA</small><strong>CAYO</strong></span>
        </Link>
        <form action="/productos" method="get" className={s.search} role="search">
          <Search size={21} aria-hidden="true" />
          <input type="search" name="q" placeholder="¿Qué producto estás buscando?" aria-label="Buscar productos" />
          <button type="submit" aria-label="Buscar productos"><Search size={23} aria-hidden="true" /></button>
        </form>
        <div className={s.actions}>
          {!privatePage && <button type="button" className={s.explore} title="Explorar (Ctrl+K)"
            aria-label="Abrir buscador rápido" onClick={() => window.dispatchEvent(new Event("cayo:explore"))}>
            <Search size={19} aria-hidden="true" /><span>Explorar</span><kbd>Ctrl K</kbd>
          </button>}
          <AccountBar compact />
          <Link href="/carrito" className={s.cart} aria-label={`Mi carrito, ${count} productos`}>
            <span className={s.cartIcon}><ShoppingCart size={27} aria-hidden="true" /><b>{count}</b></span>
            <span className={s.cartLabel}>Mi carrito</span>
          </Link>
        </div>
      </header>
      <nav ref={nav} className={s.nav} aria-label="Navegación principal">
        <div className={s.navinner}>
          {menuButton("productos", "Categorías", true)}
          <Link href="/productos" onClick={() => setOpen(null)} aria-current={pathname === "/productos" ? "page" : undefined}>Productos</Link>
          <Link href="/promociones" onClick={() => setOpen(null)} aria-current={pathname === "/promociones" ? "page" : undefined}>Ofertas</Link>
          {menuButton("construccion", "Construcción")}
          {menuButton("herramientas", "Herramientas")}
          {menuButton("pinturas", "Pinturas")}
          {extraLinks.slice(0, 3).map(item => <Link key={item.href} className={s.desktop} href={item.href}
            onClick={() => setOpen(null)} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}
          {open && <div className={s.panel} id={panelId}>
            <Link className={s.all} href={open === "herramientas" ? "/herramientas" : open === "pinturas" ? "/productos?categoria=Pinturas%20y%20Acabados" : open === "construccion" ? "/productos?categoria=Materiales%20de%20Construcci%C3%B3n" : "/productos"} onClick={() => setOpen(null)}>
              {open === "productos" ? "Ver todos los productos" : open === "herramientas" ? "Ver todas las herramientas" : open === "pinturas" ? "Ver pinturas" : "Ver materiales de construcción"}
            </Link>
            {megaMenus[open].map(column => <section className={s.column} key={column.title}>
              <h3>{column.title}</h3>
              {column.items.map(item => <Link key={item.label} href={item.href} onClick={() => setOpen(null)}>{item.label}</Link>)}
            </section>)}
            {open === "productos" && <section className={s.extra}>
              <h3>Más opciones</h3>
              <div>{extraLinks.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(null)}>{item.label}</Link>)}</div>
            </section>}
          </div>}
        </div>
      </nav>
    </div>
  );
}
