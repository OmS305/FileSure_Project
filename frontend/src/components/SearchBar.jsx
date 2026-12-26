import TextInput from "./TextInput.jsx";

export default function SearchBar({ filters, update }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-3 px-4 pt-8 pb-2 sm:grid-cols-[2fr_1fr]">
      <TextInput label="Company name" placeholder="Current or previous name" maxLength={200}
        value={filters.name} onChange={(name) => update({ name })} />
      <TextInput label="Company number" placeholder="Eg. U63241UP2023PTC100000" maxLength={21}
        value={filters.company_number} onChange={(company_number) => update({ company_number })} />
    </div>
  );
}
