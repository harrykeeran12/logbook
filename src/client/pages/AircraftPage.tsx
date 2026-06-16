import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faX } from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { api, ApiError } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { Plane } from "../../shared/types.js";

export default function AircraftPage() {
  const [planes, setPlanes] = useState<Plane[]>([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editType, setEditType] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { show } = useToast();

  async function load() {
    try {
      setLoading(true);
      setPlanes(await api.planes.list());
    } catch {
      show("Failed to load aircraft", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.ChangeEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await api.planes.create(name.trim(), code.trim() || null, type || null);
      show("Aircraft added");
      setName("");
      setCode("");
      setType("");
      await load();
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Failed to add aircraft",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.planes.delete(id);
      show("Aircraft deleted");
      await load();
    } catch {
      show("Failed to delete aircraft", "error");
    }
  }

  function startEdit(plane: Plane) {
    setEditingId(plane.planeID);
    setEditName(plane.planeName);
    setEditCode(plane.transponderCode || "");
    setEditType(plane.transponderType || "");
  }

  async function handleUpdate(id: string) {
    try {
      await api.planes.update(
        id,
        editName.trim(),
        editCode.trim() || null,
        editType || null,
      );
      show("Aircraft updated");
      setEditingId(null);
      await load();
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Failed to update aircraft",
        "error",
      );
    }
  }

  function cancelEdit() {
    setEditingId(null);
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
      <form onSubmit={handleSubmit} className="flex gap-2 mb-6 flex-wrap">
        <label htmlFor="plane-name" className="sr-only">
          Aircraft name
        </label>
        <input
          id="plane-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Aircraft name (e.g. N172 Cessna)"
          className="flex-1 min-w-[200px] px-3 py-2 border rounded dark:bg-gray-800 dark:border-gray-600"
          required
        />
        <label htmlFor="transponder-code" className="sr-only">
          Transponder code (optional)
        </label>
        <input
          id="transponder-code"
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Hex code (e.g. A1B2C3)"
          className="w-44 min-w-[200px] px-3 py-2 border rounded dark:bg-gray-800 dark:border-gray-600"
          pattern="[0-9A-Fa-f]{0,6}"
          maxLength={6}
        />
        <label htmlFor="transponder-type" className="sr-only">
          Transponder type (optional)
        </label>
        <select
          id="transponder-type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="px-3 py-2 border rounded dark:bg-gray-800 dark:border-gray-600"
        >
          <option value="">Type —</option>
          <option value="MODE_S">Mode‑S</option>
          <option value="ADSB">ADS‑B</option>
        </select>
        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? "Adding…" : "Add Aircraft"}
        </button>
      </form>

      {planes.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg">No aircraft registered yet.</p>
          <p className="text-sm mt-1">Add an aircraft above to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {planes.map((p) => (
            <div
              key={p.planeID}
              className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              {editingId === p.planeID ? (
                <>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600"
                    aria-label="Aircraft name"
                  />
                  <input
                    type="text"
                    value={editCode}
                    onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                    className="w-28 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600"
                    placeholder="Hex code"
                    maxLength={6}
                    aria-label="Transponder code"
                  />
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value)}
                    className="px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                    aria-label="Transponder type"
                  >
                    <option value="">Type —</option>
                    <option value="MODE_S">Mode‑S</option>
                    <option value="ADSB">ADS‑B</option>
                  </select>
                  <button
                    onClick={() => handleUpdate(p.planeID)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <div className="flex-1">
                    <p className="font-medium">{p.planeName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {p.transponderCode ? (
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full bg-green-500"
                            aria-hidden="true"
                          />
                          {p.transponderCode}
                          {p.transponderType && (
                            <span className="text-gray-400 dark:text-gray-500 roboto-mono">
                              ({p.transponderType})
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">
                          No transponder
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    onClick={() => startEdit(p)}
                    aria-label={`Edit ${p.planeName}`}
                    className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                  >
                    <FontAwesomeIcon icon={faPencil} fixedWidth />
                  </button>
                  <button
                    onClick={() => handleDelete(p.planeID)}
                    aria-label={`Delete ${p.planeName}`}
                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                  >
                    <FontAwesomeIcon icon={faX} fixedWidth />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
