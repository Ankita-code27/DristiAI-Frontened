import { Check } from 'lucide-react';

export default function WizardSteps({ steps, currentIndex }) {
  return (
    <ol className="flex items-center gap-2 mb-6" aria-label="Screening steps">
      {steps.map((label, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <li key={label} className="flex items-center gap-2 flex-1 last:flex-none">
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold shrink-0
                  ${done ? 'bg-teal-500 text-white' : active ? 'bg-ink-900 text-white' : 'bg-ink-900/[0.08] text-ink-500'}`}
              >
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span className={`text-xs font-medium hidden sm:inline ${active ? 'text-ink-900' : 'text-ink-500'}`}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && <div className={`h-px flex-1 ${done ? 'bg-teal-500' : 'bg-ink-900/10'}`} />}
          </li>
        );
      })}
    </ol>
  );
}
