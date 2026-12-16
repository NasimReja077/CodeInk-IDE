import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@/lib/zodResolver";
import * as z from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSignup } from "../hooks/useAuth";
import GoogleAuthButton from "../components/GoogleAuthButton";
import AuthTabs from "../components/AuthTabs";

const schema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "At least 3 characters")
      .max(50, "Max 50 characters")
      .regex(/^[a-zA-Z0-9_.-]+$/, "Letters, numbers, _, ., - only"),
    email: z.string().email("Please enter a valid email"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[a-z]/, "Must contain a lowercase letter")
      .regex(/[A-Z]/, "Must contain an uppercase letter")
      .regex(/\d/, "Must contain a number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function getStrength(pw = "") {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[a-z]/.test(pw)) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  return score;
}

export default function SignupPage() {
  const { mutate, isPending, error } = useSignup();
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const pwValue = useWatch({ control, name: "password", defaultValue: "" });
  const strength = getStrength(pwValue);

  const serverError =
    error?.response?.data?.errors?.[0]?.msg || error?.response?.data?.message;

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-[#47423C] bg-[#1E1C1A] p-6 shadow-2xl sm:p-8">
      <AuthTabs />

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F7F4EE]">
          Create account
        </h1>
        <p className="text-sm text-[#C4BEB5]">
          Launch isolated Kubernetes sandboxes in seconds.
        </p>
      </div>

      <GoogleAuthButton />

      {serverError && (
        <div className="rounded-md border border-[#F04438]/35 bg-[#2D1514] px-3.5 py-2.5 text-sm text-[#FDA29B]">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit((d) => mutate(d))} className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-[#C4BEB5]">Username</Label>
          <Input
            {...register("username")}
            placeholder="aarav_dev"
            className="h-10 rounded-md border-[#47423C] bg-[#0D0C0B] text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F]"
          />
          {errors.username && (
            <p className="text-xs text-[#F04438]">{errors.username.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-[#C4BEB5]">Email</Label>
          <Input
            {...register("email")}
            type="email"
            placeholder="developer@codeink.dev"
            className="h-10 rounded-md border-[#47423C] bg-[#0D0C0B] text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F]"
          />
          {errors.email && (
            <p className="text-xs text-[#F04438]">{errors.email.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-[#C4BEB5]">Password</Label>
          <div className="relative">
            <Input
              {...register("password")}
              type={showPw ? "text" : "password"}
              placeholder="At least 8 characters"
              className="h-10 rounded-md border-[#47423C] bg-[#0D0C0B] pr-10 text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F]"
            />
            <button
              type="button"
              aria-label={showPw ? "Hide password" : "Show password"}
              onClick={() => setShowPw((v) => !v)}
              className="absolute inset-y-0 right-2.5 flex items-center text-[#8E877E] hover:text-[#F7F4EE]"
            >
              {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {pwValue.length > 0 && (
            <div className="grid grid-cols-4 gap-1 pt-0.5">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={`h-1 rounded-full transition-colors ${
                    strength >= step
                      ? strength <= 2
                        ? "bg-[#F04438]"
                        : strength === 3
                        ? "bg-[#FFB83E]"
                        : "bg-[#34B87A]"
                      : "bg-[#332F2B]"
                  }`}
                />
              ))}
            </div>
          )}
          {errors.password && (
            <p className="text-xs text-[#F04438]">{errors.password.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-[#C4BEB5]">
            Confirm password
          </Label>
          <Input
            {...register("confirmPassword")}
            type={showPw ? "text" : "password"}
            placeholder="••••••••"
            className="h-10 rounded-md border-[#47423C] bg-[#0D0C0B] text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F]"
          />
          {errors.confirmPassword && (
            <p className="text-xs text-[#F04438]">
              {errors.confirmPassword.message}
            </p>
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
              <span>Creating account…</span>
            </>
          ) : (
            "Create Free Account"
          )}
        </Button>
      </form>

      <p className="text-center text-xs text-[#8E877E]">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-[#FA520F] hover:text-[#FF682B]">
          Sign in
        </Link>
      </p>
    </div>
  );
}
