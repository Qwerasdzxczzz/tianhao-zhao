import React from 'react';
import { Bot, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Assuming we'd usually use a library, but since I can't add pkg, I'll render simple HTML or just text.
// Actually, I'll stick to simple rendering for safety as I cannot easily add 'react-markdown' without package.json control.
// I'll parse basic markdown headers manually or just display nicely.

interface AnalysisPanelProps {
  analysis: string | null;
  type: string;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, type }) => {
  if (!analysis) return null;

  return (
    <div className="mt-6 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl border border-indigo-100 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-600">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-indigo-900 font-bold">AI 工程分析</h3>
          <p className="text-xs text-indigo-600/80 font-medium">{type}</p>
        </div>
      </div>
      
      <div className="prose prose-sm prose-indigo max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
        {/* Simple rendering of text content */}
        {analysis.split('\n').map((line, i) => {
            if (line.startsWith('###')) return <h4 key={i} className="font-bold mt-4 mb-2 text-indigo-800">{line.replace('###', '')}</h4>;
            if (line.startsWith('**')) return <strong key={i}>{line.replace(/\*\*/g, '')}</strong>;
            if (line.startsWith('- ')) return <li key={i} className="ml-4">{line.replace('- ', '')}</li>;
            return <p key={i} className="mb-2">{line}</p>;
        })}
      </div>
      
      <div className="mt-4 flex justify-end">
        <span className="text-[10px] uppercase tracking-wider text-indigo-400 font-semibold flex items-center gap-1">
          由 Gemini 3 Flash 提供支持 <Bot className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
};

export default AnalysisPanel;