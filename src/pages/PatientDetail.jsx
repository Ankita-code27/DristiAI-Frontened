import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ScanEye, ImageOff, Info } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Reveal from '../components/Reveal';
import { SkeletonLine } from '../components/Loader';
import { getPatientDetail } from '../api/client';
import { formatDate } from '../utils/format';

export default function PatientDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setData(await getPatientDetail(id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) {
    return <ErrorMessage kind={error.includes('not found') ? 'notfound' : 'generic'} message={error} onRetry={load} />;
  }

  const history = data?.history ? [...data.history].sort((a, b) => new Date(b.date) - new Date(a.date)) : [];
  const changedResult = history.length > 1 && history[0].grade !== history[1].grade;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      <Link to="/patients" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
        <ArrowLeft className="size-4" /> Back to patients
      </Link>

      {loading || !data ? (
        <Card className="p-6 space-y-3">
          <SkeletonLine className="h-6 w-1/3" />
          <SkeletonLine className="h-4 w-1/4" />
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-full bg-teal-100 text-teal-600 font-display text-xl font-semibold shrink-0">
                {data.name[0]}
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-ink-900">{data.name}</h2>
                <p className="text-sm text-ink-500 mt-0.5">{data.id} · {data.age}y · {data.gender} · {data.village}</p>
              </div>
            </div>
            <Link to="/screening/new"><Button icon={ScanEye} size="sm">New screening</Button></Link>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <MiniStat label="Screenings" value={history.length} />
            <MiniStat label="Last screening" value={history[0] ? formatDate(history[0].date) : '—'} />
            <MiniStat label="Follow-up" value={data.followUpDue ? 'Due' : 'Not due'} />
          </div>

          {changedResult && (
            <div className="flex items-start gap-2 rounded-xl bg-amber-100/60 px-4 py-3 text-sm text-ink-900">
              <Info className="size-4 mt-0.5 shrink-0 text-amber-500" />
              Change in screening result since the last visit — further clinical evaluation recommended.
            </div>
          )}

          <Card className="p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-ink-900/[0.06]">
              <h3 className="font-display font-semibold text-ink-900">Screening history</h3>
            </div>
            <div className="px-5">
              {history.length === 0 ? (
                <EmptyState icon={ImageOff} title="No screenings yet" description="This patient hasn't been screened yet." />
              ) : (
                <div className="relative">
                  <span
                    className="absolute left-2 top-2 bottom-2 w-px bg-ink-900/10 animate-draw-line"
                    aria-hidden="true"
                  />
                  <ol className="relative ml-2 py-2 space-y-1">
                    {history.map((s, i) => (
                      <li key={s.id} className="relative pl-6 py-3">
                        <Reveal index={i} stepMs={70}>
                          <span className="absolute -left-[5px] top-4 size-2.5 rounded-full border-2 border-white"
                            style={{ background: 'var(--color-ink-500)' }} />
                          <Link
                            to={`/screening/results/${s.id}`}
                            state={{ screening: s }}
                            className="flex items-center gap-4 hover:bg-ink-900/[0.02] -mx-2 px-2 py-1.5 rounded-lg transition-colors"
                          >
                            <img src={s.imageUrl} alt="" className="size-11 rounded-full object-cover shrink-0 border border-ink-900/10" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-ink-900">{formatDate(s.date)} · {s.eye} eye</p>
                              <p className="text-xs text-ink-500">Confidence {s.confidence}% · Quality: {s.imageQuality}</p>
                            </div>
                            <Badge tone={s.tone}>{s.shortLabel}</Badge>
                          </Link>
                        </Reveal>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <Card className="p-4">
      <p className="font-display text-lg font-semibold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500 mt-0.5">{label}</p>
    </Card>
  );
}
