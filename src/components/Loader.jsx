export function Spinner({ className = 'size-5' }) {
  return (
    <svg className={`animate-spin text-teal-500 ${className}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SkeletonLine({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-ink-900/[0.07] ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-ink-900/[0.06] bg-paper-card p-5 space-y-3">
      <SkeletonLine className="h-4 w-1/3" />
      <SkeletonLine className="h-8 w-1/2" />
      <SkeletonLine className="h-3 w-2/3" />
    </div>
  );
}

export function ScreeningRowSkeleton() {
  return (
    <div className="flex items-center gap-4 py-3">
      <SkeletonLine className="size-11 rounded-full shrink-0" />
      <div className="flex-1 space-y-2">
        <SkeletonLine className="h-3.5 w-1/3" />
        <SkeletonLine className="h-3 w-1/4" />
      </div>
      <SkeletonLine className="h-6 w-20 rounded-full" />
    </div>
  );
}

/** Retina-disc themed full-screen loader for AI inference wait */
export function ScanningLoader({ label = 'Analyzing retinal image…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-16">
      <div className="relative size-40 rounded-full overflow-hidden border-4 border-ink-900/10 bg-ink-950">
        <div className="absolute inset-0 rounded-full"
          style={{ background: 'radial-gradient(circle at 50% 50%, #B6371F 0%, #7A2417 35%, #0A1420 75%)' }} />
        <svg className="absolute inset-0 size-full opacity-70" viewBox="0 0 100 100">
          <path d="M50 20 C 60 30, 65 45, 55 55 C 48 62, 40 58, 38 68" stroke="#E4633F" strokeWidth="1.4" fill="none" opacity="0.7" />
          <path d="M50 20 C 42 32, 38 44, 46 52 C 52 58, 60 56, 64 66" stroke="#E4633F" strokeWidth="1.2" fill="none" opacity="0.5" />
          <circle cx="50" cy="45" r="6" fill="#F7F9FB" opacity="0.85" />
        </svg>
        <div className="absolute inset-x-0 h-10 bg-gradient-to-b from-teal-400/0 via-teal-300/60 to-teal-400/0 animate-scan" />
      </div>
      <p className="text-sm font-medium text-ink-700">{label}</p>
    </div>
  );
}
