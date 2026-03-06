"use client";

import { useState } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import { X } from "lucide-react";

export default function AddTaskModal({ date, onClose }) {
  const { addTask } = usePlannerStore();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startTime: "09:00",
    duration: 60,
    category: "personal",
    priority: "medium",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const safeDuration = Math.max(5, Number(formData.duration) || 60);
    addTask({
      ...formData,
      duration: safeDuration,
      date,
      aiGenerated: false,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-3 sm:p-4 z-50">
      <div className="bg-[#0f0f1e] rounded-2xl p-4 md:p-6 w-[95vw] sm:max-w-md lg:max-w-lg max-h-[90dvh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-black text-white truncate">
            إضافة مهمة جديدة
          </h2>
          <button
            onClick={onClose}
            className="text-[#6b6b85] hover:text-white transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-sm font-bold text-white mb-2 truncate">
              عنوان المهمة
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="مثال: قراءة كتاب"
              className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 focus:border-[#6c63ff] focus:outline-none text-sm sm:text-base"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-white mb-2">
              الوصف (اختياري)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="تفاصيل المهمة..."
              rows={3}
              className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 focus:border-[#6c63ff] focus:outline-none resize-none text-sm sm:text-base"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-bold text-white mb-2">
                وقت البداية
              </label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    startTime: e.target.value,
                  }))
                }
                className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 focus:border-[#6c63ff] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-white mb-2">
                المدة (دقيقة)
              </label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    duration: Number(e.target.value),
                  }))
                }
                min="5"
                step="5"
                className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 focus:border-[#6c63ff] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-white mb-2">
              الفئة
            </label>
            <select
              value={formData.category}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, category: e.target.value }))
              }
              className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 focus:border-[#6c63ff] focus:outline-none text-sm sm:text-base"
            >
              <option value="learning">تعلم</option>
              <option value="work">عمل</option>
              <option value="health">صحة</option>
              <option value="personal">شخصي</option>
              <option value="spiritual">روحاني</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-white mb-2">
              الأولوية
            </label>
            <select
              value={formData.priority}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, priority: e.target.value }))
              }
              className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 focus:border-[#6c63ff] focus:outline-none text-sm sm:text-base"
            >
              <option value="high">عالية</option>
              <option value="medium">متوسطة</option>
              <option value="low">منخفضة</option>
            </select>
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 pt-2 sm:pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-5 sm:px-6 py-2.5 sm:py-3 bg-[#2a2a3a] text-white rounded-lg hover:bg-[#3a3a4a] transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 px-5 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#6c63ff] to-[#f5c842] text-white rounded-lg hover:opacity-90 transition-opacity font-bold"
            >
              إضافة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
