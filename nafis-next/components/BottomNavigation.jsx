"use client";

import { Home, Sun, Bot, TrendingUp } from "lucide-react";

export default function BottomNavigation({ activePage, setActivePage }) {
  const tabs = [
    { id: "home", icon: Home, label: "الرئيسية" },
    { id: "today", icon: Sun, label: "اليوم" },
    { id: "ai", icon: Bot, label: "AI" },
    { id: "progress", icon: TrendingUp, label: "التقدم" },
  ];

  return (
    <div
      id="navbar"
      className="fixed bottom-0 w-full max-w-screen-sm mx-auto flex justify-around items-center h-16 bg-[#0a0a0f]/95 backdrop-blur-md border-t border-[#2a2a3a] z-50 pb-[env(safe-area-inset-bottom)]"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activePage === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActivePage(tab.id)}
            className={`nav-item flex-1 flex flex-col items-center justify-center gap-1 h-full relative transition-colors ${
              isActive ? "text-[#6c63ff]" : "text-[#6b6b85]"
            }`}
          >
            {isActive && (
              <div className="absolute top-0 left-[20%] right-[20%] h-[2px] bg-[#6c63ff] rounded-b-md" />
            )}
            <Icon
              className={`w-6 h-6 md:w-7 md:h-7 ${isActive ? "text-[#6c63ff]" : ""}`}
            />
            <span className="text-[10px] font-bold font-cairo cursor-pointer">
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
