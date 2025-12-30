import React from 'react';
import { LinkLengths, LinkageType, MechanismCategory } from '../types';
import { Settings2, Activity, GitCommit, MoveHorizontal } from 'lucide-react';

interface ControlPanelProps {
  lengths: LinkLengths;
  category: MechanismCategory;
  onChangeCategory: (cat: MechanismCategory) => void;
  onChangeLength: (key: keyof LinkLengths, value: number) => void;
  onPreset: (type: 'crank-rocker' | 'double-crank' | 'double-rocker') => void;
  currentType: LinkageType;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  lengths, 
  category,
  onChangeCategory,
  onChangeLength, 
  onPreset, 
  currentType,
  onAnalyze,
  isAnalyzing
}) => {
  
  const isSlider = category === MechanismCategory.SLIDER_CRANK;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 flex flex-col h-full">
      <div className="flex items-center gap-2 mb-6 text-slate-800">
        <Settings2 className="w-5 h-5" />
        <h2 className="text-lg font-bold">配置面板</h2>
      </div>

      {/* Category Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
        <button 
          onClick={() => onChangeCategory(MechanismCategory.FOUR_BAR)}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${category === MechanismCategory.FOUR_BAR ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <GitCommit className="w-4 h-4" />
          铰链四杆
        </button>
        <button 
          onClick={() => onChangeCategory(MechanismCategory.SLIDER_CRANK)}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${category === MechanismCategory.SLIDER_CRANK ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <MoveHorizontal className="w-4 h-4" />
          曲柄滑块
        </button>
      </div>

      <div className="space-y-6 flex-1">
        {/* L1 Ground - Only for Four Bar */}
        {!isSlider && (
          <div>
            <div className="flex justify-between mb-2 text-sm font-medium text-slate-600">
              <label>L1 机架 (Frame)</label>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono">{lengths.l1}</span>
            </div>
            <input type="range" min={50} max={300} value={lengths.l1} onChange={(e) => onChangeLength('l1', Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
          </div>
        )}

        {/* L2 Crank - Always Visible */}
        <div>
          <div className="flex justify-between mb-2 text-sm font-medium text-slate-600">
            <label>L2 曲柄 (Crank)</label>
            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono">{lengths.l2}</span>
          </div>
          <input type="range" min={20} max={200} value={lengths.l2} onChange={(e) => onChangeLength('l2', Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-500" />
        </div>

        {/* L3 Coupler - Always Visible */}
        <div>
          <div className="flex justify-between mb-2 text-sm font-medium text-slate-600">
            <label>L3 连杆 (Coupler)</label>
            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono">{lengths.l3}</span>
          </div>
          <input type="range" min={50} max={300} value={lengths.l3} onChange={(e) => onChangeLength('l3', Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
        </div>

        {/* L4 Follower - Only for Four Bar */}
        {!isSlider && (
          <div>
            <div className="flex justify-between mb-2 text-sm font-medium text-slate-600">
              <label>L4 摇杆 (Rocker)</label>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono">{lengths.l4}</span>
            </div>
            <input type="range" min={50} max={300} value={lengths.l4} onChange={(e) => onChangeLength('l4', Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500" />
          </div>
        )}

        {/* Offset - Only for Slider Crank */}
        {isSlider && (
          <div>
            <div className="flex justify-between mb-2 text-sm font-medium text-slate-600">
              <label>偏心距 (Eccentricity)</label>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono">{lengths.offset}</span>
            </div>
            <input type="range" min={-100} max={100} value={lengths.offset} onChange={(e) => onChangeLength('offset', Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-violet-500" />
          </div>
        )}
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
        {!isSlider && (
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">快速预设</h3>
            <div className="grid grid-cols-1 gap-2">
              <button onClick={() => onPreset('crank-rocker')} className="px-4 py-2 text-sm text-left bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg transition-colors font-medium">曲柄摇杆机构</button>
              <button onClick={() => onPreset('double-crank')} className="px-4 py-2 text-sm text-left bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors font-medium">双曲柄机构</button>
              <button onClick={() => onPreset('double-rocker')} className="px-4 py-2 text-sm text-left bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg transition-colors font-medium">双摇杆机构</button>
            </div>
          </div>
        )}

        {isSlider && (
           <div>
             <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">提示</h3>
             <p className="text-sm text-slate-500 leading-snug">
               当偏心距为 0 时，为对心曲柄滑块机构，无急回特性。当偏心距不为 0 时，具有急回特性。
             </p>
           </div>
        )}

        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="w-full mt-4 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? (
            <>分析中...</>
          ) : (
            <>
              <Activity className="w-4 h-4" />
              Gemini 智能分析
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ControlPanel;