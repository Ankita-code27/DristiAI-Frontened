import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, Users } from 'lucide-react';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Reveal from '../components/Reveal';
import { SkeletonLine } from '../components/Loader';
import { getPatientsWithStatus } from '../api/client';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'no-concern', label: 'No concern' },
  { id: 'risk', label: 'Risk' },
  { id: 'referral', label: 'Referral' },
  { id: 'follow-up', label: 'Follow-up due' },
];

export default function Patients() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [patients, setPatients] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function load(q, f) {
    setLoading(true);
    setError(null);
    try {
      setPatients(await getPatientsWithStatus(q, f));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => load(query, filter), 250);
    return () => clearTimeout(t);
  }, [query, filter]);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900">Patients</h2>
          <p className="text-sm text-ink-500 mt-0.5">Search and manage your patient roster.</p>
        </div>
        <Button icon={UserPlus} variant="secondary">Add patient</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-ink-300" />
          <Input id="search" placeholder="Search by name or patient ID" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors
                ${filter === f.id ? 'bg-ink-900 text-white' : 'bg-ink-900/[0.06] text-ink-700 hover:bg-ink-900/10'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <ErrorMessage kind="network" message={error} onRetry={() => load(query, filter)} />
      ) : (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[2fr_1fr_1fr_1fr] gap-3 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500 border-b border-ink-900/[0.06]">
            <span>Patient</span>
            <span className="hidden sm:block">Last screening</span>
            <span className="hidden sm:block">Result</span>
            <span></span>
          </div>

          {loading || !patients ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[2fr_1fr_1fr_1fr] gap-3 items-center px-5 py-4 border-b border-ink-900/[0.05] last:border-0">
                <SkeletonLine className="h-4 w-32" />
                <SkeletonLine className="h-4 w-16 hidden sm:block" />
                <SkeletonLine className="h-6 w-20 rounded-full hidden sm:block" />
                <SkeletonLine className="h-4 w-12 justify-self-end" />
              </div>
            ))
          ) : patients.length === 0 ? (
            <EmptyState icon={Users} title="No patients found" description={query ? `No results for "${query}". Try a different name or ID.` : 'No patients match this filter yet.'} />
          ) : (
            patients.map((p, i) => (
              <Reveal
                key={p.id}
                index={i}
                as={Link}
                to={`/patients/${p.id}`}
                className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[2fr_1fr_1fr_1fr] gap-3 items-center px-5 py-4 border-b border-ink-900/[0.05] last:border-0 hover:bg-ink-900/[0.02] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink-900 truncate">{p.name}</p>
                  <p className="text-xs text-ink-500">{p.id} · {p.age}y · {p.gender}</p>
                </div>
                <span className="hidden sm:block text-sm text-ink-700">
                  {p.latest ? new Date(p.latest.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                </span>
                {p.latest ? (
                  <Badge tone={p.latest.tone} className="hidden sm:inline-flex w-fit">{p.latest.shortLabel}</Badge>
                ) : (
                  <span className="hidden sm:block text-xs text-ink-300">Not screened</span>
                )}
                <span className="justify-self-end text-xs font-medium text-teal-600">View →</span>
              </Reveal>
            ))
          )}
        </Card>
      )}
    </div>
  );
}
