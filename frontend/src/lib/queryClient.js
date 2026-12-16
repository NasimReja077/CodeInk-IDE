import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      gcTime: 1000 * 60 * 10,
      retry: (count, err) => {
        const status = err?.response?.status;
        if (status === 401 || status === 403 || status === 404) return false;
        return count < 1;
      },
      refetchOnWindowFocus: false,
    },
  },
});
