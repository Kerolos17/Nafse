"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import { Send, Sparkles } from "lucide-react";

export default function PlannerChatView() {
  const { user, challenge, tasks, weeklyGoals, aiSettings } = usePlannerStore();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "أنا مساعدك في خطة الـ90 يوم. اكتب سؤالك أو اطلب ترتيب يومك.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const systemPrompt = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayTasks = tasks.filter((t) => t.date === today);
    const done = todayTasks.filter((t) => t.status === "completed").length;
    return [
      "أنت مساعد إنتاجية عربي مختصر ومباشر.",
      `اسم المستخدم: ${user?.name || "مستخدم"}`,
      `اليوم الحالي في التحدي: ${challenge.currentDay || 0}`,
      `مهام اليوم: ${done}/${todayTasks.length}`,
      `عدد الأهداف الأسبوعية: ${weeklyGoals.length}`,
      "قدم إجابات عملية وخطوات قصيرة قابلة للتنفيذ.",
    ].join("\n");
  }, [user?.name, challenge.currentDay, tasks, weeklyGoals.length]);

  const onSend = async () => {
    if (!input.trim() || loading) return;

    if (!aiSettings.apiKey) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "أضف Gemini API Key من الـ onboarding أولاً لاستخدام المساعد.",
        },
      ]);
      return;
    }

    const userMsg = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: aiSettings.apiKey,
          system: systemPrompt,
          messages: [...messages.slice(-6), userMsg],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Chat request failed");

      const reply = data?.content?.[0]?.text || "لا يوجد رد حاليًا.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "حدث خطأ أثناء التواصل مع المساعد." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-3 sm:p-4 h-[calc(100dvh-12rem)] md:h-[calc(100dvh-10rem)] min-h-[420px] max-h-[760px] flex flex-col">
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <Sparkles className="w-5 h-5 text-[#f5c842]" />
        <h2 className="text-white font-black text-base sm:text-lg truncate">
          المساعد الذكي
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 mb-3 sm:mb-4 pr-1">
        {messages.map((m, idx) => (
          <div
            key={`${m.role}-${idx}`}
            className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}
          >
            <div
              className={`max-w-[88%] sm:max-w-[85%] rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm break-words ${
                m.role === "user"
                  ? "bg-[#6c63ff] text-white"
                  : "bg-[#1a1a2e] border border-[#2a2a3a] text-[#e8e8f0]"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && <p className="text-xs text-[#6b6b85]">جاري الكتابة...</p>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب رسالتك..."
          className="flex-1 bg-[#1a1a2e] border border-[#2a2a3a] text-white rounded-lg px-3 sm:px-4 py-2.5 text-sm focus:outline-none focus:border-[#6c63ff]"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#6c63ff] text-white flex items-center justify-center disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
