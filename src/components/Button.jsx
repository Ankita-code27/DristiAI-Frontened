import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-retina-500 text-white hover:bg-retina-600 focus-visible:outline-retina-600 shadow-sm',
  teal: 'bg-teal-500 text-white hover:bg-teal-600 focus-visible:outline-teal-600 shadow-sm',
  secondary: 'bg-white text-ink-900 border border-ink-300/50 hover:bg-paper-dim',
  ghost: 'bg-transparent text-ink-700 hover:bg-ink-900/5',
  danger: 'bg-danger-500 text-white hover:bg-danger-600',
};

const SIZES = {
  sm: 'text-sm px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2.5 gap-2',
  lg: 'text-base px-5 py-3 gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-xl font-medium transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
        ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : Icon ? <Icon className="size-4" /> : null}
      {children}
    </button>
  );
}
