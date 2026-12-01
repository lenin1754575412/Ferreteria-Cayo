import Link from "next/link";
import {
  Wrench,
  PackageCheck,
  MessageCircle,
  Truck,
  ArrowRight,
  ShieldCheck,
  Target,
  Eye,
  Headphones,
  MapPin
} from "lucide-react";

import styles from "./nosotros.module.css";

const benefits = [
  {
    icon: Wrench,
    title: "Variedad de productos",
    description:
      "Herramientas, materiales, pinturas y accesorios para tus proyectos."
  },
  {
    icon: PackageCheck,
    title: "Stock disponible",
    description:
      "Consulta los precios y la disponibilidad directamente desde el catálogo."
  },
  {
    icon: Headphones,
    title: "Atención personalizada",
    description:
      "Te ayudamos a encontrar los productos que necesitas."
  },
  {
    icon: Truck,
    title: "Envíos y recojo",
    description:
      "Consulta nuestras opciones de entrega y recojo de productos."
  }
];

function AboutBenefits() {
  return (
    <section className={styles.benefits}>
      <h2>¿Por qué elegirnos?</h2>

      <div className={styles.grid}>
        {benefits.map(({icon: Icon, title, description}) => (
          <article key={title} className={styles.card}>
            <div className={styles.icon}>
              <Icon size={27} strokeWidth={1.8} />
            </div>

            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function AboutValues() {
  return (
    <section className={styles.values}>
      <article className={styles.card}>
        <div className={styles.icon}>
          <Target size={27} />
        </div>

        <h3>Nuestra misión</h3>

        <p>
          Ofrecer soluciones de ferretería y construcción,
          facilitando el acceso a productos de calidad
          y una atención cercana al cliente.
        </p>
      </article>

      <article className={styles.card}>
        <div className={styles.icon}>
          <Eye size={27} />
        </div>

        <h3>Nuestra visión</h3>

        <p>
          Ser una ferretería de confianza, reconocida
          por su servicio, variedad de productos
          e innovación comercial.
        </p>
      </article>
    </section>
  );
}

function AboutContact() {
  return (
    <section className={styles.contact}>
      <div>
        <span>ATENCIÓN PERSONALIZADA</span>

        <h2>Estamos para ayudarte</h2>

        <p>
          Consulta productos, precios y disponibilidad
          con nuestro equipo.
        </p>
      </div>

      <a
        href="https://wa.me/51992110555"
        target="_blank"
        rel="noopener noreferrer"
        className={styles.button}
      >
        <MessageCircle size={20} />
        WhatsApp Ventas
        <ArrowRight size={17} />
      </a>
    </section>
  );
}

export default function AboutContent() {
  return (
    <main className={styles.page}>

      <section className={styles.hero}>
        <div className={styles.container}>

          <nav aria-label="Ruta de navegación"
               className={styles.crumb}>
            <Link href="/">Inicio</Link>
            <span>/</span>
            <span>Nosotros</span>
          </nav>

          <div className={styles.label}>
            CONOCE FERRETERÍA CAYO
          </div>

          <h1>Sobre nosotros</h1>

          <p>
            Soluciones para construir, reparar
            y renovar tus espacios.
          </p>

        </div>
      </section>

      <div className={styles.container}>

        <section className={styles.intro}>

          <div>
            <div className={styles.label}>
              NUESTRA IDENTIDAD
            </div>

            <h2>
              Todo lo que necesitas
              <br />
              <span>para tus proyectos.</span>
            </h2>

            <p>
              En Ferretería Cayo reunimos herramientas,
              materiales de construcción, pinturas,
              iluminación, seguridad y fontanería.
            </p>

            <p>
              Nuestro objetivo es facilitar tus compras
              mediante un catálogo organizado y una
              atención personalizada.
            </p>

            <Link
              href="/productos"
              className={styles.button}
            >
              Explorar productos
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className={styles.identity}>
            <ShieldCheck size={54} strokeWidth={1.5} />

            <h2>FERRETERÍA CAYO</h2>

            <p>Construcción, herramientas y hogar.</p>

            <div className={styles.location}>
              <MapPin size={18} />
              Trujillo, La Libertad - Perú
            </div>
          </div>

        </section>

        <AboutBenefits />

        <AboutValues />

        <AboutContact />

      </div>
    </main>
  );
}