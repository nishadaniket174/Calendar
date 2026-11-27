import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  Course,
  TimetableEntry,
  Task,
  ScheduleBlock,
  FocusSessionLog,
  UserSettings,
  AppBackupData,
} from '../types';
import { DEFAULT_SETTINGS, SAMPLE_COURSES, SAMPLE_TIMETABLE, SAMPLE_TASKS } from './initialData';

interface WeekwiseDB extends DBSchema {
  courses: {
    key: string;
    value: Course;
    indexes: { 'by-name': string };
  };
  timetable: {
    key: string;
    value: TimetableEntry;
    indexes: { 'by-day': number };
  };
  tasks: {
    key: string;
    value: Task;
    indexes: {
      'by-status': string;
      'by-deadline': string;
      'by-priority': string;
    };
  };
  schedules: {
    key: string;
    value: ScheduleBlock;
    indexes: { 'by-date': string };
  };
  focus_logs: {
    key: string;
    value: FocusSessionLog;
    indexes: {
      'by-task': string;
      'by-time': number;
    };
  };
  settings: {
    key: string;
    value: { key: string; data: UserSettings };
  };
}

const DB_NAME = 'weekwise_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<WeekwiseDB>> | null = null;

export async function getDB(): Promise<IDBPDatabase<WeekwiseDB>> {
  if (!dbPromise) {
    dbPromise = openDB<WeekwiseDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Courses store
        if (!db.objectStoreNames.contains('courses')) {
          const courseStore = db.createObjectStore('courses', { keyPath: 'id' });
          courseStore.createIndex('by-name', 'name');
        }

        // Timetable store
        if (!db.objectStoreNames.contains('timetable')) {
          const timetableStore = db.createObjectStore('timetable', { keyPath: 'id' });
          timetableStore.createIndex('by-day', 'dayOfWeek');
        }

        // Tasks store
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('by-status', 'status');
          taskStore.createIndex('by-deadline', 'deadline');
          taskStore.createIndex('by-priority', 'priority');
        }

        // Schedules store
        if (!db.objectStoreNames.contains('schedules')) {
          const scheduleStore = db.createObjectStore('schedules', { keyPath: 'id' });
          scheduleStore.createIndex('by-date', 'date');
        }

        // Focus logs store
        if (!db.objectStoreNames.contains('focus_logs')) {
          const logStore = db.createObjectStore('focus_logs', { keyPath: 'id' });
          logStore.createIndex('by-task', 'taskId');
          logStore.createIndex('by-time', 'startTime');
        }

        // Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

// Check if first-time load, seed sample data if empty
export async function initializeDatabase(): Promise<boolean> {
  const db = await getDB();
  const taskCount = await db.count('tasks');
  const courseCount = await db.count('courses');

  if (taskCount === 0 && courseCount === 0) {
    await seedSampleData();
    return true; // Seeded fresh
  }
  return false;
}

export async function seedSampleData(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['courses', 'timetable', 'tasks', 'settings'], 'readwrite');

  for (const course of SAMPLE_COURSES) {
    await tx.objectStore('courses').put(course);
  }
  for (const entry of SAMPLE_TIMETABLE) {
    await tx.objectStore('timetable').put(entry);
  }
  for (const task of SAMPLE_TASKS) {
    await tx.objectStore('tasks').put(task);
  }
  await tx.objectStore('settings').put({ key: 'user_preferences', data: DEFAULT_SETTINGS });

  await tx.done;
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['courses', 'timetable', 'tasks', 'schedules', 'focus_logs', 'settings'], 'readwrite');
  await tx.objectStore('courses').clear();
  await tx.objectStore('timetable').clear();
  await tx.objectStore('tasks').clear();
  await tx.objectStore('schedules').clear();
  await tx.objectStore('focus_logs').clear();
  await tx.objectStore('settings').clear();
  await tx.done;
}

// Repositories
export const CourseRepo = {
  async getAll(): Promise<Course[]> {
    const db = await getDB();
    return db.getAll('courses');
  },
  async save(course: Course): Promise<void> {
    const db = await getDB();
    await db.put('courses', course);
  },
  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('courses', id);
  },
};

export const TimetableRepo = {
  async getAll(): Promise<TimetableEntry[]> {
    const db = await getDB();
    return db.getAll('timetable');
  },
  async getByDay(day: number): Promise<TimetableEntry[]> {
    const db = await getDB();
    return db.getAllFromIndex('timetable', 'by-day', day);
  },
  async save(entry: TimetableEntry): Promise<void> {
    const db = await getDB();
    await db.put('timetable', entry);
  },
  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('timetable', id);
  },
};

