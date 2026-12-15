import Link from "next/link";
import { Header } from "@/features/navigation";
import { Footer } from "@/features/layout";
import { PageHero } from "@/shared/ui";
import { Wallet, MessageCircle, ClipboardCheck } from "lucide-react";

export const metadata = {
  title: "Medios de pago",
  description: "Informaci\u00f3n sobre medios de pago en Ferreter\u00eda Cayo.",
};

export default function MediosPagoPage() {
  return (
    <>
      <Header />

      <PageHero
        eyebrow="COMPRA SEGURA"
        title="Medios de pago"
        description="Consulta las opciones disponibles antes de confirmar tu pedido."
      />

      <main className="wrap info-page cayo-payment-info">

        <section className="info-grid">

          <article className="info-card">
            <div className="info-icon" style={{ color: "var(--cayo-accent)" }}>
              <Wallet size={34} />
            </div>

            <h3>Pago coordinado</h3>

            <p>
              Confirma con la tienda el medio de pago disponible
              para tu pedido.
            </p>
          </article>

          <article className="info-card">
            <div className="info-icon" style={{ color: "var(--cayo-accent)" }}>
              <MessageCircle size={34} />
            </div>

            <h3>Consulta por WhatsApp</h3>

            <p>
              Antes de realizar un pago, confirma el monto,
              productos y datos directamente con Ferreter&iacute;a Cayo.
            </p>
          </article>

          <article className="info-card">
            <div className="info-icon" style={{ color: "var(--cayo-accent)" }}>
              <ClipboardCheck size={34} />
            </div>

            <h3>Confirma tu pedido</h3>

            <p>
              Verifica que los productos, cantidades y precios
              coincidan antes de completar la compra.
            </p>
          </article>

        </section>

        <section className="payment-warning">
          <strong>Importante</strong>

          <p>
            Utiliza &uacute;nicamente los medios de pago confirmados
            directamente por Ferreter&iacute;a Cayo.
          </p>
        </section>

        <section className="info-contact">

          <div>
            <span>&iquest;Listo para comprar?</span>
            <h2>Confirma tu pedido</h2>
          </div>

          <Link
            href="https://wa.me/51992110555"
            className="btn"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp Ventas
          </Link>

        </section>

      </main>

      <Footer />
    </>
  );
}