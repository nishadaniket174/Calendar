import { describe, it, expect } from 'vitest';
import { generateDailySchedule, calculateTaskPriorityScore } from './index';
import { Task, TimetableEntry, UserSettings } from '../../types';
import { carveFreeIntervals, intervalsOverlap, timeStringToMinutes, formatDateYMD } from '../../utils/time';

const MOCK_SETTINGS: UserSettings = {
  studentName: 'Test Student',
  studyDayStartTime: '08:00',
  studyDayEndTime: '20:00', // 12 hours = 720 minutes
  activeStudyDays: [1, 2, 3, 4, 5, 6], // Mon-Sat
  focusSessionMinutes: 45,
  shortBreakMinutes: 15,
  longBreakMinutes: 30,
  longBreakInterval: 3,
  autoBreakEnabled: true,
};

describe('Time Interval Carving Utility', () => {
  it('correctly carves free intervals when classes exist', () => {
    // Window: 08:00 (480) to 12:00 (720)
    // Class at 09:00 (540) to 10:30 (630)
    const free = carveFreeIntervals(480, 720, [{ start: 540, end: 630 }]);
    expect(free).toHaveLength(2);
    expect(free[0]).toEqual({ start: 480, end: 540, duration: 60 });
    expect(free[1]).toEqual({ start: 630, end: 720, duration: 90 });
  });

  it('merges overlapping classes before carving', () => {
    // Window: 480 to 720
    // Class 1: 500 to 600, Class 2: 550 to 650
    const free = carveFreeIntervals(480, 720, [
      { start: 500, end: 600 },
      { start: 550, end: 650 },
    ]);
    expect(free).toHaveLength(2);
    expect(free[0]).toEqual({ start: 480, end: 500, duration: 20 });
    expect(free[1]).toEqual({ start: 650, end: 720, duration: 70 });
  });
});

