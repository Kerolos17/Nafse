# Personal AI Planner - Data Structure Redesign

## Overview

تحويل التطبيق من habit tracker ثابت لـ personal AI planner مرن يناسب أي شخص وأي هدف.

## User Stories

### US-1: Onboarding Data Collection

**As a** new user  
**I want to** share my daily routine, fixed schedule, and 90-day goals with AI  
**So that** the system can create a personalized plan for me

**Acceptance Criteria:**

- يمكن حفظ معلومات المستخدم الأساسية (اسم، أهداف، روتين يومي)
- يمكن حفظ المواعيد الثابتة (شغل، نوم، صلاة، إلخ)
- يمكن حفظ الأهداف الكبيرة للـ 90 يوم
- البيانات تتخزن في localStorage عبر Zustand

### US-2: Flexible Task System

**As a** user  
**I want to** have tasks with specific dates, times, and categories  
**So that** I can organize my day effectively

**Acceptance Criteria:**

- كل task ليها: title, description, date, time, duration, category, priority
- Tasks منظمة حسب: daily, weekly, monthly
- يمكن ربط task بـ goal معين
- Tasks ليها status: pending, in-progress, completed, skipped

### US-3: Goals Hierarchy

**As a** user  
**I want to** track weekly and monthly goals  
**So that** I can see my progress toward the 90-day objective

**Acceptance Criteria:**

- Weekly goals مرتبطة بـ daily tasks
- Monthly milestones مرتبطة بـ weekly goals
- كل goal ليها progress percentage
- يمكن تعديل أو إضافة goals جديدة

### US-4: Schedule Management

**As a** user  
**I want to** define my fixed daily schedule  
**So that** AI can plan tasks around my commitments

**Acceptance Criteria:**

- يمكن تعريف recurring events (صلاة، شغل، نوم)
- كل event ليه: name, startTime, endTime, days (أيام الأسبوع)
- AI يتجنب المواعيد الثابتة عند التخطيط

## Data Structure Design

### New Zustand Store Schema

```javascript
{
  // User Profile & Onboarding
  user: {
    name: string,
    createdAt: string,
    completedOnboarding: boolean
  },

  onboarding: {
    lifeContext: string,        // وصف حياة المستخدم
    mainGoal: string,           // الهدف الرئيسي للـ 90 يوم
    constraints: string[],      // قيود أو ظروف خاصة
    preferences: {
      workHoursStart: string,   // "09:00"
      workHoursEnd: string,     // "17:00"
      sleepTime: string,        // "23:00"
      wakeTime: string,         // "07:00"
    }
  },

  // Fixed Schedule (Recurring Events)
  fixedSchedule: [
    {
      id: number,
      name: string,             // "صلاة الفجر", "Work", "Gym"
      startTime: string,        // "05:00"
      endTime: string,          // "05:30"
      days: number[],           // [0,1,2,3,4,5,6] (0=Sunday)
      category: string,         // "prayer", "work", "personal"
      color: string             // للعرض
    }
  ],

  // Tasks (المهام اليومية)
  tasks: [
    {
      id: number,
      title: string,
      description: string,
      date: string,             // "2026-03-06"
      startTime: string,        // "10:00"
      duration: number,         // minutes
      category: string,         // "learning", "work", "health", "personal"
      priority: string,         // "high", "medium", "low"
      status: string,           // "pending", "in-progress", "completed", "skipped"
      linkedGoalId: number,     // ربط بـ goal
      aiGenerated: boolean,     // هل AI اللي عملها
      notes: string,
      completedAt: string
    }
  ],

  // Weekly Goals
  weeklyGoals: [
    {
      id: number,
      weekNumber: number,       // 1-13 (90 days = ~13 weeks)
      title: string,
      description: string,
      targetDate: string,       // آخر يوم في الأسبوع
      progress: number,         // 0-100
      status: string,           // "active", "completed", "missed"
      linkedMilestoneId: number
    }
  ],

  // Monthly Milestones
  monthlyMilestones: [
    {
      id: number,
      month: number,            // 1-3
      title: string,
      description: string,
      targetDate: string,
      progress: number,
      status: string,
      metrics: string[]         // مؤشرات النجاح
    }
  ],

  // Challenge Settings
  challenge: {
    startDate: string,
    endDate: string,
    currentDay: number,
    mainObjective: string
  },

  // AI Settings
  aiSettings: {
    apiKey: string,
    lastPlanGenerated: string,
    planVersion: number
  }
}
```

## Actions (Store Methods)

### Onboarding Actions

- `setOnboardingData(data)`: حفظ بيانات الـ onboarding
- `completeOnboarding()`: تحديد أن المستخدم خلص onboarding

### Schedule Actions

- `addFixedEvent(event)`: إضافة موعد ثابت
- `updateFixedEvent(id, updates)`: تعديل موعد
- `deleteFixedEvent(id)`: حذف موعد

