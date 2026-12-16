import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useResendOTP, useVerifyOTP } from "../hooks/useAuth";
import AuthTabs from "../components/AuthTabs";

export default function VerifyOTPPage() {
  const [params] = useSearchParams();
  const initialEmail = params.get("email") || "";
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(initialEmail ? 60 : 0);

  const { mutate: verify, isPending, error } = useVerifyOTP();
  const { mutate: resend, isPending: resending } = useResendOTP();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleComplete = (value) => {
    setOtp(value);
    if (value.length === 6 && email.trim() && !isPending) {
      verify({ email: email.trim(), otp: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (otp.length === 6 && email.trim()) {
      verify({ email: email.trim(), otp });
    }
  };

  const handleResend = () => {
    if (!email.trim() || cooldown > 0 || resending) return;
    resend(
      { email: email.trim() },
      {
        onSuccess: () => setCooldown(60),
      }
    );
  };

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-[#47423C] bg-[#1E1C1A] p-6 shadow-2xl sm:p-8">
      <AuthTabs />

      <div className="flex flex-col gap-2">
        <div className="flex size-10 items-center justify-center rounded-md border border-[#332F2B] bg-[#2C2212] text-[#FFB83E]">
          <MailCheck className="size-5" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F7F4EE]">
          Verify your email
        </h1>
        <p className="text-sm text-[#C4BEB5]">
          Enter the 6-digit code sent to{" "}
          <span className="font-medium text-[#F7F4EE]">
            {email || "your email address"}
          </span>
          .
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-[#F04438]/35 bg-[#2D1514] px-3.5 py-2.5 text-sm text-[#FDA29B]">
          {error.response?.data?.message || "Verification failed"}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {!initialEmail && (
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-[#C4BEB5]">Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="developer@codeink.dev"
              className="h-10 rounded-md border-[#47423C] bg-[#0D0C0B] text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F]"
            />
          </div>
        )}

        <div className="flex justify-center">
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={handleComplete}
            disabled={isPending}
          >
            <InputOTPGroup className="gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="h-[52px] w-[46px] rounded-md border border-[#47423C] bg-[#0D0C0B] font-mono text-xl font-semibold text-[#F7F4EE] first:rounded-l-md last:rounded-r-md data-[active=true]:border-[#FA520F] data-[active=true]:ring-2 data-[active=true]:ring-[#FA520F]/40"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          type="submit"
          disabled={isPending || otp.length !== 6 || !email.trim()}
          className="h-10 w-full rounded-md bg-[#C93B04] text-white hover:bg-[#FA520F]"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Verifying…</span>
            </>
          ) : (
            "Verify & Open Dashboard"
          )}
        </Button>
      </form>

      <div className="flex items-center justify-between text-xs text-[#8E877E]">
        <span>Didn’t receive a code?</span>
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending || !email.trim()}
          className="font-mono font-medium text-[#FFB83E] transition-colors hover:text-[#FFD06A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {resending
            ? "Sending…"
            : cooldown > 0
            ? `Resend in ${cooldown}s`
            : "Resend code"}
        </button>
      </div>
    </div>
  );
}
