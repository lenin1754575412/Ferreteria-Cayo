import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/server/service";
import { AuthForm } from "@/features/account/ui/AuthForm";
import { Header } from "@/features/navigation";
import { Footer } from "@/features/layout";
import {
  UserRound, Package, Tag, Lock,
  ChevronRight, ShoppingCart, House
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await api.session(
    (await cookies()).get("cayo_session")?.value
  );

  if (!user) redirect("/login");

  return (
    <>
      <Header />

      <main className="wrap cayo-account-page">
        <section className="cayo-account-welcome">
          <UserRound size={38} />
          <div>
            <h1>Hola, {user.names}</h1>
            <p>Bienvenido a tu cuenta de Ferretería Cayo</p>
          </div>
        </section>

        <section className="cayo-card">
          <h2>Mis datos personales</h2>
          <p>{user.names} {user.surnames}</p>
          <p>{user.email}</p>
        </section>

        <div className="cayo-account-options">
          <Link href="/mis-pedidos">
            <Package size={23} />
            <span>Mis pedidos</span>
            <ChevronRight size={18} />
          </Link>

          <Link href="/descuentos">
            <Tag size={23} />
            <span>Mis descuentos</span>
            <ChevronRight size={18} />
          </Link>

          <Link href="/carrito">
            <ShoppingCart size={23} />
            <span>Mi carrito</span>
            <ChevronRight size={18} />
          </Link>

          <Link href="/">
            <House size={23} />
            <span>Seguir comprando</span>
            <ChevronRight size={18} />
          </Link>
        </div>

        <details className="cayo-account-security">
          <summary>
            <Lock size={20} />
            Cambiar contraseña
          </summary>
          <AuthForm mode="password" />
        </details>
      </main>

      <Footer />
    </>
  );
}