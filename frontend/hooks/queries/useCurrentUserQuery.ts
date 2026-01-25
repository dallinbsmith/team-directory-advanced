import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useCallback } from "react";
import { getCurrentUser } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { STALE_TIMES } from "@/lib/constants";
import {
  UseCurrentUserQueryOptions,
  UseCurrentUserQueryResult,
} from "./utils/types";

export type {
  UseCurrentUserQueryOptions,
  UseCurrentUserQueryResult,
} from "./utils/types";

export const useCurrentUserQuery = (
  options: UseCurrentUserQueryOptions = {},
): UseCurrentUserQueryResult => {
  const { staleTime = STALE_TIMES.STANDARD } = options;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: currentUser,
    isLoading: queryLoading,
    error: queryError,
    refetch: queryRefetch,
  } = useQuery({
    queryKey: queryKeys.users.current(),
    queryFn: getCurrentUser,
    enabled: options.enabled ?? isAuthenticated,
    staleTime,
  });

  const isAdmin = currentUser?.role === "admin";
  const isSupervisor = currentUser?.role === "supervisor";
  const isSupervisorOrAdmin = isAdmin || isSupervisor;

  const refetch = useCallback(async () => {
    await queryRefetch();
  }, [queryRefetch]);

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.users.current(),
    });
  }, [queryClient]);

  return {
    currentUser: currentUser ?? null,
    isLoading: authLoading || queryLoading,
    isAuthLoading: authLoading,
    error: queryError
      ? queryError instanceof Error
        ? queryError.message
        : "Failed to fetch user"
      : null,
    isAdmin,
    isSupervisor,
    isSupervisorOrAdmin,
    refetch,
    invalidate,
  };
};

export default useCurrentUserQuery;
