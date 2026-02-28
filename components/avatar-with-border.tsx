"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { getAvatarBorder, getAllBorderKeyframes } from "./avatar-borders";

interface AvatarWithBorderProps {
  src: string | null | undefined;
  alt?: string;
  /** The avatar diameter in px (before border padding). Defaults to 40. */
  size?: number;
  /** The border decoration ID from the database */
  borderId?: string | null;
  /** Extra class names on the outermost wrapper */
  className?: string;
  /** Fallback text when no image (defaults to "??") */
  fallback?: string;
}

/**
 * Renders a user avatar with an optional animated border decoration.
 *
 * Usage:
 * ```tsx
 * <AvatarWithBorder src={user.user_pfp} borderId={user.avatar_border} size={40} />
 * ```
 */
export default function AvatarWithBorder({
  src,
  alt = "User Profile",
  size = 40,
  borderId,
  className = "",
  fallback = "??",
}: AvatarWithBorderProps) {
  const border = useMemo(() => getAvatarBorder(borderId), [borderId]);
  const wrapperStyle = useMemo(() => border.getWrapperStyle(size), [border, size]);
  const hasBorder = border.id !== "none";
  const allKeyframes = useMemo(() => getAllBorderKeyframes(), []);

  // Tailwind sizing helpers — use static classes so JIT always includes them
  const sizeClass =
    size <= 32
      ? "w-8 h-8"
      : size <= 40
        ? "w-8 h-8 sm:w-10 sm:h-10"
        : size <= 48
          ? "w-12 h-12"
          : size <= 64
            ? "w-16 h-16"
            : size <= 80
              ? "w-20 h-20"
              : size <= 96
                ? "w-24 h-24"
                : "w-32 h-32";

  const textSize =
    size <= 32 ? "text-xs" : size <= 40 ? "text-sm sm:text-base" : "text-base";

  return (
    <>
      {/* Inject keyframes once */}
      <style dangerouslySetInnerHTML={{ __html: allKeyframes }} />

      {hasBorder ? (
        <div style={wrapperStyle} className={`flex-shrink-0 ${className}`}>
          <div
            className={`${sizeClass} rounded-full bg-foreground-hover flex items-center justify-center overflow-hidden`}
          >
            {src ? (
              <Image
                src={src}
                alt={alt}
                width={size}
                height={size}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className={`text-primary/80 font-semibold ${textSize}`}>
                {fallback}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className={`${sizeClass} rounded-full bg-foreground-hover flex items-center justify-center flex-shrink-0 ${className}`}>
          {src ? (
            <Image
              src={src}
              alt={alt}
              width={size}
              height={size}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <span className={`text-primary/80 font-semibold ${textSize}`}>
              {fallback}
            </span>
          )}
        </div>
      )}
    </>
  );
}
