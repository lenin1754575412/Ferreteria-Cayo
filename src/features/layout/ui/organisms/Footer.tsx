import FooterFloatGuard from "./FooterFloatGuard";
import Link from "next/link";
import { House, MapPin, Phone } from "lucide-react";
import s from "@/app/cayo-modern.module.css";

export function Footer() {
  return (
<><FooterFloatGuard /><footer className={`${s.footerPro} cayo-desktop-footer`}>
  <div className={s.footerGrid}>

    <div className={s.footerCompany}>
      <Link href="/" className={s.footerLogo}>
        <House size={42} strokeWidth={1.8} />
        <div>
          <small>FERRETERÍA</small>
          <strong>CAYO</strong>
        </div>
      </Link>

      <p>
        Herramientas, materiales y soluciones para tus
        proyectos de construcción, reparación y renovación.
      </p>

      <div className={s.footerContact}>
        <MapPin size={23} />
        <span>
          Leymebamba, Chachapoyas,<br />
          Amazonas, Perú
        </span>
      </div>
    </div>

    <div className={s.footerColumn}>
      <h3>Atención al cliente</h3>

      <Link href="/mis-pedidos">Mis pedidos</Link>
      <Link href="/seguimiento">Seguimiento de pedidos</Link>
      <Link href="/envios">Envíos y entregas</Link>
      <Link href="/medios-de-pago">Medios de pago</Link>
      <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
      <Link href="/cambios-devoluciones">Cambios y devoluciones</Link>
      <Link href="/privacidad#cookies">Privacidad y cookies</Link>
      <Link href="/garantia">Garantía de productos</Link>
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
      <h3>Contáctanos</h3>

      <a href="tel:+51992110555" className={s.footerPhone}>
        <Phone size={24} />
        992 110 555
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
        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2a10 10 0 0 0-8.7 15L2 22l5.2-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.4-.2-2.7.7.7-2.6-.3-.5A8 8 0 1 1 12 20zm4.4-6.1c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1l-.7.9c-.2.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.3 0-.4.1-.5l.5-.6c.1-.2.2-.3.1-.5L9.8 8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.2.2 1.8 2.8 4.4 3.8.6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-1-.5z"/>
        </svg>
        Consultar por WhatsApp
      </a>
<Link href="/ubicacion" className="cayo-location-link">
  <MapPin size={19} />
  <span>Nuestra ubicación - Cómo llegar</span>
</Link>
    </div>

  </div>

<div className="cayo-desktop-copyright">
  © {new Date().getFullYear()} Ferretería Cayo. Todos los derechos reservados.
</div></footer>
<footer className="cayo-mobile-footer">

  <div className="cm-company">
    <Link href="/" className="cm-logo">
      <House size={36} strokeWidth={1.8} />
      <div>
        <small>FERRETERÍA</small>
        <strong>CAYO</strong>
      </div>
    </Link>

    <p>
      Herramientas, materiales y soluciones para tus
      proyectos de construcción, reparación y renovación.
    </p>

    <div className="cm-location">
      <MapPin size={20} />
      <span>Leymebamba, Chachapoyas, Amazonas, Perú</span>
    </div>
  </div>

  <details>
    <summary>Atención al cliente</summary>
    <nav>
      <Link href="/mis-pedidos">Mis pedidos</Link>
      <Link href="/seguimiento">Seguimiento de pedidos</Link>
      <Link href="/envios">Envíos y entregas</Link>
      <Link href="/medios-de-pago">Medios de pago</Link>
      <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
    </nav>
  </details>

  <details>
    <summary>Explora nuestra tienda</summary>
    <nav>
      <Link href="/productos">Todos los productos</Link>
      <Link href="/herramientas">Herramientas</Link>
      <Link href="/marcas">Nuestras marcas</Link>
      <Link href="/ofertas">Ofertas especiales</Link>
      <Link href="/promociones">Promociones</Link>
      <Link href="/blog">Blog y novedades</Link>
      <Link href="/cotizaciones">Solicitar cotización</Link>
    </nav>
  </details>

  <details>
    <summary>Políticas y garantías</summary>
    <nav>
      <Link href="/cambios-devoluciones">Cambios y devoluciones</Link>
      <Link href="/privacidad#cookies">Privacidad y cookies</Link>
      <Link href="/garantia">Garantía de productos</Link>
    </nav>
  </details>

  <div className="cm-contact">
    <h3>Contáctanos</h3>

    <a className="cm-phone" href="tel:+51992110555">
      <Phone size={20} />
      992 110 555
    </a>

    <a
      className="cm-whatsapp"
      href="https://wa.me/51992110555"
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.7-4.5A9 9 0 1 1 21 11.5Z"/>
      </svg>
      Consultar por WhatsApp
    </a>
<Link href="/ubicacion" className="cayo-location-link">
  <MapPin size={19} />
  <span>Nuestra ubicación - Cómo llegar</span>
</Link>
  </div>

  <div className="cm-copyright">
    © {new Date().getFullYear()} Ferretería Cayo
  </div>


</footer>
</>

  );
}