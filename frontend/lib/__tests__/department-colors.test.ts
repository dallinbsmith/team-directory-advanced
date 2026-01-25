import {
  DEPARTMENT_COLORS,
  getDepartmentColors,
  getDepartmentBgColor,
  getDepartmentTextColor,
  getDepartmentBorderColor,
} from "../department-colors";

describe("DEPARTMENT_COLORS", () => {
  it("contains Engineering department", () => {
    expect(DEPARTMENT_COLORS.Engineering).toBeDefined();
    expect(DEPARTMENT_COLORS.Engineering.bg).toContain("blue");
  });

  it("contains Product department", () => {
    expect(DEPARTMENT_COLORS.Product).toBeDefined();
    expect(DEPARTMENT_COLORS.Product.bg).toContain("purple");
  });

  it("contains Design department", () => {
    expect(DEPARTMENT_COLORS.Design).toBeDefined();
    expect(DEPARTMENT_COLORS.Design.bg).toContain("pink");
  });

  it("contains Human Resources department with spaces", () => {
    expect(DEPARTMENT_COLORS["Human Resources"]).toBeDefined();
    expect(DEPARTMENT_COLORS["Human Resources"].bg).toContain("orange");
  });

  it("all departments have bg, text, and border properties", () => {
    Object.values(DEPARTMENT_COLORS).forEach((colors) => {
      expect(colors.bg).toBeDefined();
      expect(colors.text).toBeDefined();
      expect(colors.border).toBeDefined();
      expect(colors.bg).toMatch(/^bg-/);
      expect(colors.text).toMatch(/^text-/);
      expect(colors.border).toMatch(/^border-/);
    });
  });
});

describe("getDepartmentColors", () => {
  it("returns colors for known department", () => {
    const colors = getDepartmentColors("Engineering");
    expect(colors.bg).toBe("bg-blue-500");
    expect(colors.text).toBe("text-blue-500");
    expect(colors.border).toBe("border-blue-500");
  });

  it("returns default colors for unknown department", () => {
    const colors = getDepartmentColors("Unknown Department");
    expect(colors.bg).toBe("bg-gray-400");
    expect(colors.text).toBe("text-gray-400");
    expect(colors.border).toBe("border-gray-400");
  });

  it("returns default colors for empty string", () => {
    const colors = getDepartmentColors("");
    expect(colors.bg).toBe("bg-gray-400");
  });

  it("is case sensitive", () => {
    const upperColors = getDepartmentColors("ENGINEERING");
    const lowerColors = getDepartmentColors("engineering");
    expect(upperColors.bg).toBe("bg-gray-400"); // Not found
    expect(lowerColors.bg).toBe("bg-gray-400"); // Not found
  });
});

describe("getDepartmentBgColor", () => {
  it("returns bg color for known department", () => {
    expect(getDepartmentBgColor("Engineering")).toBe("bg-blue-500");
  });

  it("returns default bg color for unknown department", () => {
    expect(getDepartmentBgColor("Unknown")).toBe("bg-gray-400");
  });
});

describe("getDepartmentTextColor", () => {
  it("returns text color for known department", () => {
    expect(getDepartmentTextColor("Product")).toBe("text-purple-500");
  });

  it("returns default text color for unknown department", () => {
    expect(getDepartmentTextColor("Unknown")).toBe("text-gray-400");
  });
});

describe("getDepartmentBorderColor", () => {
  it("returns border color for known department", () => {
    expect(getDepartmentBorderColor("Design")).toBe("border-pink-500");
  });

  it("returns default border color for unknown department", () => {
    expect(getDepartmentBorderColor("Unknown")).toBe("border-gray-400");
  });
});
