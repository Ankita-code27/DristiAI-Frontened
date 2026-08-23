import { useId } from 'react';

/**
 * RetinaHeroAnimation
 * --------------------
 * A self-contained, dependency-free hero visual: a stylized eye opens,
 * the camera "zooms" into the iris, and the view dissolves into a
 * fundus (retina) scan with a scanning ring, sweeping line, and
 * detection markers — then reverses and loops.
 *
 * Pure SVG + CSS transforms/opacity (GPU-friendly, no layout thrash).
 * Respects prefers-reduced-motion by freezing on a static "mid-scan" frame.
 *
 * Props:
 *  - durationSeconds: full loop length. Larger = calmer/slower. Try 7–12.
 *  - fundusImageUrl: optional. Pass a real fundus photo URL to use it in
 *    place of the synthetic gradient retina once you have real imagery —
 *    the scan ring / sweep line / detection dots still render on top of it.
 *  - className / style: sizing is controlled entirely by the parent
 *    (the SVG fills its container at 100% width/height), so just wrap
 *    this in a sized div to control size at each breakpoint.
 */
export default function RetinaHeroAnimation({
  durationSeconds = 9,
  fundusImageUrl,
  className = '',
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');

  const eyeClip = `dai-eyeclip-${uid}`;
  const irisGrad = `dai-iris-${uid}`;
  const fundusGrad = `dai-fundus-${uid}`;
  const fundusClip = `dai-fundusclip-${uid}`;

  return (
    <div
      className={`dai-eye-${uid} relative aspect-square ${className}`}
      style={{ '--dai-duration': `${durationSeconds}s` }}
      aria-hidden="true"
    >
      {/* Soft ambient glow behind the eye */}
      <div className="dai-glow absolute inset-[-18%] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(44,138,148,0.35) 0%, rgba(44,138,148,0.12) 45%, transparent 72%)' }} />

      {/* Subtle radar scan rings */}
      <div className="dai-ring dai-ring-1 absolute inset-0 rounded-full border border-teal-400/40 pointer-events-none" />
      <div className="dai-ring dai-ring-2 absolute inset-0 rounded-full border border-teal-400/40 pointer-events-none" />
      <div className="dai-ring dai-ring-3 absolute inset-0 rounded-full border border-teal-400/40 pointer-events-none" />

      <div className="dai-breathe relative">
      <svg viewBox="0 0 200 200" width="100%" height="100%" className="block overflow-visible">
        <defs>
          <clipPath id={eyeClip}>
            <path d="M20,100 C50,58 150,58 180,100 C150,142 50,142 20,100 Z" />
          </clipPath>
          <clipPath id={fundusClip}>
            <circle cx="100" cy="100" r="90" />
          </clipPath>
          <radialGradient id={irisGrad} cx="45%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#2C8A94" />
            <stop offset="55%" stopColor="#175860" />
            <stop offset="100%" stopColor="#0A1420" />
          </radialGradient>
          <radialGradient id={fundusGrad} cx="50%" cy="50%" r="62%">
            <stop offset="0%" stopColor="#B6371F" />
            <stop offset="45%" stopColor="#7A2417" />
            <stop offset="100%" stopColor="#0A1420" />
          </radialGradient>
          <linearGradient id={`dai-scangrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2C8A94" stopOpacity="0" />
            <stop offset="50%" stopColor="#8FD6DC" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#2C8A94" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#${eyeClip})`}>
          {/* sclera */}
          <rect x="0" y="0" width="200" height="200" fill="#E9EFF3" />

          {/* Fundus / retina reveal layer — fades in as the "camera" pushes past the pupil */}
          <g className="dai-fundus">
            {fundusImageUrl ? (
              <image
                href={fundusImageUrl}
                x="10" y="10" width="180" height="180"
                clipPath={`url(#${fundusClip})`}
                preserveAspectRatio="xMidYMid slice"
              />
            ) : (
              <>
                <circle cx="100" cy="100" r="90" fill={`url(#${fundusGrad})`} />
                <path d="M100 40 C 130 60, 145 100, 115 130 C 95 150, 65 140, 55 165"
                  stroke="#E4633F" strokeWidth="2.2" fill="none" opacity="0.85" />
                <path d="M100 40 C 75 65, 62 100, 90 120 C 105 130, 128 122, 140 145"
                  stroke="#E4633F" strokeWidth="1.6" fill="none" opacity="0.6" />
                <path d="M100 40 C 110 80, 100 115, 70 130"
                  stroke="#E4633F" strokeWidth="1.3" fill="none" opacity="0.45" />
                <circle cx="100" cy="86" r="10" fill="#F7F9FB" opacity="0.85" />
              </>
            )}

            {/* AI scan overlay — always present so it reads as "analysis", even on a real photo */}
            <circle className="dai-scan-ring" cx="100" cy="100" r="68"
              fill="none" stroke="#2C8A94" strokeWidth="1.4" strokeDasharray="6 10" opacity="0.85" />
            <rect className="dai-scan-line" x="16" y="0" width="168" height="8"
              fill={`url(#dai-scangrad-${uid})`} />
            <circle className="dai-dot dai-dot-1" cx="128" cy="96" r="3.2" fill="#D64933" />
            <circle className="dai-dot dai-dot-2" cx="80" cy="118" r="2.6" fill="#E8A33D" />
            <circle className="dai-dot dai-dot-3" cx="110" cy="132" r="2.4" fill="#D64933" />
          </g>

          {/* Iris / pupil — this is what "zooms" toward camera */}
          <g className="dai-iris-group">
            <circle cx="100" cy="100" r="34" fill={`url(#${irisGrad})`} />
            <g className="dai-iris-fibers" stroke="#E4633F" strokeWidth="0.6" opacity="0.35">
              {Array.from({ length: 16 }).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                return (
                  <line
                    key={i}
                    x1={100 + Math.cos(a) * 16} y1={100 + Math.sin(a) * 16}
                    x2={100 + Math.cos(a) * 33} y2={100 + Math.sin(a) * 33}
                  />
                );
              })}
            </g>
            <circle cx="100" cy="100" r="15" fill="#0A1420" />
            <ellipse className="dai-highlight" cx="92" cy="92" rx="4.5" ry="6" fill="#FFFFFF" opacity="0.85" />
          </g>
        </g>

        {/* Eyelids sit above the clipped content */}
        <path className="dai-lid-top" d="M20,100 C50,58 150,58 180,100 L20,100 Z" fill="#0F1B2E" />
        <path className="dai-lid-bottom" d="M20,100 C50,142 150,142 180,100 L20,100 Z" fill="#0F1B2E" />

        {/* Lash-line seam, visible only while closed */}
        <path className="dai-seam" d="M22,100 C60,96 140,96 178,100"
          stroke="#3E5878" strokeWidth="1.4" fill="none" strokeLinecap="round" />

        {/* Fine outline for definition when open */}
        <path d="M20,100 C50,58 150,58 180,100 C150,142 50,142 20,100 Z"
          fill="none" stroke="#1E3350" strokeWidth="1.2" opacity="0.6" />
      </svg>
      </div>

      <style>{`
        .dai-eye-${uid} { --dai-duration: ${durationSeconds}s; }

        .dai-eye-${uid} .dai-lid-top,
        .dai-eye-${uid} .dai-lid-bottom,
        .dai-eye-${uid} .dai-seam,
        .dai-eye-${uid} .dai-iris-group,
        .dai-eye-${uid} .dai-fundus {
          transform-box: fill-box;
          will-change: transform, opacity;
        }

        .dai-eye-${uid} .dai-lid-top {
          transform-origin: 50% 100%;
          animation: dai-lid-${uid} var(--dai-duration) cubic-bezier(0.65, 0, 0.35, 1) infinite;
        }
        .dai-eye-${uid} .dai-lid-bottom {
          transform-origin: 50% 0%;
          animation: dai-lid-${uid} var(--dai-duration) cubic-bezier(0.65, 0, 0.35, 1) infinite;
        }
        .dai-eye-${uid} .dai-seam {
          transform-origin: 50% 50%;
          animation: dai-seam-${uid} var(--dai-duration) ease-in-out infinite;
        }
        .dai-eye-${uid} .dai-iris-group {
          transform-origin: 50% 50%;
          animation: dai-iris-${uid} var(--dai-duration) cubic-bezier(0.45, 0, 0.4, 1) infinite;
        }
        .dai-eye-${uid} .dai-fundus {
          transform-origin: 50% 50%;
          animation: dai-fundus-${uid} var(--dai-duration) cubic-bezier(0.45, 0, 0.4, 1) infinite;
        }
        .dai-eye-${uid} .dai-scan-ring {
          transform-box: fill-box;
          transform-origin: 50% 50%;
          animation: dai-rotate-${uid} 7s linear infinite;
        }
        .dai-eye-${uid} .dai-scan-line {
          animation: dai-scanline-${uid} calc(var(--dai-duration) * 0.42) ease-in-out infinite;
        }
        .dai-eye-${uid} .dai-dot { transform-box: fill-box; transform-origin: 50% 50%; }
        .dai-eye-${uid} .dai-dot-1 { animation: dai-dotpulse-${uid} 2.6s ease-in-out infinite; }
        .dai-eye-${uid} .dai-dot-2 { animation: dai-dotpulse-${uid} 2.6s ease-in-out infinite 0.6s; }
        .dai-eye-${uid} .dai-dot-3 { animation: dai-dotpulse-${uid} 2.6s ease-in-out infinite 1.2s; }
        .dai-eye-${uid} .dai-highlight {
          transform-box: fill-box;
          transform-origin: 50% 50%;
          animation: dai-shimmer-${uid} 4s ease-in-out infinite;
        }

        /* --- Eyelids: closed -> open -> hold -> close (loop) --- */
        @keyframes dai-lid-${uid} {
          0%   { transform: scaleY(1); }
          9%   { transform: scaleY(1); }
          26%  { transform: scaleY(0); }
          82%  { transform: scaleY(0); }
          96%  { transform: scaleY(1); }
          100% { transform: scaleY(1); }
        }
        @keyframes dai-seam-${uid} {
          0%   { opacity: 1; }
          7%   { opacity: 1; }
          22%  { opacity: 0; }
          85%  { opacity: 0; }
          95%  { opacity: 1; }
          100% { opacity: 1; }
        }

        /* --- Iris: open, zoom toward camera, dissolve, return --- */
        @keyframes dai-iris-${uid} {
          0%   { transform: scale(1);    opacity: 1; }
          26%  { transform: scale(1);    opacity: 1; }
          46%  { transform: scale(1.15); opacity: 1; }
          58%  { transform: scale(2.5);  opacity: 0.15; }
          61%  { transform: scale(2.5);  opacity: 0; }
          84%  { transform: scale(2.5);  opacity: 0; }
          90%  { transform: scale(1);    opacity: 1; }
          100% { transform: scale(1);    opacity: 1; }
        }

        /* --- Fundus: hidden, fades in once zoom lands, holds for scan, fades out --- */
        @keyframes dai-fundus-${uid} {
          0%   { opacity: 0; transform: scale(0.94); }
          52%  { opacity: 0; transform: scale(0.94); }
          62%  { opacity: 1; transform: scale(1); }
          80%  { opacity: 1; transform: scale(1); }
          88%  { opacity: 0; transform: scale(0.94); }
          100% { opacity: 0; transform: scale(0.94); }
        }

        @keyframes dai-rotate-${uid} { to { transform: rotate(360deg); } }

        @keyframes dai-scanline-${uid} {
          0%   { transform: translateY(30px); opacity: 0; }
          15%  { opacity: 1; }
          85%  { opacity: 1; }
          100% { transform: translateY(150px); opacity: 0; }
        }

        @keyframes dai-dotpulse-${uid} {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50%      { opacity: 1;    transform: scale(1.5); }
        }

        @keyframes dai-shimmer-${uid} {
          0%, 100% { opacity: 0.85; }
          50%      { opacity: 0.5; }
        }

        .dai-eye-${uid} .dai-glow {
          animation: dai-glowpulse-${uid} 5s ease-in-out infinite;
        }
        .dai-eye-${uid} .dai-ring {
          animation: dai-radar-${uid} 4.5s cubic-bezier(0.2, 0.6, 0.4, 1) infinite;
        }
        .dai-eye-${uid} .dai-ring-2 { animation-delay: 1.5s; }
        .dai-eye-${uid} .dai-ring-3 { animation-delay: 3s; }
        .dai-eye-${uid} .dai-breathe {
          animation: dai-breathe-${uid} 6s ease-in-out infinite;
          transform-origin: 50% 50%;
        }

        @keyframes dai-glowpulse-${uid} {
          0%, 100% { opacity: 0.7; }
          50%      { opacity: 1; }
        }
        @keyframes dai-radar-${uid} {
          0%   { transform: scale(0.82); opacity: 0.5; }
          100% { transform: scale(1.28); opacity: 0; }
        }
        @keyframes dai-breathe-${uid} {
          0%, 100% { transform: scale(1); }
          50%      { transform: scale(1.018); }
        }

        /* --- Reduced motion: freeze on a calm, static mid-scan composite --- */
        @media (prefers-reduced-motion: reduce) {
          .dai-eye-${uid} .dai-glow,
          .dai-eye-${uid} .dai-ring,
          .dai-eye-${uid} .dai-breathe,
          .dai-eye-${uid} .dai-lid-top,
          .dai-eye-${uid} .dai-lid-bottom,
          .dai-eye-${uid} .dai-seam,
          .dai-eye-${uid} .dai-iris-group,
          .dai-eye-${uid} .dai-fundus,
          .dai-eye-${uid} .dai-scan-ring,
          .dai-eye-${uid} .dai-scan-line,
          .dai-eye-${uid} .dai-dot,
          .dai-eye-${uid} .dai-highlight {
            animation: none !important;
          }
          .dai-eye-${uid} .dai-lid-top,
          .dai-eye-${uid} .dai-lid-bottom { transform: scaleY(0); }
          .dai-eye-${uid} .dai-seam { opacity: 0; }
          .dai-eye-${uid} .dai-iris-group { opacity: 0.4; transform: scale(1.5); }
          .dai-eye-${uid} .dai-fundus { opacity: 1; transform: scale(1); }
          .dai-eye-${uid} .dai-scan-line { opacity: 0; }
          .dai-eye-${uid} .dai-dot { opacity: 0.7; }
          .dai-eye-${uid} .dai-ring { opacity: 0; }
          .dai-eye-${uid} .dai-glow { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
