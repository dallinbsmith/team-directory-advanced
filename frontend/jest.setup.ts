import "@testing-library/jest-dom";

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
  revalidateTag: jest.fn(),
  unstable_cache: jest.fn((fn) => fn),
  unstable_noStore: jest.fn(),
}));

jest.mock("@auth0/nextjs-auth0/server", () => ({
  Auth0Client: jest.fn().mockImplementation(() => ({
    getSession: jest.fn().mockResolvedValue({
      user: { sub: "auth0|123", email: "test@example.com" },
    }),
    getAccessToken: jest.fn().mockResolvedValue({ accessToken: "mock-token" }),
  })),
}));

jest.mock("@/lib/auth-wrapper", () => ({
  auth0: {
    getSession: jest.fn().mockResolvedValue({
      user: { sub: "auth0|123", email: "test@example.com" },
    }),
    getAccessToken: jest.fn().mockResolvedValue({ accessToken: "mock-token" }),
  },
  isLocalDev: false,
}));

jest.mock("@/lib/server-fetch", () => ({
  serverFetch: jest.fn(),
  getToken: jest.fn().mockResolvedValue("mock-token"),
}));

jest.mock("@/lib/server-actions", () => ({
  authGet: jest.fn(),
  authPost: jest.fn(),
  authPut: jest.fn(),
  authPatch: jest.fn(),
  authDelete: jest.fn(),
  getAccessToken: jest.fn().mockResolvedValue("mock-token"),
  extractError: jest.fn().mockReturnValue("Error"),
}));

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

class MockResizeObserver {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

Object.defineProperty(window, "ResizeObserver", {
  writable: true,
  value: MockResizeObserver,
});

class MockIntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin: string = "";
  readonly thresholds: ReadonlyArray<number> = [];

  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
  takeRecords = jest.fn().mockReturnValue([]);
}

Object.defineProperty(window, "IntersectionObserver", {
  writable: true,
  value: MockIntersectionObserver,
});

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: jest.fn(),
});

global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(""),
    headers: new Headers(),
  } as Response),
);

const originalError = console.error;
beforeAll(() => {
  console.error = (...args: unknown[]) => {
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});

afterEach(() => {
  jest.clearAllMocks();
  (global.fetch as jest.Mock).mockClear();
});

const originalWarn = console.warn;
console.warn = (...args: unknown[]) => {
  const message = args[0]?.toString() || "";
  if (message.includes("React Query Devtools")) {
    return;
  }
  originalWarn.call(console, ...args);
};

jest.setTimeout(10000);
