// Status message with its sign (docs/design.md, "Hinweis"): colour is never the only cue.

const VARIANTS = {
  info: { sign: "i", className: "bg-creme text-gray-700", role: "status" },
  fehler: { sign: "!", className: "bg-red-50 text-red-700", role: "alert" },
} as const;

export function Hinweis({
  variant = "info",
  children,
}: {
  variant?: keyof typeof VARIANTS;
  children: React.ReactNode;
}) {
  const v = VARIANTS[variant];
  return (
    <div role={v.role} className={`flex gap-3 rounded-xl px-4 py-3 text-sm leading-relaxed ${v.className}`}>
      <span aria-hidden className="w-3 shrink-0 text-center font-bold">
        {v.sign}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
