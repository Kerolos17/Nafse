"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePlannerStore } from "@/store/usePlannerStore";
import DailyView from "@/components/DailyView";
import WeeklyGoalsView from "@/components/WeeklyGoalsView";
import CalendarView from "@/components/CalendarView";
import PlannerChatView from "@/components/PlannerChatView";
import { Home, Target, Calendar, MessageCircle } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const { user } = usePlannerStore();
  const [activeTab, setActiveTab] = useState("daily");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user.completedOnboarding) {
      router.push("/onboarding");
    }
  }, [mounted, user.completedOnboarding, router]);

  if (!mounted || !user.completedOnboarding) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" />
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e]">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-24 sm:pb-28">
        {activeTab === "daily" && <DailyView />}
        {activeTab === "goals" && <WeeklyGoalsView />}
        {activeTab === "calendar" && <CalendarView />}
        {activeTab === "chat" && <PlannerChatView />}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-[#0f0f1e]/95 backdrop-blur-md border-t border-[#2a2a3a] px-2 sm:px-4 py-2 sm:py-3">
        <div className="max-w-4xl mx-auto grid grid-cols-4 gap-1 sm:gap-2 items-center">
          <button
            onClick={() => setActiveTab("daily")}
            className={`flex flex-col items-center gap-1 px-1 sm:px-4 py-2 rounded-lg transition-colors ${
              activeTab === "daily"
                ? "text-[#6c63ff]"
                : "text-[#6b6b85] hover:text-white"
            }`}
          >
            <Home className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-bold">اليوم</span>
          </button>

          <button
            onClick={() => setActiveTab("goals")}
            className={`flex flex-col items-center gap-1 px-1 sm:px-4 py-2 rounded-lg transition-colors ${
              activeTab === "goals"
                ? "text-[#6c63ff]"
                : "text-[#6b6b85] hover:text-white"
            }`}
          >
            <Target className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-bold">الأهداف</span>
          </button>

          <button
            onClick={() => setActiveTab("calendar")}
            className={`flex flex-col items-center gap-1 px-1 sm:px-4 py-2 rounded-lg transition-colors ${
              activeTab === "calendar"
                ? "text-[#6c63ff]"
                : "text-[#6b6b85] hover:text-white"
            }`}
          >
            <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-bold">التقويم</span>
          </button>

          <button
            onClick={() => setActiveTab("chat")}
            className={`flex flex-col items-center gap-1 px-1 sm:px-4 py-2 rounded-lg transition-colors ${
              activeTab === "chat"
                ? "text-[#6c63ff]"
                : "text-[#6b6b85] hover:text-white"
            }`}
          >
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-bold">المساعد</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
