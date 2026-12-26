interface BrandMarkProps {
  size?: number;
}

/**
 * Original geometric mark for FinAssist AI.
 * Navy rounded frame with crisp monogram lines, teal verification node, and amber accent.
 */
export function BrandMark({ size = 32 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="8" fill="#14234B" />
      <path
        d="M9 21.5V10.5C9 9.94772 9.44772 9.5 10 9.5H20.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M9 16H17.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="21.5" cy="20.5" r="3" fill="#0D9488" />
      <circle cx="21.5" cy="9.5" r="2" fill="#F4A340" />
    </svg>
  );
}
