export enum Difficulty {
  Easy = "Easy",
  Medium = "Medium",
  Hard = "Hard"
}

export type DifficultyMode = 'Random' | Difficulty;

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  description: string;
  hint1: string;
  hint2: string;
  solutionCode: string;
  solutionExplanation: string;
}

export interface AppState {
  currentProblem: Problem | null;
  loading: boolean;
  error: string | null;
  isFlipped: boolean;
  revealedHints: number; // 0, 1, or 2
}