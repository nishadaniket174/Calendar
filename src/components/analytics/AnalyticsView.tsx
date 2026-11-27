import React, { useMemo } from 'react';
import {
  BarChart3,
  Clock,
  CheckCircle2,
  AlertCircle,
  PieChart,
  Flame,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDurationMinutes, SHORT_DAY_NAMES } from '../../utils/time';

export const AnalyticsView: React.FC = () => {
  const { tasks, focusLogs } = useApp();

  const nowMs = Date.now();

  // 1. Task Metrics
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const overdueTasks = tasks.filter((t) => t.status !== 'completed' && new Date(t.deadline).getTime() < nowMs);

  // 2. Planned vs Actual study minutes
  const totalPlannedMinutes = tasks.reduce((sum, t) => sum + (t.estimatedMinutes || 0), 0);
  const totalActualMinutes = tasks.reduce((sum, t) => sum + (t.actualMinutes || 0), 0);

  // 3. Weekly focus minutes (last 7 days by day of week)
  const weeklyFocusByDay = useMemo(() => {
    const daysArr = [0, 1, 2, 3, 4, 5, 6].map((dayIdx) => ({
      dayIdx,
      name: SHORT_DAY_NAMES[dayIdx],
      minutes: 0,
    }));

    const sevenDaysAgo = nowMs - 7 * 24 * 60 * 60 * 1000;
    for (const log of focusLogs) {
      if (log.startTime >= sevenDaysAgo) {
        const d = new Date(log.startTime).getDay();
        daysArr[d].minutes += log.durationMinutes || 0;
      }
    }
    return daysArr;
  }, [focusLogs, nowMs]);

  const maxWeeklyMins = Math.max(60, ...weeklyFocusByDay.map((d) => d.minutes));

  // 4. Subject-wise distribution from focusLogs & tasks
  const subjectDistribution = useMemo(() => {
    const map = new Map<string, { minutes: number; color: string }>();

    for (const log of focusLogs) {
      const c = log.courseName || 'General';
      const existing = map.get(c) || { minutes: 0, color: '#4f46e5' };
      existing.minutes += log.durationMinutes || 0;
      map.set(c, existing);
    }

    // Also include completed tasks actual minutes if no explicit logs
    for (const task of tasks) {
      if ((task.actualMinutes || 0) > 0) {
        const existing = map.get(task.courseName) || {
          minutes: 0,
          color: task.courseColor || '#4f46e5',
        };
        // Avoid double-counting if focus logs exist
        if (!focusLogs.some((l) => l.taskId === task.id)) {
          existing.minutes += task.actualMinutes;
        }
        map.set(task.courseName, existing);
      }
    }

    const totalMins = Array.from(map.values()).reduce((sum, s) => sum + s.minutes, 0);

    return Array.from(map.entries()).map(([courseName, data]) => ({
      courseName,
      minutes: data.minutes,
      color: data.color,
      percentage: totalMins > 0 ? Math.round((data.minutes / totalMins) * 100) : 0,
    }));
  }, [focusLogs, tasks]);

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>Academic Progress Analytics</h2>
        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
          Calculated exclusively from verified IndexedDB focus session logs and actual execution records.
        </p>
      </div>

      {/* KPI Cards */}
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
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>TOTAL ACTUAL STUDY</span>
            <Clock size={16} color="#4f46e5" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.4rem', color: '#0f172a' }}>
            {formatDurationMinutes(totalActualMinutes)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
            Planned: {formatDurationMinutes(totalPlannedMinutes)}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>COMPLETION RATE</span>
            <CheckCircle2 size={16} color="#10b981" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.4rem', color: '#10b981' }}>
            {tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0}%
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
            {completedTasks.length} of {tasks.length} total tasks
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>OVERDUE WORK</span>
            <AlertCircle size={16} color="#ef4444" />
          </div>
          <div
            style={{
              fontSize: '1.85rem',
              fontWeight: 800,
              marginTop: '0.4rem',
              color: overdueTasks.length > 0 ? '#ef4444' : '#10b981',
            }}
          >
            {overdueTasks.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
            Pending tasks past deadline
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>ESTIMATE ACCURACY</span>
            <Flame size={16} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.4rem', color: '#0f172a' }}>
            {totalPlannedMinutes > 0
              ? `${Math.min(100, Math.round((totalActualMinutes / totalPlannedMinutes) * 100))}%`
              : '100%'}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
            Actual vs Estimated effort ratio
          </div>
        </div>
      </div>

      {/* Charts & Breakdown Grids */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.5rem' }}>
        {/* Weekly Focus Distribution Bar Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <BarChart3 size={18} style={{ color: '#4f46e5' }} />
              <span>Weekly Focus Distribution (Minutes)</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Last 7 Days</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              height: '200px',
              padding: '1rem 0.5rem 0.5rem 0.5rem',
              gap: '0.75rem',
            }}
          >
            {weeklyFocusByDay.map((day) => {
              const heightPct = Math.max(8, Math.round((day.minutes / maxWeeklyMins) * 100));

              return (
                <div
                  key={day.dayIdx}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    height: '100%',
                    justifyContent: 'flex-end',
                  }}
                >
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    {day.minutes > 0 ? `${day.minutes}m` : '0'}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '38px',
                      height: `${heightPct}%`,
                      background: day.minutes > 0 ? '#4f46e5' : '#e2e8f0',
                      borderRadius: '6px 6px 0 0',
                      transition: 'height 0.4s ease',
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginTop: '6px' }}>
                    {day.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subject Wise Study Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <PieChart size={18} style={{ color: '#06b6d4' }} />
              <span>Subject Study Distribution</span>
            </h3>
          </div>

          {subjectDistribution.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94a3b8' }}>
              <Clock size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
              <p style={{ fontSize: '0.85rem' }}>No study sessions recorded yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {subjectDistribution.map((item) => (
                <div key={item.courseName}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.8rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>{item.courseName}</span>
                    <span style={{ fontWeight: 600, color: '#64748b' }}>
                      {formatDurationMinutes(item.minutes)} ({item.percentage}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${item.percentage}%`,
                        height: '100%',
                        background: item.color || '#4f46e5',
                        borderRadius: '9999px',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
