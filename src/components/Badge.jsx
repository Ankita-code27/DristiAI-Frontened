const TONES = {
  success: 'bg-success-100 text-success-600',
  amber: 'bg-amber-100 text-amber-500',
  danger: 'bg-danger-100 text-danger-600',
  teal: 'bg-teal-100 text-teal-600',
  neutral: 'bg-ink-900/[0.06] text-ink-700',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
