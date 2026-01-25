import React, { ReactNode } from "react";

export interface UserProfile {
  email?: string | null;
  email_verified?: boolean | null;
  name?: string | null;
  nickname?: string | null;
  picture?: string | null;
  sub?: string | null;
  updated_at?: string | null;
  org_id?: string | null;
  [key: string]: unknown;
}

export interface UserContext {
  user?: UserProfile;
  error?: Error;
  isLoading: boolean;
  checkSession: () => Promise<void>;
}

let mockState: UserContext = {
  user: undefined,
  error: undefined,
  isLoading: false,
  checkSession: jest.fn().mockResolvedValue(undefined),
};

export const useUser = jest.fn((): UserContext => mockState);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  return React.createElement(React.Fragment, null, children);
};

export const mockUser = (user: Partial<UserProfile> = {}) => {
  const defaultUser: UserProfile = {
    sub: "auth0|123456789",
    email: "test@example.com",
    email_verified: true,
    name: "Test User",
    nickname: "testuser",
    picture: "https://example.com/avatar.png",
    updated_at: new Date().toISOString(),
  };

  mockState = {
    user: { ...defaultUser, ...user },
    error: undefined,
    isLoading: false,
    checkSession: jest.fn().mockResolvedValue(undefined),
  };

  (useUser as jest.Mock).mockReturnValue(mockState);
  return mockState;
};

export const mockAuthLoading = () => {
  mockState = {
    user: undefined,
    error: undefined,
    isLoading: true,
    checkSession: jest.fn().mockResolvedValue(undefined),
  };

  (useUser as jest.Mock).mockReturnValue(mockState);
  return mockState;
};

export const mockUnauthenticated = () => {
  mockState = {
    user: undefined,
    error: undefined,
    isLoading: false,
    checkSession: jest.fn().mockResolvedValue(undefined),
  };

  (useUser as jest.Mock).mockReturnValue(mockState);
  return mockState;
};

export const mockAuthError = (message = "Authentication failed") => {
  mockState = {
    user: undefined,
    error: new Error(message),
    isLoading: false,
    checkSession: jest.fn().mockResolvedValue(undefined),
  };

  (useUser as jest.Mock).mockReturnValue(mockState);
  return mockState;
};

export const resetAuthMocks = () => {
  mockState = {
    user: undefined,
    error: undefined,
    isLoading: false,
    checkSession: jest.fn().mockResolvedValue(undefined),
  };

  (useUser as jest.Mock).mockClear();
  (useUser as jest.Mock).mockReturnValue(mockState);
};
