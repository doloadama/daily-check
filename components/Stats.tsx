import React from 'react';
import { Routine } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { isRoutineCompletedToday } from '../services/storageService';

interface StatsProps {
  routines: Routine[];
}

const Stats: React.FC<StatsProps> = ({ routines }) => {
  const completedToday = routines.filter(isRoutineCompletedToday).length;
  const total = routines.length;
  const percentage = total > 0 ? Math.round((completedToday / total) * 100) : 0;

  // Mock historical data for the chart (in a real app, this would come from logs)
  // Generating pseudo-random data based on routine history
  const data = [
    { name: 'Mon', completed: Math.max(0, completedToday - 2) },
    { name: 'Tue', completed: Math.max(0, completedToday - 1) },
    { name: 'Wed', completed: Math.max(0, completedToday + 1) },
    { name: 'Thu', completed: Math.max(0, completedToday - 3) },
    { name: 'Fri', completed: Math.max(0, completedToday) },
    { name: 'Sat', completed: completedToday },
    { name: 'Sun', completed: completedToday },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Your Progress</h2>
          <p className="text-sm text-slate-500">Weekly completion rate</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-black text-indigo-600">{percentage}%</div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Today</div>
        </div>
      </div>

      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 12 }} 
              dy={10}
            />
            <Tooltip 
              cursor={{ fill: '#f1f5f9', radius: 4 }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="completed" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === 6 ? '#4f46e5' : '#cbd5e1'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 flex justify-between items-center text-sm border-t border-slate-100 pt-4">
        <div className="flex flex-col">
          <span className="text-slate-400">Current Streak</span>
          <span className="font-bold text-slate-800">
             {routines.reduce((acc, curr) => acc + (curr.streak > 0 ? 1 : 0), 0)} active habits
          </span>
        </div>
        <div className="flex flex-col text-right">
          <span className="text-slate-400">Total Habits</span>
          <span className="font-bold text-slate-800">{routines.length}</span>
        </div>
      </div>
    </div>
  );
};

export default Stats;
