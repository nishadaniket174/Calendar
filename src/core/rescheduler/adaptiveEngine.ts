import { Task, TimetableEntry, UserSettings, AdaptiveProposal } from '../../types';
import { generateDailySchedule } from '../scheduler';

export interface AdaptiveCalculationInput {
  targetTask: Task;
  updatedActualMinutes: number; // The new total actual minutes spent
  revisedEstimatedMinutes?: number; // Optional user re-estimate if task requires even more time
  targetDate: string; // "YYYY-MM-DD"
  currentTimeString: string; // "HH:mm"
  timetable: TimetableEntry[];
  tasks: Task[];
  settings: UserSettings;
}

/**
 * Calculates the impact of an overrun or unfinished task, and generates an updated proposed study plan.
 * Does not overwrite existing database records until the student reviews and confirms.
 */
export function generateAdaptiveProposal(input: AdaptiveCalculationInput): AdaptiveProposal {
  const {
    targetTask,
    updatedActualMinutes,
    revisedEstimatedMinutes,
    targetDate,
    currentTimeString,
    timetable,
    tasks,
    settings,
  } = input;

  const originalEstimate = targetTask.estimatedMinutes;
  const newEstimate = revisedEstimatedMinutes !== undefined ? revisedEstimatedMinutes : originalEstimate;

  const remainingMinutesRequired = Math.max(0, newEstimate - updatedActualMinutes);

  // Clone tasks and apply the modified workload
  const simulatedTasks: Task[] = tasks.map((t) => {
    if (t.id === targetTask.id) {
      return {
        ...t,
        estimatedMinutes: newEstimate,
        actualMinutes: updatedActualMinutes,
        status: remainingMinutesRequired === 0 ? 'completed' : 'in_progress',
      };
    }
    return { ...t };
  });

  // Re-run the scheduler with past-time avoidance for today
  const scheduleResult = generateDailySchedule({
    targetDate,
    timetable,
    tasks: simulatedTasks,
    settings,
    currentTimeString,
  });

  // Check how many other tasks were displaced or unscheduled
  const displacedTaskCount = scheduleResult.unscheduledTasks.filter(
    (u) => u.task.id !== targetTask.id
  ).length;

  let summary = '';
  if (remainingMinutesRequired === 0) {
    summary = `Great job! "${targetTask.title}" is complete. Remaining free time has been reclaimed for other priority tasks.`;
  } else if (newEstimate > originalEstimate) {
    const overrun = newEstimate - originalEstimate;
    summary = `Workload expanded by +${overrun}m (${newEstimate}m total). Remaining ${remainingMinutesRequired}m has been re-allocated into subsequent available slots.`;
  } else {
    summary = `Recorded ${updatedActualMinutes}m spent. Remaining ${remainingMinutesRequired}m has been re-sequenced into available free slots.`;
  }

  return {
    targetTask: {
      ...targetTask,
      estimatedMinutes: newEstimate,
      actualMinutes: updatedActualMinutes,
      status: remainingMinutesRequired === 0 ? 'completed' : 'in_progress',
    },
    originalEstimateMinutes: originalEstimate,
    newActualMinutes: updatedActualMinutes,
    remainingMinutesRequired,
    proposedBlocks: scheduleResult.blocks,
    displacedTaskCount,
    summary,
  };
}
