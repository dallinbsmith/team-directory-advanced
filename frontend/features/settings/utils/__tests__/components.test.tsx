import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  JiraIcon,
  PageHeader,
  SuccessAlert,
  ConnectedBadge,
  InfoBox,
  SectionCard,
  ConnectedSiteInfo,
  ConnectedActions,
  ConnectButton,
  UserMappingHeader,
  SearchInput,
  JiraUserRow,
  UsersIcon,
} from "../components";

describe("Settings Components", () => {
  describe("JiraIcon", () => {
    it("renders SVG icon", () => {
      const { container } = render(<JiraIcon />);
      expect(container.querySelector("svg")).toBeInTheDocument();
    });
  });

  describe("PageHeader", () => {
    it("renders settings title", () => {
      render(<PageHeader />);
      expect(screen.getByText("Settings")).toBeInTheDocument();
    });

    it("renders subtitle", () => {
      render(<PageHeader />);
      expect(
        screen.getByText("Manage your integrations and preferences"),
      ).toBeInTheDocument();
    });

    it("uses pageTitle style class", () => {
      render(<PageHeader />);
      const title = screen.getByText("Settings");
      expect(title.className).toContain("text-2xl");
      expect(title.className).toContain("font-bold");
    });
  });

  describe("SuccessAlert", () => {
    it("renders success message", () => {
      render(<SuccessAlert message="Operation successful" />);
      expect(screen.getByText("Operation successful")).toBeInTheDocument();
    });

    it("renders check icon", () => {
      const { container } = render(<SuccessAlert message="Success" />);
      expect(container.querySelector("svg")).toBeInTheDocument();
    });

    it("uses success alert styling", () => {
      const { container } = render(<SuccessAlert message="Success" />);
      const alert = container.firstChild as HTMLElement;
      expect(alert.className).toContain("bg-green-900/30");
    });
  });

  describe("ConnectedBadge", () => {
    it("renders Connected text", () => {
      render(<ConnectedBadge />);
      expect(screen.getByText("Connected")).toBeInTheDocument();
    });

    it("has green styling", () => {
      const { container } = render(<ConnectedBadge />);
      const badge = container.firstChild as HTMLElement;
      expect(badge.className).toContain("bg-green-900/40");
    });
  });

  describe("InfoBox", () => {
    it("renders children content", () => {
      render(<InfoBox variant="blue">Test content</InfoBox>);
      expect(screen.getByText("Test content")).toBeInTheDocument();
    });

    it("renders blue variant correctly", () => {
      const { container } = render(<InfoBox variant="blue">Content</InfoBox>);
      const box = container.firstChild as HTMLElement;
      expect(box.className).toContain("bg-blue-900/30");
    });

    it("renders yellow variant correctly", () => {
      const { container } = render(<InfoBox variant="yellow">Content</InfoBox>);
      const box = container.firstChild as HTMLElement;
      expect(box.className).toContain("bg-yellow-900/30");
    });

    it("renders neutral variant correctly", () => {
      const { container } = render(
        <InfoBox variant="neutral">Content</InfoBox>,
      );
      const box = container.firstChild as HTMLElement;
      expect(box.className).toContain("bg-theme-elevated");
    });
  });

  describe("SectionCard", () => {
    it("renders title and subtitle", () => {
      render(
        <SectionCard
          icon={<span data-testid="icon" />}
          title="Test Title"
          subtitle="Test Subtitle"
        >
          Content
        </SectionCard>,
      );
      expect(screen.getByText("Test Title")).toBeInTheDocument();
      expect(screen.getByText("Test Subtitle")).toBeInTheDocument();
    });

    it("renders children", () => {
      render(
        <SectionCard icon={<span />} title="Title" subtitle="Subtitle">
          Child content
        </SectionCard>,
      );
      expect(screen.getByText("Child content")).toBeInTheDocument();
    });

    it("renders badge when provided", () => {
      render(
        <SectionCard
          icon={<span />}
          title="Title"
          subtitle="Subtitle"
          badge={<span data-testid="badge">Badge</span>}
        >
          Content
        </SectionCard>,
      );
      expect(screen.getByTestId("badge")).toBeInTheDocument();
    });

    it("renders actions when provided", () => {
      render(
        <SectionCard
          icon={<span />}
          title="Title"
          subtitle="Subtitle"
          actions={<button>Action</button>}
        >
          Content
        </SectionCard>,
      );
      expect(
        screen.getByRole("button", { name: "Action" }),
      ).toBeInTheDocument();
    });
  });

  describe("ConnectedSiteInfo", () => {
    it("renders site name", () => {
      render(
        <ConnectedSiteInfo
          jiraSettings={{
            org_configured: true,
            jira_site_name: "My Jira Site",
            jira_site_url: "https://jira.example.com",
          }}
        />,
      );
      expect(screen.getByText("My Jira Site")).toBeInTheDocument();
    });

    it("falls back to site URL when no name", () => {
      render(
        <ConnectedSiteInfo
          jiraSettings={{
            org_configured: true,
            jira_site_url: "https://jira.example.com",
          }}
        />,
      );
      expect(screen.getByText("https://jira.example.com")).toBeInTheDocument();
    });

    it("shows Linked status when jira_account_id exists", () => {
      render(
        <ConnectedSiteInfo
          jiraSettings={{
            org_configured: true,
            jira_site_name: "Site",
            jira_account_id: "abc123",
          }}
        />,
      );
      expect(screen.getByText("Linked")).toBeInTheDocument();
    });
  });

  describe("ConnectedActions", () => {
    it("renders Open Jira link when URL exists", () => {
      render(
        <ConnectedActions
          jiraSettings={{
            org_configured: true,
            jira_site_url: "https://jira.example.com",
          }}
          isAdmin={false}
          onDisconnect={jest.fn()}
          disconnecting={false}
        />,
      );
      expect(screen.getByText("Open Jira")).toBeInTheDocument();
    });

    it("renders Disconnect button for admins", () => {
      render(
        <ConnectedActions
          jiraSettings={{ org_configured: true }}
          isAdmin={true}
          onDisconnect={jest.fn()}
          disconnecting={false}
        />,
      );
      expect(screen.getByText("Disconnect")).toBeInTheDocument();
    });

    it("does not render Disconnect button for non-admins", () => {
      render(
        <ConnectedActions
          jiraSettings={{ org_configured: true }}
          isAdmin={false}
          onDisconnect={jest.fn()}
          disconnecting={false}
        />,
      );
      expect(screen.queryByText("Disconnect")).not.toBeInTheDocument();
    });

    it("calls onDisconnect when clicked", () => {
      const onDisconnect = jest.fn();
      render(
        <ConnectedActions
          jiraSettings={{ org_configured: true }}
          isAdmin={true}
          onDisconnect={onDisconnect}
          disconnecting={false}
        />,
      );
      fireEvent.click(screen.getByText("Disconnect"));
      expect(onDisconnect).toHaveBeenCalled();
    });
  });

  describe("ConnectButton", () => {
    it("renders Connect with Jira text when not connecting", () => {
      render(<ConnectButton connecting={false} onClick={jest.fn()} />);
      expect(screen.getByText("Connect with Jira")).toBeInTheDocument();
    });

    it("renders Connecting... text when connecting", () => {
      render(<ConnectButton connecting={true} onClick={jest.fn()} />);
      expect(screen.getByText("Connecting...")).toBeInTheDocument();
    });

    it("calls onClick when clicked", () => {
      const onClick = jest.fn();
      render(<ConnectButton connecting={false} onClick={onClick} />);
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).toHaveBeenCalled();
    });

    it("is disabled when connecting", () => {
      render(<ConnectButton connecting={true} onClick={jest.fn()} />);
      expect(screen.getByRole("button")).toBeDisabled();
    });
  });

  describe("UserMappingHeader", () => {
    it("renders Auto-match button", () => {
      render(
        <UserMappingHeader
          onAutoMatch={jest.fn()}
          autoMatchLoading={false}
          onRefresh={jest.fn()}
          refreshLoading={false}
        />,
      );
      expect(screen.getByText("Auto-match by email")).toBeInTheDocument();
    });

    it("shows Matching... when loading", () => {
      render(
        <UserMappingHeader
          onAutoMatch={jest.fn()}
          autoMatchLoading={true}
          onRefresh={jest.fn()}
          refreshLoading={false}
        />,
      );
      expect(screen.getByText("Matching...")).toBeInTheDocument();
    });

    it("calls onAutoMatch when clicked", () => {
      const onAutoMatch = jest.fn();
      render(
        <UserMappingHeader
          onAutoMatch={onAutoMatch}
          autoMatchLoading={false}
          onRefresh={jest.fn()}
          refreshLoading={false}
        />,
      );
      fireEvent.click(screen.getByText("Auto-match by email"));
      expect(onAutoMatch).toHaveBeenCalled();
    });

    it("calls onRefresh when refresh button clicked", () => {
      const onRefresh = jest.fn();
      const { container } = render(
        <UserMappingHeader
          onAutoMatch={jest.fn()}
          autoMatchLoading={false}
          onRefresh={onRefresh}
          refreshLoading={false}
        />,
      );
      const buttons = container.querySelectorAll("button");
      fireEvent.click(buttons[1]);
      expect(onRefresh).toHaveBeenCalled();
    });
  });

  describe("SearchInput", () => {
    it("renders input with placeholder", () => {
      render(
        <SearchInput
          value=""
          onChange={jest.fn()}
          placeholder="Search here..."
        />,
      );
      expect(screen.getByPlaceholderText("Search here...")).toBeInTheDocument();
    });

    it("calls onChange when typing", () => {
      const onChange = jest.fn();
      render(
        <SearchInput value="" onChange={onChange} placeholder="Search..." />,
      );
      fireEvent.change(screen.getByPlaceholderText("Search..."), {
        target: { value: "test" },
      });
      expect(onChange).toHaveBeenCalledWith("test");
    });

    it("displays current value", () => {
      render(
        <SearchInput
          value="current value"
          onChange={jest.fn()}
          placeholder="Search..."
        />,
      );
      expect(screen.getByDisplayValue("current value")).toBeInTheDocument();
    });
  });

  describe("JiraUserRow", () => {
    const mockJiraUser = {
      account_id: "jira-123",
      display_name: "John Doe",
      email: "john@example.com",
      avatar_url: "https://example.com/avatar.jpg",
      mapped_user_id: null,
      mapped_user: null,
    };

    const mockUnmappedEmployees = [
      {
        id: 1,
        auth0_id: "auth0|1",
        email: "alice@example.com",
        first_name: "Alice",
        last_name: "Smith",
        role: "employee" as const,
        title: "Engineer",
        department: "Engineering",
        squads: [],
        is_active: true,
        created_at: "2024-01-01",
        updated_at: "2024-01-01",
      },
    ];

    it("renders Jira user display name", () => {
      render(
        <JiraUserRow
          jiraUser={mockJiraUser}
          unmappedEmployees={mockUnmappedEmployees}
          onUpdateMapping={jest.fn()}
        />,
      );
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    it("renders email when available", () => {
      render(
        <JiraUserRow
          jiraUser={mockJiraUser}
          unmappedEmployees={mockUnmappedEmployees}
          onUpdateMapping={jest.fn()}
        />,
      );
      expect(screen.getByText("john@example.com")).toBeInTheDocument();
    });

    it("renders select dropdown for unmapped users", () => {
      render(
        <JiraUserRow
          jiraUser={mockJiraUser}
          unmappedEmployees={mockUnmappedEmployees}
          onUpdateMapping={jest.fn()}
        />,
      );
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    it("renders mapped user badge when mapped", () => {
      const mappedJiraUser = {
        ...mockJiraUser,
        mapped_user_id: 1,
        mapped_user: {
          id: 1,
          first_name: "Alice",
          last_name: "Smith",
        },
      };
      render(
        <JiraUserRow
          jiraUser={mappedJiraUser}
          unmappedEmployees={[]}
          onUpdateMapping={jest.fn()}
        />,
      );
      expect(screen.getByText("Alice Smith")).toBeInTheDocument();
      expect(screen.getByText("Remove")).toBeInTheDocument();
    });

    it("calls onUpdateMapping when selecting employee", () => {
      const onUpdateMapping = jest.fn();
      render(
        <JiraUserRow
          jiraUser={mockJiraUser}
          unmappedEmployees={mockUnmappedEmployees}
          onUpdateMapping={onUpdateMapping}
        />,
      );
      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "1" },
      });
      expect(onUpdateMapping).toHaveBeenCalledWith(1, "jira-123");
    });
  });

  describe("UsersIcon", () => {
    it("renders SVG icon", () => {
      const { container } = render(<UsersIcon />);
      expect(container.querySelector("svg")).toBeInTheDocument();
    });
  });
});
