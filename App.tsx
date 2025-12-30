import React, { useState, useCallback } from 'react';
import { LinkLengths, LinkageType, MechanismCategory } from './types';
import ControlPanel from './components/ControlPanel';
import Visualizer from './components/Visualizer';
import AnalysisPanel from './components/AnalysisPanel';
import { analyzeMechanism } from './utils/geminiService';
import { Cpu, Info } from 'lucide-react';

const App: React.FC = () => {
  const [category, setCategory] = useState<MechanismCategory>(MechanismCategory.FOUR_BAR);
  const [lengths, setLengths] = useState<LinkLengths>({
    l1: 200, // Ground
    l2: 60,  // Crank
    l3: 150, // Coupler
    l4: 120, // Rocker
    offset: 0 // Eccentricity
  });

  const [currentType, setCurrentType] = useState<LinkageType>(LinkageType.CRANK_ROCKER);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleLengthChange = (key: keyof LinkLengths, value: number) => {
    setLengths(prev => ({ ...prev, [key]: value }));
    setAnalysis(null);
  };

  const handleCategoryChange = (newCategory: MechanismCategory) => {
    setCategory(newCategory);
    setAnalysis(null);
    // Reset to sensible defaults when switching
    if (newCategory === MechanismCategory.SLIDER_CRANK) {
      setLengths(prev => ({ ...prev, l2: 60, l3: 200, offset: 40 }));
    } else {
      setLengths(prev => ({ ...prev, l1: 200, l2: 60, l3: 150, l4: 120, offset: 0 }));
    }
  };

  const applyPreset = (type: 'crank-rocker' | 'double-crank' | 'double-rocker') => {
    // Only applies to Four Bar currently
    if (category !== MechanismCategory.FOUR_BAR) return;

    switch (type) {
      case 'crank-rocker':
        setLengths({ ...lengths, l1: 200, l2: 60, l3: 180, l4: 150 });
        break;
      case 'double-crank':
        setLengths({ ...lengths, l1: 60, l2: 150, l3: 120, l4: 180 });
        break;
      case 'double-rocker':
        setLengths({ ...lengths, l1: 180, l2: 150, l3: 60, l4: 180 });
        break;
    }
    setAnalysis(null);
  };

  const handleAnalyze = async () => {
    if (!process.env.API_KEY) {
      alert("请先配置 API Key (REACT_APP_GEMINI_API_KEY) 以使用 AI 功能。");
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const result = await analyzeMechanism(lengths, currentType, category);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <Cpu className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              平面机构探索
            </h1>
          </div>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-600 transition-colors">
            <Info className="w-5 h-5" />
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Visualizer */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-1">
              <div className="aspect-[4/3] w-full">
                <Visualizer 
                  lengths={lengths} 
                  category={category}
                  onTypeChange={setCurrentType} 
                />
              </div>
            </div>

            {/* AI Analysis Result Area */}
            <AnalysisPanel analysis={analysis} type={category === MechanismCategory.SLIDER_CRANK ? '曲柄滑块机构' : currentType} />
          </div>

          {/* Right Column: Controls & Info */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Current Type Indicator */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Cpu className="w-24 h-24" />
              </div>
              <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">当前机构类型</h2>
              <div className="text-2xl font-bold text-white mb-2">
                {category === MechanismCategory.SLIDER_CRANK ? "曲柄滑块机构" : currentType}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {category === MechanismCategory.SLIDER_CRANK 
                  ? "将旋转运动转换为直线往复运动（或反之）。广泛应用于内燃机和压力机中。"
                  : "基于格拉晓夫定律 (Grashof's Law) 判定。分类决定了主动件和从动件的运动范围。"}
              </p>
            </div>

            {/* Controls */}
            <div className="flex-1">
              <ControlPanel 
                lengths={lengths}
                category={category}
                onChangeCategory={handleCategoryChange}
                onChangeLength={handleLengthChange}
                onPreset={applyPreset}
                currentType={currentType}
                onAnalyze={handleAnalyze}
                isAnalyzing={isAnalyzing}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;