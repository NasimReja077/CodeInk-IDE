import { useMutation, useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { authApi } from "../api/auth.api";
import {
  setUser,
  setToken,
  clearAuth,
  logoutThunk,
  selectUser,
  selectIsAuth,
  selectAuthLoading,
} from "../store/auth.slice";

export const useAuthState = () => ({
  user: useSelector(selectUser),
  isAuth: useSelector(selectIsAuth),
  isLoading: useSelector(selectAuthLoading),
});

export const useLogin = () => {
  const dispatch = useDispatch();
  const nav = useNavigate();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ data: response }) => {
      const { accessToken, user } = response.data;
      dispatch(setToken(accessToken));
      dispatch(setUser(user));
      toast.success("Welcome back to CodeInk!");
      nav("/projects");
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || "Invalid email or password";
      toast.error(msg);
    },
  });
};

export const useSignup = () => {
  const nav = useNavigate();
  return useMutation({
    mutationFn: (d) => authApi.signup(d),
    onSuccess: (_, vars) => {
      toast.success("Verification code sent to your email!");
      nav(`/verify-otp?email=${encodeURIComponent(vars.email)}`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Could not create account");
    },
  });
};

export const useVerifyOTP = () => {
  const dispatch = useDispatch();
  const nav = useNavigate();
  return useMutation({
    mutationFn: authApi.verifyOTP,
    onSuccess: ({ data: response }) => {
      const { accessToken, user } = response.data;
      dispatch(setToken(accessToken));
      dispatch(setUser(user));
      toast.success("Email verified! Welcome to CodeInk.");
      nav("/projects");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Invalid verification code");
    },
  });
};

export const useResendOTP = () =>
  useMutation({
    mutationFn: authApi.resendOTP,
    onSuccess: () => toast.success("A new 6-digit code was sent to your email."),
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Please wait before resending");
    },
  });

export const useForgotPassword = () =>
  useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => toast.success("Password reset link sent if account exists."),
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to send reset email");
    },
  });

export const useResetPassword = () => {
  const nav = useNavigate();
  return useMutation({
    mutationFn: ({ token, ...d }) => authApi.resetPassword(token, d),
    onSuccess: () => {
      toast.success("Password updated! Sign in with your new password.");
      nav("/login");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Reset link invalid or expired");
    },
  });
};

export const useLogout = () => {
  const dispatch = useDispatch();
  const nav = useNavigate();
  return useMutation({
    mutationFn: () => dispatch(logoutThunk()),
    onSuccess: () => {
      dispatch(clearAuth());
      toast.success("Signed out");
      nav("/login");
    },
  });
};

export const useMe = () =>
  useQuery({
    queryKey: ["me"],
    queryFn: async () => (await authApi.getMe()).data?.data?.user,
  });
