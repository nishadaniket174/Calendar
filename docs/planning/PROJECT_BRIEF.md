# Project Brief: Weekwise

**Application Name:** Weekwise  
**Tagline:** Plan realistically. Study consistently. Recover intelligently.  
**Target Audience:** College students, specifically engineering & STEM undergraduates balancing heavy academic timetables, assignments, and exam preparation.  
**Author:** 1st Year BTech Computer Science (AI & ML) Student  

---

## 1. Problem Statement

College students face a unique scheduling dilemma:
1. **Static Timetables:** Daily college schedules are rigid (lectures, labs, tutorials, commute).
2. **Dynamic Workload:** Assignments, problem sets, and project deadlines arrive unpredictably with varying effort requirements.
3. **The Planning-Execution Gap:** Standard to-do lists display *what* to do, while calendar apps display *where* classes are, but neither solves *when* and *in what order* independent study should occur during open free periods.
4. **Schedule Fragility:** Once a student falls behind or under-estimates a task (e.g., Python lab taking 90 minutes instead of 45), traditional static schedules collapse, causing frustration and abandonment.

---

## 2. Solution Vision

Weekwise provides a **closed-loop planning and adaptive execution system**:
- **Timetable First:** Incorporates recurring weekly college classes as immutable blocked blocks.
- **Workload Prioritization:** Prioritizes tasks based on deadline urgency, priority score (High/Medium/Low), and remaining effort.
- **Deterministic Intelligent Scheduler:** Automatically carves available free time slots between classes and study limits, breaks large tasks into manageable Pomodoro-style sessions, inserts mandatory cognitive rest breaks, and flags oversubscribed work.
- **Persistent Focus Timer:** Tracks actual time spent against estimated time with refresh-proof timestamp tracking.
- **Adaptive Rescheduling Engine:** When study sessions overrun or tasks are missed, Weekwise recalculates remaining minutes and dynamically re-plans subsequent days without overwriting completed history.
- **Local-First & Private:** Stored strictly in client IndexedDB with zero cloud subscriptions, zero paid APIs, and offline capability.
