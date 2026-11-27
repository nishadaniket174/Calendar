import React, { useState, useRef } from 'react';
import {
  Settings,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  HardDrive,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserSettings, DayOfWeek } from '../../types';
import { DAY_NAMES } from '../../utils/time';

export const SettingsView: React.FC = () => {
  const {
    settings,
    saveSettings,
    handleSeedDemoData,
    handleClearAllData,
    handleExportBackup,
    handleImportBackup,
    showToast,
  } = useApp();

  const [formSettings, setFormSettings] = useState<UserSettings>(settings);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmitPreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSettings(formSettings);
  };

  const toggleStudyDay = (day: DayOfWeek) => {
    const current = formSettings.activeStudyDays;
    const updated = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort();
    setFormSettings({ ...formSettings, activeStudyDays: updated });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      const res = await handleImportBackup(content);
      if (res.success) {
        showToast('Backup restored successfully!');
      } else {
        alert(res.message);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="page-container" style={{ maxWidth: '960px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>Settings & Data Management</h2>
        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
          Configure scheduling bounds, Pomodoro preferences, and backup or restore your local IndexedDB records.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Study Preferences Card */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Settings size={18} style={{ color: '#4f46e5' }} />
              <span>Scheduling Engine Constraints</span>
            </h3>
          </div>

          <form onSubmit={handleSubmitPreferences}>
            <div className="form-group">
              <label className="form-label">Student Display Name</label>
              <input
                type="text"
                className="form-input"
                value={formSettings.studentName}
                onChange={(e) => setFormSettings({ ...formSettings, studentName: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Daily Study Start Time</label>
                <input
                  type="time"
                  required
                  className="form-input"
                  value={formSettings.studyDayStartTime}
                  onChange={(e) => setFormSettings({ ...formSettings, studyDayStartTime: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Daily Study End Time</label>
                <input
                  type="time"
                  required
                  className="form-input"
                  value={formSettings.studyDayEndTime}
                  onChange={(e) => setFormSettings({ ...formSettings, studyDayEndTime: e.target.value })}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Focus Session Duration (Minutes)</label>
                <input
                  type="number"
                  min={15}
                  max={120}
                  step={5}
                  required
                  className="form-input"
                  value={formSettings.focusSessionMinutes}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, focusSessionMinutes: Number(e.target.value) })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label">Short Break Duration (Minutes)</label>
                <input
                  type="number"
                  min={5}
                  max={30}
                  step={5}
                  required
                  className="form-input"
                  value={formSettings.shortBreakMinutes}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, shortBreakMinutes: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Active Study Days</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.4rem' }}>
                {([1, 2, 3, 4, 5, 6, 0] as DayOfWeek[]).map((day) => {
                  const isChecked = formSettings.activeStudyDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      className={`btn btn-sm ${isChecked ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => toggleStudyDay(day)}
                    >
                      {DAY_NAMES[day]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button type="submit" className="btn btn-primary">
                Save Preferences
              </button>
            </div>
          </form>
        </div>

        {/* Data Persistence, Export & Import */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <HardDrive size={18} style={{ color: '#0284c7' }} />
              <span>Local Storage & Backup Portability</span>
            </h3>
          </div>

          <p style={{ fontSize: '0.825rem', color: '#475569', marginBottom: '1.25rem' }}>
            Weekwise stores all your classes, assignments, schedules, and focus logs strictly inside your browser's
            <strong> IndexedDB</strong>. Your data is private and never leaves your machine. Use the controls below to
            export or import JSON backups across different devices.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <button className="btn btn-secondary" onClick={handleExportBackup}>
              <Download size={16} />
              <span>Export JSON Backup</span>
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => {
                if (fileInputRef.current) fileInputRef.current.click();
              }}
            >
              <Upload size={16} />
              <span>Import JSON Backup</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept=".json"
              onChange={handleFileChange}
            />

            <button
              className="btn btn-secondary"
              onClick={() => {
                if (window.confirm('Reset database and reload sample AI/ML coursework?')) {
                  handleSeedDemoData();
                }
              }}
            >
              <RefreshCw size={16} />
              <span>Reload Sample Data</span>
            </button>

            <button
              className="btn btn-danger"
              onClick={() => {
                if (window.confirm('WARNING: Are you sure you want to permanently delete all local data?')) {
                  handleClearAllData();
                }
              }}
            >
              <Trash2 size={16} />
              <span>Clear All Data</span>
            </button>
          </div>
        </div>

        {/* Technical Architecture Note */}
        <div className="card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>
            Zero-Cloud Architecture Specification
          </h4>
          <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
            This application is built with React 18, TypeScript, and browser-native IndexedDB. It runs completely offline
            without external servers, subscription fees, or cloud databases. Because data is stored locally in the
            browser's sandbox, data does not automatically synchronize across different devices unless exported and
            imported via JSON.
          </p>
        </div>
      </div>
    </div>
  );
};
