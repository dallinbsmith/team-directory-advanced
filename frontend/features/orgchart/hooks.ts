"use client";

import React, { useState, useTransition, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getOrgChartDrafts,
  getOrgChartDraft,
  createOrgChartDraft,
  updateOrgChartDraft,
  deleteOrgChartDraft,
  addDraftChange,
  removeDraftChange,
  publishDraft,
  getOrgTree,
  getSquads,
  createSquad,
  deleteSquad,
  getDepartments,
  deleteDepartment,
  createDraftAction,
  deleteDraftAction,
  publishDraftAction,
  addDraftChangeAction,
  removeDraftChangeAction,
} from "./actions";
import {
  CreateDraftRequest,
  UpdateDraftRequest,
  AddDraftChangeRequest,
  OrgTreeNode,
  OrgChartDraft,
  DraftChange,
} from "./types";
import { User, Squad } from "@/lib/types/user";
import { useOrganization } from "@/providers/OrganizationProvider";
import { useToast } from "@/components";
import { refetchQueries, queryKeyGroups } from "@/lib/query-utils";

export const orgChartKeys = {
  all: ["orgChart"] as const,
  drafts: () => ["orgChart", "drafts"] as const,
  draft: (id: number) => ["orgChart", "drafts", id] as const,
  tree: () => ["orgChart", "tree"] as const,
  squads: () => ["orgChart", "squads"] as const,
  departments: () => ["orgChart", "departments"] as const,
};

export const useOrgChartDrafts = () => {
  return useQuery({
    queryKey: orgChartKeys.drafts(),
    queryFn: getOrgChartDrafts,
  });
};

export const useOrgChartDraft = (id: number) => {
  return useQuery({
    queryKey: orgChartKeys.draft(id),
    queryFn: () => getOrgChartDraft(id),
    enabled: id > 0,
  });
};

export const useCreateOrgChartDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDraftRequest) => createOrgChartDraft(data),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.orgChartDrafts());
    },
  });
};

export const useUpdateOrgChartDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateDraftRequest }) =>
      updateOrgChartDraft(id, data),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.orgChartDrafts());
    },
  });
};

export const useDeleteOrgChartDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteOrgChartDraft(id),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.orgChartDrafts());
    },
  });
};

export const useAddDraftChange = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      draftId,
      change,
    }: {
      draftId: number;
      change: AddDraftChangeRequest;
    }) => addDraftChange(draftId, change),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.orgChartDrafts());
    },
  });
};

export const useRemoveDraftChange = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ draftId, userId }: { draftId: number; userId: number }) =>
      removeDraftChange(draftId, userId),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.orgChartDrafts());
    },
  });
};

export const usePublishDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (draftId: number) => publishDraft(draftId),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.orgChartPublish());
    },
  });
};

export const useOrgTree = () => {
  return useQuery({
    queryKey: orgChartKeys.tree(),
    queryFn: getOrgTree,
  });
};

export const useSquads = () => {
  return useQuery({
    queryKey: orgChartKeys.squads(),
    queryFn: getSquads,
  });
};

export const useCreateSquad = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createSquad(name),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.squadRelated());
    },
  });
};

export const useDeleteSquad = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteSquad(id),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.squadRelated());
    },
  });
};

export const useDepartments = () => {
  return useQuery({
    queryKey: orgChartKeys.departments(),
    queryFn: getDepartments,
  });
};

export const useDeleteDepartment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => deleteDepartment(name),
    onSuccess: async () => {
      await refetchQueries(queryClient, queryKeyGroups.departmentRelated());
    },
  });
};

const useOrgTreeDisplay = (initialOrgTrees: OrgTreeNode[]) => {
  const [orgTrees, setOrgTrees] = useState<OrgTreeNode[]>(
    initialOrgTrees || [],
  );
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(() => {
    const allNodeIds = new Set<number>();
    const collectIds = (node: OrgTreeNode) => {
      allNodeIds.add(node.user.id);
      node.children.forEach(collectIds);
    };
    initialOrgTrees.forEach(collectIds);
    return allNodeIds;
  });

  const allUsers = useMemo(() => {
    const users: User[] = [];
    const collectUsers = (node: OrgTreeNode) => {
      users.push(node.user);
      node.children.forEach(collectUsers);
    };
    orgTrees.forEach(collectUsers);
    return users;
  }, [orgTrees]);

  const toggleExpand = (userId: number) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  return { orgTrees, setOrgTrees, allUsers, expandedNodes, toggleExpand };
};

