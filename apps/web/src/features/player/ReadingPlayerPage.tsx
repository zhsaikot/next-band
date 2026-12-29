import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Flag, Minus, Plus, Send } from 'lucide-react';
import { countWords, gradeAttempt } from '@nextband/domain';
import {
  Badge,
  Button,
  QuestionNavGrid,
  SaveStatusBadge,
  SegmentedControl,
  TimerChip,
} from '@nextband/ui';
import { ORIGINAL_READING_PRACTICE_SET } from '../../fixtures/readingSlice.ts';
import { useAppStore } from '../../app/store.tsx';

export const ReadingPlayerPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeDraft, saveDraft, recordAttempt, profile, updateProfile } = useAppStore();
  const set = ORIGINAL_READING_PRACTICE_SET;

  const isResuming = activeDraft?.setId === set.id;
  const [responses, setResponses] = useState<Record<string, string>>(
    isResuming ? activeDraft.responses : {},
  );
  const [flaggedIds, setFlaggedIds] = useState<string[]>(
    isResuming ? activeDraft.flaggedIds : [],
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(
    isResuming ? activeDraft.elapsedSeconds : 0,
  );
  const [currentQId, setCurrentQId] = useState<string>(set.questions[0].id);
  const [mobilePane, setMobilePane] = useState<'passage' | 'questions'>('passage');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline'>('saved');

  const questionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Monotonic elapsed timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Debounced autosave to localStorage
  useEffect(() => {
    setSaveStatus('saving');
    const timeout = window.setTimeout(() => {
      saveDraft({
        setId: set.id,
        responses,
        flaggedIds,
        elapsedSeconds,
        updatedAt: new Date().toISOString(),
      });
      setSaveStatus(navigator.onLine ? 'saved' : 'offline');
    }, 450);
    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responses, flaggedIds]);

  const setAnswer = (qId: string, value: string) => {
    setResponses((prev) => ({ ...prev, [qId]: value }));
  };

  const toggleFlag = (qId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId],
    );
  };

  const jumpToQuestion = (qId: string) => {
    setCurrentQId(qId);
    setMobilePane('questions');
    window.setTimeout(() => {
      questionRefs.current[qId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleSubmit = () => {
    const attemptId = `att-${Date.now()}`;
    const result = gradeAttempt(set, responses, elapsedSeconds, attemptId);
    recordAttempt(result);
    navigate(`/results/${attemptId}`);
  };

  const adjustZoom = (delta: number) => {
    const next = Math.min(1.3, Math.max(0.9, Number((profile.textScale + delta).toFixed(2))));
    updateProfile({ textScale: next });
  };

  const answeredCount = set.questions.filter((q) => (responses[q.id] ?? '').trim().length > 0).length;
  const remainingSeconds = Math.max(0, set.timeLimitSeconds - elapsedSeconds);

  return (
    <div className="nb-exam-shell">
      {/* Focused Distraction-Free Top Bar */}
      <header className="nb-exam-header">
        <div className="nb-row" style={{ gap: 10 }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/practice')}
            aria-label="Exit to Practice Hub"
          >
            <ArrowLeft size={16} />
            <span>Exit</span>
          </Button>
          <span style={{ fontWeight: 700, fontSize: '0.96rem' }}>{set.title}</span>
          <Badge tone="neutral">Practice Mode</Badge>
        </div>

        <div className="nb-row" style={{ gap: 10 }}>
          <TimerChip remainingSeconds={remainingSeconds} />
          <SaveStatusBadge status={saveStatus} />
          <div className="nb-row" style={{ gap: 2 }} role="group" aria-label="Text zoom">
            <Button variant="ghost" size="sm" onClick={() => adjustZoom(-0.1)} aria-label="Decrease text size">
              <Minus size={14} />
            </Button>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--nb-muted)' }}>
              A
            </span>
            <Button variant="ghost" size="sm" onClick={() => adjustZoom(0.1)} aria-label="Increase text size">
              <Plus size={14} />
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Passage / Questions Toggle */}
      <div className="nb-exam-mobile-toggle">
        <SegmentedControl
          ariaLabel="Switch between reading passage and questions"
          value={mobilePane}
          onChange={setMobilePane}
          options={[
            { value: 'passage', label: 'Passage' },
            { value: 'questions', label: `Questions (${answeredCount}/${set.questions.length})` },
          ]}
        />
      </div>

      {/* Split-Pane Exam Body */}
      <div className="nb-exam-body">
        {/* Left Pane: Passage */}
        <section
          className={[
            'nb-pane',
            'nb-pane-passage',
            mobilePane === 'questions' ? 'nb-pane-hidden-mobile' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label="Reading passage"
        >
          <div style={{ maxWidth: 660 }}>
            <Badge tone="skill-reading" style={{ marginBottom: 10 }}>
              Academic Reading Passage
            </Badge>
            <h1 style={{ marginBottom: 6 }}>{set.passage.title}</h1>
            <p style={{ fontSize: '0.86rem', color: 'var(--nb-muted)', marginBottom: 22 }}>
              {set.passage.subtitle} · {set.passage.sourceNote}
            </p>

            {set.passage.paragraphs.map((p) => (
              <div key={p.label} className="nb-paragraph">
                <span className="nb-para-label" aria-hidden="true">
                  {p.label}
                </span>
                <p className="nb-passage-text">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Right Pane: Questions */}
        <section
          className={['nb-pane', mobilePane === 'passage' ? 'nb-pane-hidden-mobile' : '']
            .filter(Boolean)
            .join(' ')}
          aria-label="Questions"
        >
          <div className="nb-stack-lg" style={{ maxWidth: 620 }}>
            {set.questions.map((q) => {
              const value = responses[q.id] ?? '';
              const flagged = flaggedIds.includes(q.id);
              const words = countWords(value);
              const overLimit = q.maxWords !== undefined && words > q.maxWords;

              return (
                <div
                  key={q.id}
                  ref={(el) => {
                    questionRefs.current[q.id] = el;
                  }}
                  onFocus={() => setCurrentQId(q.id)}
                  onClick={() => setCurrentQId(q.id)}
                  className="nb-card nb-stack"
                  style={{
                    borderColor:
                      currentQId === q.id ? 'var(--nb-accent)' : 'var(--nb-border)',
                  }}
                >
                  <div className="nb-row-between">
                    <div className="nb-row" style={{ gap: 8 }}>
                      <Badge tone="primary" className="nb-tabular">
                        Q{q.position}
                      </Badge>
                      <span style={{ fontSize: '0.8rem', color: 'var(--nb-muted)' }}>
                        {q.instruction}
                      </span>
                    </div>
                    <Button
                      variant={flagged ? 'secondary' : 'ghost'}
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFlag(q.id);
                      }}
                      aria-pressed={flagged}
                      aria-label={`Flag question ${q.position} for review`}
                    >
                      <Flag
                        size={14}
                        color={flagged ? '#D97706' : 'currentColor'}
                        fill={flagged ? '#D97706' : 'none'}
                      />
                      {flagged ? 'Flagged' : 'Flag'}
                    </Button>
                  </div>

                  <p style={{ fontWeight: 600, fontSize: '0.98rem' }}>{q.prompt}</p>

                  {q.options ? (
                    <div className="nb-stack" style={{ gap: 8 }} role="radiogroup" aria-label={`Question ${q.position} options`}>
                      {q.options.map((opt) => {
                        const selected = value === opt.id;
                        return (
                          <label
                            key={opt.id}
                            className={[
                              'nb-option-row',
                              selected ? 'nb-option-selected' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              value={opt.id}
                              checked={selected}
                              onChange={() => setAnswer(q.id, opt.id)}
                              style={{ marginTop: 3 }}
                            />
                            <span>{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="nb-stack" style={{ gap: 6 }}>
                      <input
                        type="text"
                        className="nb-text-input"
                        placeholder="Type your answer from the passage..."
                        value={value}
                        onChange={(e) => setAnswer(q.id, e.target.value)}
                        aria-label={`Answer for question ${q.position}`}
                      />
                      <div className="nb-row-between" style={{ fontSize: '0.8rem' }}>
                        <span style={{ color: overLimit ? 'var(--nb-danger)' : 'var(--nb-muted)' }}>
                          {overLimit
                            ? `Too many words (${words}/${q.maxWords} max)`
                            : `Words: ${words}${q.maxWords ? ` / ${q.maxWords} max` : ''}`}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Question Navigator & Submit Bar */}
      <footer className="nb-exam-footer">
        <QuestionNavGrid
          currentQuestionId={currentQId}
          onSelect={jumpToQuestion}
          items={set.questions.map((q) => ({
            id: q.id,
            position: q.position,
            answered: (responses[q.id] ?? '').trim().length > 0,
            flagged: flaggedIds.includes(q.id),
          }))}
        />

        <div className="nb-row">
          <span className="nb-tabular" style={{ fontSize: '0.85rem', color: 'var(--nb-muted)', fontWeight: 600 }}>
            {answeredCount}/{set.questions.length} answered
          </span>
          <Button variant="primary" onClick={handleSubmit}>
            <Send size={15} /> Submit &amp; See Evidence
          </Button>
        </div>
      </footer>
    </div>
  );
};
