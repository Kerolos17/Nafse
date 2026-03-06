---
inclusion: always
---

# Project Structure

## Directory Organization

```
nafis-next/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   └── chat/         # AI chat endpoint
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page (TypeScript)
│   ├── page.jsx          # Home page (JavaScript)
│   └── globals.css       # Global styles
├── components/            # React components
│   ├── AiChat.jsx
│   ├── BottomNavigation.jsx
│   ├── Dashboard.jsx
│   ├── HabitsTracker.jsx
│   └── ProgressCalendar.jsx
├── store/                 # State management
│   └── useStore.js       # Zustand store
├── public/               # Static assets
└── .kiro/                # Kiro configuration
    └── steering/         # AI assistant rules
```

## File Naming Conventions

- Components: PascalCase (e.g., `Dashboard.jsx`)
- API routes: lowercase (e.g., `route.js`)
- Mixed .tsx/.jsx and .ts/.js extensions
- Use .jsx/.tsx for components with JSX
- Use .js/.ts for utilities and API routes

## Component Patterns

- Client components use `"use client"` directive
- Import store with `@/store/useStore`
- Import components with `@/components/ComponentName`
- Hydration-safe patterns (check `mounted` state before rendering client-only content)

## State Management

- Two Zustand stores:
  - `store/usePlannerStore.js`: New AI planner store (v2)
  - `store/useStore.js`: Legacy store (deprecated)
- Persisted to localStorage automatically
- New store structure (`nafis_ai_planner_v2`):
  - `user`: User profile with onboarding status
  - `onboarding`: Life context, goals, preferences
  - `fixedSchedule`: Recurring events (work, sleep, etc)
  - `tasks`: Daily tasks with time, date, priority
  - `weeklyGoals`: Weekly objectives
  - `monthlyMilestones`: Monthly targets
  - `challenge`: 90-day challenge settings
  - `aiSettings`: API key and plan metadata
- Migration utilities in `store/migrations.js`

## API Routes

- Located in `app/api/`
- Use Next.js Route Handlers (not Pages Router API)
- Export async functions: GET, POST, PUT, DELETE
- Return `NextResponse.json()`

## Styling Approach

- Tailwind utility classes preferred
- Custom CSS in `globals.css` for complex styles
- Inline styles for dynamic values (e.g., progress bars)
- RTL support for Arabic text
