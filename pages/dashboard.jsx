import dynamic from "next/dynamic";
import Head from "next/head";

// Dynamic import evita erro de SSR pois o dashboard usa `document` diretamente
const FinanlyDashboard = dynamic(
  () => import("../components/FinanlyDashboard"),
  { ssr: false, loading: () => <Loader /> }
);

function Loader() {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      background: "#0a0c10",
      fontFamily: "'DM Sans', sans-serif",
      color: "#64748b",
      fontSize: 14,
    }}>
      Carregando...
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <Head>
        <title>Finanly — Visão Geral</title>
      </Head>
      <FinanlyDashboard />
    </>
  );
}
