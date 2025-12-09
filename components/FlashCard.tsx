import React from 'react';
import { Problem, Difficulty } from '../types';
import { Badge } from './Badge';
import { Eye, Lightbulb, Code2, RotateCw } from 'lucide-react';

interface FlashCardProps {
  problem: Problem;
  isFlipped: boolean;
  revealedHints: number;
  onFlip: () => void;
  onRevealHint: () => void;
}

export const FlashCard: React.FC<FlashCardProps> = ({ 
  problem, 
  isFlipped, 
  revealedHints,
  onFlip,
  onRevealHint 
}) => {
  
  return (
    <div className="w-full max-w-2xl h-[600px] [perspective:1500px] group">
      <div 
        className={`
          relative w-full h-full duration-700 
          [transform-style:preserve-3d] 
          ${isFlipped ? '[transform:rotateY(180deg)]' : ''}
        `}
      >
        {/* --- FRONT SIDE (Problem) --- */}
        <div className="absolute w-full h-full [backface-visibility:hidden]">
          <div className="w-full h-full bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-700 bg-slate-800/50">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-white leading-tight flex items-baseline gap-3">
                  <span className="text-xl text-slate-400 font-mono">#{problem.id}</span>
                  {problem.title}
                </h2>
                <Badge type="difficulty" difficulty={problem.difficulty} />
              </div>
              <div className="flex flex-wrap gap-2">
                {problem.tags.map((tag, i) => (
                  <Badge key={i}>{tag}</Badge>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 overflow-y-auto scrollbar-hide">
              <h3 className="text-sm uppercase tracking-wider text-slate-400 font-semibold mb-3">题目描述</h3>
              <p className="text-slate-200 text-lg leading-relaxed whitespace-pre-wrap">
                {problem.description}
              </p>

              {/* Hints Section */}
              <div className="mt-8 space-y-4">
                {revealedHints >= 1 && (
                  <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-lg p-4 animate-fade-in">
                    <div className="flex items-center gap-2 text-indigo-400 mb-1">
                      <Lightbulb size={16} />
                      <span className="font-semibold text-sm">提示 1</span>
                    </div>
                    <p className="text-indigo-200 text-sm">{problem.hint1}</p>
                  </div>
                )}
                {revealedHints >= 2 && (
                  <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-4 animate-fade-in">
                    <div className="flex items-center gap-2 text-purple-400 mb-1">
                      <Lightbulb size={16} />
                      <span className="font-semibold text-sm">提示 2</span>
                    </div>
                    <p className="text-purple-200 text-sm">{problem.hint2}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Bar */}
            <div className="p-4 bg-slate-900/50 border-t border-slate-700 flex justify-between items-center">
              <button 
                onClick={(e) => { e.stopPropagation(); onRevealHint(); }}
                disabled={revealedHints >= 2}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                  ${revealedHints >= 2 
                    ? 'text-slate-500 cursor-not-allowed' 
                    : 'text-indigo-400 hover:bg-indigo-500/10'
                  }
                `}
              >
                <Lightbulb size={18} />
                {revealedHints === 0 ? "显示提示 1" : revealedHints === 1 ? "显示提示 2" : "提示已显示"}
              </button>

              <button 
                onClick={onFlip}
                className="flex items-center gap-2 px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-medium shadow-lg"
              >
                查看答案 <Eye size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* --- BACK SIDE (Solution) --- */}
        <div className="absolute w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="w-full h-full bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-800 bg-slate-900">
               <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-emerald-400 flex items-center gap-2">
                    <Code2 size={24} /> 参考答案 (Java)
                  </h3>
                  <button 
                    onClick={onFlip}
                    className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition-colors"
                  >
                    <RotateCw size={16} /> 返回题目
                  </button>
               </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto scrollbar-hide bg-[#0d1117]">
               {/* Code Block */}
               <div className="p-6 pb-0">
                  <div className="bg-[#161b22] rounded-lg border border-slate-700/50 p-4 font-mono text-sm overflow-x-auto shadow-inner">
                    <pre className="text-slate-300">
                      <code>{problem.solutionCode}</code>
                    </pre>
                  </div>
               </div>
               
               {/* Explanation */}
               <div className="p-6">
                 <h4 className="text-slate-400 font-semibold mb-2 text-sm uppercase tracking-wider">思路解析</h4>
                 <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                   {problem.solutionExplanation}
                 </p>
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};