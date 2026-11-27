import { describe, it, expect } from 'vitest';
import { generateAdaptiveProposal } from './adaptiveEngine';
import { Task, UserSettings } from '../../types';

const MOCK_SETTINGS: UserSettings = {
  studentName: 'Test Student',
  studyDayStartTime: '08:00',
  studyDayEndTime: '22:00',
  activeStudyDays: [1, 2, 3, 4, 5, 6],
  focusSessionMinutes: 45,
  shortBreakMinutes: 10,
  longBreakMinutes: 20,
  longBreakInterval: 3,
  autoBreakEnabled: true,
};

describe('Adaptive Rescheduling Engine', () => {
  const targetDate = '2026-11-30'; // Monday

  const taskPython: Task = {
    id: 'task-python',
    title: 'Python ML Lab',
    courseName: 'Python for ML',
    courseColor: '#06B6D4',
    deadline: '2026-11-30T23:59:00',
    estimatedMinutes: 45, // originally planned 45m
    actualMinutes: 45,    // finished 45m, but student needs 45m more (total 90m)
    priority: 'high',
    status: 'in_progress',
    createdAt: Date.now(),
  };

  const taskMath: Task = {
    id: 'task-math',
    title: 'Discrete Math Problem Set',
    courseName: 'Math',
    courseColor: '#F59E0B',
    deadline: '2026-12-01T12:00:00',
    estimatedMinutes: 45,
    actualMinutes: 0,
    priority: 'medium',
    status: 'pending',
    createdAt: Date.now(),
  };

  it('recalculates remaining duration when a task overruns and updates the proposed schedule', () => {
    // Suppose student originally thought 45m, but actually needs 90m
    const proposal = generateAdaptiveProposal({
      targetTask: taskPython,
      updatedActualMinutes: 45,
      revisedEstimatedMinutes: 90, // expanded from 45 to 90
      targetDate,
      currentTimeString: '10:00',
      timetable: [],
      tasks: [taskPython, taskMath],
      settings: MOCK_SETTINGS,
    });

    expect(proposal.remainingMinutesRequired).toBe(45); // 90 - 45 = 45 min left
    expect(proposal.summary).toContain('Workload expanded by +45m');

    // Proposed blocks should contain a study block for the remaining python work
    const pythonBlocks = proposal.proposedBlocks.filter((b) => b.taskId === 'task-python');
    expect(pythonBlocks.length).toBeGreaterThanOrEqual(1);
    expect(pythonBlocks[0].durationMinutes).toBe(45);
  });

  it('correctly marks task completed when actual time satisfies required work', () => {
    const proposal = generateAdaptiveProposal({
      targetTask: taskPython,
      updatedActualMinutes: 90,
      revisedEstimatedMinutes: 90,
      targetDate,
      currentTimeString: '12:00',
      timetable: [],
      tasks: [taskPython, taskMath],
      settings: MOCK_SETTINGS,
    });

    expect(proposal.remainingMinutesRequired).toBe(0);
    expect(proposal.targetTask.status).toBe('completed');
    expect(proposal.summary).toContain('is complete');

    // Completed task should no longer occupy future study blocks
    const pythonBlocks = proposal.proposedBlocks.filter((b) => b.taskId === 'task-python');
    expect(pythonBlocks).toHaveLength(0);
  });
});
