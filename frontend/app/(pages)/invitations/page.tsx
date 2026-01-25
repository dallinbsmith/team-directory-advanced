import { redirect } from "next/navigation";
import {
  getCurrentUserServer,
  getInvitationsServer,
  getSquadsServer,
  getDepartmentsServer,
} from "@/lib/server-api";
import { InvitationsPageClient } from "./InvitationsPageClient";

export default async function InvitationsPage() {
  const currentUser = await getCurrentUserServer();

  if (currentUser.role !== "admin") {
    redirect("/");
  }

  const [invitations, squads, departments] = await Promise.all([
    getInvitationsServer(),
    getSquadsServer(),
    getDepartmentsServer(),
  ]);

  return (
    <InvitationsPageClient
      initialInvitations={invitations}
      initialSquads={squads}
      initialDepartments={departments}
    />
  );
}
