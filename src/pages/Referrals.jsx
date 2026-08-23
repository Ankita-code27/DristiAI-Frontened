import { useEffect, useState } from 'react';
import { Send, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import Reveal from '../components/Reveal';
import { SkeletonLine } from '../components/Loader';
import { getReferrals } from '../api/client';
import { formatDate } from '../utils/format';

const PRIORITY_TONE = { Urgent: 'danger', Priority: 'amber', Routine: 'teal' };
const STATUS_TONE = { Pending: 'amber', Accepted: 'teal', Completed: 'success', 'Follow-up Required': 'danger' };

export default function Referrals() {
  const [referrals, setReferrals] = useState(null);
  const [error, setError] = useState(null);

  async function load() {
    setError(null);
    try {
      setReferrals(await getReferrals());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  const stats = referrals && {
    pending: referrals.filter((r) => r.status === 'Pending').length,
    completed: referrals.filter((r) => r.status === 'Completed').length,
    urgent: referrals.filter((r) => r.priority === 'Urgent').length,
    followUp: referrals.filter((r) => r.status === 'Follow-up Required').length,
  };

  if (error) return <ErrorMessage kind="network" message={error} onRetry={load} />;

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink-900">Referrals</h2>
        <p className="text-sm text-ink-500 mt-0.5">Track patients referred for specialist evaluation.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {!stats ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-5"><SkeletonLine className="h-8 w-12 mb-2" /><SkeletonLine className="h-3 w-20" /></Card>
          ))
        ) : (
          <>
            <StatCard icon={Clock} label="Pending" value={stats.pending} tone="amber" />
            <StatCard icon={CheckCircle2} label="Completed" value={stats.completed} tone="teal" />
            <StatCard icon={AlertTriangle} label="Urgent" value={stats.urgent} tone="danger" />
            <StatCard icon={Send} label="Follow-up due" value={stats.followUp} tone="neutral" />
          </>
        )}
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-3 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500 border-b border-ink-900/[0.06]">
          <span>Patient</span>
          <span className="hidden sm:block">Result</span>
          <span className="hidden sm:block">Date</span>
          <span>Priority</span>
          <span>Status</span>
        </div>

        {!referrals ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-3 items-center px-5 py-4 border-b border-ink-900/[0.05]">
              <SkeletonLine className="h-4 w-28" />
              <SkeletonLine className="h-4 w-16 hidden sm:block" />
              <SkeletonLine className="h-4 w-16 hidden sm:block" />
              <SkeletonLine className="h-6 w-16 rounded-full" />
              <SkeletonLine className="h-6 w-20 rounded-full" />
            </div>
          ))
        ) : referrals.length === 0 ? (
          <EmptyState icon={Send} title="No referrals yet" description="Referrals created from screening results will appear here." />
        ) : (
          referrals.map((r, i) => (
            <Reveal key={r.id} index={i} className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-3 items-center px-5 py-4 border-b border-ink-900/[0.05] last:border-0">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-900 truncate">{r.patientName}</p>
                <p className="text-xs text-ink-500">{r.id} · {r.destination}</p>
              </div>
              <span className="hidden sm:block text-sm text-ink-700">{r.result}</span>
              <span className="hidden sm:block text-sm text-ink-700">{formatDate(r.referralDate)}</span>
              <Badge tone={PRIORITY_TONE[r.priority]}>{r.priority}</Badge>
              <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
            </Reveal>
          ))
        )}
      </Card>
    </div>
  );
}

const STAT_TONES = {
  teal: 'bg-teal-100 text-teal-600',
  danger: 'bg-danger-100 text-danger-600',
  amber: 'bg-amber-100 text-amber-500',
  neutral: 'bg-ink-900/[0.06] text-ink-700',
};

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <Card className="p-5">
      <div className={`inline-flex size-9 items-center justify-center rounded-lg ${STAT_TONES[tone]}`}>
        <Icon className="size-4.5" />
      </div>
      <p className="mt-3 font-display text-2xl font-semibold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500 mt-0.5">{label}</p>
    </Card>
  );
}
