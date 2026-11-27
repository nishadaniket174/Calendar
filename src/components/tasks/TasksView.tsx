import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Trash2,
  Edit3,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Task, Priority, TaskStatus } from '../../types';
import { Modal } from '../common/Modal';
import { formatDurationMinutes } from '../../utils/time';

interface TasksViewProps {
  isAddModalOpen?: boolean;
  onCloseAddModal?: () => void;
}

export const TasksView: React.FC<TasksViewProps> = ({ isAddModalOpen = false, onCloseAddModal }) => {
  const { tasks, courses, saveTask, deleteTask, startFocusOnTask, openRescheduleModal } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed' | 'overdue'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'priority' | 'duration'>('deadline');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(isAddModalOpen);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [courseName, setCourseName] = useState('');
  const [courseColor, setCourseColor] = useState('#4f46e5');
  const [description, setDescription] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('23:59');
  const [estimatedMinutes, setEstimatedMinutes] = useState(60);
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<TaskStatus>('pending');

  const openNewTaskModal = () => {
    setEditingTask(null);
    setTitle('');
    setCourseName(courses[0]?.name || 'Data Structures');
    setCourseColor(courses[0]?.color || '#4f46e5');
    setDescription('');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setDeadlineDate(tomorrow.toISOString().split('T')[0]);
    setDeadlineTime('23:59');
    setEstimatedMinutes(60);
    setPriority('medium');
    setStatus('pending');
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setCourseName(task.courseName);
    setCourseColor(task.courseColor || '#4f46e5');
    setDescription(task.description || '');
    const [dDate, dTime] = task.deadline.split('T');
    setDeadlineDate(dDate || '');
    setDeadlineTime(dTime ? dTime.substring(0, 5) : '23:59');
    setEstimatedMinutes(task.estimatedMinutes);
    setPriority(task.priority);
    setStatus(task.status);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullDeadline = `${deadlineDate}T${deadlineTime}:00`;

    const taskToSave: Task = {
      id: editingTask ? editingTask.id : `task-${Date.now()}`,
      title,
      courseName,
      courseColor,
      description: description.trim() || undefined,
      deadline: fullDeadline,
      estimatedMinutes: Number(estimatedMinutes),
      actualMinutes: editingTask ? editingTask.actualMinutes || 0 : 0,
      priority,
      status,
      createdAt: editingTask ? editingTask.createdAt : Date.now(),
      completedAt: status === 'completed' ? Date.now() : undefined,
    };

    await saveTask(taskToSave);
    setIsModalOpen(false);
    if (onCloseAddModal) onCloseAddModal();
  };

  const nowMs = Date.now();

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        // Search filter
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const matchTitle = t.title.toLowerCase().includes(q);
          const matchCourse = t.courseName.toLowerCase().includes(q);
          if (!matchTitle && !matchCourse) return false;
        }

        // Status filter
        if (statusFilter === 'overdue') {
          return t.status !== 'completed' && new Date(t.deadline).getTime() < nowMs;
        }
        if (statusFilter !== 'all' && t.status !== statusFilter) {
          return false;
        }

        // Priority filter
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline') {
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        }
        if (sortBy === 'priority') {
          const pOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
          return pOrder[b.priority] - pOrder[a.priority];
        }
        if (sortBy === 'duration') {
          return b.estimatedMinutes - a.estimatedMinutes;
        }
        return 0;
      });
  }, [tasks, searchQuery, statusFilter, priorityFilter, sortBy, nowMs]);

  return (
    <div className="page-container">
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>Academic Task Management</h2>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Track assignments, lab reports, and exam prep with deadline urgency and effort estimates.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNewTaskModal}>
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card"
        style={{
          marginBottom: '1.25rem',
          padding: '1rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1', minWidth: '220px' }}>
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            className="form-input"
            style={{ border: 'none', background: '#f8fafc', padding: '0.5rem 0.75rem' }}
            placeholder="Search tasks or subjects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Filter size={14} color="#64748b" />
            <select
              className="form-select"
              style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem', width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          <select
            className="form-select"
            style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem', width: 'auto' }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as any)}
          >
            <option value="all">All Priority</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            className="form-select"
            style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem', width: 'auto' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
          >
            <option value="deadline">Sort: Deadline</option>
            <option value="priority">Sort: Priority</option>
            <option value="duration">Sort: Duration</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {filteredTasks.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem', color: '#94a3b8' }}>
            <CheckCircle2 size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#475569' }}>No tasks found</h3>
            <p style={{ fontSize: '0.825rem', marginTop: '0.2rem' }}>
              Create a new assignment or adjust your filter conditions.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isOverdue = task.status !== 'completed' && new Date(task.deadline).getTime() < nowMs;
            const progressPct =
              task.estimatedMinutes > 0
                ? Math.min(100, Math.round(((task.actualMinutes || 0) / task.estimatedMinutes) * 100))
                : 0;

            return (
              <div
                key={task.id}
                className="card"
                style={{
                  borderLeft: `5px solid ${task.courseColor || '#4f46e5'}`,
                  background: task.status === 'completed' ? '#fbfcfe' : 'white',
                  opacity: task.status === 'completed' ? 0.8 : 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: task.courseColor || '#4f46e5' }}>
                        {task.courseName}
                      </span>
                      <span className={`badge badge-${task.priority}`}>{task.priority.toUpperCase()}</span>
                      <span className={`badge badge-${task.status}`}>
                        {task.status.replace('_', ' ').toUpperCase()}
                      </span>
                      {isOverdue && <span className="badge badge-high">OVERDUE</span>}
                    </div>

                    <h3
                      style={{
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        color: '#0f172a',
                        textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                      }}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p style={{ fontSize: '0.825rem', color: '#475569', marginTop: '0.25rem' }}>{task.description}</p>
                    )}

                    {/* Progress Bar & Details */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        marginTop: '0.75rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#64748b' }}>
                        <Calendar size={13} />
                        <span>Deadline: {new Date(task.deadline).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#64748b' }}>
                        <Clock size={13} />
                        <span>
                          {formatDurationMinutes(task.actualMinutes || 0)} / {formatDurationMinutes(task.estimatedMinutes)}
                        </span>
                      </div>

                      <div style={{ width: '120px', height: '6px', background: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${progressPct}%`,
                            height: '100%',
                            background: progressPct >= 100 ? '#10b981' : '#4f46e5',
                            transition: 'width 0.3s ease',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                    {task.status !== 'completed' && (
                      <>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => startFocusOnTask(task)}
                          title="Open focus room with this task"
                        >
                          <Play size={13} fill="#4f46e5" color="#4f46e5" />
                          <span>Focus</span>
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => openRescheduleModal(task)}
                          title="Adaptive Reschedule: Overrun or remaining effort adjustment"
                        >
                          <RotateCcw size={13} />
                          <span>Adjust</span>
                        </button>
                      </>
                    )}

                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        const newStatus: TaskStatus = task.status === 'completed' ? 'pending' : 'completed';
                        saveTask({
                          ...task,
                          status: newStatus,
                          completedAt: newStatus === 'completed' ? Date.now() : undefined,
                        });
                      }}
                      title={task.status === 'completed' ? 'Mark Pending' : 'Mark Completed'}
                    >
                      <CheckCircle2 size={16} color={task.status === 'completed' ? '#10b981' : '#94a3b8'} />
                    </button>

                    <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(task)} title="Edit task">
                      <Edit3 size={15} />
                    </button>

                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ color: '#ef4444' }}
                      onClick={() => {
                        if (window.confirm(`Delete "${task.title}"?`)) {
                          deleteTask(task.id);
                        }
                      }}
                      title="Delete task"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Task Creation / Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingTask ? 'Edit Task' : 'Create New Academic Task'}>
        <form onSubmit={handleFormSubmit}>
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
              placeholder="Specific assignment requirements, test cases, or notes..."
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

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
