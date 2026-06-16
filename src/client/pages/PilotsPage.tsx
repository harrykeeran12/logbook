import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faX } from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { api, ApiError } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { Pilot } from "../../shared/types.js";

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function shortUUID(id: string): string {
  return id.slice(0, 8) + "…";
}

export default function PilotsPage() {
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const { show } = useToast();

  async function load() {
    try {
      setLoading(true);
      setPilots(await api.pilots.list());
    } catch {
      show("Failed to load pilots", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await api.pilots.create(name.trim());
      show("Pilot added");
      setName("");
      await load();
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Failed to add pilot",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.pilots.delete(id);
      show("Pilot deleted");
      await load();
    } catch {
      show("Failed to delete pilot", "error");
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
      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <label htmlFor="pilot-name" className="sr-only">
          Pilot name
        </label>
        <input
          id="pilot-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter pilot name"
          className="flex-1 px-3 py-2 border rounded dark:bg-gray-800 dark:border-gray-600"
          required
        />
        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? "Adding…" : "Add Pilot"}
        </button>
      </form>

      {pilots.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg">No pilots registered yet.</p>
          <p className="text-sm mt-1">Add a pilot above to get started.</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-4">
          {pilots.map((p) => (
            <div
              key={p.pilotID}
              className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div
                className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-sm"
                aria-hidden="true"
              >
                {initials(p.pilotName)}
              </div>
              <div className="flex-1 min-w-0">
                {editing === p.pilotID ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!editName.trim()) return;
                      setSubmitting(true);
                      try {
                        await api.pilots.update(p.pilotID, editName.trim());
                        show("Pilot updated");
                        setEditing(null);
                        await load();
                      } catch (err) {
                        show(
                          err instanceof ApiError
                            ? err.message
                            : "Failed to update pilot",
                          "error",
                        );
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                    className="flex gap-1"
                  >
                    <label
                      htmlFor={`edit-name-${p.pilotID}`}
                      className="sr-only"
                    >
                      Pilot name
                    </label>
                    <input
                      id={`edit-name-${p.pilotID}`}
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 min-w-0 px-2 py-1 text-sm border rounded dark:bg-gray-700 dark:border-gray-600"
                      autoFocus
                      required
                    />
                    <button
                      type="submit"
                      disabled={submitting || !editName.trim()}
                      className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="px-2 py-1 text-xs bg-gray-400 text-white rounded hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setEditing(p.pilotID);
                        setEditName(p.pilotName);
                      }}
                      className="font-medium text-left hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {p.pilotName}
                    </button>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {shortUUID(p.pilotID)}
                    </p>
                  </>
                )}
              </div>
              <button
                onClick={() => handleDelete(p.pilotID)}
                aria-label={`Delete pilot ${p.pilotName}`}
                className="ml-2 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
              >
                <FontAwesomeIcon icon={faX} fixedWidth />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
