import React from 'react';
import { Routine, TimeOfDay } from '../types';
import { isRoutineCompletedToday } from '../services/storageService';
import { CheckCircle2, Circle, Trash2, Clock, Flame } from 'lucide-react';

interface RoutineListProps {
  routines: Routine[];
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

const RoutineList: React.FC<RoutineListProps> = ({ routines, onToggleComplete, onDelete }) => {
  const groupedRoutines = {
    [TimeOfDay.Morning]: routines.filter(r => r.timeOfDay === TimeOfDay.Morning),
    [TimeOfDay.Afternoon]: routines.filter(r => r.timeOfDay === TimeOfDay.Afternoon),
    [TimeOfDay.Evening]: routines.filter(r => r.timeOfDay === TimeOfDay.Evening),
    [TimeOfDay.Anytime]: routines.filter(r => r.timeOfDay === TimeOfDay.Anytime),
  };

  const sections = [
    { key: TimeOfDay.Morning, label: 'Morning', color: 'text-amber-600', bg: 'bg-amber-50' },
    { key: TimeOfDay.Afternoon, label: 'Afternoon', color: 'text-orange-600', bg: 'bg-orange-50' },
    { key: TimeOfDay.Evening, label: 'Evening', color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { key: TimeOfDay.Anytime, label: 'Anytime', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-8 pb-20">
      {sections.map((section) => {
        const items = groupedRoutines[section.key as TimeOfDay];
        if (items.length === 0) return null;

        return (
          <div key={section.key} className="space-y-3">
            <h3 className={`text-sm font-bold uppercase tracking-wider ${section.color} ml-1`}>
              {section.label}
            </h3>
            <div className="grid gap-4">
              {items.map(routine => {
                const isCompleted = isRoutineCompletedToday(routine);
                return (
                  <div 
                    key={routine.id} 
                    className={`
                      relative group flex items-center p-4 rounded-xl border transition-all duration-200
                      ${isCompleted 
                        ? 'bg-slate-50 border-slate-200 opacity-75' 
                        : 'bg-white border-slate-100 shadow-sm hover:shadow-md hover:border-slate-300'
                      }
                    `}
                  >
                    <button
                      onClick={() => onToggleComplete(routine.id)}
                      className="flex-shrink-0 mr-4 text-slate-400 hover:text-indigo-600 transition-colors focus:outline-none"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-8 h-8 text-emerald-500 fill-emerald-50" />
                      ) : (
                        <Circle className="w-8 h-8" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                         <h4 className={`text-lg font-medium truncate ${isCompleted ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                          {routine.title}
                        </h4>
                        {routine.streak > 0 && (
                          <span className="flex items-center text-xs font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">
                            <Flame className="w-3 h-3 mr-1" />
                            {routine.streak}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center text-sm text-slate-500 mt-1 space-x-3">
                        {routine.description && (
                          <p className="truncate max-w-[200px]">{routine.description}</p>
                        )}
                        <span className="flex items-center text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                          <Clock className="w-3 h-3 mr-1" />
                          {routine.durationMinutes}m
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={() => onDelete(routine.id)}
                      className="ml-2 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete routine"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      
      {routines.length === 0 && (
        <div className="text-center py-20 px-4">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">No routines yet</h3>
          <p className="text-slate-500 mt-2 max-w-xs mx-auto">
            Start by adding a new routine manually, or ask AI to suggest a plan for you.
          </p>
        </div>
      )}
    </div>
  );
};

export default RoutineList;
