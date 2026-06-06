# Linya

A warm social journey app. Create measurable journeys from **Beg** to **End**, add Steps along the way, receive Cheers, and see how your lines Intertwine.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Prototype](https://img.shields.io/badge/status-MVP%20prototype-amber)

## What this is

This branch is a **clickable MVP prototype** — full UI and journey flows powered by in-memory mock data (Zustand). No database or auth required to run or deploy.

- **Journey-first** — progress, steps, and transformation lead
- **Warm support** — Cheers, Cheerers, gratitude, and Intertwines
- **Universe view** — see how journeys connect across people

Auth, persistence, and notifications are placeholders for a future build.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and tap **Start your line** (or go straight to `/home`).

You play as **Ghatz** with pre-loaded demo journeys from Marco, Ana, and Jay.

## Demo flow

1. **Landing** (`/`) — hero + sample journey line
2. **Home** (`/home`) — your active journeys, gratitude banner
3. **Create Journey** (`/journey/new`) — multi-step wizard
4. **Journey detail** (`/journey/[id]`) — timeline, cheer, add steps
5. **Support** (`/support`) — steps from journeys you're cheering
6. **Explore** (`/explore`) — browse public journeys by category
7. **Universe** (`/universe`) — graph of intertwined journeys
8. **Profile** (`/profile`) — your line, completed journeys, touched by others

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router) |
| State | Zustand + mock data (`src/data/mock-data.ts`) |
| UI | Tailwind CSS 4, Radix primitives, Framer Motion |
| Graph | `@xyflow/react` (Universe view) |

## Deploy to Vercel

No environment variables are required for this prototype.

1. Push this repo to GitHub
2. Import the project at [vercel.com/new](https://vercel.com/new)
3. Deploy — default Next.js settings work out of the box

Or from the CLI:

```bash
npx vercel
```

## Project structure

```
src/
├── app/
│   ├── (app)/          # Home, explore, support, universe, profile
│   ├── journey/        # Create, view, steps, complete, settings
│   └── login/          # Auth placeholder
├── components/linya/   # Journey line, cards, cheers, universe graph
├── data/mock-data.ts   # Seed users, journeys, steps, cheers
├── store/linya-store.ts
└── types/linya.ts
```

## What's next (post-prototype)

- Supabase schema + real auth
- Persist journeys, steps, cheers, and intertwines
- Remove legacy DateKeeper routes (`/dashboard`, `/dates`, etc.)

## License

MIT
