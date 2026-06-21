import { useEffect, useState } from "react";
import api from "../lib/api";

function PreviewModal({ file, onClose }) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [textContent, setTextContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return undefined;

    let url = "";
    setPreviewUrl("");
    setTextContent("");
    setLoading(true);
    setError("");

    const fetchPreview = async () => {
      try {
        const response = await api.get(`/files/${file._id}/preview`, {
          responseType: file.previewType === "text" ? "text" : "blob",
        });

        if (file.previewType === "text") {
          setTextContent(response.data);
        } else if (file.previewType !== "unsupported") {
          url = URL.createObjectURL(response.data);
          setPreviewUrl(url);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load preview");
      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);

  if (!file) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
      <div className="glass max-h-[90vh] w-full max-w-4xl overflow-auto rounded-[2rem] border border-white/20 p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-2xl text-ink">{file.displayName}</h3>
            <p className="text-sm text-ink/60">{file.mimeType}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink">
            Close
          </button>
        </div>

        {loading ? <p className="text-sm text-ink/70">Loading preview...</p> : null}
        {error ? <p className="text-sm text-red-500">{error}</p> : null}

        {!loading && !error && file.previewType === "image" ? (
          <img src={previewUrl} alt={file.displayName} className="max-h-[70vh] w-full rounded-2xl object-contain" />
        ) : null}

        {!loading && !error && file.previewType === "video" ? (
          <video src={previewUrl} controls className="max-h-[70vh] w-full rounded-2xl bg-black" />
        ) : null}

        {!loading && !error && file.previewType === "pdf" ? (
          <iframe src={previewUrl} title={file.displayName} className="h-[70vh] w-full rounded-2xl bg-white" />
        ) : null}

        {!loading && !error && file.previewType === "text" ? (
          <pre className="max-h-[70vh] overflow-auto rounded-2xl bg-ink p-4 text-sm text-sand">{textContent}</pre>
        ) : null}

        {!loading && !error && file.previewType === "unsupported" ? (
          <p className="rounded-2xl bg-white p-6 text-sm text-ink/70">
            This file type does not support inline preview yet, but it can still be downloaded.
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default PreviewModal;

