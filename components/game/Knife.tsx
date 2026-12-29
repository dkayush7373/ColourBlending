export function Knife({ skin, tint }: { skin: number; tint: string }) {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute bottom-0 left-0 h-32 w-8 drop-shadow-lg"
      viewBox="0 0 32 128"
    >
      <defs>
        <linearGradient id="steel">
          <stop stopColor="#838990" />
          <stop offset=".4" stopColor="#fbfcff" />
          <stop offset=".56" stopColor="#d8dce4" />
          <stop offset="1" stopColor="#888b97" />
        </linearGradient>
      </defs>
      <path fill="url(#steel)" d="M13 42h6v25Q40 70 16 128Q-8 70 13 67Z" />
      <rect
        x="8"
        width="16"
        height="54"
        rx="8"
        fill={["#995532", "#302c33", "#ff6938", "#e7b84e"][skin]}
      />
      <rect x="11" y="5" width="4" height="37" rx="2" fill="#ffffff45" />
      <path fill="url(#steel)" d="M8 44h16v10H8Z" />
      <path fill={tint} d="M9 108q5 4 14 0l-7 20Z" />
    </svg>
  );
}
