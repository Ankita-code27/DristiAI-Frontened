import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ScanEye, Users, Send, CalendarClock, ArrowRight, ImageOff, ClipboardList, BarChart3 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import Reveal from '../components/Reveal';
import { SkeletonCard, ScreeningRowSkeleton } from '../components/Loader';
import { getDashboardStats, getRecentScreenings } from '../api/client';
import { formatRelativeDate } from '../utils/format';

const TONE_HEX = { success: '#3F9142', amber: '#E8A33D', danger: '#C43128', teal: '#1F6F78', neutral: '#8CA0BC' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [screenings, setScreenings] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [s, r] = await Promise.all([getDashboardStats(), getRecentScreenings(6)]);
      setStats(s);
      setScreenings(r);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (error) return <ErrorMessage kind="network" message={error} onRetry={load} />;

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900">Welcome back</h2>
          <p className="text-sm text-ink-500 mt-0.5">Here's what's happening across your clinic today.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/screening/new?demo=1"><Button variant="secondary" icon={ScanEye}>Try demo</Button></Link>
          <Link to="/screening/new"><Button icon={ScanEye}>New screening</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading || !stats ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <Reveal index={0}><StatCard icon={ScanEye} label="Screenings today" value={stats.screeningsToday} tone="teal" /></Reveal>
            <Reveal index={1}><StatCard icon={Users} label="Patients screened" value={stats.patientsScreened} tone="neutral" /></Reveal>
            <Reveal index={2}><StatCard icon={Send} label="Pending referrals" value={stats.pendingReferrals} tone="danger" /></Reveal>
            <Reveal index={3}><StatCard icon={CalendarClock} label="Follow-ups due" value={stats.followUpsDue} tone="amber" /></Reveal>
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2 p-5">
          <h3 className="font-display font-semibold text-ink-900 flex items-center gap-1.5">
            <BarChart3 className="size-4 text-teal-500" /> Screening overview
          </h3>
          {loading || !stats ? (
            <div className="h-52 flex items-center justify-center"><SkeletonCard /></div>
          ) : (
            <>
              <div className="h-44 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.overview} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={2}>
                      {stats.overview.map((entry, i) => (
                        <Cell key={i} fill={TONE_HEX[entry.tone]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-2 space-y-1.5">
                {stats.overview.map((o) => (
                  <li key={o.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-ink-700">
                      <span className="size-2 rounded-full" style={{ background: TONE_HEX[o.tone] }} />
                      {o.name}
                    </span>
                    <span className="font-medium text-ink-900">{o.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card className="lg:col-span-3 p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-ink-900/[0.06]">
            <h3 className="font-display font-semibold text-ink-900">Recent screenings</h3>
            <Link to="/patients" className="text-sm font-medium text-teal-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="px-5">
            {loading || !screenings ? (
              Array.from({ length: 5 }).map((_, i) => <ScreeningRowSkeleton key={i} />)
            ) : screenings.length === 0 ? (
              <EmptyState
                icon={ImageOff}
                title="No screenings yet"
                description="Once you screen a patient's retina image, results will show up here."
                action={<Link to="/screening/new"><Button size="sm" icon={ScanEye}>Start a screening</Button></Link>}
              />
            ) : (
              screenings.map((s) => (
                <Link
                  key={s.id}
                  to={`/screening/results/${s.id}`}
                  state={{ screening: s }}
                  className="flex items-center gap-4 py-3.5 border-b border-ink-900/[0.05] last:border-0 hover:bg-ink-900/[0.02] -mx-5 px-5 rounded-lg transition-colors"
                >
                  <img src={s.imageUrl} alt="" className="size-11 rounded-full object-cover shrink-0 border border-ink-900/10" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink-900 truncate">{s.patientName}</p>
                    <p className="text-xs text-ink-500">{formatRelativeDate(s.date)} · Quality: {s.imageQuality} · {s.confidence}%</p>
                  </div>
                  <Badge tone={s.tone}>{s.shortLabel || s.label}</Badge>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <QuickAction to="/screening/new" icon={ScanEye} label="New screening" />
        <QuickAction to="/patients" icon={Users} label="Patients" />
        <QuickAction to="/referrals" icon={Send} label="Referrals" />
        <QuickAction to="/analytics" icon={ClipboardList} label="Analytics" />
      </div>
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

function QuickAction({ to, icon: Icon, label }) {
  return (
    <Link to={to}>
      <Card className="p-4 flex items-center gap-3 hover:bg-ink-900/[0.02] transition-colors">
        <div className="flex size-9 items-center justify-center rounded-lg bg-teal-100 text-teal-600 shrink-0">
          <Icon className="size-4.5" />
        </div>
        <span className="text-sm font-medium text-ink-900">{label}</span>
      </Card>
    </Link>
  );
}
