import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Badge, BilingualBlock, Button, Card, SegmentedControl } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { TRAINING_LESSONS as CATALOG_LESSONS } from '../../fixtures/trainingContent.ts';
import { ORIGINAL_READING_LESSON } from '../../fixtures/readingSlice.ts';
import { useAppStore } from '../../app/store.tsx';

export const LearnHubPage: React.FC = () => {
  const { completedLessonIds, showBn,profile } = useAppStore();
  const [skillFilter, setSkillFilter] = useState<'all' | 'reading' | 'listening' | 'writing' | 'speaking'>('all');

  const filtered = CATALOG_LESSONS.filter(l=>(l.track==='both'||l.track===profile.track)&&(skillFilter==='all'||l.skill===skillFilter));

  const skillCards = [
    { id: 'listening' as const, title: 'Listening', img: ASSETS_3D.listening, cls: 'nb-skill-listening-card', desc: 'Details & signposting' },
    { id: 'reading' as const, title: 'Reading', img: ASSETS_3D.reading, cls: 'nb-skill-reading-card', desc: 'Find evidence actively' },
    { id: 'writing' as const, title: 'Writing', img: ASSETS_3D.writing, cls: 'nb-skill-writing-card', desc: 'Plan & structure essays' },
    { id: 'speaking' as const, title: 'Speaking', img: ASSETS_3D.speaking, cls: 'nb-skill-speaking-card', desc: 'Fluency & cue cards' },
  ];

  return (
    <div className="nb-stack-lg">
      <div className="nb-stack-sm" style={{ gap: 4 }}>
        <h1>Learn at your pace</h1>
        <p style={{ color: 'var(--nb-muted)' }}>
          Build the IELTS skills you need, step by step, in natural English and Bangla.
        </p>
      </div>

      {/* Mint Hero Banner */}
      <section className="nb-hero-banner nb-hero-banner-reading">
        <div className="nb-stack" style={{ gap: 10 }}>
          <Badge tone="primary" style={{ alignSelf: 'flex-start' }}>
            IELTS Preparation
          </Badge>
          <h2 style={{ fontSize: '1.45rem' }}>A clear learning path for IELTS</h2>
          <p style={{ color: 'var(--nb-muted)', maxWidth: 460, fontSize: '0.93rem' }}>
            Short strategy lessons linked straight to active recall and evidence-based practice.
          </p>
          <div>
            <Link to="/learn/lesson-r-tfng-01" className="nb-btn nb-btn-primary nb-btn-sm">
              Continue learning <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <img src={ASSETS_3D.reading} alt="" width={140} height={140} className="nb-hero-art-sm" />
      </section>

      {/* 4 Skill Filter Cards */}
      <div className="nb-skill-grid">
        {skillCards.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`nb-skill-card ${s.cls}`}
            style={{
              textAlign: 'left',
              cursor: 'pointer',
              outline: skillFilter === s.id ? '2.5px solid var(--nb-primary)' : 'none',
            }}
            onClick={() => setSkillFilter((prev) => (prev === s.id ? 'all' : s.id))}
          >
            <img src={s.img} alt="" width={58} height={58} className="nb-skill-art" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.98rem' }}>{s.title}</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--nb-muted)' }}>{s.desc}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="nb-row-between">
        <h2>{skillFilter === 'all' ? 'All lessons' : `${skillFilter[0].toUpperCase() + skillFilter.slice(1)} learning path`}</h2>
        {skillFilter !== 'all' && (
          <Button variant="ghost" size="sm" onClick={() => setSkillFilter('all')}>
            Show all skills
          </Button>
        )}
      </div>

      {/* Step-by-step Learning Path List */}
      <div className="nb-stack-sm" style={{ gap: 10 }}>
        {filtered.map((lesson, idx) => {
          const done = completedLessonIds.includes(lesson.id);
          return (
            <Link key={lesson.id} to={`/learn/${lesson.id}`} className="nb-task-item">
              <div className="nb-row" style={{ gap: 14 }}>
                <span
                  className="nb-para-label nb-tabular"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: done ? 'var(--nb-primary)' : 'var(--nb-surface-muted)',
                    color: done ? 'var(--nb-primary-ink)' : 'var(--nb-ink-secondary)',
                    marginTop: 0,
                  }}
                >
                  {done ? <CheckCircle2 size={16} /> : idx + 1}
                </span>
                <div className="nb-stack-sm" style={{ gap: 2 }}>
                  <div className="nb-row" style={{ gap: 8 }}>
                    <strong>{lesson.titleEn}</strong>
                    <Badge tone="neutral" style={{ textTransform: 'capitalize' }}>
                      {lesson.skill}
                    </Badge>
                  </div>
                  {showBn && (
                    <span className="nb-bn" lang="bn" style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
                      {lesson.titleBn}
                    </span>
                  )}
                </div>
              </div>
              <div className="nb-row" style={{ gap: 8 }}>
                <Badge tone="neutral" className="nb-tabular">
                  <Clock size={12} /> {lesson.durationMinutes}m
                </Badge>
                <ArrowRight size={16} color="var(--nb-muted)" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export const LessonDetailPage: React.FC = () => {
  const { lessonId } = useParams();
  const { showBn, completedLessonIds, completeLesson, profile, updateProfile,seenSetIds } = useAppStore();
  const lesson = CATALOG_LESSONS.find((l) => l.id === lessonId) ?? ORIGINAL_READING_LESSON;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const isCompleted = completedLessonIds.includes(lesson.id);

  return (
    <div className="nb-stack-lg" style={{ maxWidth: 800 }}>
      <div className="nb-row-between">
        <Link to="/learn" className="nb-btn nb-btn-ghost nb-btn-sm">
          <ArrowLeft size={15} /> Back to Learn Hub
        </Link>
        <SegmentedControl
          ariaLabel="Explanation language"
          value={profile.language === 'en' ? 'en' : 'bilingual'}
          onChange={(v) => updateProfile({ language: v })}
          options={[
            { value: 'bilingual', label: 'EN + BN' },
            { value: 'en', label: 'EN Only' },
          ]}
        />
      </div>

      <div className="nb-stack-sm" style={{ gap: 8 }}>
        <div className="nb-row" style={{ gap: 8 }}>
          <Badge tone="skill-reading" style={{ textTransform: 'capitalize' }}>
            {lesson.skill} · Lesson
          </Badge>
          <Badge tone="neutral">v{lesson.version}</Badge>
          <Badge tone="neutral" className="nb-tabular">
            {lesson.durationMinutes} min
          </Badge>
        </div>
        <h1>{lesson.titleEn}</h1>
        {showBn && (
          <p className="nb-bn" lang="bn" style={{ fontSize: '1rem', color: 'var(--nb-muted)' }}>
            {lesson.titleBn}
          </p>
        )}
      </div>

      <Card tone="muted" className="nb-stack-sm">
        <h3>Key objective</h3>
        <BilingualBlock en={lesson.objectiveEn} bn={lesson.objectiveBn} showBn={showBn} />
      </Card>

      {lesson.sections.map((section, idx) => (
        <Card key={idx} className="nb-stack">
          <div>
            <h2>{section.headingEn}</h2>
            {showBn && (
              <p className="nb-bn" lang="bn" style={{ color: 'var(--nb-muted)', fontSize: '0.94rem' }}>
                {section.headingBn}
              </p>
            )}
          </div>
          <BilingualBlock en={section.bodyEn} bn={section.bodyBn} showBn={showBn} />
          {section.exampleEn && (
            <div className="nb-evidence-quote" style={{ whiteSpace: 'pre-line' }}>
              {section.exampleEn}
              {showBn && section.exampleNoteBn && (
                <p
                  className="nb-bn"
                  lang="bn"
                  style={{
                    marginTop: 8,
                    fontFamily: "'Noto Sans Bengali', sans-serif",
                    fontSize: '0.88rem',
                    color: 'var(--nb-primary)',
                  }}
                >
                  {section.exampleNoteBn}
                </p>
              )}
            </div>
          )}
        </Card>
      ))}

      {lesson.retrievalChecks.length > 0 && (
        <Card className="nb-stack">
          <h2>Quick retrieval check</h2>
          {lesson.retrievalChecks.map((check) => {
            const chosen = answers[check.id];
            const isCorrect = chosen === check.correctOptionId;
            return (
              <div
                key={check.id}
                className="nb-stack-sm"
                style={{ padding: 14, border: '1px solid var(--nb-border-subtle)', borderRadius: 12 }}
              >
                <p style={{ fontWeight: 600 }}>{check.prompt}</p>
                <div className="nb-row">
                  {check.options.map((opt) => (
                    <Button
                      key={opt.id}
                      variant={chosen === opt.id ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setAnswers((prev) => ({ ...prev, [check.id]: opt.id }))}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
                {chosen && (
                  <div className="nb-stack-sm">
                    <Badge tone={isCorrect ? 'success' : 'danger'} style={{ alignSelf: 'flex-start' }}>
                      {isCorrect ? 'Correct!' : `Answer: ${check.correctOptionId}`}
                    </Badge>
                    <BilingualBlock en={check.explanationEn} bn={check.explanationBn} showBn={showBn} />
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      )}

      <div className="nb-row-between">
        <Button
          variant={isCompleted ? 'secondary' : 'primary'}
          disabled={!isCompleted&&lesson.retrievalChecks.some(c=>answers[c.id]!==c.correctOptionId)}
          onClick={() => completeLesson(lesson.id, lesson.durationMinutes)}
        >
          <CheckCircle2 size={16} />
          {isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}
        </Button>

        {lesson.linkedPracticeSetId && (
          <Link to={profile.track==="academic"&&!seenSetIds.includes(lesson.linkedPracticeSetId)?`/practice/${lesson.linkedPracticeSetId}`:"/practice?skill=reading"} className="nb-btn nb-btn-primary">
            Try practice <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </div>
  );
};
