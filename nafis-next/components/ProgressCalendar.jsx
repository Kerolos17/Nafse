"use client";

import { useStore } from "@/store/useStore";
import { useState, useEffect } from "react";
import { Settings } from "lucide-react";

export default function ProgressCalendar({ openSettings }) {
  const { startDate, days, habits } = useStore();
  const [mounted, setMounted] = useState(false);
  const page = 1;
  const itemsPerPage = 30;

  useEffect(() => {
    setMounted(true);
  }, []);

  const dayN = startDate
    ? Math.floor((new Date() - new Date(startDate)) / 86400000) + 1
    : 1;

  if (!mounted) return <div className="p-4 animate-pulse">جاري التحميل...</div>;

  const totalHabits = habits.filter((h) => h.active).length;
  const noteEntries = Object.entries(days).filter(
    ([, data]) => data.note && data.note.trim() !== "",
  );

  return (
    <div className="page active" id="page-progress" style={{ display: "block" }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="text-[12px] text-[#f5c842] font-bold mb-1">رحلة الـ 90 يوم</div>
          <h1 className="text-2xl font-black font-tajawal m-0 leading-tight">التقدم</h1>
        </div>
        <button onClick={openSettings} className="btn-icon rounded-xl" title="الإعدادات">
          <Settings size={20} />
        </button>
      </div>

      <div className="card mb-4 min-h-[300px]">
        <div className="flex justify-between items-center mb-4">
          <div className="sec-title m-0">الشبكة</div>
          <div className="text-[12px] font-bold text-[#6b6b85]">
            {Math.min(dayN, 90)} / 90
          </div>
        </div>

        <div className="cal-grid">
          {Array.from({ length: 90 }).map((_, i) => {
            const dNum = i + 1;
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            const key = date.toISOString().split("T")[0];

            let state = "future";
            if (dNum === dayN) state = "today";
            else if (dNum < dayN) {
              const dData = days[key];
              if (dData && totalHabits > 0) {
                const doneCount = Object.values(dData.habits).filter(Boolean).length;
                if (doneCount === totalHabits) state = "done";
                else if (doneCount > 0) state = "partial";
                else state = "missed";
              } else {
                state = "missed";
              }
            }

            return (
              <div
                key={i}
                className={`cal-cell ${
                  state === "today"
                    ? "border-[#6c63ff] text-[#6c63ff] shadow-[0_0_10px_rgba(108,99,255,0.2)]"
                    : state === "done"
                      ? "bg-[#36d399]/10 border-[#36d399]/40 text-[#36d399]"
                      : state === "partial"
                        ? "bg-[#f5c842]/10 border-[#f5c842]/30 text-[#f5c842]"
                        : state === "missed"
                          ? "bg-[#ff6584]/10 border-[#ff6584]/30 text-[#ff6584]"
                          : "opacity-30"
                }`}
              >
                {state === "done" ? "✓" : state === "missed" ? "×" : dNum}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="sec-title mb-4">جدار الملاحظات</div>
        <div className="space-y-3">
          {noteEntries
            .sort((a, b) => new Date(b[0]) - new Date(a[0]))
            .slice(0, page * itemsPerPage)
            .map(([date, data]) => {
              const dayObj = new Date(date);
              const relDayNum = startDate
                ? Math.floor((dayObj - new Date(startDate)) / 86400000) + 1
                : 0;

              return (
                <div
                  key={date}
                  className="p-3 bg-[#1a1a25] border border-[#2a2a3a] rounded-xl flex gap-3"
                >
                  <div className="flex flex-col items-center justify-center min-w-[40px] bg-[#111118] rounded-lg p-2 border border-[#2a2a3a]">
                    <span className="text-[10px] text-[#6b6b85] font-bold">يوم</span>
                    <span className="text-lg font-black text-[#6c63ff]">{relDayNum || "?"}</span>
                  </div>
                  <div className="flex-1">
                    <div className="text-[11px] text-[#6b6b85] mb-1 flex items-center gap-2">
                      {new Intl.DateTimeFormat("ar-EG", {
                        month: "short",
                        day: "numeric",
                      }).format(dayObj)}
                      <span className="text-sm">{data.mood || "📝"}</span>
                    </div>
                    <div className="text-[13px] leading-relaxed whitespace-pre-wrap">{data.note}</div>
                  </div>
                </div>
              );
            })}
          {noteEntries.length === 0 && (
            <p className="text-center text-[#6b6b85] py-4 text-xs font-bold">
              الجدار فارغ.. اكتب ملاحظاتك في صفحة اليوم!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
