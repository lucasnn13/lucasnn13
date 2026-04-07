import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";

// ─── Design tokens ───────────────────────────────────────
const C = {
  bg: "#0a0c10",
  card: "rgba(255,255,255,0.03)",
  border: "rgba(255,255,255,0.06)",
  green: "#22c55e",
  orange: "#f97316",
  red: "#ef4444",
  yellow: "#eab308",
  text: "#f1f5f9",
  muted: "#64748b",
};

// ─── Feature cards data ──────────────────────────────────
const FEATURES = [
  {
    emoji: "🌡️",
    title: "Termômetros mensais",
    desc: "Veja o gasto de cada dia do mês em um gráfico único e intuitivo. Saiba na hora se está no controle.",
  },
  {
    emoji: "🤖",
    title: "IA conselheira",
    desc: "Receba insights personalizados com base nos seus dados reais. Sem jargão, só o que importa.",
  },
  {
    emoji: "🎯",
    title: "Metas com progresso",
    desc: "Defina metas financeiras e acompanhe a projeção de conclusão mês a mês.",
  },
  {
    emoji: "📊",
    title: "Relatórios automáticos",
    desc: "Entenda seus padrões de gasto sem montar uma planilha. Tudo calculado para você.",
  },
];

// ─── Mini thermometer preview (decorative) ───────────────
function MiniThermometer({ seed, label, pct, color }) {
  const rand = (s) => {
    let x = s;
    return () => {
      x = (x * 1664525 + 1013904223) & 0xffffffff;
      return (x >>> 0) / 4294967296;
    };
  };
  const r = rand(seed);
  const days = Array.from({ length: 20 }, (_, i) => ({
    w: Math.max(8, Math.min(95, (r() * 80 + 10))),
    c: i < 8 ? C.green : i < 13 ? C.yellow : i < 17 ? C.orange : C.red,
    filled: i < Math.floor(20 * pct),
  }));

  return (
    <div style={{
      background: C.card,
      border: `1px solid ${color === "green" ? "rgba(34,197,94,0.25)" : C.border}`,
      borderRadius: 12,
      padding: "12px 10px",
      width: 120,
      flexShrink: 0,
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.text, marginBottom: 8 }}>{label}</div>
      {days.map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", height: 8, marginBottom: 2 }}>
          <span style={{ fontSize: 5.5, color: C.muted, width: 16, flexShrink: 0 }}>D{i + 1}</span>
          <div style={{ flex: 1, height: 5, background: "rgba(255,255,255,0.04)", borderRadius: 2, overflow: "hidden" }}>
            {d.filled && <div style={{ width: `${d.w}%`, height: "100%", background: d.c, borderRadius: 2 }} />}
          </div>
        </div>
      ))}
      <div style={{ marginTop: 8, fontSize: 9, color: color === "green" ? C.green : C.orange, fontWeight: 600 }}>
        ● {color === "green" ? "No previsto" : "Atenção"}
      </div>
    </div>
  );
}

