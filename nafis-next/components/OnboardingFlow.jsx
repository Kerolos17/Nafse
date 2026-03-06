"use client";

import { useState } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import { Loader2, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";

export default function OnboardingFlow({ onComplete }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    user,
    onboarding,
    aiSettings,
    setUser,
    setOnboardingData,
    addFixedEvent,
    initializeChallenge,
    importAIPlan,
    completeOnboarding,
  } = usePlannerStore();

  const [formData, setFormData] = useState({
    name: user.name || "",
    lifeContext: onboarding.lifeContext || "",
    mainGoal: onboarding.mainGoal || "",
    constraints: onboarding.constraints || [],
    workHoursStart: onboarding.preferences.workHoursStart,
    workHoursEnd: onboarding.preferences.workHoursEnd,
    sleepTime: onboarding.preferences.sleepTime,
    wakeTime: onboarding.preferences.wakeTime,
    apiKey: aiSettings.apiKey || "",
  });

  const [newConstraint, setNewConstraint] = useState("");
  const [scheduleEvents, setScheduleEvents] = useState([]);
  const [newEvent, setNewEvent] = useState({
    name: "",
    startTime: "09:00",
    endTime: "10:00",
    days: [1, 2, 3, 4, 5],
    category: "personal",
    color: "#6c63ff",
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addConstraint = () => {
    if (newConstraint.trim()) {
      setFormData((prev) => ({
        ...prev,
        constraints: [...prev.constraints, newConstraint.trim()],
      }));
      setNewConstraint("");
    }
  };

  const removeConstraint = (index) => {
    setFormData((prev) => ({
      ...prev,
      constraints: prev.constraints.filter((_, i) => i !== index),
    }));
  };

  const addScheduleEvent = () => {
    if (newEvent.name.trim()) {
      setScheduleEvents((prev) => [...prev, { ...newEvent, id: Date.now() }]);
      setNewEvent({
        name: "",
        startTime: "09:00",
        endTime: "10:00",
        days: [1, 2, 3, 4, 5],
        category: "personal",
        color: "#6c63ff",
      });
    }
  };

  const removeScheduleEvent = (id) => {
    setScheduleEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const toggleDay = (day) => {
    setNewEvent((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day],
    }));
  };

  const handleNext = () => {
    setError("");

    if (step === 1 && !formData.name.trim()) {
      setError("من فضلك أدخل اسمك");
      return;
    }

    if (step === 2 && !formData.lifeContext.trim()) {
      setError("من فضلك اكتب عن حياتك وروتينك");
      return;
    }

    if (step === 3 && !formData.mainGoal.trim()) {
      setError("من فضلك حدد هدفك الرئيسي");
      return;
    }

    if (step < 5) {
      setStep(step + 1);
    } else {
      generatePlan();
    }
  };

  const skipAIGeneration = () => {
    // Save basic data without AI plan
    setUser({ name: formData.name, createdAt: new Date().toISOString() });
    setOnboardingData({
      lifeContext: formData.lifeContext,
      mainGoal: formData.mainGoal,
      constraints: formData.constraints,
      preferences: {
        workHoursStart: formData.workHoursStart,
        workHoursEnd: formData.workHoursEnd,
        sleepTime: formData.sleepTime,
        wakeTime: formData.wakeTime,
      },
    });

    scheduleEvents.forEach((event) => {
      addFixedEvent(event);
    });

    const startDate = new Date().toISOString().split("T")[0];
    initializeChallenge(startDate, formData.mainGoal);

    completeOnboarding();

    if (onComplete) onComplete();
  };

  const handleBack = () => {
    setError("");
    if (step > 1) setStep(step - 1);
  };

  const generatePlan = async () => {
    setLoading(true);
    setError("");

    try {
      console.log("Starting plan generation...");

      // Save all data to store
      setUser({ name: formData.name, createdAt: new Date().toISOString() });
      setOnboardingData({
        lifeContext: formData.lifeContext,
        mainGoal: formData.mainGoal,
        constraints: formData.constraints,
        preferences: {
          workHoursStart: formData.workHoursStart,
          workHoursEnd: formData.workHoursEnd,
          sleepTime: formData.sleepTime,
          wakeTime: formData.wakeTime,
        },
      });

      // Save fixed schedule
      scheduleEvents.forEach((event) => {
        addFixedEvent(event);
      });

      // Initialize challenge
      const startDate = new Date().toISOString().split("T")[0];
      initializeChallenge(startDate, formData.mainGoal);

      console.log("Calling API with:", {
        hasApiKey: !!formData.apiKey,
        apiKeyLength: formData.apiKey?.length,
        startDate,
      });

      // Generate AI plan
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: formData.apiKey,
          onboarding: {
            lifeContext: formData.lifeContext,
            mainGoal: formData.mainGoal,
            constraints: formData.constraints,
            preferences: {
              workHoursStart: formData.workHoursStart,
              workHoursEnd: formData.workHoursEnd,
              sleepTime: formData.sleepTime,
              wakeTime: formData.wakeTime,
            },
          },
          fixedSchedule: scheduleEvents,
          startDate,
        }),
      });

      console.log("API response status:", response.status);

      const data = await response.json();
      console.log("API response data:", data);

      if (!response.ok) {
        throw new Error(data.details || data.error || "فشل إنشاء الخطة");
      }

      if (!data.plan) {
        throw new Error("لم يتم إرجاع خطة من الـ API");
      }

      console.log("Importing plan...");

      // Import the generated plan
      importAIPlan(data.plan);

      // Complete onboarding
      completeOnboarding();

      console.log("Plan generation completed successfully");

      // Call onComplete callback
      if (onComplete) onComplete();
    } catch (err) {
      console.error("Plan generation error:", err);
      console.error("Error details:", {
        message: err.message,
        stack: err.stack,
      });
      setError(
        err.message ||
          "حدث خطأ أثناء إنشاء الخطة. تحقق من API Key وحاول مرة أخرى.",
      );
    } finally {
      setLoading(false);
    }
  };

  const dayNames = [
    "الأحد",
    "الاثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl bg-[#0f0f1e] rounded-2xl shadow-2xl p-4 sm:p-8 max-h-[94dvh] overflow-y-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-[#6b6b85]">الخطوة {step} من 5</span>
            <span className="text-sm text-[#6c63ff] font-bold">
              {Math.round((step / 5) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-[#2a2a3a] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6c63ff] to-[#f5c842] transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Name */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h1 className="text-2xl sm:text-3xl font-black text-white mb-2 truncate">
                أهلاً بك! 👋
              </h1>
              <p className="text-[#6b6b85]">هنبدأ رحلة الـ 90 يوم معاك</p>
            </div>
            <div>
              <label className="block text-sm font-bold text-white mb-2">
                إيه اسمك؟
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="اكتب اسمك هنا"
                className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-4 py-3 focus:border-[#6c63ff] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 2: Life Context */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-xl sm:text-2xl font-black text-white mb-2 truncate">
                احكيلي عن حياتك 📖
              </h2>
              <p className="text-[#6b6b85]">
                روتينك اليومي، شغلك، دراستك، أي حاجة مهمة
              </p>
            </div>
            <div>
              <textarea
                value={formData.lifeContext}
                onChange={(e) =>
                  handleInputChange("lifeContext", e.target.value)
                }
                placeholder="مثال: أنا طالب في كلية الهندسة، بدرس الصبح وبشتغل بارت تايم بالليل..."
                rows={6}
                className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-4 py-3 focus:border-[#6c63ff] focus:outline-none resize-none"
              />
            </div>
          </div>
        )}

        {/* Step 3: Main Goal */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-xl sm:text-2xl font-black text-white mb-2 truncate">
                إيه هدفك الكبير؟ 🎯
              </h2>
              <p className="text-[#6b6b85]">
                عايز توصل لإيه في الـ 90 يوم الجاية؟
              </p>
            </div>
            <div>
              <textarea
                value={formData.mainGoal}
                onChange={(e) => handleInputChange("mainGoal", e.target.value)}
                placeholder="مثال: عايز أتعلم تطوير المواقع وأعمل أول مشروع freelance..."
                rows={4}
                className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-4 py-3 focus:border-[#6c63ff] focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-white mb-2">
                في قيود أو ظروف خاصة؟ (اختياري)
              </label>
              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <input
                  type="text"
                  value={newConstraint}
                  onChange={(e) => setNewConstraint(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addConstraint()}
                  placeholder="مثال: عندي امتحانات في شهر 2"
                  className="flex-1 bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-4 py-2 focus:border-[#6c63ff] focus:outline-none"
                />
                <button
                  onClick={addConstraint}
                  className="px-4 py-2 bg-[#6c63ff] text-white rounded-lg hover:bg-[#5a52d5] transition-colors"
                >
                  إضافة
                </button>
              </div>
              {formData.constraints.length > 0 && (
                <div className="space-y-2">
                  {formData.constraints.map((constraint, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-[#1a1a2e] px-4 py-2 rounded-lg"
                    >
                      <span className="text-white text-sm line-clamp-2 flex-1 min-w-0">
                        {constraint}
                      </span>
                      <button
                        onClick={() => removeConstraint(index)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 4: Schedule */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-xl sm:text-2xl font-black text-white mb-2 truncate">
                مواعيدك الثابتة ⏰
              </h2>
              <p className="text-[#6b6b85]">
                شغل، صلاة، رياضة، أي حاجة بتعملها بانتظام
              </p>
            </div>

            {/* Work & Sleep Times */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
              <div>
                <label className="block text-xs text-[#6b6b85] mb-1">
                  بداية الشغل
                </label>
                <input
                  type="time"
                  value={formData.workHoursStart}
                  onChange={(e) =>
                    handleInputChange("workHoursStart", e.target.value)
                  }
                  className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 py-2 focus:border-[#6c63ff] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6b6b85] mb-1">
                  نهاية الشغل
                </label>
                <input
                  type="time"
                  value={formData.workHoursEnd}
                  onChange={(e) =>
                    handleInputChange("workHoursEnd", e.target.value)
                  }
                  className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 py-2 focus:border-[#6c63ff] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6b6b85] mb-1">
                  وقت النوم
                </label>
                <input
                  type="time"
                  value={formData.sleepTime}
                  onChange={(e) =>
                    handleInputChange("sleepTime", e.target.value)
                  }
                  className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 py-2 focus:border-[#6c63ff] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6b6b85] mb-1">
                  وقت الاستيقاظ
                </label>
                <input
                  type="time"
                  value={formData.wakeTime}
                  onChange={(e) =>
                    handleInputChange("wakeTime", e.target.value)
                  }
                  className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 py-2 focus:border-[#6c63ff] focus:outline-none"
                />
              </div>
            </div>

            {/* Add Fixed Events */}
            <div className="border-t border-[#2a2a3a] pt-6">
              <label className="block text-sm font-bold text-white mb-3">
                مواعيد ثابتة أخرى (اختياري)
              </label>

              <div className="space-y-3 mb-4">
                <input
                  type="text"
                  value={newEvent.name}
                  onChange={(e) =>
                    setNewEvent((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="اسم الموعد (مثال: صلاة الفجر، جيم)"
                  className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-4 py-2 focus:border-[#6c63ff] focus:outline-none"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="time"
                    value={newEvent.startTime}
                    onChange={(e) =>
                      setNewEvent((prev) => ({
                        ...prev,
                        startTime: e.target.value,
                      }))
                    }
                    className="bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 py-2 focus:border-[#6c63ff] focus:outline-none"
                  />
                  <input
                    type="time"
                    value={newEvent.endTime}
                    onChange={(e) =>
                      setNewEvent((prev) => ({
                        ...prev,
                        endTime: e.target.value,
                      }))
                    }
                    className="bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-3 py-2 focus:border-[#6c63ff] focus:outline-none"
                  />
                </div>

                <div className="flex gap-2 flex-wrap">
                  {dayNames.map((day, index) => (
                    <button
                      key={index}
                      onClick={() => toggleDay(index)}
                      className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                        newEvent.days.includes(index)
                          ? "bg-[#6c63ff] text-white"
                          : "bg-[#1a1a2e] text-[#6b6b85] border border-[#2a2a3a]"
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>

                <button
                  onClick={addScheduleEvent}
                  className="w-full px-4 py-2 bg-[#6c63ff] text-white rounded-lg hover:bg-[#5a52d5] transition-colors"
                >
                  إضافة موعد
                </button>
              </div>

              {scheduleEvents.length > 0 && (
                <div className="space-y-2">
                  {scheduleEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between bg-[#1a1a2e] px-4 py-3 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-bold text-sm truncate">
                          {event.name}
                        </div>
                        <div className="text-[#6b6b85] text-xs truncate">
                          {event.startTime} - {event.endTime}
                        </div>
                      </div>
                      <button
                        onClick={() => removeScheduleEvent(event.id)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 5: API Key */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Sparkles className="w-12 h-12 text-[#f5c842] mx-auto mb-4" />
              <h2 className="text-xl sm:text-2xl font-black text-white mb-2 truncate">
                خطوة أخيرة! 🚀
              </h2>
              <p className="text-[#6b6b85]">
                محتاجين Google Gemini API Key علشان نولد خطتك
              </p>
            </div>
            <div>
              <label className="block text-sm font-bold text-white mb-2">
                API Key
              </label>
              <input
                type="password"
                value={formData.apiKey}
                onChange={(e) => handleInputChange("apiKey", e.target.value)}
                placeholder="AIza..."
                className="w-full bg-[#1a1a2e] text-white border-2 border-[#2a2a3a] rounded-lg px-4 py-3 focus:border-[#6c63ff] focus:outline-none"
              />
              <p className="text-xs text-[#6b6b85] mt-2">
                احصل على API Key مجاني من{" "}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#6c63ff] hover:underline"
                >
                  Google AI Studio
                </a>
              </p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
            <p className="text-red-400 text-sm text-center">{error}</p>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex flex-col gap-3 mt-8">
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
            {step > 1 && (
              <button
                onClick={handleBack}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#2a2a3a] text-white rounded-lg hover:bg-[#3a3a4a] transition-colors disabled:opacity-50"
              >
                <ArrowLeft className="w-5 h-5" />
                رجوع
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#6c63ff] to-[#f5c842] text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 font-bold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري إنشاء الخطة...
                </>
              ) : step === 5 ? (
                <>
                  إنشاء الخطة بالـ AI
                  <Sparkles className="w-5 h-5" />
                </>
              ) : (
                <>
                  التالي
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>

          {step === 5 && !loading && (
            <button
              onClick={skipAIGeneration}
              className="w-full px-6 py-3 bg-[#2a2a3a] text-[#6b6b85] rounded-lg hover:bg-[#3a3a4a] hover:text-white transition-colors text-sm"
            >
              تخطي وإضافة المهام يدوياً
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
