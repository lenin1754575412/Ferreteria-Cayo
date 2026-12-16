import WhatsAppFloat from "./WhatsAppFloat";
import CayoChat from "@/features/assistant/CayoChat";
import "./cayo-animaciones.css";
import MotionEngine from "@/features/motion-cayo/MotionEngine";
import QuickNavigation from "@/features/motion-cayo/QuickNavigation";
import { AccountBar } from "@/features/account/ui/AccountBar";
import CookieBanner from "@/components/CookieBanner";
import type {
  Metadata
} from "next";

import type {
  ReactNode
} from "react";



import {
  CartProvider
} from "@/features/cart";

import {
  DigitalAnimations
} from "@/features/animations";

import "./globals.css";
import "./motion-cayo.css";
import "../features/cayo-pro/styles.css";
import "./cayo-theme-unified.css";
import "./cayo-product-enhancements.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://ferreteria-cayo.vercel.app"),
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  title: {
    default:
      "Ferretería Cayo",
    template:
      "%s | Ferretería Cayo"
  },

  description:
    "Herramientas, construcción, pinturas, iluminación y ferretería."
};

export default function RootLayout({
  children
}: {
  children: ReactNode;
}) {

  return (
    <html lang="es">
      <body>

        <CartProvider>
          <AccountBar />

          <DigitalAnimations />
<MotionEngine />
<QuickNavigation />

          {children}

        </CartProvider>

        

              <CookieBanner />
              <CayoChat /><WhatsAppFloat /></body>
    </html>
  );
}




