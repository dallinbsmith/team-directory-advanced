import { User, UpdateUserRequest } from "@/lib/types/user";

// useDepartmentMutations types
export type UseCreateDepartmentOptions = {
  onSuccess?: (department: { id: number; name: string }) => void;
  onError?: (error: Error) => void;
};

export type UseRenameDepartmentOptions = {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
};

export type UseDeleteDepartmentOptions = {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
};

// useEmployeeMutations types
export type UpdateEmployeeVariables = {
  id: number;
  data: UpdateUserRequest;
};

export type UseUpdateEmployeeOptions = {
  onSuccess?: (updatedUser: User) => void;
  onError?: (error: Error) => void;
};

export type UseDeactivateEmployeeOptions = {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
};
