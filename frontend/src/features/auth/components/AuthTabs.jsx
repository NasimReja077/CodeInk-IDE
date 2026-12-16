import { Link, useLocation } from "react-router-dom";

const TABS = [
  { label: "Sign in", to: "/login" },
  { label: "Create account", to: "/signup" },
  { label: "Verify OTP", to: "/verify-otp" },
];

export default function AuthTabs() {
  const { pathname } = useLocation();
  return (
    <div
      role="tablist"
      aria-label="Authentication flows"
      className="flex rounded-md border border-[#332F2B] bg-[#0D0C0B] p-1"
    >
      {TABS.map((tab) => {
        const active = pathname === tab.to;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            role="tab"
            aria-selected={active}
            className={`flex-1 rounded-sm px-2.5 py-1.5 text-center text-xs font-medium transition-colors ${
              active
                ? "bg-[#262320] text-[#F7F4EE] shadow-xs"
                : "text-[#8E877E] hover:text-[#F7F4EE]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
