import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useCallback } from "react";
import { getEmployees, getEmployeeGraphQL } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { STALE_TIMES } from "@/lib/constants";
import {
  UseEmployeesQueryOptions,
  UseEmployeesQueryResult,
  UseEmployeeQueryOptions,
  UseEmployeeQueryResult,
} from "./utils/types";

export type {
  UseEmployeesQueryOptions,
  UseEmployeesQueryResult,
  UseEmployeeQueryOptions,
  UseEmployeeQueryResult,
} from "./utils/types";

export const useEmployeesQuery = (
  options: UseEmployeesQueryOptions = {},
): UseEmployeesQueryResult => {
  const { staleTime = STALE_TIMES.STANDARD } = options;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: employees = [],
    isLoading: queryLoading,
    error: queryError,
    refetch: queryRefetch,
  } = useQuery({
    queryKey: queryKeys.employees.all(),
    queryFn: getEmployees,
    enabled: options.enabled ?? isAuthenticated,
    staleTime,
  });

  const refetch = useCallback(async () => {
    await queryRefetch();
  }, [queryRefetch]);

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.employees.all(),
    });
  }, [queryClient]);

  return {
    employees,
    isLoading: authLoading || queryLoading,
    error: queryError
      ? queryError instanceof Error
        ? queryError.message
        : "Failed to fetch employees"
      : null,
    refetch,
    invalidate,
  };
};

export const useEmployeeQuery = (
  options: UseEmployeeQueryOptions,
): UseEmployeeQueryResult => {
  const { id, staleTime = STALE_TIMES.STANDARD, enabled = true } = options;
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const {
    data: employee,
    isLoading: queryLoading,
    error: queryError,
    refetch: queryRefetch,
  } = useQuery({
    queryKey: queryKeys.employees.detail(id),
    queryFn: () => getEmployeeGraphQL(id),
    enabled: enabled && isAuthenticated && id > 0,
    staleTime,
  });

  const refetch = useCallback(async () => {
    await queryRefetch();
  }, [queryRefetch]);

  return {
    employee: employee ?? null,
    isLoading: authLoading || queryLoading,
    error: queryError
      ? queryError instanceof Error
        ? queryError.message
        : "Failed to fetch employee"
      : null,
    refetch,
  };
};

export default useEmployeesQuery;
