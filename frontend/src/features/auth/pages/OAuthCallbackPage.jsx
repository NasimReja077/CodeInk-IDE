import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { authApi } from "../api/auth.api";
import {
  fetchMe,
  selectAuthLoading,
  selectIsAuth,
  setToken,
} from "../store/auth.slice";
import LoadingScreen from "@/components/common/LoadingScreen";

export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isLoading = useSelector(selectAuthLoading);
  const isAuth = useSelector(selectIsAuth);

  useEffect(() => {
    let active = true;
    const sync = async () => {
      try {
        const { data } = await authApi.refreshToken();
        const token = data?.data?.accessToken;
        if (token) dispatch(setToken(token));
      } catch {
        // Fallback to fetchMe cookie check
      }
      if (active) await dispatch(fetchMe());
    };
    sync();
    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (!isLoading) {
      navigate(isAuth ? "/projects" : "/login?error=google_failed", {
        replace: true,
      });
    }
  }, [isAuth, isLoading, navigate]);

  return <LoadingScreen message="Completing Google sign-in…" />;
}
