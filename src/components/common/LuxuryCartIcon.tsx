import React from "react";

interface LuxuryCartIconProps {
  className?: string;
  strokeWidth?: number;
}

export const LuxuryCartIcon: React.FC<LuxuryCartIconProps> = ({
  className = "w-4 h-4",
  strokeWidth = 1.65,
}) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Sculpted boutique handle & chassis */}
      <path d="M2.5 3.5h2.7a1 1 0 0 1 .97.76L7.6 10.5m0 0h11.35a1.1 1.1 0 0 1 1.07 1.35l-1.15 4.85a1.2 1.2 0 0 1-1.17.92H8.4a1.2 1.2 0 0 1-1.17-.95L5.6 9.5" />
      {/* Delicate luxury basket detail line */}
      <path d="M9.5 13.75h7.6" opacity="0.65" />
      {/* Balanced wheels */}
      <circle cx="9.25" cy="20.25" r="1.35" />
      <circle cx="17.5" cy="20.25" r="1.35" />
    </svg>
  );
};
