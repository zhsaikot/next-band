import React, { useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import { countWords } from '@nextband/domain';
import { Badge, Button, Card, SaveStatusBadge, SegmentedControl } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { WRITING_RUBRIC_ITEMS } from '../../fixtures/studiosSlice.ts';
import { TRAINING_WRITING_TASKS } from '../../fixtures/trainingContent.ts';
import { useSearchParams } from 'react-router-dom';
import { useAppStore, type WritingDraftRecord } from '../../app/store.tsx';

export const WritingStudioPage: React.FC = () => {
  const { writingDrafts, saveWritingDraft, logMinutesToday, showBn,profile } = useAppStore();
  const [params,setParams]=useSearchParams();
  const WRITING_TASKS=TRAINING_WRITING_TASKS.filter(t=>t.track==='both'||t.track===profile.track);
  const recommended=WRITING_TASKS.find(t=>!writingDrafts[t.id]?.submitted)??WRITING_TASKS[0];
  const taskId=params.get('task')??recommended.id;
  const [mode, setMode] = useState<'plan' | 'write' | 'review'>('write');

  const task = WRITING_TASKS.find((t) => t.id === taskId) ?? WRITING_TASKS[0];
  const saved = writingDrafts[task.id];

  const [mobilePane, setMobilePane] = useState<'prompt' | 'editor'>('prompt');
  const outline = saved?.outline ?? '';
  const text = saved?.text ?? '';
  const selfChecks = saved?.selfChecks ?? [];
  const submitted = saved?.submitted ?? false;

  // Save each explicit edit, so choosing another task or leaving the page
  // never discards the latest keystrokes and opening a task creates no draft.
  const persist = (patch: Partial<WritingDraftRecord>) => {
    saveWritingDraft({
      taskId: task.id, outline, text, selfChecks, submitted,
      ...patch, updatedAt: new Date().toISOString(),
    });
  };
  const setOutline = (value: string) => persist({ outline: value });
  const setText = (value: string) => persist({ text: value, submitted: false });
  const switchTask = (value: string) => {
    setParams({task:value});
    setMode('write');
    setMobilePane('prompt');
  };

  const words = countWords(text);
  const reachedMin = words >= task.minWords;

  const toggleCheck = (id: string) => {
    persist({ selfChecks: selfChecks.includes(id) ? selfChecks.filter((c) => c !== id) : [...selfChecks, id] });
  };

  const handleSubmit = () => {
    if(!params.has("task"))setParams({task:task.id},{replace:true});
    if (!text.trim()) return;
    persist({ submitted: true });
    setMode('review');
    if (!submitted) logMinutesToday(5,'write:'+task.id);
  };

  return (
    <div className="nb-stack-lg">
      {/* Banner (Board 06) */}
      <section className="nb-hero-banner nb-hero-banner-writing nb-writing-banner" style={{ padding: '20px 26px' }}>
        <div className="nb-stack-sm" style={{ gap: 4 }}>
          <Badge tone="skill-writing" style={{ alignSelf: 'flex-start' }}>
            Writing Studio · Self-review mode
          </Badge>
          <h1 style={{ fontSize: '1.5rem' }}>Improve your writing skills</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>
            Plan, draft with live word count, and check against the 4 IELTS criteria. No fake
            automated band score.
          </p>
        </div>
        <img src={ASSETS_3D.writing} alt="" width={100} height={100} className="nb-hero-art-sm" />
      </section>

      <div className="nb-writing-mobile-nav">
        <SegmentedControl
          ariaLabel="Writing workspace pane"
          value={mobilePane}
          onChange={setMobilePane}
          options={[{ value: 'prompt', label: 'Task prompt' }, { value: 'editor', label: 'Write & review' }]}
        />
      </div>
      <div className="nb-grid-2 nb-writing-workspace" data-pane={mobilePane} style={{ alignItems: 'start' }}>
        {/* Left: Prompt & Original SVG Chart */}
        <Card className="nb-stack nb-writing-prompt">
          <div className="nb-row-between">
            <select
              className="nb-text-input"
              style={{ flex: 1, minWidth: 0, maxWidth: '100%', minHeight: 38, padding: '4px 10px', fontWeight: 600 }}
              value={task.id}
              onChange={(e) => switchTask(e.target.value)}
              aria-label="Select writing task"
            >
              {WRITING_TASKS.map((t) => (
                <option key={t.id} value={t.id}>
                  {writingDrafts[t.id]?.submitted?"Seen · ":"New · "}{t.label} — {t.title}
                </option>
              ))}
            </select>
            <Badge tone="neutral" className="nb-tabular">
              {task.timeMinutes} min
            </Badge>
          </div>

          <h2>{task.title}</h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--nb-ink-secondary)' }}>{task.prompt}</p>

          {task.chartData && (
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--nb-radius-md)',
                background: 'var(--nb-surface-muted)',
              }}
            >
              <svg viewBox="0 0 360 175" width="100%" role="img" aria-label="Bar chart comparing public bus versus walk and cycle share across three districts">
                {[0, 25, 50, 75, 100].map((v) => {
                  const y = 140 - (v / 100) * 115;
                  return (
                    <g key={v}>
                      <line x1="36" x2="340" y1={y} y2={y} stroke="var(--nb-border)" strokeWidth="1" />
                      <text x="28" y={y + 4} textAnchor="end" fontSize="10" fill="var(--nb-muted)">
                        {v}
                      </text>
                    </g>
                  );
                })}
                {task.chartData.map((d, idx) => {
                  const baseX = 64 + idx * 96;
                  const hA = (d.a / 100) * 115;
                  const hB = (d.b / 100) * 115;
                  return (
                    <g key={d.category}>
                      <rect x={baseX} y={140 - hA} width="26" height={hA} rx="4" fill="#2563EB" />
                      <rect x={baseX + 30} y={140 - hB} width="26" height={hB} rx="4" fill="#7CC0FA" />
                      <text x={baseX + 28} y="158" textAnchor="middle" fontSize="11" fill="var(--nb-ink)">
                        {d.category}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="nb-row" style={{ justifyContent: 'center', gap: 16, fontSize: '0.78rem', marginTop: 4 }}>
                <span className="nb-row" style={{ gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: '#2563EB', display: 'inline-block' }} />
                  Public Bus (%)
                </span>
                <span className="nb-row" style={{ gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: '#7CC0FA', display: 'inline-block' }} />
                  Walk / Cycle (%)
                </span>
              </div>
            </div>
          )}

          {showBn && (
            <p className="nb-bilingual-bn nb-bn" lang="bn" style={{ fontSize: '0.88rem' }}>
              {task.instructionBn}
            </p>
          )}

          <div className="nb-row" style={{ fontSize: '0.82rem', color: 'var(--nb-muted)', gap: 16 }}>
            <span className="nb-tabular">{task.minWords} words min.</span>
            <span>{task.label}</span>
          </div>
          <Button className="nb-writing-mobile-start" variant="primary" onClick={() => setMobilePane('editor')}>Start writing</Button>
        </Card>

        {/* Right: Plan / Write / Review Editor */}
        <Card className="nb-stack nb-writing-editor">
          <div className="nb-writing-editor-title">
            <h2>{task.label}</h2>
            <p>{task.title}</p>
          </div>
          <div className="nb-row-between">
            <SegmentedControl
              ariaLabel="Writing studio tab"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'plan', label: 'Plan' },
                { value: 'write', label: 'Write' },
                { value: 'review', label: 'Review' },
              ]}
            />
            {saved && <SaveStatusBadge status="saved" />}
          </div>

          {mode === 'plan' && (
            <div className="nb-stack-sm">
              <label htmlFor="nb-outline" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                Planning outline (optional)
              </label>
              <textarea
                id="nb-outline"
                className="nb-textarea"
                placeholder="Jot down your overview/position and 2 main body ideas..."
                value={outline}
                onChange={(e) => setOutline(e.target.value)}
              />
            </div>
          )}

          {mode === 'write' && (
            <div className="nb-stack">
              <textarea
                className="nb-textarea"
                style={{ minHeight: 300 }}
                placeholder="Begin writing your response here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-label="Writing response editor"
              />
              <div className="nb-row-between">
                <span
                  className="nb-tabular"
                  style={{
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    color: reachedMin ? 'var(--nb-success)' : 'var(--nb-muted)',
                  }}
                >
                  {words} / {task.minWords} words
                  {reachedMin ? ' ✓' : ''}
                </span>
                <Button variant="primary" size="sm" onClick={handleSubmit} disabled={!text.trim()}>
                  Submit for self-review
                </Button>
              </div>
            </div>
          )}

          {mode === 'review' && (
            <div className="nb-stack">
              <Badge tone="neutral" style={{ alignSelf: 'flex-start' }}>
                <FileText size={13} /> Self-review checklist (Not an official band score)
              </Badge>

              <div className="nb-stack-sm" style={{ gap: 8 }}>
                {WRITING_RUBRIC_ITEMS.map((item) => {
                  const checked = selfChecks.includes(item.id);
                  return (
                    <label key={item.id} className="nb-option-row">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCheck(item.id)}
                        style={{ marginTop: 3 }}
                      />
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>
                          {item.label}
                        </strong>
                        <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                          {item.note}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="nb-stack-sm" style={{ paddingTop: 6 }}>
                <div className="nb-row-between">
                  <h3>Original practice exemplar</h3>
                  {submitted && (
                    <Badge tone="success">
                      <CheckCircle2 size={12} /> Submitted
                    </Badge>
                  )}
                </div>
                <p className="nb-disclaimer">{task.modelAnswerNote}</p>
                <div
                  className="nb-evidence-quote"
                  style={{ whiteSpace: 'pre-line', fontSize: '0.88rem' }}
                >
                  {task.modelAnswer}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
