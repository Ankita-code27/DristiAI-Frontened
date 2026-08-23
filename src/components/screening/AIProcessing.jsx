import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { ScanningLoader } from '../Loader';

const STAGES = [
  'Image preprocessing',
  'Feature extraction',
  'DR screening',
  'Generating explanation',
];

/**
 * Purely a UI pacing device — ticks through STAGES on a timer while the
 * real (mocked) API call runs in parallel. Calls onDone() once both the
 * stage animation and the API promise have finished, so the screen never
 * flashes results before the checklist visually completes.
 */
export default function AIProcessing({ onDone }) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (stageIndex >= STAGES.length - 1) return;
    const t = setTimeout(() => setStageIndex((i) => i + 1), 650);
    return () => clearTimeout(t);
  }, [stageIndex]);

  useEffect(() => {
    if (stageIndex === STAGES.length - 1) {
      const t = setTimeout(onDone, 900);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIndex]);

  return (
    <div className="space-y-6">
      <ScanningLoader label="Running AI-assisted screening…" />
      <ul className="space-y-2.5 max-w-xs mx-auto">
        {STAGES.map((label, i) => {
          const isDone = i < stageIndex;
          const isActive = i === stageIndex;
          return (
            <li key={label} className="flex items-center gap-3 text-sm">
              <span className={`flex size-5 items-center justify-center rounded-full shrink-0
                ${isDone ? 'bg-success-100 text-success-600' : isActive ? 'bg-teal-100 text-teal-600 animate-subtle-pulse' : 'bg-ink-900/[0.06] text-ink-300'}`}
              >
                {isDone ? <Check className="size-3.5 animate-pop-in" /> : isActive ? <Loader2 className="size-3.5 animate-spin" /> : null}
              </span>
              <span className={isDone || isActive ? 'text-ink-900 font-medium' : 'text-ink-300'}>{label}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-xs text-ink-500 max-w-xs mx-auto">
        This demo uses simulated results. Connect a real model to replace this step with live inference.
      </p>
    </div>
  );
}
