import React from 'react';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  Timer,
  Coffee,
  Sparkles,
  Link2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useFocusTimer } from '../../core/timer/useFocusTimer';

export const FocusRoomView: React.FC = () => {
  const { tasks, quickTimerTask, showToast, refreshData } = useApp();

  const handleSessionComplete = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
    showToast('Focus session complete! Rest time recorded.');
    refreshData();
  };

  const timer = useFocusTimer(handleSessionComplete);

  // Link task if came from quick link
  React.useEffect(() => {
    if (quickTimerTask && quickTimerTask.id !== timer.linkedTaskId) {
      timer.linkTask(quickTimerTask);
    }
  }, [quickTimerTask, timer]);

  // Format timer digits MM:SS
  const mins = Math.floor(timer.secondsRemaining / 60);
  const secs = timer.secondsRemaining % 60;
  const formattedDigits = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const progressPercent =
    timer.targetDurationSeconds > 0
      ? Math.min(100, Math.round((timer.currentElapsedSeconds / timer.targetDurationSeconds) * 100))
      : 0;

  const incompleteTasks = tasks.filter((t) => t.status !== 'completed');

  return (
    <div className="page-container" style={{ maxWidth: '900px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>Deep Work Chamber</h2>
        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
          Distraction-free environment with refresh-proof timestamp tracking.
        </p>
      </div>

      {/* Main Focus Card */}
      <div className="focus-dark-card" style={{ padding: '3rem 2rem' }}>
        {/* Mode Selector Tabs */}
        <div
          style={{
            display: 'inline-flex',
            background: 'rgba(255, 255, 255, 0.08)',
            padding: '4px',
            borderRadius: '9999px',
            marginBottom: '1.5rem',
            gap: '4px',
          }}
        >
          <button
            className={`btn btn-sm ${timer.mode === 'focus' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '9999px', color: 'white' }}
            onClick={() => timer.setMode('focus', 45)}
          >
            <Timer size={14} />
            <span>Deep Work (45m)</span>
          </button>

          <button
            className={`btn btn-sm ${timer.mode === 'focus' && timer.targetDurationSeconds === 25 * 60 ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '9999px', color: 'white' }}
            onClick={() => timer.setMode('focus', 25)}
          >
            <Sparkles size={14} />
            <span>Pomodoro (25m)</span>
          </button>

          <button
            className={`btn btn-sm ${timer.mode === 'short_break' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '9999px', color: 'white' }}
            onClick={() => timer.setMode('short_break', 10)}
          >
            <Coffee size={14} />
            <span>Short Break (10m)</span>
          </button>

          <button
            className={`btn btn-sm ${timer.mode === 'long_break' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '9999px', color: 'white' }}
            onClick={() => timer.setMode('long_break', 20)}
          >
            <Coffee size={14} />
            <span>Long Break (20m)</span>
          </button>
        </div>

        {/* Linked Task Chip */}
        <div style={{ marginBottom: '1.25rem' }}>
          {timer.linkedTaskTitle ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '0.4rem 1rem',
                background: 'rgba(99, 102, 241, 0.15)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '9999px',
                fontSize: '0.85rem',
                color: '#c7d2fe',
              }}
            >
              <Link2 size={14} />
              <span>
                Working on: <strong>{timer.linkedTaskTitle}</strong>
              </span>
              <button
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  marginLeft: '4px',
                }}
                onClick={() => timer.linkTask(null)}
              >
                ✕
              </button>
            </div>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <select
                className="form-select"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  fontSize: '0.8rem',
                  maxWidth: '300px',
                }}
                value={timer.linkedTaskId || ''}
                onChange={(e) => {
                  const t = tasks.find((item) => item.id === e.target.value);
                  timer.linkTask(t || null);
                }}
              >
                <option value="" style={{ color: 'black' }}>
                  -- Select Task to Accrue Study Time --
                </option>
                {incompleteTasks.map((t) => (
                  <option key={t.id} value={t.id} style={{ color: 'black' }}>
                    {t.courseName}: {t.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Big Digits */}
        <div className="focus-timer-digits" style={{ fontSize: '5rem', margin: '1rem 0' }}>
          {formattedDigits}
        </div>

        {/* Progress Bar */}
        <div
          style={{
            maxWidth: '360px',
            height: '6px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '9999px',
            margin: '0 auto 2rem auto',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: '100%',
              background: '#6366f1',
              transition: 'width 0.4s ease',
            }}
          />
        </div>

        {/* Main Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
          {!timer.isRunning ? (
            <button
              className="btn btn-primary btn-lg"
              style={{ background: '#6366f1', color: 'white', minWidth: '150px' }}
              onClick={timer.startTimer}
            >
              <Play size={20} fill="white" />
              <span>Start Focus</span>
            </button>
          ) : (
            <button
              className="btn btn-secondary btn-lg"
              style={{ minWidth: '150px', background: 'white', color: '#0f172a' }}
              onClick={timer.pauseTimer}
            >
              <Pause size={20} fill="#0f172a" />
              <span>Pause</span>
            </button>
          )}

          <button
            className="btn btn-ghost btn-lg"
            style={{ color: '#94a3b8' }}
            onClick={timer.resetTimer}
            title="Reset timer"
          >
            <RotateCcw size={18} />
            <span>Reset</span>
          </button>

          {timer.currentElapsedSeconds > 60 && (
            <button
              className="btn btn-secondary btn-lg"
              style={{ background: '#065f46', color: '#a7f3d0', borderColor: '#059669' }}
              onClick={() => timer.finishSession(false)}
              title="Record elapsed minutes into task"
            >
              <CheckCircle size={18} />
              <span>Finish & Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Persistence Note */}
      <div className="card" style={{ marginTop: '1.5rem', background: '#f8fafc', textAlign: 'center' }}>
        <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
          💡 <strong>Reliability Guarantee:</strong> The focus timer stores wall-clock timestamps in local storage.
          Refreshing your browser or switching tabs will not disrupt or lose your elapsed study minutes.
        </p>
      </div>
    </div>
  );
};
