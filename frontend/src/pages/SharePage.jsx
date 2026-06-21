import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import api, { SERVER_BASE_URL } from "../lib/api";
import { formatBytes, formatDate } from "../utils/format";

function SharePage() {
  const { token } = useParams();
  const [payload, setPayload] = useState(null);
  const [password, setPassword] = useState("");
  const [access, setAccess] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [textPreview, setTextPreview] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    api
      .get(`/shares/${token}`)
      .then((res) => setPayload(res.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to open share"))
      .finally(() => setLoading(false));
  }, [token]);

  const unlock = async () => {
    try {
      const res = await api.post(`/shares/${token}/access`, { password });
      setAccess(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Access denied");
    }
  };

  useEffect(() => {
    if (!access || !payload?.file) return;

    let objectUrl = "";
    const loadPreview = async () => {
      setPreviewLoading(true);
      setError("");
      setTextPreview("");

      try {
        const previewEndpoint = `${import.meta.env.VITE_SERVER_URL}${access.previewUrl}`;
        const previewUrl = `${SERVER_BASE_URL}${access.previewUrl}`;

        if (payload.file.previewType === "text") {
          const response = await axios.get(previewUrl, { responseType: "text" });
          setTextPreview(response.data);
        } else if (payload.file.previewType !== "unsupported") {
          const response = await axios.get(previewUrl, { responseType: "blob" });
          objectUrl = URL.createObjectURL(response.data);
          setPreviewUrl(objectUrl);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load shared preview");
      } finally {
        setPreviewLoading(false);
      }
    };

    loadPreview();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      setPreviewUrl("");
      setTextPreview("");
    };
  }, [access, payload]);

  const handleSharedDownload = async () => {
    if (!access) return;

    try {
      const response = await axios.get(`${SERVER_BASE_URL}${access.downloadUrl}`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.displayName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      const errorBlob = err.response?.data;
      if (errorBlob instanceof Blob) {
        try {
          const rawText = await errorBlob.text();
          const parsed = JSON.parse(rawText);
          setError(parsed.message || "Unable to download shared file");
          return;
        } catch (_parseError) {
          setError("Unable to download shared file");
          return;
        }
      }

      setError(err.response?.data?.message || "Unable to download shared file");
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-ink">Loading shared file...</div>;
  }

  if (error && !payload) {
    return <div className="flex min-h-screen items-center justify-center px-4 text-center text-red-500">{error}</div>;
  }

  const { file, share } = payload;

  return (
    <div className="grid-lines min-h-screen px-4 py-8">
      <div className="mx-auto max-w-4xl rounded-[2rem] border border-ink/10 bg-white p-6 shadow-glow md:p-10">
        <span className="text-xs uppercase tracking-[0.35em] text-ink/45">Shared via SkyVault</span>
        <h1 className="mt-3 font-display text-4xl text-ink">{file.displayName}</h1>
        <p className="mt-3 text-sm text-ink/70">
          Category: {file.category} | Size: {formatBytes(file.size)} | Uploaded: {formatDate(file.createdAt)}
        </p>

        <div className="mt-6 rounded-[1.6rem] bg-mist p-5">
          <p className="text-sm text-ink/70">This link {share.requiresPassword ? "requires a password." : "is open for direct access."}</p>
          {share.expiresAt ? <p className="mt-1 text-sm text-ink/70">Expires on {formatDate(share.expiresAt)}</p> : null}
        </div>

        {!access ? (
          <div className="mt-6 space-y-4">
            {share.requiresPassword ? (
              <input
                type="password"
                placeholder="Enter share password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-ink/15 bg-sand px-4 py-3 outline-none focus:border-lagoon"
              />
            ) : null}
            <button
              type="button"
              onClick={unlock}
              className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-sand hover:bg-lagoon"
            >
              {share.requiresPassword ? "Unlock file" : "Open file"}
            </button>
          </div>
        ) : null}

        {error ? <p className="mt-4 text-sm text-red-500">{error}</p> : null}

        {access ? (
          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap gap-3">
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleSharedDownload();
                }}
                className="rounded-full bg-ember px-5 py-3 text-sm font-semibold text-white hover:bg-ink"
              >
                Download file
              </a>
            </div>

            {previewLoading ? <p className="text-sm text-ink/70">Loading preview...</p> : null}

            {file.previewType === "image" && previewUrl ? (
              <img src={previewUrl} alt={file.displayName} className="max-h-[70vh] w-full rounded-[1.6rem] object-contain" />
            ) : null}

            {file.previewType === "video" && previewUrl ? (
              <video controls src={previewUrl} className="max-h-[70vh] w-full rounded-[1.6rem] bg-black" />
            ) : null}

            {file.previewType === "pdf" && previewUrl ? (
              <iframe title={file.displayName} src={previewUrl} className="h-[75vh] w-full rounded-[1.6rem]" />
            ) : null}

            {file.previewType === "text" && textPreview ? (
              <pre className="max-h-[70vh] overflow-auto rounded-[1.6rem] bg-ink p-5 text-sm text-sand">{textPreview}</pre>
            ) : null}

            {file.previewType === "unsupported" ? (
              <div className="rounded-[1.6rem] border border-ink/10 bg-mist p-6 text-sm text-ink/70">
                Inline preview is not available for this file type. Use the download button above.
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default SharePage;
