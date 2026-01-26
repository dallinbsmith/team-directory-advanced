"use client";

import { ReactNode } from "react";
import Link from "next/link";
import {
  Mail,
  Shield,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  LogIn,
  ArrowRight,
} from "lucide-react";

export const PageWrapper = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
    <div className="max-w-md w-full mx-4">{children}</div>
  </div>
);

export const Card = ({
  children,
  centered = false,
}: {
  children: ReactNode;
  centered?: boolean;
}) => (
  <div className={`bg-white shadow-xl p-8 ${centered ? "text-center" : ""}`}>
    {children}
  </div>
);

export const IconCircle = ({
  icon: Icon,
  variant,
}: {
  icon: typeof CheckCircle;
  variant: "primary" | "success" | "error" | "gray";
}) => {
  const styles = {
    primary: "bg-primary-100 text-primary-600",
    success: "bg-green-100 text-green-600",
    error: "bg-red-100 text-red-600",
    gray: "bg-gray-200 text-gray-600",
  };

  return (
    <div
      className={`w-16 h-16 flex items-center justify-center mx-auto mb-4 ${styles[variant]}`}
    >
      <Icon className="w-8 h-8" />
    </div>
  );
};

export const SmallIconCircle = ({ icon: Icon }: { icon: typeof Mail }) => (
  <div className="w-10 h-10 bg-gray-200 flex items-center justify-center">
    <Icon className="w-5 h-5 text-gray-600" />
  </div>
);

export const Spinner = ({ size = "lg" }: { size?: "sm" | "lg" }) => {
  const sizeClass = size === "lg" ? "h-12 w-12" : "h-8 w-8";
  return (
    <div
      className={`animate-spin ${sizeClass} border-b-2 border-primary-600 mx-auto`}
    />
  );
};

const getRoleStyles = (role: string) =>
  role === "admin"
    ? "bg-purple-100 text-purple-700 border-purple-200"
    : "bg-blue-100 text-blue-700 border-blue-200";

const RoleIcon = ({ role }: { role: string }) =>
  role === "admin" ? (
    <Shield className="w-5 h-5" />
  ) : (
    <Users className="w-5 h-5" />
  );

type InvitationInfoProps = {
  email: string;
  role: string;
  expiresAt?: string;
  showExpiry?: boolean;
};

export const InvitationInfo = ({
  email,
  role,
  expiresAt,
  showExpiry = false,
}: InvitationInfoProps) => (
  <div className="bg-gray-50 p-4 mb-6">
    <div className={`flex items-center gap-3 ${showExpiry ? "mb-3" : ""}`}>
      <SmallIconCircle icon={Mail} />
      <div>
        <p className="font-medium text-gray-900">{email}</p>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium border ${getRoleStyles(role)}`}
        >
          <RoleIcon role={role} />
          {role}
        </span>
      </div>
    </div>
    {showExpiry && (
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Clock className="w-4 h-4" />
        <span>
          Expires{" "}
          {expiresAt ? new Date(expiresAt).toLocaleDateString() : "soon"}
        </span>
      </div>
    )}
  </div>
);

export const ErrorMessage = ({ message }: { message: string }) => (
  <div className="bg-red-50 border border-red-200 p-4 mb-6">
    <div className="flex items-center gap-2">
      <AlertCircle className="w-5 h-5 text-red-600" />
      <p className="text-red-700">{message}</p>
    </div>
  </div>
);

export const PrimaryButton = ({
  children,
  type = "button",
  onClick,
  href,
}: {
  children: ReactNode;
  type?: "button" | "submit";
  onClick?: () => void;
  href?: string;
}) => {
  const className =
    "flex items-center justify-center gap-2 w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 transition-colors";

  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={className}>
      {children}
    </button>
  );
};

export const LoadingStep = () => (
  <PageWrapper>
    <Spinner />
  </PageWrapper>
);

export const InvalidStep = ({ error }: { error: string }) => (
  <PageWrapper>
    <Card centered>
      <IconCircle icon={XCircle} variant="error" />
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Invalid Invitation
      </h1>
      <p className="text-gray-600 mb-6">{error}</p>
      <PrimaryButton href="/login">
        Go to Login
        <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </Card>
  </PageWrapper>
);

type ValidStepProps = {
  email: string;
  role: string;
  expiresAt: string;
  token: string;
};

export const ValidStep = ({
  email,
  role,
  expiresAt,
  token,
}: ValidStepProps) => (
  <PageWrapper>
    <Card>
      <div className="text-center mb-8">
        <IconCircle icon={Mail} variant="primary" />
        <h1 className="text-2xl font-bold text-gray-900">
          You&apos;re Invited!
        </h1>
        <p className="text-gray-600 mt-2">
          You&apos;ve been invited to join the Manager Dashboard
        </p>
      </div>

      <InvitationInfo
        email={email}
        role={role}
        expiresAt={expiresAt}
        showExpiry
      />

      <PrimaryButton href={`/auth/login?returnTo=/invite/${token}`}>
        <LogIn className="w-5 h-5" />
        Sign up with Auth0
      </PrimaryButton>

      <p className="text-center text-sm text-gray-500 mt-4">
        Already have an account?{" "}
        <Link
          href={`/auth/login?returnTo=/invite/${token}`}
          className="text-primary-600 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </Card>
  </PageWrapper>
);

type AuthenticatedStepProps = {
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  error: string | null;
  onFirstNameChange: (value: string) => void;
  onLastNameChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
};

export const AuthenticatedStep = ({
  email,
  role,
  firstName,
  lastName,
  error,
  onFirstNameChange,
  onLastNameChange,
  onSubmit,
}: AuthenticatedStepProps) => (
  <PageWrapper>
    <Card>
      <div className="text-center mb-8">
        <IconCircle icon={CheckCircle} variant="success" />
        <h1 className="text-2xl font-bold text-gray-900">Almost There!</h1>
        <p className="text-gray-600 mt-2">
          Complete your profile to accept the invitation
        </p>
      </div>

      <InvitationInfo email={email} role={role} />

      {error && <ErrorMessage message={error} />}

      <form onSubmit={onSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            First Name
          </label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => onFirstNameChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Enter your first name"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Last Name
          </label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => onLastNameChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Enter your last name"
            required
          />
        </div>

        <PrimaryButton type="submit">
          Accept Invitation
          <ArrowRight className="w-4 h-4" />
        </PrimaryButton>
      </form>
    </Card>
  </PageWrapper>
);

export const CompletingStep = () => (
  <PageWrapper>
    <Card centered>
      <Spinner />
      <h1 className="text-2xl font-bold text-gray-900 mt-6">
        Setting up your account...
      </h1>
      <p className="text-gray-600 mt-2">
        Please wait while we complete your registration.
      </p>
    </Card>
  </PageWrapper>
);

export const SuccessStep = () => (
  <PageWrapper>
    <Card centered>
      <IconCircle icon={CheckCircle} variant="success" />
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome!</h1>
      <p className="text-gray-600 mb-6">
        Your account has been created successfully. Redirecting to dashboard...
      </p>
      <div className="animate-pulse flex justify-center">
        <div className="h-1 w-24 bg-primary-200" />
      </div>
    </Card>
  </PageWrapper>
);