const useDraftManagement = (
  initialDrafts: OrgChartDraft[],
  setOrgTrees: React.Dispatch<React.SetStateAction<OrgTreeNode[]>>,
) => {
  const [drafts, setDrafts] = useState<OrgChartDraft[]>(initialDrafts || []);
  const [currentDraft, setCurrentDraft] = useState<OrgChartDraft | null>(null);
  const [, startTransition] = useTransition();
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: "delete" | "publish";
    id: number;
  } | null>(null);

  const handleCreateDraft = async (name: string) => {
    setActionLoading(true);
    startTransition(async () => {
      const result = await createDraftAction({ name });
      if (result.success) {
        setDrafts([result.data, ...drafts]);
        setCurrentDraft(result.data);
      } else {
        setError(result.error);
      }
      setActionLoading(false);
    });
  };

  const handleSelectDraft = async (draft: OrgChartDraft | null) => {
    if (!draft) {
      setCurrentDraft(null);
      return;
    }
    try {
      setActionLoading(true);
      const fullDraft = await getOrgChartDraft(draft.id);
      setCurrentDraft(fullDraft);
    } catch (e) {
      console.error("Failed to load draft:", e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteDraft = (id: number) => {
    setConfirmAction({ type: "delete", id });
  };

  const handlePublish = (id: number) => {
    setConfirmAction({ type: "publish", id });
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, id } = confirmAction;
    setActionLoading(true);
    startTransition(async () => {
      if (type === "delete") {
        const result = await deleteDraftAction(id);
        if (result.success) {
          setDrafts(drafts.filter((d) => d.id !== id));
          if (currentDraft?.id === id) setCurrentDraft(null);
          setConfirmAction(null);
        } else {
          setError(result.error);
        }
      } else if (type === "publish") {
        const result = await publishDraftAction(id);
        if (result.success) {
          const [treeResult, draftsList] = await Promise.all([
            getOrgTree(),
            getOrgChartDrafts(),
          ]);
          const trees = Array.isArray(treeResult) ? treeResult : [treeResult];
          setOrgTrees(trees);
          setDrafts(draftsList);
          setCurrentDraft(null);
          setConfirmAction(null);
        } else {
          setError(result.error);
        }
      }
      setActionLoading(false);
    });
  };

  return {
    drafts,
    currentDraft,
    setCurrentDraft,
    handleCreateDraft,
    handleSelectDraft,
    handleDeleteDraft,
    handlePublish,
    confirmAction,
    setConfirmAction,
    handleConfirmAction,
    actionLoading,
    setActionLoading,
    error,
    setError,
  };
};

const useDraftChanges = ({
  currentDraft,
  setCurrentDraft,
  setActionLoading,
  setError,
  availableDepartments,
  setAvailableDepartments,
  refetchSquads,
}: {
  currentDraft: OrgChartDraft | null;
  setCurrentDraft: React.Dispatch<React.SetStateAction<OrgChartDraft | null>>;
  setActionLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  availableDepartments: string[];
  setAvailableDepartments: React.Dispatch<React.SetStateAction<string[]>>;
  refetchSquads: () => Promise<void>;
}) => {
  const toast = useToast();
  const [, startTransition] = useTransition();
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null);

  const pendingChanges = new Map<number, DraftChange>();
  if (currentDraft?.changes) {
    currentDraft.changes.forEach((change) => {
      pendingChanges.set(change.user_id, change);
    });
  }

  const handleMoveEmployee = async (
    userId: number,
    newSupervisorId: number,
  ) => {
    if (!currentDraft) {
      toast.warning("Please create or select a draft first to make changes.");
      return;
    }
    setActionLoading(true);
    startTransition(async () => {
      const result = await addDraftChangeAction(currentDraft.id, {
        user_id: userId,
        new_supervisor_id: newSupervisorId,
      });
      if (result.success) {
        const updatedDraft = await getOrgChartDraft(currentDraft.id);
        setCurrentDraft(updatedDraft);
      } else {
        setError(result.error);
      }
      setActionLoading(false);
    });
  };

  const handleRemoveChange = async (userId: number) => {
    if (!currentDraft) return;
    setActionLoading(true);
    startTransition(async () => {
      const result = await removeDraftChangeAction(currentDraft.id, userId);
      if (result.success) {
        const updatedDraft = await getOrgChartDraft(currentDraft.id);
        setCurrentDraft(updatedDraft);
      } else {
        console.error("Failed to remove change:", result.error);
      }
      setActionLoading(false);
    });
  };

  const handleDepartmentAndSquadChange = async (
    userId: number,
    newDepartment: string,
    squadIds: number[],
    newRole?: "employee" | "supervisor",
  ) => {
    if (!currentDraft) {
      toast.warning("Please create or select a draft first to make changes.");
      return;
    }
    setActionLoading(true);
    startTransition(async () => {
      const result = await addDraftChangeAction(currentDraft.id, {
        user_id: userId,
        new_department: newDepartment || undefined,
        new_squad_ids: squadIds,
        new_role: newRole,
      });
      if (result.success) {
        const updatedDraft = await getOrgChartDraft(currentDraft.id);
        setCurrentDraft(updatedDraft);
        await refetchSquads();
        if (newDepartment && !availableDepartments.includes(newDepartment)) {
          setAvailableDepartments(
            [...availableDepartments, newDepartment].sort(),
          );
        }
        setEditingEmployee(null);
      } else {
        setError(result.error);
      }
      setActionLoading(false);
    });
  };

  return {
    pendingChanges,
    handleMoveEmployee,
    handleRemoveChange,
    handleDepartmentAndSquadChange,
    editingEmployee,
    setEditingEmployee,
  };
};

