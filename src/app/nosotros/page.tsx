import { Header } from "@/features/navigation";
import { Footer } from "@/features/layout";
import AboutContent from "./AboutContent";

export const metadata = {
  title: "Nosotros | Ferretería Cayo",
  description:
    "Conoce nuestros productos, servicios y atención personalizada."
};

export default function NosotrosPage() {
  return (
    <>
      <Header />
      <AboutContent />
      <Footer />
    </>
  );
}