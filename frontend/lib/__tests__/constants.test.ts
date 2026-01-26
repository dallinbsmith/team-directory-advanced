import {
  PAGINATION,
  JIRA_LIMITS,
  STALE_TIMES,
  GC_TIMES,
  CALENDAR_COLORS,
  UI,
  ANIMATION,
  TOKEN,
  asyncNoop,
} from "../constants";

describe("constants", () => {
  describe("PAGINATION", () => {
    it("has DEFAULT value", () => {
      expect(PAGINATION.DEFAULT).toBe(10);
    });

    it("has SQUADS value", () => {
      expect(PAGINATION.SQUADS).toBe(6);
    });

    it("has TIME_OFF value", () => {
      expect(PAGINATION.TIME_OFF).toBe(4);
    });

    it("has TEAM_MEMBERS value", () => {
      expect(PAGINATION.TEAM_MEMBERS).toBe(8);
    });
  });

  describe("JIRA_LIMITS", () => {
    it("has TASKS_DEFAULT value", () => {
      expect(JIRA_LIMITS.TASKS_DEFAULT).toBe(50);
    });

    it("has TASKS_COMPACT value", () => {
      expect(JIRA_LIMITS.TASKS_COMPACT).toBe(5);
    });

    it("has TEAM_TASKS_DEFAULT value", () => {
      expect(JIRA_LIMITS.TEAM_TASKS_DEFAULT).toBe(20);
    });

    it("has TEAM_TASKS_COMPACT value", () => {
      expect(JIRA_LIMITS.TEAM_TASKS_COMPACT).toBe(5);
    });

    it("has EPICS_DEFAULT value", () => {
      expect(JIRA_LIMITS.EPICS_DEFAULT).toBe(100);
    });
  });

  describe("STALE_TIMES", () => {
    it("has STANDARD value (5 minutes)", () => {
      expect(STALE_TIMES.STANDARD).toBe(5 * 60 * 1000);
    });

    it("has SHORT value (1 minute)", () => {
      expect(STALE_TIMES.SHORT).toBe(1 * 60 * 1000);
    });

    it("has LONG value (15 minutes)", () => {
      expect(STALE_TIMES.LONG).toBe(15 * 60 * 1000);
    });
  });

  describe("GC_TIMES", () => {
    it("has STANDARD value (30 minutes)", () => {
      expect(GC_TIMES.STANDARD).toBe(30 * 60 * 1000);
    });
  });

  describe("CALENDAR_COLORS", () => {
    describe("EVENT_TYPES", () => {
      it("has epic color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPES.epic).toBe("#6366f1");
      });

      it("has jira color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPES.jira).toBe("#0052cc");
      });

      it("has task color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPES.task).toBe("#059669");
      });

      it("has meeting color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPES.meeting).toBe("#7c3aed");
      });

      it("has time_off color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPES.time_off).toBe("#d97706");
      });
    });

    it("has PENDING_TIME_OFF color", () => {
      expect(CALENDAR_COLORS.PENDING_TIME_OFF).toBe("#92400e");
    });

    it("has DEFAULT color", () => {
      expect(CALENDAR_COLORS.DEFAULT).toBe("#3b82f6");
    });

    describe("EVENT_TYPE_HOVER", () => {
      it("has epic hover color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPE_HOVER.epic).toBe("#818cf8");
      });

      it("has jira hover color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPE_HOVER.jira).toBe("#2684ff");
      });

      it("has task hover color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPE_HOVER.task).toBe("#34d399");
      });

      it("has meeting hover color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPE_HOVER.meeting).toBe("#a78bfa");
      });

      it("has time_off hover color", () => {
        expect(CALENDAR_COLORS.EVENT_TYPE_HOVER.time_off).toBe("#fbbf24");
      });
    });
  });

  describe("UI", () => {
    it("has APPROACHING_DAYS_THRESHOLD value", () => {
      expect(UI.APPROACHING_DAYS_THRESHOLD).toBe(7);
    });

    it("has STAGGER_DELAY value", () => {
      expect(UI.STAGGER_DELAY).toBe(100);
    });
  });

  describe("ANIMATION", () => {
    it("has COUNT_DURATION_MS value", () => {
      expect(ANIMATION.COUNT_DURATION_MS).toBe(1000);
    });

    it("has COUNT_STEPS value", () => {
      expect(ANIMATION.COUNT_STEPS).toBe(30);
    });
  });

  describe("TOKEN", () => {
    it("has EXPIRY_BUFFER_MS value (1 minute)", () => {
      expect(TOKEN.EXPIRY_BUFFER_MS).toBe(60 * 1000);
    });

    it("has DEFAULT_EXPIRY_SECONDS value (1 hour)", () => {
      expect(TOKEN.DEFAULT_EXPIRY_SECONDS).toBe(3600);
    });
  });

  describe("asyncNoop", () => {
    it("is an async function", () => {
      expect(asyncNoop).toBeInstanceOf(Function);
    });

    it("returns a promise", () => {
      expect(asyncNoop()).toBeInstanceOf(Promise);
    });

    it("resolves to undefined", async () => {
      const result = await asyncNoop();
      expect(result).toBeUndefined();
    });
  });
});
