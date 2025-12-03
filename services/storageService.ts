import { Routine } from '../types';

const STORAGE_KEY = 'zenroutine_data_v1';

export const loadRoutines = (): Routine[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load routines", e);
    return [];
  }
};

export const saveRoutines = (routines: Routine[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(routines));
  } catch (e) {
    console.error("Failed to save routines", e);
  }
};

export const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const isRoutineCompletedToday = (routine: Routine): boolean => {
  const today = getTodayDateString();
  return routine.completedDates.includes(today);
};
