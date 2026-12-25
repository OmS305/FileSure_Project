import { useEffect, useState } from "react";
import { STATES } from "../utils.js";

export default function StateSelect({ value, onChange }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);

  const handle = (next) => {
    setText(next);
    const match = STATES.find((s) => s.toLowerCase() === next.toLowerCase()) || "";
    if (match !== value) onChange(match);
  };

  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">State or UT</span>
      <input className="field" list="states" placeholder="Start typing" value={text}
        onChange={(e) => handle(e.target.value)} />
      <datalist id="states">{STATES.map((s) => <option key={s} value={s} />)}</datalist>
    </label>
  );
}
