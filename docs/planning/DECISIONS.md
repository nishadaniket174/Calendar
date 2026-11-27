# Architecture Decision Records (ADRs)

## ADR-001: Zero-Backend Architecture via Browser IndexedDB
- **Date:** 2026-11-27
- **Status:** Accepted
- **Context:** Student developer with zero budget, requiring privacy, high speed, and zero cloud hosting costs. Must run reliably without monthly server costs or expired API keys.
- **Decision:** Use browser-native IndexedDB wrapped with the lightweight, battle-tested `idb` library. Data remains 100% on the student's device.
- **Consequences:** Cross-device sync is not automatic, but complete data portability is provided via standardized JSON export and import.

## ADR-002: Deterministic Rule-Based Scheduling over LLM/Simulated AI
- **Date:** 2026-11-27
- **Status:** Accepted
- **Context:** Many modern student projects claim "AI scheduling" but simply wrap unpredictable OpenAI prompts or simulate fake responses. A student's schedule requires mathematical guarantees: no overlapping events, strictly observed class times, and provable constraint satisfaction.
- **Decision:** Implement a pure TypeScript interval-carving and constraint-satisfaction scheduling engine. The algorithm orders tasks by deadline urgency and priority weight, fits them into non-overlapping free time windows, respects user-configured session and break durations, and provides clear diagnostic reasons when a task cannot fit.
- **Consequences:** The scheduler is fast (<5ms), completely offline, 100% testable via Vitest, and transparent to faculty and recruiters.

## ADR-003: Timestamp-Based State Tracking for Focus Timer
- **Date:** 2026-11-27
- **Status:** Accepted
- **Context:** Standard `setInterval` timer hooks reset or drift if the student refreshes the tab, switches tabs, or puts their laptop to sleep.
- **Decision:** Store the session's `startTime`, `targetDuration`, `pausedAt`, and accumulated `elapsedSeconds` in persistent storage. On every render or refresh, calculate actual elapsed time using wall-clock delta (`Date.now() - startTime`).
- **Consequences:** Refreshes and background tab throttling do not disrupt the student's study record.

## ADR-004: Interactive Adaptive Rescheduling Approval
- **Date:** 2026-11-27
- **Status:** Accepted
- **Context:** When a task runs over or is postponed, auto-mutating the schedule without student consent can cause panic and disorientation.
- **Decision:** The rescheduling engine computes a proposed schedule delta, shows what will be shifted or postponed, and requires the student to click "Apply Updated Schedule" before committing changes to IndexedDB.
