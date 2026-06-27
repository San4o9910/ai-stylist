import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { AppTabBar } from "@/components/app-tab-bar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  // Send first-time users through onboarding before the app proper.
  if (!user.profile?.onboardingDone) redirect("/onboarding");

  return (
    <div className="mx-auto min-h-dvh max-w-md px-5 pb-28 pt-6">
      {children}
      <AppTabBar />
    </div>
  );
}
