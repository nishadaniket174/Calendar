import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  Sparkles,
  Timer,
  BarChart3,
  Settings,
  GraduationCap,
} from 'lucide-react';
import { useApp, ActiveTab } from '../../context/AppContext';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const { activeTab, setActiveTab, tasks, settings } = useApp();

  const pendingCount = tasks.filter((t) => t.status !== 'completed').length;

  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    onCloseMobile();
  };

  return (
    <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-icon">
          <GraduationCap size={22} />
        </div>
        <div className="brand-text">
          <h1>Weekwise</h1>
          <p>Plan • Study • Recover</p>
        </div>
      </div>

      <div className="nav-section-title">Academic Main</div>
      <ul className="nav-list">
        <li>
          <button
            className={`nav-item-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleNavClick('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>
        </li>
        <li>
          <button
            className={`nav-item-btn ${activeTab === 'timetable' ? 'active' : ''}`}
            onClick={() => handleNavClick('timetable')}
          >
            <CalendarDays size={18} />
            <span>Timetable</span>
          </button>
        </li>
        <li>
          <button
            className={`nav-item-btn ${activeTab === 'tasks' ? 'active' : ''}`}
            onClick={() => handleNavClick('tasks')}
          >
            <CheckSquare size={18} />
            <span>Assignments & Tasks</span>
            {pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}
          </button>
        </li>
      </ul>

      <div className="nav-section-title" style={{ marginTop: '1.25rem' }}>
        Execution & Intelligence
      </div>
      <ul className="nav-list">
        <li>
          <button
            className={`nav-item-btn ${activeTab === 'scheduler' ? 'active' : ''}`}
            onClick={() => handleNavClick('scheduler')}
          >
            <Sparkles size={18} />
            <span>Daily Scheduler</span>
          </button>
        </li>
        <li>
          <button
            className={`nav-item-btn ${activeTab === 'focus' ? 'active' : ''}`}
            onClick={() => handleNavClick('focus')}
          >
            <Timer size={18} />
            <span>Focus Room</span>
          </button>
        </li>
        <li>
          <button
            className={`nav-item-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => handleNavClick('analytics')}
          >
            <BarChart3 size={18} />
            <span>Analytics</span>
          </button>
        </li>
      </ul>

      <div className="nav-section-title" style={{ marginTop: '1.25rem' }}>
        Preferences
      </div>
      <ul className="nav-list">
        <li>
          <button
            className={`nav-item-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => handleNavClick('settings')}
          >
            <Settings size={18} />
            <span>Settings & Backup</span>
          </button>
        </li>
      </ul>

      <div className="sidebar-footer">
        <div className="student-profile-chip">
          <div className="student-avatar">ST</div>
          <div className="student-meta">
            <div className="student-name">{settings.studentName || 'Student'}</div>
            <div className="student-dept">Local Browser Workspace</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
