# ServiceLane

**ServiceLane** is a responsive, browser-based web platform connecting vehicle owners with independent automotive workshops—combining public discovery and online booking with role-based workshop operations (digital job cards, photo-backed inspections, versioned estimates, approvals, work orders, and invoicing).

---

## Repository Structure

```text
ServiceLane/
├── frontend/                 # Next.js App Router website (TypeScript strict, Tailwind v4, shadcn/ui)
│   ├── public/
│   ├── src/
│   │   ├── app/              # (public), (auth), (customer), (workshop) route groups
│   │   ├── components/       # ui, layout, shared, sections
│   │   ├── features/         # authentication, bookings, vehicles, workshops, notifications
│   │   ├── lib/              # api-client, query-client, utils, accent, navigation, public-data
│   │   ├── providers/        # theme-provider, query-provider (Devtools + React Toastify)
│   │   ├── schemas/          # Zod schemas
│   │   ├── stores/           # Zustand client state (theme-store, ui-store)
│   │   └── styles/           # globals.css (tokens, light/dark, 4 themes)
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── components.json
├── backend/                  # NestJS modular API (PostgreSQL, Prisma, Supabase Auth, Socket.IO, AI)
├── docs/                     # Product, architecture, design system & deployment documentation
├── docker-compose.yml
├── .gitignore
├── README.md
├── CHANGELOG.md
├── PROJECT_STATUS.md
└── DEVELOPMENT_GUIDELINES.md
```

---

## Local Setup & Commands

Frontend and backend manage dependencies **independently**.

### Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```

### Backend (`backend/`)

```bash
cd backend
cp .env.example .env # Fill in PostgreSQL, Supabase Auth, optional Redis/AI keys
npm install
npm run prisma:validate
npm run prisma:generate
npm run start:dev    # http://localhost:4000/api/v1 (Swagger at /api/docs)
npm run typecheck
npm test
npm run build
```

---

## Theme Customization

Managed via Zustand (`frontend/src/stores/theme-store.ts`) with persistence, `next-themes` (`light` / `dark` / `system`), and CSS custom properties in `frontend/src/styles/globals.css`:
- **Precision Blue** (default)
- **Racing Orange**
- **Forest Green**
- **Midnight Violet**
- **Custom Hex Picker** with automatic WCAG foreground contrast selection

---

## Documentation Index

- Product & Architecture: [docs/01-PROBLEM-STATEMENT.md](docs/01-PROBLEM-STATEMENT.md) through [docs/10-PROJECT-ROADMAP.md](docs/10-PROJECT-ROADMAP.md)
- Design System: [docs/design/](docs/design/)
- Production & Deployment: [docs/PRODUCTION-DEPLOYMENT.md](docs/PRODUCTION-DEPLOYMENT.md)
- Status & History: [PROJECT_STATUS.md](PROJECT_STATUS.md) · [CHANGELOG.md](CHANGELOG.md) · [DEVELOPMENT_GUIDELINES.md](DEVELOPMENT_GUIDELINES.md)
