import { useCurrentUser } from "@/providers/CurrentUserProvider";
import { useImpersonation } from "@/providers/ImpersonationProvider";
import { User } from "@/lib/types/user";

export const usePermissions = () => {
  const { currentUser, isAdmin, isSupervisor, isSupervisorOrAdmin } =
    useCurrentUser();
  const { isImpersonating } = useImpersonation();

  const canManageEmployee = (employee: Pick<User, "supervisor_id">) =>
    isAdmin || (isSupervisor && employee.supervisor_id === currentUser?.id);

  const canEditOrDeleteItem = (item: { created_by_id: number }) =>
    currentUser?.role === "admin" || item.created_by_id === currentUser?.id;

  const canImpersonate = (employee: Pick<User, "id" | "is_active">) =>
    isAdmin &&
    currentUser?.id !== employee.id &&
    !isImpersonating &&
    employee.is_active;

  return {
    currentUser,
    isAdmin,
    isSupervisor,
    isSupervisorOrAdmin,
    canManageEmployee,
    canEditOrDeleteItem,
    canImpersonate,
  };
};