const useDepartmentsModal = (initialDepartments: string[]) => {
  const [availableDepartments, setAvailableDepartments] = useState<string[]>(
    initialDepartments || [],
  );
  const [showManageDepartmentsModal, setShowManageDepartmentsModal] =
    useState(false);

  const refreshDepartments = async () => {
    try {
      const departments = await getDepartments();
      setAvailableDepartments(departments);
    } catch (e) {
      console.error("Failed to refresh departments:", e);
    }
  };

  return {
    availableDepartments,
    setAvailableDepartments,
    showManageDepartmentsModal,
    setShowManageDepartmentsModal,
    refreshDepartments,
  };
};

const useSquadsModal = (initialSquads: Squad[]) => {
  const [squads] = useState<Squad[]>(initialSquads || []);
  const [showManageSquadsModal, setShowManageSquadsModal] = useState(false);

  return { squads, showManageSquadsModal, setShowManageSquadsModal };
};

export const useOrgChartPageState = (
  initialOrgTrees: OrgTreeNode[],
  initialDrafts: OrgChartDraft[],
  initialSquads: Squad[],
  initialDepartments: string[],
) => {
  const { refetchSquads } = useOrganization();

  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);

  const treeDisplay = useOrgTreeDisplay(initialOrgTrees);
  const departmentsModal = useDepartmentsModal(initialDepartments);
  const squadsModal = useSquadsModal(initialSquads);

  const draftMgmt = useDraftManagement(initialDrafts, treeDisplay.setOrgTrees);

  const draftChanges = useDraftChanges({
    currentDraft: draftMgmt.currentDraft,
    setCurrentDraft: draftMgmt.setCurrentDraft,
    setActionLoading: draftMgmt.setActionLoading,
    setError: draftMgmt.setError,
    availableDepartments: departmentsModal.availableDepartments,
    setAvailableDepartments: departmentsModal.setAvailableDepartments,
    refetchSquads,
  });

  return {
    orgTrees: treeDisplay.orgTrees,
    allUsers: treeDisplay.allUsers,
    expandedNodes: treeDisplay.expandedNodes,
    toggleExpand: treeDisplay.toggleExpand,
    drafts: draftMgmt.drafts,
    currentDraft: draftMgmt.currentDraft,
    setCurrentDraft: draftMgmt.setCurrentDraft,
    actionLoading: draftMgmt.actionLoading,
    error: draftMgmt.error,
    confirmAction: draftMgmt.confirmAction,
    setConfirmAction: draftMgmt.setConfirmAction,
    handleCreateDraft: draftMgmt.handleCreateDraft,
    handleSelectDraft: draftMgmt.handleSelectDraft,
    handleDeleteDraft: draftMgmt.handleDeleteDraft,
    handlePublish: draftMgmt.handlePublish,
    handleConfirmAction: draftMgmt.handleConfirmAction,
    pendingChanges: draftChanges.pendingChanges,
    handleMoveEmployee: draftChanges.handleMoveEmployee,
    handleRemoveChange: draftChanges.handleRemoveChange,
    handleDepartmentAndSquadChange: draftChanges.handleDepartmentAndSquadChange,
    editingEmployee: draftChanges.editingEmployee,
    setEditingEmployee: draftChanges.setEditingEmployee,
    availableDepartments: departmentsModal.availableDepartments,
    showManageDepartmentsModal: departmentsModal.showManageDepartmentsModal,
    setShowManageDepartmentsModal:
      departmentsModal.setShowManageDepartmentsModal,
    refreshDepartments: departmentsModal.refreshDepartments,
    squads: squadsModal.squads,
    showManageSquadsModal: squadsModal.showManageSquadsModal,
    setShowManageSquadsModal: squadsModal.setShowManageSquadsModal,
    activeUser,
    setActiveUser,
    showSidebar,
    setShowSidebar,
    refetchSquads,
  };
};
