"use client";

import { UserHeader } from "../components/UserHeader.jsx";
import { useUser } from "../hooks/useUser.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SettingsIcon } from "lucide-react";

export default function ProfilePage() {
  const { data: user, isLoading, isError } = useUser();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="mx-auto max-w-2xl p-6 text-sm text-muted-foreground">
        Could not load profile. Try signing in again.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-6">
      <div className="flex items-start justify-between gap-4">
        <UserHeader user={user} subtitle="Your CodeInk profile" />
        <Button variant="outline" size="sm" asChild>
          <Link to="/settings">
            <SettingsIcon className="mr-2 size-4" />
            Settings
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm">
          <Row label="Username" value={user.username} />
          <Row label="Email" value={user.email} />
          <Row
            label="Provider"
            value={user.authProvider === "google" ? "Google" : "Email & password"}
          />
          {user.createdAt && (
            <Row
              label="Member since"
              value={new Date(user.createdAt).toLocaleDateString()}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border/40 py-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value || "—"}</span>
    </div>
  );
}
