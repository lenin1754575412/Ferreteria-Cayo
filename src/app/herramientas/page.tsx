import Link from "next/link";
import { Header } from "@/features/navigation";
import { Footer } from "@/features/layout";
import { categoryImages } from "@/features/catalog/data/store";
import styles from "./herramientas.module.css";

const categorias = [
  ["Herramientas Eléctricas", "Taladros, amoladoras y sierras."],
  ["Herramientas Manuales", "Martillos, alicates y destornilladores."],
  ["Herramientas de Jardín", "Equipos para jardines y áreas verdes."],
  ["Materiales de Construcción", "Materiales y soluciones para obras."],
  ["Equipos de Protección", "Cascos, guantes y seguridad industrial."],
  ["Accesorios de Ferretería", "Brocas, discos y complementos."]
];

export default function HerramientasPage() {
  return (
    <>
      <Header />

      <main className={styles.pagina}>
        <section className="cayo-catalog-heading">
          <div className="wrap">
            <div className="cayo-catalog-crumb">
              <Link href="/">Inicio</Link>
              <span>/</span>
              <span>Herramientas</span>
            </div>

            <span className="cayo-catalog-label">
              FERRETERÍA CAYO
            </span>

            <h1>Herramientas</h1>

            <p className="cayo-catalog-count">
              Encuentra herramientas y accesorios para tus proyectos.
            </p>
          </div>
        </section>

        <section className={styles.seccion}>
          <div className="wrap">
            <div className={styles.encabezado}>
              <h2>Explora nuestras categorías</h2>
              <Link href="/productos" className={styles.enlace}>
                Ver catálogo completo →
              </Link>
            </div>

            <div className={styles.grid}>
              {categorias.map(([nombre, descripcion]) => (
                <Link
                  className={styles.tarjeta}
                  key={nombre}
                  href={{
                    pathname: "/productos",
                    query: { categoria: nombre }
                  }}
                >
                  <img
                    src={categoryImages[nombre]}
                    alt=""
                    loading="lazy"
                    className={styles.foto}
                  />

                  <div className={styles.contenido}>
                    <h3>{nombre}</h3>
                    <p>{descripcion}</p>
                    <span className={styles.enlace}>
                      Ver productos →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
