import { useEffect } from "react";
import { Provider, useDispatch } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { store } from "./app/store";
import { queryClient } from "./lib/queryClient";
import { router } from "./router";
import { authApi } from "./features/auth/api/auth.api";
import { fetchMe, setToken } from "./features/auth/store/auth.slice";

function Bootstrap({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await authApi.refreshToken();
        const accessToken = data?.data?.accessToken;
        if (accessToken) {
          dispatch(setToken(accessToken));
        }
      } catch {
        // No active refresh cookie
      }
      await dispatch(fetchMe());
    };
    init();
  }, [dispatch]);

  return children;
}

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={200}>
          <Bootstrap>
            <RouterProvider router={router} />
          </Bootstrap>
          <Toaster
            position="bottom-right"
            theme="dark"
            toastOptions={{
              style: {
                background: "#1E1C1A",
                color: "#F7F4EE",
                border: "1px solid #47423C",
                borderRadius: "8px",
                fontSize: "13px",
              },
            }}
          />
        </TooltipProvider>
      </QueryClientProvider>
    </Provider>
  );
}
