import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <main className="container flex min-h-[80dvh] items-center justify-center">
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </main>
  );
}
