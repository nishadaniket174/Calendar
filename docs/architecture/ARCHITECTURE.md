# Architecture: Weekwise

## 1. System Topology

Weekwise is a single-page web application (SPA) running entirely client-side.

```
+--------------------------------------------------------------------------+
|                            Browser Client                                |
|                                                                          |
|  +--------------------------------------------------------------------+  |
|  |                       Presentation Layer (React)                   |  |
|  |  [Dashboard] [Weekly Timetable] [Task Manager] [Focus Room]       |  |
|  |  [Schedule Planner] [Adaptive Rescheduler] [Analytics] [Settings]  |  |
|  +-----------------------------------+--------------------------------+  |
|                                      |                                   |
|  +-----------------------------------v--------------------------------+  |
|  |                    Application & Logic Layer (TS)                  |  |
|  |  - Deterministic Scheduling Engine (Interval Math & Knapsack)      |  |
|  |  - Timestamp Focus Timer (Wall-clock Delta Tracker)                 |  |
|  |  - Adaptive Rescheduling & Overrun Calculator                     |  |
|  |  - JSON Backup & Restoration Validator                             |  |
|  +-----------------------------------+--------------------------------+  |
|                                      |                                   |
|  +-----------------------------------v--------------------------------+  |
|  |                   Persistence Layer (IndexedDB via idb)            |  |
|  |  - coursesStore   - timetableStore   - tasksStore                  |  |
|  |  - schedulesStore - focusLogsStore   - settingsStore               |  |
|  +--------------------------------------------------------------------+  |
+--------------------------------------------------------------------------+
```

## 2. Component Organization

```
src/
├── components/          # Reusable UI components
│   ├── common/          # Button, Modal, Card, Badge, Alert
│   ├── layout/          # Sidebar, Navbar, MobileNav, Shell
│   ├── dashboard/       # Metric cards, Today's agenda, Quick timer
│   ├── timetable/       # Recurring class matrix & class modal
│   ├── tasks/           # Task list, filter bar, task form modal
│   ├── scheduler/       # Generated timeline view, conflict banner
│   ├── focus/           # Pomodoro/Deep Work clock, sound cue, session recorder
│   ├── reschedule/      # Adaptive rescheduling diff modal
│   └── analytics/       # Planned vs Actual charts, course distribution
├── core/                # Business logic & pure algorithms (no UI code)
│   ├── scheduler/       # Interval carving, priority sorter, chunk splitter
│   ├── timer/           # Wall-clock timer math & persistence
│   └── validator/       # JSON schema check for backup/import
├── storage/             # IndexedDB repositories & migration schema
│   ├── db.ts            # IDB initialization & store definitions
│   ├── taskRepo.ts      # CRUD for tasks
│   ├── timetableRepo.ts # CRUD for recurring classes
│   └── settingsRepo.ts  # Settings storage
├── types/               # TypeScript interfaces & domain entities
└── utils/               # Time formatting, date helpers, color palettes
```

## 3. Data Flow
1. **User Action:** Student creates a task with a deadline and estimated minutes.
2. **Persistence:** Task is saved in IndexedDB `tasks` store; React context dispatches state update.
3. **Plan Generation:** Student requests "Generate Study Plan":
   - Scheduler loads today's recurring timetable entries and blocks their hours.
   - Scheduler extracts all pending tasks, scoring them by urgency and priority.
   - Scheduler carves free slots during configured study hours.
   - Tasks are split into focus chunks (e.g. 45 min) with 10 min rest intervals.
   - Scheduled items are rendered on the daily timeline.
4. **Execution & Timing:** Student starts Focus Timer on a scheduled item. Elapsed time is continuously checked against wall-clock `Date.now()`.
5. **Adaptive Recovery:** If the student finishes early or needs more time, they log the actual duration. The adaptive engine re-carves remaining available time for the remainder of the day/week.
