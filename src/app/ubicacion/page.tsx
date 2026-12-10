import CayoModernHeader from "../CayoModernHeader";
import type { Metadata } from "next";
import Link from "next/link";
import {
  MapPin, Phone, Store, Navigation,
  MessageCircle, ArrowLeft, ExternalLink
} from "lucide-react";
import styles from "./ubicacion.module.css";

export const metadata: Metadata = {
  title: "Nuestra ubicación | Ferretería Cayo",
  description: "Encuentra Ferretería Cayo en la calle 16 de Julio, Leymebamba, Amazonas, Perú."
};

const coordinates = "-6.7076429,-77.8035618";
const mapUrl = `https://maps.google.com/maps?q=${coordinates}&t=k&z=19&output=embed`;
const directions = `https://www.google.com/maps/dir/?api=1&destination=${coordinates}`;

export default function UbicacionPage() {
  return (
    <><CayoModernHeader /><main className={styles.page}>

      <div className={styles.container}>

        <Link href="/" className={styles.back}>
          <ArrowLeft size={18} />
          Volver al inicio
        </Link>

        <div className={styles.heading}>
          <MapPin size={38} />
          <h1>Nuestra ubicación</h1>
        </div>

        <p className={styles.subtitle}>
          Encuéntranos en Leymebamba, Chachapoyas, Amazonas, Perú.
        </p>

        <div className={styles.grid}>

          <section className={styles.card}>

            <div className={styles.brand}>
              <Store size={42} />
              <div>
                <h2>Ferretería Cayo</h2>
                <p>Tu ferretería de confianza</p>
              </div>
            </div>

            <div className={styles.divider} />

            <div className={styles.info}>
              <MapPin size={25} />
              <div>
                <strong>Dirección</strong>
                <p>Calle 16 de Julio, al costado de la cancha.</p>
                <p>Leymebamba, Chachapoyas, Amazonas, Perú.</p>
              </div>
            </div>

            <div className={styles.info}>
              <Phone size={25} />
              <div>
                <strong>Teléfono</strong>
                <a href="tel:+51992110555">992 110 555</a>
              </div>
            </div>

            <div className={styles.actions}>
              <a
                className={styles.primary}
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Navigation size={21} />
                Cómo llegar en Google Maps
                <ExternalLink size={17} />
              </a>

              <a
                className={styles.secondary}
                href="https://wa.me/51992110555"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={22} />
                Consultar por WhatsApp
              </a>
            </div>

          </section>

          <section className={styles.map}>
            <iframe
              src={mapUrl}
              title="Ubicación de Ferretería Cayo"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />

            <div className={styles.mapLabel}>
              <MapPin size={20} />
              <div>
                <strong>Ferretería Cayo</strong>
                <small>16 de Julio - Leymebamba</small>
              </div>
            </div>
          </section>

        </div>

      </div>

    </main></>
  );
}