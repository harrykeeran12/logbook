import { useState, useEffect } from "react";
import Layout from "./components/Layout.js";
import { ToastProvider } from "./components/Toast.js";
import PilotsPage from "./pages/PilotsPage.js";
import AircraftPage from "./pages/AircraftPage.js";
import LogsPage from "./pages/LogsPage.js";
import ReportsPage from "./pages/ReportsPage.js";
import OwnersPage from "./pages/OwnersPage.js";
import ModificationsPage from "./pages/ModificationsPage.js";

type Tab = "pilots" | "aircraft" | "logs" | "reports" | "owners" | "modifications";

function getInitialTab(): Tab {
  if (typeof window !== "undefined") {
    const saved = sessionStorage.getItem("activeTab") as Tab | null;
    if (saved && ["pilots", "aircraft", "logs", "reports", "owners", "modifications"].includes(saved))
      return saved;
  }
  return "pilots";
}

function getInitialDark(): boolean {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("darkMode");
    if (saved !== null) return saved === "true";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return false;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(getInitialTab);
  const [darkMode, setDarkMode] = useState<boolean>(getInitialDark);

  useEffect(() => {
    sessionStorage.setItem("activeTab", activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem("darkMode", String(darkMode));
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  function renderPage() {
    switch (activeTab) {
      case "pilots":
        return <PilotsPage />;
      case "aircraft":
        return <AircraftPage />;
      case "logs":
        return <LogsPage />;
      case "owners":
        return <OwnersPage />;
      case "reports":
        return <ReportsPage />;
      case "modifications":
        return <ModificationsPage />;
    }
  }

  return (
    <ToastProvider>
      <Layout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
      >
        {renderPage()}
      </Layout>
    </ToastProvider>
  );
}
