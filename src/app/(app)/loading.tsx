// Loading boundary for the signed-in pages (docs/design.md, bottom navigation).
// With it, Next.js prefetches the shared layout and switches pages at once on tap: header and bottom nav
// stay, the content area stays calm and empty until the page arrives. No spinner, no skeleton.
export default function Loading() {
  return (
    <main className="page" aria-busy="true">
      <p className="sr-only" role="status">
        Seite lädt …
      </p>
    </main>
  );
}
