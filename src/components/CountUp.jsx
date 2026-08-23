import { useEffect, useRef, useState } from 'react';

/**
 * CountUp
 * -------
 * Animates from 0 to `value` (the REAL value passed in — never hard-coded)
 * using requestAnimationFrame, cleaned up on unmount/value change.
 * Under prefers-reduced-motion, skips the animation and renders the final
 * value immediately.
 */
export default function CountUp({ value, duration = 900, suffix = '', className = '' }) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    let start = null;
    function tick(ts) {
      if (start === null) start = ts;
      const elapsed = ts - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplay(Math.round(eased * value));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  return <span className={className}>{display}{suffix}</span>;
}
