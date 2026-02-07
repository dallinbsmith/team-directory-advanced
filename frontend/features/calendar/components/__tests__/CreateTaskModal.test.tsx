import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CreateTaskModal from "../CreateTaskModal";
import { User, Squad } from "@/lib/types/user";

const mockAllUsers: User[] = [
  {
    id: 1,
    auth0_id: "auth0|1",
    email: "user1@example.com",
    first_name: "John",
    last_name: "Doe",
    role: "employee",
    title: "Engineer",
    department: "Engineering",
    squads: [],
    is_active: true,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
  {
    id: 2,
    auth0_id: "auth0|2",
    email: "user2@example.com",
    first_name: "Jane",
    last_name: "Smith",
    role: "employee",
    title: "Designer",
    department: "Design",
    squads: [],
    is_active: true,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
];

const mockSquads: Squad[] = [
  { id: 1, name: "Frontend Team" },
  { id: 2, name: "Backend Team" },
];

const mockDepartments = ["Engineering", "Design", "Product"];

jest.mock("@/providers/OrganizationProvider", () => ({
  useOrganization: () => ({
    allUsers: mockAllUsers,
    squads: mockSquads,
    departments: mockDepartments,
    allUsersLoading: false,
  }),
}));

const mockUseCurrentUser = jest.fn();
jest.mock("@/providers/CurrentUserProvider", () => ({
  useCurrentUser: () => mockUseCurrentUser(),
}));

const mockCreateTaskAction = jest.fn();
jest.mock("../../../calendar/actions", () => ({
  createTaskAction: (req: unknown) => mockCreateTaskAction(req),
}));

describe("CreateTaskModal", () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    onCreated: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseCurrentUser.mockReturnValue({
      currentUser: mockAllUsers[0],
      loading: false,
    });
    mockCreateTaskAction.mockResolvedValue({ success: true });
  });

  it("renders modal when open", () => {
    render(<CreateTaskModal {...defaultProps} />);
    expect(
      screen.getByRole("heading", { name: "Create Task" }),
    ).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    render(<CreateTaskModal {...defaultProps} isOpen={false} />);
    expect(screen.queryByText("Create Task")).not.toBeInTheDocument();
  });

  it("shows validation error when submitting empty form", async () => {
    render(<CreateTaskModal {...defaultProps} />);

    const submitButton = screen.getByRole("button", { name: /create task/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument();
    });
  });

  it("calls createTaskAction with correct data on submit", async () => {
    render(<CreateTaskModal {...defaultProps} />);

    const titleInput = screen.getByLabelText(/title/i);
    await userEvent.type(titleInput, "Test Task");

    const submitButton = screen.getByRole("button", { name: /create task/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreateTaskAction).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Test Task",
        }),
      );
    });
  });

  it("calls onCreated and onClose after successful submission", async () => {
    render(<CreateTaskModal {...defaultProps} />);

    const titleInput = screen.getByLabelText(/title/i);
    await userEvent.type(titleInput, "Test Task");

    const submitButton = screen.getByRole("button", { name: /create task/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(defaultProps.onCreated).toHaveBeenCalled();
      expect(defaultProps.onClose).toHaveBeenCalled();
    });
  });

  it("shows error message on failed submission", async () => {
    mockCreateTaskAction.mockResolvedValue({
      success: false,
      error: "Failed to create task",
    });

    render(<CreateTaskModal {...defaultProps} />);

    const titleInput = screen.getByLabelText(/title/i);
    await userEvent.type(titleInput, "Test Task");

    const submitButton = screen.getByRole("button", { name: /create task/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/failed to create task/i)).toBeInTheDocument();
    });
  });

  it("allows selecting assignment type", async () => {
    mockUseCurrentUser.mockReturnValue({
      currentUser: mockAllUsers[0],
      loading: false,
      effectiveIsSupervisorOrAdmin: true,
    });
    render(<CreateTaskModal {...defaultProps} />);

    const userButton = screen.getByRole("button", { name: /^user$/i });
    const squadButton = screen.getByRole("button", { name: /^squad$/i });
    const deptButton = screen.getByRole("button", { name: /^department$/i });

    expect(userButton).toBeInTheDocument();
    expect(squadButton).toBeInTheDocument();
    expect(deptButton).toBeInTheDocument();

    await userEvent.click(squadButton);
    expect(squadButton).toHaveClass("bg-primary-600");
  });

  it("resets form when modal is closed via close button", async () => {
    const onClose = jest.fn();
    const { rerender } = render(
      <CreateTaskModal {...defaultProps} onClose={onClose} />,
    );

    const titleInput = screen.getByLabelText(/title/i);
    await userEvent.type(titleInput, "Test Task");

    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    await userEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();

    rerender(<CreateTaskModal {...defaultProps} onClose={onClose} />);

    const newTitleInput = screen.getByLabelText(/title/i);
    expect(newTitleInput).toHaveValue("");
  });
});
