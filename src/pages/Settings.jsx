import { Globe, User, Bell, Wifi, WifiOff, Eye, ShieldCheck, AlertCircle } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useConnectivity } from '../context/ConnectivityContext';
import { AI_DISCLAIMER } from '../constants/screeningCategories';

export default function Settings() {
  const { lang, setLang } = useLanguage();
  const { user } = useAuth();
  const { isOnline, toggleOnline, pendingSync, lastSync } = useConnectivity();

  return (
    <div className="max-w-xl space-y-6 animate-fade-up">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink-900">Settings</h2>
        <p className="text-sm text-ink-500 mt-0.5">Manage your account and app preferences.</p>
      </div>

      <Card className="p-5">
        <SectionHeader icon={User} title="Account" />
        <div className="mt-4 space-y-3 text-sm">
          <Row label="Name" value={user?.name} />
          <Row label="Role" value={user?.role} className="capitalize" />
          <Row label="Phone" value={user?.phone} />
        </div>
      </Card>

      <Card className="p-5">
        <SectionHeader icon={Globe} title="Language" />
        <p className="mt-1 text-sm text-ink-500">Choose the language used across the app.</p>
        <div className="mt-3 flex gap-2">
          {[{ code: 'en', label: 'English' }, { code: 'hi', label: 'हिंदी' }].map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors
                ${lang === l.code ? 'border-teal-500 bg-teal-100/60 text-teal-600' : 'border-ink-900/10 text-ink-700 hover:bg-ink-900/5'}`}>
              {l.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <SectionHeader icon={isOnline ? Wifi : WifiOff} title="Connectivity" />
        <p className="mt-1 text-sm text-ink-500">
          {isOnline
            ? 'You are online — screenings sync immediately.'
            : `Offline — ${pendingSync} record${pendingSync === 1 ? '' : 's'} waiting to sync. Screening data is stored locally and will sync automatically once connectivity returns.`}
        </p>
        <p className="mt-1 text-xs text-ink-400">Last synced {lastSync.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={toggleOnline}>
          Simulate {isOnline ? 'going offline' : 'reconnecting'}
        </Button>
      </Card>

      <Card className="p-5">
        <SectionHeader icon={Bell} title="Notifications" />
        <p className="mt-1 text-sm text-ink-500">
          Notification preferences will connect once the backend's alerts endpoint is available.
        </p>
      </Card>

      <Card className="p-5">
        <SectionHeader icon={Eye} title="Accessibility" />
        <p className="mt-1 text-sm text-ink-500">
          The app uses large touch targets, high-contrast text, and status labels that pair color with
          icons and text — risk levels are never communicated by color alone.
        </p>
      </Card>

      <Card className="p-5">
        <SectionHeader icon={ShieldCheck} title="Privacy" />
        <p className="mt-1 text-sm text-ink-500">
          Patients are identified by Patient ID across dashboards rather than full personal details.
          A real deployment would add authentication, encryption, audit logging, retention controls,
          consent handling, and compliance with applicable healthcare data regulations.
        </p>
      </Card>

      <Card className="p-5 border-l-4 border-l-amber-500">
        <SectionHeader icon={AlertCircle} title="AI screening disclaimer" />
        <p className="mt-1 text-sm text-ink-800">{AI_DISCLAIMER}</p>
      </Card>
    </div>
  );
}

function SectionHeader({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 text-teal-500" />
      <h3 className="font-display font-semibold text-ink-900">{title}</h3>
    </div>
  );
}

function Row({ label, value, className = '' }) {
  return (
    <div className="flex items-center justify-between border-b border-ink-900/[0.05] pb-2.5 last:border-0 last:pb-0">
      <span className="text-ink-500">{label}</span>
      <span className={`font-medium text-ink-900 ${className}`}>{value || '—'}</span>
    </div>
  );
}
