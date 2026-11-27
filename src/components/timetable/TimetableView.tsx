import React, { useState } from 'react';
import { Plus, Trash2, Edit3, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TimetableEntry, DayOfWeek } from '../../types';
import { Modal } from '../common/Modal';
import { DAY_NAMES, formatTime12h } from '../../utils/time';

export const TimetableView: React.FC = () => {
  const { timetable, courses, saveTimetableEntry, deleteTimetableEntry } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntry | null>(null);

  // Form state
  const [courseName, setCourseName] = useState('');
  const [courseColor, setCourseColor] = useState('#4f46e5');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [location, setLocation] = useState('');

  const openAddModal = () => {
    setEditingEntry(null);
    setCourseName(courses[0]?.name || 'Data Structures');
    setCourseColor(courses[0]?.color || '#4f46e5');
    setDayOfWeek(1);
    setStartTime('09:00');
    setEndTime('10:30');
    setLocation('Lecture Hall 1');
    setIsModalOpen(true);
  };

  const openEditModal = (entry: TimetableEntry) => {
    setEditingEntry(entry);
    setCourseName(entry.courseName);
    setCourseColor(entry.color);
    setDayOfWeek(entry.dayOfWeek);
    setStartTime(entry.startTime);
    setEndTime(entry.endTime);
    setLocation(entry.location || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const entry: TimetableEntry = {
      id: editingEntry ? editingEntry.id : `tt-${Date.now()}`,
      courseId: editingEntry ? editingEntry.courseId : `c-${Date.now()}`,
      courseName,
      color: courseColor,
      dayOfWeek,
      startTime,
      endTime,
      location: location.trim() || undefined,
    };
    await saveTimetableEntry(entry);
    setIsModalOpen(false);
  };

  const days: DayOfWeek[] = [1, 2, 3, 4, 5, 6, 0]; // Mon through Sun

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>Weekly College Timetable</h2>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Configure recurring lectures and labs. The intelligent scheduler respects these as unavailable blocked periods.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          <span>Add Class</span>
        </button>
      </div>

      {/* Timetable Weekly Columns */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1rem',
        }}
      >
        {days.map((day) => {
          const dayClasses = timetable
            .filter((t) => t.dayOfWeek === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));

          return (
            <div
              key={day}
              className="card"
              style={{
                background: day === 0 ? '#fcfcfd' : 'white',
                borderTop: day === 0 ? '3px solid #cbd5e1' : '3px solid #6366f1',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '0.75rem',
                  borderBottom: '1px solid #e2e8f0',
                  marginBottom: '0.75rem',
                }}
              >
                <span style={{ fontWeight: 800, fontSize: '0.925rem', color: '#0f172a' }}>{DAY_NAMES[day]}</span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                  {dayClasses.length} {dayClasses.length === 1 ? 'class' : 'classes'}
                </span>
              </div>

              {dayClasses.length === 0 ? (
                <div style={{ padding: '2rem 0', textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem' }}>
                  No classes scheduled
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {dayClasses.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '0.75rem',
                        borderRadius: '8px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderLeft: `4px solid ${item.color || '#4f46e5'}`,
                        position: 'relative',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>{item.courseName}</div>
                          <div style={{ fontSize: '0.75rem', color: '#4f46e5', fontWeight: 600, marginTop: '0.15rem' }}>
                            {formatTime12h(item.startTime)} – {formatTime12h(item.endTime)}
                          </div>
                          {item.location && (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.7rem',
                                color: '#64748b',
                                marginTop: '0.2rem',
                              }}
                            >
                              <MapPin size={11} />
                              <span>{item.location}</span>
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '4px' }}
                            onClick={() => openEditModal(item)}
                            title="Edit class"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '4px', color: '#ef4444' }}
                            onClick={() => {
                              if (window.confirm(`Delete ${item.courseName}?`)) {
                                deleteTimetableEntry(item.id);
                              }
                            }}
                            title="Delete class"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add / Edit Class Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEntry ? 'Edit Class' : 'Add Recurring College Class'}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Subject / Course Name</label>
            <input
              type="text"
              required
              className="form-input"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="e.g. Artificial Intelligence"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Day of Week</label>
              <select
                className="form-select"
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value) as DayOfWeek)}
              >
                <option value={1}>Monday</option>
                <option value={2}>Tuesday</option>
                <option value={3}>Wednesday</option>
                <option value={4}>Thursday</option>
                <option value={5}>Friday</option>
                <option value={6}>Saturday</option>
                <option value={0}>Sunday</option>
              </select>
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

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Start Time</label>
              <input
                type="time"
                required
                className="form-input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Time</label>
              <input
                type="time"
                required
                className="form-input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Classroom / Venue (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Auditorium 2 or Lab 4B"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingEntry ? 'Update Class' : 'Save Class'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
