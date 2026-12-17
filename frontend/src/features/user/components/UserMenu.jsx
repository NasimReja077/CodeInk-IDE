"use client";

import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "./UserAvatar";
import { useUser } from "../hooks/useUser.js";
import { clearAuth } from "../../auth/store/auth.slice.js";
import {
  UserIcon,
  SettingsIcon,
  BoxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
} from "lucide-react";

export function UserMenu() {
  const { data: user, isLoading } = useUser();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const signOut = () => {
    dispatch(clearAuth());
    qc.clear();
    navigate("/login", { replace: true });
  };

  if (isLoading || !user) {
    return (
      <Button variant="ghost" size="icon" className="rounded-full" disabled>
        <div className="size-8 animate-pulse rounded-full bg-muted" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <UserAvatar user={user} size="sm" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.username}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profile" className="flex cursor-pointer items-center gap-2">
            <UserIcon className="size-4" />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/settings" className="flex cursor-pointer items-center gap-2">
            <SettingsIcon className="size-4" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/projects" className="flex cursor-pointer items-center gap-2">
            <BoxIcon className="size-4" />
            Your Sandboxes
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/" className="flex cursor-pointer items-center gap-2">
            <LayoutDashboardIcon className="size-4" />
            Platform Overview
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={signOut}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOutIcon className="mr-2 size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
