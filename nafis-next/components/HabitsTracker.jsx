"use client";

import { useStore } from "@/store/useStore";
import { useState, useEffect } from "react";

export default function HabitsTracker() {
  const { habits, days, toggleHabitForDay, setDayMood, setDayNote, startDate } = useStore();
  const [mounted, setMounted] = useState(false);
  const [note, setNote] = useState("");

  const todayStr = new Date().toISOString().split("T")[0];
  const todayData = days[todayStr] || { habits: {}, mood: "-", note: "" };
  
  const dayN = startDate
    ? Math.floor((new Date() - new Date(startDate)) / 86400000) + 1
    : 1;

  useEffect(() => {
        setMounted(true);
    setNote(todayData.note || "");
  }, [todayData.note]);

  const toggleH = (id) => {
    toggleHabitForDay(todayStr, id);
  };

  const saveNote = (e) => {
    const val = e.target.value;
    setNote(val);
    setDayNote(todayStr, val);
  };

  if (!mounted) return <div className="p-4 animate-pulse">جاري التحميل...</div>;

  const activeHabits = habits.filter(h => h.active);
  const doneCount = activeHabits.filter(h => todayData.habits[h.id]).length;

  return (
    <div className="page active" id="page-today" style={{ display: 'block' }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="text-[12px] text-[#36d399] font-bold mb-1">
            {new Intl.DateTimeFormat('ar-EG', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}
          </div>
          <h1 className="text-2xl font-black font-tajawal m-0 leading-tight">
            مهام اليوم
          </h1>
        </div>
        <div className="day-badge">يوم {Math.min(dayN, 90)}</div>
      </div>

      <div className="card mb-4">
        <div className="flex justify-between items-center mb-4">
          <div className="sec-title m-0">📚 عاداتك</div>
          <div className="text-[13px] font-bold text-[#6c63ff] bg-[#6c63ff]/10 px-3 py-1 rounded-md">
            {doneCount}/{activeHabits.length}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          {activeHabits.length === 0 ? (
             <p className="text-center text-[#6b6b85] py-4 text-xs">مفيش مهام، اضف واحدة بالأسفل 👇</p>
          ) : (
            activeHabits.map(h => {
              const isDone = !!todayData.habits[h.id];
              return (
                <div 
                  key={h.id} 
                  className={`habit-row ${isDone ? 'done' : ''}`}
                  onClick={() => toggleH(h.id)}
                >
                  <div className="habit-check">{isDone ? '✓' : ''}</div>
                  <span className="text-xl">{h.emoji}</span>
                  <span className="font-semibold flex-1 text-sm">{h.name}</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="card">
         <div className="sec-title">📝 اختم يومك</div>
         <label className="text-xs text-[#6b6b85] block mb-2">كيف كان يومك؟</label>
         <div className="mood-row mb-4">
            {['🤩', '😊', '😐', ' خرة '].map(mood => (
               <button 
                  key={mood}
                  onClick={() => setDayMood(todayStr, mood)}
                  className={`mood-btn ${todayData.mood === mood ? 'selected' : ''}`}
               >
                 {mood}
               </button>
            ))}
         </div>
         <label className="text-xs text-[#6b6b85] block mb-2">ملاحظات سريعة (Journal)</label>
         <textarea
            value={note}
            onChange={saveNote}
            placeholder="إيه الإنجاز أو التعلم اللي طلعت بيه النهارده؟..."
            className="w-full h-20 resize-none bg-[#1a1a25] border border-[#2a2a3a] text-[#e8e8f0] rounded-xl p-3 font-cairo text-sm outline-none focus:border-[#6c63ff] transition-colors"
         />
      </div>
    </div>
  );
}
