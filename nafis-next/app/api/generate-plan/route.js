import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const PLANNING_SYSTEM_PROMPT = `
أنت مخطط شخصي ذكي متخصص في إنشاء خطة 90 يوم عملية.
أعد النتيجة بصيغة JSON فقط بدون Markdown.
احترم المواعيد الثابتة للمستخدم ووزع المهام بشكل واقعي.
`;

export async function POST(req) {
  try {
    const body = await req.json();
    const { apiKey, onboarding, fixedSchedule, startDate } = body;

    if (!apiKey || apiKey.trim() === "") {
      return NextResponse.json({ error: "API Key مطلوب" }, { status: 400 });
    }
    if (!onboarding?.mainGoal) {
      return NextResponse.json({ error: "الهدف الرئيسي مطلوب" }, { status: 400 });
    }
    if (!startDate) {
      return NextResponse.json({ error: "تاريخ البداية مطلوب" }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    const userPrompt = buildPlanningPrompt(onboarding, fixedSchedule, startDate);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction: PLANNING_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.2,
        topK: 20,
        topP: 0.9,
        maxOutputTokens: 8192,
      },
    });

    const rawText =
      response?.text ||
      response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "";

    if (!rawText.trim()) {
      throw new Error("استجابة فارغة من نموذج الذكاء");
    }

    let plan = parsePlanJson(rawText);

    if (!plan) {
      const repaired = await repairPlanJsonWithModel(ai, rawText);
      plan = parsePlanJson(repaired);
    }

    if (!plan) {
      throw new Error("تعذر تحويل استجابة الذكاء إلى JSON صالح");
    }

    const formattedPlan = formatPlan(plan, startDate);
    return NextResponse.json({ success: true, plan: formattedPlan });
  } catch (error) {
    return NextResponse.json(
      {
        error: "حدث خطأ أثناء إنشاء الخطة",
        details: error.message,
        type: error.constructor?.name || "Error",
      },
      { status: 500 },
    );
  }
}

function parsePlanJson(text) {
  const cleaned = stripCodeFences(text).trim();
  const candidates = [
    cleaned,
    extractFirstJsonObject(cleaned),
    cleaned.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"),
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      try {
        // common cleanup for trailing commas
        const noTrailingCommas = candidate.replace(/,\s*([}\]])/g, "$1");
        return JSON.parse(noTrailingCommas);
      } catch {
        // continue
      }
    }
  }

  return null;
}

async function repairPlanJsonWithModel(ai, brokenJsonText) {
  const repairPrompt = `
Fix the following invalid JSON and return valid JSON only.
Do not add markdown, comments, or extra keys.

${brokenJsonText}
`;

  const repairResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{ role: "user", parts: [{ text: repairPrompt }] }],
    config: {
      responseMimeType: "application/json",
      temperature: 0,
      maxOutputTokens: 8192,
    },
  });

  return (
    repairResponse?.text ||
    repairResponse?.candidates?.[0]?.content?.parts?.[0]?.text ||
    ""
  );
}

function extractFirstJsonObject(text) {
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  return text.slice(first, last + 1);
}

function stripCodeFences(text) {
  if (text.startsWith("```json")) {
    return text.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  }
  if (text.startsWith("```")) {
    return text.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }
  return text;
}

function buildPlanningPrompt(onboarding, fixedSchedule, startDate) {
  const scheduleText =
    fixedSchedule && fixedSchedule.length > 0
      ? fixedSchedule
          .map(
            (event) =>
              `- ${event.name}: من ${event.startTime} إلى ${event.endTime} (${getDaysText(event.days)})`,
          )
          .join("\n")
      : "لا توجد مواعيد ثابتة محددة";

  const constraintsText =
    onboarding.constraints && onboarding.constraints.length > 0
      ? onboarding.constraints.join("\n- ")
      : "لا توجد قيود خاصة";

  return `
أنشئ خطة 90 يوم بناءً على المعلومات التالية:

معلومات المستخدم:
${onboarding.lifeContext}

الهدف الرئيسي:
${onboarding.mainGoal}

المواعيد الثابتة:
${scheduleText}

تفضيلات اليوم:
- بداية العمل: ${onboarding.preferences.workHoursStart}
- نهاية العمل: ${onboarding.preferences.workHoursEnd}
- وقت النوم: ${onboarding.preferences.sleepTime}
- وقت الاستيقاظ: ${onboarding.preferences.wakeTime}

القيود:
- ${constraintsText}

تاريخ البداية:
${startDate}

أعد الرد بهذا الشكل JSON فقط:
{
  "monthlyMilestones": [
    {
      "month": 1,
      "title": "عنوان الإنجاز الشهري",
      "description": "وصف تفصيلي",
      "metrics": ["مؤشر 1", "مؤشر 2"]
    }
  ],
  "weeklyGoals": [
    {
      "weekNumber": 1,
      "title": "عنوان الهدف الأسبوعي",
      "description": "وصف تفصيلي",
      "linkedMilestoneMonth": 1
    }
  ],
  "tasks": [
    {
      "title": "عنوان المهمة",
      "description": "وصف المهمة",
      "dayNumber": 1,
      "startTime": "10:00",
      "duration": 60,
      "category": "learning",
      "priority": "high",
      "linkedWeekNumber": 1
    }
  ]
}

شروط:
- 3 monthly milestones (شهر 1,2,3)
- حوالي 13 هدف أسبوعي
- مهام يومية واقعية طوال 90 يوم
- categories: learning, work, health, personal, spiritual
- priorities: high, medium, low
`;
}

function getDaysText(days) {
  const dayNames = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  if (!days || days.length === 0) return "كل الأيام";
  if (days.length === 7) return "كل الأيام";
  return days.map((d) => dayNames[d]).join(", ");
}

function formatPlan(plan, startDate) {
  const start = new Date(startDate);

  const milestones = (plan.monthlyMilestones || []).map((milestone) => {
    const targetDate = new Date(start);
    targetDate.setDate(targetDate.getDate() + milestone.month * 30 - 1);
    return {
      ...milestone,
      targetDate: targetDate.toISOString().split("T")[0],
      progress: 0,
      status: "active",
    };
  });

  const weeklyGoals = (plan.weeklyGoals || []).map((goal) => {
    const targetDate = new Date(start);
    targetDate.setDate(targetDate.getDate() + goal.weekNumber * 7 - 1);
    return {
      ...goal,
      targetDate: targetDate.toISOString().split("T")[0],
      progress: 0,
      status: "active",
    };
  });

  const tasks = (plan.tasks || []).map((task) => {
    const taskDate = new Date(start);
    taskDate.setDate(taskDate.getDate() + task.dayNumber - 1);
    return {
      title: task.title,
      description: task.description,
      date: taskDate.toISOString().split("T")[0],
      startTime: task.startTime,
      duration: task.duration,
      category: task.category,
      priority: task.priority,
      status: "pending",
      linkedGoalId: null,
      linkedWeekNumber: task.linkedWeekNumber,
      aiGenerated: true,
      notes: "",
      completedAt: null,
    };
  });

  return {
    monthlyMilestones: milestones,
    weeklyGoals,
    tasks,
  };
}
