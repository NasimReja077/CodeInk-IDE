"use client";

import { useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@/lib/zodResolver.js";
import { z } from "zod";
import {
  useUser,
  useUpdateProfile,
  useChangePassword,
  useUploadAvatar,
  useRemoveAvatar,
} from "../hooks/useUser.js";
import { UserAvatar } from "../components/UserAvatar.jsx";
import { UserHeader } from "../components/UserHeader.jsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2Icon, Trash2Icon, UploadIcon } from "lucide-react";

const usernameSchema = z.object({
  username: z
    .string()
    .min(3, "At least 3 characters")
    .max(50, "At most 50 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Letters, numbers, _ and - only"),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Required"),
    newPassword: z
      .string()
      .min(8, "At least 8 characters")
      .max(128)
      .regex(/[A-Z]/, "One uppercase letter")
      .regex(/[a-z]/, "One lowercase letter")
      .regex(/[0-9]/, "One digit"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function SettingsPage() {
  const { data: user, isLoading } = useUser();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const uploadAvatar = useUploadAvatar();
  const removeAvatar = useRemoveAvatar();
  const fileRef = useRef(null);

  const profileForm = useForm({
    resolver: zodResolver(usernameSchema),
    values: { username: user?.username || "" },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 p-6">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const isGoogleOnly = user.authProvider === "google" && !user.hasPassword;

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-6">
      <UserHeader user={user} subtitle="Manage your account" />

      {/* Avatar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Avatar</CardTitle>
          <CardDescription>
            JPEG, PNG, WebP or GIF · max 5 MB
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
          <UserAvatar user={user} size="xl" />
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadAvatar.mutate(f);
                e.target.value = "";
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploadAvatar.isPending}
              onClick={() => fileRef.current?.click()}
            >
              {uploadAvatar.isPending ? (
                <Loader2Icon className="mr-2 size-4 animate-spin" />
              ) : (
                <UploadIcon className="mr-2 size-4" />
              )}
              Upload
            </Button>
            {user.avatar && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={removeAvatar.isPending}
                onClick={() => removeAvatar.mutate()}
              >
                <Trash2Icon className="mr-2 size-4" />
                Remove
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Username */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Username</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={profileForm.handleSubmit((v) =>
              updateProfile.mutate(v)
            )}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" {...profileForm.register("username")} />
              {profileForm.formState.errors.username && (
                <p className="text-xs text-destructive">
                  {profileForm.formState.errors.username.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={updateProfile.isPending}
            >
              {updateProfile.isPending && (
                <Loader2Icon className="mr-2 size-4 animate-spin" />
              )}
              Save username
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Password</CardTitle>
          <CardDescription>
            {isGoogleOnly
              ? "You signed in with Google. Set a password via “Forgot password” on the login page if you want email login."
              : "Changing password signs you out of all sessions."}
          </CardDescription>
        </CardHeader>
        {!isGoogleOnly && (
          <CardContent>
            <form
              onSubmit={passwordForm.handleSubmit((v) =>
                changePassword.mutate({
                  currentPassword: v.currentPassword,
                  newPassword: v.newPassword,
                })
              )}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  {...passwordForm.register("currentPassword")}
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register("newPassword")}
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm new password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register("confirmPassword")}
                />
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={changePassword.isPending}
              >
                {changePassword.isPending && (
                  <Loader2Icon className="mr-2 size-4 animate-spin" />
                )}
                Change password
              </Button>
            </form>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
