import { useState, useEffect } from "react";
import { api } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { ReportRow } from "../../shared/types.js";

export default function ReportsPage() {
  const [pilotReport, setPilotReport] = useState<ReportRow[]>([]);
  const [planeReport, setPlaneReport] = useState<ReportRow[]>([]);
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
        <h2 id="pilot-report-heading" className="text-lg font-semibold mb-3">
          Pilot Summary
        </h2>
        {pilotReport.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            No pilots or flights yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-sm text-gray-500 dark:text-gray-400">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Total Hours</th>
                  <th className="py-2">Flights</th>
                </tr>
              </thead>
              <tbody>
                {pilotReport.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-gray-100 dark:border-gray-800"
                  >
                    <td className="py-3 pr-4 font-medium">{r.name}</td>
                    <td className="py-3 pr-4">{r.totalHours.toFixed(2)}h</td>
                    <td className="py-3">{r.flightCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="aircraft-report-heading">
        <h2 id="aircraft-report-heading" className="text-lg font-semibold mb-3">
          Aircraft Summary
        </h2>
        {planeReport.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            No aircraft or flights yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-sm text-gray-500 dark:text-gray-400">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Total Hours</th>
                  <th className="py-2">Flights</th>
                </tr>
              </thead>
              <tbody>
                {planeReport.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-gray-100 dark:border-gray-800"
                  >
                    <td className="py-3 pr-4 font-medium">{r.name}</td>
                    <td className="py-3 pr-4">{r.totalHours.toFixed(2)}h</td>
                    <td className="py-3">{r.flightCount}</td>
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
