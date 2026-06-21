import { useEffect, useState } from "react";
import api from "../lib/api";

function RenameModal({ file, folders, onClose, onSaved }) {
  const [displayName, setDisplayName] = useState("");
  const [category, setCategory] = useState("");
  const [folderId, setFolderId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return;
    setDisplayName(file.displayName);
    setCategory(file.category);
    setFolderId(file.folder?._id || "");
  }, [file]);

  if (!file) return null;

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await api.patch(`/files/${file._id}`, { displayName, category, folderId });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update file");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
      <div className="w-full max-w-xl rounded-[2rem] bg-sand p-6 shadow-glow">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-3xl text-ink">Update file details</h3>
            <p className="mt-2 text-sm text-ink/65">Rename the file and move it into a folder if needed.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink">
            Close
          </button>
        </div>

        <div className="mt-6 grid gap-4">
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-lagoon"
            placeholder="Display name"
          />
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-lagoon"
            placeholder="Category"
          />
          <select
            value={folderId}
            onChange={(e) => setFolderId(e.target.value)}
            className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-lagoon"
          >
            <option value="">No folder</option>
            {folders.map((folder) => (
              <option key={folder._id} value={folder._id}>
                {folder.name}
              </option>
            ))}
          </select>
        </div>

        {error ? <p className="mt-4 text-sm text-red-500">{error}</p> : null}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-sand hover:bg-lagoon disabled:opacity-70"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default RenameModal;

