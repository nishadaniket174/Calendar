import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  Course,
  TimetableEntry,
  Task,
  ScheduleBlock,
  FocusSessionLog,
  UserSettings,
} from '../types';
import {
  initializeDatabase,
  CourseRepo,
  TimetableRepo,
  TaskRepo,
  ScheduleRepo,
  FocusLogRepo,
  SettingsRepo,
  seedSampleData,
  clearAllData,
  exportAppData,
  importAppData,
} from '../storage/db';
import { formatDateYMD } from '../utils/time';

export type ActiveTab = 'dashboard' | 'timetable' | 'tasks' | 'scheduler' | 'focus' | 'analytics' | 'settings';

interface AppContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isLoading: boolean;
  isSampleDataLoaded: boolean;

  // Data
  courses: Course[];
  timetable: TimetableEntry[];
  tasks: Task[];
  todaySchedule: ScheduleBlock[];
  focusLogs: FocusSessionLog[];
  settings: UserSettings;

  // Actions
  refreshData: () => Promise<void>;
  saveTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  saveTimetableEntry: (entry: TimetableEntry) => Promise<void>;
  deleteTimetableEntry: (id: string) => Promise<void>;
  saveSettings: (settings: UserSettings) => Promise<void>;
  saveTodaySchedule: (blocks: ScheduleBlock[]) => Promise<void>;

  // Modals & Navigation Helpers
  rescheduleTargetTask: Task | null;
  openRescheduleModal: (task: Task) => void;
  closeRescheduleModal: () => void;

  quickTimerTask: Task | null;
  startFocusOnTask: (task: Task) => void;

  // Data Management
  handleSeedDemoData: () => Promise<void>;
  handleClearAllData: () => Promise<void>;
  handleExportBackup: () => Promise<void>;
  handleImportBackup: (jsonStr: string) => Promise<{ success: boolean; message: string }>;

  // Toast / feedback message
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSampleDataLoaded, setIsSampleDataLoaded] = useState<boolean>(false);

  const [courses, setCourses] = useState<Course[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [todaySchedule, setTodaySchedule] = useState<ScheduleBlock[]>([]);
  const [focusLogs, setFocusLogs] = useState<FocusSessionLog[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    studentName: 'Student',
    studyDayStartTime: '08:00',
    studyDayEndTime: '22:00',
    activeStudyDays: [1, 2, 3, 4, 5, 6],
    focusSessionMinutes: 45,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
    longBreakInterval: 3,
    autoBreakEnabled: true,
  });

  const [rescheduleTargetTask, setRescheduleTargetTask] = useState<Task | null>(null);
  const [quickTimerTask, setQuickTimerTask] = useState<Task | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const today = formatDateYMD(new Date());
      const [allCourses, allTimetable, allTasks, sched, logs, userSettings] = await Promise.all([
        CourseRepo.getAll(),
        TimetableRepo.getAll(),
        TaskRepo.getAll(),
        ScheduleRepo.getByDate(today),
        FocusLogRepo.getAll(),
        SettingsRepo.get(),
      ]);

      setCourses(allCourses);
      setTimetable(allTimetable);
      setTasks(allTasks);
      setTodaySchedule(sched);
      setFocusLogs(logs);
      setSettings(userSettings);
    } catch (err) {
      console.error('Failed to load data from IndexedDB', err);
    }
  }, []);

  useEffect(() => {
    async function init() {
      setIsLoading(true);
      const isFreshSeed = await initializeDatabase();
      setIsSampleDataLoaded(isFreshSeed);
      await refreshData();
      setIsLoading(false);
    }
    init();
  }, [refreshData]);

  const saveTask = async (task: Task) => {
    await TaskRepo.save(task);
    await refreshData();
    showToast(`Task "${task.title}" saved.`);
  };

  const deleteTask = async (id: string) => {
    await TaskRepo.delete(id);
    await refreshData();
    showToast('Task deleted.');
  };

  const saveTimetableEntry = async (entry: TimetableEntry) => {
    await TimetableRepo.save(entry);
    await refreshData();
    showToast(`Class "${entry.courseName}" updated.`);
  };

  const deleteTimetableEntry = async (id: string) => {
    await TimetableRepo.delete(id);
    await refreshData();
    showToast('Timetable entry deleted.');
  };

  const saveSettings = async (newSettings: UserSettings) => {
    await SettingsRepo.save(newSettings);
    setSettings(newSettings);
    showToast('Preferences saved successfully.');
  };

  const saveTodaySchedule = async (blocks: ScheduleBlock[]) => {
    const today = formatDateYMD(new Date());
    await ScheduleRepo.saveBlocksForDate(today, blocks);
    setTodaySchedule(blocks);
    showToast('Daily schedule committed to storage.');
  };

  const openRescheduleModal = (task: Task) => {
    setRescheduleTargetTask(task);
  };

  const closeRescheduleModal = () => {
    setRescheduleTargetTask(null);
  };

  const startFocusOnTask = (task: Task) => {
    setQuickTimerTask(task);
    setActiveTab('focus');
  };

  const handleSeedDemoData = async () => {
    await seedSampleData();
    setIsSampleDataLoaded(true);
    await refreshData();
    showToast('Sample academic dataset loaded.');
  };

  const handleClearAllData = async () => {
    await clearAllData();
    setIsSampleDataLoaded(false);
    await refreshData();
    showToast('All local data cleared.');
  };

  const handleExportBackup = async () => {
    const jsonStr = await exportAppData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekwise_backup_${formatDateYMD(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded.');
  };

  const handleImportBackup = async (jsonStr: string) => {
    const res = await importAppData(jsonStr);
    if (res.success) {
      await refreshData();
      showToast('Backup restored successfully.');
    }
    return res;
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        isLoading,
        isSampleDataLoaded,
        courses,
        timetable,
        tasks,
        todaySchedule,
        focusLogs,
        settings,
        refreshData,
        saveTask,
        deleteTask,
        saveTimetableEntry,
        deleteTimetableEntry,
        saveSettings,
        saveTodaySchedule,
        rescheduleTargetTask,
        openRescheduleModal,
        closeRescheduleModal,
        quickTimerTask,
        startFocusOnTask,
        handleSeedDemoData,
        handleClearAllData,
        handleExportBackup,
        handleImportBackup,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
