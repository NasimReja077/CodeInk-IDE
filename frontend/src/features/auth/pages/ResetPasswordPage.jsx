import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@/lib/zodResolver";
import * as z from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useResetPassword } from "../hooks/useAuth";

const schema = z
  .object({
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

export default function ResetPasswordPage() {
  const { token } = useParams();
  const { mutate, isPending, error } = useResetPassword();
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const pw = useWatch({ control, name: "password", defaultValue: "" });
  const score =
    (pw.length >= 8 ? 1 : 0) +
    (/[a-z]/.test(pw) ? 1 : 0) +
    (/[A-Z]/.test(pw) ? 1 : 0) +
    (/\d/.test(pw) ? 1 : 0);

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-[#47423C] bg-[#1E1C1A] p-6 shadow-2xl sm:p-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F7F4EE]">
          Set new password
        </h1>
        <p className="text-sm text-[#C4BEB5]">
          Choose a strong password for your CodeInk account.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-[#F04438]/35 bg-[#2D1514] px-3.5 py-2.5 text-sm text-[#FDA29B]">
          {error.response?.data?.message || "Invalid or expired reset token"}
        </div>
      )}

      <form
        onSubmit={handleSubmit((d) => mutate({ token, ...d }))}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-[#C4BEB5]">New password</Label>
          <div className="relative">
            <Input
              {...register("password")}
              type={showPw ? "text" : "password"}
              placeholder="••••••••"
              className="h-10 rounded-md border-[#47423C] bg-[#0D0C0B] pr-10 text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F]"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute inset-y-0 right-2.5 flex items-center text-[#8E877E] hover:text-[#F7F4EE]"
            >
              {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {pw.length > 0 && (
            <div className="grid grid-cols-4 gap-1 pt-0.5">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={`h-1 rounded-full ${
                    score >= step
                      ? score <= 2
                        ? "bg-[#F04438]"
                        : score === 3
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
          className="h-10 w-full rounded-md bg-[#C93B04] text-white hover:bg-[#FA520F]"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Updating password…</span>
            </>
          ) : (
            "Reset password"
          )}
        </Button>
      </form>

      <Link
        to="/login"
        className="text-center text-xs text-[#8E877E] hover:text-[#F7F4EE]"
      >
        Back to sign in
      </Link>
    </div>
  );
}
