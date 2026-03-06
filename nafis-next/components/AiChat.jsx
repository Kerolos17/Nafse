"use client";

import { useStore } from "@/store/useStore";
import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";

export default function AiChat() {
  const { user, apiKey, days, habits } = useStore();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "أهلاً يا صديقي! أنا 'نافس AI'. إزاي أقدر أساعدك النهاردة؟",
    },
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const msgsEndRef = useRef(null);

  const scrollToBottom = () => {
    msgsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Context builder for AI
  const buildCtx = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    const todayData = days[todayStr] || { habits: {} };
    const activeHabits = habits.filter((h) => h.active);
    const doneCount = activeHabits.filter((h) => todayData.habits[h.id]).length;

    return `أنت "نافس AI" — مساعد شخصي ذكي ومحفز يتكلم عربي بأسلوب صريح ومباشر.
== المستخدم ==
الاسم: ${user?.name || "مستخدم غير معروف"}
مهام اليوم المنجزة: ${doneCount} من ${activeHabits.length}
قواعد: رد عربي، مباشر، عملي، محفز. لا تطول.`;
  };

  const handleSend = async () => {
    if (!inputMsg.trim()) return;

    if (!apiKey) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ محتاج API Key من Google Gemini. رجاءً ضفه في الإعدادات.",
        },
      ]);
      return;
    }

    const prevInput = inputMsg;
    setInputMsg("");
    setMessages((prev) => [...prev, { role: "user", content: prevInput }]);
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey,
          system: buildCtx(),
          messages: [
            ...messages.slice(-5),
            { role: "user", content: prevInput },
          ],
        }),
      });

      if (!res.ok) throw new Error("API Error");

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.content?.[0]?.text || "مفيش رد..." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "❌ مشكلة في الاتصال بالسيرفر! تأكد إن أوامر Vercel شغالة.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div
      className="page active flex flex-col h-[calc(100vh-64px)] pb-16"
      id="page-ai"
    >
      <div className="flex justify-between items-center mb-6 px-4 pt-4">
        <h1 className="text-2xl font-black font-tajawal m-0 leading-tight truncate">
          نافس <span className="text-[#6c63ff]">AI</span>
        </h1>
        <div className="p-2 bg-[#1a1a25] rounded-full border border-[#2a2a3a]">
          <Bot size={20} className="text-[#6c63ff]" />
        </div>
      </div>

      {/* Suggested Chips */}
      <div className="chips">
        {["حلل أداي 📊", "نصيحة سريعة 💡", "مهمة شغل 💼"].map((c) => (
          <div
            key={c}
            onClick={() => {
              setInputMsg(c);
            }}
            className="chip"
          >
            {c}
          </div>
        ))}
      </div>

      {/* Chat Messages */}
      <div id="chatMsgs" className="flex-1 overflow-y-auto px-4 mt-2">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-start" : "justify-end"} mb-3`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-2xl text-[14px] leading-relaxed whitespace-pre-wrap shadow-sm ${
                m.role === "user"
                  ? "bg-gradient-to-br from-[#6c63ff] to-[#8b5cf6] text-white rounded-bl-sm"
                  : "bg-[#1a1a25] border border-[#2a2a3a] text-[#e8e8f0] rounded-br-sm"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-end mb-3">
            <div className="bg-[#1a1a25] border border-[#2a2a3a] rounded-2xl rounded-br-sm p-4">
              <div className="typing-dots">
                <div className="dot" />
                <div className="dot" />
                <div className="dot" />
              </div>
            </div>
          </div>
        )}
        <div ref={msgsEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-4 border-t border-[#2a2a3a] bg-[#111118]/90 backdrop-blur-md pb-safe">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="اسأل نافس..."
            className="flex-1 bg-[#1a1a25] border border-[#2a2a3a] text-[#e8e8f0] rounded-full px-4 font-cairo text-sm outline-none focus:border-[#6c63ff]"
            disabled={isTyping}
          />
          <button
            type="submit"
            disabled={isTyping || !inputMsg.trim()}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-gradient-to-br from-[#6c63ff] to-[#8b5cf6] text-white disabled:opacity-50"
          >
            <Send
              size={18}
              className="translate-x-[-1px] rtl:translate-x-[2px]"
            />
          </button>
        </form>
      </div>
    </div>
  );
}

// Just an inline mock icon for the header until lucide fully imports
const Bot = ({ size, className }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 8V4H8" />
    <rect width="16" height="12" x="4" y="8" rx="2" />
    <path d="M2 14h2" />
    <path d="M20 14h2" />
    <path d="M15 13v2" />
    <path d="M9 13v2" />
  </svg>
);
