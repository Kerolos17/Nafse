---
inclusion: always
---

# Technology Stack

## Framework & Runtime

- Next.js 16.1.6 (App Router)
- React 19.2.3
- TypeScript 5 (with JavaScript support via allowJs)
- Node.js 20+

## State Management & Data

- Zustand 5.0.11 with persist middleware for client-side state
- Local storage persistence (key: `nafis_next_storage`)

## Styling

- Tailwind CSS 4
- Custom CSS in `app/globals.css`
- Framer Motion 12.34.3 for animations
- Lucide React for icons
- clsx + tailwind-merge for conditional classes

## AI Integration

- Google Gemini AI (@google/genai 1.43.0)
- Model: gemini-2.5-flash
- API route: `/api/chat`

## Build System

- Next.js built-in bundler (Turbopack in dev)
- ESLint 9 with Next.js config
- PostCSS with Tailwind

## Common Commands

```bash
# Development server (port 3000)
npm run dev

# Production build
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Path Aliases

- `@/*` maps to project root (configured in tsconfig.json)

## Language Support

- Mixed TypeScript (.tsx, .ts) and JavaScript (.jsx, .js)
- Strict TypeScript mode enabled
- JSX transform: react-jsx (no React import needed)
