import React, { useState, useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────
// DESIGN TOKENS
// ─────────────────────────────────────────────────────────
const C = {
  bg: "#0a0c10",
  sidebar: "#0d1017",
  card: "rgba(255,255,255,0.03)",
  cardHover: "rgba(255,255,255,0.055)",
  border: "rgba(255,255,255,0.06)",
  borderHover: "rgba(34,197,94,0.35)",
  green: "#22c55e",
  yellow: "#eab308",
  orange: "#f97316",
  red: "#ef4444",
  textPrimary: "#f1f5f9",
  textSecondary: "#64748b",
  textMuted: "#334155",
};

// ─────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────
const fmt = (val) =>
  val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Seeded pseudo-random so bars look consistent on every render
function seededRand(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 4294967296;
  };
}

// Generate daily spending mock data for a month
function generateDailyData(monthIndex, totalDays, filledDays = totalDays, budget) {
  const rand = seededRand(monthIndex * 31337);
  const dailyBudget = budget / totalDays;
  return Array.from({ length: totalDays }, (_, i) => {
    const day = i + 1;
    const filled = day <= filledDays;
    // Spending varies: some high days, some low
    const factor = filled ? 0.3 + rand() * 1.6 : 0;
    const amount = filled ? dailyBudget * factor : 0;
    // Bar width as % of card width (capped at 95%)
    const widthPct = filled ? Math.min(95, (amount / (dailyBudget * 2)) * 100) : 0;
    // Bar color based on spending vs daily budget
    let color = C.green;
    if (factor > 1.4) color = C.red;
    else if (factor > 1.1) color = C.orange;
    else if (factor > 0.75) color = C.yellow;
    return { day, filled, amount, widthPct, color };
  });
}

// ─────────────────────────────────────────────────────────
// MOCK DATA  (replace with API calls when backend is ready)
// ─────────────────────────────────────────────────────────
const TODAY_DAY = 6; // April 6, 2026 (current date)

const MOCK = {
  user: { firstName: "Luana", fullName: "Luana Silva" },
  financials: {
    saldo: 3240.0,
    entradas: 6750.0,
    entradasVar: 12.1,
    gastos: 3510.0,
    gastosVar: 4.8,
    saldoVar: 8.4,
    situacao: "Dentro do planejado",
    situacaoSub: "Continue assim!",
  },
  thermometers: [
    {
      id: "abril",
      month: "Abril",
      status: "Atual",
      totalDays: 30,
      currentDay: 16, // shown in screenshot
      budget: 4500,
      gastos: 2340,
      percentual: 52,
      label: "gastos",
      situacao: "No previsto",
      situacaoCor: C.green,
    },
    {
      id: "maio",
      month: "Maio",
      status: "Próximo",
      totalDays: 31,
      currentDay: null,
      budget: 4500,
      gastos: 1890,
      percentual: 42,
      label: "previstos",
      situacao: "Dentro do previsto",
      situacaoCor: C.green,
    },
    {
      id: "junho",
      month: "Junho",
      status: "Próximo",
      totalDays: 30,
      currentDay: null,
      budget: 4500,
      gastos: 3100,
      percentual: 68,
      label: "previstos",
      situacao: "Atenção",
      situacaoCor: C.orange,
    },
    {
      id: "julho",
      month: "Julho",
      status: "Próximo",
      totalDays: 31,
      currentDay: null,
      budget: 4500,
      gastos: 1450,
      percentual: 30,
      label: "previstos",
      situacao: "No previsto",
      situacaoCor: C.green,
    },
    {
      id: "agosto",
      month: "Agosto",
      status: "Próximo",
      totalDays: 31,
      currentDay: null,
      budget: 4600,
      gastos: 2720,
      percentual: 59,
      label: "previstos",
      situacao: "Atenção",
      situacaoCor: C.orange,
    },
  ],
  navItems: [
    { id: "visao-geral", label: "Visão Geral", icon: "home" },
    { id: "movimentacoes", label: "Movimentações", icon: "arrows" },
    { id: "planejamento", label: "Planejamento", icon: "calendar" },
    { id: "metas", label: "Metas", icon: "target" },
    { id: "relatorios", label: "Relatórios", icon: "bar-chart" },
  ],
};

