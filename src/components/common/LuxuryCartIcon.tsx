import React from "react";

interface LuxuryCartIconProps {
  className?: string;
  strokeWidth?: number;
  variant?: "bag" | "add";
}

export const LuxuryCartIcon: React.FC<LuxuryCartIconProps> = ({
  className = "w-4 h-4",
  strokeWidth = 1.55,
  variant = "bag",
}) => {
  if (variant === "add") {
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
        {/* Twin rolled saddle-stitched couture handles */}
        <path d="M8.1 8V6.15a3.4 3.4 0 0 1 6.8 0V8" />
        {/* Structured trapezoid maison atelier handbag */}
        <path d="M4.85 8.5h13.3l.95 10.1a1.85 1.85 0 0 1-1.84 2.02H5.74a1.85 1.85 0 0 1-1.84-2.02l.95-10.1Z" />
        {/* Delicate horizontal Kelly flap belt */}
        <path d="M4.55 11.95h13.9" strokeOpacity="0.5" strokeWidth={Math.max(1, strokeWidth - 0.35)} />
        {/* Signature faceted diamond jewel turnlock clasp */}
        <path d="M11.5 10.25L12.85 11.95L11.5 13.65L10.15 11.95Z" fill="currentColor" stroke="none" />
        {/* Crisp Atelier '+' Add badge at top-right */}
        <circle cx="18.75" cy="5.4" r="3.1" fill="currentColor" stroke="none" opacity="0.16" />
        <path d="M18.75 3.65v3.5M17 5.4h3.5" strokeWidth={strokeWidth + 0.15} />
      </svg>
    );
  }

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
      {/* Twin rolled saddle-stitched couture handles */}
      <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
      {/* Structured trapezoid maison atelier handbag */}
      <path d="M5.1 8.5h13.8l1.02 10.1a1.85 1.85 0 0 1-1.84 2.02H5.92a1.85 1.85 0 0 1-1.84-2.02L5.1 8.5Z" />
      {/* Delicate horizontal Kelly flap belt */}
      <path d="M4.85 11.95h14.3" strokeOpacity="0.5" strokeWidth={Math.max(1, strokeWidth - 0.35)} />
      {/* Signature faceted diamond jewel turnlock clasp */}
      <path d="M12 10.25L13.35 11.95L12 13.65L10.65 11.95Z" fill="currentColor" stroke="none" />
    </svg>
  );
};
