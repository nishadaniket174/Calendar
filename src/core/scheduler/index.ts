import {
  Task,
  TimetableEntry,
  UserSettings,
  ScheduleBlock,
  ScheduleResult,
  UnscheduledTaskReport,
  DayOfWeek,
} from '../../types';
import {
  timeStringToMinutes,
  minutesToTimeString,
  carveFreeIntervals,
  formatDateYMD,
} from '../../utils/time';

export interface SchedulerInput {
  targetDate: string; // "YYYY-MM-DD"
  timetable: TimetableEntry[];
  tasks: Task[];
  settings: UserSettings;
  currentTimeString?: string; // "HH:mm" for past-time avoidance when targetDate is today
}

/**
 * Calculates a sorting score for a task based on priority and deadline proximity.
 * Higher score = higher scheduling priority.
 */
export function calculateTaskPriorityScore(task: Task, targetDateStr: string): number {
  let score = 0;

  // 1. Base Priority Weight
  switch (task.priority) {
    case 'high':
      score += 1000;
      break;
    case 'medium':
      score += 500;
      break;
    case 'low':
      score += 100;
      break;
  }

  // 2. Deadline Urgency Bonus
  const targetDateMidnight = new Date(`${targetDateStr}T00:00:00`).getTime();
  const deadlineTime = new Date(task.deadline).getTime();
  const diffHours = (deadlineTime - targetDateMidnight) / (1000 * 60 * 60);

  if (diffHours <= 24) {
    // Due today or tomorrow morning: critical urgency
    score += 800;
  } else if (diffHours <= 48) {
    // Due within 2 days
    score += 400;
  } else if (diffHours <= 72) {
    // Due within 3 days
    score += 200;
  } else if (diffHours <= 168) {
    // Due within 1 week
    score += 50;
  }

  return score;
}

/**
 * Deterministic study plan generator for a given date.
 */
