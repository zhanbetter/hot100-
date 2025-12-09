import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BrainCircuit, RefreshCw, AlertCircle, Loader2, Sparkles, Layers, Trophy, Zap } from 'lucide-react';
import { fetchRandomProblem } from './services/geminiService';
import { FlashCard } from './components/FlashCard';
import { Problem, DifficultyMode, Difficulty } from './types';

const App: React.FC = () => {
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  
  // Difficulty Mode State
  const [mode, setMode] = useState<DifficultyMode>('Random');
  
  // History tracking to reduce duplicates (only stores IDs)
  const seenIdsRef = useRef<string[]>([]);

  const loadProblem = useCallback(async () => {
    setLoading(true);
    setError(null);
    setIsFlipped(false);
    setRevealedHints(0);
    
    try {
      const problem = await fetchRandomProblem(mode, seenIdsRef.current);
      
      // Update history
      if (problem.id && problem.id !== "?") {
        seenIdsRef.current = [...seenIdsRef.current, problem.id];
      }

      setCurrentProblem(problem);
    } catch (err: any) {
      setError(err.message || "获取题目时发生错误。");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    loadProblem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only fetch on mount initially

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleRevealHint = () => {
    if (revealedHints < 2) {
      setRevealedHints(prev => prev + 1);
    }
  };

  const handleModeChange = (newMode: DifficultyMode) => {
    if (newMode !== mode) {
      setMode(newMode);
      // Optional: Automatically load new problem when mode changes?
      // For now, let's keep it manual or trigger effect. 
      // User probably expects immediate change, so let's trigger it via effect dependency or direct call.
      // But we need to update state first. Let's rely on a separate effect or just call loadProblem in next render cycle?
      // Simplest is to just set mode, and let user click "Next" or auto-trigger.
      // Let's auto-trigger for better UX.
      setTimeout(() => {
         // This is a bit hacky to access the updated mode in closure, 
         // but since we added [mode] to loadProblem dependency, we can just use useEffect on mode.
      }, 0);
    }
  };

  // Re-fetch when mode changes
  useEffect(() => {
    loadProblem();
  }, [mode, loadProblem]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col items-center py-8 px-4 overflow-hidden relative">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         <div className="absolute top-[-10%] left-[20%] w-96 h-96 bg-purple-600/20 rounded-full blur-[100px]"></div>
         <div className="absolute bottom-[10%] right-[20%] w-96 h-96 bg-emerald-600/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-4xl z-10 flex flex-col items-center gap-6">
        
        {/* Header */}
        <header className="flex flex-col items-center gap-2 mb-2 text-center">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20">
               <BrainCircuit size={32} className="text-white" />
             </div>
             <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-emerald-400">
               LeetFlip 刷题卡
             </h1>
          </div>
          <p className="text-slate-400 text-sm max-w-md">
            攻克 LeetCode Hot 100 热题。翻转卡片学习，查看参考答案 (Java)。
          </p>
        </header>

        {/* Mode Selector */}
        <div className="bg-slate-800/50 p-1.5 rounded-xl border border-slate-700/50 flex gap-1 shadow-lg backdrop-blur-sm overflow-x-auto max-w-full">
           <ModeButton 
             active={mode === 'Random'} 
             onClick={() => handleModeChange('Random')} 
             icon={<Sparkles size={16} />} 
             label="随机" 
             colorClass="text-indigo-400 bg-indigo-500/20 hover:bg-indigo-500/30 border-indigo-500/30"
           />
           <ModeButton 
             active={mode === Difficulty.Easy} 
             onClick={() => handleModeChange(Difficulty.Easy)} 
             icon={<Zap size={16} />} 
             label="简单" 
             colorClass="text-emerald-400 bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-500/30"
           />
           <ModeButton 
             active={mode === Difficulty.Medium} 
             onClick={() => handleModeChange(Difficulty.Medium)} 
             icon={<Layers size={16} />} 
             label="中等" 
             colorClass="text-amber-400 bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/30"
           />
           <ModeButton 
             active={mode === Difficulty.Hard} 
             onClick={() => handleModeChange(Difficulty.Hard)} 
             icon={<Trophy size={16} />} 
             label="困难" 
             colorClass="text-rose-400 bg-rose-500/20 hover:bg-rose-500/30 border-rose-500/30"
           />
        </div>

        {/* Content Area */}
        <div className="w-full flex justify-center items-center min-h-[600px]">
          {loading ? (
             <div className="flex flex-col items-center gap-4 animate-pulse">
                <Loader2 size={48} className="animate-spin text-indigo-500" />
                <span className="text-slate-500 font-medium">
                   正在抽取{mode === 'Random' ? '一道' : getModeName(mode)}题目 (Java版)...
                </span>
                <div className="text-xs text-slate-600">由 Gemini AI 提供支持</div>
             </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-4 text-center max-w-md bg-rose-950/30 p-8 rounded-2xl border border-rose-900">
              <AlertCircle size={48} className="text-rose-500" />
              <h3 className="text-xl font-semibold text-rose-200">出错了</h3>
              <p className="text-rose-300/80">{error}</p>
              <button 
                onClick={loadProblem}
                className="mt-4 px-6 py-2 bg-rose-800 hover:bg-rose-700 text-white rounded-lg transition-colors font-medium"
              >
                重试
              </button>
            </div>
          ) : currentProblem ? (
            <div className="flex flex-col items-center gap-8 w-full animate-fade-in-up">
              <FlashCard 
                problem={currentProblem}
                isFlipped={isFlipped}
                revealedHints={revealedHints}
                onFlip={handleFlip}
                onRevealHint={handleRevealHint}
              />
              
              <button
                onClick={loadProblem}
                className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-full shadow-lg shadow-emerald-900/40 transition-all hover:scale-105 active:scale-95 font-bold text-lg"
              >
                <RefreshCw size={24} className="group-hover:rotate-180 transition-transform duration-500" />
                下一题
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

// Helper Components
const ModeButton: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  colorClass: string;
}> = ({ active, onClick, icon, label, colorClass }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border
      ${active 
        ? `${colorClass} shadow-md` 
        : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
      }
    `}
  >
    {icon}
    {label}
  </button>
);

const getModeName = (mode: DifficultyMode) => {
  switch (mode) {
    case Difficulty.Easy: return '简单';
    case Difficulty.Medium: return '中等';
    case Difficulty.Hard: return '困难';
    default: return '随机';
  }
};

export default App;