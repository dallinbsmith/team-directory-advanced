import { useQuery } from "@tanstack/react-query";
import type { AuthSession } from "@/app/api/auth/me/route";
import { UseAuthResult } from "./utils/types";
import { STALE_TIMES, GC_TIMES } from "@/lib/constants";

const fetchAuthSession = async (): Promise<AuthSession> => {
  const response = await fetch("/api/auth/me", {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch auth session");
  }

  return response.json();
};

export const useAuth = (): UseAuthResult => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["auth", "session"],
    queryFn: fetchAuthSession,
    staleTime: STALE_TIMES.STANDARD,
    gcTime: GC_TIMES.STANDARD,
    retry: false,
  });

  return {
    user: data?.user ?? null,
    isAuthenticated: data?.isAuthenticated ?? false,
    isLoading,
    error: error as Error | null,
  };
};
