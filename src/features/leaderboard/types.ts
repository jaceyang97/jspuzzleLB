export interface Puzzle {
  date_text: string;
  name: string;
  solution_url: string;
  solvers: string[];
}

export interface SolverDistribution {
  onePuzzle: number;
  twoToNine: number;
  tenPlus: number;
}

export interface RisingStar {
  name: string;
  solveRate: number;
  puzzlesSolved: number;
  opportunities: number;
  rank: number;
  firstAppearance: string;
}

export interface LeaderboardData {
  totalPuzzles: number;
  totalMonths: number;
  uniqueSolvers: number;
  solverDistribution?: SolverDistribution;
  topSolvers: Array<{
    name: string;
    puzzlesSolved: number;
    firstAppearance: string;
    lastSolve: string;
  }>;
  longestStreaks: Array<{
    name: string;
    streakLength: number;
    startDate: string;
    endDate: string;
  }>;
  risingStars: RisingStar[];
  risingStarsAsOf?: string | null;
  monthlyBreakdown: { month: string; newSolvers: number; returningSolvers: number }[];
  solversGrowth: { month: string; totalSolvers: number }[];
  mostSolvedPuzzles: { id: string; name: string; solvers: number; solution_url: string }[];
  generatedAt?: string;
}
