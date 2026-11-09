import React, { useEffect, useState } from "react";
import MuiAvatar, { type AvatarProps as MuiAvatarProps } from "@mui/material/Avatar";

export interface UserAvatarProps extends MuiAvatarProps {
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  firstName,
  lastName,
  name,
  src,
  alt,
  children,
  className,
  onError,
  ...rest
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [src]);

  const initials = (() => {
    if (children) return children;
    const first = (firstName || "").trim();
    const last = (lastName || "").trim();
    if (first || last) {
      return `${first.charAt(0).toUpperCase()}${last.charAt(0).toUpperCase()}` || "?";
    }
    if (name) {
      const parts = name.trim().split(/\s+/);
      return parts.slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("") || "?";
    }
    return "?";
  })();

  const computedAlt = alt || [firstName, lastName].filter(Boolean).join(" ") || name || "Avatar";

  if (!src || imageError) {
    return (
      <MuiAvatar
        className={`tw:bg-cyan-100 tw:text-[#0e7490] tw:text-sm tw:font-bold ${className ?? ""}`.trim()}
        alt={computedAlt}
        {...rest}
      >
        {initials}
      </MuiAvatar>
    );
  }

  return (
    <MuiAvatar
      className={`tw:bg-cyan-100 tw:text-[#0e7490] tw:text-sm tw:font-bold ${className ?? ""}`.trim()}
      src={src}
      alt={computedAlt}
      onError={(e) => {
        setImageError(true);
        onError?.(e);
      }}
      {...rest}
    >
      {initials}
    </MuiAvatar>
  );
};

export default UserAvatar;

