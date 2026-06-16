import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClipboardList,
  faPencil,
  faSortUp,
  faSortDown,
  faX,
} from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { api, ApiError } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { FlightLog, Pilot, Plane } from "../../shared/types.js";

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

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString();
}

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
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
  const [expandedNotes, setExpandedNotes] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editFields, setEditFields] = useState({
    pilotID: "",
    planeID: "",
    startDatetime: "",
    endDatetime: "",
    notes: "",
    category: "",
  });
  type SortKey = "start" | "pilot" | "aircraft" | "duration" | "category";
  const [sortKey, setSortKey] = useState<SortKey>("start");
  const [sortAsc, setSortAsc] = useState(false);

  const sortedLogs = [...logs].sort((a, b) => {
    const dir = sortAsc ? 1 : -1;
    switch (sortKey) {
      case "start":
        return dir * a.startDatetime.localeCompare(b.startDatetime);
      case "pilot":
        return (
          dir *
          (a.pilot?.pilotName ?? "").localeCompare(b.pilot?.pilotName ?? "")
        );
      case "aircraft":
        return (
          dir *
          (a.plane?.planeName ?? "").localeCompare(b.plane?.planeName ?? "")
        );
      case "duration": {
        const durA =
          new Date(a.endDatetime).getTime() -
          new Date(a.startDatetime).getTime();
        const durB =
          new Date(b.endDatetime).getTime() -
          new Date(b.startDatetime).getTime();
        return dir * (durA - durB);
      }
      case "category":
        return dir * (a.category ?? "").localeCompare(b.category ?? "");
    }
  });

  const [selectedPilot, setSelectedPilot] = useState("");
  const [selectedPlane, setSelectedPlane] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [logCategory, setLogCategory] = useState("INSTRUCTED");
  const [logNotes, setLogNotes] = useState("");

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
        notes: logNotes || null,
        category: logCategory || null,
      });
      show("Flight logged");
      setSelectedPilot("");
      setSelectedPlane("");
      setStartDate("");
      setStartTime("");
      setEndDate("");
      setEndTime("");
      setLogCategory("INSTRUCTED");
      setLogNotes("");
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
        <div>
          <label
            htmlFor="log-category"
            className="block text-sm font-medium mb-1"
          >
            Category
          </label>
          <select
            id="log-category"
            value={logCategory}
            onChange={(e) => setLogCategory(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
          >
            {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="log-notes" className="block text-sm font-medium mb-1">
            Debrief Notes
          </label>
          <textarea
            id="log-notes"
            value={logNotes}
            onChange={(e) => setLogNotes(e.target.value)}
            rows={2}
            placeholder="What went well, what to work on next time…"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 resize-y"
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

      {sortedLogs.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg">No flights logged yet.</p>
          <p className="text-sm mt-1">Log a flight above to get started.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-sm text-gray-500 dark:text-gray-400">
                {(
                  [
                    { key: "start", label: "Date & Time" },
                    { key: "pilot", label: "Pilot" },
                    { key: "aircraft", label: "Aircraft" },
                    { key: "duration", label: "Duration" },
                    { key: "category", label: "Category" },
                  ] as { key: SortKey; label: string }[]
                ).map(({ key, label }) => (
                  <th
                    key={key}
                    className="py-2 px-4 cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                    onClick={() => {
                      if (sortKey === key) {
                        setSortAsc(!sortAsc);
                      } else {
                        setSortKey(key);
                        setSortAsc(key === "start");
                      }
                    }}
                  >
                    {label}{" "}
                    {sortKey === key ? (
                      <FontAwesomeIcon
                        icon={sortAsc ? faSortUp : faSortDown}
                        fixedWidth
                      />
                    ) : (
                      ""
                    )}
                  </th>
                ))}
                <th className="py-2" aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {sortedLogs.map((l) => {
                if (editing === l.logID) {
                  return (
                    <tr
                      key={l.logID}
                      className="border-b border-gray-100 dark:border-gray-800 bg-blue-50 dark:bg-blue-900/20"
                    >
                      <td className="py-3 px-4" colSpan={6}>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const start = new Date(
                              editFields.startDatetime,
                            ).toISOString();
                            const end = new Date(
                              editFields.endDatetime,
                            ).toISOString();
                            if (new Date(end) <= new Date(start)) {
                              show(
                                "End time must be after start time",
                                "error",
                              );
                              return;
                            }
                            setSubmitting(true);
                            try {
                              await api.logs.update(l.logID, {
                                pilotID: editFields.pilotID || undefined,
                                planeID: editFields.planeID || undefined,
                                startDatetime: start,
                                endDatetime: end,
                                notes: editFields.notes || null,
                                category: editFields.category || null,
                              });
                              show("Flight log updated");
                              setEditing(null);
                              await loadAll();
                            } catch (err) {
                              show(
                                err instanceof ApiError
                                  ? err.message
                                  : "Failed to update log",
                                "error",
                              );
                            } finally {
                              setSubmitting(false);
                            }
                          }}
                          className="flex flex-wrap items-end gap-2"
                        >
                          <div>
                            <label
                              htmlFor={`edit-pilot-${l.logID}`}
                              className="block text-xs font-medium mb-1"
                            >
                              Pilot
                            </label>
                            <select
                              id={`edit-pilot-${l.logID}`}
                              value={editFields.pilotID}
                              onChange={(e) =>
                                setEditFields((f) => ({
                                  ...f,
                                  pilotID: e.target.value,
                                }))
                              }
                              className="px-2 py-1.5 text-sm border rounded dark:bg-gray-700 dark:border-gray-600"
                            >
                              <option value="">—</option>
                              {pilots.map((p) => (
                                <option key={p.pilotID} value={p.pilotID}>
                                  {p.pilotName}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor={`edit-plane-${l.logID}`}
                              className="block text-xs font-medium mb-1"
                            >
                              Aircraft
                            </label>
                            <select
                              id={`edit-plane-${l.logID}`}
                              value={editFields.planeID}
                              onChange={(e) =>
                                setEditFields((f) => ({
                                  ...f,
                                  planeID: e.target.value,
                                }))
                              }
                              className="px-2 py-1.5 text-sm border rounded dark:bg-gray-700 dark:border-gray-600"
                            >
                              <option value="">—</option>
                              {planes.map((p) => (
                                <option key={p.planeID} value={p.planeID}>
                                  {p.planeName}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor={`edit-start-${l.logID}`}
                              className="block text-xs font-medium mb-1"
                            >
                              Start
                            </label>
                            <input
                              id={`edit-start-${l.logID}`}
                              type="datetime-local"
                              value={editFields.startDatetime}
                              onChange={(e) =>
                                setEditFields((f) => ({
                                  ...f,
                                  startDatetime: e.target.value,
                                }))
                              }
                              className="px-2 py-1.5 text-sm border rounded dark:bg-gray-700 dark:border-gray-600"
                              required
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`edit-end-${l.logID}`}
                              className="block text-xs font-medium mb-1"
                            >
                              End
                            </label>
                            <input
                              id={`edit-end-${l.logID}`}
                              type="datetime-local"
                              value={editFields.endDatetime}
                              onChange={(e) =>
                                setEditFields((f) => ({
                                  ...f,
                                  endDatetime: e.target.value,
                                }))
                              }
                              className="px-2 py-1.5 text-sm border rounded dark:bg-gray-700 dark:border-gray-600"
                              required
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`edit-category-${l.logID}`}
                              className="block text-xs font-medium mb-1"
                            >
                              Category
                            </label>
                            <select
                              id={`edit-category-${l.logID}`}
                              value={editFields.category}
                              onChange={(e) =>
                                setEditFields((f) => ({
                                  ...f,
                                  category: e.target.value,
                                }))
                              }
                              className="px-2 py-1.5 text-sm border rounded dark:bg-gray-700 dark:border-gray-600"
                            >
                              <option value="">—</option>
                              {Object.entries(CATEGORY_LABELS).map(
                                ([val, label]) => (
                                  <option key={val} value={val}>
                                    {label}
                                  </option>
                                ),
                              )}
                            </select>
                          </div>
                          <div className="w-full">
                            <label
                              htmlFor={`edit-notes-${l.logID}`}
                              className="block text-xs font-medium mb-1"
                            >
                              Notes
                            </label>
                            <textarea
                              id={`edit-notes-${l.logID}`}
                              value={editFields.notes}
                              onChange={(e) =>
                                setEditFields((f) => ({
                                  ...f,
                                  notes: e.target.value,
                                }))
                              }
                              rows={2}
                              className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-700 dark:border-gray-600 resize-y"
                            />
                          </div>
                          <div className="flex gap-1">
                            <button
                              type="submit"
                              disabled={submitting}
                              className="px-3 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                            >
                              {submitting ? "Saving…" : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditing(null)}
                              className="px-3 py-1.5 text-sm bg-gray-400 text-white rounded hover:bg-gray-500"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </td>
                    </tr>
                  );
                }

                const rows: React.ReactNode[] = [];

                rows.push(
                  <tr
                    key={l.logID}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="py-3 px-4">{formatDate(l.startDatetime)}</td>
                    <td className="py-3 px-4">
                      {l.pilot ? l.pilot.pilotName : "—"}
                    </td>
                    <td className="py-3 px-4">
                      {l.plane ? l.plane.planeName : "—"}
                    </td>
                    <td className="py-3 px-4">
                      {durationHours(l.startDatetime, l.endDatetime)}h
                    </td>
                    <td className="py-3 px-4">
                      {l.category ? (
                        <span
                          className={`inline-block text-xs font-medium px-2 py-0.5 rounded ${
                            CATEGORY_COLORS[l.category] ??
                            "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                          }`}
                        >
                          {CATEGORY_LABELS[l.category] ?? l.category}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic text-xs">—</span>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        {l.notes && (
                          <button
                            onClick={() =>
                              setExpandedNotes(
                                expandedNotes === l.logID ? null : l.logID,
                              )
                            }
                            aria-label="Toggle notes"
                            className={`p-1 rounded transition-colors ${
                              expandedNotes === l.logID
                                ? "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30"
                                : "text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-700"
                            }`}
                          >
                            <FontAwesomeIcon
                              icon={faClipboardList}
                              fixedWidth
                            />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            const startLocal = toDatetimeLocal(l.startDatetime);
                            const endLocal = toDatetimeLocal(l.endDatetime);
                            setEditFields({
                              pilotID: l.pilotID ?? "",
                              planeID: l.planeID ?? "",
                              startDatetime: startLocal,
                              endDatetime: endLocal,
                              notes: l.notes ?? "",
                              category: l.category ?? "",
                            });
                            setEditing(l.logID);
                          }}
                          aria-label={`Edit flight log`}
                          className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                        >
                          <FontAwesomeIcon icon={faPencil} fixedWidth />
                        </button>
                        <button
                          onClick={() => handleDelete(l.logID)}
                          aria-label={`Delete flight log`}
                          className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                        >
                          <FontAwesomeIcon icon={faX} fixedWidth />
                        </button>
                      </div>
                    </td>
                  </tr>,
                );

                if (expandedNotes === l.logID && l.notes) {
                  rows.push(
                    <tr
                      key={`notes-${l.logID}`}
                      className="border-b border-gray-100 dark:border-gray-800"
                    >
                      <td
                        colSpan={6}
                        className="py-3 px-4 bg-gray-50 dark:bg-gray-800/50 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap"
                      >
                        {l.notes}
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
    </div>
  );
}
