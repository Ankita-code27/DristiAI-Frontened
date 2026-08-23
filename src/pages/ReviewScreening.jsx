import { useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import CountUp from '../components/CountUp';
import { submitReview } from '../api/client';
import { formatDate } from '../utils/format';

export default function ReviewScreening() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const screening = location.state?.screening;
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);

  if (!screening) {
    return (
      <Card className="max-w-lg mx-auto p-8 text-center">
        <p className="text-sm text-ink-500">This screening isn't in memory anymore (id: {id}).</p>
        <Link to="/dashboard" className="inline-block mt-4"><Button variant="secondary" size="sm">Back to dashboard</Button></Link>
      </Card>
    );
  }

  async function handleDecision(decision) {
    setSubmitting(true);
    try {
      await submitReview(screening.id, { decision, notes });
      setDone(decision);
      if (decision === 'refer') {
        navigate('/referrals/new', { state: { screening, reviewerNotes: notes } });
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (done && done !== 'refer') {
    return (
      <Card className="max-w-lg mx-auto p-8 text-center space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success-100 text-success-600 animate-pop-in">
          <CheckCircle2 className="size-6" />
        </div>
        <h2 className="font-display text-lg font-semibold text-ink-900">
          {done === 'confirm' ? 'Screening confirmed' : 'Retake requested'}
        </h2>
        <p className="text-sm text-ink-500">
          {done === 'confirm'
            ? 'This result has been marked as reviewed by a healthcare professional.'
            : 'The patient will need to be re-screened with a new fundus image.'}
        </p>
        <div className="flex gap-3 justify-center">
          <Link to={`/patients/${screening.patientId}`}><Button variant="secondary" size="sm">View patient</Button></Link>
          <Link to="/dashboard"><Button size="sm">Back to dashboard</Button></Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      <Link to={`/screening/results/${id}`} state={{ screening }} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
        <ArrowLeft className="size-4" /> Back to result
      </Link>

      <div>
        <h2 className="font-display text-xl font-semibold text-ink-900">Healthcare professional review</h2>
        <p className="text-sm text-ink-500 mt-1">AI results support the healthcare worker's decision — they don't replace it.</p>
      </div>

      <Card className="p-5">
        <div className="flex items-center gap-4">
          <img src={screening.imageUrl} alt="Fundus scan" className="size-16 rounded-full object-cover border border-ink-900/10" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink-900">{screening.patientName}</p>
            <p className="text-xs text-ink-500">{formatDate(screening.date)} · {screening.eye} eye</p>
          </div>
          <Badge tone={screening.tone || screening.severityColor} className="animate-pop-in">{screening.label || screening.severityLabel}</Badge>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ink-900/[0.06] pt-4">
          <div>
            <p className="text-xs text-ink-500">AI confidence</p>
            <CountUp value={screening.confidence} suffix="%" className="text-sm font-semibold text-ink-900" />
          </div>
          <div>
            <p className="text-xs text-ink-500">Recommendation</p>
            <p className="text-sm font-semibold text-ink-900">{screening.recommendation}</p>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-ink-800">Reviewer notes</label>
        <textarea
          id="notes"
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any clinical observations or context for this screening…"
          className="w-full rounded-xl border border-ink-900/15 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500"
        />
      </Card>

      <div className="grid sm:grid-cols-3 gap-3">
        <Button variant="secondary" loading={submitting} icon={CheckCircle2} onClick={() => handleDecision('confirm')}>
          Confirm screening
        </Button>
        <Button variant="secondary" loading={submitting} icon={RotateCcw} onClick={() => handleDecision('retake')}>
          Request retake
        </Button>
        <Button loading={submitting} icon={Send} onClick={() => handleDecision('refer')}>
          Create referral
        </Button>
      </div>
    </div>
  );
}
