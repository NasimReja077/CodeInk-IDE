import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { authApi } from "../api/auth.api";

export default function GoogleAuthButton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-[#332F2B]" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#1E1C1A] px-3 text-xs text-[#8E877E]">
            or continue with
          </span>
        </div>
      </div>

      <Button
        asChild
        variant="outline"
        className="h-10 w-full rounded-md border-[#47423C] bg-[#262320] text-[#F7F4EE] hover:border-[#5E5850] hover:bg-[#2F2B27] hover:text-[#F7F4EE]"
      >
        <a href={authApi.googleAuthUrl}>
          <FcGoogle aria-hidden="true" className="size-5" />
          <span>Continue with Google</span>
        </a>
      </Button>
    </div>
  );
}
