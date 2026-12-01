import React, { useState } from 'react';
import { BoundingBox } from '../../types/incident';
import { Eye, EyeOff, Sparkles, Scan, ZoomIn } from 'lucide-react';

interface BoundingBoxViewerProps {
  imageUrl: string;
  boxes?: BoundingBox[];
  incidentTitle?: string;
  confidence?: number;
  className?: string;
}

export const BoundingBoxViewer: React.FC<BoundingBoxViewerProps> = ({
  imageUrl,
  boxes = [],
  incidentTitle,
  confidence,
  className = ''
}) => {
  const [showBoxes, setShowBoxes] = useState<boolean>(true);
  const [hoveredBox, setHoveredBox] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  return (
    <div className={`relative rounded-xl overflow-hidden border border-white/10 bg-slate-950 group ${className}`}>
      {/* HUD Top Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-950/80 backdrop-blur-md rounded-md border border-cyan-500/30 text-xs font-mono text-cyan-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Rekognition Vision AI</span>
            {confidence && <span className="text-white font-bold">({confidence}%)</span>}
          </span>

          {boxes.length > 0 && (
            <span className="px-2 py-1 bg-slate-900/80 backdrop-blur-md rounded-md border border-white/10 text-xs font-mono text-slate-300">
              {boxes.length} {boxes.length === 1 ? 'Object' : 'Objects'} Detected
            </span>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {boxes.length > 0 && (
            <button
              onClick={() => setShowBoxes(!showBoxes)}
              className="flex items-center gap-1.5 px-3 py-1 bg-slate-950/80 backdrop-blur-md hover:bg-slate-900 border border-white/15 rounded-md text-xs font-medium text-slate-200 transition-colors shadow-lg"
              title="Toggle AI Bounding Box Overlays"
            >
              {showBoxes ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                  <span>Hide AI Boxes</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Show AI Boxes</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={() => setIsZoomed(!isZoomed)}
            className="p-1.5 bg-slate-950/80 backdrop-blur-md hover:bg-slate-900 border border-white/15 rounded-md text-slate-300 transition-colors"
            title="Toggle Zoom"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Image Container */}
      <div className={`relative w-full overflow-hidden transition-all duration-300 ${isZoomed ? 'cursor-zoom-out' : 'cursor-default'}`} onClick={() => isZoomed && setIsZoomed(false)}>
        <img
          src={imageUrl}
          alt={incidentTitle || "Incident Evidence"}
          className={`w-full object-cover transition-transform duration-500 ${isZoomed ? 'scale-125' : 'scale-100'} max-h-[520px]`}
        />

        {/* AI Bounding Boxes Layer */}
        {showBoxes && boxes.map((box, idx) => {
          const isHovered = hoveredBox === idx;
          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredBox(idx)}
              onMouseLeave={() => setHoveredBox(null)}
              className={`absolute transition-all duration-200 border-2 rounded ${
                isHovered
                  ? 'border-cyan-300 bg-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.6)] z-10'
                  : 'border-cyan-400/90 bg-cyan-500/10 shadow-[0_0_8px_rgba(6,182,212,0.3)]'
              }`}
              style={{
                left: `${box.left}%`,
                top: `${box.top}%`,
                width: `${box.width}%`,
                height: `${box.height}%`
              }}
            >
              {/* Corner crosshair markers for high-tech HUD look */}
              <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-cyan-200" />
              <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-cyan-200" />
              <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-cyan-200" />
              <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-cyan-200" />

              {/* Tag Label */}
              <div
                className={`absolute -top-6 left-0 px-2 py-0.5 rounded text-[11px] font-mono font-bold whitespace-nowrap shadow-md transition-all ${
                  isHovered ? 'bg-cyan-400 text-slate-950 scale-105' : 'bg-slate-900/90 text-cyan-300 border border-cyan-500/40'
                }`}
              >
                {box.label}
              </div>
            </div>
          );
        })}

        {/* High-tech scanline HUD overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(18,24,38,0)_50%,rgba(0,0,0,0.6)_50%)] bg-[length:100%_4px]" />
      </div>

      {/* Bottom Bar Info */}
      <div className="px-4 py-2.5 bg-slate-900/95 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <Scan className="w-3.5 h-3.5 text-cyan-400" />
          <span>S3 URI: s3://roadsafety-incident-evidence-prod-apse1/...</span>
        </div>
        <span className="text-slate-500">Rekognition Custom Vision v3.2</span>
      </div>
    </div>
  );
};
