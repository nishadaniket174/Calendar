# Development Roadmap: Weekwise

## Phase 0: Project Inception & Continuity System [COMPLETED]
- [x] Inspect directory and verify clean slate
- [x] Establish documentation directory structure (`docs/planning`, `docs/architecture`, `docs/quality`, `docs/agent`)
- [x] Create `AGENTS.md`, `PROJECT_BRIEF.md`, `REQUIREMENTS.md`, `DECISIONS.md`, `ROADMAP.md`
- [x] Write initial `ARCHITECTURE.md`, `DATA_MODEL.md`, and `TEST_PLAN.md`
- [x] Initialize `HANDOFF.md` and `SESSION_LOG.md`

## Phase 1: Frontend Foundation & Design System [COMPLETED]
- [x] Scaffold Vite + React 18 + TypeScript application
- [x] Establish design tokens (colors, typography, spacing, pastel badges, card styling inspired by student planner mockups)
- [x] Build core UI shell: Responsive Sidebar, Top Navigation, and View Router (Dashboard, Weekly Timetable, Tasks, Intelligent Schedule, Focus Room, Analytics, Settings/Backup)
- [x] Add preloaded sample academic data loader (with clear "Sample Data" banner and 1-click clear option)

## Phase 2: Data Persistence Layer (IndexedDB) [COMPLETED]
- [x] Implement IndexedDB client using `idb` library for promise-based transactions
- [x] Create stores: `courses`, `timetable`, `tasks`, `schedules`, `focus_logs`, `settings`
- [x] Implement data export to JSON & robust validated JSON import
- [x] Implement React Context / Custom Hooks for seamless reactive state management

## Phase 3: Intelligent Scheduling Engine & Vitest Suite [COMPLETED]
- [x] Build pure TypeScript scheduling engine:
  - Interval math & free-slot carving algorithms
  - Recurring class collision avoidance
  - Multi-factor task scoring (Deadline proximity + Priority level)
  - Task chunking into configurable focus sessions + automated rest breaks
  - Past-time cutoff logic for the current day
  - Diagnostic reason generator for unscheduled tasks
- [x] Set up Vitest and write unit tests covering all edge cases (11 tests passing)
- [x] Integrate schedule generator UI with interactive day-view calendar

## Phase 4: Focus Timer & Adaptive Rescheduling [COMPLETED]
- [x] Build Timestamp-based Focus Timer with active session state saved in localStorage/IndexedDB
- [x] Link active timer to scheduled sessions and tasks
- [x] Record completed study duration and update task `actualMinutes`
- [x] Build Adaptive Rescheduling flow:
  - Detect overruns/underruns or unfinished study blocks
  - Recalculate remaining minutes required
  - Generate proposed adjusted schedule preview with side-by-side diff
  - User review and one-click confirm/cancel

## Phase 5: Progress Analytics & Integration Quality [COMPLETED]
- [x] Build Analytics view: Planned vs Actual study minutes, weekly breakdown, course study distribution
- [x] Finalize Dashboard with live stats, upcoming class alerts, and high-priority tasks
- [x] Ensure full mobile responsiveness and accessible keyboard interactions

## Phase 6: Production Polish, Documentation & Portfolio Readiness [COMPLETED]
- [x] Write complete `README.md` with problem statement, architecture diagrams, algorithm walkthrough, and setup instructions
- [x] Add `CHANGELOG.md`
- [x] Verify clean build: `npm run build` & `npm run test`
- [x] Finalize `HANDOFF.md` and repository setup
