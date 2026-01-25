import { User, Squad } from "@/lib/types/user";

// useCurrentUserQuery types
export type UseCurrentUserQueryOptions = {
  staleTime?: number;
  enabled?: boolean;
};

export type UseCurrentUserQueryResult = {
  currentUser: User | null;
  isLoading: boolean;
  isAuthLoading: boolean;
  error: string | null;
  isAdmin: boolean;
  isSupervisor: boolean;
  isSupervisorOrAdmin: boolean;
  refetch: () => Promise<void>;
  invalidate: () => Promise<void>;
};

// useEmployeesQuery types
export type UseEmployeesQueryOptions = {
  staleTime?: number;
  enabled?: boolean;
};

export type UseEmployeesQueryResult = {
  employees: User[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  invalidate: () => Promise<void>;
};

export type UseEmployeeQueryOptions = {
  id: number;
  staleTime?: number;
  enabled?: boolean;
};

export type UseEmployeeQueryResult = {
  employee: User | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

// useAllUsersQuery types
export type UseAllUsersQueryOptions = {
  staleTime?: number;
  enabled?: boolean;
};

export type UseAllUsersQueryResult = {
  allUsers: User[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  invalidate: () => Promise<void>;
};

export type UseDepartmentsQueryOptions = {
  staleTime?: number;
  enabled?: boolean;
};

export type UseDepartmentsQueryResult = {
  departments: string[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  invalidate: () => Promise<void>;
};

// useSquadsQuery types
export type UseSquadsQueryOptions = {
  enabled?: boolean;
};

export type UseSquadsQueryResult = {
  squads: Squad[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  invalidate: () => Promise<void>;
  addSquad: (name: string) => Promise<Squad>;
  updateSquad: (id: number, newName: string) => Promise<Squad>;
  removeSquad: (id: number) => Promise<void>;
  isMutating: boolean;
};
