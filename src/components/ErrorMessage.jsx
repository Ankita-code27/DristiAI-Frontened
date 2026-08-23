import { AlertTriangle, WifiOff, RefreshCw } from 'lucide-react';
import Button from './Button';

/**
 * Standard error display for API/network failures.
 * `kind` lets callers distinguish a network drop from a server error
 * so the message stays accurate instead of generic.
 */
export default function ErrorMessage({
  kind = 'generic', // 'generic' | 'network' | 'notfound'
  message,
  onRetry,
}) {
  const Icon = kind === 'network' ? WifiOff : AlertTriangle;
  const fallback =
    kind === 'network'
      ? "Can't reach the server. Check your connection and try again."
      : kind === 'notfound'
      ? "We couldn't find what you were looking for."
      : 'Something went wrong. Please try again.';

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-danger-100 bg-danger-100/40 px-6 py-10 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-danger-100 text-danger-600">
        <Icon className="size-5" />
      </div>
      <p className="max-w-sm text-sm font-medium text-ink-900">{message || fallback}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
