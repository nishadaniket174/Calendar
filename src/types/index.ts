// Weekwise Core Domain Types

export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun, 1 = Mon, ..., 6 = Sat

export interface Course {
  id: string;
  code: string;
  name: string;
  color: string;
  instructor?: string;
  createdAt: number;
}

export interface TimetableEntry {
  id: string;
  courseId: string;
  courseName: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // "HH:mm" 24h
  endTime: string;   // "HH:mm" 24h
  location?: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  courseName: string;
  courseColor: string;
  description?: string;
  deadline: string;         // ISO date or "YYYY-MM-DDTHH:mm"
  estimatedMinutes: number; // Planned duration in minutes
  actualMinutes: number;    // Accumulated focus minutes
  priority: Priority;
  status: TaskStatus;
  completedAt?: number;     // Timestamp when marked completed
  createdAt: number;
}

export type BlockType = 'study' | 'class' | 'break' | 'buffer';

export interface ScheduleBlock {
  id: string;
  taskId?: string;
  title: string;
  subtitle?: string;
  type: BlockType;
  date: string;            // "YYYY-MM-DD"
  startTime: string;       // "HH:mm"
  endTime: string;         // "HH:mm"
  durationMinutes: number;
  color: string;
  isCompleted: boolean;
  sessionIndex?: number;   // e.g. Session 1 of 2
  totalSessions?: number;
}

export type UnscheduledReason =
  | 'DEADLINE_PASSED'
  | 'INSUFFICIENT_TIME'
  | 'OUTSIDE_STUDY_WINDOW'
  | 'ALREADY_COMPLETED'
  | 'ZERO_DURATION';

export interface UnscheduledTaskReport {
  task: Task;
  reason: UnscheduledReason;
  message: string;
  neededMinutes: number;
  availableRemainingMinutes: number;
}

export interface ScheduleResult {
  date: string;
  blocks: ScheduleBlock[];
  unscheduledTasks: UnscheduledTaskReport[];
  totalStudyMinutes: number;
  totalClassMinutes: number;
  totalBreakMinutes: number;
  freeMinutesRemaining: number;
}

export interface FocusSessionLog {
  id: string;
  taskId: string;
  taskTitle: string;
  courseName: string;
  startTime: number;       // Epoch ms
  endTime: number;         // Epoch ms
  durationMinutes: number; // Exact minutes recorded
  sessionType: 'focus' | 'short_break' | 'long_break';
  completedNaturally: boolean; // Finished full duration vs stopped early
}

export interface UserSettings {
  studentName: string;
  studyDayStartTime: string;   // "08:00"
  studyDayEndTime: string;     // "22:00"
  activeStudyDays: DayOfWeek[];// e.g. [1, 2, 3, 4, 5, 6]
  focusSessionMinutes: number; // e.g. 45
  shortBreakMinutes: number;   // e.g. 10
  longBreakMinutes: number;    // e.g. 20
  longBreakInterval: number;   // e.g. every 3 sessions
  autoBreakEnabled: boolean;
}

export interface AdaptiveProposal {
  targetTask: Task;
  originalEstimateMinutes: number;
  newActualMinutes: number;
  remainingMinutesRequired: number;
  proposedBlocks: ScheduleBlock[];
  displacedTaskCount: number;
  summary: string;
}

export interface AppBackupData {
  version: number;
  exportedAt: string;
  courses: Course[];
  timetable: TimetableEntry[];
  tasks: Task[];
  scheduleBlocks: ScheduleBlock[];
  focusLogs: FocusSessionLog[];
  settings: UserSettings;
}
