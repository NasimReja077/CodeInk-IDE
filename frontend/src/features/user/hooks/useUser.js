"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as userApi from "../api/user.api.js";
import { clearAuth, setUser } from "../../auth/store/auth.slice.js";

const USER_KEY = ["user", "me"];

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const AVATAR_MAX = 5 * 1024 * 1024; // 5 MB

export function useUser() {
  return useQuery({
    queryKey: USER_KEY,
    queryFn: userApi.getMe,
    staleTime: 60_000,
  });
}

export function useUpdateProfile() {
  const dispatch = useDispatch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: userApi.updateProfile,
    onSuccess: (user) => {
      qc.setQueryData(USER_KEY, user);
      dispatch(setUser(user));
      toast.success("Profile updated");
    },
    onError: (err) => {
      const msg =
        err?.response?.status === 429
          ? "Too many requests. Try again later."
          : err?.response?.data?.message || "Could not update profile";
      toast.error(msg);
    },
  });
}

export function useChangePassword() {
  const qc = useQueryClient();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: userApi.changePassword,
    onSuccess: () => {
      // Server revokes sessions and clears cookies
      dispatch(clearAuth());
      qc.clear();
      toast.success("Password changed. Please sign in again.");
      navigate("/login", { replace: true });
    },
    onError: (err) => {
      const msg =
        err?.response?.status === 429
          ? "Too many requests. Try again later."
          : err?.response?.data?.message || "Could not change password";
      toast.error(msg);
    },
  });
}

export function useUploadAvatar() {
  const dispatch = useDispatch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file) => {
      if (!AVATAR_TYPES.includes(file.type)) {
        throw new Error("Use JPEG, PNG, WebP or GIF");
      }
      if (file.size > AVATAR_MAX) {
        throw new Error("Image must be under 5 MB");
      }
      return userApi.uploadAvatar(file);
    },
    onSuccess: (user) => {
      qc.setQueryData(USER_KEY, user);
      dispatch(setUser(user));
      toast.success("Avatar updated");
    },
    onError: (err) => {
      toast.error(err?.message || err?.response?.data?.message || "Upload failed");
    },
  });
}

export function useRemoveAvatar() {
  const dispatch = useDispatch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: userApi.removeAvatar,
    onSuccess: (user) => {
      qc.setQueryData(USER_KEY, user);
      dispatch(setUser(user));
      toast.success("Avatar removed");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Could not remove avatar");
    },
  });
}
