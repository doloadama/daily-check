export interface Routine {
  id: string;
  title: string;
  description?: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'anytime';
  durationMinutes: number;
  streak: number;
  completedDates: string[]; // ISO date strings YYYY-MM-DD
  icon?: string;
}

export enum TimeOfDay {
  Morning = 'morning',
  Afternoon = 'afternoon',
  Evening = 'evening',
  Anytime = 'anytime',
}

export interface RoutineSuggestion {
  title: string;
  description: string;
  timeOfDay: string; // Will map to TimeOfDay
  durationMinutes: number;
}

export interface CompletionStats {
  date: string;
  count: number;
}
