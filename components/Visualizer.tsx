import React, { useEffect, useRef, useState } from 'react';
import { JointCoordinates, LinkLengths, LinkageType, SimulationState, MechanismCategory } from '../types';
import { solveFourBarPosition, solveSliderCrankPosition, calculateGrashofCondition } from '../utils/math';
import { Play, Pause, AlertCircle, RefreshCcw } from 'lucide-react';

interface VisualizerProps {
  lengths: LinkLengths;
  category: MechanismCategory;
  onTypeChange: (type: LinkageType) => void;
}

const Visualizer: React.FC<VisualizerProps> = ({ lengths, category, onTypeChange }) => {
  const [sim, setSim] = useState<SimulationState>({
    angle: 0,
    speed: 0.02,
    isPlaying: true,
    direction: 1
  });

  const [coords, setCoords] = useState<JointCoordinates | null>(null);
  const [path, setPath] = useState<{x: number, y: number}[]>([]);
  const requestRef = useRef<number>();
  
  // Update Type Calculation
  useEffect(() => {
    if (category === MechanismCategory.FOUR_BAR) {
      const type = calculateGrashofCondition(lengths);
      onTypeChange(type);
    } else {
      onTypeChange(LinkageType.SLIDER_CRANK);
    }
  }, [lengths, category, onTypeChange]);

  // Main animation loop
  const animate = () => {
    if (sim.isPlaying) {
      setSim(prev => {
        const nextAngle = prev.angle + (prev.speed * prev.direction);
        
        // Speculative check
        let check: JointCoordinates;
        if (category === MechanismCategory.FOUR_BAR) {
           check = solveFourBarPosition(nextAngle, lengths);
        } else {
           check = solveSliderCrankPosition(nextAngle, lengths);
        }
        
        if (check.valid) {
          return { ...prev, angle: nextAngle };
        } else {
          // Limit reversal
          return { 
            ...prev, 
            direction: (prev.direction * -1) as 1 | -1,
            angle: prev.angle - (prev.speed * prev.direction * 2) 
          };
        }
      });
    }
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [sim.isPlaying, lengths, category]);

  // Calculate coordinates
  useEffect(() => {
    let newCoords: JointCoordinates;
    if (category === MechanismCategory.FOUR_BAR) {
       newCoords = solveFourBarPosition(sim.angle, lengths);
    } else {
       newCoords = solveSliderCrankPosition(sim.angle, lengths);
    }
    setCoords(newCoords);

    if (newCoords.valid) {
      setPath(prev => {
        const newPath = [...prev, { x: newCoords.Cx, y: newCoords.Cy }];
        if (newPath.length > 300) return newPath.slice(newPath.length - 300);
        return newPath;
      });
    }
  }, [sim.angle, lengths, category]);

  // Clear path on config change
  useEffect(() => {
    setPath([]);
  }, [lengths, category]);


  const viewBoxSize = 500;
  const offsetX = 100;
  const offsetY = 250;

  const toSvg = (x: number, y: number) => ({
    x: x + offsetX,
    y: -y + offsetY 
  });

  if (!coords) return null;

  const A = toSvg(coords.Ax, coords.Ay);
  const B = toSvg(coords.Bx, coords.By);
  const C = toSvg(coords.Cx, coords.Cy);
  const D = toSvg(coords.Dx, coords.Dy);

  const pathD = path.length > 1 
    ? `M ${path.map(p => {
        const s = toSvg(p.x, p.y);
        return `${s.x},${s.y}`;
      }).join(' L ')}` 
    : '';

  return (
    <div className="relative w-full h-full bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 flex flex-col">
      {/* Overlay Status */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur px-4 py-2 rounded-lg shadow-sm border border-slate-100">
        <div className="text-xs text-slate-500 uppercase font-semibold tracking-wider">输入角度</div>
        <div className="text-xl font-mono text-slate-800">{(sim.angle * (180/Math.PI) % 360).toFixed(0)}°</div>
      </div>

      {!coords.valid && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-red-50/50 backdrop-blur-sm">
           <div className="bg-white p-6 rounded-xl shadow-xl text-center max-w-sm">
             <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
             <h3 className="text-lg font-bold text-slate-800 mb-1">构型无效</h3>
             <p className="text-slate-600">当前参数无法闭合。请调整杆长或重置。</p>
           </div>
        </div>
      )}

      {/* Canvas */}
      <div className="flex-1 min-h-[400px]">
        <svg viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`} className="w-full h-full cursor-crosshair">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Trace Path of C */}
          <path d={pathD} fill="none" stroke="#818cf8" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />

          {/* SHARED: Driver Link (L2) */}
          <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
          <circle cx={A.x} cy={A.y} r="6" fill="white" stroke="#334155" strokeWidth="3" />
          <circle cx={B.x} cy={B.y} r="5" fill="white" stroke="#ef4444" strokeWidth="3" />
          <text x={(A.x+B.x)/2 - 10} y={(A.y+B.y)/2} textAnchor="middle" className="text-xs fill-red-500 font-bold">L2</text>

          {/* SHARED: Coupler (L3) */}
          <line x1={B.x} y1={B.y} x2={C.x} y2={C.y} stroke="#10b981" strokeWidth="6" strokeLinecap="round" />
          
          {category === MechanismCategory.FOUR_BAR ? (
            <>
              {/* Four Bar Specifics: Ground (L1) & Follower (L4) */}
              <line x1={A.x} y1={A.y} x2={D.x} y2={D.y} stroke="#334155" strokeWidth="6" strokeLinecap="round" />
              <text x={(A.x+D.x)/2} y={A.y + 20} textAnchor="middle" className="text-xs fill-slate-500 font-mono">机架 (L1)</text>
              
              <line x1={C.x} y1={C.y} x2={D.x} y2={D.y} stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
              <circle cx={D.x} cy={D.y} r="6" fill="white" stroke="#334155" strokeWidth="3" />
              <circle cx={C.x} cy={C.y} r="5" fill="white" stroke="#f59e0b" strokeWidth="3" />
            </>
          ) : (
            <>
              {/* Slider Crank Specifics: Slider Block & Rail */}
              {/* Guide Rail */}
              <line x1={0} y1={C.y} x2={500} y2={C.y} stroke="#cbd5e1" strokeWidth="2" strokeDasharray="8 4" />
              <text x={450} y={C.y - 10} className="text-xs fill-slate-400">导路 (Offset={lengths.offset})</text>
              
              {/* Slider Block */}
              <rect x={C.x - 20} y={C.y - 15} width="40" height="30" rx="4" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
              <circle cx={C.x} cy={C.y} r="4" fill="white" />
            </>
          )}

        </svg>
      </div>

      {/* Simulation Controls */}
      <div className="h-16 bg-white border-t border-slate-100 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSim(s => ({ ...s, isPlaying: !s.isPlaying }))}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition-colors"
          >
            {sim.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
          </button>
          
          <button 
            onClick={() => {
              setSim(s => ({ ...s, angle: 0, direction: 1 }));
              setPath([]);
            }}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
          >
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-500">速度</span>
          <input 
            type="range" 
            min="0.005" 
            max="0.08" 
            step="0.005"
            value={sim.speed}
            onChange={(e) => setSim(s => ({ ...s, speed: Number(e.target.value) }))}
            className="w-24 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" 
          />
        </div>
      </div>
    </div>
  );
};

export default Visualizer;