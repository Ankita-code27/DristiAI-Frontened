import { useParams, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, ClipboardCheck, Send } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import HeatmapViewer from '../components/HeatmapViewer';
import { XAI_DISCLAIMER } from '../constants/screeningCategories';

export default function XAIExplanation() {
  const { id } = useParams();
  const location = useLocation();
  const screening = location.state?.screening;

  if (!screening) {
    return (
      <Card className="max-w-lg mx-auto p-8 text-center">
        <p className="text-sm text-ink-500">
          This explanation isn't in memory anymore (id: {id}). In the full app this would be
          fetched from <code className="text-xs bg-ink-900/5 px-1 py-0.5 rounded">GET /screenings/{id}/explanation</code>.
        </p>
        <Link to="/dashboard" className="inline-block mt-4">
          <Button variant="secondary" size="sm">Back to dashboard</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      <Link to={`/screening/results/${id}`} state={{ screening }} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
        <ArrowLeft className="size-4" /> Back to result
      </Link>

      <div>
        <h2 className="font-display text-xl font-semibold text-ink-900">Why did the AI make this prediction?</h2>
        <p className="text-sm text-ink-500 mt-1">{screening.patientName} · {screening.id}</p>
      </div>

      <Card className="p-5">
        <HeatmapViewer imageUrl={screening.imageUrl} heatmapRegions={screening.heatmapRegions} />
      </Card>

      <Card className="p-5">
        <p className="text-sm text-ink-800 leading-relaxed">{XAI_DISCLAIMER}</p>
      </Card>

      {screening.heatmapRegions && (
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-3">Highlighted regions</p>
          <div className="flex flex-wrap gap-2">
            {screening.heatmapRegions.map((r, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-retina-100 px-2.5 py-1 text-xs font-medium text-retina-600">
                <span className="size-1.5 rounded-full bg-retina-500" /> {r.label} · {Math.round(r.intensity * 100)}%
              </span>
            ))}
          </div>
        </Card>
      )}

      <div className="flex gap-3">
        <Link to={`/screening/results/${id}/review`} state={{ screening }} className="flex-1">
          <Button variant="secondary" className="w-full" icon={ClipboardCheck}>Review screening</Button>
        </Link>
        <Link to="/referrals/new" state={{ screening }} className="flex-1">
          <Button className="w-full" icon={Send}>Create referral</Button>
        </Link>
      </div>
    </div>
  );
}
