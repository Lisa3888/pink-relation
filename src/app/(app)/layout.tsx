import { AppHeader } from "@/components/app-header";
import { requireUser } from "@/lib/auth";

// All pages in this group require a signed-in user (checked here and in the proxy).
export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireUser();
  return (
    <>
      <AppHeader />
      {children}
    </>
  );
}
