import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set) => ({
      user: null,
      habits: [],
      days: {},
      workTasks: [],
      startDate: null,
      apiKey: '',

      setUser: (user) => set({ user }),
      
      setStartDate: (date) => set({ startDate: date }),
      
      setApiKey: (key) => set({ apiKey: key }),

      addHabit: (habit) => set((state) => ({ 
        habits: [...state.habits, { ...habit, id: Date.now(), active: true }] 
      })),
      
      removeHabit: (id) => set((state) => ({ 
        habits: state.habits.filter(h => h.id !== id) 
      })),

      toggleHabitForDay: (dateStr, habitId) => set((state) => {
        const days = { ...state.days };
        if (!days[dateStr]) days[dateStr] = { habits: {} };
        days[dateStr].habits[habitId] = !days[dateStr].habits[habitId];
        return { days };
      }),

      setDayMood: (dateStr, mood) => set((state) => {
        const days = { ...state.days };
        if (!days[dateStr]) days[dateStr] = { habits: {} };
        days[dateStr].mood = mood;
        return { days };
      }),

      setDayNote: (dateStr, note) => set((state) => {
        const days = { ...state.days };
        if (!days[dateStr]) days[dateStr] = { habits: {} };
        days[dateStr].note = note;
        return { days };
      }),

      addWorkTask: (task) => set((state) => ({
        workTasks: [...state.workTasks, { ...task, id: Date.now(), done: false, actualTime: 0 }]
      })),

      toggleWorkTask: (id) => set((state) => ({
        workTasks: state.workTasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
      })),

      updateWorkTaskTime: (id, time) => set((state) => ({
        workTasks: state.workTasks.map(t => t.id === id ? { ...t, actualTime: time } : t)
      })),

      deleteWorkTask: (id) => set((state) => ({
        workTasks: state.workTasks.filter(t => t.id !== id)
      })),

      resetApp: () => set({ user: null, habits: [], days: {}, workTasks: [], startDate: null, apiKey: '' })
    }),
    {
      name: 'nafis_next_storage', // new unique name for Next.js app storage
    }
  )
);
