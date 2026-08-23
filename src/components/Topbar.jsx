import { Menu, Globe, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useConnectivity } from '../context/ConnectivityContext';

export default function Topbar({ title, onMenuClick }) {
  const { lang, setLang } = useLanguage();
  const { isOnline, pendingSync, syncNow } = useConnectivity();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-ink-900/[0.06] bg-paper/90 backdrop-blur px-4 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden -ml-1 flex size-9 items-center justify-center rounded-lg text-ink-700 hover:bg-ink-900/5"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>
        <h1 className="font-display text-lg font-semibold text-ink-900 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!isOnline && pendingSync > 0 && (
          <button
            onClick={syncNow}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-100/70"
          >
            <RefreshCw className="size-3.5" /> Sync now ({pendingSync})
          </button>
        )}

        <span
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold
            ${isOnline ? 'bg-success-100 text-success-600' : 'bg-danger-100 text-danger-600'}`}
        >
          {isOnline ? <Wifi className="size-3.5" /> : <WifiOff className="size-3.5" />}
          <span className="hidden sm:inline">{isOnline ? 'Connected' : 'Offline mode'}</span>
        </span>

        <button
          onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
          className="flex items-center gap-1.5 rounded-lg border border-ink-900/10 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-900/5"
        >
          <Globe className="size-3.5" />
          {lang === 'en' ? 'हिंदी' : 'English'}
        </button>
      </div>
    </header>
  );
}
