import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DashboardView } from './components/dashboard/DashboardView';
import { TimetableView } from './components/timetable/TimetableView';
import { TasksView } from './components/tasks/TasksView';
import { SchedulerView } from './components/scheduler/SchedulerView';
import { FocusRoomView } from './components/focus/FocusRoomView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { SettingsView } from './components/settings/SettingsView';
import { AdaptiveRescheduleModal } from './components/reschedule/AdaptiveRescheduleModal';
import { Modal } from './components/common/Modal';
import { Priority, Task } from './types';

const MainLayout: React.FC = () => {
  const { activeTab, courses, saveTask, isLoading } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);

  // New task quick modal form state
  const [title, setTitle] = useState('');
  const [courseName, setCourseName] = useState('');
  const [courseColor, setCourseColor] = useState('#4f46e5');
  const [description, setDescription] = useState('');
  const [deadlineDate, setDeadlineDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [deadlineTime, setDeadlineTime] = useState('23:59');
  const [estimatedMinutes, setEstimatedMinutes] = useState(60);
  const [priority, setPriority] = useState<Priority>('medium');

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title,
      courseName: courseName || courses[0]?.name || 'Computer Science',
      courseColor: courseColor || '#4f46e5',
      description: description.trim() || undefined,
      deadline: `${deadlineDate}T${deadlineTime}:00`,
      estimatedMinutes: Number(estimatedMinutes),
      actualMinutes: 0,
      priority,
      status: 'pending',
      createdAt: Date.now(),
    };
    await saveTask(newTask);
    setIsNewTaskModalOpen(false);
    setTitle('');
    setDescription('');
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#4f46e5' }}>Weekwise</div>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
            Initializing local IndexedDB workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar isOpen={isSidebarOpen} onCloseMobile={() => setIsSidebarOpen(false)} />

      <main className="app-main">
        <TopBar
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenNewTaskModal={() => {
            setCourseName(courses[0]?.name || 'Data Structures');
            setCourseColor(courses[0]?.color || '#4f46e5');
            setIsNewTaskModalOpen(true);
          }}
        />

        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'timetable' && <TimetableView />}
        {activeTab === 'tasks' && <TasksView />}
        {activeTab === 'scheduler' && <SchedulerView />}
        {activeTab === 'focus' && <FocusRoomView />}
        {activeTab === 'analytics' && <AnalyticsView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Global Adaptive Reschedule Modal */}
      <AdaptiveRescheduleModal />

      {/* Global Quick New Task Modal */}
      <Modal isOpen={isNewTaskModalOpen} onClose={() => setIsNewTaskModalOpen(false)} title="Create New Academic Task">
        <form onSubmit={handleCreateTask}>
          <div className="form-group">
            <label className="form-label">Task Title</label>
            <input
              type="text"
              required
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement Dijkstra Algorithm in Python"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Subject / Course</label>
              <input
                type="text"
                required
                className="form-input"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. Data Structures & Algorithms"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Course Color</label>
              <input
                type="color"
                className="form-input"
                style={{ height: '42px', padding: '2px' }}
                value={courseColor}
                onChange={(e) => setCourseColor(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description (Optional)</label>
            <textarea
              className="form-textarea"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Requirements or links..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Deadline Date</label>
              <input
                type="date"
                required
                className="form-input"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Deadline Time</label>
              <input
                type="time"
                required
                className="form-input"
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Estimated Workload (Minutes)</label>
              <input
                type="number"
                min={15}
                max={600}
                step={15}
                required
                className="form-input"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsNewTaskModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
};
export default App;
