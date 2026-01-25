import { useQuery } from "@tanstack/react-query";
import type { AuthSession } from "@/app/api/auth/me/route";
import { UseAuthResult } from "./utils/types";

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
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: false,
  });

  return {
    user: data?.user ?? null,
    isAuthenticated: data?.isAuthenticated ?? false,
    isLoading,
    error: error as Error | null,
  };
};
