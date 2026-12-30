import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ERROR_TAG_LABELS, isDueToday, type ErrorTag } from '@nextband/domain';
import { Badge, BilingualBlock, Button, Card, EmptyState, SegmentedControl } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { getSet, isMockSet, setRoute } from '../../fixtures/contentBank.ts';
import { firstAttempts } from '../../app/training.ts';
import { useAppStore } from '../../app/store.tsx';

export const ResultsPage: React.FC = () => {
  const { attemptId } = useParams();
  const navigate=useNavigate();
  const { attempts, reviewItems, updateReviewTag, showBn, profile, updateProfile,fullMockSessions } = useAppStore();

  // BUG #3 FIX: Strictly match attemptId — NEVER fall back to an unrelated recent attempt!
  const attempt = attemptId ? attempts.find((a) => a.attemptId === attemptId) : undefined;
  const [selectedQId, setSelectedQId] = useState<string>('');

  useEffect(() => {
    if (attempt?.items.length) {
      const firstIncorrect = attempt.items.find((i) => !i.isCorrect);
      setSelectedQId((firstIncorrect ?? attempt.items[0]).questionId);
    }
  }, [attempt?.attemptId]);

  if (!attempt) {
    return (
      <div className="nb-stack-lg" style={{ maxWidth: 640, margin: '0 auto' }}>
        <EmptyState
          icon={<AlertCircle size={26} />}
          title="Result not found"
          description={
            attemptId
              ? `We could not find a saved attempt with ID "${attemptId}". It may have been cleared or the link may be invalid.`
              : 'No attempt ID was provided.'
          }
          action={
            <div className="nb-row" style={{ justifyContent: 'center' }}>
              <Link to="/progress" className="nb-btn nb-btn-primary nb-btn-sm">
                View Progress History
              </Link>
              <Link to="/practice" className="nb-btn nb-btn-secondary nb-btn-sm">
                Open Practice Hub
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const linkedSession=attempt.fullMockSessionId?fullMockSessions[attempt.fullMockSessionId]:undefined;
  if(linkedSession?.status==='active'&&attempt.assessmentStatus!=='interrupted')return <div className="nb-stack-lg" style={{maxWidth:640,margin:'0 auto'}}><Card className="nb-stack"><Badge tone="success"><CheckCircle2 size={15}/> Section saved</Badge><h1>Continue your full mock</h1><p>To keep the four-skill simulation separate from practice, detailed answers and scores are shown when the session finishes or is closed.</p><Link className="nb-btn nb-btn-primary" to={'/mock/session/'+linkedSession.id}>Return to full mock <ArrowRight size={16}/></Link></Card></div>;
  const matchedSet=getSet(attempt.setId);
  const passage=attempt.passageSnapshot??matchedSet?.passage;
  const questionMap=new Map(matchedSet?.questions.map(q=>[q.id,q])??[]);
  const isRetake=!firstAttempts(attempts).some(a=>a.attemptId===attempt.attemptId);

  const selectedItem =
    attempt.items.find((i) => i.questionId === selectedQId) ?? attempt.items[0];
  const selectedQ = questionMap.get(selectedItem.questionId);
  const linkedReview = reviewItems.find(
    (r) => r.questionId === selectedItem.questionId && r.setId === attempt.setId,
  );
  const dueCount = reviewItems.filter((r) => isDueToday(r)).length;

  return (
    <div className="nb-stack-lg">
      <div className="nb-row-between">
        <div className="nb-row" style={{ gap: 10 }}>
          <Link to="/today" className="nb-btn nb-btn-ghost nb-btn-sm">
            <ArrowLeft size={15} /> Today
          </Link>
          {attempt.fullMockSessionId&&<Link to={'/mock/session/'+attempt.fullMockSessionId} className="nb-btn nb-btn-secondary nb-btn-sm">Return to full mock <ArrowRight size={14}/></Link>}
          <Badge tone="primary">
            {attempt.track === 'academic' ? 'Academic' : 'General Training'} · {attempt.skill}
          </Badge>
        </div>
        <SegmentedControl
          ariaLabel="Explanation language"
          value={profile.language === 'en' ? 'en' : 'bilingual'}
          onChange={(v) => updateProfile({ language: v })}
          options={[
            { value: 'bilingual', label: 'EN + BN' },
            { value: 'en', label: 'EN' },
          ]}
        />
      </div>

      {/* Mint Result Summary Banner (Board 09) */}
      <section className="nb-hero-banner" style={{ padding: '22px 28px' }}>
        <div className="nb-row" style={{ gap: 22 }}>
          <div className="nb-stack-sm" style={{ gap: 4 }}>
            <div className="nb-row" style={{ gap: 10 }}>
              <CheckCircle2 size={24} color="var(--nb-success)" />
              <span className="nb-tabular" style={{ fontSize: '1.85rem', fontWeight: 800 }}>
                {attempt.rawScore} / {attempt.totalQuestions} correct
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>
              {attempt.setTitle} · {attempt.assessmentStatus==='interrupted'?'Interrupted / partial result':isRetake?'Retake (revision)':'First completed attempt'} ·{' '}
              {attempt.estimatedBand !== null
                ? `Estimated Band ${attempt.estimatedBand}`
                : attempt.totalQuestions===40?'Original mock · raw score only (not IELTS-calibrated)':'Band not assessed (short assessment)'}
            </p>
          </div>
          <img
            src={attempt.skill === 'listening' ? ASSETS_3D.listening : ASSETS_3D.reading}
            alt=""
            width={76}
            height={76}
            style={{ width: 76, height: 76, objectFit: 'contain' }}
          />
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--nb-muted)' }}>
            Accuracy
          </div>
          <div className="nb-tabular" style={{ fontSize: '2.1rem', fontWeight: 800 }}>
            {attempt.accuracyPercent}%
          </div>
        </div>
      </section>

      {/* 3-Column Evidence Breakdown (Board 09) */}
      <div className="nb-results-grid">
        {/* Left: Question list */}
        <Card className="nb-stack-sm">
          <h3>Questions</h3>
          {attempt.totalQuestions>10?<><p className="nb-full-muted">Select a question to review its evidence.</p><div className="nb-result-questions-grid" role="group" aria-label="Result question navigation">{attempt.items.map(item=><button key={item.questionId} type="button" className={['nb-result-number',item.isCorrect?'correct':item.isSkipped?'skipped':'incorrect',item.questionId===selectedItem.questionId?'selected':''].join(' ')} aria-label={'Question '+item.position+' '+(item.isCorrect?'correct':item.isSkipped?'skipped':'incorrect')} aria-pressed={item.questionId===selectedItem.questionId} onClick={()=>setSelectedQId(item.questionId)}>{item.position}</button>)}</div><div className="nb-result-number-legend"><span>● Correct</span><span>● Review</span><span>● Skipped</span></div></>:attempt.items.map((item) => {
            const active = item.questionId === selectedItem.questionId;
            return (
              <button
                key={item.questionId}
                type="button"
                className={['nb-result-qitem', active ? 'nb-result-qitem-active' : '']
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setSelectedQId(item.questionId)}
              >
                <span className="nb-tabular">Q{item.position}</span>
                {item.isCorrect ? (
                  <Badge tone="success">
                    <CheckCircle2 size={12} /> Correct
                  </Badge>
                ) : (
                  <Badge tone="warning">
                    <XCircle size={12} /> Review
                  </Badge>
                )}
              </button>
            );
          })}
        </Card>

        {/* Center: Explanation & Evidence */}
        <Card className="nb-stack">
          <div className="nb-row-between">
            <h2>Explanation · Q{selectedItem.position}</h2>
            <Badge tone={selectedItem.isCorrect ? 'success' : 'warning'}>
              {selectedItem.isCorrect ? 'Correct' : selectedItem.isSkipped ? 'Skipped' : 'Needs review'}
            </Badge>
          </div>

          <p style={{ fontWeight: 600 }}>{attempt.questionPrompts?.[selectedItem.questionId]??selectedQ?.prompt??"Question "+selectedItem.position}</p>

          <div
            style={{
              padding: 12,
              borderRadius: 'var(--nb-radius-sm)',
              background: selectedItem.isCorrect
                ? 'var(--nb-success-bg)'
                : 'var(--nb-skill-writing-bg)',
            }}
          >
            <div style={{ fontSize: '0.76rem', color: 'var(--nb-muted)', fontWeight: 600 }}>
              Your answer
            </div>
            <strong>{selectedItem.userAnswer || '(blank)'}</strong>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 'var(--nb-radius-sm)',
              background: 'var(--nb-success-bg)',
            }}
          >
            <div style={{ fontSize: '0.76rem', color: 'var(--nb-success)', fontWeight: 600 }}>
              Correct answer
            </div>
            <strong>{selectedItem.acceptedAnswers.join(' / ')}</strong>
          </div>

          <div className="nb-evidence-quote">
            <strong style={{ fontFamily: "'Manrope', sans-serif", fontSize: '0.78rem', display: 'block', marginBottom: 4 }}>
              Evidence · {attempt.skill === 'listening' ? 'Timestamp' : 'Paragraph'} {selectedItem.evidenceParagraph}
            </strong>
            &ldquo;{selectedItem.evidenceQuote}&rdquo;
          </div>

          <BilingualBlock
            en={selectedItem.rationaleEn}
            bn={selectedItem.rationaleBn}
            showBn={showBn}
          />

          {!selectedItem.isCorrect && linkedReview && (
            <div className="nb-row" style={{ gap: 8 }}>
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

          <div className="nb-row">
            <Link to="/review" className="nb-btn nb-btn-secondary nb-btn-sm">
              <RotateCcw size={14} /> Mistake Notebook
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(matchedSet?setRoute(attempt.setId):'/practice')}
            >
              Try again
            </Button>
          </div>
        </Card>

        {/* Right: Review Due & Next Practice */}
        <aside className="nb-stack">
          <Card className="nb-stack-sm">
            <h3>{dueCount} review{dueCount === 1 ? '' : 's'} due</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
              {attempt.assessmentStatus==='interrupted'?'Incorrect attempted answers are queued; unanswered items in a partial test are not.':'Missed items are automatically queued for spaced repetition retry.'}
            </p>
            <Link to="/review" className="nb-btn nb-btn-primary nb-btn-sm" style={{ marginTop: 4 }}>
              Review now <ArrowRight size={14} />
            </Link>
          </Card>

          <Card className="nb-stack-sm" style={{ alignItems: 'center', textAlign: 'center' }}>
            <strong style={{ alignSelf: 'flex-start' }}>Next practice</strong>
            <img
              src={ASSETS_3D.listening}
              alt=""
              width={60}
              height={60}
              style={{ width: 60, height: 60, objectFit: 'contain' }}
            />
            <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Choose fresh material</span>
            <Link to={isMockSet(attempt.setId)?"/mock":"/practice?status=unseen"} className="nb-btn nb-btn-primary nb-btn-sm" style={{ width: '100%' }}>
              Start practice <ArrowRight size={14} />
            </Link>
          </Card>
        </aside>
      </div>
      {attempt.skill === 'listening' && passage && <Card className="nb-stack-sm">
        <h2>Full audio transcript</h2>
        <p style={{fontSize:'.85rem',color:'var(--nb-muted)'}}>Review the recording text after your attempt.</p>
        {attempt.totalQuestions>10?<details className="nb-full-transcript"><summary>Expand the complete transcript ({passage.paragraphs.length} speaker turns)</summary>{passage.paragraphs.map(p=><p key={p.label} className="nb-evidence-quote"><strong>{p.label}</strong> · {p.text}</p>)}</details>:passage.paragraphs.map(p=><p key={p.label} className="nb-evidence-quote"><strong>{p.label}</strong> · {p.text}</p>)}
      </Card>}
    </div>
  );
};