// ─── Landing Page ────────────────────────────────────────
export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error | duplicate
  const [waitlistCount, setWaitlistCount] = useState(312);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();

      if (res.status === 409) {
        setStatus("duplicate");
      } else if (res.ok) {
        setStatus("success");
        setWaitlistCount((c) => c + 1);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const inputDisabled = status === "loading" || status === "success";

  return (
    <>
      <Head>
        <title>Finanly — Suas finanças, finalmente organizadas</title>
        <meta name="description" content="Finanly usa IA para analisar seus gastos diários e te mostrar onde seu dinheiro vai de verdade. Entre na lista de espera." />
      </Head>

      <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'DM Sans', sans-serif", color: C.text }}>

        {/* ── NAV ── */}
        <nav style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 40px",
          borderBottom: `1px solid ${C.border}`,
          position: "sticky",
          top: 0,
          background: `${C.bg}ee`,
          backdropFilter: "blur(12px)",
          zIndex: 100,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg viewBox="0 0 32 32" fill="none" width={28} height={28}>
              <rect x="2" y="10" width="6" height="20" rx="3" fill={C.green} />
              <rect x="13" y="4" width="6" height="26" rx="3" fill={C.green} opacity="0.7" />
              <rect x="24" y="14" width="6" height="16" rx="3" fill={C.green} opacity="0.5" />
            </svg>
            <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.3 }}>Finanly</span>
          </div>

          <Link href="/dashboard" style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "8px 16px",
            borderRadius: 9,
            border: `1px solid ${C.border}`,
            background: "rgba(255,255,255,0.04)",
            color: C.muted,
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 600,
            transition: "color .15s, border-color .15s",
          }}>
            Ver demo →
          </Link>
        </nav>

        {/* ── HERO ── */}
        <section style={{
          maxWidth: 720,
          margin: "0 auto",
          padding: "80px 24px 60px",
          textAlign: "center",
        }}>
          {/* Badge */}
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "rgba(34,197,94,0.08)",
            border: `1px solid rgba(34,197,94,0.2)`,
            borderRadius: 20,
            padding: "5px 14px",
            fontSize: 12,
            fontWeight: 600,
            color: C.green,
            marginBottom: 28,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.green, display: "inline-block" }} />
            Beta aberto · Grátis por tempo limitado
          </div>

          <h1 style={{
            fontSize: "clamp(36px, 6vw, 56px)",
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -1.5,
            marginBottom: 20,
            background: "linear-gradient(135deg, #f1f5f9 30%, #64748b)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            Suas finanças,<br />finalmente organizadas.
          </h1>

          <p style={{
            fontSize: "clamp(15px, 2vw, 18px)",
            color: C.muted,
            lineHeight: 1.65,
            marginBottom: 40,
            maxWidth: 520,
            margin: "0 auto 40px",
          }}>
            Finanly usa IA para analisar seus gastos diários e te mostrar onde seu dinheiro vai de verdade — sem planilhas, sem complicação.
          </p>

          {/* Email form */}
          {status === "success" ? (
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(34,197,94,0.1)",
              border: `1px solid rgba(34,197,94,0.3)`,
              borderRadius: 12,
              padding: "16px 24px",
              fontSize: 15,
              fontWeight: 600,
              color: C.green,
            }}>
              🎉 Você está na lista! Te avisaremos quando abrir.
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, maxWidth: 460, margin: "0 auto", flexWrap: "wrap", justifyContent: "center" }}>
              <input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
                disabled={inputDisabled}
                required
                style={{
                  flex: 1,
                  minWidth: 220,
                  padding: "13px 16px",
                  borderRadius: 10,
                  border: `1px solid ${status === "error" ? C.red : status === "duplicate" ? C.orange : C.border}`,
                  background: "rgba(255,255,255,0.04)",
                  color: C.text,
                  fontSize: 14,
                  fontFamily: "inherit",
                  outline: "none",
                  transition: "border-color .15s",
                }}
              />
              <button
                type="submit"
                disabled={inputDisabled}
                style={{
                  padding: "13px 22px",
                  borderRadius: 10,
                  border: "none",
                  background: status === "loading" ? "rgba(34,197,94,0.5)" : C.green,
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: "inherit",
                  cursor: inputDisabled ? "default" : "pointer",
                  transition: "background .15s",
                  whiteSpace: "nowrap",
                }}
              >
                {status === "loading" ? "Entrando..." : "Quero acesso antecipado →"}
              </button>
            </form>
          )}

          {/* Sub-form messages */}
          <div style={{ marginTop: 12, height: 18 }}>
            {status === "duplicate" && (
              <span style={{ fontSize: 12, color: C.orange }}>Este e-mail já está na lista. 👍</span>
            )}
            {status === "error" && (
              <span style={{ fontSize: 12, color: C.red }}>Algo deu errado. Tente novamente.</span>
            )}
            {status === "idle" && (
              <span style={{ fontSize: 12, color: C.muted }}>
                ✓ Grátis no beta &nbsp;·&nbsp; ✓ Sem cartão &nbsp;·&nbsp; {waitlistCount} pessoas na fila
              </span>
            )}
          </div>
        </section>

        {/* ── PREVIEW ── */}
        <section style={{
          maxWidth: 800,
          margin: "0 auto",
          padding: "0 24px 80px",
          display: "flex",
          justifyContent: "center",
          gap: 12,
          flexWrap: "wrap",
        }}>
          <MiniThermometer seed={1} label="Abril  •  Atual" pct={0.52} color="green" />
          <MiniThermometer seed={2} label="Maio  •  Próximo" pct={0.42} color="green" />
          <MiniThermometer seed={3} label="Junho  •  Próximo" pct={0.68} color="orange" />
          <MiniThermometer seed={4} label="Julho  •  Próximo" pct={0.30} color="green" />
          <MiniThermometer seed={5} label="Agosto  •  Próximo" pct={0.59} color="orange" />
        </section>

        {/* ── FEATURES ── */}
        <section style={{
          maxWidth: 960,
          margin: "0 auto",
          padding: "0 24px 100px",
        }}>
          <h2 style={{
            fontSize: "clamp(22px, 4vw, 32px)",
            fontWeight: 700,
            textAlign: "center",
            marginBottom: 8,
            letterSpacing: -0.5,
          }}>
            Tudo que você precisa, nada que não precisa.
          </h2>
          <p style={{ textAlign: "center", color: C.muted, fontSize: 15, marginBottom: 40 }}>
            Desenhado para quem quer clareza, não mais uma planilha.
          </p>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
          }}>
            {FEATURES.map((f) => (
              <div key={f.title} style={{
                background: C.card,
                border: `1px solid ${C.border}`,
                borderRadius: 14,
                padding: "24px 20px",
                transition: "border-color .2s, transform .2s",
              }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(34,197,94,0.3)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = C.border;
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{ fontSize: 28, marginBottom: 12 }}>{f.emoji}</div>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{f.title}</div>
                <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.55 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── FOOTER CTA ── */}
        <section style={{
          borderTop: `1px solid ${C.border}`,
          padding: "60px 24px",
          textAlign: "center",
        }}>
          <p style={{ fontSize: 13, color: C.muted, marginBottom: 8 }}>
            Finanly está em desenvolvimento. Seja um dos primeiros a testar.
          </p>
          <Link href="/dashboard" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "10px 20px",
            borderRadius: 10,
            border: `1px solid ${C.border}`,
            background: "rgba(255,255,255,0.04)",
            color: C.muted,
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 600,
          }}>
            Explorar o demo →
          </Link>
          <p style={{ marginTop: 32, fontSize: 12, color: "rgba(100,116,139,0.5)" }}>
            © 2026 Finanly. Feito com ♥ no Brasil.
          </p>
        </section>

      </div>
    </>
  );
}
