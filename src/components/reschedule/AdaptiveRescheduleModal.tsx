import React, { useState, useMemo } from 'react';
import { RotateCcw, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { generateAdaptiveProposal } from '../../core/rescheduler/adaptiveEngine';
import { formatDateYMD, formatTime12h } from '../../utils/time';

export const AdaptiveRescheduleModal: React.FC = () => {
  const {
    rescheduleTargetTask,
    closeRescheduleModal,
    tasks,
    timetable,
    settings,
    saveTask,
    saveTodaySchedule,
    showToast,
  } = useApp();

  if (!rescheduleTargetTask) return null;

  const [actualMinutes, setActualMinutes] = useState<number>(rescheduleTargetTask.actualMinutes || 0);
  const [revisedEstimate, setRevisedEstimate] = useState<number>(rescheduleTargetTask.estimatedMinutes);

  const todayStr = formatDateYMD(new Date());
  const now = new Date();
  const currentClock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // Generate live proposal preview
  const proposal = useMemo(() => {
    return generateAdaptiveProposal({
      targetTask: rescheduleTargetTask,
      updatedActualMinutes: Number(actualMinutes),
      revisedEstimatedMinutes: Number(revisedEstimate),
      targetDate: todayStr,
      currentTimeString: currentClock,
      timetable,
      tasks,
      settings,
    });
  }, [rescheduleTargetTask, actualMinutes, revisedEstimate, todayStr, currentClock, timetable, tasks, settings]);

  const handleApplyProposal = async () => {
    // 1. Save updated task state
    await saveTask(proposal.targetTask);

    // 2. Commit updated proposed schedule to today
    await saveTodaySchedule(proposal.proposedBlocks);

    showToast('Adaptive schedule applied and saved to storage.');
    closeRescheduleModal();
  };

  return (
    <Modal isOpen={true} onClose={closeRescheduleModal} title="Adaptive Rescheduling Engine" maxWidth="640px">
      <div>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
          Adjust your actual time spent or total required workload. Weekwise dynamically recalculates free intervals and
          re-sequences subsequent study blocks without overwriting your manual timetable.
        </p>

        {/* Task Title Banner */}
        <div
          style={{
            padding: '0.85rem',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            borderLeft: `4px solid ${rescheduleTargetTask.courseColor || '#4f46e5'}`,
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: rescheduleTargetTask.courseColor || '#4f46e5' }}>
            {rescheduleTargetTask.courseName}
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{rescheduleTargetTask.title}</div>
        </div>

        {/* Form Inputs */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Actual Minutes Spent So Far</label>
            <input
              type="number"
              min={0}
              max={600}
              step={15}
              className="form-input"
              value={actualMinutes}
              onChange={(e) => setActualMinutes(Number(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Total Workload Required (Minutes)</label>
            <input
              type="number"
              min={15}
              max={600}
              step={15}
              className="form-input"
              value={revisedEstimate}
              onChange={(e) => setRevisedEstimate(Number(e.target.value))}
            />
          </div>
        </div>

        {/* Impact Summary Callout */}
        <div
          style={{
            padding: '1rem',
            background: proposal.remainingMinutesRequired === 0 ? '#ecfdf5' : '#eff6ff',
            border: '1px solid',
            borderColor: proposal.remainingMinutesRequired === 0 ? '#a7f3d0' : '#bfdbfe',
            borderRadius: '10px',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            {proposal.remainingMinutesRequired === 0 ? (
              <CheckCircle2 size={16} color="#059669" />
            ) : (
              <RotateCcw size={16} color="#2563eb" />
            )}
            <span
              style={{
                fontSize: '0.85rem',
                fontWeight: 700,
                color: proposal.remainingMinutesRequired === 0 ? '#065f46' : '#1e40af',
              }}
            >
              Proposed Schedule Impact
            </span>
          </div>
          <p
            style={{
              fontSize: '0.8rem',
              color: proposal.remainingMinutesRequired === 0 ? '#047857' : '#1e3a8a',
            }}
          >
            {proposal.summary}
          </p>
          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
            Remaining Work: <strong>{proposal.remainingMinutesRequired}m</strong> • Displaced Tasks:{' '}
            <strong>{proposal.displacedTaskCount}</strong>
          </div>
        </div>

        {/* Proposed Schedule Preview (Chronological) */}
        <div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
            Updated Timeline Preview
          </h4>
          <div style={{ maxHeight: '160px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {proposal.proposedBlocks.map((b) => (
              <div
                key={b.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.45rem 0.75rem',
                  borderRadius: '6px',
                  background: b.taskId === rescheduleTargetTask.id ? '#eef2ff' : '#f8fafc',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.775rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>
                    {formatTime12h(b.startTime)} – {formatTime12h(b.endTime)}
                  </span>
                  <span style={{ color: '#475569' }}>{b.title}</span>
                </div>
                <span style={{ fontWeight: 600, color: '#64748b' }}>{b.durationMinutes}m</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={closeRescheduleModal}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleApplyProposal}>
            <CheckCircle2 size={16} />
            <span>Apply Updated Schedule</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
