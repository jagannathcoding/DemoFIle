import { useRef, useState } from "react";

function UploadDropzone({ folders, onUpload, uploading }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [category, setCategory] = useState("General");
  const [folderId, setFolderId] = useState("");

  const submitFiles = (fileList) => {
    if (!fileList?.length || uploading) return;
    onUpload({ files: Array.from(fileList), category, folderId });
  };

  return (
    <div className="rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-sm">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          submitFiles(e.dataTransfer.files);
        }}
        className={`rounded-[1.5rem] border-2 border-dashed px-6 py-10 text-center transition ${
          dragging ? "border-ember bg-ember/10" : "border-ink/15 bg-mist"
        }`}
      >
        <p className="font-display text-2xl text-ink">Drop files here</p>
        <p className="mt-2 text-sm text-ink/65">Multiple uploads supported. Images, docs, PDFs, videos, and more.</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-sand transition hover:bg-lagoon"
        >
          Choose Files
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => submitFiles(e.target.files)}
        />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          <span className="mb-2 block font-medium text-ink">Category</span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-2xl border border-ink/15 bg-sand px-4 py-3 outline-none focus:border-lagoon"
            placeholder="General"
          />
        </label>
        <label className="text-sm">
          <span className="mb-2 block font-medium text-ink">Folder</span>
          <select
            value={folderId}
            onChange={(e) => setFolderId(e.target.value)}
            className="w-full rounded-2xl border border-ink/15 bg-sand px-4 py-3 outline-none focus:border-lagoon"
          >
            <option value="">No folder</option>
            {folders.map((folder) => (
              <option key={folder._id} value={folder._id}>
                {folder.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

export default UploadDropzone;

