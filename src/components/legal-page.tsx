import Link from "next/link";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="page">
      <Link href="/" className="text-sm tracking-wide text-rose uppercase">
        Pink Relation
      </Link>
      <h1 className="mt-4 font-serif text-3xl leading-snug text-berry">{title}</h1>
      <div className="legal mt-6 text-sm leading-relaxed">{children}</div>
    </main>
  );
}

/** Marks text that still has to be filled in by the operator. */
export function Todo({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-blush px-1 text-berry">[{children}]</mark>;
}
