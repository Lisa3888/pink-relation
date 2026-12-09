export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <p className="text-sm tracking-wide text-rose uppercase">Pink Relation</p>
      <h1 className="mt-4 font-serif text-3xl leading-snug text-berry">
        Fünf ruhige Minuten für ein gutes Gespräch.
      </h1>
      <p className="mt-6 text-base leading-relaxed text-muted">
        Jeden Tag eine Frage, die dich auf ein Gespräch vorbereitet, mit dir selbst
        oder mit deinem Partner. Das Gespräch selbst findet ganz bei euch statt.
      </p>
      <div className="mt-10 rounded-2xl bg-blush px-5 py-4 text-sm text-charcoal">
        Bald geht es hier los.
      </div>
    </main>
  );
}
