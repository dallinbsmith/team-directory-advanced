import {
  pageHeader,
  pageTitle,
  pageSubtitle,
  sectionContainer,
  sectionHeader,
  iconBox,
  iconBoxLg,
  alertInfo,
  alertWarning,
  alertSuccess,
  alertError,
  emptyState,
  emptyStateCompact,
  cardBase,
  buttonPrimary,
  buttonSecondary,
  inputStyles,
  badgeRounded,
} from "../styles";

describe("Style Constants", () => {
  describe("Page Layout Styles", () => {
    it("pageHeader contains flex and responsive classes", () => {
      expect(pageHeader).toContain("flex");
      expect(pageHeader).toContain("sm:flex-row");
      expect(pageHeader).toContain("mb-8");
    });

    it("pageTitle contains text styling", () => {
      expect(pageTitle).toContain("text-2xl");
      expect(pageTitle).toContain("font-bold");
      expect(pageTitle).toContain("text-theme-text");
    });

    it("pageSubtitle contains muted text styling", () => {
      expect(pageSubtitle).toContain("text-theme-text-muted");
      expect(pageSubtitle).toContain("mt-1");
    });
  });

  describe("Section Styles", () => {
    it("sectionContainer includes cardBase styles", () => {
      expect(sectionContainer).toContain("bg-theme-surface");
      expect(sectionContainer).toContain("border-theme-border");
      expect(sectionContainer).toContain("p-4");
    });

    it("sectionHeader contains border and flex layout", () => {
      expect(sectionHeader).toContain("border-b");
      expect(sectionHeader).toContain("flex");
      expect(sectionHeader).toContain("justify-between");
    });
  });

  describe("Icon Box Styles", () => {
    it("iconBox has correct dimensions", () => {
      expect(iconBox).toContain("w-10");
      expect(iconBox).toContain("h-10");
      expect(iconBox).toContain("bg-theme-elevated");
    });

    it("iconBoxLg has larger dimensions", () => {
      expect(iconBoxLg).toContain("w-12");
      expect(iconBoxLg).toContain("h-12");
      expect(iconBoxLg).toContain("bg-theme-elevated");
    });
  });

  describe("Alert Styles", () => {
    it("alertInfo has blue color scheme", () => {
      expect(alertInfo).toContain("bg-blue-900/30");
      expect(alertInfo).toContain("border-blue-500/30");
      expect(alertInfo).toContain("text-blue-300");
    });

    it("alertWarning has yellow color scheme", () => {
      expect(alertWarning).toContain("bg-yellow-900/30");
      expect(alertWarning).toContain("border-yellow-500/30");
      expect(alertWarning).toContain("text-yellow-300");
    });

    it("alertSuccess has green color scheme", () => {
      expect(alertSuccess).toContain("bg-green-900/30");
      expect(alertSuccess).toContain("border-green-500/30");
      expect(alertSuccess).toContain("text-green-300");
    });

    it("alertError has red color scheme", () => {
      expect(alertError).toContain("bg-red-900/30");
      expect(alertError).toContain("border-red-500/30");
      expect(alertError).toContain("text-red-400");
    });

    it("all alerts share common base styles", () => {
      const alerts = [alertInfo, alertWarning, alertSuccess, alertError];
      alerts.forEach((alert) => {
        expect(alert).toContain("p-4");
        expect(alert).toContain("flex");
        expect(alert).toContain("items-start");
        expect(alert).toContain("gap-3");
      });
    });
  });

  describe("Empty State Styles", () => {
    it("emptyState has centered text and padding", () => {
      expect(emptyState).toContain("text-center");
      expect(emptyState).toContain("py-12");
      expect(emptyState).toContain("text-theme-text-muted");
    });

    it("emptyStateCompact has smaller padding", () => {
      expect(emptyStateCompact).toContain("text-center");
      expect(emptyStateCompact).toContain("py-8");
      expect(emptyStateCompact).toContain("text-theme-text-muted");
    });
  });

  describe("Card and Button Styles", () => {
    it("cardBase has surface background and border", () => {
      expect(cardBase).toContain("bg-theme-surface");
      expect(cardBase).toContain("border");
      expect(cardBase).toContain("border-theme-border");
    });

    it("buttonPrimary has primary colors", () => {
      expect(buttonPrimary).toContain("bg-primary-500");
      expect(buttonPrimary).toContain("text-white");
      expect(buttonPrimary).toContain("hover:bg-primary-600");
    });

    it("buttonSecondary has border styling", () => {
      expect(buttonSecondary).toContain("border");
      expect(buttonSecondary).toContain("border-theme-border");
      expect(buttonSecondary).toContain("text-theme-text");
    });
  });

  describe("Input Styles", () => {
    it("inputStyles has proper form styling", () => {
      expect(inputStyles).toContain("w-full");
      expect(inputStyles).toContain("px-3");
      expect(inputStyles).toContain("py-2");
      expect(inputStyles).toContain("border");
      expect(inputStyles).toContain("focus:ring-2");
    });
  });

  describe("Badge Styles", () => {
    it("badgeRounded has rounded corners", () => {
      expect(badgeRounded).toContain("rounded");
      expect(badgeRounded).toContain("px-2");
      expect(badgeRounded).toContain("text-xs");
    });
  });
});
