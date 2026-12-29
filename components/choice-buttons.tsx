type Option<T extends string> = { value: T; label: string };

/** A row of buttons where one is selected. */
export function ChoiceButtons<T extends string>({
  label,
  options,
  value,
  onChange,
  stretch = false,
}: {
  label: string;
  options: Option<T>[];
  value: T | "";
  onChange: (value: T) => void;
  stretch?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`min-h-11 px-4 font-semibold ${stretch ? "flex-1 basis-28" : ""} ${
              selected ? "bg-accent text-black" : "bg-field hover:bg-line"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