// Pre-generate daily data for each thermometer
MOCK.thermometers.forEach((t, idx) => {
  const filled = t.currentDay !== null ? t.currentDay : t.totalDays;
  t.dailyData = generateDailyData(idx, t.totalDays, filled, t.budget);
});

// ─────────────────────────────────────────────────────────
// ICONS  (inline SVG — no external deps)
// ─────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor", style = {} }) => {
  const s = { width: size, height: size, color, flexShrink: 0, ...style };
  const icons = {
    home: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    arrows: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <path d="M7 16V4m0 0L3 8m4-4l4 4" />
        <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    ),
    calendar: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    target: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    ),
    "bar-chart": (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
        <line x1="2" y1="20" x2="22" y2="20" />
      </svg>
    ),
    bell: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
    x: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={s}>
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    ),
    wallet: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
        <path d="M3 7v13h18v-5" />
        <path d="M18 12a2 2 0 0 0 0 4h4v-4z" />
      </svg>
    ),
    "arrow-up": (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
      </svg>
    ),
    "arrow-down": (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <line x1="12" y1="5" x2="12" y2="19" />
        <polyline points="19 12 12 19 5 12" />
      </svg>
    ),
    "trending-up": (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
    shield: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    "chevron-right": (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <polyline points="9 18 15 12 9 6" />
      </svg>
    ),
    "line-chart": (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    logo: (
      <svg viewBox="0 0 32 32" fill="none" style={s}>
        <rect x="2" y="10" width="6" height="20" rx="3" fill={C.green} />
        <rect x="13" y="4" width="6" height="26" rx="3" fill={C.green} opacity="0.7" />
        <rect x="24" y="14" width="6" height="16" rx="3" fill={C.green} opacity="0.5" />
      </svg>
    ),
    "calendar-next": (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <line x1="12" y1="14" x2="16" y2="14" />
        <polyline points="14 12 16 14 14 16" />
      </svg>
    ),
    grid: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={s}>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  };
  return icons[name] || null;
};

