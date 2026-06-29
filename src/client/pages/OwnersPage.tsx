import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faX } from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { api, ApiError } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.js";
import type { Owner } from "../../shared/types.js";

export default function OwnersPage() {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [billing, setBilling] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [account, setAccount] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sameAddress, setSameAddress] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editBilling, setEditBilling] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editMobile, setEditMobile] = useState("");
  const [editAccount, setEditAccount] = useState("");
  const { show } = useToast();

  async function load() {
    try {
      setLoading(true);
      setOwners(await api.owners.list());
    } catch {
      show("Failed to load owners", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (sameAddress) setBilling(address);
  }, [address, sameAddress]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await api.owners.create({
        ownerName: name.trim(),
        address: address.trim(),
        billingAddress: billing.trim(),
        telephoneNumber: phone,
        emailAddress: email.trim(),
        mobileNumber: mobile,
        accountNumber: account,
      });
      show("Owner added");
      setName("");
      setAddress("");
      setBilling("");
      setPhone("");
      setEmail("");
      setMobile("");
      setAccount("");
      setSameAddress(false);
      await load();
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Failed to add owner",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(owner: Owner) {
    setEditing(owner.ownerID);
    setEditName(owner.ownerName);
    setEditAddress(owner.address);
    setEditBilling(owner.billingAddress);
    setEditPhone(String(owner.telephoneNumber));
    setEditEmail(owner.emailAddress);
    setEditMobile(String(owner.mobileNumber));
    setEditAccount(String(owner.accountNumber));
  }

  async function handleUpdate(id: string) {
    try {
      await api.owners.update(id, {
        ownerName: editName.trim(),
        address: editAddress.trim(),
        billingAddress: editBilling.trim(),
        telephoneNumber: editPhone,
        emailAddress: editEmail.trim(),
        mobileNumber: editMobile,
        accountNumber: editAccount,
      });
      show("Owner updated");
      setEditing(null);
      await load();
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Failed to update owner",
        "error",
      );
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.owners.delete(id);
      show("Owner deleted");
      await load();
    } catch {
      show("Failed to delete owner", "error");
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
          <label htmlFor="owner-name" className="block text-sm font-medium mb-1">
            Owner Name
          </label>
          <input
            id="owner-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. John Smith"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div>
          <label htmlFor="owner-email" className="block text-sm font-medium mb-1">
            Email Address
          </label>
          <input
            id="owner-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. john@example.com"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div>
          <label htmlFor="owner-phone" className="block text-sm font-medium mb-1">
            Telephone Number
          </label>
          <input
            id="owner-phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 02123456789"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            pattern="[0-9]{11}"
            maxLength={11}
            required
          />
        </div>
        <div>
          <label htmlFor="owner-mobile" className="block text-sm font-medium mb-1">
            Mobile Number
          </label>
          <input
            id="owner-mobile"
            type="text"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="e.g. 02123456789"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            pattern="[0-9]{11}"
            maxLength={11}
            required
          />
        </div>
        <div>
          <label htmlFor="owner-account" className="block text-sm font-medium mb-1">
            Account Number
          </label>
          <input
            id="owner-account"
            type="text"
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            placeholder="e.g. 12345678"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            pattern="[0-9]{8}"
            maxLength={8}
            required
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="owner-address" className="block text-sm font-medium mb-1">
            Address
          </label>
          <input
            id="owner-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. 10 Downing Street, London"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-3 -mt-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={sameAddress}
              onChange={(e) => setSameAddress(e.target.checked)}
              className="rounded dark:bg-gray-700 dark:border-gray-600"
            />
            Billing address same as above
          </label>
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="owner-billing" className="block text-sm font-medium mb-1">
            Billing Address
          </label>
          <input
            id="owner-billing"
            type="text"
            value={billing}
            onChange={(e) => setBilling(e.target.value)}
            placeholder="e.g. 1 Horse Guards Road, London"
            className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            required
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? "Adding…" : "Add Owner"}
          </button>
        </div>
      </form>

      {owners.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg">No owners registered yet.</p>
          <p className="text-sm mt-1">Add an owner above to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {owners.map((o) => (
            <div
              key={o.ownerID}
              className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              {editing === o.ownerID ? (
                <>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-32 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                    aria-label="Owner name"
                  />
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-32 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                    aria-label="Address"
                  />
                  <input
                    type="text"
                    value={editBilling}
                    onChange={(e) => setEditBilling(e.target.value)}
                    className="w-32 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                    aria-label="Billing address"
                  />
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-24 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                    aria-label="Telephone"
                    pattern="[0-9]{11}"
                    maxLength={11}
                  />
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-32 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                    aria-label="Email"
                  />
                  <input
                    type="text"
                    value={editMobile}
                    onChange={(e) => setEditMobile(e.target.value)}
                    className="w-24 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                    aria-label="Mobile"
                    pattern="[0-9]{11}"
                    maxLength={11}
                  />
                  <input
                    type="text"
                    value={editAccount}
                    onChange={(e) => setEditAccount(e.target.value)}
                    className="w-24 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                    aria-label="Account number"
                    pattern="[0-9]{8}"
                    maxLength={8}
                  />
                  <button
                    onClick={() => handleUpdate(o.ownerID)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditing(null)}
                    className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{o.ownerName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {o.address}
                      {o.address && " · "}
                      {o.emailAddress}
                      {o.telephoneNumber && ` · Tel: ${o.telephoneNumber}`}
                      {o.mobileNumber && ` · Mob: ${o.mobileNumber}`}
                      {o.accountNumber && ` · Acct: ${o.accountNumber}`}
                    </p>
                  </div>
                  <button
                    onClick={() => startEdit(o)}
                    aria-label={`Edit ${o.ownerName}`}
                    className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                  >
                    <FontAwesomeIcon icon={faPencil} fixedWidth />
                  </button>
                  <button
                    onClick={() => handleDelete(o.ownerID)}
                    aria-label={`Delete ${o.ownerName}`}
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
