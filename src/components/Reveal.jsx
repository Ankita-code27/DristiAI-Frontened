/**
 * Reveal
 * ------
 * Thin wrapper that applies the existing `animate-fade-up` rhythm with a
 * per-item stagger delay, for lists/grids where items should cascade in
 * rather than all pop at once. Delay is capped so long lists don't make
 * the last item wait several seconds.
 *
 * Reduced motion is handled globally in index.css (animation-duration and
 * animation-delay are both zeroed under prefers-reduced-motion), so this
 * component needs no extra logic for that case.
 */
export default function Reveal({
  children,
  index = 0,
  as: Tag = 'div',
  className = '',
  maxDelaySteps = 10,
  stepMs = 45,
  ...props
}) {
  const delay = Math.min(index, maxDelaySteps) * stepMs;
  return (
    <Tag className={`animate-fade-up ${className}`} style={{ animationDelay: `${delay}ms` }} {...props}>
      {children}
    </Tag>
  );
}
