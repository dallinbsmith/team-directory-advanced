export { useEmployeeList } from "./useEmployeeList";
export { usePermissions } from "./usePermissions";

export { useAsyncOperation, useAsyncLoading } from "./useAsyncOperation";
export type {
  UseAsyncOperationOptions,
  UseAsyncOperationReturn,
} from "./useAsyncOperation";

export {
  useCurrentUserQuery,
  useEmployeesQuery,
  useEmployeeQuery,
  useSquadsQuery,
  useAllUsersQuery,
  useDepartmentsQuery,
} from "./queries";
export type {
  UseCurrentUserQueryOptions,
  UseCurrentUserQueryResult,
  UseEmployeesQueryOptions,
  UseEmployeesQueryResult,
  UseEmployeeQueryOptions,
  UseEmployeeQueryResult,
  UseSquadsQueryOptions,
  UseSquadsQueryResult,
  UseAllUsersQueryOptions,
  UseAllUsersQueryResult,
  UseDepartmentsQueryOptions,
  UseDepartmentsQueryResult,
} from "./queries";

export {
  useUpdateEmployee,
  useDeactivateEmployee,
  useCreateDepartment,
  useDeleteDepartment,
  useRenameDepartment,
} from "./mutations";
export type {
  UpdateEmployeeVariables,
  UseUpdateEmployeeOptions,
  UseDeactivateEmployeeOptions,
  UseCreateDepartmentOptions,
  UseDeleteDepartmentOptions,
  UseRenameDepartmentOptions,
} from "./mutations";
