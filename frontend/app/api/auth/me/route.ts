import { NextRequest, NextResponse } from "next/server";
import { auth0 } from "@/lib/auth-wrapper";

export type AuthUser = {
  sub: string;
  email: string;
  name?: string;
  picture?: string | null;
  nickname?: string;
  email_verified?: boolean;
};

export type AuthSession = {
  user: AuthUser | null;
  isAuthenticated: boolean;
};

export const GET = async (
  request: NextRequest,
): Promise<NextResponse<AuthSession>> => {
  try {
    const session = await auth0.getSession(request);

    if (!session?.user) {
      return NextResponse.json({
        user: null,
        isAuthenticated: false,
      });
    }

    return NextResponse.json({
      user: {
        sub: session.user.sub,
        email: session.user.email ?? "",
        name: session.user.name,
        picture: session.user.picture,
        nickname: session.user.nickname,
        email_verified: session.user.email_verified,
      },
      isAuthenticated: true,
    });
  } catch (error) {
    console.error("Error getting auth session:", error);
    return NextResponse.json({
      user: null,
      isAuthenticated: false,
    });
  }
};
