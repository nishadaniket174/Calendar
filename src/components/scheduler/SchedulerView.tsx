import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  AlertTriangle,
  Play,
  CheckCircle2,
  Save,
  Coffee,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generateDailySchedule } from '../../core/scheduler';
import { ScheduleResult } from '../../types';
import { formatDateYMD, formatTime12h, formatDurationMinutes, DAY_NAMES } from '../../utils/time';

export const SchedulerView: React.FC = () => {
  const { timetable, tasks, settings, saveTodaySchedule, startFocusOnTask, openRescheduleModal } = useApp();

  const [selectedDate, setSelectedDate] = useState<string>(() => formatDateYMD(new Date()));
  const [scheduleResult, setScheduleResult] = useState<ScheduleResult | null>(null);

  // Run generator
  const runScheduler = () => {
    const isToday = selectedDate === formatDateYMD(new Date());
    let currentTimeString: string | undefined = undefined;
    if (isToday) {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      currentTimeString = `${hours}:${mins}`;
    }

    const result = generateDailySchedule({
      targetDate: selectedDate,
      timetable,
      tasks,
      settings,
      currentTimeString,
    });

    setScheduleResult(result);
  };

  // Auto-run when switching date
  useEffect(() => {
    runScheduler();
  }, [selectedDate, timetable, tasks, settings]);

  const targetDateObj = new Date(`${selectedDate}T12:00:00`);
  const dayName = DAY_NAMES[targetDateObj.getDay()];

  const handleCommitSchedule = async () => {
    if (scheduleResult) {
      await saveTodaySchedule(scheduleResult.blocks);
    }
  };

  return (
    <div className="page-container">
      {/* Header & Controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>Intelligent Daily Scheduler</h2>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Deterministic rule-based allocation: carves study sessions between college classes, segments long tasks, and inserts breaks.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={16} color="#64748b" />
            <input
              type="date"
              className="form-input"
              style={{ width: 'auto', padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <button className="btn btn-primary" onClick={runScheduler}>
            <Sparkles size={16} />
            <span>Generate Schedule</span>
          </button>

          {scheduleResult && scheduleResult.blocks.length > 0 && (
            <button className="btn btn-secondary" onClick={handleCommitSchedule} title="Save to local persistent schedule">
              <Save size={16} />
              <span>Save Schedule</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Bar */}
      {scheduleResult && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700 }}>STUDY TIME ALLOCATED</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#4f46e5', marginTop: '0.2rem' }}>
              {formatDurationMinutes(scheduleResult.totalStudyMinutes)}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
              Divided into {scheduleResult.blocks.filter((b) => b.type === 'study').length} focus blocks
            </div>
          </div>

          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700 }}>COLLEGE CLASSES</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>
              {formatDurationMinutes(scheduleResult.totalClassMinutes)}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
              {scheduleResult.blocks.filter((b) => b.type === 'class').length} lectures on {dayName}
            </div>
          </div>

          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700 }}>REST BREAKS</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>
              {formatDurationMinutes(scheduleResult.totalBreakMinutes)}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Prevent cognitive fatigue</div>
          </div>

          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700 }}>UNSCHEDULED TASKS</div>
            <div
              style={{
                fontSize: '1.4rem',
                fontWeight: 800,
                color: scheduleResult.unscheduledTasks.length > 0 ? '#ef4444' : '#10b981',
                marginTop: '0.2rem',
              }}
            >
              {scheduleResult.unscheduledTasks.length}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
              {scheduleResult.unscheduledTasks.length === 0 ? 'All tasks accommodated' : 'Require attention'}
            </div>
          </div>
        </div>
      )}

      {/* Main Schedule Content: Timeline + Diagnostic Diagnostics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '1.5rem' }}>
        {/* Left Column: Scheduled Timeline Blocks */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Clock size={18} style={{ color: '#4f46e5' }} />
              <span>Timeline for {dayName}, {new Date(`${selectedDate}T12:00:00`).toLocaleDateString()}</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Window: {settings.studyDayStartTime} – {settings.studyDayEndTime}
            </span>
          </div>

          {!scheduleResult || scheduleResult.blocks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#94a3b8' }}>
              <Clock size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.4 }} />
              <p style={{ fontWeight: 600 }}>No activities scheduled for this date.</p>
              <p style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                Ensure this day is an active study day in Settings and pending tasks exist.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {scheduleResult.blocks.map((block) => {
                const isClass = block.type === 'class';
                const isBreak = block.type === 'break';
                const isStudy = block.type === 'study';

                return (
                  <div
                    key={block.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: isClass ? '#f8fafc' : isBreak ? '#f0fdf4' : '#f5f3ff',
                      border: '1px solid',
                      borderColor: isClass ? '#e2e8f0' : isBreak ? '#bbf7d0' : '#ddd6fe',
                      borderLeft: `5px solid ${block.color}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ minWidth: '100px' }}>
                        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: '#0f172a' }}>
                          {formatTime12h(block.startTime)}
                        </div>
                        <div style={{ fontSize: '0.725rem', color: '#64748b' }}>
                          to {formatTime12h(block.endTime)}
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.925rem', color: '#0f172a' }}>
                            {block.title}
                          </span>
                          {isBreak && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                fontSize: '0.7rem',
                                color: '#15803d',
                                background: '#dcfce7',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '9999px',
                                fontWeight: 700,
                              }}
                            >
                              <Coffee size={11} /> REST
                            </span>
                          )}
                          {isClass && (
                            <span
                              style={{
                                fontSize: '0.7rem',
                                color: '#475569',
                                background: '#e2e8f0',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '9999px',
                                fontWeight: 700,
                              }}
                            >
                              COLLEGE LECTURE
                            </span>
                          )}
                          {block.sessionIndex && (
                            <span
                              style={{
                                fontSize: '0.7rem',
                                color: '#4338ca',
                                background: '#e0e7ff',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '9999px',
                                fontWeight: 700,
                              }}
                            >
                              Session {block.sessionIndex}/{block.totalSessions}
                            </span>
                          )}
                        </div>
                        {block.subtitle && (
                          <div style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.2rem' }}>
                            {block.subtitle}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#64748b' }}>
                        {block.durationMinutes} min
                      </span>
                      {isStudy && block.taskId && (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            const task = tasks.find((t) => t.id === block.taskId);
                            if (task) startFocusOnTask(task);
                          }}
                          title="Start timer for this session"
                        >
                          <Play size={13} fill="#4f46e5" color="#4f46e5" />
                          <span>Focus</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Unscheduled Tasks & Diagnostic Reasons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <AlertTriangle size={18} style={{ color: '#ef4444' }} />
                <span>Unscheduled Diagnostics</span>
              </h3>
            </div>

            {!scheduleResult || scheduleResult.unscheduledTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#10b981' }}>
                <CheckCircle2 size={36} style={{ margin: '0 auto 0.5rem' }} />
                <p style={{ fontWeight: 700, color: '#065f46' }}>Perfect Fit!</p>
                <p style={{ fontSize: '0.8rem', color: '#047857', marginTop: '0.2rem' }}>
                  All pending tasks have been successfully scheduled into your available free time slots.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {scheduleResult.unscheduledTasks.map((u) => (
                  <div
                    key={u.task.id}
                    style={{
                      padding: '0.85rem',
                      background: '#fff1f2',
                      border: '1px solid #fecdd3',
                      borderRadius: '10px',
                      borderLeft: '4px solid #ef4444',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#991b1b' }}>{u.task.title}</span>
                      <span className="badge badge-high">{u.reason.replace('_', ' ')}</span>
                    </div>

                    <p style={{ fontSize: '0.775rem', color: '#b91c1c', marginTop: '0.35rem' }}>{u.message}</p>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: '0.5rem',
                        fontSize: '0.725rem',
                        color: '#64748b',
                      }}
                    >
                      <span>Needed: {u.neededMinutes}m</span>
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ fontSize: '0.725rem', color: '#4f46e5' }}
                        onClick={() => openRescheduleModal(u.task)}
                      >
                        <RotateCcw size={12} />
                        <span>Adjust Workload</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Scheduling Engine Rules & Transparency */}
          <div className="card" style={{ background: '#f8fafc' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
              How the Scheduler Works
            </h4>
            <ul style={{ fontSize: '0.775rem', color: '#475569', paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <li><strong>Collision Elimination:</strong> College timetable classes are treated as fixed barriers.</li>
              <li><strong>Urgency Scoring:</strong> Tasks due within 24h gain high priority weighting.</li>
              <li><strong>Session Chunking:</strong> Heavy tasks are partitioned into {settings.focusSessionMinutes}m chunks.</li>
              <li><strong>Cognitive Breaks:</strong> {settings.shortBreakMinutes}m rest periods are interleaved between sessions.</li>
              <li><strong>Past-Time Protection:</strong> Past hours for today are automatically sealed.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
