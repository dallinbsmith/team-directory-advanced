"use client";

import { useMemo } from "react";
import { User } from "@/lib/types/user";
import {
  useEmployeeList,
  ITEMS_PER_PAGE_OPTIONS,
} from "@/hooks/useEmployeeList";
import EmployeeCard from "./EmployeeCard";
import EmployeeTable from "./EmployeeTable";
import FilterButton from "./FilterButton";
import Pagination from "@/components/ui/Pagination";
import GroupedSection from "@/components/ui/GroupedSection";
import { Search, Users, X, LayoutGrid, List, Building2 } from "lucide-react";
import {
  getDepartmentTextColor,
  getDepartmentBgColor,
  getDepartmentBorderColor,
} from "@/lib/department-colors";
import { cn, cardBase, pillSupervisor } from "@/lib/styles";

interface EmployeeListProps {
  employees: User[];
  isLoading?: boolean;
  error?: string | null;
}

export default function EmployeeList({
  employees,
  isLoading = false,
  error = null,
}: EmployeeListProps) {
  const {
    state,
    departments,
    squads,
    sortedEmployees,
    paginatedEmployees,
    totalPages,
    setSearchQuery,
    setRoleFilters,
    setDepartmentFilters,
    setSquadFilters,
    setShowFilters,
    handleSort,
    setCurrentPage,
    setItemsPerPage,
    setViewMode,
    clearFilters,
  } = useEmployeeList(employees);

  const allDepartmentsWithEmployees = useMemo(() => {
    const grouped = sortedEmployees.reduce<Record<string, User[]>>(
      (acc, employee) => {
        const dept = employee.department || "Unassigned";
        (acc[dept] ??= []).push(employee);
        return acc;
      },
      {},
    );
    const sortedKeys = Object.keys(grouped).sort((a, b) => {
      if (a === "Unassigned") return 1;
      if (b === "Unassigned") return -1;
      return a.localeCompare(b);
    });
    return sortedKeys.map((dept) => ({
      department: dept,
      employees: grouped[dept],
    }));
  }, [sortedEmployees]);

  const departmentTotalPages = allDepartmentsWithEmployees.length;
  const currentDepartment = allDepartmentsWithEmployees[state.currentPage - 1];

  const activeFilters = [
    ...state.roleFilters.map((role) => ({
      type: "Role",
      value: role === "supervisor" ? "Supervisor" : "Employee",
      onRemove: () =>
        setRoleFilters(state.roleFilters.filter((r) => r !== role)),
    })),
    ...state.departmentFilters.map((dept) => ({
      type: "Department",
      value: dept,
      onRemove: () =>
        setDepartmentFilters(state.departmentFilters.filter((d) => d !== dept)),
    })),
    ...state.squadFilters.map((squad) => ({
      type: "Squad",
      value: squad,
      onRemove: () =>
        setSquadFilters(state.squadFilters.filter((s) => s !== squad)),
    })),
  ];

  const viewModes = [
    { mode: "grid" as const, icon: LayoutGrid, label: "Grid" },
    { mode: "list" as const, icon: List, label: "List" },
    { mode: "department" as const, icon: Building2, label: "Department" },
  ];

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="animate-pulse">
          <div className="h-10 sm:h-12 bg-theme-elevated rounded-lg mb-3 sm:mb-4" />
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-40 sm:h-48 bg-theme-elevated rounded-lg"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-8 text-center">
        <div className="w-16 h-16 bg-red-900/50 rounded-lg flex items-center justify-center mx-auto mb-4">
          <X className="w-8 h-8 text-red-400" />
        </div>
        <h3 className="text-lg font-semibold text-red-300 mb-2">
          Failed to Load Employees
        </h3>
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-muted" />
          <input
            type="text"
            placeholder="Search employees..."
            value={state.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              "w-full pl-9 pr-4 py-2 text-sm rounded-full",
              "border border-theme-border bg-theme-elevated text-theme-text placeholder-theme-text-muted",
              "focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all",
            )}
          />
          {state.searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-theme-surface rounded-full transition-colors"
            >
              <X className="w-3 h-3 text-theme-text-muted" />
            </button>
          )}
        </div>

        <div className="flex gap-2 sm:gap-3">
          <FilterButton
            isOpen={state.showFilters}
            roleFilters={state.roleFilters}
            departmentFilters={state.departmentFilters}
            squadFilters={state.squadFilters}
            departments={departments}
            squads={squads}
            onToggle={() => setShowFilters(!state.showFilters)}
            onClose={() => setShowFilters(false)}
            onRoleFiltersChange={setRoleFilters}
            onDepartmentFiltersChange={setDepartmentFilters}
            onSquadFiltersChange={setSquadFilters}
            onClearAll={clearFilters}
          />
          <div className="flex border border-theme-border rounded-full overflow-hidden bg-theme-elevated">
            {viewModes.map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "p-2 transition-colors",
                  mode !== "grid" && "border-l border-theme-border",
                  state.viewMode === mode
                    ? "bg-primary-500 text-white"
                    : "text-theme-text-muted hover:bg-theme-surface",
                )}
                title={label}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map((filter, index) => {
            const isDept = filter.type === "Department";

            return (
              <span
                key={index}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 text-sm border rounded-full",
                  isDept
                    ? `${getDepartmentBgColor(filter.value)}/20 ${getDepartmentTextColor(filter.value)} ${getDepartmentBorderColor(filter.value)}/30`
                    : "bg-accent-500/20 text-accent-300 border-accent-500/30",
                )}
              >
                {filter.value}
                <button
                  onClick={filter.onRemove}
                  className={cn(
                    "p-0.5 rounded-full transition-colors",
                    isDept
                      ? `hover:${getDepartmentBgColor(filter.value)}/30`
                      : "hover:bg-accent-500/30",
                  )}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-theme-text-muted px-1">
        <span className="truncate">
          {sortedEmployees.length}{" "}
          {sortedEmployees.length === 1 ? "employee" : "employees"}
        </span>
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <span className="hidden sm:inline">Show:</span>
          <select
            value={state.itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="bg-transparent border-none p-0 text-theme-text-muted focus:ring-0 cursor-pointer hover:text-theme-text"
          >
            {ITEMS_PER_PAGE_OPTIONS.map((n) => (
              <option
                key={n}
                value={n}
                className="bg-theme-surface text-theme-text"
              >
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(
        state.viewMode === "department"
          ? allDepartmentsWithEmployees.length === 0
          : paginatedEmployees.length === 0
      ) ? (
        <div className="text-center py-12 bg-theme-elevated border border-theme-border rounded-lg">
          <div className="w-12 h-12 bg-theme-surface flex items-center justify-center mx-auto mb-3 rounded-full">
            <Users className="w-6 h-6 text-theme-text-muted" />
          </div>
          <h3 className="text-sm font-semibold text-theme-text">No results</h3>
          <p className="text-xs text-theme-text-muted mt-1 mb-4">
            Try adjusting your search or filters
          </p>
          <button
            onClick={clearFilters}
            className="text-xs font-medium text-primary-400 hover:text-primary-300 underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {state.viewMode === "grid" ? (
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {paginatedEmployees.map((employee) => (
                <EmployeeCard key={employee.id} employee={employee} />
              ))}
            </div>
          ) : state.viewMode === "department" && currentDepartment ? (
            <div className={cn(cardBase, "rounded-lg overflow-hidden")}>
              <GroupedSection
                title={currentDepartment.department}
                count={currentDepartment.employees.length}
                indicator={
                  <div
                    className={`w-3 h-3 rounded-full ${getDepartmentBgColor(currentDepartment.department)}`}
                  />
                }
              >
                {currentDepartment.employees.map((employee) => (
                  <a
                    key={employee.id}
                    href={`/employee/${employee.id}`}
                    className="block px-6 py-3 hover:bg-theme-elevated/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-theme-text">
                            {employee.first_name} {employee.last_name}
                          </span>
                          {employee.role === "supervisor" && (
                            <span className={pillSupervisor}>Supervisor</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-sm text-theme-text-muted">
                          <span>{employee.email}</span>
                          {employee.title && (
                            <span className="text-theme-text-subtle">
                              {employee.title}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </GroupedSection>
            </div>
          ) : (
            <EmployeeTable
              employees={paginatedEmployees}
              sortField={state.sortField}
              sortOrder={state.sortOrder}
              onSort={handleSort}
            />
          )}

          <Pagination
            currentPage={state.currentPage}
            totalPages={
              state.viewMode === "department"
                ? departmentTotalPages
                : totalPages
            }
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
