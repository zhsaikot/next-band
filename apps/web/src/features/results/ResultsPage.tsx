import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ERROR_TAG_LABELS, type ErrorTag } from '@nextband/domain';
import { Badge, BilingualBlock, Card } from '@nextband/ui';
import { ORIGINAL_READING_PRACTICE_SET } from '../../fixtures/readingSlice.ts';
import { useAppStore } from '../../app/store.tsx';

export const ResultsPage: React.FC = () => {
  const { attemptId } = useParams();
  const { attempts, reviewItems, updateReviewTag, showBn } = useAppStore();

  const attempt = attempts.find((a) => a.attemptId === attemptId) ?? attempts[0];

  if (!attempt) {
    return (
      <Card className="nb-stack">
        <h2>No attempt found yet</h2>
        <p style={{ color: 'var(--nb-muted)' }}>
          Complete the 5-question Reading drill to view bilingual evidence-linked feedback.
        </p>
        <Link to="/practice/reading-delta-01" className="nb-btn nb-btn-primary" style={{ alignSelf: 'flex-start' }}>
          Start Reading Drill
        </Link>
      </Card>
    );
  }

  const questionMap = new Map(ORIGINAL_READING_PRACTICE_SET.questions.map((q) => [q.id, q]));
  const mins = Math.floor(attempt.elapsedSeconds / 60);
  const secs = attempt.elapsedSeconds % 60;

  return (
    <div className="nb-stack-lg">
      <div className="nb-row-between">
        <Link to="/today" className="nb-btn nb-btn-ghost nb-btn-sm">
          <ArrowLeft size={15} /> Back to Today
        </Link>
        <Link to="/review" className="nb-btn nb-btn-secondary nb-btn-sm">
          <RotateCcw size={14} /> Open Mistake Notebook
        </Link>
      </div>

      {/* Honest Score Summary */}
      <Card tone="hero" className="nb-stack">
        <div className="nb-row-between">
          <Badge tone="neutral" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}>
            {attempt.mode === 'practice' ? 'Practice Drill (5 Q)' : 'Full Timed Mock'}
          </Badge>
          <span className="nb-tabular" style={{ fontSize: '0.88rem', opacity: 0.9 }}>
            Time: {mins}m {secs}s
          </span>
        </div>

        <div className="nb-row-between" style={{ alignItems: 'flex-end' }}>
          <div>
            <div className="nb-tabular" style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.1 }}>
              {attempt.rawScore}/{attempt.totalQuestions}
            </div>
            <p style={{ opacity: 0.9, marginTop: 4 }}>
              Accuracy: <strong className="nb-tabular">{attempt.accuracyPercent}%</strong> ·{' '}
              {attempt.setTitle}
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.78rem', opacity: 0.8 }}>Estimated Band</div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
              {attempt.estimatedBand !== null ? `Band ${attempt.estimatedBand}` : 'Not assessed (short drill)'}
            </div>
          </div>
        </div>
      </Card>

      {/* Evidence-Linked Question Breakdown */}
      <div className="nb-stack">
        <h2>Evidence-Linked Review</h2>
        {attempt.items.map((item) => {
          const q = questionMap.get(item.questionId);
          const linkedReview = reviewItems.find(
            (r) => r.questionId === item.questionId && r.setId === attempt.setId,
          );

          return (
            <Card key={item.questionId} className="nb-stack">
              <div className="nb-row-between">
                <div className="nb-row" style={{ gap: 8 }}>
                  <Badge tone="neutral" className="nb-tabular">
                    Q{item.position}
                  </Badge>
                  {item.isCorrect ? (
                    <Badge tone="success">
                      <CheckCircle2 size={13} /> Correct
                    </Badge>
                  ) : item.isSkipped ? (
                    <Badge tone="warning">Skipped</Badge>
                  ) : (
                    <Badge tone="danger">
                      <XCircle size={13} /> Incorrect
                    </Badge>
                  )}
                </div>

                {!item.isCorrect && linkedReview && (
                  <Badge tone="warning">Queued for SRS Retry</Badge>
                )}
              </div>

              <p style={{ fontWeight: 600 }}>{q?.prompt}</p>

              <div className="nb-row" style={{ fontSize: '0.88rem', gap: 16 }}>
                <span>
                  Your answer:{' '}
                  <strong>{item.userAnswer || '(blank)'}</strong>
                </span>
                <span>
                  Accepted:{' '}
                  <strong style={{ color: 'var(--nb-success)' }}>
                    {item.acceptedAnswers.join(' / ')}
                  </strong>
                </span>
              </div>

              <div className="nb-evidence-quote">
                <strong style={{ fontFamily: "'Manrope', sans-serif", fontSize: '0.78rem', display: 'block', marginBottom: 4 }}>
                  Passage Evidence · Paragraph {item.evidenceParagraph}
                </strong>
                &ldquo;{item.evidenceQuote}&rdquo;
              </div>

              <BilingualBlock
                en={item.rationaleEn}
                bn={item.rationaleBn}
                showBn={showBn}
              />

              {showBn && item.distractorNoteBn && (
                <p className="nb-bn" lang="bn" style={{ fontSize: '0.86rem', color: 'var(--nb-warning)' }}>
                  💡 {item.distractorNoteBn}
                </p>
              )}

              {!item.isCorrect && linkedReview && (
                <div className="nb-row" style={{ gap: 8, paddingTop: 6 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--nb-muted)' }}>
                    Error tag:
                  </span>
                  <select
                    className="nb-text-input"
                    style={{ width: 'auto', minHeight: 36, padding: '4px 10px', fontSize: '0.84rem' }}
                    value={linkedReview.errorTag}
                    onChange={(e) => updateReviewTag(linkedReview.id, e.target.value as ErrorTag)}
                  >
                    {(Object.keys(ERROR_TAG_LABELS) as ErrorTag[]).map((tag) => (
                      <option key={tag} value={tag}>
                        {ERROR_TAG_LABELS[tag].en}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
