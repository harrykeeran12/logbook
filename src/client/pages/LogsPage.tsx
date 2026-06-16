import { useState, useEffect } from "react";
import { api, ApiError } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { FlightLog, Pilot, Plane } from "../../shared/types.js";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString();
}

function durationHours(start: string, end: string): string {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const hrs = ms / 3600000;
  return hrs.toFixed(2);
}

export default function LogsPage() {
  const [logs, setLogs] = useState<FlightLog[]>([]);
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [planes, setPlanes] = useState<Plane[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedPilot, setSelectedPilot] = useState("");
  const [selectedPlane, setSelectedPlane] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");

  const { show } = useToast();

  async function loadAll() {
    try {
      setLoading(true);
      const [logsData, pilotsData, planesData] = await Promise.all([
        api.logs.list(),
        api.pilots.list(),
        api.planes.list(),
      ]);
      setLogs(logsData);
      setPilots(pilotsData);
      setPlanes(planesData);
    } catch {
      show("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !selectedPilot ||
      !selectedPlane ||
      !startDate ||
      !startTime ||
      !endDate ||
      !endTime
    ) {
      show("All fields are required", "error");
      return;
    }
    const startDatetime = new Date(`${startDate}T${startTime}`).toISOString();
    const endDatetime = new Date(`${endDate}T${endTime}`).toISOString();

    if (new Date(endDatetime) <= new Date(startDatetime)) {
      show("End time must be after start time", "error");
      return;
    }

    setSubmitting(true);
    try {
      await api.logs.create({
        pilotID: selectedPilot,
        planeID: selectedPlane,
        startDatetime,
        endDatetime,
      });
      show("Flight logged");
      setSelectedPilot("");
      setSelectedPlane("");
      setStartDate("");
      setStartTime("");
      setEndDate("");
      setEndTime("");
      await loadAll();
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Failed to log flight",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.logs.delete(id);
      show("Flight log deleted");
      await loadAll();
    } catch {
      show("Failed to delete log", "error");
    }
  }

  if (loading) {
    return (
      <div className="text-center py-8 text-gray-500" role="status">
        Loading…
      </div>
    );
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
      >
        <div>
          <label htmlFor="log-pilot" className="block text-sm font-medium mb-1">
            Pilot
          </label>
          <select
            id="log-pilot"
            value={selectedPilot}
            onChange={(e) => setSelectedPilot(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          >
            <option value="">Select pilot</option>
            {pilots.map((p) => (
              <option key={p.pilotID} value={p.pilotID}>
                {p.pilotName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="log-plane" className="block text-sm font-medium mb-1">
            Aircraft
          </label>
          <select
            id="log-plane"
            value={selectedPlane}
            onChange={(e) => setSelectedPlane(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          >
            <option value="">Select aircraft</option>
            {planes.map((p) => (
              <option key={p.planeID} value={p.planeID}>
                {p.planeName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="log-start-date"
            className="block text-sm font-medium mb-1"
          >
            Start Date
          </label>
          <input
            id="log-start-date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div>
          <label
            htmlFor="log-start-time"
            className="block text-sm font-medium mb-1"
          >
            Start Time
          </label>
          <input
            id="log-start-time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div>
          <label
            htmlFor="log-end-date"
            className="block text-sm font-medium mb-1"
          >
            End Date
          </label>
          <input
            id="log-end-date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div>
          <label
            htmlFor="log-end-time"
            className="block text-sm font-medium mb-1"
          >
            End Time
          </label>
          <input
            id="log-end-time"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? "Logging…" : "Log Flight"}
          </button>
        </div>
      </form>

      {logs.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg">No flights logged yet.</p>
          <p className="text-sm mt-1">Log a flight above to get started.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-sm text-gray-500 dark:text-gray-400">
                <th className="py-2 pr-4">Date & Time</th>
                <th className="py-2 pr-4">Pilot</th>
                <th className="py-2 pr-4">Aircraft</th>
                <th className="py-2 pr-4">Duration</th>
                <th className="py-2" aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr
                  key={l.logID}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <td className="py-3 pr-4">{formatDate(l.startDatetime)}</td>
                  <td className="py-3 pr-4">
                    {l.pilot ? l.pilot.pilotName : "—"}
                  </td>
                  <td className="py-3 pr-4">
                    {l.plane ? l.plane.planeName : "—"}
                  </td>
                  <td className="py-3 pr-4">
                    {durationHours(l.startDatetime, l.endDatetime)}h
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => handleDelete(l.logID)}
                      aria-label={`Delete flight log`}
                      className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
