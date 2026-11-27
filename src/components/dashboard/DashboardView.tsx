import React, { useMemo } from 'react';
import {
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Timer,
  ArrowRight,
  Sparkles,
  BookOpen,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatTime12h, formatDurationMinutes, timeStringToMinutes } from '../../utils/time';

export const DashboardView: React.FC = () => {
  const { tasks, todaySchedule, focusLogs, settings, setActiveTab, startFocusOnTask, openRescheduleModal } =
    useApp();

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Greeting
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const formattedToday = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Today's total focus minutes from focusLogs
  const todayStartMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const todayFocusMinutes = useMemo(() => {
    return focusLogs
      .filter((log) => log.startTime >= todayStartMs)
      .reduce((sum, log) => sum + (log.durationMinutes || 0), 0);
  }, [focusLogs, todayStartMs]);

  // Task metrics
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const pendingTasks = tasks.filter((t) => t.status !== 'completed');

  const upcomingDeadlines = useMemo(() => {
    const twoDaysMs = 48 * 60 * 60 * 1000;
    return tasks.filter((t) => {
      if (t.status === 'completed') return false;
      const d = new Date(t.deadline).getTime();
      return d >= Date.now() && d - Date.now() <= twoDaysMs;
    });
  }, [tasks]);

  const priorityTasks = useMemo(() => {
    return [...pendingTasks]
      .sort((a, b) => {
        const pOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
        return pOrder[b.priority] - pOrder[a.priority];
      })
      .slice(0, 4);
  }, [pendingTasks]);

  // Next upcoming class or study session today
  const nextSession = useMemo(() => {
    return todaySchedule.find((block) => {
      const blockStart = timeStringToMinutes(block.startTime);
      return blockStart >= currentMinutes;
    });
  }, [todaySchedule, currentMinutes]);

  // Daily completion rate
  const scheduledStudyBlocks = todaySchedule.filter((b) => b.type === 'study');
  const completedStudyBlocks = scheduledStudyBlocks.filter((b) => b.isCompleted);
  const completionPercentage =
    scheduledStudyBlocks.length > 0
      ? Math.round((completedStudyBlocks.length / scheduledStudyBlocks.length) * 100)
      : completedTasks.length + pendingTasks.length > 0
      ? Math.round((completedTasks.length / (completedTasks.length + pendingTasks.length)) * 100)
      : 0;

  return (
    <div className="page-container">
      {/* Welcome & Overview Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>{formattedToday}</div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
          {greeting}, {settings.studentName || 'Student'}
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.2rem' }}>
          Here is your realistic academic snapshot for today. Let's stay consistent.
        </p>
      </div>

      {/* Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
          marginBottom: '1.75rem',
        }}
      >
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Daily Completion</span>
            <span style={{ color: '#10b981' }}><CheckCircle2 size={18} /></span>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.4rem', color: '#0f172a' }}>
            {completionPercentage}%
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
            {completedTasks.length} done • {pendingTasks.length} pending
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Focused Today</span>
            <span style={{ color: '#6366f1' }}><Timer size={18} /></span>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.4rem', color: '#0f172a' }}>
            {formatDurationMinutes(todayFocusMinutes)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
            Across {focusLogs.filter((l) => l.startTime >= todayStartMs).length} recorded sessions
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Urgent Deadlines</span>
            <span style={{ color: '#ef4444' }}><AlertCircle size={18} /></span>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.4rem', color: '#0f172a' }}>
            {upcomingDeadlines.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
            Due within next 48 hours
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Next on Schedule</span>
            <span style={{ color: '#3b82f6' }}><Clock size={18} /></span>
          </div>
          <div
            style={{
              fontSize: '1.1rem',
              fontWeight: 800,
              marginTop: '0.5rem',
              color: '#0f172a',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {nextSession ? nextSession.title : 'Free Window'}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
            {nextSession ? `${formatTime12h(nextSession.startTime)} (${nextSession.type})` : 'No upcoming events'}
          </div>
        </div>
      </div>

      {/* Main Grid: Priority Tasks + Today's Agenda + Quick Focus Widget */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.5rem' }}>
        {/* Left Column: Priority Tasks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <BookOpen size={18} style={{ color: '#4f46e5' }} />
                <span>Priority Academic Tasks</span>
              </h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setActiveTab('tasks')}>
                <span>View all</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {priorityTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94a3b8' }}>
                <CheckCircle2 size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                <p style={{ fontWeight: 600 }}>All priority tasks are completed!</p>
                <p style={{ fontSize: '0.8rem' }}>Add a new task or enjoy your rest period.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {priorityTasks.map((task) => (
                  <div
                    key={task.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.85rem',
                      background: '#f8fafc',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      borderLeft: `4px solid ${task.courseColor || '#4f46e5'}`,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0, paddingRight: '0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: task.courseColor || '#4f46e5' }}>
                          {task.courseName}
                        </span>
                        <span className={`badge badge-${task.priority}`}>{task.priority.toUpperCase()}</span>
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>{task.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
                        Est: {formatDurationMinutes(task.estimatedMinutes)} • Done: {formatDurationMinutes(task.actualMinutes || 0)} • Due{' '}
                        {new Date(task.deadline).toLocaleDateString()}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        title="Start timer for this task"
                        onClick={() => startFocusOnTask(task)}
                      >
                        <Play size={13} fill="#4f46e5" color="#4f46e5" />
                        <span>Focus</span>
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        title="Need more or less time? Recalculate schedule"
                        onClick={() => openRescheduleModal(task)}
                      >
                        <RotateCcw size={13} />
                        <span>Adjust</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Guidance banner */}
          <div
            style={{
              padding: '1.25rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
              border: '1px solid #c7d2fe',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: '#4f46e5',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Sparkles size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '0.925rem', fontWeight: 800, color: '#312e81' }}>
                Deterministic Study Scheduling
              </h4>
              <p style={{ fontSize: '0.8rem', color: '#4338ca', marginTop: '0.25rem' }}>
                Weekwise automatically slots pending assignments around your college lectures without guesswork. If a
                session overruns, use <strong>Adjust</strong> to re-carve your day.
              </p>
              <button
                className="btn btn-primary btn-sm"
                style={{ marginTop: '0.75rem' }}
                onClick={() => setActiveTab('scheduler')}
              >
                Generate Study Plan
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Today's Schedule Agenda & Quick Focus Clock */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Quick Focus Card (inspired by STDNTs dark widget) */}
          <div className="focus-dark-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>
                Deep Work Chamber
              </span>
              <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 600 }}>Active Clock</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'white', margin: '0.75rem 0' }}>
              {settings.focusSessionMinutes}:00
            </div>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
              Timestamp-tracked • Browser refresh protected
            </p>
            <button
              className="btn btn-primary btn-md"
              style={{ width: '100%', background: '#6366f1', color: 'white' }}
              onClick={() => setActiveTab('focus')}
            >
              <Play size={16} fill="white" />
              <span>Enter Focus Room</span>
            </button>
          </div>

          {/* Today's Schedule Card */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <Calendar size={18} style={{ color: '#3b82f6' }} />
                <span>Today's Timeline</span>
              </h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setActiveTab('scheduler')}>
                <span>Planner</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {todaySchedule.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 1rem', color: '#94a3b8' }}>
                <Clock size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>No plan generated for today yet.</p>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: '0.75rem' }}
                  onClick={() => setActiveTab('scheduler')}
                >
                  Create Plan Now
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {todaySchedule.slice(0, 6).map((block) => (
                  <div
                    key={block.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      background: block.type === 'class' ? '#f1f5f9' : block.type === 'break' ? '#f8fafc' : '#eef2ff',
                      borderLeft: `4px solid ${block.color || '#6366f1'}`,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#0f172a' }}>{block.title}</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                        {formatTime12h(block.startTime)} – {formatTime12h(block.endTime)} • {block.type}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>
                      {block.durationMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
