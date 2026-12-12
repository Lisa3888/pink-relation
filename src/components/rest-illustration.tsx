// Calm illustration "Keimling" (docs/design.md, milestone F4): the logo's two leaves sprouting from a soft
// earth line inside a salbei-leise circle, with two small rising dots on each side. Decorative only.
const LEAF = "M0,-150 C70,-85 70,85 0,150 C-70,85 -70,-85 0,-150 Z";

export function RestIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 170" aria-hidden className={className}>
      <defs>
        <clipPath id="rest-leaf">
          <path d={LEAF} transform="translate(216 256) rotate(-24)" />
        </clipPath>
      </defs>
      <circle cx="120" cy="85" r="78" fill="#E3EDE7" />
      {/* Soft earth line */}
      <ellipse cx="120" cy="128" rx="46" ry="7" fill="#A9C2B3" />
      {/* Two small rising dots left and right */}
      <circle cx="78" cy="110" r="3" fill="#A9C2B3" />
      <circle cx="70" cy="95" r="2" fill="#A9C2B3" />
      <circle cx="162" cy="110" r="3" fill="#A9C2B3" />
      <circle cx="170" cy="95" r="2" fill="#A9C2B3" />
      {/* Leaves as in the logo (second leaf rosa) */}
      <g transform="translate(120 88) scale(0.27) translate(-256 -256)">
        <path d={LEAF} fill="#4F7F6B" transform="translate(216 256) rotate(-24)" />
        <path d={LEAF} fill="#D9A0B0" transform="translate(296 256) rotate(24)" />
        <g clipPath="url(#rest-leaf)">
          <path d={LEAF} fill="#2F4A40" transform="translate(296 256) rotate(24)" />
        </g>
      </g>
    </svg>
  );
}
