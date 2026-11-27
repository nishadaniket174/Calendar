# AGENTS.md — Agent Continuity & Contributor Guidelines

Welcome to **Weekwise**. This document governs all autonomous and human contributors (including AI coding agents like Antigravity, Claude, Cursor, and Codex) working on this codebase.

Weekwise is developed by a first-year BTech Computer Science student specializing in AI & ML. The codebase must reflect genuine software engineering: clean separation of concerns, deterministic algorithms, readable TypeScript, robust local persistence, clear documentation, and zero fabricated or simulated "AI" wrappers.

---

## 1. Mandatory Sequence Before Modifying Code

Every AI agent must follow this exact sequence prior to reading or editing code:

1. **Read `AGENTS.md`** (this file) to understand the operating boundaries and safety rules.
2. **Read `docs/planning/PROJECT_BRIEF.md`** to absorb product intent, real-world context, and student persona constraints.
3. **Read `docs/planning/ROADMAP.md`** to identify what is completed, what is in progress, and what remains pending.
4. **Read `docs/agent/HANDOFF.md`** to understand the exact state left by the previous session.
5. **Review `docs/architecture/ARCHITECTURE.md` and `docs/planning/DECISIONS.md`** before introducing new abstractions, storage patterns, or dependencies.
6. **Never rewrite working features unnecessarily.** Incremental refactoring is permitted only when aligned with a documented requirement.
7. **Never claim an untested feature works.** Verify with Vitest tests and production builds (`npm run build`).
8. **Update documentation after meaningful changes.** Keep documentation synchronized with code.
9. **Append a concise session entry to `docs/agent/SESSION_LOG.md`.**
10. **Update `docs/agent/HANDOFF.md`** with completed tasks, remaining items, known edge cases, and the precise next action.

---

## 2. Hard Constraints

- **Zero-Budget & Zero External Cloud Dependency:** No external backend, no OpenAI/Claude/Gemini API calls at runtime, no Firebase/Supabase, no paid services.
- **Local-First Storage:** All state resides in the browser via IndexedDB (`idb` wrapper or native indexedDB API).
- **Static Deployability:** Must compile to static HTML/CSS/JS deployable via GitHub Pages.
- **Deterministic Scheduling Engine:** Scheduling is performed by a rule-based constraint-satisfaction algorithm written in pure TypeScript. Never falsely describe it as "AI/ML".
- **Real Timers & Rescheduling:** Focus timers must persist timestamp checkpoints in local storage so browser refreshes do not corrupt or reset active sessions. Rescheduling must recalculate remaining time without destroying user preferences.

---

## 3. Engineering Quality Standards

- **TypeScript:** Strict type checking (`strict: true`), descriptive interfaces, no `any` without explicit justification.
- **Testing:** Pure logic (scheduler, slot-carver, interval intersection, time calculators) must have comprehensive Vitest coverage.
- **UI & UX:** Modern, high-craft aesthetic inspired by clean academic planning tools (pastel course badges, time-grid calendar, clear status indicators, responsive mobile/desktop drawer).
- **Git Hygiene:** No generated build artifacts or credentials in Git. Keep commits descriptive and atomic.