// ─────────────────────────────────────────────────────────
// KEYFRAME INJECTION
// ─────────────────────────────────────────────────────────
const injectStyles = () => {
  if (document.getElementById("finanly-styles")) return;
  const el = document.createElement("style");
  el.id = "finanly-styles";
  el.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root { font-family: 'DM Sans', sans-serif; }
    body { background: #0a0c10; color: #f1f5f9; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes barGrow {
      from { width: 0; }
    }
    @keyframes pulse-dot {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0.4; }
    }
    .fin-card {
      transition: border-color .2s, transform .2s, background .2s;
    }
    .fin-card:hover {
      border-color: rgba(34,197,94,0.3) !important;
      transform: translateY(-1px);
      background: rgba(255,255,255,0.055) !important;
    }
    .fin-nav-item {
      transition: background .15s, color .15s;
      cursor: pointer;
    }
    .fin-nav-item:hover {
      background: rgba(255,255,255,0.05);
      color: #f1f5f9 !important;
    }
    .fin-btn {
      transition: background .15s, border-color .15s, color .15s;
      cursor: pointer;
    }
    .fin-btn:hover {
      background: rgba(255,255,255,0.08) !important;
    }
    .fin-bar {
      animation: barGrow .6s ease-out both;
      border-radius: 2px;
    }
  `;
  document.head.appendChild(el);
};

// ─────────────────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────────────────
function Sidebar({ activeNav, setActiveNav }) {
  return (
    <aside style={{
      width: 220,
      minWidth: 220,
      height: "100vh",
      background: C.sidebar,
      borderRight: `1px solid ${C.border}`,
      display: "flex",
      flexDirection: "column",
      position: "sticky",
      top: 0,
      overflow: "hidden",
    }}>
      {/* Logo */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px 20px 0",
        marginBottom: 32,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name="logo" size={28} />
          <span style={{ fontSize: 17, fontWeight: 700, color: C.textPrimary, letterSpacing: -0.3 }}>
            Finanly
          </span>
        </div>
        <button className="fin-btn" style={{
          background: "transparent",
          border: "none",
          color: C.textSecondary,
          padding: 4,
          borderRadius: 6,
          display: "flex",
          cursor: "pointer",
        }}>
          <Icon name="x" size={16} />
        </button>
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: "0 12px", display: "flex", flexDirection: "column", gap: 2 }}>
        {MOCK.navItems.map((item) => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              className="fin-nav-item"
              onClick={() => setActiveNav(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 12px",
                borderRadius: 10,
                border: "none",
                background: active ? "rgba(34,197,94,0.1)" : "transparent",
                color: active ? C.green : C.textSecondary,
                fontFamily: "inherit",
                fontSize: 14,
                fontWeight: active ? 600 : 500,
                textAlign: "left",
                width: "100%",
                cursor: "pointer",
                position: "relative",
              }}
            >
              {active && (
                <span style={{
                  position: "absolute",
                  left: 0,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 3,
                  height: 18,
                  borderRadius: 2,
                  background: C.green,
                }} />
              )}
              <Icon name={item.icon} size={16} color={active ? C.green : C.textSecondary} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom Cards */}
      <div style={{ padding: "0 12px 16px" }}>
        {/* Saldo atual card */}
        <div className="fin-card" style={{
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 12,
          padding: "14px 16px",
          marginBottom: 10,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: C.textSecondary, fontWeight: 500 }}>Saldo atual</span>
            <Icon name="chevron-right" size={14} color={C.textSecondary} />
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: C.textPrimary, marginBottom: 4 }}>
            {fmt(MOCK.financials.saldo)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Icon name="arrow-up" size={11} color={C.green} />
            <span style={{ fontSize: 11, color: C.green, fontWeight: 600 }}>
              {MOCK.financials.saldoVar}%
            </span>
            <span style={{ fontSize: 11, color: C.textSecondary }}>em relação a ontem</span>
          </div>
        </div>

        {/* Journey card */}
        <div className="fin-card" style={{
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 12,
          padding: "14px 16px",
        }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: "rgba(34,197,94,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 8,
          }}>
            <Icon name="line-chart" size={16} color={C.green} />
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary, marginBottom: 4, lineHeight: 1.3 }}>
            Veja sua jornada financeira completa
          </div>
          <div style={{ fontSize: 11, color: C.textSecondary, marginBottom: 12, lineHeight: 1.4 }}>
            Acompanhe mês a mês seu progresso.
          </div>
          <button className="fin-btn" style={{
            background: "rgba(255,255,255,0.05)",
            border: `1px solid ${C.border}`,
            borderRadius: 8,
            padding: "6px 10px",
            color: C.textPrimary,
            fontSize: 11,
            fontWeight: 600,
            fontFamily: "inherit",
            display: "flex",
            alignItems: "center",
            gap: 6,
            cursor: "pointer",
            width: "100%",
            justifyContent: "center",
          }}>
            <Icon name="calendar" size={12} />
            Ver visão anual
          </button>
        </div>
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────
// TOP HEADER
// ─────────────────────────────────────────────────────────
function TopHeader({ user }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 24,
      animation: "fadeInUp .4s ease both",
    }}>
      <div>
        <h1 style={{
          fontSize: 24,
          fontWeight: 700,
          color: C.textPrimary,
          marginBottom: 4,
          letterSpacing: -0.4,
        }}>
          Olá, {user.firstName} 👋
        </h1>
        <p style={{ fontSize: 13, color: C.textSecondary, fontWeight: 400 }}>
          Aqui está o panorama da sua vida financeira.
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {/* Bell */}
        <div style={{ position: "relative" }}>
          <div className="fin-btn" style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: C.card,
            border: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}>
            <Icon name="bell" size={16} color={C.textSecondary} />
          </div>
          <span style={{
            position: "absolute",
            top: -3,
            right: -3,
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: C.green,
            border: "2px solid #0d1017",
            animation: "pulse-dot 2s ease-in-out infinite",
          }} />
        </div>

        {/* User */}
        <div className="fin-btn" style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 10,
          padding: "6px 12px 6px 6px",
          cursor: "pointer",
        }}>
          <div style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 700,
            color: "#fff",
          }}>
            {user.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{user.fullName}</span>
          <Icon name="chevron-right" size={13} color={C.textSecondary} style={{ transform: "rotate(90deg)" }} />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// STAT CARDS ROW
// ─────────────────────────────────────────────────────────
function StatCard({ icon, iconColor, iconBg, label, value, badge, badgeColor, sub, subColor, delay = 0 }) {
  return (
    <div className="fin-card" style={{
      flex: 1,
      background: C.card,
      border: `1px solid ${C.border}`,
      borderRadius: 14,
      padding: "16px 18px",
      animation: `fadeInUp .4s ease ${delay}ms both`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{
          width: 30,
          height: 30,
          borderRadius: 8,
          background: iconBg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <Icon name={icon} size={15} color={iconColor} />
        </div>
        <span style={{ fontSize: 12, color: C.textSecondary, fontWeight: 500 }}>{label}</span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 20, fontWeight: 700, color: C.textPrimary, letterSpacing: -0.5 }}>
          {value}
        </span>
        {badge && (
          <span style={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            fontSize: 11,
            fontWeight: 600,
            color: badgeColor,
            background: `${badgeColor}18`,
            borderRadius: 6,
            padding: "2px 6px",
          }}>
            <Icon name="arrow-up" size={9} color={badgeColor} />
            {badge}
          </span>
        )}
      </div>

      {sub && (
        <div style={{ marginTop: 4, fontSize: 12, color: subColor || C.textSecondary, fontWeight: 500 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function StatCardsRow({ financials }) {
  return (
    <div style={{ display: "flex", gap: 14, marginBottom: 28 }}>
      <StatCard
        icon="wallet"
        iconColor={C.textSecondary}
        iconBg="rgba(100,116,139,0.12)"
        label="Saldo em conta"
        value={fmt(financials.saldo)}
        delay={0}
      />
      <StatCard
        icon="arrow-down"
        iconColor={C.green}
        iconBg="rgba(34,197,94,0.12)"
        label="Entradas no mês"
        value={fmt(financials.entradas)}
        badge={`${financials.entradasVar}%`}
        badgeColor={C.green}
        delay={60}
      />
      <StatCard
        icon="arrow-up"
        iconColor={C.red}
        iconBg="rgba(239,68,68,0.12)"
        label="Gastos no mês"
        value={fmt(financials.gastos)}
        badge={`${financials.gastosVar}%`}
        badgeColor={C.red}
        delay={120}
      />
      <StatCard
        icon="trending-up"
        iconColor={C.green}
        iconBg="rgba(34,197,94,0.12)"
        label="Situação"
        value={financials.situacao}
        sub={financials.situacaoSub}
        subColor={C.green}
        delay={180}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// THERMOMETER CARD
// ─────────────────────────────────────────────────────────
function ThermometerCard({ data, idx }) {
  const isCurrentMonth = data.status === "Atual";

  return (
    <div className="fin-card" style={{
      flex: 1,
      background: C.card,
      border: `1px solid ${isCurrentMonth ? "rgba(34,197,94,0.3)" : C.border}`,
      borderRadius: 14,
      padding: "16px 14px",
      display: "flex",
      flexDirection: "column",
      animation: `fadeInUp .45s ease ${idx * 80}ms both`,
      minWidth: 0,
    }}>
      {/* Card Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
      }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{data.month}</span>
        <span style={{
          fontSize: 10,
          fontWeight: 600,
          padding: "3px 8px",
          borderRadius: 6,
          background: isCurrentMonth ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.06)",
          color: isCurrentMonth ? C.green : C.textSecondary,
          border: `1px solid ${isCurrentMonth ? "rgba(34,197,94,0.25)" : C.border}`,
        }}>
          {isCurrentMonth && <span style={{ marginRight: 4 }}>●</span>}
          {data.status}
        </span>
      </div>

      {/* Bars area */}
      <div style={{ flex: 1, position: "relative" }}>
        {data.dailyData.map((day, i) => {
          const isCurrentDayMarker = isCurrentMonth && day.day === data.currentDay;
          return (
            <div key={i} style={{
              display: "flex",
              alignItems: "center",
              height: 14,
              position: "relative",
              marginBottom: 1,
            }}>
              {/* Day label */}
              <span style={{
                fontSize: 7.5,
                color: C.textMuted,
                width: 24,
                flexShrink: 0,
                fontWeight: 500,
                lineHeight: 1,
              }}>
                Dia {day.day}
              </span>

              {/* Bar track */}
              <div style={{
                flex: 1,
                height: 8,
                background: "rgba(255,255,255,0.03)",
                borderRadius: 2,
                overflow: "hidden",
                position: "relative",
              }}>
                {day.filled && (
                  <div
                    className="fin-bar"
                    style={{
                      width: `${day.widthPct}%`,
                      height: "100%",
                      background: day.color,
                      animationDelay: `${idx * 80 + i * 15}ms`,
                      animationDuration: "0.5s",
                      opacity: 0.85,
                    }}
                  />
                )}
              </div>

              {/* Current day marker */}
              {isCurrentDayMarker && (
                <div style={{
                  position: "absolute",
                  right: -46,
                  display: "flex",
                  alignItems: "center",
                  gap: 3,
                  pointerEvents: "none",
                }}>
                  <div style={{
                    width: 40,
                    height: 1,
                    background: "rgba(255,255,255,0.3)",
                  }} />
                  <span style={{
                    fontSize: 8,
                    color: C.textSecondary,
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}>
                    ▶ Dia {data.currentDay}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.border}` }}>
        <div style={{ marginBottom: 2 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>
            {fmt(data.gastos)}
          </span>
          <span style={{ fontSize: 11, color: C.textSecondary, marginLeft: 4 }}>{data.label}</span>
        </div>
        <div style={{ fontSize: 11, color: C.textSecondary, marginBottom: 6 }}>
          {data.percentual}% do mês
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: data.situacaoCor,
            display: "inline-block",
            flexShrink: 0,
          }} />
          <span style={{ fontSize: 11, color: data.situacaoCor, fontWeight: 600 }}>
            {data.situacao}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// THERMOMETERS SECTION
