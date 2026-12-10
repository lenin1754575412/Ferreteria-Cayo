"use client";

import { useEffect, useState } from "react";
import { Cookie, ShieldCheck } from "lucide-react";
import { Analytics } from "@vercel/analytics/react";
import Link from "next/link";

const KEY = "cayo-cookie-consent-v2";

type Consent = "accepted" | "rejected";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(new Event("cayo-cookie-settings"));
      }}
      style={{
        background: "#ffbe00",
        color: "#202124",
        padding: "12px 20px",
        border: 0,
        borderRadius: 9,
        fontWeight: 700,
        cursor: "pointer"
      }}
    >
      Configurar cookies
    </button>
  );
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [consent, setConsent] = useState<Consent | null>(null);

  useEffect(() => {
    let saved: string | null = null;

    try {
      saved = localStorage.getItem(KEY);
    } catch {}

    if (saved === "accepted" || saved === "rejected") {
      setConsent(saved);
    } else {
      setVisible(true);
    }

    const openSettings = () => setVisible(true);

    window.addEventListener(
      "cayo-cookie-settings",
      openSettings
    );

    return () => {
      window.removeEventListener(
        "cayo-cookie-settings",
        openSettings
      );
    };
  }, []);

  function choose(value: Consent) {
    let persisted = false;

    try {
      localStorage.setItem(KEY, value);
      persisted = true;
    } catch {}

    const revoke =
      consent === "accepted" && value === "rejected";

    setConsent(value);
    setVisible(false);

    if (revoke && persisted) {
      window.location.reload();
    }
  }

  return (
    <>
      {consent === "accepted" && (
        <Analytics
          beforeSend={(event) => {
            try {
              if (localStorage.getItem(KEY) === "rejected") {
                return null;
              }
            } catch {}
            return event;
          }}
        />
      )}

      {visible && (
        <section
          className="consent"
          aria-label="Preferencias de cookies"
        >
          <div className="symbol">
            <Cookie size={29} />
          </div>

          <div className="information">
            <div className="cayo-cookie-eyebrow">
              <ShieldCheck size={14} />
              PRIVACIDAD Y COOKIES
            </div>

            <h2>Tu privacidad nos importa</h2>

            <p>
              Utilizamos almacenamiento necesario para
              el carrito, las sesiones y el funcionamiento
              de nuestra tienda. Puedes aceptar o rechazar
              las tecnologias de analisis opcionales.
            </p>

            <Link href="/privacidad">
              Politica de privacidad
            </Link>
          </div>

          <div className="actions">
            <button
              type="button"
              className="reject"
              onClick={() => choose("rejected")}
            >
              Rechazar opcionales
            </button>

            <button
              type="button"
              className="accept"
              onClick={() => choose("accepted")}
            >
              Aceptar todo
            </button>
          </div>
        </section>
      )}

      <style jsx>{`
        .consent {
          position: fixed;
          bottom: max(18px, env(safe-area-inset-bottom));
          left: 50%;
          transform: translateX(-50%);
          z-index: 9999;
          width: calc(100% - 32px);
          max-width: 1080px;
          box-sizing: border-box;
          background: #202124;
          color: #ffffff;
          border: 1px solid #4c4c4c;
          border-top: 3px solid #ffbe00;
          border-radius: 14px;
          padding: 22px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 15px 50px rgba(0,0,0,.3);
        }

        .symbol {
          display: grid;
          place-items: center;
          width: 54px;
          height: 54px;
          flex-shrink: 0;
          border-radius: 12px;
          background: #ffbe00;
          color: #202124;
        }

        .information {
          flex: 1;
          min-width: 0;
        }

        .cayo-cookie-eyebrow {
  background: transparent !important;
  color: #ffbe00 !important;
  padding: 0 !important;
  width: fit-content !important;
  height: auto !important;
  border: none !important;

          display: flex;
          align-items: center;
          gap: 6px;
          color: #ffbe00;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .information h2 {
          color: #ffffff !important;
          font-size: 20px;
          line-height: 1.3;
          margin: 5px 0 8px;
        }

        .information p {
          color: #dedede !important;
          font-size: 13px;
          line-height: 1.6;
          margin: 0 0 7px;
        }

        .information :global(a) {
          color: #ffbe00 !important;
          font-size: 12px;
          text-decoration: underline;
        }

        .actions {
          display: flex;
          gap: 10px;
        }

        .actions button {
          min-height: 44px;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .reject {
          background: transparent !important;
          color: #ffffff !important;
          border: 1px solid #888888;
        }

        .accept {
          background: #ffbe00 !important;
          color: #202124 !important;
          border: 1px solid #ffbe00;
        }

        .actions button:hover {
          filter: brightness(.92);
        }

        .actions button:focus-visible {
          outline: 2px solid #ffffff;
          outline-offset: 3px;
        }

        @media (max-width: 800px) {
          .consent {
            flex-wrap: wrap;
            gap: 12px;
          }

          .actions {
            width: 100%;
          }

          .actions button {
            flex: 1;
          }
        }

        @media (max-width: 480px) {
          .consent {
            width: calc(100% - 20px);
            bottom: max(10px, env(safe-area-inset-bottom));
            padding: 16px;
            gap: 12px;
            max-height: 85vh;
            overflow-y: auto;
          }

          .symbol {
            width: 40px;
            height: 40px;
          }

          .information h2 {
            font-size: 17px;
          }

          .information p {
            font-size: 12px;
          }

          .actions button {
            padding: 11px 7px;
            font-size: 11px;
            white-space: normal;
          }
        }
      `}</style>
    </>
  );
}