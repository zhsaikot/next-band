import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, FileText } from 'lucide-react';
import { Badge, Card } from '@nextband/ui';
import { ORIGINAL_READING_PRACTICE_SET } from '../../fixtures/readingSlice.ts';
import { useAppStore } from '../../app/store.tsx';

export const PracticeHubPage: React.FC = () => {
  const { attempts, activeDraft } = useAppStore();
  const deltaAttempts = attempts.filter((a) => a.setId === ORIGINAL_READING_PRACTICE_SET.id);
  const hasDraft = activeDraft?.setId === ORIGINAL_READING_PRACTICE_SET.id;

  return (
    <div className="nb-stack-lg">
      <div className="nb-stack" style={{ gap: 6 }}>
        <h1>Practice Hub</h1>
        <p style={{ color: 'var(--nb-muted)' }}>
          Short skill drills and computer-style timed practice. Seen items are clearly marked so
          you never confuse familiarity with fresh readiness.
        </p>
      </div>

      <div className="nb-grid-2">
        <Card className="nb-stack">
          <div className="nb-row-between">
            <Badge tone="skill-reading">Reading · Academic</Badge>
            <div className="nb-row" style={{ gap: 6 }}>
              {deltaAttempts.length > 0 ? (
                <Badge tone="info">
                  <CheckCircle2 size={12} /> Seen ({deltaAttempts.length}×)
                </Badge>
              ) : (
                <Badge tone="success">Unseen</Badge>
              )}
              <Badge tone="neutral" className="nb-tabular">
                <Clock size={12} /> {ORIGINAL_READING_PRACTICE_SET.estimatedMinutes}m
              </Badge>
            </div>
          </div>

          <div className="nb-stack" style={{ gap: 4 }}>
            <h3>{ORIGINAL_READING_PRACTICE_SET.title}</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--nb-muted)' }}>
              5 questions · T/F/NG, Multiple Choice &amp; Short Answer (2-word limit) · Split-pane player
            </p>
          </div>

          <div className="nb-row">
            <Link
              to={`/practice/${ORIGINAL_READING_PRACTICE_SET.id}`}
              className="nb-btn nb-btn-primary nb-btn-sm"
            >
              {hasDraft ? 'Resume Saved Draft' : 'Start Practice Set'}
              <ArrowRight size={14} />
            </Link>
            {deltaAttempts[0] && (
              <Link
                to={`/results/${deltaAttempts[0].attemptId}`}
                className="nb-btn nb-btn-secondary nb-btn-sm"
              >
                Last Result ({deltaAttempts[0].rawScore}/{deltaAttempts[0].totalQuestions})
              </Link>
            )}
          </div>
        </Card>

        <Card tone="muted" className="nb-stack">
          <div className="nb-row-between">
            <Badge tone="neutral">Upcoming Phases</Badge>
            <Badge tone="neutral">Roadmap</Badge>
          </div>
          <div className="nb-row" style={{ gap: 10 }}>
            <FileText size={20} color="var(--nb-primary)" />
            <h3>Full L/R Timed Mocks, Writing &amp; Speaking Studios</h3>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--nb-muted)' }}>
            Phase 3 unlocks 40-question computer-style Listening/Reading mocks with preflight audio
            check. Phase 4 adds Writing word-count/outline studio and local-first Speaking recorder.
          </p>
        </Card>
      </div>
    </div>
  );
};
