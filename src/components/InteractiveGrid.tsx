import React, { useState } from 'react';
import { Layers, Eye, RefreshCw } from 'lucide-react';

interface InteractiveGridProps {
  imageSrc: string;
  imageSize: number;
  patchSize: number;
  attentionHighlights: { x: number; y: number; weight: number }[];
  onPatchClick?: (x: number, y: number) => void;
  selectedPatch: { x: number; y: number } | null;
  showAttentionHeatmap: boolean;
  isLoading: boolean;
  predictedClass?: string;
}

export default function InteractiveGrid({
  imageSrc,
  imageSize,
  patchSize,
  attentionHighlights,
  onPatchClick,
  selectedPatch,
  showAttentionHeatmap,
  isLoading,
  predictedClass
}: InteractiveGridProps) {
  const [hoveredPatch, setHoveredPatch] = useState<{ x: number; y: number } | null>(null);

  const cols = Math.round(imageSize / patchSize);
  const rows = cols;
  const totalPatches = cols * rows;

  // Convert highlights array to an easily queryable Map key: "x,y" => weight
  const highlightMap = React.useMemo(() => {
    const map = new Map<string, number>();
    attentionHighlights.forEach(h => {
      map.set(`${h.x},${h.y}`, h.weight);
    });
    return map;
  }, [attentionHighlights]);

  // If a patch is selected, simulate a dynamic attention map radiating from the selected patch,
  // blended with the actual model highlights to display custom Query-Key similarities.
  const getCellWeight = (x: number, y: number) => {
    const key = `${x},${y}`;
    if (highlightMap.has(key)) {
      return highlightMap.get(key) || 0;
    }
    if (selectedPatch) {
      // Simulate attention based on Euclidean distance to query patch + some high value structures
      const dist = Math.sqrt(Math.pow(x - selectedPatch.x, 2) + Math.pow(y - selectedPatch.y, 2));
      const sig = 2.5; 
      const baseAttn = Math.exp(-Math.pow(dist, 2) / (2 * Math.pow(sig, 2)));
      return baseAttn;
    }
    return 0;
  };

  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const weight = getCellWeight(x, y);
      const isSelected = selectedPatch && selectedPatch.x === x && selectedPatch.y === y;
      const isHovered = hoveredPatch && hoveredPatch.x === x && hoveredPatch.y === y;
      cells.push({ x, y, weight, isSelected, isHovered });
    }
  }

  return (
    <div className="relative flex flex-col items-center bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 md:p-6 overflow-hidden">
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-400 m-2"></div>
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-purple-400 m-2"></div>
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-purple-400 m-2"></div>
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-400 m-2"></div>

      <div className="w-full flex justify-between items-center mb-4 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-mono font-medium uppercase tracking-wider text-white/70">
            Transformer Grid Projection ({cols}×{rows})
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
          <span className="text-[10px] font-mono text-white/40 uppercase">Input Shape: 3×224×224</span>
        </div>
      </div>

      {/* Grid Container */}
      <div className="relative border border-white/10 bg-black rounded-lg overflow-hidden flex items-center justify-center select-none" style={{ width: '100%', maxWidth: '380px', aspectRatio: '1/1' }}>
        {/* The Base Image */}
        <img
          src={imageSrc}
          alt="ViT Input Source"
          className="absolute inset-0 w-full h-full object-cover opacity-85"
          referrerPolicy="no-referrer"
        />

        {/* Patch Overlay Grid */}
        <div 
          className="absolute inset-x-0 inset-y-0 grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`
          }}
        >
          {cells.map((cell, idx) => {
            const opacity = showAttentionHeatmap ? Math.max(0.05, cell.weight * 0.75) : 0.08;
            // Hot amber color for peaks, sapphire for attention lows
            const bgGradient = showAttentionHeatmap
              ? cell.weight > 0.6
                ? `rgba(168, 85, 247, ${opacity})` // Purple
                : cell.weight > 0.3
                ? `rgba(6, 182, 212, ${opacity})` // Cyan
                : `rgba(99, 102, 241, ${Math.max(0.05, opacity * 0.3)})` // Indigo
              : cell.isSelected
              ? 'rgba(6, 182, 212, 0.4)'
              : 'transparent';

            return (
              <div
                key={`${cell.x}-${cell.y}`}
                id={`patch-${cell.x}-${cell.y}`}
                className={`relative group border-[0.5px] cursor-pointer transition-all duration-150 ${
                  cell.isSelected
                    ? 'border-cyan-400 border-2 z-10 shadow-[0_0_10px_rgba(34,211,238,0.7)]'
                    : cell.isHovered
                    ? 'border-white border-[1px] z-10 bg-white/10'
                    : 'border-white/10'
                }`}
                style={{ backgroundColor: bgGradient }}
                onClick={() => onPatchClick && onPatchClick(cell.x, cell.y)}
                onMouseEnter={() => setHoveredPatch({ x: cell.x, y: cell.y })}
                onMouseLeave={() => setHoveredPatch(null)}
              >
                {/* Positional Tag Index on Hover */}
                {cell.isHovered && (
                  <div className="absolute top-1 left-1 bg-black/90 text-[8px] font-mono font-bold text-white px-1 py-0.5 rounded leading-none z-30 pointer-events-none border border-white/10">
                    P_{(cell.y * cols) + cell.x} [{cell.x},{cell.y}]
                  </div>
                )}

                {/* Micro Visual Attention Scalar */}
                {showAttentionHeatmap && cell.weight > 0.1 && (
                  <div className="absolute bottom-1 right-1 pointer-events-none z-20 text-[6px] font-mono text-white/95 font-bold bg-black/75 px-1 py-0.5 rounded scale-75 origin-bottom-right border border-white/5">
                    {cell.weight.toFixed(2)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Dynamic Attention Flow Nodes (Using SVG overlays for attention arcs when selected) */}
        {selectedPatch && showAttentionHeatmap && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
            {cells
              .filter(c => c.weight > 0.35 && !(c.x === selectedPatch.x && c.y === selectedPatch.y))
              .map((c, i) => {
                // Compute source and destination coordinates inside 100% canvas space
                const fromX = ((selectedPatch.x + 0.5) / cols) * 100;
                const fromY = ((selectedPatch.y + 0.5) / rows) * 100;
                const toX = ((c.x + 0.5) / cols) * 100;
                const toY = ((c.y + 0.5) / rows) * 100;

                // Arc bezier curvature offset
                const dx = toX - fromX;
                const dy = toY - fromY;
                const midX = (fromX + toX) / 2 + dy * 0.15;
                const midY = (fromY + toY) / 2 - dx * 0.15;

                return (
                  <g key={`arc-${i}`}>
                    <path
                      d={`M ${fromX}% ${fromY}% Q ${midX}% ${midY}% ${toX}% ${toY}%`}
                      fill="none"
                      stroke={c.weight > 0.6 ? '#c084fc' : '#22d3ee'}
                      strokeWidth={1.5 * c.weight}
                      strokeDasharray="4 2"
                      className="animate-[dash_10s_linear_infinite]"
                      opacity={c.weight * 0.8}
                    />
                    <circle
                      cx={`${toX}%`}
                      cy={`${toY}%`}
                      r={2.5 * c.weight}
                      fill={c.weight > 0.6 ? '#c084fc' : '#22d3ee'}
                      className="animate-ping"
                      style={{ transformOrigin: `${toX}% ${toY}%` }}
                    />
                  </g>
                );
              })}
          </svg>
        )}

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-40 p-6">
            <RefreshCw className="w-8 h-8 text-cyan-405 animate-spin mb-3" />
            <p className="text-xs font-mono text-white/80 tracking-wide text-center uppercase animate-pulse">
              Computing Self-Attention weights...
            </p>
            <p className="text-[10px] font-mono text-cyan-400 mt-1 max-w-[200px] text-center">
              Running forward pass [ViT-B/16 ENCODER] via server...
            </p>
          </div>
        )}
      </div>

      {/* Grid Coordinates Index Guide */}
      <div className="w-full mt-4 bg-white/5 border border-white/10 rounded-xl p-3">
        {selectedPatch ? (
          <div>
            <div className="flex justify-between items-center text-[10px] font-mono text-white/50 mb-1.5 border-b border-white/10 pb-1">
              <span>Active Query Token:</span>
              <span className="text-cyan-405 font-bold">Token #{selectedPatch.y * cols + selectedPatch.x}</span>
            </div>
            <p className="text-xs font-sans text-white/70">
              Patch spatial coordinates: <code className="bg-white/5 border border-white/10 px-1 py-0.5 rounded font-mono text-cyan-300">X={selectedPatch.x}, Y={selectedPatch.y}</code>. The dotted connections display paths attended during the multi-head attention pooling step.
            </p>
          </div>
        ) : (
          <div className="text-center text-white/40">
            <div className="flex justify-center mb-1">
              <Eye className="w-4 h-4 text-white/30 mr-1.5" />
              <span className="text-[11px] font-mono uppercase tracking-wider">Patch Inspector</span>
            </div>
            <p className="text-[11px] font-sans text-white/45 leading-relaxed">
              {showAttentionHeatmap
                ? "This heat map shows the simulated attention intensity learned by the encoder layers. Hover a patch to check its indexes."
                : "Hover patches to inspect spatial index locations. Select any patch grid cell to evaluate simulated self-attention pathways."}
            </p>
          </div>
        )}
      </div>

      {/* Prediction Class Badge */}
      {predictedClass && !isLoading && (
        <div className="mt-4 w-full flex items-center justify-between gap-3 bg-cyan-950/20 border border-cyan-500/20 rounded-xl p-2.5">
          <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">Predicted Class:</span>
          <span className="text-xs text-white font-mono font-medium truncate max-w-[200px]" title={predictedClass}>
            {predictedClass}
          </span>
        </div>
      )}
    </div>
  );
}
