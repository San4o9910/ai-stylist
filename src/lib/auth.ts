import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

/**
 * Resolves the current authenticated user and lazily mirrors them into our
 * application DB (User + free Subscription) on first sight. Redirects to /login
 * when unauthenticated.
 *
 * Wrapped in React `cache()` so multiple calls within the same request (e.g. the
 * app layout AND the page it renders) share one DB round-trip instead of N.
 */
export const requireUser = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const dbUser = await prisma.user.upsert({
    where: { id: user.id },
    update: {},
    create: {
      id: user.id,
      email: user.email ?? `${user.id}@placeholder.local`,
      subscription: { create: { plan: "FREE", status: "ACTIVE" } },
    },
    include: { profile: true, subscription: true },
  });

  return dbUser;
});

export async function getOptionalUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
