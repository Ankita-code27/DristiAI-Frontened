import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';
import Card from '../components/Card';
import ErrorMessage from '../components/ErrorMessage';
import { SkeletonCard } from '../components/Loader';
import { getAnalytics } from '../api/client';

const RANGES = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
];

export default function Analytics() {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  async function load(r) {
    setError(null);
    try {
      setData(await getAnalytics(r));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(range); }, [range]);

  if (error) return <ErrorMessage kind="network" message={error} onRetry={() => load(range)} />;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900">Analytics</h2>
          <p className="text-sm text-ink-500 mt-0.5">Screening volume and outcome trends for your clinic.</p>
        </div>
        <div className="inline-flex rounded-xl bg-ink-900/[0.06] p-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors
                ${range === r.id ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <Card className="p-5">
        <h3 className="font-display font-semibold text-ink-900 flex items-center gap-1.5 mb-4">
          <BarChart3 className="size-4 text-teal-500" /> Screenings over time
        </h3>
        {!data ? <SkeletonCard /> : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.byDay} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0F1B2E10" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#3E5878' }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11, fill: '#3E5878' }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="screenings" stroke="#1F6F78" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <ChartCard title="Result distribution" data={data?.resultDistribution} color="#D64933" />
        <ChartCard title="Referral distribution" data={data?.referralDistribution} color="#E8A33D" />
        <ChartCard title="Image quality" data={data?.qualityDistribution} color="#1F6F78" />
      </div>
    </div>
  );
}

function ChartCard({ title, data, color }) {
  return (
    <Card className="p-5">
      <h3 className="font-display text-sm font-semibold text-ink-900 mb-3">{title}</h3>
      {!data ? <SkeletonCard /> : (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ left: -30 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#3E5878' }} />
              <YAxis tick={{ fontSize: 10, fill: '#3E5878' }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
