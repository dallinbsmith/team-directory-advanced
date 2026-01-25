import { User, Role } from "@/lib/types/user";
import type { AuthUser } from "@/app/api/auth/me/route";

// useAuth types
export type UseAuthResult = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: Error | null;
};

// useEmployeeList types
export type SortField = "name" | "email" | "department" | "date_started";
export type SortOrder = "asc" | "desc";
export type ViewMode = "grid" | "list" | "department";

export type EmployeeListFilters = {
  searchQuery: string;
  roleFilters: Role[];
  departmentFilters: string[];
  squadFilters: string[];
};

export type EmployeeListState = EmployeeListFilters & {
  sortField: SortField;
  sortOrder: SortOrder;
  currentPage: number;
  itemsPerPage: number;
  viewMode: ViewMode;
  showFilters: boolean;
};

export type UseEmployeeListResult = {
  state: EmployeeListState;
  departments: string[];
  squads: string[];
  filteredEmployees: User[];
  sortedEmployees: User[];
  paginatedEmployees: User[];
  totalPages: number;
  setSearchQuery: (query: string) => void;
  setRoleFilters: (roles: Role[]) => void;
  setDepartmentFilters: (departments: string[]) => void;
  setSquadFilters: (squads: string[]) => void;
  setShowFilters: (show: boolean) => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  handleSort: (field: SortField) => void;
  setCurrentPage: (page: number) => void;
  setItemsPerPage: (count: number) => void;
  setViewMode: (mode: ViewMode) => void;
  clearFilters: () => void;
};

// useAsyncOperation types
export type UseAsyncOperationOptions<T> = {
  onSuccess?: (result: T) => void;
  onError?: (error: string) => void;
  successMessage?: string | ((result: T) => string);
  resetErrorOnStart?: boolean;
};

export type UseAsyncOperationReturn<T, Args extends unknown[]> = {
  execute: (...args: Args) => Promise<T | undefined>;
  loading: boolean;
  error: string | null;
  success: string | null;
  clearError: () => void;
  clearSuccess: () => void;
  clearMessages: () => void;
};
