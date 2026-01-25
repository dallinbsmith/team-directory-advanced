import { User, Squad } from "@/lib/types/user";

export type AppProvidersProps = {
  children: React.ReactNode;
};

export type CurrentUserContextType = {
  currentUser: User | null;
  realUser: User | null;
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  isSupervisor: boolean;
  isSupervisorOrAdmin: boolean;
  effectiveIsSupervisorOrAdmin: boolean;
  isImpersonating: boolean;
  refetch: () => Promise<void>;
};

export type OrganizationContextType = {
  employees: User[];
  employeesLoading: boolean;
  refetchEmployees: () => Promise<void>;
  allUsers: User[];
  allUsersLoading: boolean;
  refetchAllUsers: () => Promise<void>;
  squads: Squad[];
  squadsLoading: boolean;
  refetchSquads: () => Promise<void>;
  addSquad: (name: string) => Promise<Squad>;
  removeSquad: (id: number) => Promise<void>;
  departments: string[];
  loading: boolean;
  refetchAll: () => Promise<void>;
};

export type ImpersonationContextType = {
  impersonatedUser: User | null;
  isImpersonating: boolean;
  startImpersonation: (user: User) => void;
  endImpersonation: () => void;
  impersonatedUserId: number | null;
  setImpersonatedUser: (user: User | null) => void;
};
