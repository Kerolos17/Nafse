import { create } from "zustand";
import { persist } from "zustand/middleware";

export const usePlannerStore = create(
  persist(
    (set, get) => ({
      // ============ User Profile & Onboarding ============
      user: {
        name: "",
        createdAt: null,
        completedOnboarding: false,
      },

      onboarding: {
        lifeContext: "",
        mainGoal: "",
        constraints: [],
        preferences: {
          workHoursStart: "09:00",
          workHoursEnd: "17:00",
          sleepTime: "23:00",
          wakeTime: "07:00",
        },
      },

      setUser: (userData) => set({ user: { ...get().user, ...userData } }),

      setOnboardingData: (data) =>
        set({
          onboarding: { ...get().onboarding, ...data },
        }),

      completeOnboarding: () =>
        set({
          user: { ...get().user, completedOnboarding: true },
        }),

      // ============ Fixed Schedule (Recurring Events) ============
      fixedSchedule: [],

      addFixedEvent: (event) =>
        set((state) => ({
          fixedSchedule: [
            ...state.fixedSchedule,
            {
              ...event,
              id: Date.now(),
            },
          ],
        })),

      updateFixedEvent: (id, updates) =>
        set((state) => ({
          fixedSchedule: state.fixedSchedule.map((event) =>
            event.id === id ? { ...event, ...updates } : event,
          ),
        })),

      deleteFixedEvent: (id) =>
        set((state) => ({
          fixedSchedule: state.fixedSchedule.filter((event) => event.id !== id),
        })),

      // ============ Tasks ============
      tasks: [],

      addTask: (task) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              ...task,
              id: Date.now(),
              status: task.status || "pending",
              aiGenerated: task.aiGenerated || false,
              notes: task.notes || "",
              completedAt: null,
            },
          ],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task,
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),

      updateTaskStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  status,
                  completedAt:
                    status === "completed"
                      ? new Date().toISOString()
                      : task.completedAt,
                }
              : task,
          ),
        })),

      getTasksByDate: (date) => {
        return get().tasks.filter((task) => task.date === date);
      },

      getTasksByWeek: (weekNumber) => {
        const startDate = get().challenge.startDate;
        if (!startDate) return [];

        const start = new Date(startDate);
        start.setDate(start.getDate() + (weekNumber - 1) * 7);
        const end = new Date(start);
        end.setDate(end.getDate() + 6);

        return get().tasks.filter((task) => {
          const taskDate = new Date(task.date);
          return taskDate >= start && taskDate <= end;
        });
      },

      getTasksByDateRange: (startDate, endDate) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        return get().tasks.filter((task) => {
          const taskDate = new Date(task.date);
          return taskDate >= start && taskDate <= end;
        });
      },

      // ============ Weekly Goals ============
      weeklyGoals: [],

      addWeeklyGoal: (goal) =>
        set((state) => ({
          weeklyGoals: [
            ...state.weeklyGoals,
            {
              ...goal,
              id: Date.now(),
              progress: 0,
              status: "active",
            },
          ],
        })),

      updateWeeklyGoal: (id, updates) =>
        set((state) => ({
          weeklyGoals: state.weeklyGoals.map((goal) =>
            goal.id === id ? { ...goal, ...updates } : goal,
          ),
        })),

      deleteWeeklyGoal: (id) =>
        set((state) => ({
          weeklyGoals: state.weeklyGoals.filter((goal) => goal.id !== id),
        })),

      calculateGoalProgress: (goalId) => {
        const goal = get().weeklyGoals.find((g) => g.id === goalId);
        if (!goal) return 0;

        const linkedTasks = get().tasks.filter(
          (t) => t.linkedGoalId === goalId,
        );
        if (linkedTasks.length === 0) return 0;

        const completedTasks = linkedTasks.filter(
          (t) => t.status === "completed",
        ).length;
        const progress = Math.round(
          (completedTasks / linkedTasks.length) * 100,
        );

        // Update the goal progress
        get().updateWeeklyGoal(goalId, { progress });

        return progress;
      },

      // ============ Monthly Milestones ============
      monthlyMilestones: [],

      addMonthlyMilestone: (milestone) =>
        set((state) => ({
          monthlyMilestones: [
            ...state.monthlyMilestones,
            {
              ...milestone,
              id: Date.now(),
              progress: 0,
              status: "active",
            },
          ],
        })),

      updateMilestone: (id, updates) =>
        set((state) => ({
          monthlyMilestones: state.monthlyMilestones.map((milestone) =>
            milestone.id === id ? { ...milestone, ...updates } : milestone,
          ),
        })),

      deleteMilestone: (id) =>
        set((state) => ({
          monthlyMilestones: state.monthlyMilestones.filter((m) => m.id !== id),
        })),

      calculateMilestoneProgress: (milestoneId) => {
        const milestone = get().monthlyMilestones.find(
          (m) => m.id === milestoneId,
        );
        if (!milestone) return 0;

        const linkedGoals = get().weeklyGoals.filter(
          (g) => g.linkedMilestoneId === milestoneId,
        );
        if (linkedGoals.length === 0) return 0;

        const totalProgress = linkedGoals.reduce(
          (sum, goal) => sum + goal.progress,
          0,
        );
        const progress = Math.round(totalProgress / linkedGoals.length);

        // Update milestone progress
        get().updateMilestone(milestoneId, { progress });

        return progress;
      },

      // ============ Challenge Settings ============
      challenge: {
        startDate: null,
        endDate: null,
        currentDay: 0,
        mainObjective: "",
      },

      initializeChallenge: (startDate, mainObjective) => {
        const start = new Date(startDate);
        const end = new Date(start);
        end.setDate(end.getDate() + 89); // 90 days total

        set({
          challenge: {
            startDate: start.toISOString().split("T")[0],
            endDate: end.toISOString().split("T")[0],
            currentDay: 1,
            mainObjective,
          },
        });
      },

      updateCurrentDay: () => {
        const { startDate } = get().challenge;
        if (!startDate) return;

        const start = new Date(startDate);
        const today = new Date();
        const diffTime = today - start;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

        set({
          challenge: {
            ...get().challenge,
            currentDay: Math.min(Math.max(diffDays, 1), 90),
          },
        });
      },

      // ============ AI Settings ============
      aiSettings: {
        apiKey: "",
        lastPlanGenerated: null,
        planVersion: 0,
      },

      setApiKey: (key) =>
        set({
          aiSettings: { ...get().aiSettings, apiKey: key },
        }),

      // ============ Bulk Actions ============
      importAIPlan: (plan) => {
        set({
          tasks: plan.tasks || [],
          weeklyGoals: plan.weeklyGoals || [],
          monthlyMilestones: plan.monthlyMilestones || [],
          aiSettings: {
            ...get().aiSettings,
            lastPlanGenerated: new Date().toISOString(),
            planVersion: get().aiSettings.planVersion + 1,
          },
        });
      },

      resetChallenge: () =>
        set({
          tasks: [],
          weeklyGoals: [],
          monthlyMilestones: [],
          challenge: {
            startDate: null,
            endDate: null,
            currentDay: 0,
            mainObjective: "",
          },
        }),

      resetAll: () =>
        set({
          user: {
            name: "",
            createdAt: null,
            completedOnboarding: false,
          },
          onboarding: {
            lifeContext: "",
            mainGoal: "",
            constraints: [],
            preferences: {
              workHoursStart: "09:00",
              workHoursEnd: "17:00",
              sleepTime: "23:00",
              wakeTime: "07:00",
            },
          },
          fixedSchedule: [],
          tasks: [],
          weeklyGoals: [],
          monthlyMilestones: [],
          challenge: {
            startDate: null,
            endDate: null,
            currentDay: 0,
            mainObjective: "",
          },
          aiSettings: {
            apiKey: "",
            lastPlanGenerated: null,
            planVersion: 0,
          },
        }),
    }),
    {
      name: "nafis_ai_planner_v2",
    },
  ),
);
