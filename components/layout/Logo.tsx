export function Logo({ className }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
        <rect x="1" y="1" width="26" height="26" rx="7" fill="#2f3a33" />
        <rect x="6" y="6" width="16" height="3.2" rx="1" fill="#f3eee6" />
        <rect x="6" y="11.4" width="16" height="3.2" rx="1" fill="#f3eee6" opacity="0.45" />
        <rect x="6" y="16.8" width="16" height="3.2" rx="1" fill="#f3eee6" />
        <rect x="6" y="22" width="16" height="1.2" rx="0.6" fill="#a8834f" />
      </svg>
      <span className="font-serif text-[19px] leading-none tracking-tight text-ink">
        Lumen <span className="text-brass">&amp;</span> Line
      </span>
    </span>
  );
}
