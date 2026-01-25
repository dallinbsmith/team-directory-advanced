import {
  getStatusColor,
  getPriorityColor,
  getDueDateDiffDays,
  getDueDateInfo,
  getDueDateInfoCompact,
} from "../jira-utils";

describe("getStatusColor", () => {
  it("returns green for done status", () => {
    expect(getStatusColor("Done")).toContain("green");
  });

  it("returns green for complete status", () => {
    expect(getStatusColor("Complete")).toContain("green");
  });

  it("returns blue for in progress status", () => {
    expect(getStatusColor("In Progress")).toContain("blue");
  });

  it("returns blue for review status", () => {
    expect(getStatusColor("In Review")).toContain("blue");
  });

  it("returns gray for todo status (no space)", () => {
    expect(getStatusColor("Todo")).toContain("gray");
  });

  it("returns yellow for 'To Do' status with space (default)", () => {
    // "To Do" with space doesn't match "todo" substring
    expect(getStatusColor("To Do")).toContain("yellow");
  });

  it("returns gray for backlog status", () => {
    expect(getStatusColor("Backlog")).toContain("gray");
  });

  it("returns yellow for unknown status", () => {
    expect(getStatusColor("Unknown Status")).toContain("yellow");
  });

  it("is case insensitive", () => {
    expect(getStatusColor("DONE")).toContain("green");
    expect(getStatusColor("done")).toContain("green");
  });
});

describe("getPriorityColor", () => {
  it("returns red for highest priority", () => {
    expect(getPriorityColor("Highest")).toContain("red");
  });

  it("returns red for critical priority", () => {
    expect(getPriorityColor("Critical")).toContain("red");
  });

  it("returns orange for high priority", () => {
    expect(getPriorityColor("High")).toContain("orange");
  });

  it("returns yellow for medium priority", () => {
    expect(getPriorityColor("Medium")).toContain("yellow");
  });

  it("returns gray for low priority", () => {
    expect(getPriorityColor("Low")).toContain("gray");
  });

  it("is case insensitive", () => {
    expect(getPriorityColor("HIGH")).toContain("orange");
    expect(getPriorityColor("high")).toContain("orange");
  });
});

describe("getDueDateDiffDays", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2024-01-15T12:00:00Z"));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns positive number for future dates", () => {
    const futureDate = "2024-01-20";
    expect(getDueDateDiffDays(futureDate)).toBe(5);
  });

  it("returns negative number for past dates", () => {
    const pastDate = "2024-01-10";
    expect(getDueDateDiffDays(pastDate)).toBe(-5);
  });

  it("returns 0 or -0 for today", () => {
    const today = "2024-01-15";
    // Note: Math.ceil can return -0 depending on time of day
    const result = getDueDateDiffDays(today);
    expect(result === 0 || Object.is(result, -0)).toBe(true);
  });
});

describe("getDueDateInfo", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2024-01-15T12:00:00Z"));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns overdue info for past dates", () => {
    const info = getDueDateInfo("2024-01-10");
    expect(info.isOverdue).toBe(true);
    expect(info.isUrgent).toBe(true);
    expect(info.text).toContain("Overdue");
    expect(info.colorClass).toContain("red");
  });

  it("returns due today info", () => {
    const info = getDueDateInfo("2024-01-15");
    expect(info.isOverdue).toBe(false);
    expect(info.isUrgent).toBe(true);
    expect(info.text).toBe("Due today");
    expect(info.colorClass).toContain("orange");
  });

  it("returns due tomorrow info", () => {
    const info = getDueDateInfo("2024-01-16");
    expect(info.isOverdue).toBe(false);
    expect(info.isUrgent).toBe(true);
    expect(info.text).toBe("Due tomorrow");
    expect(info.colorClass).toContain("orange");
  });

  it("returns due in X days for dates within a week", () => {
    const info = getDueDateInfo("2024-01-20");
    expect(info.isOverdue).toBe(false);
    expect(info.isUrgent).toBe(false);
    expect(info.text).toBe("Due in 5 days");
    expect(info.colorClass).toContain("yellow");
  });

  it("returns formatted date for dates beyond a week", () => {
    const info = getDueDateInfo("2024-01-30");
    expect(info.isOverdue).toBe(false);
    expect(info.isUrgent).toBe(false);
    expect(info.colorClass).toContain("muted");
  });

  it("handles singular day correctly", () => {
    const info = getDueDateInfo("2024-01-14"); // 1 day overdue
    expect(info.text).toContain("1 day");
    expect(info.text).not.toContain("1 days");
  });
});

describe("getDueDateInfoCompact", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2024-01-15T12:00:00Z"));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns compact overdue format", () => {
    const info = getDueDateInfoCompact("2024-01-10");
    expect(info.text).toContain("Overdue");
    expect(info.text).toContain("5d");
    expect(info.colorClass).toContain("red");
  });

  it("returns compact due today format", () => {
    const info = getDueDateInfoCompact("2024-01-15");
    expect(info.text).toBe("Due today");
    expect(info.colorClass).toContain("orange");
  });

  it("returns compact tomorrow format", () => {
    const info = getDueDateInfoCompact("2024-01-16");
    expect(info.text).toBe("Tomorrow");
    expect(info.colorClass).toContain("orange");
  });

  it("returns compact in X days format", () => {
    const info = getDueDateInfoCompact("2024-01-20");
    expect(info.text).toBe("In 5d");
    expect(info.colorClass).toContain("yellow");
  });
});
