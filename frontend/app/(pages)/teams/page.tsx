import {
  getCurrentUserServer,
  getSquadsServer,
  getDepartmentsServer,
  getAllUsersServer,
} from "@/lib/server-api";
import { TeamsPageClient } from "@/features/teams";

export default async function TeamsPage() {
  const currentUser = await getCurrentUserServer();

  const isSupervisorOrAdmin =
    currentUser.role === "admin" || currentUser.role === "supervisor";

  if (!isSupervisorOrAdmin) {
    return (
      <TeamsPageClient
        initialCurrentUser={currentUser}
        initialSquads={[]}
        initialDepartments={[]}
        initialAllUsers={[]}
      />
    );
  }

  const [squads, departments, allUsers] = await Promise.all([
    getSquadsServer(),
    getDepartmentsServer(),
    getAllUsersServer(),
  ]);

  return (
    <TeamsPageClient
      initialCurrentUser={currentUser}
      initialSquads={squads}
      initialDepartments={departments}
      initialAllUsers={allUsers}
    />
  );
}
