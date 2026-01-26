import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useCallback } from "react";
import { getAllUsers, getDepartments } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { STALE_TIMES } from "@/lib/constants";
import {
  UseAllUsersQueryOptions,
  UseAllUsersQueryResult,
  UseDepartmentsQueryOptions,
  UseDepartmentsQueryResult,
} from "./utils/types";

export type {
  UseAllUsersQueryOptions,
  UseAllUsersQueryResult,
  UseDepartmentsQueryOptions,
  UseDepartmentsQueryResult,
} from "./utils/types";

export const useAllUsersQuery = (
  options: UseAllUsersQueryOptions = {},
): UseAllUsersQueryResult => {
  const { staleTime = STALE_TIMES.STANDARD } = options;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: allUsers = [],
    isLoading: queryLoading,
    error: queryError,
    refetch: queryRefetch,
  } = useQuery({
    queryKey: queryKeys.allUsers.all(),
    queryFn: getAllUsers,
    enabled: options.enabled ?? isAuthenticated,
    staleTime,
  });

  const refetch = useCallback(async () => {
    await queryRefetch();
  }, [queryRefetch]);

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.allUsers.all() });
  }, [queryClient]);

  return {
    allUsers,
    isLoading: authLoading || queryLoading,
    error: queryError
      ? queryError instanceof Error
        ? queryError.message
        : "Failed to fetch users"
      : null,
    refetch,
    invalidate,
  };
};

export const useDepartmentsQuery = (
  options: UseDepartmentsQueryOptions = {},
): UseDepartmentsQueryResult => {
  const { staleTime = STALE_TIMES.STANDARD } = options;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: departments = [],
    isLoading: queryLoading,
    error: queryError,
    refetch: queryRefetch,
  } = useQuery({
    queryKey: queryKeys.departments.all(),
    queryFn: getDepartments,
    enabled: options.enabled ?? isAuthenticated,
    staleTime,
  });

  const refetch = useCallback(async () => {
    await queryRefetch();
  }, [queryRefetch]);

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.departments.all(),
    });
  }, [queryClient]);

  return {
    departments,
    isLoading: authLoading || queryLoading,
    error: queryError
      ? queryError instanceof Error
        ? queryError.message
        : "Failed to fetch departments"
      : null,
    refetch,
    invalidate,
  };
};

export default useAllUsersQuery;
