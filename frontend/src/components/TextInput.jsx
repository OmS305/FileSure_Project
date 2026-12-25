export default function TextInput({ label, value, onChange, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block pl-4 text-sm font-medium">{label}</span>
      <input className="search-field" value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </label>
  );
}
