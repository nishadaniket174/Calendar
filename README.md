# Weekwise

> **Plan realistically. Study consistently. Recover intelligently.**

Weekwise is an intelligent scheduling, time management, and adaptive recovery web application designed specifically for STEM and computer science college undergraduates. It bridges the critical gap between static college timetables and unpredictable assignment workloads.

Built with a **zero-cloud, privacy-first local architecture** using React, TypeScript, and browser-native IndexedDB. Deployable as a static single-page app via GitHub Pages with **zero external API dependencies**.

---

## 1. The Real-World Problem

College students balance rigid lecture timetables, laboratory practicals, assignment deadlines, and exam preparations:
1. **The Planning-Execution Gap:** To-do lists show *what* to do; calendars show *where* lectures are. Neither determines *when* and *in what order* study tasks should be completed during free periods.
2. **Schedule Fragility:** When a coding assignment takes 90 minutes instead of the estimated 45, traditional static study planners collapse, resulting in frustration and abandoned schedules.
3. **Privacy & API Fatigue:** Students should not need expensive cloud subscriptions or paid LLM tokens just to plan their academic week.

---

## 2. Core Features

### 📅 Weekly College Timetable
- Configure recurring lectures, tutorials, and lab sessions across Monday through Sunday.
- Course color coding and classroom/venue tagging.
- Treated as **hard collision barriers** by the scheduling engine.

### 📋 Academic Task Management
- Track deliverables with course tags, deadline datetimes, priority ratings (High, Medium, Low), and effort estimates in minutes.
- Real-time progress bars comparing estimated workload vs recorded actual focus time.
- Filter by status (Pending, In Progress, Completed, Overdue) and sort by urgency.

### ⚡ Intelligent Daily Scheduler
- **Deterministic Constraint-Satisfaction Engine:** Pure TypeScript algorithm that carves free time between college lectures within configurable study hours (e.g., 08:00–22:00).
- **Multi-Factor Urgency Scoring:** Prioritizes tasks approaching imminent deadlines (<24h, <48h) weighted by priority level.
- **Cognitive Session Chunking:** Deconstructs large assignments (e.g. 120m) into digestible Pomodoro/Deep Work sessions (e.g., 45m).
- **Rest Interval Insertion:** Automatically interleaves 10m cognitive rest breaks between study sessions to maintain mental stamina.
- **Past-Time Protection:** Prevents scheduling events in the past when generating a plan for the current day.
- **Diagnostic Reports:** Provides clear, actionable explanations when tasks cannot fit (`INSUFFICIENT_TIME`, `DEADLINE_PASSED`, `OUTSIDE_STUDY_WINDOW`).

### ⏱️ Timestamp-Persistent Focus Room
- Dedicated Deep Work (45m), Pomodoro (25m), and Short/Long break modes.
- Link the active timer directly to any planned academic task.
- **Wall-Clock Timestamp Persistence:** Uses epoch timestamps in local storage rather than fragile in-memory interval loops, guaranteeing that browser refreshes, tab switching, or laptop sleep do not corrupt or reset elapsed study minutes.
- Synth audio chime via browser Web Audio API (0 external MP3 dependencies) and completion confetti.

### 🔄 Signature Feature: Adaptive Rescheduling
- When a study session overruns (e.g. 45m planned Python lab took 90m) or is interrupted:
  1. Records actual time spent and computes remaining work.
  2. Re-evaluates available free time for the remainder of the day.
  3. Preserves fixed timetable classes.
  4. Generates an interactive side-by-side proposed schedule diff.
  5. Student reviews and confirms before any schedule update is applied to IndexedDB.

### 📊 Progress Analytics
- Calculated exclusively from genuine IndexedDB focus session logs:
  - Planned vs Actual study minutes comparison.
  - Weekly focus hour distribution (Monday–Sunday bar distribution).
  - Subject study breakdown with course-level percentage shares.
  - Task completion rates and overdue tracking.

### 💾 Data Management & Zero-Cloud Privacy
- 100% stored in client browser **IndexedDB** (`weekwise_db`).
- Full backup export to standardized schema-checked JSON.
- Restore from backup JSON with schema validation.
- Pre-loaded with realistic BTech AI & ML demo coursework (DSA, AI, Discrete Math, Digital Logic, Python Lab) with one-click clear option.

---

## 3. Architecture & Technology Stack

