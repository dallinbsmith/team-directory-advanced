"use client";

import { createContext, useContext, ReactNode, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useCurrentUserQuery } from "@/hooks";
import { useImpersonation } from "./ImpersonationProvider";
import { getUserById } from "@/lib/api";
import { User } from "@/lib/types/user";
import { STALE_TIMES, asyncNoop } from "@/lib/constants";
import { CurrentUserContextType } from "./utils/types";

const CurrentUserContext = createContext<CurrentUserContextType | undefined>(
  undefined,
);

export const CurrentUserProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const {
    impersonatedUserId,
    impersonatedUser,
    setImpersonatedUser,
    isImpersonating,
    endImpersonation,
  } = useImpersonation();

  const {
    currentUser: realUser,
    isLoading,
    error,
    isAdmin,
    isSupervisor,
    refetch,
  } = useCurrentUserQuery();

  const { data: fetchedImpersonatedUser, isLoading: impersonatedUserLoading } =
    useQuery({
      queryKey: ["impersonatedUser", impersonatedUserId],
      queryFn: () => getUserById(impersonatedUserId!),
      enabled:
        isAuthenticated &&
        !authLoading &&
        impersonatedUserId !== null &&
        !impersonatedUser,
      staleTime: STALE_TIMES.STANDARD,
    });

  useEffect(() => {
    if (fetchedImpersonatedUser && impersonatedUserId !== null) {
      setImpersonatedUser(fetchedImpersonatedUser);
    }
  }, [fetchedImpersonatedUser, impersonatedUserId, setImpersonatedUser]);

  useEffect(() => {
    if (realUser && realUser.role !== "admin" && isImpersonating) {
      endImpersonation();
    }
  }, [realUser, isImpersonating, endImpersonation]);

  const isSupervisorOrAdmin = isAdmin || isSupervisor;
  const effectiveUser =
    isImpersonating && impersonatedUser ? impersonatedUser : realUser;
  const effectiveIsSupervisorOrAdmin =
    effectiveUser?.role === "admin" || effectiveUser?.role === "supervisor";

  const value: CurrentUserContextType = useMemo(
    () => ({
      currentUser: effectiveUser,
      realUser,
      loading:
        authLoading || isLoading || (isImpersonating && impersonatedUserLoading),
      error,
      isAdmin,
      isSupervisor,
      isSupervisorOrAdmin,
      effectiveIsSupervisorOrAdmin,
      isImpersonating,
      refetch,
    }),
    [
      effectiveUser,
      realUser,
      authLoading,
      isLoading,
      isImpersonating,
      impersonatedUserLoading,
      error,
      isAdmin,
      isSupervisor,
      isSupervisorOrAdmin,
      effectiveIsSupervisorOrAdmin,
      refetch,
    ],
  );

  return (
    <CurrentUserContext.Provider value={value}>
      {children}
    </CurrentUserContext.Provider>
  );
};

const defaultCurrentUserContext: CurrentUserContextType = {
  currentUser: null,
  realUser: null,
  loading: true,
  error: null,
  isAdmin: false,
  isSupervisor: false,
  isSupervisorOrAdmin: false,
  effectiveIsSupervisorOrAdmin: false,
  isImpersonating: false,
  refetch: asyncNoop,
};

export const useCurrentUser = () => {
  const context = useContext(CurrentUserContext);
  if (context === undefined) {
    return defaultCurrentUserContext;
  }
  return context;
};
