import { useState } from "react";
import { CAPITAL_STEPS, formatCapital } from "../utils.js";

// The thumbs move across preset steps, so small amounts are as easy to pick as large ones.
const LAST = CAPITAL_STEPS.length - 1;

// Thumb centers travel from 0.75rem to (100% - 0.75rem)
const offset = (i) => `calc(0.75rem + (100% - 1.5rem) * ${i / LAST})`;

export default function CapitalSlider({ min, max, onChange }) {
  const [drag, setDrag] = useState(null); // { which: "min" | "max", pos }
  const low = CAPITAL_STEPS.indexOf(min);
  const high = CAPITAL_STEPS.indexOf(max);

  // Visual positions can be fractional while dragging
  const lowPos = drag?.which === "min" ? drag.pos : low;
  const highPos = drag?.which === "max" ? drag.pos : high;
  const glide = drag ? "" : "transition-all duration-200 ease-out motion-reduce:transition-none";

  const selectCheckpoint = (i) => {
    const distLow = Math.abs(i - low);
    const distHigh = Math.abs(i - high);

    // Move the closer endpoint; if equidistant, pull max down or min up
    if (distLow < distHigh || (distLow === distHigh && i < low)) {
      onChange(CAPITAL_STEPS[Math.min(i, high)], max);
    } else {
      onChange(min, CAPITAL_STEPS[Math.max(i, low)]);
    }
  };

  const move = (which, value) => {
    const pos = which === "min" ? Math.min(value, high) : Math.max(value, low);
    if (drag) setDrag({ which, pos });

    const i = Math.round(pos);
    if (i === (which === "min" ? low : high)) return;
    if (which === "min") onChange(CAPITAL_STEPS[i], max);
    else onChange(min, CAPITAL_STEPS[i]);
  };

  const release = () => setDrag(null);

  const thumb = (which, label, index, pos, raised) => (
    <input
      type="range"
      className={`range opacity-0 ${raised ? "z-10" : ""}`}
      aria-label={label}
      aria-valuetext={formatCapital(CAPITAL_STEPS[index])}
      min={0}
      max={LAST}
      step={drag?.which === which ? 0.001 : 1} // whole steps for keyboard use
      value={pos}
      onPointerDown={() => setDrag({ which, pos: index })}
      onPointerUp={release}
      onPointerCancel={release}
      onBlur={release}
      onChange={(e) => move(which, Number(e.target.value))}
    />
  );

  return (
    <fieldset>
      <legend className="text-sm font-medium">Paid-up capital</legend>
      <p className="mb-2">
        {formatCapital(min)} to {formatCapital(max)}
      </p>
      <div className="relative h-6">
        {/* Gray track and filled range */}
        <div className="absolute inset-x-3 top-1/2 h-1 -translate-y-1/2 rounded-full bg-slate-200" />
        <div
          className={`absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-emerald-600 ${glide}`}
          style={{ left: offset(lowPos), right: offset(LAST - highPos) }}
        />

        {/* Clickable checkpoints. Those under a thumb let the drag through. */}
        {CAPITAL_STEPS.map((step, i) => (
          <button
            key={step}
            type="button"
            onClick={() => selectCheckpoint(i)}
            aria-label={`Set capital to ${formatCapital(step)}`}
            className={`group absolute top-1/2 z-20 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              i === low || i === high ? "pointer-events-none" : ""
            }`}
            style={{ left: offset(i) }}
          >
            <span
              className={`h-3 w-3 rounded-full transition group-hover:scale-110 ${
                i >= lowPos && i <= highPos
                  ? "bg-emerald-600"
                  : "bg-slate-300 group-hover:bg-slate-400"
              }`}
            />
          </button>
        ))}

        {/* Ring handles, drawn separately so they can move between checkpoints */}
        {[lowPos, highPos].map((pos, n) => (
          <span
            key={n}
            className={`pointer-events-none absolute top-1/2 z-30 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-emerald-600 bg-white ${glide}`}
            style={{ left: offset(pos) }}
          />
        ))}

        {thumb("min", "Minimum capital", low, lowPos, low > LAST / 2)}
        {thumb("max", "Maximum capital", high, highPos)}
      </div>
    </fieldset>
  );
}