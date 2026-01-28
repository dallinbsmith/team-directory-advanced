import {
  getCurrentUserServer,
  getOrgTreeServer,
  getOrgChartDraftsServer,
  getSquadsServer,
  getDepartmentsServer,
} from "@/lib/server-api";
import { OrgChartPageClient } from "./OrgChartPageClient";
import { OrgTreeNode } from "./types";

export default async function OrgChartPage() {
  const [currentUser, treeResult, drafts, squads, departments] =
    await Promise.all([
      getCurrentUserServer(),
      getOrgTreeServer(),
      getOrgChartDraftsServer(),
      getSquadsServer(),
      getDepartmentsServer(),
    ]);
  const canEdit =
    currentUser.role === "admin" || currentUser.role === "supervisor";

  let orgTrees: OrgTreeNode[];
  if (!treeResult) {
    orgTrees = [];
  } else if (Array.isArray(treeResult)) {
    orgTrees = treeResult.filter((tree): tree is OrgTreeNode => tree != null);
  } else {
    orgTrees = [treeResult];
  }

  return (
    <OrgChartPageClient
      initialOrgTrees={orgTrees}
      initialDrafts={drafts || []}
      initialSquads={squads || []}
      initialDepartments={departments || []}
      canEdit={canEdit}
    />
  );
}
