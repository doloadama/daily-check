import React, { useState } from 'react';
import { X, Sparkles, Loader2, Plus, ArrowRight } from 'lucide-react';
import { generateRoutineSuggestions } from '../services/geminiService';
import { RoutineSuggestion, TimeOfDay } from '../types';

interface AICoachProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRoutines: (suggestions: RoutineSuggestion[]) => void;
}

const AICoach: React.FC<AICoachProps> = ({ isOpen, onClose, onAddRoutines }) => {
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<RoutineSuggestion[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!goal.trim()) return;
    setLoading(true);
    try {
      const results = await generateRoutineSuggestions(goal);
      setSuggestions(results);
      // Select all by default
      setSelectedIndices(new Set(results.map((_, i) => i)));
    } catch (err) {
      console.error(err);
      alert("Failed to generate suggestions. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (index: number) => {
    const newSet = new Set(selectedIndices);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setSelectedIndices(newSet);
  };

  const handleAddSelected = () => {
    const selected = suggestions.filter((_, i) => selectedIndices.has(i));
    onAddRoutines(selected);
    onClose();
    // Reset state
    setSuggestions([]);
    setGoal('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-indigo-600 p-6 flex justify-between items-start text-white">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-indigo-200" />
              <h2 className="text-xl font-bold">AI Habit Coach</h2>
            </div>
            <p className="text-indigo-100 text-sm">Tell me your goal, and I'll build a routine for you.</p>
          </div>
          <button onClick={onClose} className="text-indigo-200 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {suggestions.length === 0 ? (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">What is your current goal?</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="e.g., 'Get fit for a marathon' or 'Become more mindful'"
                  className="flex-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                />
                <button
                  onClick={handleGenerate}
                  disabled={loading || !goal.trim()}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                  Generate
                </button>
              </div>
              
              <div className="mt-8">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Popular Goals</p>
                <div className="flex flex-wrap gap-2">
                  {['Improve sleep quality', 'Learn a new language', 'Morning productivity', 'Reduce stress'].map(g => (
                    <button 
                      key={g} 
                      onClick={() => setGoal(g)}
                      className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-sm hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">Suggested Routines</h3>
                <button onClick={() => setSuggestions([])} className="text-sm text-indigo-600 hover:underline">
                  Try another goal
                </button>
              </div>
              
              <div className="space-y-3">
                {suggestions.map((item, idx) => (
                  <div 
                    key={idx}
                    onClick={() => toggleSelection(idx)}
                    className={`
                      p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3
                      ${selectedIndices.has(idx) 
                        ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' 
                        : 'border-slate-200 hover:border-slate-300'
                      }
                    `}
                  >
                    <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center flex-shrink-0
                      ${selectedIndices.has(idx) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}
                    `}>
                      {selectedIndices.has(idx) && <Plus className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">{item.title}</h4>
                      <p className="text-sm text-slate-500 mt-1">{item.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 uppercase tracking-wide font-medium">
                        <span>{item.timeOfDay}</span>
                        <span>•</span>
                        <span>{item.durationMinutes} min</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {suggestions.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleAddSelected}
              disabled={selectedIndices.size === 0}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-sm shadow-indigo-200"
            >
              Add {selectedIndices.size} Routines
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AICoach;
