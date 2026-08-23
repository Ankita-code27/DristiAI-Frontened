import { NavLink } from 'react-router-dom';
import { LayoutGrid, ScanEye, Users, Send, BarChart3, Settings, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const NAV_ITEMS = [
  { to: '/dashboard', key: 'dashboard', icon: LayoutGrid },
  { to: '/screening/new', key: 'newScreening', icon: ScanEye },
  { to: '/patients', key: 'patients', icon: Users },
  { to: '/referrals', key: 'referrals', icon: Send },
  { to: '/analytics', key: 'analytics', icon: BarChart3 },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  return (
    <>
      {/* Mobile scrim */}
      {open && (
        <button
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-ink-950/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed z-40 inset-y-0 left-0 w-64 bg-ink-900 text-white flex flex-col
          transition-transform duration-200 lg:static lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <RetinaMark />
            <span className="font-display text-lg font-semibold tracking-tight">{t('appName')}</span>
          </div>
          <button className="lg:hidden text-white/70 hover:text-white" onClick={onClose} aria-label="Close">
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Main">
          {NAV_ITEMS.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors
                ${isActive ? 'bg-white/10 text-white' : 'text-ink-300 hover:bg-white/5 hover:text-white'}`
              }
            >
              <Icon className="size-[18px]" />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pb-3 space-y-1 border-t border-white/10 pt-3">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors
              ${isActive ? 'bg-white/10 text-white' : 'text-ink-300 hover:bg-white/5 hover:text-white'}`
            }
          >
            <Settings className="size-[18px]" />
            {t('settings')}
          </NavLink>

          <div className="flex items-center gap-3 px-3.5 py-3 mt-2 rounded-xl bg-white/5">
            <div className="flex size-9 items-center justify-center rounded-full bg-retina-500 text-sm font-semibold shrink-0">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user?.name || 'Guest'}</p>
              <p className="truncate text-xs text-ink-300 capitalize">{user?.role || ''}</p>
            </div>
            <button
              onClick={logout}
              aria-label={t('logout')}
              className="text-ink-300 hover:text-white shrink-0"
              title={t('logout')}
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export function RetinaMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#0A1420" stroke="#D64933" strokeWidth="1.5" />
      <path d="M16 8 C 20 12, 22 18, 17 22 C 13 25, 9 22, 8 27" stroke="#E4633F" strokeWidth="1.3" fill="none" opacity="0.85" />
      <path d="M16 8 C 12 13, 10 18, 15 21" stroke="#E4633F" strokeWidth="1" fill="none" opacity="0.6" />
      <circle cx="16" cy="15" r="3" fill="#F7F9FB" opacity="0.9" />
    </svg>
  );
}
