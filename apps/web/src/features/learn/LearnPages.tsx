import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Badge, BilingualBlock, Button, Card, SegmentedControl } from '@nextband/ui';
import { CATALOG_LESSONS, ORIGINAL_READING_LESSON } from '../../fixtures/readingSlice.ts';
import { useAppStore } from '../../app/store.tsx';

export const LearnHubPage: React.FC = () => {
  const { completedLessonIds, showBn } = useAppStore();
  const [skillFilter, setSkillFilter] = useState<'all' | 'reading' | 'listening' | 'writing' | 'speaking'>('all');

  const filtered =
    skillFilter === 'all'
      ? CATALOG_LESSONS
      : CATALOG_LESSONS.filter((l) => l.skill === skillFilter);

  return (
    <div className="nb-stack-lg">
      <div className="nb-stack" style={{ gap: 6 }}>
        <h1>Learn Hub</h1>
        <p style={{ color: 'var(--nb-muted)' }}>
          Short, focused strategy lessons in natural English and Bangla. Every lesson links
          directly to evidence-based practice.
        </p>
      </div>

      <SegmentedControl
        ariaLabel="Filter lessons by skill"
        value={skillFilter}
        onChange={setSkillFilter}
        options={[
          { value: 'all', label: 'All' },
          { value: 'reading', label: 'Reading' },
          { value: 'listening', label: 'Listening' },
          { value: 'writing', label: 'Writing' },
          { value: 'speaking', label: 'Speaking' },
        ]}
      />

      <div className="nb-grid-2">
        {filtered.map((lesson) => {
          const done = completedLessonIds.includes(lesson.id);
          const skillTone = `skill-${lesson.skill}` as
            | 'skill-reading'
            | 'skill-listening'
            | 'skill-writing'
            | 'skill-speaking';

          return (
            <Card key={lesson.id} className="nb-stack">
              <div className="nb-row-between">
                <Badge tone={skillTone} style={{ textTransform: 'capitalize' }}>
                  {lesson.skill}
                </Badge>
                <div className="nb-row" style={{ gap: 6 }}>
                  {done && (
                    <Badge tone="success">
                      <CheckCircle2 size={12} /> Completed
                    </Badge>
                  )}
                  <Badge tone="neutral" className="nb-tabular">
                    <Clock size={12} /> {lesson.durationMinutes}m
                  </Badge>
                </div>
              </div>

              <div className="nb-stack" style={{ gap: 4 }}>
                <h3>{lesson.titleEn}</h3>
                {showBn && (
                  <p className="nb-bn" lang="bn" style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>
                    {lesson.titleBn}
                  </p>
                )}
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--nb-ink-secondary)' }}>
                {lesson.objectiveEn}
              </p>

              <Link
                to={`/learn/${lesson.id}`}
                className="nb-btn nb-btn-secondary nb-btn-sm"
                style={{ alignSelf: 'flex-start', marginTop: 'auto' }}
              >
                {done ? 'Review Lesson' : 'Open Lesson'} <ArrowRight size={14} />
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export const LessonDetailPage: React.FC = () => {
  const { lessonId } = useParams();
  const { showBn, completedLessonIds, completeLesson } = useAppStore();
  const lesson =
    CATALOG_LESSONS.find((l) => l.id === lessonId) ?? ORIGINAL_READING_LESSON;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const isCompleted = completedLessonIds.includes(lesson.id);

  return (
    <div className="nb-stack-lg" style={{ maxWidth: 780 }}>
      <Link to="/learn" className="nb-btn nb-btn-ghost nb-btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={15} /> Back to Learn Hub
      </Link>

      <div className="nb-stack" style={{ gap: 8 }}>
        <div className="nb-row">
          <Badge tone="skill-reading" style={{ textTransform: 'capitalize' }}>
            {lesson.skill}
          </Badge>
          <Badge tone="neutral">v{lesson.version}</Badge>
          <Badge tone="neutral" className="nb-tabular">
            {lesson.durationMinutes} min
          </Badge>
        </div>
        <h1>{lesson.titleEn}</h1>
        {showBn && (
          <p className="nb-bn" lang="bn" style={{ fontSize: '1.02rem', color: 'var(--nb-muted)' }}>
            {lesson.titleBn}
          </p>
        )}
      </div>

      <Card tone="muted" className="nb-stack">
        <h3>Learning Objective</h3>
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
          <h2>Quick Retrieval Check</h2>
          {lesson.retrievalChecks.map((check) => {
            const chosen = answers[check.id];
            const isCorrect = chosen === check.correctOptionId;
            return (
              <div
                key={check.id}
                className="nb-stack"
                style={{ padding: 14, border: '1px solid var(--nb-border)', borderRadius: 12 }}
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
                  <div className="nb-stack" style={{ gap: 6 }}>
                    <Badge
                      tone={isCorrect ? 'success' : 'danger'}
                      style={{ alignSelf: 'flex-start' }}
                    >
                      {isCorrect ? 'Correct!' : `Answer: ${check.correctOptionId}`}
                    </Badge>
                    <BilingualBlock
                      en={check.explanationEn}
                      bn={check.explanationBn}
                      showBn={showBn}
                    />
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
          onClick={() => completeLesson(lesson.id, lesson.durationMinutes)}
        >
          <CheckCircle2 size={16} />
          {isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}
        </Button>

        {lesson.linkedPracticeSetId && (
          <Link
            to={`/practice/${lesson.linkedPracticeSetId}`}
            className="nb-btn nb-btn-primary"
          >
            Practice This Skill <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </div>
  );
};