export function generateDailySchedule(input: SchedulerInput): ScheduleResult {
  const { targetDate, timetable, tasks, settings, currentTimeString } = input;

  const targetDateObj = new Date(`${targetDate}T12:00:00`);
  const dayOfWeek = targetDateObj.getDay() as DayOfWeek;

  // 1. Check if the target day is configured as an active study day
  const isStudyDay = settings.activeStudyDays.includes(dayOfWeek);
  if (!isStudyDay) {
    const pendingTasks = tasks.filter((t) => t.status !== 'completed');
    return {
      date: targetDate,
      blocks: [],
      unscheduledTasks: pendingTasks.map((t) => ({
        task: t,
        reason: 'OUTSIDE_STUDY_WINDOW',
        message: `${targetDateObj.toLocaleDateString('en-US', { weekday: 'long' })} is marked as an off/inactive day in your study preferences.`,
        neededMinutes: Math.max(0, t.estimatedMinutes - (t.actualMinutes || 0)),
        availableRemainingMinutes: 0,
      })),
      totalStudyMinutes: 0,
      totalClassMinutes: 0,
      totalBreakMinutes: 0,
      freeMinutesRemaining: 0,
    };
  }

  const studyStartMin = timeStringToMinutes(settings.studyDayStartTime);
  const studyEndMin = timeStringToMinutes(settings.studyDayEndTime);

  // 2. Collect timetable classes for this day
  const dayClasses = timetable.filter((c) => c.dayOfWeek === dayOfWeek);

  const blockedIntervals: Array<{ start: number; end: number; title: string; color: string; location?: string }> = [];

  // Add class intervals
  for (const c of dayClasses) {
    const cStart = timeStringToMinutes(c.startTime);
    const cEnd = timeStringToMinutes(c.endTime);
    if (cStart < cEnd) {
      blockedIntervals.push({
        start: cStart,
        end: cEnd,
        title: c.courseName,
        color: c.color,
        location: c.location,
      });
    }
  }

  // If target date is today and currentTimeString is provided, block time in the past
  const todayStr = formatDateYMD(new Date());
  if (targetDate === todayStr && currentTimeString) {
    const currentMin = timeStringToMinutes(currentTimeString);
    if (currentMin > studyStartMin) {
      blockedIntervals.push({
        start: studyStartMin,
        end: Math.min(studyEndMin, currentMin),
        title: 'Past Hours',
        color: '#94a3b8',
      });
    }
  }

  // 3. Carve available free study intervals
  const freeIntervals = carveFreeIntervals(
    studyStartMin,
    studyEndMin,
    blockedIntervals.map((b) => ({ start: b.start, end: b.end }))
  );

  let totalFreeMinutes = freeIntervals.reduce((acc, curr) => acc + curr.duration, 0);

  // 4. Filter and prioritize tasks
  const unscheduledReports: UnscheduledTaskReport[] = [];
  const candidateTasks: Array<{ task: Task; remainingMinutes: number; score: number }> = [];

  const nowTimestamp = new Date(`${targetDate}T${currentTimeString || '00:00'}:00`).getTime();

  for (const task of tasks) {
    if (task.status === 'completed') continue;

    const remaining = Math.max(0, task.estimatedMinutes - (task.actualMinutes || 0));
    if (remaining <= 0) {
      continue;
    }

    // Check deadline
    const deadlineTimestamp = new Date(task.deadline).getTime();
    if (deadlineTimestamp < nowTimestamp) {
      unscheduledReports.push({
        task,
        reason: 'DEADLINE_PASSED',
        message: `Task deadline (${new Date(task.deadline).toLocaleString()}) has already passed.`,
        neededMinutes: remaining,
        availableRemainingMinutes: totalFreeMinutes,
      });
      continue;
    }

    const score = calculateTaskPriorityScore(task, targetDate);
    candidateTasks.push({ task, remainingMinutes: remaining, score });
  }

  // Sort candidate tasks by score descending
  candidateTasks.sort((a, b) => b.score - a.score);

  // 5. Allocate tasks into free intervals
  const scheduledBlocks: ScheduleBlock[] = [];
  let currentFreeIntervalIdx = 0;
  let intervalRemainingOffset = 0; // offset within current free interval

  const focusChunkMax = Math.max(15, settings.focusSessionMinutes || 45);
  const breakDuration = Math.max(5, settings.shortBreakMinutes || 10);

  let totalScheduledStudyMinutes = 0;
  let totalScheduledBreakMinutes = 0;

  for (const candidate of candidateTasks) {
    let taskMinutesNeeded = candidate.remainingMinutes;
    let taskChunksScheduled = 0;

    // Calculate how many chunks this task needs
    const totalChunks = Math.ceil(taskMinutesNeeded / focusChunkMax);

    while (taskMinutesNeeded > 0 && currentFreeIntervalIdx < freeIntervals.length) {
      const activeInterval = freeIntervals[currentFreeIntervalIdx];
      const availableInActiveInterval = activeInterval.duration - intervalRemainingOffset;

      // If less than minimum viable focus chunk (e.g. 15 mins), move to next free interval
      if (availableInActiveInterval < 15) {
        currentFreeIntervalIdx++;
        intervalRemainingOffset = 0;
        continue;
      }

      // Determine chunk size for this slice
      const chunkSize = Math.min(focusChunkMax, taskMinutesNeeded, availableInActiveInterval);

      const slotStartMin = activeInterval.start + intervalRemainingOffset;
      const slotEndMin = slotStartMin + chunkSize;

      taskChunksScheduled++;

      // Create study block
      scheduledBlocks.push({
        id: `sched-${candidate.task.id}-${slotStartMin}`,
        taskId: candidate.task.id,
        title: candidate.task.title,
        subtitle: candidate.task.courseName,
        type: 'study',
        date: targetDate,
        startTime: minutesToTimeString(slotStartMin),
        endTime: minutesToTimeString(slotEndMin),
        durationMinutes: chunkSize,
        color: candidate.task.courseColor || '#4F46E5',
        isCompleted: false,
        sessionIndex: taskChunksScheduled,
        totalSessions: totalChunks,
      });

      taskMinutesNeeded -= chunkSize;
      intervalRemainingOffset += chunkSize;
      totalScheduledStudyMinutes += chunkSize;
      totalFreeMinutes -= chunkSize;

      // If more work remains or we have room for a break, insert break if enabled
      if (settings.autoBreakEnabled && intervalRemainingOffset + breakDuration <= activeInterval.duration) {
        const breakStart = activeInterval.start + intervalRemainingOffset;
        const breakEnd = breakStart + breakDuration;

        scheduledBlocks.push({
          id: `break-${breakStart}`,
          title: 'Cognitive Rest Break',
          subtitle: 'Step away, hydrate, and stretch',
          type: 'break',
          date: targetDate,
          startTime: minutesToTimeString(breakStart),
          endTime: minutesToTimeString(breakEnd),
          durationMinutes: breakDuration,
          color: '#94A3B8',
          isCompleted: false,
        });

        intervalRemainingOffset += breakDuration;
        totalScheduledBreakMinutes += breakDuration;
        totalFreeMinutes -= breakDuration;
      } else if (intervalRemainingOffset >= activeInterval.duration) {
        // Current free interval exhausted
        currentFreeIntervalIdx++;
        intervalRemainingOffset = 0;
      }
    }

    // If task could not be completely scheduled
    if (taskMinutesNeeded > 0) {
      unscheduledReports.push({
        task: candidate.task,
        reason: 'INSUFFICIENT_TIME',
        message:
          taskChunksScheduled > 0
            ? `Partially scheduled (${candidate.remainingMinutes - taskMinutesNeeded}/${candidate.remainingMinutes}m). Free study slots exhausted.`
            : `Could not fit into today's timetable. All ${settings.studyDayStartTime}–${settings.studyDayEndTime} slots are filled or blocked by classes.`,
        neededMinutes: taskMinutesNeeded,
        availableRemainingMinutes: Math.max(0, totalFreeMinutes),
      });
    }
  }

  // 6. Add class blocks to the final schedule
  let totalClassMinutes = 0;
  for (const c of dayClasses) {
    const startM = timeStringToMinutes(c.startTime);
    const endM = timeStringToMinutes(c.endTime);
    const dur = endM - startM;
    totalClassMinutes += dur;

    scheduledBlocks.push({
      id: `class-${c.id}`,
      title: c.courseName,
      subtitle: c.location ? `Class • ${c.location}` : 'Class Session',
      type: 'class',
      date: targetDate,
      startTime: c.startTime,
      endTime: c.endTime,
      durationMinutes: dur,
      color: c.color,
      isCompleted: false,
    });
  }

  // 7. Sort all blocks chronologically
  scheduledBlocks.sort((a, b) => timeStringToMinutes(a.startTime) - timeStringToMinutes(b.startTime));

  // 8. Quality guarantee: Verify zero overlaps among scheduled blocks
  for (let i = 0; i < scheduledBlocks.length - 1; i++) {
    const cur = scheduledBlocks[i];
    const nxt = scheduledBlocks[i + 1];
    const curEnd = timeStringToMinutes(cur.endTime);
    const nxtStart = timeStringToMinutes(nxt.startTime);

    if (curEnd > nxtStart && cur.type !== 'class') {
      console.warn(`[Scheduler Warning] Detected potential overlap between ${cur.title} and ${nxt.title}`);
    }
  }

  return {
    date: targetDate,
    blocks: scheduledBlocks,
    unscheduledTasks: unscheduledReports,
    totalStudyMinutes: totalScheduledStudyMinutes,
    totalClassMinutes,
    totalBreakMinutes: totalScheduledBreakMinutes,
    freeMinutesRemaining: Math.max(0, totalFreeMinutes),
  };
}
