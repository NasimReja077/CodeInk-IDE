import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import LoadingScreen from "../components/common/LoadingScreen";
import {
  selectAuthLoading,
  selectIsAuth,
} from "../features/auth/store/auth.slice";

export function ProtectedRoute({ children }) {
  const isAuth = useSelector(selectIsAuth);
  const isLoading = useSelector(selectAuthLoading);

  if (isLoading) return <LoadingScreen message="Checking session…" />;
  if (!isAuth) return <Navigate to="/login" replace />;
  return children;
}

export function GuestRoute({ children }) {
  const isAuth = useSelector(selectIsAuth);
  const isLoading = useSelector(selectAuthLoading);

  if (isLoading) return <LoadingScreen message="Checking session…" />;
  if (isAuth) return <Navigate to="/projects" replace />;
  return children;
}