// ─────────────────────────────────────────────────────────
function ThermometersSection({ thermometers }) {
  const [view, setView] = useState("proximos5");

  const displayed = view === "proximos5" ? thermometers.slice(0, 5) : thermometers;

  return (
    <div style={{ animation: "fadeInUp .5s ease .2s both" }}>
      {/* Section header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 16,
      }}>
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: C.textPrimary, marginBottom: 3 }}>
            Termômetros mensais
          </h2>
          <p style={{ fontSize: 12, color: C.textSecondary }}>
            Cada termômetro representa seus gastos diários ao longo do mês.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="fin-btn"
            onClick={() => setView("proximos5")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 12px",
              borderRadius: 9,
              border: `1px solid ${view === "proximos5" ? "rgba(255,255,255,0.15)" : C.border}`,
              background: view === "proximos5" ? "rgba(255,255,255,0.08)" : C.card,
              color: view === "proximos5" ? C.textPrimary : C.textSecondary,
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            <Icon name="calendar-next" size={13} />
            Próximos 5 meses
          </button>
          <button
            className="fin-btn"
            onClick={() => setView("anual")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 12px",
              borderRadius: 9,
              border: `1px solid ${view === "anual" ? "rgba(255,255,255,0.15)" : C.border}`,
              background: view === "anual" ? "rgba(255,255,255,0.08)" : C.card,
              color: view === "anual" ? C.textPrimary : C.textSecondary,
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            <Icon name="grid" size={13} />
            Visão anual (12 meses)
          </button>
        </div>
      </div>

      {/* Thermometer grid */}
      <div style={{ display: "flex", gap: 12 }}>
        {displayed.map((t, i) => (
          <ThermometerCard key={t.id} data={t} idx={i} />
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// ROOT DASHBOARD
// ─────────────────────────────────────────────────────────
export default function FinanlyDashboard() {
  const [activeNav, setActiveNav] = useState("visao-geral");

  useEffect(() => {
    injectStyles();
  }, []);

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      background: C.bg,
      fontFamily: "'DM Sans', sans-serif",
      color: C.textPrimary,
      overflow: "hidden",
    }}>
      <Sidebar activeNav={activeNav} setActiveNav={setActiveNav} />

      {/* Main content */}
      <main style={{
        flex: 1,
        overflowY: "auto",
        padding: "28px 32px",
      }}>
        <TopHeader user={MOCK.user} />
        <StatCardsRow financials={MOCK.financials} />
        <ThermometersSection thermometers={MOCK.thermometers} />
      </main>
    </div>
  );
}
