# Functional & Technical Requirements: Weekwise

## 1. System Persona & Zero-Cost Constraints
- Must run 100% in the user's browser.
- Data stored locally in IndexedDB (`weekwise_db`).
- Zero external APIs, zero paid endpoints, zero backend servers.
- JSON export and import for user backup and migration across devices.

## 2. Functional Requirements Matrix

| ID | Module | Requirement Description | Verification Method |
|---|---|---|---|
| FR-01 | Dashboard | Display current date, greeting, today's planned sessions, upcoming deadlines, pending vs completed counts, weekly focus hours, and next upcoming event. | UI verification & responsive layout |
| FR-02 | Timetable | CRUD for weekly recurring courses/lectures (day of week, start time, end time, course name, room/venue, color tag). | Timetable grid & IndexedDB persistence |
| FR-03 | Task Management | CRUD for student tasks (title, course, description, deadline datetime, estimated minutes, actual minutes spent, priority [Low/Medium/High], status [Pending/In Progress/Completed]). | Filter/sort by status, deadline, priority |
| FR-04 | Scheduler Config | User-configurable study day window (e.g., 08:00 to 22:00), active study days, focus session chunk duration (e.g., 45m), break duration (e.g., 10m). | Settings form & algorithm inputs |
| FR-05 | Intelligent Scheduler | Deterministic algorithm: (1) Find free intervals in study window outside recurring classes; (2) Sort pending tasks by Deadline + Priority; (3) Segment long tasks into chunks; (4) Insert breaks; (5) Filter past slots for today; (6) Return scheduled blocks & unscheduled tasks with explicit diagnostic reasons. | Vitest unit test suite (10+ scenarios) |
| FR-06 | Focus Timer | Timestamp-persisted Pomodoro/Deep Work timer linked to specific scheduled tasks. Start, Pause, Resume, Reset, Finish. Accrues actual study minutes directly into the task and daily session log. | Refresh-resilient state test |
| FR-07 | Adaptive Reschedule | Ability to adjust actual duration spent. Recalculates remaining task workload, generates an updated study plan, and requests user confirmation prior to applying. | Interactive rescheduling flow |
| FR-08 | Analytics | Planned vs Actual study minutes, weekly focus totals, subject distribution breakdown, task completion rates. | Charts/visual cards from genuine IndexedDB log data |
| FR-09 | Backup & Portability | Full export to schema-validated JSON and import from JSON with schema checks and overwrite confirmations. | Export/import test |
