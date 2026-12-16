import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@/lib/zodResolver";
import * as z from "zod";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForgotPassword } from "../hooks/useAuth";

const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export default function ForgotPasswordPage() {
  const { mutate, isPending, error, isSuccess } = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#47423C] bg-[#1E1C1A] p-8 text-center shadow-2xl">
        <div className="flex size-12 items-center justify-center rounded-xl border border-[#FFB83E]/30 bg-[#2C2212] text-[#FFB83E]">
          <Mail className="size-6" />
        </div>
        <h1 className="text-xl font-semibold text-[#F7F4EE]">Check your inbox</h1>
        <p className="text-sm text-[#C4BEB5]">
          If an account exists for that email address, a password reset link has
          been sent.
        </p>
        <Button
          asChild
          variant="outline"
          className="mt-2 h-10 w-full rounded-md border-[#47423C] bg-[#262320] text-[#F7F4EE] hover:bg-[#2F2B27]"
        >
          <Link to="/login">
            <ArrowLeft className="size-4" />
            Back to Sign in
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-[#47423C] bg-[#1E1C1A] p-6 shadow-2xl sm:p-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F7F4EE]">
          Forgot password?
        </h1>
        <p className="text-sm text-[#C4BEB5]">
          Enter your email and we’ll send you a secure reset link.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-[#F04438]/35 bg-[#2D1514] px-3.5 py-2.5 text-sm text-[#FDA29B]">
          {error.response?.data?.message || "Failed to send reset link"}
        </div>
      )}

      <form onSubmit={handleSubmit((d) => mutate(d))} className="flex flex-col gap-4">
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

        <Button
          type="submit"
          disabled={isPending}
          className="h-10 w-full rounded-md bg-[#C93B04] text-white hover:bg-[#FA520F]"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Sending…</span>
            </>
          ) : (
            "Send reset link"
          )}
        </Button>
      </form>

      <Link
        to="/login"
        className="inline-flex items-center justify-center gap-1.5 text-xs text-[#8E877E] hover:text-[#F7F4EE]"
      >
        <ArrowLeft className="size-3.5" />
        Back to sign in
      </Link>
    </div>
  );
}
