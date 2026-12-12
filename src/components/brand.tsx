import Image from "next/image";
import Link from "next/link";

// Logo mark with the "Pink Relation" wordmark in Cambria (font-display).
export function Brand({ size = 88 }: { size?: number }) {
  return (
    <Link href="/" className="flex flex-col items-center gap-1" aria-label="Pink Relation, zur Startseite">
      <Image src="/logo-mark.svg" alt="" width={size} height={size} priority />
      <span className="font-display text-2xl font-bold text-tanne">Pink Relation</span>
    </Link>
  );
}

// Small horizontal variant for headers: mark next to the wordmark.
export function BrandInline({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex min-h-11 items-center gap-2" aria-label="Pink Relation">
      <Image src="/logo-mark.svg" alt="" width={32} height={32} priority />
      <span className="font-display text-lg font-bold text-tanne">Pink Relation</span>
    </Link>
  );
}