```
+--------------------------------------------------------------------------+
|                              Weekwise SPA                                |
|                                                                          |
|  Presentation Layer (React 18 + Pure CSS Design System)                  |
|  - DashboardView       - TimetableView         - TasksView               |
|  - SchedulerView       - FocusRoomView         - AnalyticsView           |
|  - SettingsView        - AdaptiveRescheduleModal                         |
|                                                                          |
|  Application & Logic Layer (TypeScript - Pure Domain Functions)          |
|  - Deterministic Scheduler (Interval carving & knapsack priority sort)   |
|  - Timestamp Focus Timer (Wall-clock delta tracking)                     |
|  - Adaptive Rescheduling Engine (Overrun & remaining workload diff)      |
|                                                                          |
|  Storage & Persistence Layer                                             |
|  - IndexedDB (idb wrapper) with stores: courses, timetable, tasks,       |
|    schedules, focus_logs, settings.                                      |
|  - JSON Backup Export / Schema-Validated Import                          |
+--------------------------------------------------------------------------+
```

### Rationale:
- **React 18 + Vite:** Instant hot module replacement and high-performance compilation.
- **TypeScript (Strict Mode):** Type-safe domain models for interval arithmetic and state transitions.
- **Pure CSS Design System:** Zero heavy UI library bloat; customized academic aesthetic inspired by high-craft student planners (pastel tags, subtle cards, clean typography).
- **Vitest:** Blazing-fast unit testing of the scheduling algorithm and interval arithmetic.

---

## 4. Scheduling Algorithm Explanation

Weekwise deliberately rejects non-deterministic "AI" prompts for scheduling in favor of a mathematically guaranteed constraint-satisfaction algorithm:

```typescript
// Algorithm Flow (Deterministic)
1. Window Extraction: [studyDayStartTime, studyDayEndTime] -> e.g. [08:00, 22:00] (480 to 1320 min)
2. Block Ingestion: Extract all classes for dayOfWeek and merge overlapping periods.
3. If targetDate == today: Insert past hours [studyDayStartTime, currentTime] into blocked intervals.
4. Carve Free Intervals: Window - MergedBlockedIntervals -> List of available time segments.
5. Task Scoring:
   Score = PriorityWeight (High: 1000, Med: 500, Low: 100) + DeadlineUrgencyBonus (<=24h: +800, <=48h: +400).
6. Greedy Chunk Allocation:
   - Partition task into focus chunks <= settings.focusSessionMinutes (e.g. 45m).
   - Fit chunks into available free intervals >= 15m.
   - Insert cognitive breaks (e.g. 10m) between consecutive study blocks.
7. Diagnostic Verification:
   - If task cannot fit: generate UnscheduledTaskReport with reason (e.g. INSUFFICIENT_TIME).
   - Verify pairwise intersection among all blocks (guaranteeing 0 overlaps).
```

---

## 5. Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/weekwise.git
cd weekwise

# Install dependencies
npm install
```

### Running Locally
```bash
# Start Vite development server
npm run dev
```
Open your browser at `http://localhost:5173`.

### Running Automated Tests
```bash
# Run Vitest unit tests
npm test
```

### Production Build
```bash
# Build optimized static distribution
npm run build
```
Compiled static assets are generated in `dist/`.

---

## 6. GitHub Pages Deployment

Deploy directly as a static site without any backend server:

```bash
# Build static bundle
npm run build

# Deploy dist folder to gh-pages branch (e.g. using gh-pages package or GitHub Action)
npx gh-pages -d dist
```

---

## 7. Known Limitations & Future Improvements

### Current Limitations:
- **Cross-Device Sync:** Because data is stored in the browser's IndexedDB, automatic background sync between different devices is not supported. Use the JSON Export / Import feature in Settings to transfer data between devices.
- **Audio Gesture Restrictions:** Web browsers require at least one user gesture before allowing audio playback for timer completion sounds.

### Future Roadmap:
- Web Push Notifications / Service Worker background timer alerts.
- Calendar (.ics) export to sync generated plans to Google Calendar or Apple Calendar.
- Multi-week exam revision timetable synthesizer.

---

## 8. Author & Academic Context

- **Author:** 1st Year BTech Computer Science (Artificial Intelligence & Machine Learning)
- **Course:** Personal Engineering Project & Student Productivity Platform
- **License:** MIT
