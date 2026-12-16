import { Link, useRouteError } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage() {
  const error = useRouteError();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#121110] px-4 text-center text-[#F7F4EE]">
      <div className="mb-4 flex size-14 items-center justify-center rounded-xl border border-[#F04438]/40 bg-[#2D1514] text-[#FDA29B]">
        <AlertTriangle className="size-7" />
      </div>
      <h1 className="mb-2 text-2xl font-semibold">Something went wrong</h1>
      <p className="mb-6 max-w-md text-sm text-[#C4BEB5]">
        {error?.statusText || error?.message || "An unexpected error occurred."}
      </p>
      <div className="flex gap-3">
        <Button asChild className="bg-[#C93B04] text-white hover:bg-[#FA520F]">
          <Link to="/">Go home</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="border-[#47423C] bg-[#262320] text-[#F7F4EE]"
        >
          <Link to="/projects">Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
