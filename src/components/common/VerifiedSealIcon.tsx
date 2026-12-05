import React from "react";

interface VerifiedSealIconProps {
  className?: string;
  title?: string;
}

/**
 * Royal-blue 10-scallop verified seal badge with crisp white checkmark.
 */
export const VerifiedSealIcon: React.FC<VerifiedSealIconProps> = ({
  className = "w-4 h-4",
  title = "Verified Atelier Piece",
}) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-label={title}
      role="img"
    >
      <title>{title}</title>
      <path
        d="M 14.78 3.44 Q 18.91 2.49 19.28 6.71 Q 23.17 8.37 21.00 12.00 Q 23.17 15.63 19.28 17.29 Q 18.91 21.51 14.78 20.56 Q 12.00 23.75 9.22 20.56 Q 5.09 21.51 4.72 17.29 Q 0.83 15.63 3.00 12.00 Q 0.83 8.37 4.72 6.71 Q 5.09 2.49 9.22 3.44 Q 12.00 0.25 14.78 3.44 Z"
        fill="#167BFF"
      />
      <path
        d="M 8.2 12.3 L 10.75 14.85 L 15.85 9.2"
        stroke="#FFFFFF"
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * Deterministic selection (~50% spread) so verified badges appear organically
 * across featured product cards without SSR/hydration mismatch.
 */
export const isVerifiedFeaturedProduct = (id: string): boolean => {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash % 5 === 0 || hash % 5 === 2 || hash % 7 === 1;
};
