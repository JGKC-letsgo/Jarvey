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
        <linearGradient id="jg" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b48ef5" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      {/* Rounded square base */}
      <rect width="28" height="28" rx="7" fill="url(#jg)" />
      {/* J stem — vertical bar */}
      <rect x="13" y="6" width="2.5" height="11" rx="1.25" fill="white" />
      {/* J top-right serif tick */}
      <rect x="13" y="6" width="5.5" height="2.5" rx="1.25" fill="white" />
      {/* J bottom curve — arc using path */}
      <path
        d="M15.5 17 C15.5 20.5 10 21.5 9 19"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Spark dot — top left accent */}
      <circle cx="8.5" cy="7.5" r="1.5" fill="white" fillOpacity="0.45" />
    </svg>
  );
}
