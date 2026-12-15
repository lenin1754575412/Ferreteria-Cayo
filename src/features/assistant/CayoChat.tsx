"use client";

import { useState, useEffect, useRef } from "react";
import { Bot, X, Send, MessageCircle, Loader2 } from "lucide-react";
import styles from "./CayoChat.module.css";

type Quota = {
  signedIn: boolean;
  limit: number;
  used: number;
  remaining: number;
};

type Message = {
  role: "user" | "assistant";
  text: string;
};

export default function CayoChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
    const conversation = useRef<Message[]>([]);

  const [quota, setQuota] = useState<Quota | null>(null);
  const [quotaError, setQuotaError] = useState(false);

  async function refreshQuota() {
    try {
      const res = await fetch("/api/chat", {
        cache: "no-store",
        credentials: "same-origin"
      });

      if (!res.ok) throw new Error("Quota unavailable");

      setQuota(await res.json());
      setQuotaError(false);
    } catch {
      setQuota(null);
      setQuotaError(true);
    }
  }

  useEffect(() => {
    if (open) {
      setQuota(null);
      setQuotaError(false);
      void refreshQuota();
    }
  }, [open]);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "¡Hola! Soy Cayo IA. Te ayudo a encontrar herramientas y materiales para tus proyectos. ¿En qué puedo ayudarte?"
    }
  ]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading, open]);

  async function send(value: string) {
    const message = value.trim();
    if (!message || loading || !quota || quota.remaining <= 0) return;

    setInput("");
    setLoading(true);
    setMessages(prev => [...prev, { role: "user", text: message }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: conversation.current.slice(-6).map(item => ({
            role: item.role,
            text: item.text.slice(0, 700)
          }))
        })
      });

      const data = await response.json();

      if (response.ok && typeof data.answer === "string" && data.answer.trim()) {
        conversation.current = conversation.current.concat(
          { role: "user", text: message },
          { role: "assistant", text: data.answer }
        ).slice(-6);
      }

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: data.answer || data.error || "Intenta nuevamente."
        }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        { role: "assistant", text: "No hay conexión. Intenta nuevamente." }
      ]);
    } finally {
      await refreshQuota();
      setLoading(false);
    }
  }

  return (
    <div className={styles.root}>
      {open && (
        <section className={styles.panel} aria-label="Asistente Cayo IA">
          <header className={styles.header}>
            <div className={styles.avatar}><Bot size={25} /></div>
            <div className={styles.heading}>
              <strong>Cayo IA</strong>
              <small>Asistente inteligente</small>
            </div>
            <button type="button" aria-label="Cerrar asistente" onClick={() => setOpen(false)}>
              <X size={22} />
            </button>
          </header>

          <div className={styles.quotaBar}>
            {quota ? (
              <>
                <div className={styles.quotaLabel}>
                  <span>
                    {quota.signedIn ? "Consultas de tu cuenta" : "Consultas gratuitas"}
                  </span>
                  <strong>{quota.limit - quota.remaining} de {quota.limit}</strong>
                </div>
                <div className={styles.quotaTrack}>
                  <div style={{
                    width: `${Math.min(100, 100 * (quota.limit - quota.remaining) / quota.limit)}%`
                  }} />
                </div>
                <small>{quota.remaining} consultas disponibles</small>
              </>
            ) : quotaError ? (
              <button type="button" onClick={() => void refreshQuota()}>
                Reintentar conexion
              </button>
            ) : (
              <small>Comprobando consultas disponibles...</small>
            )}
          </div>

          <div className={styles.messages} aria-live="polite">
            <div className={styles.date}>FERRETERÍA CAYO</div>

            {messages.map((message, index) => (
              <div
                key={index}
                className={message.role === "user" ? styles.user : styles.assistant}
              >
                {message.text}
              </div>
            ))}

            {messages.length === 1 && quota && quota.remaining > 0 && (
              <div className={styles.suggestions}>
                {[
                  "¿Qué taladro me recomiendas?",
                  "¿Qué materiales necesito para construir?",
                  "¿Dónde están ubicados?",
                  "¿Realizan envíos?"
                ].map(question => (
                  <button key={question} onClick={() => send(question)}>
                    {question}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className={styles.assistant}>
                <Loader2 size={17} className={styles.spin} /> Pensando...
              </div>
            )}

            <div ref={bottom} />
          </div>

          {quota && quota.remaining === 0 ? (
            <div className={styles.loginGate}>
              <strong>
                {quota.signedIn ? "Limite diario alcanzado" : "¡Sigamos conversando!"}
              </strong>
              <p>
                {quota.signedIn
                  ? "Podras continuar cuando se renueven tus consultas."
                  : "Has utilizado tus consultas gratuitas. Inicia sesion o crea una cuenta para continuar."}
              </p>
              {!quota.signedIn && (
                <>
                  <a className={styles.loginButton} href="/login">
                    Iniciar sesion
                  </a>
                  <a className={styles.registerButton} href="/registro">
                    Crear cuenta gratis
                  </a>
                </>
              )}
            </div>
          ) : (
          <form className={styles.form} onSubmit={e => {
            e.preventDefault();
            send(input);
          }}>
            <input
              aria-label="Tu pregunta"
              placeholder="Escribe tu pregunta..."
              value={input}
              maxLength={700}
              disabled={!quota || loading}
              onChange={e => setInput(e.target.value)}
            />
            <button type="submit" aria-label="Enviar" disabled={loading || !quota || quota.remaining <= 0 || !input.trim()}>
              <Send size={19} />
            </button>
          </form>
          )}

          <div className={styles.footer}>
            <a href="https://wa.me/51992110555" target="_blank" rel="noopener noreferrer">
              <MessageCircle size={13} /> Atención humana
            </a>
            <span>Asistencia con IA</span>
          </div>
        </section>
      )}

      <button
        className={styles.launcher}
        onClick={() => setOpen(!open)}
        aria-label={open ? "Cerrar Cayo IA" : "Abrir Cayo IA"}
        aria-expanded={open}
      >
        {open ? <X size={23} /> : <Bot size={25} />}
        <span>{open ? "Cerrar" : "Cayo IA"}</span>
      </button>
    </div>
  );
}