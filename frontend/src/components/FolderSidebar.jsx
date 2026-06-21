function FolderSidebar({
  folders,
  selectedFolder,
  onSelectFolder,
  onCreateFolder,
  onDeleteFolder,
  newFolderName,
  setNewFolderName,
}) {
  return (
    <aside className="rounded-[1.75rem] border border-ink/10 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-2xl text-ink">Folders</h3>
          <p className="text-sm text-ink/60">Keep uploads organized.</p>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <input
          value={newFolderName}
          onChange={(e) => setNewFolderName(e.target.value)}
          placeholder="New folder"
          className="w-full rounded-2xl border border-ink/15 bg-sand px-4 py-3 text-sm outline-none focus:border-lagoon"
        />
        <button
          type="button"
          onClick={onCreateFolder}
          className="rounded-2xl bg-ember px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink"
        >
          Add
        </button>
      </div>

      <div className="mt-5 space-y-2">
        <button
          type="button"
          onClick={() => onSelectFolder("")}
          className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
            selectedFolder === "" ? "bg-ink text-white" : "bg-mist text-ink hover:bg-ink/10"
          }`}
        >
          All files
        </button>
        <button
          type="button"
          onClick={() => onSelectFolder("none")}
          className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
            selectedFolder === "none" ? "bg-ink text-white" : "bg-mist text-ink hover:bg-ink/10"
          }`}
        >
          No folder
        </button>
        {folders.map((folder) => (
          <div key={folder._id} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectFolder(folder._id)}
              className={`flex-1 rounded-2xl px-4 py-3 text-left text-sm transition ${
                selectedFolder === folder._id ? "bg-lagoon text-white" : "bg-mist text-ink hover:bg-ink/10"
              }`}
            >
              {folder.name}
            </button>
            <button
              type="button"
              onClick={() => onDeleteFolder(folder._id)}
              className="rounded-2xl border border-ink/15 px-3 py-3 text-xs text-ink/60 hover:border-red-400 hover:text-red-500"
            >
              Del
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
}

export default FolderSidebar;

