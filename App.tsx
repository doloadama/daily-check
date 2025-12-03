import React, { useState, useEffect } from 'react';
import { Plus, Wand2, Calendar, Menu, X, Check } from 'lucide-react';
import { Routine, RoutineSuggestion, TimeOfDay } from './types';
import { loadRoutines, saveRoutines, getTodayDateString, isRoutineCompletedToday } from './services/storageService';
import { getMotivationalQuote } from './services/geminiService';
import RoutineList from './components/RoutineList';
import Stats from './components/Stats';
import AICoach from './components/AICoach';

// Helper to generate UUID
const generateId = () => Math.random().toString(36).substr(2, 9);

export default function App() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [showAIModal, setShowAIModal] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [quote, setQuote] = useState<string>("Loading motivation...");
  const [view, setView] = useState<'dashboard' | 'stats'>('dashboard');

  // Form State
  const [newRoutineTitle, setNewRoutineTitle] = useState('');
  const [newRoutineDesc, setNewRoutineDesc] = useState('');
  const [newRoutineTime, setNewRoutineTime] = useState<TimeOfDay>(TimeOfDay.Morning);
  const [newRoutineDuration, setNewRoutineDuration] = useState(15);

  useEffect(() => {
    const loaded = loadRoutines();
    setRoutines(loaded);
  }, []);

  useEffect(() => {
    saveRoutines(routines);
  }, [routines]);

  useEffect(() => {
    const completedCount = routines.filter(isRoutineCompletedToday).length;
    getMotivationalQuote(completedCount).then(setQuote);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routines.length]); // Refresh motivation when routines list changes or on mount (mostly)

  const handleToggleComplete = (id: string) => {
    const today = getTodayDateString();
    setRoutines(prev => prev.map(r => {
      if (r.id !== id) return r;

      const isCompleted = r.completedDates.includes(today);
      let newCompletedDates = [...r.completedDates];
      let newStreak = r.streak;

      if (isCompleted) {
        newCompletedDates = newCompletedDates.filter(d => d !== today);
        // Simplistic streak logic: if unchecking today, maybe reduce streak? 
        // For simplicity, we just decrement if > 0. A real streak calc is complex.
        if (newStreak > 0) newStreak--; 
      } else {
        newCompletedDates.push(today);
        newStreak++;
      }

      return {
        ...r,
        completedDates: newCompletedDates,
        streak: newStreak
      };
    }));
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this routine?')) {
      setRoutines(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoutineTitle.trim()) return;

    const newRoutine: Routine = {
      id: generateId(),
      title: newRoutineTitle,
      description: newRoutineDesc,
      timeOfDay: newRoutineTime,
      durationMinutes: newRoutineDuration,
      streak: 0,
      completedDates: [],
    };

    setRoutines([...routines, newRoutine]);
    setShowAddForm(false);
    // Reset form
    setNewRoutineTitle('');
    setNewRoutineDesc('');
    setNewRoutineTime(TimeOfDay.Morning);
  };

  const handleAddFromAI = (suggestions: RoutineSuggestion[]) => {
    const newRoutines: Routine[] = suggestions.map(s => ({
      id: generateId(),
      title: s.title,
      description: s.description,
      timeOfDay: s.timeOfDay as TimeOfDay, // Cast is safe due to enum mapping in prompt
      durationMinutes: s.durationMinutes,
      streak: 0,
      completedDates: [],
    }));
    setRoutines(prev => [...prev, ...newRoutines]);
  };

  const completedCount = routines.filter(isRoutineCompletedToday).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Mobile-first Navigation */}
      <nav className="fixed top-0 inset-x-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Check className="w-5 h-5 text-white stroke-[3]" />
            </div>
            <span className="font-bold text-lg tracking-tight text-indigo-900">ZenRoutine</span>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setView('dashboard')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${view === 'dashboard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
            >
              Routines
            </button>
            <button 
              onClick={() => setView('stats')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${view === 'stats' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
            >
              Stats
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 pb-28 max-w-2xl mx-auto px-4">
        {/* Header Section */}
        <header className="mb-8">
          <div className="flex items-center text-slate-400 text-sm font-medium mb-1 uppercase tracking-wider">
            <Calendar className="w-4 h-4 mr-2" />
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}
          </h1>
          <div className="bg-indigo-50 border border-indigo-100 text-indigo-800 p-4 rounded-xl text-sm leading-relaxed">
            "{quote}"
          </div>
        </header>

        {view === 'dashboard' ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Today's Tasks <span className="text-slate-400 font-normal text-lg ml-2">{completedCount}/{routines.length}</span>
              </h2>
            </div>
            
            <RoutineList 
              routines={routines} 
              onToggleComplete={handleToggleComplete}
              onDelete={handleDelete}
            />
          </>
        ) : (
          <Stats routines={routines} />
        )}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-4 items-end z-40">
        {/* AI FAB */}
        <button 
          onClick={() => setShowAIModal(true)}
          className="group flex items-center bg-white text-indigo-600 p-3 rounded-full shadow-lg shadow-indigo-100 border border-indigo-50 hover:scale-105 transition-transform"
          title="Ask AI"
        >
          <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs group-hover:mr-2 transition-all duration-300 font-medium">Get Suggestions</span>
          <Wand2 className="w-6 h-6" />
        </button>

        {/* Add Routine FAB */}
        <button 
          onClick={() => setShowAddForm(true)}
          className="bg-indigo-600 text-white p-4 rounded-full shadow-xl shadow-indigo-300 hover:bg-indigo-700 hover:scale-105 transition-transform"
          title="Add Routine"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Manual Add Modal Overlay */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">New Routine</h3>
              <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleAddManual} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newRoutineTitle}
                  onChange={e => setNewRoutineTitle(e.target.value)}
                  placeholder="e.g. Morning Meditation"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  required 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Time of Day</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.values(TimeOfDay) as TimeOfDay[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewRoutineTime(t)}
                      className={`p-2 rounded-lg text-sm border capitalize ${
                        newRoutineTime === t 
                        ? 'bg-indigo-600 text-white border-indigo-600' 
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Duration (min)</label>
                  <input 
                    type="number" 
                    value={newRoutineDuration}
                    onChange={e => setNewRoutineDuration(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    min="1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                <input 
                  type="text" 
                  value={newRoutineDesc}
                  onChange={e => setNewRoutineDesc(e.target.value)}
                  placeholder="Keep it simple..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold text-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors mt-4"
              >
                Create Routine
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Coach Modal */}
      <AICoach 
        isOpen={showAIModal} 
        onClose={() => setShowAIModal(false)} 
        onAddRoutines={handleAddFromAI}
      />
    </div>
  );
}
