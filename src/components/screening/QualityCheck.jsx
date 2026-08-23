import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import Card from '../Card';
import Button from '../Button';

const METRIC_LABELS = {
  focus: 'Focus',
  brightness: 'Brightness',
  fieldOfView: 'Field of View',
  centering: 'Centering',
};

export default function QualityCheck({ result, onRetake, onContinue }) {
  const good = result.status === 'good';

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center gap-3">
        <div className={`flex size-10 items-center justify-center rounded-full ${good ? 'bg-success-100 text-success-600' : 'bg-danger-100 text-danger-600'}`}>
          {good ? <CheckCircle2 className="size-5" /> : <XCircle className="size-5" />}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Image quality</p>
          <p className={`font-display text-lg font-semibold ${good ? 'text-success-600' : 'text-danger-600'}`}>
            {good ? 'Good' : 'Poor'} · {result.score}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {Object.entries(result.breakdown).map(([key, value]) => (
          <div key={key} className="flex items-center justify-between rounded-xl bg-ink-900/[0.03] px-3.5 py-2.5">
            <span className="text-sm text-ink-700">{METRIC_LABELS[key]}</span>
            <span className={`text-xs font-semibold ${value === 'Good' ? 'text-success-600' : 'text-danger-600'}`}>
              {value}
            </span>
          </div>
        ))}
      </div>

      {!good && (
        <div className="rounded-xl bg-amber-100/60 px-4 py-3">
          <p className="flex items-start gap-2 text-sm font-medium text-ink-900">
            <AlertTriangle className="size-4 mt-0.5 shrink-0 text-amber-500" />
            Image quality is insufficient for reliable screening.
          </p>
          <ul className="mt-2 ml-6 list-disc text-xs text-ink-500 space-y-0.5">
            {result.reasons.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
      )}

      <div className="flex gap-3">
        {!good ? (
          <Button className="w-full" onClick={onRetake}>Capture another image</Button>
        ) : (
          <Button className="w-full" onClick={onContinue}>Continue to AI screening</Button>
        )}
      </div>
    </Card>
  );
}
