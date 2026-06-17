export interface PlanStep {
  title: string;
  codename: string;
  duration: string;
  difficulty: "Высокая" | "Экстремальная" | "Гипотетическая";
  scientificBasis: string;
  description: string;
  tasks: string[];
  dimensionAspect: string;
}

export interface PlanPhase {
  phaseNumber: number;
  phaseName: string;
  goal: string;
  steps: PlanStep[];
}

export interface SimState {
  numQudits: number;
  quditLevels: number; // e.g. 2 for qubit, 3 for qutrit, 4 for ququat, 8 for high-dim
  coherenceTimeRatio: number; // multiplier for cooling
  errorRate: number; // e.g. 0.01 for 1%
  dimensionalProjection: number; // 3 to 11 dimensions
}

export interface LogMessage {
  id: string;
  sender: "user" | "ai" | "system";
  text: string;
  timestamp: string;
  contextSection?: string;
}
