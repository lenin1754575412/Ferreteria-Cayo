"use client";

import { useEffect } from "react";

export default function FooterFloatGuard() {
  useEffect(() => {
    const footers = Array.from(
      document.querySelectorAll<HTMLElement>(
        "footer.cayo-desktop-footer, footer.cayo-mobile-footer"
      )
    );

    const update = () => {
      const visible = footers.some(footer => {
        const rect = footer.getBoundingClientRect();

        return (
          rect.width > 0 &&
          rect.height > 0 &&
          rect.top <= window.innerHeight &&
          rect.bottom >= 0
        );
      });

      document.body.classList.toggle(
        "cayo-footer-visible",
        visible
      );
    };

    const observer = new IntersectionObserver(update);

    footers.forEach(footer => observer.observe(footer));

    window.addEventListener("resize", update);
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      document.body.classList.remove("cayo-footer-visible");
    };
  }, []);

  return null;
}