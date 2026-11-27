import { useState, useEffect, useRef, useCallback } from 'react';
import { Task, FocusSessionLog } from '../../types';
import { FocusLogRepo, TaskRepo } from '../../storage/db';

export type TimerMode = 'focus' | 'short_break' | 'long_break';

interface TimerPersistedState {
  mode: TimerMode;
  targetDurationSeconds: number;
  isRunning: boolean;
  startTime: number | null; // Timestamp ms when current running segment started
  accumulatedSeconds: number; // Seconds elapsed before current running segment
  taskId: string | null;
  taskTitle: string | null;
  courseName: string | null;
}

const STORAGE_KEY = 'weekwise_focus_timer_state';

// Web Audio API pure synth chime (No external MP3 files needed)
function playGentleChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Arpeggio notes (C5 to G5)
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.2);
  } catch {
    // Audio context may be restricted before user gesture
  }
}

export function useFocusTimer(onSessionComplete?: (log: FocusSessionLog) => void) {
  // Load initial state from localStorage to survive page refresh
  const [state, setState] = useState<TimerPersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return {
      mode: 'focus',
      targetDurationSeconds: 25 * 60,
      isRunning: false,
      startTime: null,
      accumulatedSeconds: 0,
      taskId: null,
      taskTitle: null,
      courseName: null,
    };
  });

  const [currentElapsed, setCurrentElapsed] = useState<number>(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Persist state to localStorage on modification
  const saveState = useCallback((newState: TimerPersistedState) => {
    setState(newState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch {
      // localStorage failed
    }
  }, []);

  // Compute live seconds using wall-clock timestamps
  const computeElapsedSeconds = useCallback((s: TimerPersistedState): number => {
    let total = s.accumulatedSeconds;
    if (s.isRunning && s.startTime) {
      const now = Date.now();
      const runningDelta = Math.floor((now - s.startTime) / 1000);
      total += runningDelta;
    }
    return Math.min(s.targetDurationSeconds, Math.max(0, total));
  }, []);

  // Synchronize interval loop
  useEffect(() => {
    const updateTick = () => {
      const s = stateRef.current;
      const elapsed = computeElapsedSeconds(s);
      setCurrentElapsed(elapsed);

      // Check if session naturally finished
      if (s.isRunning && elapsed >= s.targetDurationSeconds) {
        // Stop timer and log
        finishSession(true);
      }
    };

    updateTick(); // Initial calculate on mount
    const intervalId = setInterval(updateTick, 500);

    return () => clearInterval(intervalId);
  }, [computeElapsedSeconds]);

  // Start / Resume
  const startTimer = useCallback(() => {
    const s = stateRef.current;
    if (s.isRunning) return;

    saveState({
      ...s,
      isRunning: true,
      startTime: Date.now(),
    });
  }, [saveState]);

  // Pause
  const pauseTimer = useCallback(() => {
    const s = stateRef.current;
    if (!s.isRunning) return;

    const elapsed = computeElapsedSeconds(s);
    saveState({
      ...s,
      isRunning: false,
      startTime: null,
      accumulatedSeconds: elapsed,
    });
  }, [computeElapsedSeconds, saveState]);

  // Reset
  const resetTimer = useCallback(() => {
    const s = stateRef.current;
    saveState({
      ...s,
      isRunning: false,
      startTime: null,
      accumulatedSeconds: 0,
    });
    setCurrentElapsed(0);
  }, [saveState]);

  // Switch Mode or duration
  const setMode = useCallback(
    (mode: TimerMode, durationMinutes: number) => {
      saveState({
        ...stateRef.current,
        mode,
        targetDurationSeconds: durationMinutes * 60,
        isRunning: false,
        startTime: null,
        accumulatedSeconds: 0,
      });
      setCurrentElapsed(0);
    },
    [saveState]
  );

  // Link to a specific task
  const linkTask = useCallback(
    (task: Task | null) => {
      const s = stateRef.current;
      saveState({
        ...s,
        taskId: task ? task.id : null,
        taskTitle: task ? task.title : null,
        courseName: task ? task.courseName : null,
      });
    },
    [saveState]
  );

  // Finish session (either naturally completed or user clicked Finish Early)
  const finishSession = useCallback(
    async (completedNaturally: boolean) => {
      const s = stateRef.current;
      const elapsed = computeElapsedSeconds(s);
      const minutesSpent = Math.max(1, Math.round(elapsed / 60));

      playGentleChime();

      let logEntry: FocusSessionLog | null = null;

      if (s.taskId) {
        logEntry = {
          id: `flog-${Date.now()}`,
          taskId: s.taskId,
          taskTitle: s.taskTitle || 'Study Session',
          courseName: s.courseName || 'General Study',
          startTime: (s.startTime || Date.now()) - elapsed * 1000,
          endTime: Date.now(),
          durationMinutes: minutesSpent,
          sessionType: s.mode,
          completedNaturally,
        };

        // Persist to IndexedDB
        await FocusLogRepo.log(logEntry);
        // Update task actual minutes in Task store
        await TaskRepo.updateActualMinutes(s.taskId, minutesSpent);
      }

      // Reset state for next session
      saveState({
        ...s,
        isRunning: false,
        startTime: null,
        accumulatedSeconds: 0,
      });
      setCurrentElapsed(0);

      if (logEntry && onSessionComplete) {
        onSessionComplete(logEntry);
      }

      return logEntry;
    },
    [computeElapsedSeconds, saveState, onSessionComplete]
  );

  const secondsRemaining = Math.max(0, state.targetDurationSeconds - currentElapsed);

  return {
    mode: state.mode,
    targetDurationSeconds: state.targetDurationSeconds,
    currentElapsedSeconds: currentElapsed,
    secondsRemaining,
    isRunning: state.isRunning,
    linkedTaskId: state.taskId,
    linkedTaskTitle: state.taskTitle,
    linkedCourseName: state.courseName,
    startTimer,
    pauseTimer,
    resetTimer,
    setMode,
    linkTask,
    finishSession,
  };
}
