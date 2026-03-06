"use client";

import { useState, useEffect } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import { Target, TrendingUp, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function WeeklyGoalsView() {
  const [mounted, setMounted] = useState(false);
  const { weeklyGoals, calculateGoalProgress, challenge } = usePlannerStore();

  useEffect(() => {
    setMounted(true);
    weeklyGoals.forEach((goal) => calculateGoalProgress(goal.id));
  }, [weeklyGoals, calculateGoalProgress]);

  const getCurrentWeek = () => {
    if (!challenge.startDate) return 1;
    const start = new Date(challenge.startDate);
    const today = new Date();
    const diffTime = today - start;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return Math.floor(diffDays / 7) + 1;
  };

  const currentWeek = getCurrentWeek();
  const currentGoal = weeklyGoals.find((g) => g.weekNumber === currentWeek);
  const upcomingGoals = weeklyGoals
    .filter((g) => g.weekNumber > currentWeek)
    .slice(0, 3);
  const completedGoals = weeklyGoals.filter((g) => g.status === "completed");

  if (!mounted) return <div className="p-4 animate-pulse">جاري التحميل...</div>;

  return (
    <div className="page active" style={{ display: "block" }}>
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-black font-tajawal text-white mb-1 sm:mb-2">
          الأهداف الأسبوعية
        </h1>
        <p className="text-xs sm:text-sm text-[#6b6b85]">
          الأسبوع {currentWeek} من 13
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-3 lg:gap-4 mb-4 sm:mb-6">
        <div className="card p-3 sm:p-4 text-center">
          <div className="text-xl sm:text-2xl font-black text-[#6c63ff] mb-1">
            {currentWeek}
          </div>
          <div className="text-[10px] sm:text-xs text-[#6b6b85]">
            الأسبوع الحالي
          </div>
        </div>
        <div className="card p-3 sm:p-4 text-center">
          <div className="text-xl sm:text-2xl font-black text-[#36d399] mb-1">
            {completedGoals.length}
          </div>
          <div className="text-[10px] sm:text-xs text-[#6b6b85]">مكتملة</div>
        </div>
        <div className="card p-3 sm:p-4 text-center">
          <div className="text-xl sm:text-2xl font-black text-[#f5c842] mb-1">
            {weeklyGoals.length}
          </div>
          <div className="text-[10px] sm:text-xs text-[#6b6b85]">إجمالي</div>
        </div>
      </div>

      {currentGoal && (
        <div className="mb-4 sm:mb-6">
          <h2 className="text-base sm:text-lg font-bold text-white mb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-[#6c63ff]" />
            هدف هذا الأسبوع
          </h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-4 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg sm:text-xl font-black text-white mb-2 line-clamp-2">
                  {currentGoal.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#6b6b85] line-clamp-3">
                  {currentGoal.description}
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-2xl sm:text-3xl font-black text-[#6c63ff]">
                  {currentGoal.progress}%
                </div>
              </div>
            </div>
            <div className="h-3 bg-[#2a2a3a] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#6c63ff] to-[#36d399] transition-all duration-500"
                style={{ width: `${currentGoal.progress}%` }}
              />
            </div>
          </motion.div>
        </div>
      )}

      {upcomingGoals.length > 0 && (
        <div className="mb-4 sm:mb-6">
          <h2 className="text-base sm:text-lg font-bold text-white mb-3 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#f5c842]" />
            الأهداف القادمة
          </h2>
          <div className="space-y-3">
            {upcomingGoals.map((goal, index) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-3 sm:p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#2a2a3a] flex items-center justify-center flex-shrink-0">
                    <span className="text-xs sm:text-sm font-bold text-[#6c63ff]">
                      W{goal.weekNumber}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-white text-sm truncate">
                      {goal.title}
                    </h4>
                    <p className="text-xs text-[#6b6b85] line-clamp-2">
                      {goal.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {completedGoals.length > 0 && (
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#36d399]" />
            أهداف مكتملة
          </h2>
          <div className="space-y-2">
            {completedGoals.map((goal) => (
              <div key={goal.id} className="card p-3 sm:p-4 opacity-60">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#36d399] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-white text-sm line-through truncate">
                      {goal.title}
                    </h4>
                    <p className="text-xs text-[#6b6b85]">
                      الأسبوع {goal.weekNumber}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {weeklyGoals.length === 0 && (
        <div className="card p-6 sm:p-8 text-center">
          <Target className="w-10 h-10 sm:w-12 sm:h-12 text-[#6b6b85] mx-auto mb-3" />
          <p className="text-[#6b6b85] text-sm sm:text-base">
            لا توجد أهداف أسبوعية بعد
          </p>
        </div>
      )}
    </div>
  );
}
