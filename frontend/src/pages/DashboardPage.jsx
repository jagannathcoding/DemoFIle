import { useEffect, useRef, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import UploadDropzone from "../components/UploadDropzone";
import FolderSidebar from "../components/FolderSidebar";
import SearchBar from "../components/SearchBar";
import FileCard from "../components/FileCard";
import PreviewModal from "../components/PreviewModal";
import ShareModal from "../components/ShareModal";
import RenameModal from "../components/RenameModal";

function DashboardPage() {
  const { user, logout } = useAuth();
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedFolder, setSelectedFolder] = useState("");
  const [newFolderName, setNewFolderName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [renameFile, setRenameFile] = useState(null);
  const filesRequestRef = useRef({ id: 0, controller: null });
  const foldersRequestRef = useRef({ id: 0, controller: null });

  const fetchFolders = async () => {
    foldersRequestRef.current.controller?.abort();
    const controller = new AbortController();
    const requestId = foldersRequestRef.current.id + 1;
    foldersRequestRef.current = { id: requestId, controller };

    try {
      const res = await api.get("/folders", {
        params: { t: Date.now() },
        signal: controller.signal,
      });
      if (foldersRequestRef.current.id === requestId) {
        setFolders(Array.isArray(res.data) ? res.data : []);
      }
    } catch (err) {
      if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
        return;
      }
      setMessage(err.response?.data?.message || "Unable to load folders");
    }
  };

  const fetchFiles = async () => {
    filesRequestRef.current.controller?.abort();
    const controller = new AbortController();
    const requestId = filesRequestRef.current.id + 1;
    filesRequestRef.current = { id: requestId, controller };
    setLoading(true);

    try {
      const res = await api.get("/files", {
        params: {
          search,
          folder: selectedFolder,
          t: Date.now(),
        },
        signal: controller.signal,
      });
      if (filesRequestRef.current.id === requestId) {
        setFiles(Array.isArray(res.data) ? res.data : []);
        setMessage("");
      }
    } catch (err) {
      if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
        return;
      }
      setMessage(err.response?.data?.message || "Unable to load files");
    } finally {
      if (filesRequestRef.current.id === requestId) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchFolders();
    return () => {
      foldersRequestRef.current.controller?.abort();
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFiles();
    }, 250);

    return () => {
      clearTimeout(timer);
      filesRequestRef.current.controller?.abort();
    };
  }, [search, selectedFolder]);

  const handleUpload = async ({ files: selectedFiles, category, folderId }) => {
    const formData = new FormData();
    selectedFiles.forEach((file) => formData.append("files", file));
    formData.append("category", category);
    formData.append("folderId", folderId);

    setUploading(true);
    setMessage("");
    try {
      await api.post("/files/upload", formData);
      setMessage("Files uploaded successfully.");
      fetchFiles();
    } catch (err) {
      setMessage(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    try {
      await api.post("/folders", { name: newFolderName });
      setNewFolderName("");
      setMessage("Folder created.");
      fetchFolders();
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to create folder");
    }
  };

  const handleDeleteFolder = async (id) => {
    try {
      await api.delete(`/folders/${id}`);
      if (selectedFolder === id) setSelectedFolder("");
      setMessage("Folder deleted.");
      fetchFolders();
      fetchFiles();
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to delete folder");
    }
  };

  const handleDeleteFile = async (file) => {
    try {
      await api.delete(`/files/${file._id}`);
      setMessage("File deleted.");
      fetchFiles();
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to delete file");
    }
  };

  const handleDownload = async (file) => {
    try {
      const response = await api.get(`/files/${file._id}/download`, {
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
      const fallbackMessage = "Download failed";
      const errorBlob = err.response?.data;

      if (errorBlob instanceof Blob) {
        try {
          const rawText = await errorBlob.text();
          const parsed = JSON.parse(rawText);
          setMessage(parsed.message || fallbackMessage);
          return;
        } catch (_parseError) {
          setMessage(fallbackMessage);
          return;
        }
      }

      setMessage(err.response?.data?.message || err.message || fallbackMessage);
    }
  };

  const handleCopyShare = async (file) => {
    const shareStillValid =
      file.activeShare?.token &&
      (!file.activeShare.expiresAt || new Date(file.activeShare.expiresAt) > new Date());

    if (shareStillValid) {
      await navigator.clipboard.writeText(`${window.location.origin}/share/${file.activeShare.token}`);
      setMessage("Share link copied.");
      return;
    }

    setShareFile(file);
  };

  return (
    <div className="min-h-screen px-4 py-6 md:px-6">
      <div className="mx-auto max-w-7xl">
        <header className="glass mb-6 rounded-[2rem] border border-white/40 p-6 shadow-glow">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="text-xs uppercase tracking-[0.35em] text-ink/45">SkyVault</span>
              <h1 className="mt-2 font-display text-4xl text-ink">Your cloud file cockpit</h1>
              <p className="mt-2 max-w-2xl text-sm text-ink/70">
                Upload in batches, preview instantly, group files by folder, and generate protected share links.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-white px-4 py-2 text-sm text-ink shadow-sm">Signed in as {user?.name}</div>
              <button
                type="button"
                onClick={logout}
                className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-sand hover:bg-red-500"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
          <FolderSidebar
            folders={folders}
            selectedFolder={selectedFolder}
            onSelectFolder={setSelectedFolder}
            onCreateFolder={handleCreateFolder}
            onDeleteFolder={handleDeleteFolder}
            newFolderName={newFolderName}
            setNewFolderName={setNewFolderName}
          />

          <div className="space-y-6">
            <UploadDropzone folders={folders} onUpload={handleUpload} uploading={uploading} />
            <SearchBar value={search} onChange={setSearch} />

            {message ? <div className="rounded-2xl bg-white px-4 py-3 text-sm text-lagoon shadow-sm">{message}</div> : null}

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-3xl text-ink">Files</h2>
                <p className="text-sm text-ink/60">{files.length} item(s)</p>
              </div>

              {loading ? <p className="text-sm text-ink/60">Loading files...</p> : null}

              {!loading && files.length === 0 ? (
                <div className="rounded-[1.6rem] border border-ink/10 bg-white p-8 text-sm text-ink/65 shadow-sm">
                  No files yet. Upload something and this dashboard will spring to life.
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {files.map((file) => (
                  <FileCard
                    key={file._id}
                    file={file}
                    onPreview={setPreviewFile}
                    onRename={setRenameFile}
                    onDelete={handleDeleteFile}
                    onShare={handleCopyShare}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      <PreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      <ShareModal
        file={shareFile}
        onClose={() => setShareFile(null)}
        onCreated={() => {
          fetchFiles();
        }}
      />
      <RenameModal
        file={renameFile}
        folders={folders}
        onClose={() => setRenameFile(null)}
        onSaved={() => {
          setRenameFile(null);
          fetchFiles();
        }}
      />
    </div>
  );
}

export default DashboardPage;
