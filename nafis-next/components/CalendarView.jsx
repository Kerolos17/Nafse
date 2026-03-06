"use client";

import { useMemo, useState } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import { ChevronLeft, ChevronRight } from "lucide-react";

function toDateKey(date) {
  return date.toISOString().split("T")[0];
}

function getMonthName(date) {
  return date.toLocaleDateString("ar-EG", { month: "long", year: "numeric" });
}

export default function CalendarView() {
  const { tasks } = usePlannerStore();
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));

  const monthDays = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstWeekday = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let day = 1; day <= totalDays; day += 1)
      cells.push(new Date(year, month, day));
    return cells;
  }, [monthCursor]);

  const tasksByDate = useMemo(() => {
    const map = new Map();
    tasks.forEach((task) => {
      map.set(task.date, (map.get(task.date) || 0) + 1);
    });
    return map;
  }, [tasks]);

  const selectedTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [tasks, selectedDate],
  );

  return (
    <div className="space-y-4">
      <div className="card p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-4">
          <button
            onClick={() =>
              setMonthCursor(
                (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
              )
            }
            className="w-10 h-10 rounded-lg bg-[#2a2a3a] text-white flex items-center justify-center hover:bg-[#3a3a4a] transition-colors shrink-0"
            aria-label="الشهر السابق"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <h2 className="text-white font-black text-base sm:text-lg text-center truncate">
            {getMonthName(monthCursor)}
          </h2>
          <button
            onClick={() =>
              setMonthCursor(
                (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
              )
            }
            className="w-10 h-10 rounded-lg bg-[#2a2a3a] text-white flex items-center justify-center hover:bg-[#3a3a4a] transition-colors shrink-0"
            aria-label="الشهر التالي"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center text-[11px] sm:text-xs text-[#6b6b85]">
          {["ح", "ن", "ث", "ر", "خ", "ج", "س"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {monthDays.map((date, idx) => {
            if (!date)
              return (
                <div key={`empty-${idx}`} className="h-14 md:h-16 lg:h-20" />
              );

            const dateKey = toDateKey(date);
            const isSelected = dateKey === selectedDate;
            const count = tasksByDate.get(dateKey) || 0;
            const isToday = dateKey === toDateKey(new Date());

            return (
              <button
                key={dateKey}
                onClick={() => setSelectedDate(dateKey)}
                className={`h-14 md:h-16 lg:h-20 rounded-lg border text-xs sm:text-sm transition-colors px-1 ${
                  isSelected
                    ? "bg-[#6c63ff] border-[#6c63ff] text-white"
                    : "bg-[#1a1a2e] border-[#2a2a3a] text-white hover:border-[#6c63ff]"
                }`}
              >
                <div className="leading-tight font-bold">{date.getDate()}</div>
                <div
                  className={`text-[10px] truncate ${isSelected ? "text-white/80" : "text-[#6b6b85]"}`}
                >
                  {count > 0 ? `${count} مهام` : isToday ? "اليوم" : ""}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card p-3 sm:p-4">
        <h3 className="text-white font-bold mb-3 text-sm sm:text-base">
          مهام {selectedDate}
        </h3>
        {selectedTasks.length === 0 && (
          <p className="text-[#6b6b85] text-sm">لا توجد مهام لهذا اليوم.</p>
        )}
        <div className="space-y-2">
          {selectedTasks.map((task) => (
            <div
              key={task.id}
              className="bg-[#1a1a2e] border border-[#2a2a3a] rounded-lg p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-white font-bold text-sm truncate">
                  {task.title}
                </p>
                <span className="text-xs text-[#6b6b85] shrink-0">
                  {task.startTime}
                </span>
              </div>
              {task.description && (
                <p className="text-[#6b6b85] text-xs mt-1 line-clamp-2">
                  {task.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
