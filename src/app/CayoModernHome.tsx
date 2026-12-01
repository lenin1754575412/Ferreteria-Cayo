"use client";

import Link from "next/link";
import { AccountBar } from "@/features/account/ui/AccountBar";
import { useState, useEffect } from "react";
import { useCart } from "@/features/cart";
import type { Product } from "@/features/catalog";
import {
  MapPin, Truck, ShieldCheck, Headphones,
  Phone, House, Search, UserRound, ShoppingCart,
  Menu, ArrowRight, Drill, PaintBucket,
  BrickWall, Lightbulb, Droplets, Flower2,
  Award, Check, ChevronDown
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

const slides = [
  {
    title: "Construye, repara",
    accent: "y renueva con Cayo",
    description: "Herramientas, materiales y acabados de calidad.",
    label: "Ver productos",
    href: "/productos"
  },
  {
    title: "Herramientas de calidad",
    accent: "para cada proyecto",
    description: "Encuentra todo lo que necesitas para trabajar.",
    label: "Ver herramientas",
    href: "/herramientas"
  },
  {
    title: "Renueva tus espacios",
    accent: "con las mejores ofertas",
    description: "Descubre oportunidades para tu hogar y negocio.",
    label: "Ver ofertas",
    href: "/ofertas"
  }
];

export default function CayoModernHome({ products, allBrands }: {
  products: Product[];
  allBrands: string[];
}) {
  const { count, addItem } = useCart();
  const [brandsPaused, setBrandsPaused] = useState(false);

  const brandColors: Record<string, string> = {
    "3m": "#e31927",
    bosch: "#e20015",
    cpp: "#d71920",
    cayo: "#b88900",
    dewalt: "#b58300",
    fischer: "#d71920",
    forte: "#184a92",
    makita: "#00869b",
    oatey: "#cf232b",
    opalux: "#e31927",
    pacasmayo: "#b72b2c",
    pavco: "#1658a7",
    philips: "#0757c9",
    pretul: "#b98600",
    sika: "#d71920",
    stanley: "#a87900",
    tekno: "#162e57",
    truper: "#ed6b18",
    vainsa: "#24364f",
    vencedor: "#1853a6",
    yale: "#ad8200"
  };
  const [slide, setSlide] = useState(0);
  const [menu, setMenu] = useState(false);
  const [added, setAdded] = useState("");
  const current = slides[slide];

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) return;

    const timer = window.setTimeout(() => {
      setSlide((previous) => (previous + 1) % slides.length);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [slide]);

  function categoryUrl(name: string) {
    return "/productos?categoria=" + encodeURIComponent(name);
  }

  return (
    <main className={s.page}>
      <div className={s.header}>
        <div className={s.topbar}>
          <div className={s.topinner}>
            <span><MapPin /> Leymebamba, Chachapoyas</span>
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

        <nav className={s.nav}>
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

      <div className={s.container}>
        <section className={s.hero} data-slide={slide}>
          <div className={s.heroContent}>
            <p className={s.eyebrow}>Todo para tus proyectos</p>
            <h1>
              {current.title}
              <br />
              <span>{current.accent}</span>
            </h1>
            <p>{current.description}</p>
            <Link href={current.href} className={s.heroButton}>
              {current.label} <ArrowRight size={19} />
            </Link>
          </div>

          <div className={s.dots}>
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={"Mostrar promoción " + (i + 1)}
                aria-pressed={slide === i}
                className={slide === i ? s.activeDot : ""}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
        </section>

        <section className={s.benefits}>
          <div>
            <Truck />
            <span>
              <strong>Envíos a todo el Perú</strong>
              <small>Rápidos y seguros</small>
            </span>
          </div>
          <div>
            <ShieldCheck />
            <span>
              <strong>Compras protegidas</strong>
              <small>Seguridad de tus datos</small>
            </span>
          </div>
          <div>
            <Award />
            <span>
              <strong>Productos originales</strong>
              <small>Marcas de confianza</small>
            </span>
          </div>
          <div>
            <Headphones />
            <span>
              <strong>Asesoría especializada</strong>
              <small>Te ayudamos a elegir</small>
            </span>
          </div>
        </section>

        <section className={s.categories}>
          {categories.map(({ name, Icon }) => (
            <Link key={name} href={categoryUrl(name)}>
              <Icon size={36} strokeWidth={1.6} />
              <strong>{name}</strong>
            </Link>
          ))}
        </section>

        <section className={s.featured}>
          <div className={s.sectionTitle}>
            <h2>Productos destacados</h2>
            <Link href="/productos">
              Ver todo <ArrowRight size={17} />
            </Link>
          </div>

          <div className={s.products}>
            {products.map((product) => (
              <article className={s.product} key={product.id}>
                <Link
                  href={"/productos?q=" + encodeURIComponent(product.name)}
                  className={s.productImage}
                >
                  <img
                    src={product.img}
                    alt={product.name}
                    loading="lazy"
                  />
                </Link>

                <div className={s.productInfo}>
                  <small>{product.brand}</small>
                  <h3>{product.name}</h3>
                  <div className={s.productBottom}>
                    <strong>
                      S/ {Number(product.price).toFixed(2)}
                    </strong>

                    <button
                      disabled={product.stock <= 0}
                      aria-label={"Agregar " + product.name}
                      onClick={() => {
                        addItem(product);
                        setAdded(product.id);
                        setTimeout(() => setAdded(""), 1500);
                      }}
                    >
                      {added === product.id
                        ? <Check size={20} />
                        : <ShoppingCart size={20} />}
                    </button>
                  </div>

                  {product.stock <= 0 && (
                    <small>Sin stock</small>
                  )}
                </div>
              </article>
            ))}
          </div>

          {products.length === 0 && (
            <p>No hay productos disponibles por el momento.</p>
          )}
        </section>

        <section className={s.brands}>
  <div className={s.brandsHeader}>
    <div>
      <h2>Nuestras marcas</h2>
      <p>Calidad y confianza para tus proyectos</p>
    </div>

    <div className={s.brandsActions}>
      <button
        type="button"
        onClick={() => setBrandsPaused(!brandsPaused)}
        aria-pressed={brandsPaused}
      >
        {brandsPaused ? "Reproducir" : "Pausar"}
      </button>

      <Link href="/marcas">
        Ver todas <ArrowRight size={17} />
      </Link>
    </div>
  </div>

  <div
    className={s.brandsViewport}
    data-paused={brandsPaused}
  >
    <div className={s.brandsTrack}>
      {[0, 1].map(copy => (
        <div
          className={s.brandsGroup}
          key={copy}
          aria-hidden={copy === 1 ? true : undefined}
        >
          {allBrands.map(brand => (
            <Link
              key={brand}
              href={"/productos?q=" + encodeURIComponent(brand)}
              className={s.brandCard}
              tabIndex={copy === 1 ? -1 : undefined}
              style={{
                color: brandColors[brand.toLowerCase()] || "#142333"
              }}
            >
              {brand}
            </Link>
          ))}
        </div>
      ))}
    </div>
  </div>
</section>
      </div>

      <footer className={s.footerPro}>
  <div className={s.footerGrid}>

    <div className={s.footerCompany}>
      <Link href="/" className={s.footerLogo}>
        <House size={44} strokeWidth={1.8} />
        <div>
          <small>FERRETERÍA</small>
          <strong>CAYO</strong>
        </div>
      </Link>

      <p>
        Herramientas, materiales y soluciones para
        tus proyectos de construcción, reparación
        y renovación.
      </p>

      <div className={s.footerContact}>
        <MapPin size={19} />
        <span>Leymebamba, Chachapoyas, Amazonas, Perú</span>
      </div>

      <Link href="/nosotros" className={s.aboutLink}>
        Conoce nuestra empresa <ArrowRight size={16} />
      </Link>
    </div>

    <div className={s.footerColumn}>
      <h3>Explora nuestra tienda</h3>

      <Link href="/productos">Todos los productos</Link>
      <Link href="/herramientas">Herramientas</Link>
      <Link href="/marcas">Nuestras marcas</Link>
      <Link href="/ofertas">Ofertas especiales</Link>
      <Link href="/promociones">Promociones</Link>
      <Link href="/blog">Blog y novedades</Link>
      <Link href="/cotizaciones">Solicitar cotización</Link>
    </div>

    <div className={s.footerColumn}>
      <h3>Atención al cliente</h3>

      <Link href="/mis-pedidos">Mis pedidos</Link>
      <Link href="/seguimiento">Seguimiento de pedidos</Link>
      <Link href="/envios">Envíos y entregas</Link>
      <Link href="/medios-de-pago">Medios de pago</Link>
      <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
      <Link href="/cambios-devoluciones">Cambios y devoluciones</Link>
      <Link href="/garantia">Garantía de productos</Link>
    </div>

    <div className={s.footerColumn}>
      <h3>Contáctanos</h3>

      <a href="tel:+51992110555" className={s.footerPhone}>
        <Phone size={21} /> 992 110 555
      </a>

      <p>
        Te ayudamos a encontrar los productos
        adecuados para cada proyecto.
      </p>

      <a
        href="https://wa.me/51992110555"
        target="_blank"
        rel="noopener noreferrer"
        className={s.whatsapp}
      >
        <Headphones size={19} />
        Consultar por WhatsApp
      </a>

      <Link href="/contacto">
        Más información de contacto
      </Link>
    </div>

  </div>

  <div className={s.footerTrust}>

    <Link href="/privacidad">
      <ShieldCheck size={25} />
      <div>
        <strong>Seguridad y privacidad</strong>
        <small>Protección de tus datos</small>
      </div>
    </Link>

    <Link href="/envios">
      <Truck size={25} />
      <div>
        <strong>Envíos a todo el Perú</strong>
        <small>Consulta nuestra cobertura</small>
      </div>
    </Link>

    <Link href="/medios-de-pago">
      <ShoppingCart size={25} />
      <div>
        <strong>Medios de pago</strong>
        <small>Consulta las opciones disponibles</small>
      </div>
    </Link>

    <Link href="/garantia">
      <Award size={25} />
      <div>
        <strong>Garantía de productos</strong>
        <small>Conoce nuestras condiciones</small>
      </div>
    </Link>

  </div>

  <div className={s.footerBottom}>

    <p>
      © {new Date().getFullYear()} Ferretería Cayo.
      Todos los derechos reservados.
    </p>

    <div>
      <Link href="/terminos">Términos y condiciones</Link>
      <Link href="/privacidad">Privacidad</Link>
      <Link href="/garantia">Garantía</Link>
    </div>

  </div>
</footer>
    </main>
  );
}