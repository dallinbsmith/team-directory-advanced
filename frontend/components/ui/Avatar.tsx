"use client";

import { useState, memo } from "react";
import Image from "next/image";
import { AvatarSize, AvatarSource, AvatarUrls, AvatarProps } from "@/lib/types";

export type {
  AvatarSize,
  AvatarSource,
  AvatarUrls,
  AvatarProps,
} from "@/lib/types";

const sizeClasses: Record<
  AvatarSize,
  { container: string; text: string; pixels: number }
> = {
  xs: { container: "w-6 h-6", text: "text-xs", pixels: 24 },
  sm: { container: "w-8 h-8", text: "text-xs", pixels: 32 },
  md: { container: "w-10 h-10", text: "text-sm", pixels: 40 },
  lg: { container: "w-14 h-14", text: "text-lg", pixels: 56 },
  xl: { container: "w-24 h-24", text: "text-3xl", pixels: 96 },
};

const FALLBACK_ORDER: AvatarSource[] = ["s3", "auth0", "jira", "initials"];

const getNextSource = (
  current: AvatarSource,
  urls: AvatarUrls,
): AvatarSource => {
  const currentIndex = FALLBACK_ORDER.indexOf(current);
  for (let i = currentIndex + 1; i < FALLBACK_ORDER.length; i++) {
    const source = FALLBACK_ORDER[i];
    if (source === "initials" || urls[source]) return source;
  }
  return "initials";
};

const getInitialSource = (urls: AvatarUrls): AvatarSource => {
  if (urls.s3) return "s3";
  if (urls.auth0) return "auth0";
  if (urls.jira) return "jira";
  return "initials";
};

const Avatar = memo(
  ({
    s3AvatarUrl,
    auth0AvatarUrl,
    jiraAvatarUrl,
    firstName,
    lastName,
    size = "md",
    className = "",
  }: AvatarProps) => {
    const urls: AvatarUrls = {
      s3: s3AvatarUrl,
      auth0: auth0AvatarUrl,
      jira: jiraAvatarUrl,
    };

    const [currentSource, setCurrentSource] = useState<AvatarSource>(() =>
      getInitialSource(urls),
    );

    const { container, text, pixels } = sizeClasses[size];
    const initials =
      `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

    const handleImageError = () => {
      const nextSource = getNextSource(currentSource, urls);
      setCurrentSource(nextSource);
    };

    const imageUrl = currentSource !== "initials" ? urls[currentSource] : null;

    if (!imageUrl) {
      return (
        <div
          className={`${container} flex-shrink-0 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center ${className}`}
        >
          <span className={`${text} font-bold text-white`}>{initials}</span>
        </div>
      );
    }

    return (
      <div
        className={`${container} flex-shrink-0 rounded-full relative overflow-hidden ${className}`}
      >
        <Image
          src={imageUrl}
          alt={`${firstName} ${lastName}`}
          width={pixels}
          height={pixels}
          className="object-cover w-full h-full rounded-full"
          onError={handleImageError}
        />
      </div>
    );
  },
);

Avatar.displayName = "Avatar";

export default Avatar;
