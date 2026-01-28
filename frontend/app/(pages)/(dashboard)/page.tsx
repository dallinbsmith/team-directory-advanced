import {
  getCurrentUserServer,
  getEmployeesServer,
  getSquadsServer,
  getDepartmentsServer,
} from "@/lib/server-api";
import { DashboardPageClient } from "./DashboardPageClient";

export default async function DashboardPage() {
  const [currentUser, employees, squads, departments] = await Promise.all([
    getCurrentUserServer(),
    getEmployeesServer(),
    getSquadsServer(),
    getDepartmentsServer(),
  ]);

  return (
    <DashboardPageClient
      initialCurrentUser={currentUser}
      initialEmployees={employees}
      initialSquads={squads}
      initialDepartments={departments}
    />
  );
}
