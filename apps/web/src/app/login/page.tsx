"use client";

// ──────────────────────────────────────────────────────────────
// Login Page
// Uses React Hook Form with Zod resolver for client-side
// validation that mirrors the server-side schema exactly
// (both import from @commerce/shared).
// ──────────────────────────────────────────────────────────────

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@commerce/shared";
import { useLogin } from "@/hooks/useQueries";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();

  const {
    register,     // connects inputs to form state
    handleSubmit,  // wraps onSubmit with validation
    formState: { errors }, // field-level error messages from Zod
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema), // use the shared Zod schema
  });

  const onSubmit = async (data: LoginInput) => {
    await login.mutateAsync(data);
    router.push("/products");
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="card p-8 w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-brand-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-600/30">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="font-display font-bold text-2xl text-surface-900">Welcome back</h1>
          <p className="text-surface-400 text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />

          <Button
            type="submit"
            className="w-full"
            isLoading={login.isPending}
          >
            Sign In
          </Button>
        </form>

        {/* Demo hint */}
        <div className="mt-6 p-3 rounded-xl bg-surface-50 border border-surface-100">
          <p className="text-xs text-surface-500 text-center">
            <span className="font-medium">Demo accounts:</span><br />
            customer@shop.com / password123<br />
            admin@shop.com / password123
          </p>
        </div>

        <p className="text-center text-sm text-surface-400 mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-brand-600 hover:text-brand-700 font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
