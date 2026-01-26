import { cn } from "../styles";

describe("cn utility", () => {
  it("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("handles conditional classes", () => {
    const isActive = true;
    expect(cn("base", isActive && "active")).toBe("base active");
  });

  it("handles false conditionals", () => {
    const isActive = false;
    expect(cn("base", isActive && "active")).toBe("base");
  });

  it("handles undefined values", () => {
    expect(cn("base", undefined, "end")).toBe("base end");
  });

  it("handles null values", () => {
    expect(cn("base", null, "end")).toBe("base end");
  });

  it("merges conflicting Tailwind classes", () => {
    expect(cn("p-4", "p-2")).toBe("p-2");
  });

  it("handles multiple conflicting classes", () => {
    expect(cn("p-4 m-2 bg-blue-500", "p-2 bg-red-500")).toBe(
      "m-2 p-2 bg-red-500",
    );
  });

  it("handles array of classes", () => {
    expect(cn(["foo", "bar"])).toBe("foo bar");
  });

  it("handles object syntax", () => {
    expect(cn({ foo: true, bar: false, baz: true })).toBe("foo baz");
  });

  it("handles empty input", () => {
    expect(cn()).toBe("");
  });

  it("handles whitespace-only strings", () => {
    expect(cn("  ", "foo")).toBe("foo");
  });
});
