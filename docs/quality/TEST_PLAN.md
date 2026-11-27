# Test Plan: Weekwise Scheduling Engine & Core Systems

## 1. Scope
The automated test suite verifies the core business logic of Weekwise using **Vitest**. The tests focus on pure functions to guarantee that schedule generation is strictly deterministic, respects all physical time constraints, and handles real-world edge cases.

---

## 2. Test Cases Matrix

| Test Suite | Scenario | Expected Behavior |
|---|---|---|
| **Scheduler: Interval Carving** | Day with no classes | Free intervals span uninterrupted from `studyDayStartTime` to `studyDayEndTime`. |
| **Scheduler: Class Collision** | Day with classes at 10:00-11:30 and 14:00-15:30 | Free intervals exclude classes; no study session overlaps with class times. |
| **Scheduler: Overlapping Classes** | Irregular or overlapping timetable entries | Class intervals are merged before carving free slots. |
| **Scheduler: Priority & Urgency** | Task A (Due Tomorrow, High) vs Task B (Due in 5 days, Low) | Task A is scheduled before Task B. |
| **Scheduler: Long Task Splitting** | 120-minute task with 45-minute focus preference | Task is split into two 45m sessions and one 30m session, separated by breaks. |
| **Scheduler: Insufficient Capacity** | 400 minutes of pending work with only 120 minutes of free time | Scheduler fits as many high-priority tasks as possible; flags remaining tasks as `unscheduled` with clear diagnostic reason `INSUFFICIENT_TIME`. |
| **Scheduler: Past Time Cutoff** | Generating schedule today at 15:00 when study window starts at 08:00 | No session is placed before 15:00. |
| **Scheduler: Break Insertion** | Two consecutive study sessions | Mandatory rest break (e.g., 10m) is placed between them. |
| **Scheduler: No Duplicate Double-Booking**| Multiple simultaneous tasks | Guarantee zero overlapping `ScheduleBlock` items. |
| **Timer: Wall-Clock Delta** | Page refreshed while timer running | Restores timer using `Date.now() - startTime` delta without lost time. |
| **Adaptive: Overrun Adjustment** | Task planned for 45m took 90m | Remaining workload is recomputed and subsequent blocks shifted realistically. |
| **Storage: JSON Schema Check** | Importing corrupted or invalid JSON | Validator rejects import with clear error, leaving existing IndexedDB intact. |
