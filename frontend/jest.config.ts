import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testEnvironment: "jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.next/"],
  collectCoverageFrom: [
    "**/*.{ts,tsx}",
    "!**/*.d.ts",
    "!**/node_modules/**",
    "!**/.next/**",
    "!**/coverage/**",
    "!jest.config.ts",
    "!jest.setup.ts",
    "!next.config.ts",
    "!postcss.config.mjs",
    "!tailwind.config.ts",
  ],
  coverageThreshold: {
    global: {
      branches: 0,
      functions: 0,
      lines: 0,
      statements: 0,
    },
    "lib/errors.ts": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "lib/query-keys.ts": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "lib/api-utils.ts": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "hooks/useAsyncOperation.ts": {
      branches: 90,
      functions: 100,
      lines: 90,
      statements: 90,
    },
    "hooks/queries/useCurrentUserQuery.ts": {
      branches: 90,
      functions: 100,
      lines: 90,
      statements: 90,
    },
    "hooks/queries/useEmployeesQuery.ts": {
      branches: 90,
      functions: 100,
      lines: 90,
      statements: 90,
    },
    "components/ui/Button.tsx": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "components/ui/StatusBadge.tsx": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "components/filters/FilterCheckbox.tsx": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "components/filters/SearchableFilterList.tsx": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "components/filters/FilterDropdown.tsx": {
      branches: 80,
      functions: 80,
      lines: 90,
      statements: 90,
    },
    "components/BaseModal.tsx": {
      branches: 90,
      functions: 100,
      lines: 90,
      statements: 90,
    },
    "components/CreateEmployeeModal.tsx": {
      branches: 80,
      functions: 90,
      lines: 90,
      statements: 90,
    },
    "providers/CurrentUserProvider.tsx": {
      branches: 70,
      functions: 80,
      lines: 85,
      statements: 85,
    },
    "providers/QueryProvider.tsx": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "providers/ImpersonationProvider.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "providers/OrganizationProvider.tsx": {
      branches: 80,
      functions: 90,
      lines: 90,
      statements: 90,
    },
    "providers/AppProviders.tsx": {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    "hooks/queries/useAllUsersQuery.ts": {
      branches: 80,
      functions: 90,
      lines: 85,
      statements: 85,
    },
    "hooks/queries/useSquadsQuery.ts": {
      branches: 80,
      functions: 90,
      lines: 85,
      statements: 85,
    },
    "hooks/mutations/useEmployeeMutations.ts": {
      branches: 80,
      functions: 90,
      lines: 85,
      statements: 85,
    },
    "hooks/mutations/useDepartmentMutations.ts": {
      branches: 80,
      functions: 90,
      lines: 85,
      statements: 85,
    },
    "shared/common/Avatar.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "shared/common/Pagination.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "shared/common/GroupedSection.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "shared/common/Sidebar.tsx": {
      branches: 70,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    "shared/common/ImpersonationBanner.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "components/ui/EmptyState.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "components/ui/ErrorAlert.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "components/ui/FormField.tsx": {
      branches: 80,
      functions: 90,
      lines: 90,
      statements: 90,
    },
    "components/ui/LoadingSpinner.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "hooks/useEmployeeList.ts": {
      branches: 85,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "components/ErrorBoundary.tsx": {
      branches: 60,
      functions: 70,
      lines: 75,
      statements: 75,
    },
    "app/(pages)/orgchart/components/FilterButton.tsx": {
      branches: 80,
      functions: 85,
      lines: 90,
      statements: 90,
    },
    "app/(pages)/orgchart/components/OrgChartTreeSkeleton.tsx": {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    "app/(pages)/orgchart/components/EmployeeCard.tsx": {
      branches: 80,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};

export default createJestConfig(config);
