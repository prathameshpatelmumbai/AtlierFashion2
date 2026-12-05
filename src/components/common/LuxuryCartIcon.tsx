import React from "react";

interface LuxuryCartIconProps {
  className?: string;
  strokeWidth?: number;
  variant?: "cart" | "add";
}

export const LuxuryCartIcon: React.FC<LuxuryCartIconProps> = ({
  className = "w-4 h-4",
  strokeWidth = 1.65,
  variant = "cart",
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
        {/* Crisp architectural '+' emblem poised cleanly above the cart mouth */}
        <path d="M13.4 2.75v3.7M11.55 4.6h3.7" strokeWidth={strokeWidth + 0.15} />
        {/* Sculpted handle & chamfered atelier carriage frame */}
        <path d="M2.2 5.2h2.05a1.25 1.25 0 0 1 1.21.95l2.12 8.4a1.45 1.45 0 0 0 1.4 1.1h8.55a1.45 1.45 0 0 0 1.4-1.05l1.62-5.4a.85.85 0 0 0-.82-1.1H6.05" />
        {/* Delicate couture trim rail inside carriage */}
        <path d="M8.6 11.95h9.65" strokeOpacity="0.55" strokeWidth={Math.max(1, strokeWidth - 0.35)} />
        {/* Concentric precision jeweler caster wheels */}
        <circle cx="9.6" cy="19.6" r="1.45" />
        <circle cx="17.2" cy="19.6" r="1.45" />
        <circle cx="9.6" cy="19.6" r="0.38" fill="currentColor" stroke="none" />
        <circle cx="17.2" cy="19.6" r="0.38" fill="currentColor" stroke="none" />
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
      {/* Sculpted handle & chamfered atelier carriage frame */}
      <path d="M2.25 4.2h2.2a1.25 1.25 0 0 1 1.21.95L7.85 14a1.45 1.45 0 0 0 1.4 1.1h8.6a1.45 1.45 0 0 0 1.4-1.06l1.7-5.85a.85.85 0 0 0-.82-1.09H6.2" />
      {/* Delicate couture trim rail inside carriage */}
      <path d="M8.75 11.2h9.9" strokeOpacity="0.55" strokeWidth={Math.max(1, strokeWidth - 0.35)} />
      {/* Concentric precision jeweler caster wheels */}
      <circle cx="9.75" cy="19.35" r="1.45" />
      <circle cx="17.35" cy="19.35" r="1.45" />
      <circle cx="9.75" cy="19.35" r="0.38" fill="currentColor" stroke="none" />
      <circle cx="17.35" cy="19.35" r="0.38" fill="currentColor" stroke="none" />
    </svg>
  );
};
