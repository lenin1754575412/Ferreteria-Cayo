import Link from "next/link";
import { Header } from "@/features/navigation";
import { Footer } from "@/features/layout";
import { PageHero } from "@/shared/ui";
import { PackageCheck, FileText, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Garant\u00eda",
  description: "Informaci\u00f3n general sobre garant\u00edas de productos en Ferreter\u00eda Cayo.",
};

export default function GarantiaPage() {
  return (
    <>
      <Header />

      <PageHero
        eyebrow={"INFORMACI\u00d3N"}
        title={"Garant\u00eda"}
        description={"Informaci\u00f3n general para compras y productos."}
      />

      <main className="wrap info-page cayo-warranty-info">

        <section className="info-grid">

          <article className="info-card">
            <div className="info-icon" style={{ color: "var(--cayo-accent)" }}>
              <PackageCheck size={34} />
            </div>

            <h3>Revisa tu producto</h3>

            <p>
              Comprueba el estado y caracter&iacute;sticas del producto
              al momento de recibirlo.
            </p>
          </article>

          <article className="info-card">
            <div className="info-icon" style={{ color: "var(--cayo-accent)" }}>
              <FileText size={34} />
            </div>

            <h3>Conserva tu comprobante</h3>

            <p>
              Guarda la informaci&oacute;n relacionada con tu compra
              para cualquier consulta posterior.
            </p>
          </article>

          <article className="info-card">
            <div className="info-icon" style={{ color: "var(--cayo-accent)" }}>
              <ShieldCheck size={34} />
            </div>

            <h3>Garant&iacute;a del fabricante</h3>

            <p>
              La cobertura y duraci&oacute;n pueden variar seg&uacute;n
              el producto y las condiciones del fabricante.
            </p>
          </article>

        </section>

        <section className="payment-warning">

          <strong>Antes de solicitar atenci&oacute;n</strong>

          <p>
            Comun&iacute;cate con la tienda indicando el producto,
            la fecha de compra y el inconveniente encontrado.
          </p>

        </section>

        <section className="info-contact">

          <div>
            <span>&iquest;Necesitas atenci&oacute;n?</span>
            <h2>Cont&aacute;ctanos</h2>
          </div>

          <Link href="/contacto" className="btn">
            Ir a contacto
          </Link>

        </section>

      </main>

      <Footer />
    </>
  );
}