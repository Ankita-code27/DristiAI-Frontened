import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, HeartPulse, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Input from '../components/Input';
import { RetinaMark } from '../components/Sidebar';
import RetinaHeroAnimation from '../components/RetinaHeroAnimation';
import Reveal from '../components/Reveal';

export default function Login() {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('worker');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);

  const phoneError = touched && phone.length < 10 ? 'Enter a valid 10-digit phone number.' : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (phone.length < 10) return;
    try {
      await login({ phone, role });
      navigate('/dashboard');
    } catch {
      // error surfaced via context
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-paper">
      {/* Left: brand panel with eye-opening / retina-scan hero animation */}
      <Reveal index={0} stepMs={100} className="relative hidden md:flex flex-col justify-between overflow-hidden bg-ink-900 p-12 text-white">
        <div
          className="pointer-events-none absolute -right-32 -top-32 size-[520px] rounded-full opacity-60 blur-[2px]"
          style={{ background: 'radial-gradient(circle at 40% 40%, #175860 0%, transparent 70%)' }}
        />
        <div className="pointer-events-none absolute right-[-40px] top-1/2 -translate-y-1/2 w-[300px] lg:w-[440px]">
          <RetinaHeroAnimation durationSeconds={9} />
        </div>

        <div className="relative flex items-center gap-2.5">
          <RetinaMark size={34} />
          <span className="font-display text-2xl font-semibold">DrishtiAI</span>
        </div>

        <div className="relative max-w-sm">
          <h2 className="font-display text-3xl font-semibold leading-tight">
            Every retina scan, explained in plain language.
          </h2>
          <p className="mt-4 text-sm text-ink-300 leading-relaxed">
            DrishtiAI screens fundus images for diabetic retinopathy at the point of
            care and shows exactly which regions informed each result — built for
            frontline health workers in rural clinics.
          </p>
        </div>

        <p className="relative text-xs text-ink-300">Smart India Hackathon 2026 · Prototype</p>
      </Reveal>

      {/* Right: login form */}
      <Reveal index={1} stepMs={100} className="flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-6 md:hidden">
            <div className="flex items-center gap-2.5">
              <RetinaMark size={30} />
              <span className="font-display text-xl font-semibold text-ink-900">DrishtiAI</span>
            </div>

            <div className="mx-auto mt-5 w-44 rounded-2xl bg-ink-900 p-3">
              <RetinaHeroAnimation durationSeconds={9} />
            </div>

            <h2 className="mt-5 font-display text-xl font-semibold leading-snug text-ink-900">
              Every retina scan, explained in plain language.
            </h2>
            <p className="mt-2 text-sm text-ink-500 leading-relaxed">
              DrishtiAI screens fundus images for diabetic retinopathy at the point of
              care and shows exactly which regions informed each result — built for
              frontline health workers in rural clinics.
            </p>

            <div className="mt-6 border-t border-ink-900/10" />
          </div>

          <h1 className="font-display text-2xl font-semibold text-ink-900 mt-8 md:mt-0">Sign in</h1>
          <p className="mt-1.5 text-sm text-ink-500">Enter your registered phone number to continue.</p>

          <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Sign in as">
            <RoleOption
              icon={HeartPulse}
              label="Health worker"
              active={role === 'worker'}
              onClick={() => setRole('worker')}
            />
            <RoleOption
              icon={Stethoscope}
              label="Doctor"
              active={role === 'doctor'}
              onClick={() => setRole('doctor')}
            />
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              id="phone"
              label="Phone number"
              type="tel"
              inputMode="numeric"
              placeholder="98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              onBlur={() => setTouched(true)}
              error={phoneError}
              hint={!phoneError ? "We'll send a one-time code to verify — this is a prototype, any code works." : undefined}
            />

            {error && (
              <p className="rounded-lg bg-danger-100/60 px-3 py-2 text-xs font-medium text-danger-600">{error}</p>
            )}

            <Button type="submit" className="w-full" loading={loading} icon={!loading ? ArrowRight : undefined}>
              Continue
            </Button>
          </form>
        </div>
      </Reveal>
    </div>
  );
}

function RoleOption({ icon: Icon, label, active, onClick }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-medium transition-colors
        ${active ? 'border-teal-500 bg-teal-100/60 text-teal-600' : 'border-ink-900/10 text-ink-700 hover:bg-ink-900/5'}`}
    >
      <Icon className="size-5" />
      {label}
    </button>
  );
}
