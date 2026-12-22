// The controls in the tool bar of a list, apart from the search box.

import { plural } from "@/lib/plural";
import { useEarlyValue } from "./useEarlyValue";

/** Toggle buttons for one filter, each with the number of things it stands for. */
export function Chips<Key extends string>({
  label,
  options,
  unit,
  pressed,
  onToggle,
}: {
  label: string;
  options: { key: Key; count: number }[];
  unit: [one: string, many: string];
  pressed: Key[];
  onToggle: (key: Key) => void;
}) {
  return (
    <div className="idx-sev" role="group" aria-label={label}>
      {options.map(({ key, count }) => (
        <button
          key={key}
          type="button"
          className="chip"
          aria-pressed={pressed.includes(key)}
          aria-label={`${key}, ${plural(count, ...unit)}`}
          onClick={() => onToggle(key)}
        >
          {key}
          <span className="n" aria-hidden="true">
            {count}
          </span>
        </button>
      ))}
    </div>
  );
}

export function Select<Value extends string>({
  label,
  value,
  options,
  filter = false,
  onChange,
}: {
  label: string;
  value: Value;
  options: [value: Value, text: string][];
  /** Narrows the list, and so turns dark while it has a value. */
  filter?: boolean;
  onChange: (value: Value) => void;
}) {
  const box = useEarlyValue<HTMLSelectElement>(value, early =>
    onChange(early as Value)
  );
  return (
    <label className={filter && value ? "pick is-set" : "pick"}>
      <span className="vh">{label}</span>
      <select
        ref={box}
        data-filter-select={filter || undefined}
        value={value}
        onChange={event => onChange(event.target.value as Value)}
      >
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
