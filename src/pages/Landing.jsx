import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ScanEye, BookOpen, ShieldCheck, MapPin, ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Reveal from '../components/Reveal';
import { RetinaMark } from '../components/Sidebar';
import RetinaHeroAnimation from '../components/RetinaHeroAnimation';

const NAV_LINKS = [
  { href: '#hero', label: 'Home' },
  { href: '#how-it-works', label: 'How it Works' },
  { href: '#features', label: 'Features' },
  { href: '#about', label: 'About Us' },
  { href: '#contact', label: 'Contact' },
];

const FEATURES = [
  {
    icon: ScanEye,
    title: 'AI-Powered Analysis',
    description: 'Fundus images are screened for diabetic retinopathy using an AI-assisted model built for point-of-care use.',
  },
  {
    icon: BookOpen,
    title: 'Explainable Results',
    description: 'Every result comes with a visual explanation showing exactly which regions informed the prediction.',
  },
  {
    icon: MapPin,
    title: 'Rural First',
    description: 'Designed for low-bandwidth clinics and frontline health workers, with offline-friendly workflows.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy & Security',
    description: 'Patients are identified by ID, not exposed personal data, throughout every screen.',
  },
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="bg-ink-900 text-white overflow-x-hidden">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-5 lg:px-8 h-16 flex items-center justify-between">
          <a href="#hero" className="flex items-center gap-2.5">
            <RetinaMark size={28} />
            <span className="font-display text-lg font-semibold">DrishtiAI</span>
          </a>

          <nav className="hidden md:flex items-center gap-7" aria-label="Main">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="text-sm text-ink-300 hover:text-white transition-colors">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:block">
            <Link to="/login">
              <Button variant="teal" size="sm">Get Started</Button>
            </Link>
          </div>

          <button
            className="md:hidden text-white/80 hover:text-white"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-white/10 px-5 py-4 space-y-3 bg-ink-900">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block text-sm text-ink-300 hover:text-white">
                {l.label}
              </a>
            ))}
            <Link to="/login" className="block pt-2">
              <Button variant="teal" size="sm" className="w-full">Get Started</Button>
            </Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="hero" className="relative px-5 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-60"
          style={{ background: 'radial-gradient(ellipse 60% 100% at 50% 0%, rgba(31,111,120,0.25) 0%, transparent 70%)' }}
        />

        <div className="relative mx-auto max-w-3xl text-center">
          <Reveal index={0} as="h1" className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
            Every retina scan, explained in plain language.
          </Reveal>
          <Reveal index={1} as="p" className="mt-5 text-base sm:text-lg text-ink-300 leading-relaxed max-w-2xl mx-auto">
            DrishtiAI screens fundus images for diabetic retinopathy at the point of care and shows
            exactly which regions informed each result — built for frontline health workers in rural clinics.
          </Reveal>
        </div>

        {/* Centered animated eye — generous clearance from the text above and buttons below.
            Only this wrapper fades in; the RetinaHeroAnimation loop inside is untouched and
            keeps running exactly as before. */}
        <Reveal index={2} className="relative mx-auto mt-14 mb-14 w-[220px] sm:w-[280px] md:w-[340px] lg:w-[400px]">
          <RetinaHeroAnimation durationSeconds={9} />
        </Reveal>

        <Reveal index={3} className="relative flex flex-wrap items-center justify-center gap-4">
          <Link to="/login">
            <Button size="lg" icon={ScanEye}>Start Screening</Button>
          </Link>
          <a href="#how-it-works">
            <Button variant="secondary" size="lg" className="!bg-white/5 !text-white !border-white/15 hover:!bg-white/10">
              Learn More
            </Button>
          </a>
        </Reveal>
      </section>

      {/* Feature cards */}
      <section id="features" className="px-5 lg:px-8 py-16 bg-ink-950/40 animate-fade-up">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-semibold text-center">Built for real clinical conditions</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} index={i} className="!bg-white/[0.04] !border-white/10 p-5 rounded-2xl border" as={Card}>
                <div className="flex size-10 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400">
                  <f.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-display font-semibold text-white">{f.title}</h3>
                <p className="mt-1.5 text-sm text-ink-300 leading-relaxed">{f.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-5 lg:px-8 py-16 animate-fade-up">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-display text-2xl font-semibold text-center">How it works</h2>
          <div className="mt-10 grid sm:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Capture', desc: 'A health worker captures or uploads a fundus image at the clinic.' },
              { step: '2', title: 'AI Screens', desc: 'The model assesses image quality, then screens for signs of diabetic retinopathy.' },
              { step: '3', title: 'Explained Result', desc: 'A risk category, confidence score, and visual explanation are shown for review.' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-display font-semibold">
                  {s.step}
                </div>
                <h3 className="mt-3 font-display font-semibold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm text-ink-300 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="px-5 lg:px-8 py-16 bg-ink-950/40">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold">About the project</h2>
          <p className="mt-4 text-sm text-ink-300 leading-relaxed">
            DrishtiAI is a Smart India Hackathon 2026 prototype exploring how explainable AI can bring
            diabetic retinopathy screening to rural health clinics — where specialist ophthalmologists
            are scarce and early detection makes the biggest difference.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="px-5 lg:px-8 py-16">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-2xl font-semibold">Get in touch</h2>
          <p className="mt-3 text-sm text-ink-300">Questions about the prototype or the SIH submission? Reach out.</p>
          <p className="mt-4 text-sm font-medium text-teal-400">team.drishtiai@example.com</p>
          <Link to="/login" className="inline-block mt-6">
            <Button icon={ArrowRight}>Get Started</Button>
          </Link>
        </div>
      </section>

      <footer className="px-5 lg:px-8 py-8 border-t border-white/10 text-center">
        <p className="text-xs text-ink-300">Smart India Hackathon 2026 · Prototype</p>
      </footer>
    </div>
  );
}
