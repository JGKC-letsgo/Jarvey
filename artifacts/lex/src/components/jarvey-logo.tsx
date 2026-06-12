export function JarveyIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="jarvey-grad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c084fc" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="7" fill="url(#jarvey-grad)" />
      {/* Single clean J path: crossbar + stem + bottom curve */}
      <path
        d="M10.5 8.5h7M14.5 8.5V19a4 4 0 01-8 0"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Accent dot */}
      <circle cx="19.5" cy="19.5" r="2.2" fill="white" fillOpacity="0.9" />
    </svg>
  );
}
