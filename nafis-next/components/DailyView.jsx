"use client";

import { useState, useEffect } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import TaskList from "./TaskList";
import AddTaskModal from "./AddTaskModal";
import { Calendar, Plus, ChevronLeft, ChevronRight } from "lucide-react";

export default function DailyView() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [showAddTask, setShowAddTask] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { tasks, challenge, updateCurrentDay } = usePlannerStore();

  useEffect(() => {
    setMounted(true);
    updateCurrentDay();
  }, [updateCurrentDay]);

  const dayTasks = tasks.filter((task) => task.date === selectedDate);
  const completedTasks = dayTasks.filter(
    (task) => task.status === "completed",
  ).length;
  const totalTasks = dayTasks.length;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const goToPreviousDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - 1);
    setSelectedDate(date.toISOString().split("T")[0]);
  };

  const goToNextDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + 1);
    setSelectedDate(date.toISOString().split("T")[0]);
  };

  const goToToday = () => {
    setSelectedDate(new Date().toISOString().split("T")[0]);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ar-EG", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  if (!mounted) return <div className="p-4 animate-pulse">جاري التحميل...</div>;

  return (
    <div className="page active" style={{ display: "block" }}>
      <div className="flex justify-between items-center mb-4 sm:mb-6 gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-black font-tajawal text-white truncate">
            مهام اليوم
          </h1>
          <p className="text-xs sm:text-sm text-[#6b6b85] mt-1">
            اليوم {challenge.currentDay} من 90
          </p>
        </div>
        <button
          onClick={() => setShowAddTask(true)}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-r from-[#6c63ff] to-[#f5c842] flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
          aria-label="إضافة مهمة"
        >
          <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </button>
      </div>

      <div className="card p-3 sm:p-4 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-4 mb-4">
          <button
            onClick={goToPreviousDay}
            className="min-w-[80px] flex-1 px-3 py-2 md:px-4 md:py-3 bg-[#2a2a3a] text-white rounded-lg hover:bg-[#3a3a4a] transition-colors flex items-center justify-center"
            aria-label="اليوم السابق"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0 flex-[2]">
            <div className="flex items-center gap-2 justify-center mb-1">
              <Calendar className="w-4 h-4 text-[#6c63ff] shrink-0" />
              <span className="text-white font-bold text-sm sm:text-base truncate">
                {formatDate(selectedDate)}
              </span>
            </div>
            {selectedDate !== new Date().toISOString().split("T")[0] && (
              <button
                onClick={goToToday}
                className="text-xs text-[#6c63ff] hover:underline"
              >
                العودة لليوم
              </button>
            )}
          </div>

          <button
            onClick={goToNextDay}
            className="min-w-[80px] flex-1 px-3 py-2 md:px-4 md:py-3 bg-[#2a2a3a] text-white rounded-lg hover:bg-[#3a3a4a] transition-colors flex items-center justify-center"
            aria-label="اليوم التالي"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs sm:text-sm">
            <span className="text-[#6b6b85]">التقدم اليومي</span>
            <span className="text-[#6c63ff] font-bold">{completionRate}%</span>
          </div>
          <div className="h-2 bg-[#2a2a3a] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6c63ff] to-[#36d399] transition-all duration-300"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] sm:text-xs text-[#6b6b85]">
            <span>{completedTasks} مكتملة</span>
            <span>{totalTasks} مهمة</span>
          </div>
        </div>
      </div>

      <TaskList date={selectedDate} />

      {showAddTask && (
        <AddTaskModal
          date={selectedDate}
          onClose={() => setShowAddTask(false)}
        />
      )}
    </div>
  );
}
