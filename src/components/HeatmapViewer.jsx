import { useState, useRef } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';

const MODES = [
  { id: 'original', label: 'Original' },
  { id: 'heatmap', label: 'Heatmap' },
  { id: 'overlay', label: 'Overlay' },
];

/**
 * HeatmapViewer
 * -------------
 * Works with either:
 *  - `heatmapRegions`: normalized (0-1) {x,y,r,intensity,label} blobs,
 *    rendered as an SVG overlay (today's mock XAI output), or
 *  - `heatmapUrl`: a real heatmap image/base64 from a future XAI service —
 *    pass it and the SVG blob rendering is skipped in favor of the image.
 *
 * Props: imageUrl (required), heatmapRegions, heatmapUrl, className.
 */
export default function HeatmapViewer({ imageUrl, heatmapRegions = [], heatmapUrl, className = '' }) {
  const [mode, setMode] = useState('overlay');
  const [opacity, setOpacity] = useState(0.65);
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const containerRef = useRef(null);

  const originalOpacity = mode === 'heatmap' ? 0 : 1;
  const heatOpacity = mode === 'heatmap' ? 1 : mode === 'overlay' ? opacity : 0;
  const showHeat = mode !== 'original';

  return (
    <div
      ref={containerRef}
      className={`${fullscreen ? 'fixed inset-0 z-50 bg-ink-950 p-6 flex flex-col' : ''} ${className}`}
    >
      {/* Mode tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <div className="inline-flex rounded-xl bg-ink-900/[0.06] p-1" role="tablist" aria-label="View mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors
                ${mode === m.id ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'}
                ${fullscreen && mode !== m.id ? 'text-ink-300 hover:text-white' : ''}`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <IconBtn label="Zoom out" onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))} fullscreen={fullscreen}>
            <ZoomOut className="size-4" />
          </IconBtn>
          <IconBtn label="Zoom in" onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} fullscreen={fullscreen}>
            <ZoomIn className="size-4" />
          </IconBtn>
          <IconBtn label="Reset view" onClick={() => { setZoom(1); setOpacity(0.65); setMode('overlay'); }} fullscreen={fullscreen}>
            <RotateCcw className="size-4" />
          </IconBtn>
          <IconBtn label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} onClick={() => setFullscreen((f) => !f)} fullscreen={fullscreen}>
            {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </IconBtn>
        </div>
      </div>

      {/* Image stage */}
      <div className={`relative rounded-2xl overflow-hidden bg-ink-950 ${fullscreen ? 'flex-1' : 'aspect-square'}`}>
        <div
          className="absolute inset-0 transition-transform duration-200 ease-out"
          style={{ transform: `scale(${zoom})` }}
        >
          <img
            src={imageUrl}
            alt="Fundus scan"
            className="absolute inset-0 size-full object-cover transition-opacity duration-200 ease-out"
            style={{ opacity: originalOpacity }}
          />

          {heatmapUrl ? (
            <img
              src={heatmapUrl}
              alt="AI attention heatmap"
              className="absolute inset-0 size-full object-cover mix-blend-screen transition-opacity duration-200 ease-out"
              style={{ opacity: heatOpacity }}
            />
          ) : (
            <svg
              className="absolute inset-0 size-full transition-opacity duration-200 ease-out"
              viewBox="0 0 1 1"
              preserveAspectRatio="none"
              style={{ opacity: heatOpacity }}
            >
              {mode === 'heatmap' && <rect x="0" y="0" width="1" height="1" fill="#0A1420" />}
              {heatmapRegions.map((r, i) => (
                <circle
                  key={i}
                  cx={r.x} cy={r.y} r={r.r}
                  fill="#D64933"
                  opacity={r.intensity}
                  style={{ filter: 'blur(0.02px)' }}
                />
              ))}
            </svg>
          )}
        </div>
      </div>

      {/* Opacity slider — only meaningful in overlay mode */}
      {mode === 'overlay' && (
        <div className="mt-3 flex items-center gap-3">
          <span className={`text-xs font-medium shrink-0 ${fullscreen ? 'text-ink-300' : 'text-ink-500'}`}>
            Heatmap opacity
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={opacity}
            onChange={(e) => setOpacity(+e.target.value)}
            className="flex-1 accent-retina-500"
            aria-label="Heatmap opacity"
          />
          <span className={`text-xs tabular-nums shrink-0 ${fullscreen ? 'text-ink-300' : 'text-ink-500'}`}>
            {Math.round(opacity * 100)}%
          </span>
        </div>
      )}

      {/* Legend */}
      {showHeat && (
        <div className="mt-3 flex items-center gap-2">
          <span className={`text-xs shrink-0 ${fullscreen ? 'text-ink-300' : 'text-ink-500'}`}>Lower contribution</span>
          <div className="h-2 flex-1 rounded-full" style={{ background: 'linear-gradient(90deg, #0A1420, #D64933)' }} />
          <span className={`text-xs shrink-0 ${fullscreen ? 'text-ink-300' : 'text-ink-500'}`}>Higher contribution</span>
        </div>
      )}
    </div>
  );
}

function IconBtn({ children, label, onClick, fullscreen }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex size-8 items-center justify-center rounded-lg transition-colors
        ${fullscreen ? 'text-ink-300 hover:bg-white/10 hover:text-white' : 'text-ink-500 hover:bg-ink-900/5 hover:text-ink-900'}`}
    >
      {children}
    </button>
  );
}
