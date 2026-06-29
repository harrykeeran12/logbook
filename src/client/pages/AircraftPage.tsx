import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faX } from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { api, ApiError } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { Plane, Owner } from "../../shared/types.js";

export default function AircraftPage() {
  const [planes, setPlanes] = useState<Plane[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState("ADSB");
  const [ownerID, setOwnerID] = useState("");
  const [showHours, setShowHours] = useState(false);
  const [aircraftHours, setAircraftHours] = useState("0:0");
  const [engineHours, setEngineHours] = useState("0:0");
  const [propellerHours, setPropellerHours] = useState("0:0");
  const [totalFlights, setTotalFlights] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editType, setEditType] = useState("ADSB");
  const [editOwnerID, setEditOwnerID] = useState("");
  const [editShowHours, setEditShowHours] = useState(false);
  const [editAircraftHours, setEditAircraftHours] = useState("0:0");
  const [editEngineHours, setEditEngineHours] = useState("0:0");
  const [editPropellerHours, setEditPropellerHours] = useState("0:0");
  const [editTotalFlights, setEditTotalFlights] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { show } = useToast();

  async function load() {
    try {
      setLoading(true);
      const [planesData, ownersData] = await Promise.all([
        api.planes.list(),
        api.owners.list(),
      ]);
      setPlanes(planesData);
      setOwners(ownersData);
    } catch {
      show("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.ChangeEvent) {
    e.preventDefault();
    if (!name.trim() || !ownerID) return;
    setSubmitting(true);
    try {
      await api.planes.create({
        planeName: name.trim(),
        transponderCode: code.trim() || null,
        transponderType: type as "ADSB" | "MODE_S",
        ownerOwnerID: ownerID,
        aircraftHours,
        engineHours,
        propellerHours,
        totalFlights,
      });
      show("Aircraft added");
      setName("");
      setCode("");
      setType("");
      setOwnerID("");
      setShowHours(false);
      setAircraftHours("0:0");
      setEngineHours("0:0");
      setPropellerHours("0:0");
      setTotalFlights(0);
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
    setEditOwnerID(plane.ownerOwnerID);
    setEditShowHours(false);
    setEditAircraftHours(plane.aircraftHours);
    setEditEngineHours(plane.engineHours);
    setEditPropellerHours(plane.propellerHours);
    setEditTotalFlights(plane.totalFlights);
  }

  async function handleUpdate(id: string) {
    try {
      await api.planes.update(id, {
        planeName: editName.trim(),
        transponderCode: editCode.trim() || null,
        transponderType: editType as "ADSB" | "MODE_S",
        ownerOwnerID: editOwnerID,
        aircraftHours: editAircraftHours,
        engineHours: editEngineHours,
        propellerHours: editPropellerHours,
        totalFlights: editTotalFlights,
      });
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
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
      >
        <div>
          <label
            htmlFor="plane-name"
            className="block text-sm font-medium mb-1"
          >
            Aircraft Name
          </label>
          <input
            id="plane-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. N172 Cessna"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div>
          <label
            htmlFor="plane-owner"
            className="block text-sm font-medium mb-1"
          >
            Owner
          </label>
          <select
            id="plane-owner"
            value={ownerID}
            onChange={(e) => setOwnerID(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          >
            <option value="">Select owner</option>
            {owners.map((o) => (
              <option key={o.ownerID} value={o.ownerID}>
                {o.ownerName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="transponder-code"
            className="block text-sm font-medium mb-1"
          >
            Transponder Code
          </label>
          <input
            id="transponder-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. A1B2C3"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            pattern="[0-9A-Fa-f]{0,6}"
            maxLength={6}
          />
        </div>
        <div>
          <label
            htmlFor="transponder-type"
            className="block text-sm font-medium mb-1"
          >
            Transponder Type
          </label>
          <select
            id="transponder-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          >
            <option value="MODE_S">Mode‑S</option>
            <option value="ADSB">ADS‑B</option>
          </select>
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={showHours}
              onChange={(e) => setShowHours(e.target.checked)}
              className="rounded"
            />
            Edit aircraft hours
          </label>
        </div>
        {showHours && (
          <>
            <div>
              <label
                htmlFor="aircraft-hours"
                className="block text-sm font-medium mb-1"
              >
                Aircraft Hours (HHH:MM)
              </label>
              <input
                id="aircraft-hours"
                type="text"
                value={aircraftHours}
                onChange={(e) => setAircraftHours(e.target.value)}
                placeholder="e.g. 150:30"
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                pattern="^\d{1,3}:[0-5]?\d$"
                required
              />
            </div>
            <div>
              <label
                htmlFor="engine-hours"
                className="block text-sm font-medium mb-1"
              >
                Engine Hours (HHH:MM)
              </label>
              <input
                id="engine-hours"
                type="text"
                value={engineHours}
                onChange={(e) => setEngineHours(e.target.value)}
                placeholder="e.g. 150:30"
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                pattern="^\d{1,3}:[0-5]?\d$"
                required
              />
            </div>
            <div>
              <label
                htmlFor="propeller-hours"
                className="block text-sm font-medium mb-1"
              >
                Propeller Hours (HHH:MM)
              </label>
              <input
                id="propeller-hours"
                type="text"
                value={propellerHours}
                onChange={(e) => setPropellerHours(e.target.value)}
                placeholder="e.g. 150:30"
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                pattern="^\d{1,3}:[0-5]?\d$"
                required
              />
            </div>
          </>
        )}
        <div>
          <label
            htmlFor="total-flights"
            className="block text-sm font-medium mb-1"
          >
            Total Flights
          </label>
          <input
            id="total-flights"
            type="number"
            min={0}
            value={totalFlights}
            onChange={(e) => setTotalFlights(Number(e.target.value))}
            placeholder="0"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            disabled={submitting || !name.trim() || !ownerID}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? "Adding…" : "Add Aircraft"}
          </button>
        </div>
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
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                      aria-label="Aircraft name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Owner
                    </label>
                    <select
                      value={editOwnerID}
                      onChange={(e) => setEditOwnerID(e.target.value)}
                      className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                      aria-label="Owner"
                    >
                      <option value="">Owner —</option>
                      {owners.map((o) => (
                        <option key={o.ownerID} value={o.ownerID}>
                          {o.ownerName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Transponder Code
                    </label>
                    <input
                      type="text"
                      value={editCode}
                      onChange={(e) =>
                        setEditCode(e.target.value.toUpperCase())
                      }
                      className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                      placeholder="Hex code"
                      maxLength={6}
                      aria-label="Transponder code"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Transponder Type
                    </label>
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value)}
                      className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                      aria-label="Transponder type"
                    >
                      <option value="MODE_S">Mode‑S</option>
                      <option value="ADSB">ADS‑B</option>
                    </select>
                  </div>
                  <label className="inline-flex items-center gap-1 text-sm cursor-pointer whitespace-nowrap col-span-full">
                    <input
                      type="checkbox"
                      checked={editShowHours}
                      onChange={(e) => setEditShowHours(e.target.checked)}
                      className="rounded"
                    />
                    Edit aircraft hours
                  </label>
                  {editShowHours && (
                    <>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Aircraft Hours
                        </label>
                        <input
                          type="text"
                          value={editAircraftHours}
                          onChange={(e) => setEditAircraftHours(e.target.value)}
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          placeholder="HHH:MM"
                          aria-label="Aircraft hours"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Engine Hours
                        </label>
                        <input
                          type="text"
                          value={editEngineHours}
                          onChange={(e) => setEditEngineHours(e.target.value)}
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          placeholder="HHH:MM"
                          aria-label="Engine hours"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Propeller Hours
                        </label>
                        <input
                          type="text"
                          value={editPropellerHours}
                          onChange={(e) =>
                            setEditPropellerHours(e.target.value)
                          }
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          placeholder="HHH:MM"
                          aria-label="Propeller hours"
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Total Flights
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editTotalFlights}
                      onChange={(e) =>
                        setEditTotalFlights(Number(e.target.value))
                      }
                      className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                      aria-label="Total flights"
                    />
                  </div>
                  <div className="flex gap-2 items-end col-span-full">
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
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex-1">
                    <p className="font-medium">{p.planeName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {p.owner && (
                        <span className="inline-flex items-center gap-1 mr-3">
                          <span className="font-medium">
                            {p.owner.ownerName}
                          </span>
                        </span>
                      )}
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
                      <span className="ml-3 text-gray-400">
                        A/C {p.aircraftHours} · Eng {p.engineHours} · Prop{" "}
                        {p.propellerHours} · {p.totalFlights} flt
                      </span>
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
