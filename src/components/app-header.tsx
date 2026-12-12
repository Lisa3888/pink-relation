import { signOut } from "@/app/auth/actions";
import { BrandInline } from "./brand";
import { MainNav } from "./main-nav";

export function AppHeader() {
  return (
    <header className="mx-auto w-full max-w-md px-6 pt-6">
      <div className="flex items-center justify-between">
        <BrandInline href="/heute" />
        <form action={signOut}>
          <button type="submit" className="btn-quiet pr-0">
            Abmelden
          </button>
        </form>
      </div>
      <MainNav />
    </header>
  );
}
