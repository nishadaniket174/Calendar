# Changelog: Weekwise

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-27
### Added
- **Core Scaffolding & Setup:**
  - Vite + React 18 + TypeScript with strict typing.
  - Complete documentation suite (`AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/planning/`, `docs/architecture/`, `docs/quality/`, `docs/agent/`).
  - Custom responsive CSS design system inspired by modern academic planner UI mockups.
- **Local Persistence Layer (IndexedDB):**
  - Database schema initialized with stores: `courses`, `timetable`, `tasks`, `schedules`, `focus_logs`, and `settings`.
  - JSON Export and Schema-validated JSON Import for backup and migration.
  - Realistic seed dataset for 1st Year BTech AI & ML coursework with 1-click clear option.
- **Deterministic Intelligent Scheduling Engine:**
  - Carves non-overlapping free time intervals between recurring college timetable lectures.
  - Multi-factor priority and deadline urgency scoring.
  - Session chunking into configurable focus intervals (e.g. 45m).
  - Cognitive rest break insertion (e.g. 10m).
  - Past-time avoidance when generating plans for today.
  - Diagnostic reason reports for unscheduled tasks (`DEADLINE_PASSED`, `INSUFFICIENT_TIME`, `OUTSIDE_STUDY_WINDOW`).
  - 100% test pass rate across 11 automated Vitest unit tests.
- **Timestamp-Persistent Focus Room:**
  - Pomodoro (25m), Deep Work (45m), and Short/Long break modes.
  - Wall-clock timestamp tracking resilient against browser reloads and tab freezing.
  - Web Audio API pure synth completion chime (zero external audio file dependencies).
  - Celebration confetti and task-level study time accumulation.
- **Adaptive Rescheduling Engine:**
  - Overrun and underrun adjustment interface.
  - Dynamic recalculation of remaining workload and available intervals.
  - Interactive proposed schedule diff preview with user confirmation before committing to IndexedDB.
- **Academic Analytics & Progress Dashboard:**
  - Planned vs Actual study comparison.
  - Weekly focus hour distribution bar chart.
  - Subject-wise study breakdown with course percentage shares.
  - Genuine calculations from IndexedDB records.
