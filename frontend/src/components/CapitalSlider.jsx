import { CAPITAL_STEPS, formatCapital } from "../utils.js";

// The thumbs move across preset steps, so small amounts are as easy to pick as large ones.
const LAST = CAPITAL_STEPS.length - 1;

export default function CapitalSlider({ min, max, onChange }) {
  const low = CAPITAL_STEPS.indexOf(min);
  const high = CAPITAL_STEPS.indexOf(max);
  const percent = (i) => (i / LAST) * 100;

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

  const thumb = (label, index, onIndex, raised) => (
    <input
      type="range"
      className={`range opacity-0 ${raised ? "z-10" : ""}`}
      aria-label={label}
      aria-valuetext={formatCapital(CAPITAL_STEPS[index])}
      min={0}
      max={LAST}
      step={1}
      value={index}
      onChange={(e) => onIndex(Number(e.target.value))}
    />
  );

  return (
    <fieldset>
      <legend className="text-sm font-medium">Paid-up capital</legend>
      <p className="mb-2">
        {formatCapital(min)} to {formatCapital(max)}
      </p>
      <div className="relative h-6">
        {/* Thin track line (h-1 / 4px) centered vertically */}
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-slate-200" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-emerald-600"
          style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
        />

        {/* Clickable Checkpoints & Ring Endpoints */}
        {CAPITAL_STEPS.map((step, i) => {
          const isEndpoint = i === low || i === high;
          const isActive = i > low && i < high;

          return (
            <button
              key={step}
              type="button"
              onClick={() => selectCheckpoint(i)}
              aria-label={`Set capital to ${formatCapital(step)}`}
              className="group absolute top-1/2 z-20 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              style={{ left: `${percent(i)}%` }}
            >
              <span
                className={`h-3 w-3 rounded-full transition-transform group-hover:scale-110 ${
                  isEndpoint
                    ? "border-2 border-emerald-600 bg-white"
                    : isActive
                    ? "bg-emerald-600"
                    : "bg-slate-300 group-hover:bg-slate-400"
                }`}
              />
            </button>
          );
        })}

        {thumb(
          "Minimum capital",
          low,
          (i) => onChange(CAPITAL_STEPS[Math.min(i, high)], max),
          low > LAST / 2
        )}
        {thumb(
          "Maximum capital",
          high,
          (i) => onChange(min, CAPITAL_STEPS[Math.max(i, low)])
        )}
      </div>
    </fieldset>
  );
}