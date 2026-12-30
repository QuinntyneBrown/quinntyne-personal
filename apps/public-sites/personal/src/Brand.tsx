import React from "react";
export function Mark({
  size = 32,
  color = "currentColor",
  accent,
}: {
  size?: number;
  color?: string;
  accent?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      style={{ flexShrink: 0 }}
      aria-hidden="true"
    >
      <path
        fill={color}
        d="M56.3 42.3A29 29 0 1 0 42.3 56.3L31 45A15 15 0 1 1 45 31Z"
      />
      <path fill={accent || color} d="M30 30H40L62 52V62H52L30 40Z" />
    </svg>
  );
}
