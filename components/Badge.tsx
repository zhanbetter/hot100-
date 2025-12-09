import React from 'react';
import { Difficulty } from '../types';

interface BadgeProps {
  children?: React.ReactNode;
  type?: 'difficulty' | 'tag';
  difficulty?: Difficulty;
}

export const Badge: React.FC<BadgeProps> = ({ children, type = 'tag', difficulty }) => {
  let colorClass = "bg-slate-700 text-slate-300 border-slate-600"; // default tag
  let content = children;

  if (type === 'difficulty') {
    switch (difficulty) {
      case Difficulty.Easy:
        colorClass = "bg-emerald-900/50 text-emerald-400 border-emerald-800";
        content = "简单";
        break;
      case Difficulty.Medium:
        colorClass = "bg-amber-900/50 text-amber-400 border-amber-800";
        content = "中等";
        break;
      case Difficulty.Hard:
        colorClass = "bg-rose-900/50 text-rose-400 border-rose-800";
        content = "困难";
        break;
    }
  }

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass}`}>
      {content}
    </span>
  );
};