import { useEffect, useState } from "react";
import api from "../lib/api";

function ShareModal({ file, onClose, onCreated }) {
  const [expiresAt, setExpiresAt] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [link, setLink] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (file?.activeShare) {
      setLink(`${window.location.origin}/share/${file.activeShare.token}`);
    } else {
      setLink("");
    }
    setMessage("");
    setExpiresAt("");
    setPassword("");
  }, [file]);

  if (!file) return null;

  const handleCreate = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await api.post(`/files/${file._id}/share`, {
        expiresAt: expiresAt || null,
        password,
      });
      const url = `${window.location.origin}/share/${res.data.token}`;
      setLink(url);
      setMessage("Share link created.");
      onCreated();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to create share");
    } finally {
      setSaving(false);
    }
  };

  const copyLink = async () => {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setMessage("Link copied to clipboard.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
      <div className="w-full max-w-xl rounded-[2rem] bg-sand p-6 shadow-glow">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-3xl text-ink">Share {file.displayName}</h3>
            <p className="mt-2 text-sm text-ink/65">Create public links with optional expiry and password protection.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink">
            Close
          </button>
        </div>

        <div className="mt-6 grid gap-4">
          <label className="text-sm">
            <span className="mb-2 block font-medium text-ink">Expiry date</span>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-lagoon"
            />
          </label>
          <label className="text-sm">
            <span className="mb-2 block font-medium text-ink">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-lagoon"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCreate}
            disabled={saving}
            className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-sand hover:bg-lagoon disabled:opacity-70"
          >
            {saving ? "Creating..." : "Generate link"}
          </button>
          <button
            type="button"
            onClick={copyLink}
            disabled={!link}
            className="rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold text-ink hover:border-ember hover:text-ember disabled:opacity-50"
          >
            Copy link
          </button>
        </div>

        {link ? (
          <div className="mt-5 rounded-2xl bg-white p-4 text-sm text-ink">
            <p className="mb-2 font-semibold">Share URL</p>
            <p className="break-all text-ink/70">{link}</p>
          </div>
        ) : null}

        {message ? <p className="mt-4 text-sm text-lagoon">{message}</p> : null}
      </div>
    </div>
  );
}

export default ShareModal;
