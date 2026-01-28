"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { TIMEOUTS } from "@/lib/constants";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import {
  validateInvitation,
  acceptInvitation,
  ValidateInvitationResponse,
} from "@/app/(pages)/invitations/actions";
import { InviteStep } from "./types";
import {
  LoadingStep,
  InvalidStep,
  ValidStep,
  AuthenticatedStep,
  CompletingStep,
  SuccessStep,
} from "./utils/components";

const parseNameFromAuth = (name: string | undefined) => {
  if (!name) return { firstName: "", lastName: "" };
  const parts = name.split(" ");
  if (parts.length >= 2) {
    return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
  }
  return { firstName: name, lastName: "" };
};

const getInvalidError = (status: string) => {
  const errors: Record<string, string> = {
    accepted: "This invitation has already been used.",
    expired: "This invitation has expired.",
    revoked: "This invitation has been revoked.",
  };
  return errors[status] || "This invitation link is invalid or has expired.";
};

export const InvitePageClient = () => {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = params.token as string;
  const { user: authUser, isAuthenticated, isLoading: authLoading } = useAuth();

  const [step, setStep] = useState<InviteStep>("loading");
  const [invitation, setInvitation] =
    useState<ValidateInvitationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    if (!token) return;

    const validate = async () => {
      try {
        const inv = await validateInvitation(token);
        setInvitation(inv);

        if (!inv.valid) {
          setStep("invalid");
          setError(getInvalidError(inv.status));
        } else {
          setStep("valid");
        }
      } catch {
        setStep("invalid");
        setError("This invitation link is invalid or has expired.");
      }
    };

    validate();
  }, [token]);

  useEffect(() => {
    if (authLoading || step !== "valid" || !authUser) return;

    if (authUser.email === invitation?.email) {
      setStep("authenticated");
      const { firstName: first, lastName: last } = parseNameFromAuth(
        authUser.name,
      );
      setFirstName(first);
      setLastName(last);
    } else {
      setStep("invalid");
      setError(
        `This invitation was sent to ${invitation?.email}. Please sign in with that email address.`,
      );
    }
  }, [authUser, authLoading, step, invitation]);

  const handleAcceptInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser?.sub) return;

    setStep("completing");
    setError(null);

    try {
      await acceptInvitation(token, {
        auth0_id: authUser.sub,
        first_name: firstName,
        last_name: lastName,
      });
      setStep("success");
      queryClient.clear();
      setTimeout(() => router.push("/"), TIMEOUTS.REDIRECT_DELAY);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to accept invitation");
      setStep("authenticated");
    }
  };

  if (step === "loading" || authLoading) {
    return <LoadingStep />;
  }

  if (step === "invalid") {
    return <InvalidStep error={error || "Invalid invitation"} />;
  }

  if (step === "valid" && !isAuthenticated) {
    return (
      <ValidStep
        email={invitation?.email || ""}
        role={invitation?.role || ""}
        expiresAt={invitation?.expires_at || ""}
        token={token}
      />
    );
  }

  if (step === "authenticated") {
    return (
      <AuthenticatedStep
        email={invitation?.email || ""}
        role={invitation?.role || ""}
        firstName={firstName}
        lastName={lastName}
        error={error}
        onFirstNameChange={setFirstName}
        onLastNameChange={setLastName}
        onSubmit={handleAcceptInvitation}
      />
    );
  }

  if (step === "completing") {
    return <CompletingStep />;
  }

  if (step === "success") {
    return <SuccessStep />;
  }

  return null;
};
