"use client";

import { createContext, useContext, ReactNode, useCallback, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import {
  useEmployeesQuery,
  useAllUsersQuery,
  useSquadsQuery,
  useDepartmentsQuery,
} from "@/hooks";
import { refetchQueries, queryKeyGroups } from "@/lib/query-utils";
import { User, Squad } from "@/lib/types/user";
import { asyncNoop } from "@/lib/constants";
import { OrganizationContextType } from "./utils/types";

const OrganizationContext = createContext<OrganizationContextType | undefined>(
  undefined,
);

export const OrganizationProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const {
    employees,
    isLoading: employeesLoading,
    refetch: refetchEmployees,
  } = useEmployeesQuery({ enabled: isAuthenticated });

  const {
    allUsers,
    isLoading: allUsersLoading,
    refetch: refetchAllUsers,
  } = useAllUsersQuery({ enabled: isAuthenticated });

  const {
    squads,
    isLoading: squadsLoading,
    refetch: refetchSquads,
    addSquad,
    removeSquad,
  } = useSquadsQuery({ enabled: isAuthenticated });

  const { departments, isLoading: departmentsLoading } = useDepartmentsQuery({
    enabled: isAuthenticated,
  });

  const loading =
    authLoading ||
    employeesLoading ||
    allUsersLoading ||
    squadsLoading ||
    departmentsLoading;

  const refetchAll = useCallback(
    () => refetchQueries(queryClient, queryKeyGroups.organization()),
    [queryClient],
  );

  const value: OrganizationContextType = useMemo(
    () => ({
      employees,
      employeesLoading: authLoading || employeesLoading,
      refetchEmployees,
      allUsers,
      allUsersLoading: authLoading || allUsersLoading,
      refetchAllUsers,
      squads,
      squadsLoading: authLoading || squadsLoading,
      refetchSquads,
      addSquad,
      removeSquad,
      departments,
      loading,
      refetchAll,
    }),
    [
      employees,
      authLoading,
      employeesLoading,
      refetchEmployees,
      allUsers,
      allUsersLoading,
      refetchAllUsers,
      squads,
      squadsLoading,
      refetchSquads,
      addSquad,
      removeSquad,
      departments,
      loading,
      refetchAll,
    ],
  );

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
};

const defaultOrganizationContext: OrganizationContextType = {
  employees: [],
  employeesLoading: true,
  refetchEmployees: asyncNoop,
  allUsers: [],
  allUsersLoading: true,
  refetchAllUsers: asyncNoop,
  squads: [],
  squadsLoading: true,
  refetchSquads: asyncNoop,
  addSquad: async () => ({ id: 0, name: "", members: [] }),
  removeSquad: asyncNoop,
  departments: [],
  loading: true,
  refetchAll: asyncNoop,
};

export const useOrganization = () => {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    return defaultOrganizationContext;
  }
  return context;
};