export const TaskRepo = {
  async getAll(): Promise<Task[]> {
    const db = await getDB();
    return db.getAll('tasks');
  },
  async getById(id: string): Promise<Task | undefined> {
    const db = await getDB();
    return db.get('tasks', id);
  },
  async save(task: Task): Promise<void> {
    const db = await getDB();
    await db.put('tasks', task);
  },
  async updateActualMinutes(id: string, additionalMinutes: number): Promise<void> {
    const db = await getDB();
    const task = await db.get('tasks', id);
    if (task) {
      task.actualMinutes = (task.actualMinutes || 0) + additionalMinutes;
      await db.put('tasks', task);
    }
  },
  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('tasks', id);
  },
};

export const ScheduleRepo = {
  async getByDate(date: string): Promise<ScheduleBlock[]> {
    const db = await getDB();
    return db.getAllFromIndex('schedules', 'by-date', date);
  },
  async saveBlocksForDate(date: string, blocks: ScheduleBlock[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction('schedules', 'readwrite');
    const existing = await tx.store.index('by-date').getAll(date);
    for (const item of existing) {
      await tx.store.delete(item.id);
    }
    for (const block of blocks) {
      await tx.store.put(block);
    }
    await tx.done;
  },
  async updateBlock(block: ScheduleBlock): Promise<void> {
    const db = await getDB();
    await db.put('schedules', block);
  },
  async delete(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('schedules', id);
  },
};

export const FocusLogRepo = {
  async getAll(): Promise<FocusSessionLog[]> {
    const db = await getDB();
    return db.getAll('focus_logs');
  },
  async log(log: FocusSessionLog): Promise<void> {
    const db = await getDB();
    await db.put('focus_logs', log);
  },
};

export const SettingsRepo = {
  async get(): Promise<UserSettings> {
    const db = await getDB();
    const item = await db.get('settings', 'user_preferences');
    return item ? item.data : DEFAULT_SETTINGS;
  },
  async save(settings: UserSettings): Promise<void> {
    const db = await getDB();
    await db.put('settings', { key: 'user_preferences', data: settings });
  },
};

// Backup Export & Import with Schema Validation
export async function exportAppData(): Promise<string> {
  const [courses, timetable, tasks, schedules, focusLogs, settings] = await Promise.all([
    CourseRepo.getAll(),
    TimetableRepo.getAll(),
    TaskRepo.getAll(),
    getDB().then((db) => db.getAll('schedules')),
    FocusLogRepo.getAll(),
    SettingsRepo.get(),
  ]);

  const backup: AppBackupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    courses,
    timetable,
    tasks,
    scheduleBlocks: schedules,
    focusLogs,
    settings,
  };

  return JSON.stringify(backup, null, 2);
}

export async function importAppData(jsonString: string): Promise<{ success: boolean; message: string }> {
  try {
    const parsed = JSON.parse(jsonString);

    if (!parsed || typeof parsed !== 'object') {
      return { success: false, message: 'Invalid JSON format.' };
    }

    if (!Array.isArray(parsed.courses) || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.timetable)) {
      return { success: false, message: 'Missing required tables (courses, tasks, or timetable).' };
    }

    const db = await getDB();
    const tx = db.transaction(['courses', 'timetable', 'tasks', 'schedules', 'focus_logs', 'settings'], 'readwrite');

    await tx.objectStore('courses').clear();
    for (const c of parsed.courses) {
      if (c.id && c.name) await tx.objectStore('courses').put(c);
    }

    await tx.objectStore('timetable').clear();
    for (const t of parsed.timetable) {
      if (t.id && t.courseName && t.startTime && t.endTime) await tx.objectStore('timetable').put(t);
    }

    await tx.objectStore('tasks').clear();
    for (const task of parsed.tasks) {
      if (task.id && task.title && task.deadline) await tx.objectStore('tasks').put(task);
    }

    await tx.objectStore('schedules').clear();
    if (Array.isArray(parsed.scheduleBlocks)) {
      for (const s of parsed.scheduleBlocks) {
        if (s.id && s.date) await tx.objectStore('schedules').put(s);
      }
    }

    await tx.objectStore('focus_logs').clear();
    if (Array.isArray(parsed.focusLogs)) {
      for (const f of parsed.focusLogs) {
        if (f.id && f.taskId) await tx.objectStore('focus_logs').put(f);
      }
    }

    if (parsed.settings && parsed.settings.studyDayStartTime) {
      await tx.objectStore('settings').put({ key: 'user_preferences', data: parsed.settings });
    }

    await tx.done;
    return { success: true, message: 'Data imported and restored successfully.' };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown parsing error';
    return { success: false, message: `Import failed: ${msg}` };
  }
}
