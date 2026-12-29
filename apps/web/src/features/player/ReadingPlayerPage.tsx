import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Flag, Minus, Plus, Send } from 'lucide-react';
import { countWords, gradeAttempt, type PracticeSet } from '@nextband/domain';
import {
  Badge,
  Button,
  QuestionNavGrid,
  SaveStatusBadge,
  SegmentedControl,
  TimerChip,
} from '@nextband/ui';
import { ALL_READING_SETS } from '../../fixtures/readingBank.ts';
import { isMockSet } from '../../fixtures/contentBank.ts';
import { useAppStore } from '../../app/store.tsx';

export const ReadingPlayerPage: React.FC = () => {
  const {setId}=useParams();
  const set=ALL_READING_SETS.find(s=>s.id===setId);
  return set?<ReadingDrill key={set.id} set={set}/>:<main className="nb-stack" style={{padding:24}}><h1>Practice set not found</h1><Link to="/practice">Return to practice</Link></main>;
};
function ReadingDrill({set}:{set:PracticeSet}){
  const navigate = useNavigate();
  const { readingDrafts, saveDraft, recordAttempt, profile, updateProfile,markSetSeen,attempts } = useAppStore();
  const activeDraft=readingDrafts[set.id];
  const miniMock=isMockSet(set.id);
  const retake=attempts.some(a=>a.setId===set.id);
  useEffect(()=>markSetSeen(set.id),[set.id,markSetSeen]);

  const isResuming = activeDraft?.setId === set.id;
  const [responses, setResponses] = useState<Record<string, string>>(
    isResuming ? activeDraft!.responses : {},
  );
  const [flaggedIds, setFlaggedIds] = useState<string[]>(
    isResuming ? activeDraft!.flaggedIds : [],
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(
    isResuming ? activeDraft!.elapsedSeconds : 0,
  );
  const [currentQId, setCurrentQId] = useState<string>(set.questions[0].id);
  const [mobilePane, setMobilePane] = useState<'passage' | 'questions'>('passage');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline'>('saved');

  // Keep latest mutable state in refs so exit/unmount/beforeunload flush NEVER loses answers
  const draftStateRef = useRef({ responses, flaggedIds, elapsedSeconds });
  const submittedRef = useRef(false);
  const debounceTimerRef = useRef<number | null>(null);
  const questionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    draftStateRef.current = { responses, flaggedIds, elapsedSeconds };
  }, [responses, flaggedIds, elapsedSeconds]);

  const flushDraftNow = () => {
    if (submittedRef.current) return;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    const snap = draftStateRef.current;
    saveDraft({
      setId: set.id,
      responses: snap.responses,
      flaggedIds: snap.flaggedIds,
      elapsedSeconds: snap.elapsedSeconds,
      updatedAt: new Date().toISOString(),
    });
    setSaveStatus(navigator.onLine ? 'saved' : 'offline');
  };

  // Monotonic elapsed timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Debounced autosave while editing
  useEffect(() => {
    if (submittedRef.current) return;
    setSaveStatus('saving');
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      flushDraftNow();
    }, 400);
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responses, flaggedIds]);

  // BUG #1 FIX: Flush pending draft synchronously on unmount & tab unload
  useEffect(() => {
    const onBeforeUnload = () => flushDraftNow();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      flushDraftNow();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExit = () => {
    flushDraftNow();
    navigate('/practice');
  };

  const setAnswer = (qId: string, value: string) => {
    setResponses((prev) => {
      const next = { ...prev, [qId]: value };
      draftStateRef.current = { ...draftStateRef.current, responses: next };
      return next;
    });
  };

  const toggleFlag = (qId: string) => {
    setFlaggedIds((prev) => {
      const next = prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId];
      draftStateRef.current = { ...draftStateRef.current, flaggedIds: next };
      return next;
    });
  };

  const jumpToQuestion = (qId: string) => {
    setCurrentQId(qId);
    setMobilePane('questions');
    window.setTimeout(() => {
      questionRefs.current[qId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleSubmit = () => {
    if(submittedRef.current)return;
    submittedRef.current = true;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    const snap = draftStateRef.current;
    const attemptId = `att-${Date.now()}`;
    const result = gradeAttempt(set, snap.responses, snap.elapsedSeconds, attemptId);
    recordAttempt(result);
    navigate(`/results/${attemptId}`);
  };

  const adjustZoom = (delta: number) => {
    const next = Math.min(1.3, Math.max(0.9, Number((profile.textScale + delta).toFixed(2))));
    updateProfile({ textScale: next });
  };

  const answeredCount = set.questions.filter((q) => (responses[q.id] ?? '').trim().length > 0).length;
  const remainingSeconds = Math.max(0, set.timeLimitSeconds - elapsedSeconds);
  useEffect(()=>{if(miniMock&&remainingSeconds===0)handleSubmit();},[miniMock,remainingSeconds]);

  return (
    <div className="nb-exam-shell">
      {/* Crisp, distraction-free plain exam top bar (Board 04) */}
      <header className="nb-exam-header">
        <div className="nb-row" style={{ gap: 10 }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleExit}
            aria-label="Save draft and exit to Practice Hub"
          >
            <ArrowLeft size={16} />
            <span>Exit</span>
          </Button>
          <span style={{ fontWeight: 700, fontSize: '0.96rem' }}>{miniMock?'Timed mini mock':'Reading practice'}</span>
          <Badge tone="primary">{retake?'Retake':miniMock?'Mini mock':'Practice'}</Badge>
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
            <Badge tone="primary" style={{ marginBottom: 10 }}>
              Passage
            </Badge>
            <h1 style={{ marginBottom: 6 }}>{set.passage.title}</h1>
            <p style={{ fontSize: '0.84rem', color: 'var(--nb-muted)', marginBottom: 22 }}>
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
                    borderColor: currentQId === q.id ? 'var(--nb-primary)' : 'var(--nb-border)',
                  }}
                >
                  <div className="nb-row-between">
                    <div className="nb-row" style={{ gap: 8 }}>
                      <Badge tone="primary" className="nb-tabular">
                        Q{q.position} of {set.questions.length}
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
                    <div className="nb-stack-sm" role="radiogroup" aria-label={`Question ${q.position} options`}>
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
                    <div className="nb-stack-sm">
                      <input
                        type="text"
                        className="nb-text-input"
                        placeholder="Type your answer from the passage..."
                        value={value}
                        onChange={(e) => setAnswer(q.id, e.target.value)}
                        aria-label={`Answer for question ${q.position}`}
                      />
                      <span
                        style={{
                          fontSize: '0.8rem',
                          color: overLimit ? 'var(--nb-danger)' : 'var(--nb-muted)',
                        }}
                      >
                        {overLimit
                          ? `Too many words (${words}/${q.maxWords} max)`
                          : `Words: ${words}${q.maxWords ? ` / ${q.maxWords} max` : ''}`}
                      </span>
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
            <Send size={15} /> Submit
          </Button>
        </div>
      </footer>
    </div>
  );
};
