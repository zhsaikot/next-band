import React from 'react';
import { Check, CloudOff, Clock, Loader2 } from 'lucide-react';

export interface SaveStatusBadgeProps {
  status: 'saved' | 'saving' | 'offline';
}

export const SaveStatusBadge: React.FC<SaveStatusBadgeProps> = ({ status }) => {
  if (status === 'saving') {
    return (
      <span className="nb-save-status nb-save-saving" aria-live="polite">
        <Loader2 size={14} className="nb-spin" aria-hidden="true" />
        Saving...
      </span>
    );
  }
  if (status === 'offline') {
    return (
      <span className="nb-save-status nb-save-offline" aria-live="polite">
        <CloudOff size={14} aria-hidden="true" />
        Offline draft
      </span>
    );
  }
  return (
    <span className="nb-save-status nb-save-saved" aria-live="polite">
      <Check size={14} aria-hidden="true" />
      Saved
    </span>
  );
};

export interface TimerChipProps {
  remainingSeconds: number;
}

export const TimerChip: React.FC<TimerChipProps> = ({ remainingSeconds }) => {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const stateClass =
    safe <= 60 ? 'nb-timer-urgent' : safe <= 300 ? 'nb-timer-warn' : '';

  return (
    <span
      className={['nb-timer', 'nb-tabular', stateClass].filter(Boolean).join(' ')}
      role="timer"
      aria-label={`Time remaining: ${mins} minutes`}
    >
      <Clock size={15} aria-hidden="true" />
      {formatted}
    </span>
  );
};

export interface QuestionNavItem {
  id: string;
  position: number;
  answered: boolean;
  flagged: boolean;
}

export interface QuestionNavGridProps {
  items: QuestionNavItem[];
  currentQuestionId: string;
  onSelect: (id: string) => void;
}

export const QuestionNavGrid: React.FC<QuestionNavGridProps> = ({
  items,
  currentQuestionId,
  onSelect,
}) => (
  <nav className="nb-qnav" aria-label="Question navigator">
    {items.map((item) => {
      const isCurrent = item.id === currentQuestionId;
      const classes = [
        'nb-qnav-pill',
        'nb-tabular',
        item.answered ? 'nb-qnav-answered' : '',
        isCurrent ? 'nb-qnav-current' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const stateText = [
        `Question ${item.position}`,
        item.answered ? 'answered' : 'unanswered',
        item.flagged ? 'flagged for review' : '',
      ]
        .filter(Boolean)
        .join(', ');

      return (
        <button
          key={item.id}
          type="button"
          className={classes}
          onClick={() => onSelect(item.id)}
          aria-current={isCurrent ? 'step' : undefined}
          aria-label={stateText}
        >
          {item.position}
          {item.flagged && <span className="nb-qnav-flag-dot" aria-hidden="true" />}
        </button>
      );
    })}
  </nav>
);
