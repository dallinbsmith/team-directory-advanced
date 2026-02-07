"use client";

import { useOrgChartPageState } from "./hooks";
import ManageSquadsModal from "./components/ManageSquadsModal";
import ManageDepartmentsModal from "./components/ManageDepartmentsModal";
import DraftManager from "./components/DraftManager";
import DraftEditModal from "./components/DraftEditModal";
import { ConfirmModal, ErrorAlert } from "@/components";
import {
  OrgTreeRenderer,
  DragOverlayCard,
  applyDraftChangesToTree,
} from "./components/OrgChartTree";
import { User, Squad } from "@/lib/types/user";
import { OrgTreeNode, OrgChartDraft } from "./types";
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  Building2,
  UserCircle,
  Pencil,
  Eye,
  Users,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react";
import { pageTitle, pageSubtitle, alertInfo, emptyState } from "@/lib/styles";

type OrgChartPageClientProps = {
  initialOrgTrees: OrgTreeNode[];
  initialDrafts: OrgChartDraft[];
  initialSquads: Squad[];
  initialDepartments: string[];
  canEdit: boolean;
};

export const OrgChartPageClient = ({
  initialOrgTrees,
  initialDrafts,
  initialSquads,
  initialDepartments,
  canEdit,
}: OrgChartPageClientProps) => {
  const state = useOrgChartPageState(
    initialOrgTrees,
    initialDrafts,
    initialSquads,
    initialDepartments,
  );
  const {
    orgTrees,
    drafts,
    squads,
    currentDraft,
    setCurrentDraft,
    actionLoading,
    error,
    activeUser,
    setActiveUser,
    editingEmployee,
    setEditingEmployee,
    availableDepartments,
    showManageDepartmentsModal,
    setShowManageDepartmentsModal,
    showManageSquadsModal,
    setShowManageSquadsModal,
    confirmAction,
    setConfirmAction,
    showSidebar,
    setShowSidebar,
    expandedNodes,
    pendingChanges,
    allUsers,
    handleCreateDraft,
    handleSelectDraft,
    handleDeleteDraft,
    handlePublish,
    handleConfirmAction,
    handleMoveEmployee,
    handleRemoveChange,
    handleDepartmentAndSquadChange,
    toggleExpand,
    refreshDepartments,
    refetchSquads,
  } = state;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.user) {
      setActiveUser(active.data.current.user);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveUser(null);

    if (!over) return;

    const draggedUser = active.data.current?.user as User | undefined;
    const targetSupervisor = over.data.current?.supervisor as User | undefined;

    if (!draggedUser || !targetSupervisor) return;
    if (draggedUser.id === targetSupervisor.id) return;

    await handleMoveEmployee(draggedUser.id, targetSupervisor.id);
  };

  if (error) {
    return <ErrorAlert>{error}</ErrorAlert>;
  }

  const isDraftMode = canEdit && currentDraft !== null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-full">
        <div className="mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className={pageTitle}>Organization Chart</h1>
              <p className={pageSubtitle}>
                {!canEdit
                  ? "View the organization structure."
                  : isDraftMode
                    ? `Editing "${currentDraft.name}" - Drag employees to reassign them to different supervisors.`
                    : "Create or select a draft to start planning organizational changes."}
              </p>
            </div>
            {canEdit && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 mt-3 sm:mt-0">
                <button
                  onClick={() => setShowManageDepartmentsModal(true)}
                  className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 border border-theme-border text-theme-text rounded-full text-sm font-medium hover:bg-theme-elevated transition-all"
                >
                  <Building2 className="w-4 h-4" />
                  <span className="hidden xs:inline">Manage</span> Departments
                </button>
                <button
                  onClick={() => setShowManageSquadsModal(true)}
                  className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 border border-theme-border text-theme-text rounded-full text-sm font-medium hover:bg-theme-elevated transition-all"
                >
                  <Users className="w-4 h-4" />
                  <span className="hidden xs:inline">Manage</span> Squads
                </button>
              </div>
            )}
          </div>
        </div>
        {!isDraftMode && orgTrees.length > 0 && (
          <div className={`my-4 ${alertInfo}`}>
            <Eye className="w-4 h-4 flex-shrink-0" />
            <span>
              {canEdit ? (
                <>
                  <strong>View Only Mode:</strong> Create or select a draft from
                  the sidebar to enable drag-and-drop editing.
                </>
              ) : (
                <>
                  <strong>View Only:</strong> You can view the organization
                  structure but cannot make changes.
                </>
              )}
            </span>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 h-auto lg:h-[calc(100vh-220px)]">
          <div
            className={`flex-1 min-h-[400px] lg:min-h-0 p-3 sm:p-4 overflow-y-auto rounded transition-all ${
              isDraftMode
                ? "border-2 border-purple-500/50 ring-2 ring-purple-500/20"
                : "bg-theme-surface border border-theme-border"
            }`}
          >
            {isDraftMode && (
              <div className="mb-4 flex items-center gap-3 p-3 rounded-lg text-purple-300">
                <Pencil className="w-5 h-5 flex-shrink-0" />
                <div>
                  <span className="font-semibold">Draft Mode</span>
                  <span className="text-sm ml-2">
                    Drag employees to reorganize. Changes are saved to your
                    draft.
                  </span>
                </div>
              </div>
            )}

            {orgTrees.length > 0 ? (
              <div className="space-y-4">
                {(isDraftMode && currentDraft?.changes?.length
                  ? applyDraftChangesToTree(
                      orgTrees,
                      currentDraft.changes,
                      squads,
                    )
                  : orgTrees
                ).map((tree) => (
                  <OrgTreeRenderer
                    key={tree.user.id}
                    node={tree}
                    level={0}
                    pendingChanges={pendingChanges}
                    expandedNodes={expandedNodes}
                    onToggleExpand={toggleExpand}
                    draggedUserId={activeUser?.id || null}
                    isDraftMode={isDraftMode}
                    onEditClick={setEditingEmployee}
                  />
                ))}
              </div>
            ) : (
              <div className={emptyState}>
                <UserCircle className="w-16 h-16 text-theme-text-subtle mx-auto mb-4" />
                <p>No organization data available</p>
              </div>
            )}
          </div>

          {canEdit && (
            <div
              className={`${showSidebar ? "w-full lg:w-96 xl:w-[420px]" : "w-0 overflow-hidden"} transition-all duration-300 flex-shrink-0`}
            >
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="lg:hidden mb-3 flex items-center gap-2 px-3 py-2 text-sm font-medium text-theme-text-muted hover:text-theme-text border border-theme-border rounded-lg hover:bg-theme-elevated transition-colors w-full justify-center"
              >
                {showSidebar ? (
                  <>
                    <PanelRightClose className="w-4 h-4" />
                    Hide Draft Panel
                  </>
                ) : (
                  <>
                    <PanelRightOpen className="w-4 h-4" />
                    Show Draft Panel
                  </>
                )}
              </button>
              <div
                className={`${showSidebar ? "block" : "hidden"} h-full overflow-y-auto`}
              >
                <DraftManager
                  drafts={drafts}
                  currentDraft={currentDraft}
                  setCurrentDraft={setCurrentDraft}
                  onSelectDraft={handleSelectDraft}
                  onCreateDraft={handleCreateDraft}
                  onDeleteDraft={handleDeleteDraft}
                  onPublish={handlePublish}
                  onRemoveChange={handleRemoveChange}
                  isLoading={actionLoading}
                  squads={squads}
                  allUsers={allUsers}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <DragOverlay>
        {activeUser ? <DragOverlayCard user={activeUser} /> : null}
      </DragOverlay>

      {editingEmployee && (
        <DraftEditModal
          employee={editingEmployee}
          squads={squads}
          departments={availableDepartments}
          isOpen={!!editingEmployee}
          onClose={() => setEditingEmployee(null)}
          onSave={(newDepartment, newSquadIds, newRole) =>
            handleDepartmentAndSquadChange(
              editingEmployee.id,
              newDepartment,
              newSquadIds,
              newRole,
            )
          }
        />
      )}

      <ManageDepartmentsModal
        isOpen={showManageDepartmentsModal}
        onClose={() => setShowManageDepartmentsModal(false)}
        onDepartmentsChanged={refreshDepartments}
      />

      <ManageSquadsModal
        isOpen={showManageSquadsModal}
        onClose={() => setShowManageSquadsModal(false)}
        onSquadsChanged={refetchSquads}
      />

      <ConfirmModal
        isOpen={confirmAction !== null}
        title={
          confirmAction?.type === "delete" ? "Delete Draft" : "Publish Draft"
        }
        message={
          confirmAction?.type === "delete"
            ? "Are you sure you want to delete this draft? This action cannot be undone."
            : "Are you sure you want to publish this draft? All changes will be applied immediately."
        }
        confirmText={confirmAction?.type === "delete" ? "Delete" : "Publish"}
        variant={confirmAction?.type === "delete" ? "danger" : "success"}
        onConfirm={handleConfirmAction}
        onClose={() => setConfirmAction(null)}
        isLoading={actionLoading}
      />
    </DndContext>
  );
};
