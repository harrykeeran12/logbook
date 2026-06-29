import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMoon,
  faSun,
  faCode,
  faPlaneDeparture,
} from "@fortawesome/free-solid-svg-icons";
import type { ReactNode } from "react";

type Tab = "pilots" | "aircraft" | "logs" | "reports" | "owners" | "modifications";

const tabs: { id: Tab; label: string }[] = [
  { id: "pilots", label: "Pilots" },
  { id: "aircraft", label: "Aircraft" },
  { id: "logs", label: "Flight Logs" },
  { id: "owners", label: "Owners" },
  { id: "reports", label: "Reports" },
  { id: "modifications", label: "Modifications" },
];

interface LayoutProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  children: ReactNode;
}

export default function Layout({
  activeTab,
  onTabChange,
  darkMode,
  onToggleDark,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold">
            LogBook <FontAwesomeIcon icon={faPlaneDeparture} />
          </h1>
          <button
            onClick={onToggleDark}
            aria-label={
              darkMode ? "Switch to light mode" : "Switch to dark mode"
            }
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <FontAwesomeIcon icon={darkMode ? faSun : faMoon} />
          </button>
        </div>

        <nav
          className="max-w-6xl mx-auto px-4"
          aria-label="Main navigation"
          role="tablist"
        >
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`px-4 py-2 rounded-t border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600 dark:text-blue-400 font-medium"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main
        id="main-content"
        className="flex-1 max-w-6xl mx-auto w-full px-4 py-6"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
      >
        {children}
      </main>
      <footer className="w-full mx-auto text-center py-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 opacity-40 bg-white dark:bg-gray-800 ">
        Created by Harry Keeran.{" "}
        <a href="https://github.com/harrykeeran12">
          <FontAwesomeIcon icon={faCode} />
        </a>
      </footer>
    </div>
  );
}
