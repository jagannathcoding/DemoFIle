function SearchBar({ value, onChange }) {
  return (
    <div className="rounded-[1.5rem] border border-ink/10 bg-white p-3 shadow-sm">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by filename or category"
        className="w-full rounded-2xl bg-mist px-4 py-3 text-sm text-ink outline-none placeholder:text-ink/45"
      />
    </div>
  );
}

export default SearchBar;

