"use client";

import { useStore } from "@/store/useStore";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const { user, habits, days, startDate } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const todayStr = new Date().toISOString().split("T")[0];
  const dayN = startDate
    ? Math.floor((new Date() - new Date(startDate)) / 86400000) + 1
    : 1;

  // Calculators
  const calcStreak = () => {
    let s = 0;
    const today = new Date();
    for (let i = 0; i < 90; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const k = d.toISOString().split("T")[0];
      const data = days[k];
      if (data) {
        const total = habits.filter((h) => h.active).length;
        const done = Object.values(data.habits).filter(Boolean).length;
        if (total > 0 && done / total >= 0.5) s++;
        else if (i > 0) break;
      } else if (i > 0) break;
    }
    return s;
  };

  const todayPct = () => {
    const data = days[todayStr];
    if (!data) return 0;
    const t = habits.filter((h) => h.active).length;
    const dn = Object.values(data.habits).filter(Boolean).length;
    return t > 0 ? Math.round((dn / t) * 100) : 0;
  };

  const streak = calcStreak();
  const pct = todayPct();
  const dn = Math.min(dayN, 90);
  const phase = dn <= 30 ? 1 : dn <= 60 ? 2 : 3;
  const pVal =
    phase === 1
      ? Math.min(Math.max(dn - 1, 0), 30)
      : phase === 2
        ? Math.min(Math.max(dn - 30, 0), 30)
        : Math.min(Math.max(dn - 60, 0), 30);

  const pN = {
    1: ["المرحلة 1 — الأساسيات", "PHP + WordPress Core + Hooks"],
    2: ["المرحلة 2 — التطوير", "WooCommerce + REST API + Performance"],
    3: ["المرحلة 3 — الاحتراف", "Portfolio + Freelance + SEO"],
  };

  if (!mounted) return <div className="p-4 animate-pulse">جاري التحميل...</div>;

  return (
    <div className="page active" id="page-home" style={{ display: "block" }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="text-[12px] text-[#f5c842] font-bold mb-1 flex items-center gap-1">
            <span>👋</span>
            <span>
              {new Date().getHours() < 12
                ? "صباح النور"
                : new Date().getHours() < 17
                  ? "يسعد مساك"
                  : "إزيك يا بطل"}
            </span>
          </div>
          <h1 className="text-2xl font-black font-tajawal m-0 leading-tight truncate">
            أهلاً يا {user?.name || "بطل"}
          </h1>
        </div>
        <div className="text-right">
          <div className="text-[12px] text-[#6b6b85] font-bold mb-1">اليوم</div>
          <div className="text-[28px] font-black font-tajawal text-[#6c63ff] leading-[1]">
            {dn}
          </div>
          <div className="text-[10px] text-[#6b6b85] mt-1">من 90</div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-num text-[#36d399]">
            {
              Object.values(days).filter((d) => {
                const t = habits.filter((h) => h.active).length;
                const dn2 = Object.values(d.habits).filter(Boolean).length;
                return t > 0 && dn2 / t >= 0.5;
              }).length
            }
          </div>
          <div className="stat-label">أيام مكتملة ✅</div>
        </div>
        <div className="stat-card">
          <div className="stat-num text-[#6c63ff]">{streak}</div>
          <div className="stat-label">streak 🔥</div>
        </div>
        <div className="stat-card">
          <div className="stat-num text-[#ff6584]">
            {Math.max(0, 90 - dn + 1)}
          </div>
          <div className="stat-label">يوم متبقي 🗓️</div>
        </div>
        <div className="stat-card">
          <div className="stat-num text-[#f5c842]">
            {dn > 0
              ? Math.round(
                  (Object.values(days).filter((d) => {
                    const t = habits.filter((h) => h.active).length;
                    const dn2 = Object.values(d.habits).filter(Boolean).length;
                    return t > 0 && dn2 / t >= 0.5;
                  }).length /
                    dn) *
                    100,
                )
              : 0}
            %
          </div>
          <div className="stat-label">إنجاز عام 📊</div>
        </div>
      </div>

      <div className="card mt-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="text-[12px] text-[#6b6b85] font-bold mb-1">
              تقدم اليوم
            </div>
            <div className="text-[14px] font-bold truncate">{pN[phase][0]}</div>
            <div className="text-[11px] text-[#6b6b85] mt-1 truncate">
              {pN[phase][1]}
            </div>
          </div>
          <div className="ring-wrap w-16 h-16">
            <svg viewBox="0 0 72 72" className="ring-svg w-full h-full">
              <circle
                cx="36"
                cy="36"
                r="32"
                fill="none"
                stroke="#2a2a3a"
                strokeWidth="6"
              />
              <circle
                cx="36"
                cy="36"
                r="32"
                fill="none"
                stroke="#6c63ff"
                strokeWidth="6"
                className="ring-circle"
                strokeDasharray="201.06"
                strokeDashoffset={201.06 - (pct / 100) * 201.06}
              />
            </svg>
            <div className="ring-label font-tajawal font-black text-[14px]">
              {pct}%
            </div>
          </div>
        </div>
        <div className="lbar">
          <div
            className="lbar-fill"
            style={{ width: `${(pVal / 30) * 100}%` }}
          ></div>
        </div>
        <div className="text-[10px] text-[#6b6b85] text-left mt-2 font-bold">
          {pVal} / 30 يوم
        </div>
      </div>

      {/* 90 Days grid could be imported here as a separate component */}
    </div>
  );
}
