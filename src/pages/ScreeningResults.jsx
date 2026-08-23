import { useState, useEffect } from 'react';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers, ClipboardCheck, Send, Info } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import HeatmapViewer from '../components/HeatmapViewer';
import CountUp from '../components/CountUp';
import { formatDate } from '../utils/format';
import { AI_DISCLAIMER, CONFIDENCE_TOOLTIP } from '../constants/screeningCategories';
import { useScreeningFlow } from '../context/ScreeningFlowContext';

export default function ScreeningResults() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { update } = useScreeningFlow();
  const screening = location.state?.screening;
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    if (!screening) return;
    setBarWidth(0);
    const t = setTimeout(() => setBarWidth(screening.confidence), 60);
    return () => clearTimeout(t);
  }, [screening?.confidence]);

  if (!screening) {
    return (
      <Card className="max-w-lg mx-auto p-8 text-center">
        <p className="text-sm text-ink-500">
          This result isn't in memory anymore (id: {id}). In the full app this would be
          fetched from <code className="text-xs bg-ink-900/5 px-1 py-0.5 rounded">GET /screenings/{id}</code>.
        </p>
        <Link to="/dashboard" className="inline-block mt-4">
          <Button variant="secondary" size="sm">Back to dashboard</Button>
        </Link>
      </Card>
    );
  }

  const tone = screening.tone || screening.severityColor || 'neutral';
  const label = screening.label || screening.severityLabel;

  function goToReview() {
    update({ screeningId: screening.id, patient: { name: screening.patientName }, ...screening });
    navigate(`/screening/results/${screening.id}/review`, { state: { screening } });
  }

  function goToReferral() {
    update({ screeningId: screening.id, patient: { name: screening.patientName }, ...screening });
    navigate(`/referrals/new`, { state: { screening } });
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
        <ArrowLeft className="size-4" /> Back
      </Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-600">AI-assisted screening result</p>
        <div className="flex flex-wrap items-start justify-between gap-4 mt-1">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink-900">{screening.patientName}</h2>
            <p className="text-sm text-ink-500 mt-0.5">
              {screening.eye} eye · {formatDate(screening.date)} · {screening.id}
            </p>
          </div>
          <Badge tone={tone} className="text-sm px-3 py-1.5 animate-pop-in">{label}</Badge>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-6">
        {/* Image + heatmap */}
        <Card className="md:col-span-3 p-5">
          <span className="text-sm font-semibold text-ink-900 flex items-center gap-1.5 mb-3">
            <Layers className="size-4 text-teal-500" /> Original image &amp; AI attention map
          </span>
          <HeatmapViewer imageUrl={screening.imageUrl} heatmapRegions={screening.heatmapRegions} />
          <p className="mt-3 flex items-start gap-1.5 text-xs text-ink-500">
            <Info className="size-3.5 mt-px shrink-0" />
            {AI_DISCLAIMER}
          </p>
        </Card>

        {/* Findings + confidence */}
        <div className="md:col-span-2 space-y-4">
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500" title={CONFIDENCE_TOOLTIP}>
              Model confidence
            </p>
            <div className="mt-2 flex items-end gap-1.5">
              <CountUp value={screening.confidence} suffix="%" className="font-display text-3xl font-semibold text-ink-900" />
            </div>
            <div className="mt-2.5 h-1.5 rounded-full bg-ink-900/[0.06] overflow-hidden">
              <div className="h-full rounded-full bg-teal-500 transition-[width] duration-700 ease-out" style={{ width: `${barWidth}%` }} />
            </div>
            <p className="mt-2 text-[11px] text-ink-400 leading-snug">{CONFIDENCE_TOOLTIP}</p>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-3">Screening status</p>
            <p className="text-sm font-medium text-ink-900">{screening.recommendation}</p>
            {(screening.findings || []).length > 0 && (
              <ul className="mt-3 space-y-2 border-t border-ink-900/[0.06] pt-3">
                {screening.findings.map((f, i) => (
                  <li key={i} className="text-xs text-ink-500">{f}</li>
                ))}
              </ul>
            )}
          </Card>

          <div className="space-y-2">
            <Link to={`/screening/results/${screening.id}/explanation`} state={{ screening }}>
              <Button variant="secondary" className="w-full" icon={Layers}>View AI explanation</Button>
            </Link>
            <Button variant="secondary" className="w-full" icon={ClipboardCheck} onClick={goToReview}>
              Review screening
            </Button>
            <Button className="w-full" icon={Send} onClick={goToReferral}>Create referral</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
