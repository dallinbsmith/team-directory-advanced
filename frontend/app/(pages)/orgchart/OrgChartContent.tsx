import {
  getOrgTreeServer,
  getOrgChartDraftsServer,
  getSquadsServer,
  getDepartmentsServer,
} from "@/lib/server-api";
import { OrgChartPageClient } from "./OrgChartPageClient";
import { OrgTreeNode } from "./types";
type OrgChartContentProps = {
  canEdit: boolean;
}

/**
 * Async server component that fetches org chart data.
 * Wrap this in Suspense to enable streaming.
 */
export const OrgChartContent = async ({ canEdit }: OrgChartContentProps) => {
  const [treeResult, drafts, squads, departments] = await Promise.all([
    getOrgTreeServer(),
    getOrgChartDraftsServer(),
    getSquadsServer(),
    getDepartmentsServer(),
  ]);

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
};
