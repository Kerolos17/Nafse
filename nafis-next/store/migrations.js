// Migration utilities for converting old store to new structure

export const migrateOldStore = (oldStore) => {
  if (!oldStore) return null;

  const newStore = {
    user: {
      name: oldStore.user?.name || "",
      createdAt: oldStore.startDate || new Date().toISOString(),
      completedOnboarding: false, // Will need to re-onboard
    },
    onboarding: {
      lifeContext: "",
      mainGoal: "تطوير مهارات WordPress/PHP", // Default from old app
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
      startDate: oldStore.startDate || null,
      endDate: oldStore.startDate
        ? new Date(
            new Date(oldStore.startDate).getTime() + 89 * 24 * 60 * 60 * 1000,
          )
            .toISOString()
            .split("T")[0]
        : null,
      currentDay: oldStore.startDate
        ? Math.floor(
            (new Date() - new Date(oldStore.startDate)) / (1000 * 60 * 60 * 24),
          ) + 1
        : 0,
      mainObjective: "تطوير مهارات WordPress/PHP",
    },
    aiSettings: {
      apiKey: oldStore.apiKey || "",
      lastPlanGenerated: null,
      planVersion: 0,
    },
  };

  // Convert old habits to tasks
  if (oldStore.habits && Array.isArray(oldStore.habits)) {
    oldStore.habits.forEach((habit) => {
      if (!habit.active) return;

      // Create recurring tasks for each active habit
      // For simplicity, we'll create tasks for the next 7 days
      const today = new Date();
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split("T")[0];

        newStore.tasks.push({
          id: Date.now() + i,
          title: habit.name || habit.title || "مهمة",
          description: habit.description || "",
          date: dateStr,
          startTime: "09:00",
          duration: 30,
          category: "personal",
          priority: "medium",
          status: "pending",
          linkedGoalId: null,
          aiGenerated: false,
          notes: "",
          completedAt: null,
        });
      }
    });
  }

  // Convert old workTasks to new tasks
  if (oldStore.workTasks && Array.isArray(oldStore.workTasks)) {
    oldStore.workTasks.forEach((task) => {
      newStore.tasks.push({
        id: task.id || Date.now(),
        title: task.title || task.name || "مهمة عمل",
        description: task.description || "",
        date: new Date().toISOString().split("T")[0],
        startTime: "10:00",
        duration: task.estimatedTime || 60,
        category: "work",
        priority: "medium",
        status: task.done ? "completed" : "pending",
        linkedGoalId: null,
        aiGenerated: false,
        notes: "",
        completedAt: task.done ? new Date().toISOString() : null,
      });
    });
  }

  return newStore;
};

export const checkForOldStore = () => {
  try {
    const oldData = localStorage.getItem("nafis_next_storage");
    if (!oldData) return null;

    const parsed = JSON.parse(oldData);
    return parsed.state || parsed;
  } catch (error) {
    console.error("Error checking old store:", error);
    return null;
  }
};

export const backupOldStore = () => {
  try {
    const oldData = localStorage.getItem("nafis_next_storage");
    if (oldData) {
      localStorage.setItem("nafis_next_storage_backup", oldData);
      return true;
    }
    return false;
  } catch (error) {
    console.error("Error backing up old store:", error);
    return false;
  }
};
