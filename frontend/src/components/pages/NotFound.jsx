import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#121110] px-4 text-center text-[#F7F4EE]">
      <h1 className="mb-2 font-mono text-7xl font-black text-[#FA520F]/25">
        404
      </h1>
      <h2 className="mb-2 text-xl font-semibold text-[#F7F4EE]">
        Page not found
      </h2>
      <p className="mb-6 text-sm text-[#8E877E]">
        The route or sandbox you requested could not be located.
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
          <Link to="/projects">Your Sandboxes</Link>
        </Button>
      </div>
    </div>
  );
}
