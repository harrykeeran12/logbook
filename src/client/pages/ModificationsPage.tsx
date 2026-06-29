import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faX } from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { api, ApiError } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { Plane, ModificationDoc } from "../../shared/types.js";

export default function ModificationsPage() {
  const [planes, setPlanes] = useState<Plane[]>([]);
  const [selectedPlaneId, setSelectedPlaneId] = useState("");
  const [modifications, setModifications] = useState<ModificationDoc[]>([]);

  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState<"Complied" | "NotComplied">("NotComplied");
  const [type, setType] = useState<
    "AirworthinessDirective" | "ServiceBulletin" | "Modification"
  >("Modification");
  const [notes, setNotes] = useState("");
  const [partID, setPartID] = useState("");
  const [serialNo, setSerialNo] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editStatus, setEditStatus] = useState<"Complied" | "NotComplied">("NotComplied");
  const [editType, setEditType] = useState<
    "AirworthinessDirective" | "ServiceBulletin" | "Modification"
  >("Modification");
  const [editNotes, setEditNotes] = useState("");
  const [editPartID, setEditPartID] = useState("");
  const [editSerialNo, setEditSerialNo] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { show } = useToast();

  async function loadPlanes() {
    try {
      const planesData = await api.planes.list();
      setPlanes(planesData);
    } catch {
      show("Failed to load aircraft", "error");
    }
  }

  async function loadModifications() {
    if (!selectedPlaneId) {
      setModifications([]);
      return;
    }
    try {
      const data = await api.modifications.list(selectedPlaneId);
      setModifications(data);
    } catch {
      show("Failed to load modifications", "error");
    }
  }

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadPlanes();
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    loadModifications();
  }, [selectedPlaneId]);

  function resetForm() {
    setSubject("");
    setDate("");
    setStatus("NotComplied");
    setType("Modification");
    setNotes("");
    setPartID("");
    setSerialNo("");
  }

  async function handleSubmit(e: React.ChangeEvent) {
    e.preventDefault();
    if (!subject.trim() || !date || !partID.trim() || !serialNo.trim()) return;
    setSubmitting(true);
    try {
      await api.modifications.create({
        subject: subject.trim(),
        dateOfModification: new Date(date).toISOString(),
        status,
        type,
        modificationNotes: notes.trim() || null,
        partID: partID.trim(),
        serialNo: serialNo.trim(),
        planePlaneID: selectedPlaneId,
      });
      show("Modification added");
      resetForm();
      await loadModifications();
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Failed to add modification",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.modifications.delete(id);
      show("Modification deleted");
      await loadModifications();
    } catch {
      show("Failed to delete modification", "error");
    }
  }

  function startEdit(mod: ModificationDoc) {
    setEditingId(mod.equipmentID);
    setEditSubject(mod.subject);
    setEditDate(
      mod.dateOfModification
        ? mod.dateOfModification.slice(0, 10)
        : "",
    );
    setEditStatus(mod.status);
    setEditType(mod.type);
    setEditNotes(mod.modificationNotes || "");
    setEditPartID(mod.partID);
    setEditSerialNo(mod.serialNo);
  }

  async function handleUpdate(id: string) {
    try {
      const updateData: Record<string, unknown> = {};
      if (editSubject.trim()) updateData.subject = editSubject.trim();
      if (editDate)
        updateData.dateOfModification = new Date(editDate).toISOString();
      updateData.status = editStatus;
      updateData.type = editType;
      updateData.modificationNotes = editNotes.trim() || null;
      if (editPartID.trim()) updateData.partID = editPartID.trim();
      if (editSerialNo.trim()) updateData.serialNo = editSerialNo.trim();

      await api.modifications.update(id, updateData as any);
      show("Modification updated");
      setEditingId(null);
      await loadModifications();
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Failed to update modification",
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

  const selectedPlane = planes.find((p) => p.planeID === selectedPlaneId);

  return (
    <div>
      <div className="mb-4">
        <label
          htmlFor="aircraft-select"
          className="block text-sm font-medium mb-1"
        >
          Aircraft
        </label>
        <select
          id="aircraft-select"
          value={selectedPlaneId}
          onChange={(e) => setSelectedPlaneId(e.target.value)}
          className="w-full max-w-md px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
        >
          <option value="">Select an aircraft</option>
          {planes.map((p) => (
            <option key={p.planeID} value={p.planeID}>
              {p.planeName}
            </option>
          ))}
        </select>
      </div>

      {selectedPlaneId && (
        <>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
          >
            <div>
              <label
                htmlFor="mod-subject"
                className="block text-sm font-medium mb-1"
              >
                Subject
              </label>
              <input
                id="mod-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Wing spar inspection"
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                required
              />
            </div>
            <div>
              <label
                htmlFor="mod-date"
                className="block text-sm font-medium mb-1"
              >
                Date
              </label>
              <input
                id="mod-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                required
              />
            </div>
            <div>
              <label
                htmlFor="mod-status"
                className="block text-sm font-medium mb-1"
              >
                Status
              </label>
              <select
                id="mod-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "Complied" | "NotComplied")
                }
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
              >
                <option value="NotComplied">Not Complied</option>
                <option value="Complied">Complied</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="mod-type"
                className="block text-sm font-medium mb-1"
              >
                Type
              </label>
              <select
                id="mod-type"
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
              >
                <option value="Modification">Modification</option>
                <option value="AirworthinessDirective">
                  Airworthiness Directive
                </option>
                <option value="ServiceBulletin">Service Bulletin</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="mod-notes"
                className="block text-sm font-medium mb-1"
              >
                Notes
              </label>
              <textarea
                id="mod-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Modification details…"
                rows={2}
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 resize-y"
              />
            </div>
            <div>
              <label
                htmlFor="mod-part"
                className="block text-sm font-medium mb-1"
              >
                Part ID
              </label>
              <input
                id="mod-part"
                type="text"
                value={partID}
                onChange={(e) => setPartID(e.target.value)}
                placeholder="e.g. P/N 12345"
                maxLength={12}
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                required
              />
            </div>
            <div>
              <label
                htmlFor="mod-serial"
                className="block text-sm font-medium mb-1"
              >
                Serial No
              </label>
              <input
                id="mod-serial"
                type="text"
                value={serialNo}
                onChange={(e) => setSerialNo(e.target.value)}
                placeholder="e.g. SN-001"
                maxLength={9}
                className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                required
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                disabled={
                  submitting ||
                  !subject.trim() ||
                  !date ||
                  !partID.trim() ||
                  !serialNo.trim()
                }
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {submitting ? "Adding…" : "Add Modification"}
              </button>
            </div>
          </form>

          {modifications.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <p className="text-lg">
                No modifications recorded for {selectedPlane?.planeName}.
              </p>
              <p className="text-sm mt-1">
                Add one above to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">
                Modifications — {selectedPlane?.planeName}
              </h2>
              {modifications.map((m) => (
                <div
                  key={m.equipmentID}
                  className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                >
                  {editingId === m.equipmentID ? (
                    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Subject
                        </label>
                        <input
                          type="text"
                          value={editSubject}
                          onChange={(e) => setEditSubject(e.target.value)}
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          aria-label="Subject"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Date
                        </label>
                        <input
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          aria-label="Date"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Status
                        </label>
                        <select
                          value={editStatus}
                          onChange={(e) =>
                            setEditStatus(
                              e.target.value as "Complied" | "NotComplied",
                            )
                          }
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          aria-label="Status"
                        >
                          <option value="NotComplied">Not Complied</option>
                          <option value="Complied">Complied</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Type
                        </label>
                        <select
                          value={editType}
                          onChange={(e) => setEditType(e.target.value as any)}
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          aria-label="Type"
                        >
                          <option value="Modification">Modification</option>
                          <option value="AirworthinessDirective">
                            Airworthiness Directive
                          </option>
                          <option value="ServiceBulletin">
                            Service Bulletin
                          </option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium mb-1">
                          Notes
                        </label>
                        <textarea
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 resize-y"
                          aria-label="Notes"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Part ID
                        </label>
                        <input
                          type="text"
                          value={editPartID}
                          onChange={(e) => setEditPartID(e.target.value)}
                          maxLength={12}
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          aria-label="Part ID"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Serial No
                        </label>
                        <input
                          type="text"
                          value={editSerialNo}
                          onChange={(e) => setEditSerialNo(e.target.value)}
                          maxLength={9}
                          className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                          aria-label="Serial no"
                        />
                      </div>
                      <div className="flex gap-2 items-end col-span-full">
                        <button
                          onClick={() => handleUpdate(m.equipmentID)}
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
                        <p className="font-medium">{m.subject}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          <span className="mr-3">
                            {new Date(
                              m.dateOfModification,
                            ).toLocaleDateString()}
                          </span>
                          <span
                            className={`mr-3 font-medium ${
                              m.status === "Complied"
                                ? "text-green-600 dark:text-green-400"
                                : "text-amber-600 dark:text-amber-400"
                            }`}
                          >
                            {m.status === "Complied"
                              ? "Complied"
                              : "Not Complied"}
                          </span>
                          <span className="mr-3">{formatType(m.type)}</span>
                          <span className="mr-3">
                            Part: {m.partID} · SN: {m.serialNo}
                          </span>
                          {m.modificationNotes && (
                            <span className="italic text-gray-400">
                              — {m.modificationNotes}
                            </span>
                          )}
                        </p>
                      </div>
                      <button
                        onClick={() => startEdit(m)}
                        aria-label={`Edit ${m.subject}`}
                        className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                      >
                        <FontAwesomeIcon icon={faPencil} fixedWidth />
                      </button>
                      <button
                        onClick={() => handleDelete(m.equipmentID)}
                        aria-label={`Delete ${m.subject}`}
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
        </>
      )}

      {!selectedPlaneId && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg">Select an aircraft to manage modifications.</p>
        </div>
      )}
    </div>
  );
}

function formatType(type: string): string {
  switch (type) {
    case "AirworthinessDirective":
      return "AD";
    case "ServiceBulletin":
      return "SB";
    default:
      return "MOD";
  }
}
