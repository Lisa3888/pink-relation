import Image from "next/image";
import Link from "next/link";

// Logo mark with the "Pink Relation" wordmark in Fraunces.
export function Brand({ size = 88 }: { size?: number }) {
  return (
    <Link href="/" className="flex flex-col items-center gap-1" aria-label="Pink Relation, zur Startseite">
      <Image src="/logo-mark.svg" alt="" width={size} height={size} priority />
      <span className="font-display text-2xl font-semibold text-tanne">Pink Relation</span>
    </Link>
  );
}
