import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import { createReferral } from '../api/client';
import { REFERRAL_PRIORITIES, REFERRAL_DESTINATIONS } from '../constants/screeningCategories';

export default function ReferralForm() {
  const location = useLocation();
  const screening = location.state?.screening;
  const initialNotes = location.state?.reviewerNotes || '';

  const [priority, setPriority] = useState('Priority');
  const [destination, setDestination] = useState(REFERRAL_DESTINATIONS[0]);
  const [reason, setReason] = useState(screening?.recommendation || '');
  const [notes, setNotes] = useState(initialNotes);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null);
  const [error, setError] = useState(null);

  if (!screening) {
    return (
      <Card className="max-w-lg mx-auto p-8 text-center">
        <p className="text-sm text-ink-500">No screening was passed to this referral form. Start from a screening result instead.</p>
        <Link to="/patients" className="inline-block mt-4"><Button variant="secondary" size="sm">Go to patients</Button></Link>
      </Card>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const referral = await createReferral({
        screeningId: screening.id,
        patientId: screening.patientId,
        patientName: screening.patientName,
        result: screening.label || screening.severityLabel,
        priority,
        destination,
        reason,
        reviewerNotes: notes,
      });
      setCreated(referral);
    } catch (err) {
      setError(err.message || 'Could not create referral. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <Card className="max-w-lg mx-auto p-8 text-center space-y-4 animate-fade-up">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success-100 text-success-600 animate-pop-in">
          <CheckCircle2 className="size-6" />
        </div>
        <h2 className="font-display text-lg font-semibold text-ink-900">Referral created successfully</h2>
        <Badge tone="amber">Pending specialist review</Badge>
        <p className="text-sm text-ink-500">Referral {created.id} for {screening.patientName} has been queued for {destination}.</p>
        <div className="flex gap-3 justify-center">
          <Link to={`/patients/${screening.patientId}`}><Button variant="secondary" size="sm">View patient</Button></Link>
          <Link to="/referrals"><Button size="sm">Go to referrals</Button></Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-up">
      <Link to={`/screening/results/${screening.id}`} state={{ screening }} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
        <ArrowLeft className="size-4" /> Back to result
      </Link>

      <div>
        <h2 className="font-display text-xl font-semibold text-ink-900">Create referral</h2>
        <p className="text-sm text-ink-500 mt-1">Route this patient to a specialist for further evaluation.</p>
      </div>

      <Card className="p-6 space-y-5">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <ReadonlyField label="Patient ID" value={screening.patientId} />
          <ReadonlyField label="Screening ID" value={screening.id} />
        </div>
        <ReadonlyField label="Screening result" value={screening.label || screening.severityLabel} />

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-800">Referral reason</label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-ink-900/15 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink-800">Priority</span>
            <div className="flex gap-2">
              {REFERRAL_PRIORITIES.map((p) => (
                <button type="button" key={p} onClick={() => setPriority(p)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors
                    ${priority === p ? 'border-teal-500 bg-teal-100/60 text-teal-600' : 'border-ink-900/10 text-ink-700 hover:bg-ink-900/5'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="destination" className="mb-1.5 block text-sm font-medium text-ink-800">Destination</label>
            <select
              id="destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-xl border border-ink-900/15 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500"
            >
              {REFERRAL_DESTINATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-800">Reviewer notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context for the receiving specialist…"
              className="w-full rounded-xl border border-ink-900/15 bg-white px-3.5 py-2.5 text-sm placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500"
            />
          </div>

          {error && <p className="text-xs font-medium text-danger-600">{error}</p>}

          <Button type="submit" className="w-full" loading={submitting} icon={Send}>Create referral</Button>
        </form>
      </Card>
    </div>
  );
}

function ReadonlyField({ label, value }) {
  return (
    <div className="rounded-xl bg-ink-900/[0.03] px-3.5 py-2.5">
      <p className="text-xs text-ink-500">{label}</p>
      <p className="font-medium text-ink-900">{value}</p>
    </div>
  );
}