### Task Actions

- `addTask(task)`: إضافة مهمة
- `updateTask(id, updates)`: تعديل مهمة
- `deleteTask(id)`: حذف مهمة
- `updateTaskStatus(id, status)`: تغيير حالة المهمة
- `getTasksByDate(date)`: جلب مهام يوم معين
- `getTasksByWeek(weekNumber)`: جلب مهام أسبوع

### Goals Actions

- `addWeeklyGoal(goal)`: إضافة هدف أسبوعي
- `updateWeeklyGoal(id, updates)`: تعديل هدف
- `calculateGoalProgress(id)`: حساب تقدم الهدف
- `addMonthlyMilestone(milestone)`: إضافة milestone
- `updateMilestone(id, updates)`: تعديل milestone

### Bulk Actions

- `importAIPlan(plan)`: استيراد خطة كاملة من AI
- `resetChallenge()`: إعادة تعيين التحدي

## Migration Strategy

1. الـ store الحالي يتحفظ كـ backup
2. Store جديد بالـ schema الجديد
3. Migration function تحول البيانات القديمة (إن وجدت)

## Technical Notes

- استخدام Zustand persist middleware
- localStorage key: `nafis_ai_planner_v2`
- Date format: ISO 8601 (YYYY-MM-DD)
- Time format: 24-hour (HH:MM)
- Timezone: User's local timezone

## Next Steps

1. ✅ تصميم الـ data structure
2. ⏳ تنفيذ الـ Zustand store الجديد
3. ⏳ عمل migration utilities
4. ⏳ تحديث الـ TypeScript types

## Implementation Status

### Phase 1: Data Structure ✅

- ✅ Created `store/usePlannerStore.js` with complete state management
- ✅ Implemented all CRUD operations for tasks, goals, milestones
- ✅ Added migration utilities in `store/migrations.js`
- ✅ Updated steering documents

### Phase 2: AI Planning Engine ✅

- ✅ Created `/api/generate-plan` endpoint
- ✅ Integrated Google Gemini 2.0 Flash for plan generation
- ✅ Implemented prompt engineering for 90-day planning
- ✅ Added plan formatting and validation

### Phase 3: Onboarding Flow ✅

- ✅ Created `OnboardingFlow.jsx` component (5 steps)
- ✅ Step 1: User name collection
- ✅ Step 2: Life context gathering
- ✅ Step 3: Goal setting with constraints
- ✅ Step 4: Fixed schedule management
- ✅ Step 5: API key configuration
- ✅ Created `/onboarding` page route

### Phase 4: Task Management UI ✅

- ✅ Created `DailyView.jsx` for daily task overview
- ✅ Created `TaskList.jsx` for task display and interaction
- ✅ Created `AddTaskModal.jsx` for manual task creation
- ✅ Created `WeeklyGoalsView.jsx` for goals tracking
- ✅ Updated main `page.jsx` with navigation
- ✅ Added custom CSS styles

## Next Steps (Future Enhancements)

### Phase 5: Calendar View

- [ ] Create `CalendarView.jsx` component
- [ ] Month view with task indicators
- [ ] Week view with timeline
- [ ] Drag & drop task rescheduling

### Phase 6: AI Chat Assistant

- [ ] Update `AiChat.jsx` for new context
- [ ] Add task-aware conversations
- [ ] Quick actions from chat (add/edit tasks)
- [ ] Progress insights and suggestions

### Phase 7: Notifications System

- [ ] Implement Web Push API
- [ ] Create service worker for background notifications
- [ ] Task reminder notifications
- [ ] Daily summary notifications
- [ ] Goal milestone notifications

### Phase 8: PWA Features

- [ ] Create `manifest.json`
- [ ] Add offline support
- [ ] Install prompt
- [ ] App icons and splash screens

### Phase 9: Analytics & Insights

- [ ] Completion rate trends
- [ ] Category time distribution
- [ ] Productivity heatmap
- [ ] Goal achievement statistics

### Phase 10: Advanced Features

- [ ] Task templates
- [ ] Recurring tasks
- [ ] Task dependencies
- [ ] Export/import functionality
- [ ] Multiple challenge support

## Testing Checklist

- [ ] Test onboarding flow end-to-end
- [ ] Test AI plan generation with various inputs
- [ ] Test task CRUD operations
- [ ] Test goal progress calculation
- [ ] Test date navigation
- [ ] Test localStorage persistence
- [ ] Test mobile responsiveness
- [ ] Test RTL layout
- [ ] Test error handling

## Known Limitations

1. AI plan generation requires valid Gemini API key
2. No backend - all data stored in localStorage
3. No multi-device sync
4. No user authentication
5. Limited to 90-day challenges
6. No task collaboration features