describe('Intelligent Daily Scheduler', () => {
  const targetDate = '2026-11-30'; // Monday

  const mockClasses: TimetableEntry[] = [
    {
      id: 'tt-1',
      courseId: 'c1',
      courseName: 'Data Structures',
      dayOfWeek: 1, // Monday
      startTime: '10:00',
      endTime: '11:30',
      location: 'LH-1',
      color: '#4F46E5',
    },
    {
      id: 'tt-2',
      courseId: 'c2',
      courseName: 'Machine Learning Lab',
      dayOfWeek: 1,
      startTime: '14:00',
      endTime: '16:00',
      location: 'Lab 3',
      color: '#10B981',
    },
  ];

  it('excludes college class periods and prevents study overlap with classes', () => {
    const tasks: Task[] = [
      {
        id: 'task-1',
        title: 'Algorithms Homework',
        courseName: 'Data Structures',
        courseColor: '#4F46E5',
        deadline: '2026-11-30T23:59:00',
        estimatedMinutes: 90,
        actualMinutes: 0,
        priority: 'high',
        status: 'pending',
        createdAt: Date.now(),
      },
    ];

    const result = generateDailySchedule({
      targetDate,
      timetable: mockClasses,
      tasks,
      settings: MOCK_SETTINGS,
    });

    const studyBlocks = result.blocks.filter((b) => b.type === 'study');
    const classBlocks = result.blocks.filter((b) => b.type === 'class');

    expect(studyBlocks.length).toBeGreaterThan(0);
    expect(classBlocks.length).toBe(2);

    for (const sb of studyBlocks) {
      const sStart = timeStringToMinutes(sb.startTime);
      const sEnd = timeStringToMinutes(sb.endTime);

      for (const cb of classBlocks) {
        const cStart = timeStringToMinutes(cb.startTime);
        const cEnd = timeStringToMinutes(cb.endTime);
        const overlaps = intervalsOverlap(sStart, sEnd, cStart, cEnd);
        expect(overlaps).toBe(false);
      }
    }
  });

  it('divides a long task into manageable focus sessions with breaks', () => {
    const longTask: Task = {
      id: 'long-task',
      title: 'Term Paper Writing',
      courseName: 'Computer Architecture',
      courseColor: '#EC4899',
      deadline: '2026-11-30T23:59:00',
      estimatedMinutes: 90,
      actualMinutes: 0,
      priority: 'high',
      status: 'pending',
      createdAt: Date.now(),
    };

    const result = generateDailySchedule({
      targetDate,
      timetable: [],
      tasks: [longTask],
      settings: MOCK_SETTINGS,
    });

    const paperBlocks = result.blocks.filter((b) => b.taskId === 'long-task');
    expect(paperBlocks).toHaveLength(2);
    expect(paperBlocks[0].durationMinutes).toBe(45);
    expect(paperBlocks[1].durationMinutes).toBe(45);

    const breakBlocks = result.blocks.filter((b) => b.type === 'break');
    expect(breakBlocks.length).toBeGreaterThanOrEqual(1);
    expect(breakBlocks[0].startTime).toBe(paperBlocks[0].endTime);
  });

  it('prioritizes high priority and urgent deadline tasks over low priority ones', () => {
    const urgentTask: Task = {
      id: 'task-urgent',
      title: 'Urgent Math Quiz Prep',
      courseName: 'Math',
      courseColor: '#F59E0B',
      deadline: '2026-11-30T18:00:00',
      estimatedMinutes: 45,
      actualMinutes: 0,
      priority: 'high',
      status: 'pending',
      createdAt: Date.now(),
    };

    const lowPriorityTask: Task = {
      id: 'task-low',
      title: 'Optional Reading',
      courseName: 'History',
      courseColor: '#94A3B8',
      deadline: '2026-12-15T18:00:00',
      estimatedMinutes: 45,
      actualMinutes: 0,
      priority: 'low',
      status: 'pending',
      createdAt: Date.now(),
    };

    const scoreUrgent = calculateTaskPriorityScore(urgentTask, targetDate);
    const scoreLow = calculateTaskPriorityScore(lowPriorityTask, targetDate);
    expect(scoreUrgent).toBeGreaterThan(scoreLow);

    const result = generateDailySchedule({
      targetDate,
      timetable: [],
      tasks: [lowPriorityTask, urgentTask],
      settings: MOCK_SETTINGS,
    });

    const studyBlocks = result.blocks.filter((b) => b.type === 'study');
    expect(studyBlocks[0].taskId).toBe('task-urgent');
  });

  it('correctly handles insufficient available time and reports unscheduled tasks with diagnostic reasons', () => {
    const narrowSettings: UserSettings = {
      ...MOCK_SETTINGS,
      studyDayStartTime: '08:00',
      studyDayEndTime: '09:00',
      autoBreakEnabled: false,
    };

    const hugeTask: Task = {
      id: 'huge-task',
      title: 'Semester Final Project',
      courseName: 'AI',
      courseColor: '#10B981',
      deadline: '2026-11-30T23:59:00',
      estimatedMinutes: 180,
      actualMinutes: 0,
      priority: 'high',
      status: 'pending',
      createdAt: Date.now(),
    };

    const result = generateDailySchedule({
      targetDate,
      timetable: [],
      tasks: [hugeTask],
      settings: narrowSettings,
    });

    expect(result.unscheduledTasks).toHaveLength(1);
    expect(result.unscheduledTasks[0].reason).toBe('INSUFFICIENT_TIME');
    expect(result.unscheduledTasks[0].neededMinutes).toBe(120);
  });

  it('avoids scheduling in the past when generating schedule for today', () => {
    const today = formatDateYMD(new Date());

    const task: Task = {
      id: 'task-today',
      title: 'Current Day Task',
      courseName: 'CS',
      courseColor: '#4F46E5',
      deadline: `${today}T23:59:00`,
      estimatedMinutes: 45,
      actualMinutes: 0,
      priority: 'medium',
      status: 'pending',
      createdAt: Date.now(),
    };

    const result = generateDailySchedule({
      targetDate: today,
      timetable: [],
      tasks: [task],
      settings: MOCK_SETTINGS,
      currentTimeString: '14:00',
    });

    const studyBlocks = result.blocks.filter((b) => b.type === 'study');
    expect(studyBlocks.length).toBeGreaterThan(0);
    for (const sb of studyBlocks) {
      expect(timeStringToMinutes(sb.startTime)).toBeGreaterThanOrEqual(timeStringToMinutes('14:00'));
    }
  });

  it('guarantees strictly zero overlaps across all generated blocks', () => {
    const tasks: Task[] = [
      {
        id: 't1',
        title: 'Task 1',
        courseName: 'CS',
        courseColor: '#4F46E5',
        deadline: '2026-11-30T23:59:00',
        estimatedMinutes: 60,
        actualMinutes: 0,
        priority: 'high',
        status: 'pending',
        createdAt: Date.now(),
      },
      {
        id: 't2',
        title: 'Task 2',
        courseName: 'Math',
        courseColor: '#F59E0B',
        deadline: '2026-11-30T23:59:00',
        estimatedMinutes: 60,
        actualMinutes: 0,
        priority: 'medium',
        status: 'pending',
        createdAt: Date.now(),
      },
    ];

    const result = generateDailySchedule({
      targetDate,
      timetable: mockClasses,
      tasks,
      settings: MOCK_SETTINGS,
    });

    for (let i = 0; i < result.blocks.length; i++) {
      for (let j = i + 1; j < result.blocks.length; j++) {
        const a = result.blocks[i];
        const b = result.blocks[j];
        const aStart = timeStringToMinutes(a.startTime);
        const aEnd = timeStringToMinutes(a.endTime);
        const bStart = timeStringToMinutes(b.startTime);
        const bEnd = timeStringToMinutes(b.endTime);

        expect(intervalsOverlap(aStart, aEnd, bStart, bEnd)).toBe(false);
      }
    }
  });

  it('handles inactive study days gracefully by reporting OUTSIDE_STUDY_WINDOW', () => {
    // 2026-11-29 is a Sunday (day 0)
    const sundayDate = '2026-11-29';
    const task: Task = {
      id: 'task-sun',
      title: 'Sunday Homework',
      courseName: 'CS',
      courseColor: '#4F46E5',
      deadline: '2026-11-30T10:00:00',
      estimatedMinutes: 45,
      actualMinutes: 0,
      priority: 'high',
      status: 'pending',
      createdAt: Date.now(),
    };

    const result = generateDailySchedule({
      targetDate: sundayDate,
      timetable: [],
      tasks: [task],
      settings: MOCK_SETTINGS,
    });

    expect(result.blocks).toHaveLength(0);
    expect(result.unscheduledTasks).toHaveLength(1);
    expect(result.unscheduledTasks[0].reason).toBe('OUTSIDE_STUDY_WINDOW');
  });
});
