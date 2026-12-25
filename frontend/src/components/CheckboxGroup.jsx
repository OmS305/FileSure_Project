export default function CheckboxGroup({ label, options, selected, onChange }) {
  const toggle = (o) =>
    onChange(selected.includes(o) ? selected.filter((x) => x !== o) : [...selected, o]);

  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      {options.map((o) => (
        <label key={o} className="flex items-center gap-2 py-0.5">
          <input type="checkbox" checked={selected.includes(o)} onChange={() => toggle(o)} />
          {o}
        </label>
      ))}
    </fieldset>
  );
}
