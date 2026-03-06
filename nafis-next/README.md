# Nafis - مخطط الـ 90 يوم الذكي

تطبيق تخطيط شخصي مدعوم بالذكاء الاصطناعي يساعدك على تحقيق أهدافك في 90 يوم.

## المميزات الرئيسية

- 🤖 **تخطيط ذكي بالـ AI**: يولد خطة 90 يوم مخصصة بناءً على حياتك وأهدافك
- 📅 **إدارة المهام اليومية**: تتبع مهامك مع أوقات محددة وأولويات
- 🎯 **أهداف أسبوعية وشهرية**: تقسيم الهدف الكبير لخطوات قابلة للتنفيذ
- ⏰ **جدول ثابت**: إدارة المواعيد المتكررة (عمل، نوم، رياضة)
- 📊 **تتبع التقدم**: إحصائيات وتقارير مفصلة
- 🌙 **دعم RTL**: واجهة عربية كاملة
- 📱 **متجاوب**: يعمل بكفاءة على جميع الأجهزة

## التقنيات المستخدمة

- **Frontend**: Next.js 16, React 19, Tailwind CSS 4
- **State Management**: Zustand with persist
- **AI**: Google Gemini API
- **Icons**: Lucide React
- **Animations**: Framer Motion

## التثبيت والتشغيل

```bash
# تثبيت المكتبات
npm install

# تشغيل السيرفر المحلي
npm run dev

# فتح المتصفح على
http://localhost:3000
```

## الاستخدام

### 1. Onboarding (أول مرة)

عند فتح التطبيق لأول مرة، ستمر بـ 5 خطوات:

1. **الاسم**: أدخل اسمك
2. **سياق الحياة**: اكتب عن روتينك اليومي
3. **الهدف الرئيسي**: حدد ما تريد تحقيقه في 90 يوم
4. **الجدول الثابت**: أضف مواعيدك المتكررة
5. **API Key**: أدخل Google Gemini API Key

**ملاحظة**: يمكنك تخطي الخطوة الأخيرة والبدء بإضافة المهام يدوياً.

### 2. الحصول على API Key

1. اذهب إلى [Google AI Studio](https://aistudio.google.com/apikey)
2. سجل دخول بحساب Google
3. اضغط "Create API Key"
4. انسخ الـ Key واستخدمه في التطبيق

### 3. استخدام التطبيق

- **اليوم**: عرض مهام اليوم وإضافة مهام جديدة
- **الأهداف**: تتبع الأهداف الأسبوعية والتقدم
- **التقويم**: عرض المهام على مدار الشهر (قريباً)
- **المساعد**: محادثة مع AI للمساعدة (قريباً)

## البنية التنظيمية

```
nafis-next/
├── app/
│   ├── api/
│   │   └── generate-plan/    # AI plan generation
│   ├── onboarding/            # Onboarding flow
│   ├── layout.tsx             # Root layout
│   ├── page.jsx               # Main app
│   └── globals.css            # Global styles
├── components/
│   ├── OnboardingFlow.jsx     # 5-step onboarding
│   ├── DailyView.jsx          # Daily tasks view
│   ├── TaskList.jsx           # Task list component
│   ├── AddTaskModal.jsx       # Add task modal
│   └── WeeklyGoalsView.jsx    # Weekly goals
├── store/
│   ├── usePlannerStore.js     # Main store (v2)
│   └── migrations.js          # Data migration
└── .kiro/
    ├── specs/                 # Project specs
    └── steering/              # AI guidelines
```

## الـ Data Structure

### Store State

```javascript
{
  user: { name, createdAt, completedOnboarding },
  onboarding: { lifeContext, mainGoal, constraints, preferences },
  fixedSchedule: [{ id, name, startTime, endTime, days, category }],
  tasks: [{ id, title, description, date, startTime, duration, category, priority, status }],
  weeklyGoals: [{ id, weekNumber, title, description, progress, status }],
  monthlyMilestones: [{ id, month, title, description, progress, status }],
  challenge: { startDate, endDate, currentDay, mainObjective },
  aiSettings: { apiKey, lastPlanGenerated, planVersion }
}
```

## المميزات القادمة

- [ ] Calendar View - عرض تقويمي للمهام
- [ ] AI Chat Assistant - مساعد ذكي للمحادثة
- [ ] Push Notifications - إشعارات للمهام
- [ ] PWA Support - تثبيت كتطبيق
- [ ] Task Templates - قوالب جاهزة للمهام
- [ ] Recurring Tasks - مهام متكررة
- [ ] Export/Import - تصدير واستيراد البيانات
- [ ] Dark/Light Mode - وضع ليلي/نهاري

## المساهمة

المشروع مفتوح المصدر. يمكنك المساهمة عبر:

1. Fork المشروع
2. إنشاء branch جديد
3. عمل التعديلات
4. إرسال Pull Request

## الترخيص

MIT License

## الدعم

للمشاكل والاقتراحات، افتح Issue على GitHub.

---

صنع بـ ❤️ للمجتمع العربي
