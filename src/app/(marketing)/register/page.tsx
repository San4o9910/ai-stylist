import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <main className="container flex min-h-[80dvh] items-center justify-center">
      <Suspense>
        <AuthForm mode="register" />
      </Suspense>
    </main>
  );
}
