"use client";

// Calm, large tap targets for single and multiple choice.

export function OptionButton({
  selected,
  onClick,
  children,
  role = "radio",
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  role?: "radio" | "checkbox";
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={`w-full rounded-2xl border px-4 py-3 text-left text-sm leading-snug transition-colors ${
        selected ? "border-salbei bg-salbei-leise" : "border-gray-100 bg-white hover:border-salbei"
      }`}
    >
      {children}
    </button>
  );
}

export function Scale({
  value,
  onChange,
  label,
}: {
  value: number | null;
  onChange: (v: number) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={`h-12 flex-1 rounded-xl border text-base transition-colors ${
            value === n ? "border-salbei bg-salbei-leise text-tanne" : "border-gray-100 bg-white"
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

export function FieldTitle({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 font-medium leading-snug">{children}</p>;
}
