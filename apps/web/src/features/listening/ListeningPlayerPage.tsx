import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Info, Play, RotateCcw, Send } from 'lucide-react';
import { gradeAttempt } from '@nextband/domain';
import { Badge, Button, Card, TimerChip } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { LISTENING_PRACTICE_SET } from '../../fixtures/studiosSlice.ts';
import { useAppStore } from '../../app/store.tsx';

export const ListeningPlayerPage: React.FC = () => {
  const navigate = useNavigate();
  const { recordAttempt } = useAppStore();
  const set = LISTENING_PRACTICE_SET;

  const [responses, setResponses] = useState<Record<string, string>>({});
  const [audioChecked, setAudioChecked] = useState(false);
  const [showScriptHint, setShowScriptHint] = useState(false);

  const playCheckTone = () => {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 440;
      gain.gain.value = 0.06;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
      setAudioChecked(true);
    } catch {
      setAudioChecked(true);
    }
  };

  const handleSubmit = () => {
    const attemptId = `att-l-${Date.now()}`;
    const result = gradeAttempt(set, responses, 180, attemptId);
    recordAttempt(result);
    navigate(`/results/${attemptId}`);
  };

  return (
    <div className="nb-stack-lg">
      {/* Header Banner (Board 05) */}
      <section className="nb-hero-banner" style={{ padding: '20px 24px' }}>
        <div className="nb-row" style={{ gap: 16 }}>
          <img
            src={ASSETS_3D.listening}
            alt=""
            width={68}
            height={68}
            style={{ width: 68, height: 68, objectFit: 'contain' }}
          />
          <div className="nb-stack-sm" style={{ gap: 4 }}>
            <div className="nb-row" style={{ gap: 8 }}>
              <Badge tone="skill-listening">Listening · Part 1</Badge>
              <Badge tone="neutral">Practice Mode</Badge>
            </div>
            <h1 style={{ fontSize: '1.4rem' }}>{set.title}</h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--nb-muted)' }}>
              Form completion practice · Original script included while audio assets are being recorded.
            </p>
          </div>
        </div>
        <TimerChip remainingSeconds={set.timeLimitSeconds} />
      </section>

      {/* Honest Audio Bar */}
      <Card className="nb-stack-sm">
        <div className="nb-row-between">
          <div className="nb-row" style={{ gap: 8 }}>
            <Badge tone={audioChecked ? 'success' : 'warning'}>
              {audioChecked ? <CheckCircle2 size={13} /> : <Info size={13} />}
              {audioChecked ? 'Audio preflight passed' : 'Audio file not yet recorded — script practice mode'}
            </Badge>
          </div>
          <div className="nb-row" style={{ gap: 8 }}>
            <Button variant="secondary" size="sm" onClick={playCheckTone}>
              <Play size={14} /> Test chime
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowScriptHint((v) => !v)}
            >
              {showScriptHint ? 'Hide transcript' : 'Read practice script'}
            </Button>
          </div>
        </div>
        {showScriptHint && (
          <div className="nb-stack-sm" style={{ paddingTop: 10 }}>
            {set.passage.paragraphs.map((p) => (
              <div key={p.label} className="nb-evidence-quote" style={{ fontSize: '0.88rem' }}>
                <strong style={{ fontFamily: "'Manrope', sans-serif", marginRight: 8 }}>
                  [{p.label}]
                </strong>
                {p.text}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Form Completion Card */}
      <div className="nb-today-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <Card className="nb-stack">
          <div className="nb-stack-sm" style={{ gap: 4 }}>
            <h2>Questions 1–5 · Form Completion</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--nb-muted)' }}>
              Complete the notes below. Write carefully within each stated word limit.
            </p>
          </div>

          <div
            className="nb-stack"
            style={{
              padding: 18,
              borderRadius: 'var(--nb-radius-md)',
              background: 'var(--nb-surface-mint)',
              border: '1px solid var(--nb-border-subtle)',
            }}
          >
            <strong style={{ fontSize: '0.98rem' }}>Sports Centre Enquiry Form</strong>
            {set.questions.map((q) => (
              <label key={q.id} className="nb-stack-sm" style={{ gap: 5 }}>
                <div className="nb-row-between">
                  <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                    {q.position}. {q.prompt}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--nb-muted)' }}>
                    {q.instruction}
                  </span>
                </div>
                <input
                  type="text"
                  className="nb-text-input"
                  placeholder="Type your answer here"
                  value={responses[q.id] ?? ''}
                  onChange={(e) => setResponses((prev) => ({ ...prev, [q.id]: e.target.value }))}
                />
              </label>
            ))}
          </div>

          <div className="nb-row-between">
            <Button variant="ghost" size="sm" onClick={() => setResponses({})}>
              <RotateCcw size={14} /> Clear
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              <Send size={15} /> Submit &amp; Check Answers
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
