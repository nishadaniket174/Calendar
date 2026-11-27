import React from 'react';
import { Menu, Sparkles, Plus, AlertCircle, HardDrive } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface TopBarProps {
  onToggleSidebar: () => void;
  onOpenNewTaskModal: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onToggleSidebar, onOpenNewTaskModal }) => {
  const { isSampleDataLoaded, handleClearAllData, toastMessage } = useApp();

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <button
          className="btn btn-ghost btn-sm"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation drawer"
          style={{ display: 'inline-flex' }}
        >
          <Menu size={20} />
        </button>

        {isSampleDataLoaded && (
          <div className="demo-badge-pill" title="Demo academic data is currently active in your browser.">
            <Sparkles size={14} />
            <span>Sample Data Active</span>
            <button
              onClick={() => {
                if (window.confirm('Clear sample data to start completely blank?')) {
                  handleClearAllData();
                }
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#b45309',
                cursor: 'pointer',
                fontWeight: 700,
                marginLeft: '4px',
                textDecoration: 'underline',
                fontSize: '0.75rem',
              }}
            >
              Clear
            </button>
          </div>
        )}

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#64748b' }}>
          <HardDrive size={13} />
          <span>Local IndexedDB</span>
        </div>
      </div>

      <div className="top-bar-actions">
        {toastMessage && (
          <div
            style={{
              padding: '0.35rem 0.75rem',
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#065f46',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <AlertCircle size={14} />
            <span>{toastMessage}</span>
          </div>
        )}

        <button className="btn btn-primary btn-sm" onClick={onOpenNewTaskModal}>
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
};
