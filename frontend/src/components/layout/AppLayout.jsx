import { Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="min-h-dvh bg-[#121110] text-[#F7F4EE]">
      <Outlet />
    </div>
  );
}
