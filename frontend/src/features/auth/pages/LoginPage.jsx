import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@/lib/zodResolver";
import * as z from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "../hooks/useAuth";
import GoogleAuthButton from "../components/GoogleAuthButton";
import AuthTabs from "../components/AuthTabs";

const googleErrorMessages = {
  google_denied: "Google sign-in was cancelled.",
  google_state_mismatch: "Google sign-in could not be verified. Please try again.",
  google_state_expired: "Google sign-in expired. Please try again.",
  google_failed: "Google sign-in failed. Please try again.",
};

const schema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export default function LoginPage() {
  const { mutate, isPending, error } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const googleError = googleErrorMessages[searchParams.get("error")];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const serverError = error?.response?.data?.message || googleError;

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-[#47423C] bg-[#1E1C1A] p-6 shadow-2xl sm:p-8">
      <AuthTabs />

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F7F4EE]">
          Welcome back
        </h1>
        <p className="text-sm text-[#C4BEB5]">
          Sign in to open your cloud workspaces.
        </p>
      </div>

      <GoogleAuthButton />

      {serverError && (
        <div className="rounded-md border border-[#F04438]/35 bg-[#2D1514] px-3.5 py-2.5 text-sm text-[#FDA29B]">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit((d) => mutate(d))} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-[#C4BEB5]">Email</Label>
          <Input
            {...register("email")}
            type="email"
            autoComplete="email"
            placeholder="developer@codeink.dev"
            className="h-10 rounded-md border-[#47423C] bg-[#0D0C0B] text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F] focus-visible:ring-[#FA520F]/30"
          />
          {errors.email && (
            <p className="text-xs text-[#F04438]">{errors.email.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium text-[#C4BEB5]">Password</Label>
            <Link
              to="/forgot-password"
              className="text-xs text-[#FFB83E] transition-colors hover:text-[#FFD06A]"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className="h-10 rounded-md border-[#47423C] bg-[#0D0C0B] pr-10 text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F] focus-visible:ring-[#FA520F]/30"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-2.5 flex items-center text-[#8E877E] hover:text-[#F7F4EE]"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-[#F04438]">{errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="mt-1 h-10 w-full rounded-md bg-[#C93B04] text-white hover:bg-[#FA520F]"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Signing in…</span>
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <p className="text-center text-xs text-[#8E877E]">
        New to CodeInk?{" "}
        <Link to="/signup" className="font-medium text-[#FA520F] hover:text-[#FF682B]">
          Create a free account
        </Link>
      </p>
    </div>
  );
}
