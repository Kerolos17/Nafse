"use client";

import { useState } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import { Clock, CheckCircle2, Circle, Trash2, Edit2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function TaskList({ date }) {
  const { tasks, updateTaskStatus, deleteTask, updateTask } = usePlannerStore();
  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    startTime: "09:00",
    duration: 60,
    category: "personal",
    priority: "medium",
  });

  const dayTasks = tasks.filter((task) => task.date === date);
  const sortedTasks = [...dayTasks].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );

  const getCategoryColor = (category) => {
    const colors = {
      learning: "#6c63ff",
      work: "#36d399",
      health: "#ff6584",
      personal: "#f5c842",
      spiritual: "#a78bfa",
    };
    return colors[category] || "#6b6b85";
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      high: { text: "عالي", color: "#ff6584" },
      medium: { text: "متوسط", color: "#f5c842" },
      low: { text: "منخفض", color: "#6b6b85" },
    };
    return badges[priority] || badges.medium;
  };

  const handleStatusToggle = (taskId, currentStatus) => {
    const nextStatus = currentStatus === "completed" ? "pending" : "completed";
    updateTaskStatus(taskId, nextStatus);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setEditForm({
      title: task.title || "",
      description: task.description || "",
      startTime: task.startTime || "09:00",
      duration: Number(task.duration) || 60,
      category: task.category || "personal",
      priority: task.priority || "medium",
    });
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!editingTask || !editForm.title.trim()) return;

    updateTask(editingTask.id, {
      ...editForm,
      duration: Math.max(5, Number(editForm.duration) || 60),
    });
    setEditingTask(null);
  };

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {sortedTasks.map((task) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className={`card p-3 sm:p-4 ${task.status === "completed" ? "opacity-60" : ""}`}
          >
            <div className="flex items-start gap-2 sm:gap-3">
              <button
                onClick={() => handleStatusToggle(task.id, task.status)}
                className="mt-0.5 sm:mt-1 flex-shrink-0"
              >
                {task.status === "completed" ? (
                  <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#36d399]" />
                ) : (
                  <Circle className="w-5 h-5 sm:w-6 sm:h-6 text-[#6b6b85] hover:text-[#6c63ff] transition-colors" />
                )}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3
                    className={`font-bold text-sm sm:text-base text-white line-clamp-2 ${
                      task.status === "completed" ? "line-through" : ""
                    }`}
                  >
                    {task.title}
                  </h3>
                  <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                    <button
                      onClick={() => openEdit(task)}
                      className="text-[#6b6b85] hover:text-[#6c63ff] transition-colors"
                      aria-label="تعديل"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-[#6b6b85] hover:text-red-400 transition-colors"
                      aria-label="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {task.description && (
                  <p className="text-xs sm:text-sm text-[#6b6b85] mb-3 line-clamp-3">
                    {task.description}
                  </p>
                )}

                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <div className="flex items-center gap-1 text-[11px] sm:text-xs text-[#6b6b85]">
                    <Clock className="w-3 h-3" />
                    <span>{task.startTime}</span>
                    <span>({task.duration} دقيقة)</span>
                  </div>

                  <span
                    className="text-[11px] sm:text-xs px-2 py-1 rounded"
                    style={{
                      backgroundColor: `${getCategoryColor(task.category)}20`,
                      color: getCategoryColor(task.category),
                    }}
                  >
                    {task.category}
                  </span>

                  <span
                    className="text-[11px] sm:text-xs px-2 py-1 rounded"
                    style={{
                      backgroundColor: `${getPriorityBadge(task.priority).color}20`,
                      color: getPriorityBadge(task.priority).color,
                    }}
                  >
                    {getPriorityBadge(task.priority).text}
                  </span>

                  {task.aiGenerated && (
                    <span className="text-[11px] sm:text-xs text-[#f5c842]">
                      AI
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {sortedTasks.length === 0 && (
        <div className="card p-6 sm:p-8 text-center">
          <p className="text-[#6b6b85] text-sm sm:text-base">
            لا توجد مهام لهذا اليوم
          </p>
        </div>
      )}

      {editingTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-[#0f0f1e] rounded-2xl p-4 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto">
            <h3 className="text-base sm:text-lg text-white font-black mb-4 truncate">
              تعديل المهمة
            </h3>
            <form onSubmit={saveEdit} className="space-y-3">
              <input
                type="text"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, title: e.target.value }))
                }
                className="w-full bg-[#1a1a2e] text-white border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm sm:text-base"
                required
              />
              <textarea
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                rows={3}
                className="w-full bg-[#1a1a2e] text-white border border-[#2a2a3a] rounded-lg px-3 py-2 resize-none text-sm sm:text-base"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="time"
                  value={editForm.startTime}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      startTime: e.target.value,
                    }))
                  }
                  className="bg-[#1a1a2e] text-white border border-[#2a2a3a] rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  value={editForm.duration}
                  min="5"
                  step="5"
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      duration: Number(e.target.value) || 60,
                    }))
                  }
                  className="bg-[#1a1a2e] text-white border border-[#2a2a3a] rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={editForm.category}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  className="bg-[#1a1a2e] text-white border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="learning">تعلم</option>
                  <option value="work">عمل</option>
                  <option value="health">صحة</option>
                  <option value="personal">شخصي</option>
                  <option value="spiritual">روحاني</option>
                </select>
                <select
                  value={editForm.priority}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      priority: e.target.value,
                    }))
                  }
                  className="bg-[#1a1a2e] text-white border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="high">عالية</option>
                  <option value="medium">متوسطة</option>
                  <option value="low">منخفضة</option>
                </select>
              </div>
              <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="flex-1 px-4 py-2 bg-[#2a2a3a] text-white rounded-lg"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-[#6c63ff] text-white rounded-lg"
                >
                  حفظ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
