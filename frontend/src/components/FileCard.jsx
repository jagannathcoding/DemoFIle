import { formatBytes, formatDate } from "../utils/format";

function FileCard({ file, onPreview, onRename, onDelete, onShare, onDownload }) {
  const shareActive = file.activeShare && (!file.activeShare.expiresAt || new Date(file.activeShare.expiresAt) > new Date());
  const available = file.isAvailable !== false;

  return (
    <div className="rounded-[1.6rem] border border-ink/10 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-glow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-ink/40">{file.category}</p>
          <h3 className="mt-2 font-display text-xl text-ink">{file.displayName}</h3>
          <p className="mt-1 text-sm text-ink/60">{file.originalName}</p>
        </div>
        <span className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-ink/70">{file.previewType}</span>
      </div>

      <div className="mt-4 grid gap-2 text-sm text-ink/65">
        <p>Size: {formatBytes(file.size)}</p>
        <p>Folder: {file.folder?.name || "Unassigned"}</p>
        <p>Uploaded: {formatDate(file.createdAt)}</p>
      </div>

      {!available ? (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600">
          File record exists, but the uploaded file is missing on disk.
        </div>
      ) : null}

      {shareActive ? (
        <div className="mt-4 rounded-2xl border border-lagoon/20 bg-lagoon/10 px-4 py-3 text-xs text-lagoon">
          Share link ready {file.activeShare.requiresPassword ? "with password protection" : "for public access"}
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onPreview(file)}
          disabled={!available}
          className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-sand hover:bg-lagoon"
        >
          Preview
        </button>
        <button
          type="button"
          onClick={() => onDownload(file)}
          disabled={!available}
          className="rounded-full border border-ink/15 px-4 py-2 text-xs font-semibold text-ink hover:border-lagoon hover:text-lagoon"
        >
          Download
        </button>
        <button
          type="button"
          onClick={() => onShare(file)}
          className="rounded-full border border-ink/15 px-4 py-2 text-xs font-semibold text-ink hover:border-ember hover:text-ember"
        >
          {shareActive ? "Copy Link" : "Create Link"}
        </button>
        <button
          type="button"
          onClick={() => onRename(file)}
          className="rounded-full border border-ink/15 px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
        >
          Rename
        </button>
        <button
          type="button"
          onClick={() => onDelete(file)}
          className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default FileCard;
