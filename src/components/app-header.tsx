import Link from "next/link";
import { signOut } from "@/app/auth/actions";

export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-md items-center justify-between px-6 pt-6">
      <Link href="/heute" className="text-sm tracking-wide text-rose uppercase">
        Pink Relation
      </Link>
      <form action={signOut}>
        <button type="submit" className="btn-quiet">
          Abmelden
        </button>
      </form>
    </header>
  );
}
