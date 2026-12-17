import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import AppLayout from "../components/layout/AppLayout";
import ErrorPage from "../components/pages/ErrorPage";
import NotFound from "../components/pages/NotFound";
import LoadingScreen from "../components/common/LoadingScreen";
import { GuestRoute, ProtectedRoute } from "./guards";

const lazyPage = (imp) => {
  const Component = lazy(imp);
  return (
    <Suspense fallback={<LoadingScreen message="Loading page…" />}>
      <Component />
    </Suspense>
  );
};

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: lazyPage(() => import("../pages/LandingPage")) },
      {
        path: "projects",
        element: (
          <ProtectedRoute>
            {lazyPage(() => import("../features/sandbox/pages/ProjectPicker"))}
          </ProtectedRoute>
        ),
      },
      {
        path: "dashboard",
        element: <Navigate to="/projects" replace />,
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute>
            {lazyPage(() => import("../features/user/pages/ProfilePage"))}
          </ProtectedRoute>
        ),
      },
      {
        path: "settings",
        element: (
          <ProtectedRoute>
            {lazyPage(() => import("../features/user/pages/SettingsPage"))}
          </ProtectedRoute>
        ),
      },
      {
        path: "workspace/:id",
        element: (
          <ProtectedRoute>
            {lazyPage(() => import("../components/Workspace"))}
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    element: (
      <GuestRoute>
        <AuthLayout />
      </GuestRoute>
    ),
    errorElement: <ErrorPage />,
    children: [
      { path: "login", element: lazyPage(() => import("../features/auth/pages/LoginPage")) },
      { path: "signup", element: lazyPage(() => import("../features/auth/pages/SignupPage")) },
      { path: "verify-otp", element: lazyPage(() => import("../features/auth/pages/VerifyOTPPage")) },
      { path: "forgot-password", element: lazyPage(() => import("../features/auth/pages/ForgotPasswordPage")) },
      { path: "reset-password/:token", element: lazyPage(() => import("../features/auth/pages/ResetPasswordPage")) },
    ],
  },
  {
    path: "/oauth/callback",
    element: lazyPage(() => import("../features/auth/pages/OAuthCallbackPage")),
    errorElement: <ErrorPage />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
