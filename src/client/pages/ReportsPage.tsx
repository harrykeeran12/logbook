import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronDown,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { api } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { ReportRow } from "../../shared/types.js";

const CATEGORY_LABELS: Record<string, string> = {
  INSTRUCTED: "Instructed",
  DUAL_INSTRUCTION: "Dual Instruction",
  SOLO: "Solo",
  CROSS_COUNTRY: "Cross Country",
  SIMULATED_INSTRUMENT: "Simulated Instrument",
  NIGHT: "Night",
};

const CATEGORY_COLORS: Record<string, string> = {
  INSTRUCTED:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  DUAL_INSTRUCTION:
    "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300",
  SOLO: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  CROSS_COUNTRY:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  SIMULATED_INSTRUMENT:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
  NIGHT:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300",
};

function categoryLabel(cat: string | null): string {
  return cat ? (CATEGORY_LABELS[cat] ?? cat) : "Uncategorized";
}

function downloadCSV(rows: ReportRow[], filename: string) {
  const header = "Name,Category,Total Hours,Flight Count";
  const csv = [
    header,
    ...rows.flatMap((r) =>
      r.categories.length > 0
        ? r.categories.map(
            (c) =>
              `${r.name},${categoryLabel(c.category)},${c.totalHours.toFixed(2)},${c.flightCount}`,
          )
        : [`${r.name},—,${r.totalHours.toFixed(2)},${r.flightCount}`],
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [pilotReport, setPilotReport] = useState<ReportRow[]>([]);
  const [planeReport, setPlaneReport] = useState<ReportRow[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { show } = useToast();

  async function load() {
    try {
      setLoading(true);
      const [pilots, planes] = await Promise.all([
        api.reports.pilots(),
        api.reports.planes(),
      ]);
      setPilotReport(pilots);
      setPlaneReport(planes);
    } catch {
      show("Failed to load reports", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-8 text-gray-500" role="status">
        Loading…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="pilot-report-heading">
        <div className="flex items-center gap-3 mb-3">
          <h2 id="pilot-report-heading" className="text-lg font-semibold">
            Pilot Summary
          </h2>
          {pilotReport.length > 0 && (
            <button
              onClick={() => downloadCSV(pilotReport, "pilot-report.csv")}
              className="text-sm px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              Export CSV
            </button>
          )}
        </div>
        {pilotReport.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            No pilots or flights yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-sm text-gray-500 dark:text-gray-400">
                  <th className="py-2 pr-4 w-[45%]">Name</th>
                  <th className="py-2 pr-4 w-[30%]">Total Hours</th>
                  <th className="py-2 w-[25%]">Flights</th>
                </tr>
              </thead>
              <tbody>
                {pilotReport.flatMap((r) => {
                  const isOpen = expanded === r.id;
                  const rows: React.ReactNode[] = [
                    <tr
                      key={r.id}
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer"
                      onClick={() => setExpanded(isOpen ? null : r.id)}
                    >
                      <td className="py-3 pr-4 font-medium w-[45%]">
                        {r.categories.length > 0 && (
                          <span className="mr-2 text-xs text-gray-400">
                            <FontAwesomeIcon
                              icon={isOpen ? faChevronDown : faChevronRight}
                              fixedWidth
                            />
                          </span>
                        )}
                        {r.name}
                      </td>
                      <td className="py-3 pr-4 w-[30%]">
                        {r.totalHours.toFixed(2)}h
                      </td>
                      <td className="py-3 w-[25%]">{r.flightCount}</td>
                    </tr>,
                  ];

                  if (isOpen && r.categories.length > 0) {
                    rows.push(
                      <tr key={`${r.id}-cats`}>
                        <td colSpan={3} className="p-0">
                          <table className="w-full">
                            <tbody>
                              {r.categories.map((c) => (
                                <tr
                                  key={`${r.id}-${c.category ?? "__"}`}
                                  className="border-b border-gray-50 dark:border-gray-800"
                                >
                                  <td className="py-2 pl-8 pr-4 text-sm w-[45%]">
                                    <span
                                      className={`inline-block text-xs font-medium px-2 py-0.5 rounded ${
                                        CATEGORY_COLORS[c.category ?? ""] ??
                                        "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                                      }`}
                                    >
                                      {categoryLabel(c.category)}
                                    </span>
                                  </td>
                                  <td className="py-2 pr-4 text-sm text-gray-600 dark:text-gray-400 w-[30%]">
                                    {c.totalHours.toFixed(2)}h
                                  </td>
                                  <td className="py-2 text-sm text-gray-600 dark:text-gray-400 w-[25%]">
                                    {c.flightCount}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>,
                    );
                  }

                  return rows;
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="aircraft-report-heading">
        <div className="flex items-center gap-3 mb-3">
          <h2 id="aircraft-report-heading" className="text-lg font-semibold">
            Aircraft Summary
          </h2>
          {planeReport.length > 0 && (
            <button
              onClick={() => {
                const header = "Name,Total Hours,Flight Count";
                const csv = [
                  header,
                  ...planeReport.map(
                    (r) =>
                      `${r.name},${r.totalHours.toFixed(2)},${r.flightCount}`,
                  ),
                ].join("\n");
                const blob = new Blob([csv], {
                  type: "text/csv;charset=utf-8;",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "aircraft-report.csv";
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="text-sm px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              Export CSV
            </button>
          )}
        </div>
        {planeReport.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            No aircraft or flights yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-sm text-gray-500 dark:text-gray-400">
                  <th className="py-2 pr-4 w-[45%]">Name</th>
                  <th className="py-2 pr-4 w-[30%]">Total Hours</th>
                  <th className="py-2 w-[25%]">Flights</th>
                </tr>
              </thead>
              <tbody>
                {planeReport.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-gray-100 dark:border-gray-800"
                  >
                    <td className="py-3 pr-4 font-medium w-[45%]">{r.name}</td>
                    <td className="py-3 pr-4 w-[30%]">
                      {r.totalHours.toFixed(2)}h
                    </td>
                    <td className="py-3 w-[25%]">{r.flightCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
