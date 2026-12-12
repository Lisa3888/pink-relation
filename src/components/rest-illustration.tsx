// Calm illustration for "Für heute bist du fertig": the logo's two leaves on a soft hill
// under a pale sun, in the brand colours (salbei, tanne, nebel, creme; second leaf rosa as in the logo). Decorative only.
const LEAF = "M0,-150 C70,-85 70,85 0,150 C-70,85 -70,-85 0,-150 Z";

export function RestIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 170" aria-hidden className={className}>
      <defs>
        <clipPath id="rest-disc">
          <circle cx="120" cy="85" r="78" />
        </clipPath>
        <clipPath id="rest-leaf">
          <path d={LEAF} transform="translate(216 256) rotate(-24)" />
        </clipPath>
      </defs>
      <circle cx="120" cy="85" r="78" fill="#E3EDE7" />
      <g clipPath="url(#rest-disc)">
        <circle cx="164" cy="50" r="15" fill="#F3EFE3" stroke="#A9C2B3" strokeWidth="3" />
        <path d="M30 128 C70 104 110 112 150 122 C178 129 196 124 220 116 L220 180 L30 180 Z" fill="#A9C2B3" opacity="0.55" />
        <path d="M20 140 C64 122 112 126 150 136 C180 144 204 140 230 132 L230 180 L20 180 Z" fill="#A9C2B3" />
      </g>
      <g transform="translate(118 104) scale(0.2) translate(-256 -256)">
        <path d={LEAF} fill="#4F7F6B" transform="translate(216 256) rotate(-24)" />
        <path d={LEAF} fill="#D9A0B0" transform="translate(296 256) rotate(24)" />
        <g clipPath="url(#rest-leaf)">
          <path d={LEAF} fill="#2F4A40" transform="translate(296 256) rotate(24)" />
        </g>
      </g>
    </svg>
  );
}
