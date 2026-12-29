import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { buildDailyPlan, isDueToday } from '@nextband/domain';
import { Badge, Card } from '@nextband/ui';
import { useAppStore } from '../../app/store.tsx';

export const TodayPage: React.FC = () => {
  const {
    profile,
    completedLessonIds,
    attempts,
    reviewItems,
    studyMinutesToday,
    showBn,
  } = useAppStore();

  const dueMistakes = reviewItems.filter((item) => isDueToday(item)).length;
  const readingAttempts = attempts.filter((a) => a.skill === 'reading');
  const latestReading = readingAttempts[0];

  const tasks = buildDailyPlan({
    dailyMinutes: profile.dailyMinutes,
    dueReviewCount: dueMistakes,
    completedLessonIds,
    hasReadingAttempt: readingAttempts.length > 0,
  });

  const nextTask = tasks.find((t) => !t.completed) ?? tasks[tasks.length - 1];
  const completedCount = tasks.filter((t) => t.completed).length;

  const dhakaDate = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  return (
    <div className="nb-stack-lg">
      {/* Header */}
      <div className="nb-row-between">
        <div className="nb-stack" style={{ gap: 4 }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--nb-muted)' }}>
            {dhakaDate} · Asia/Dhaka
          </span>
          <h1>Today&apos;s Command Center</h1>
        </div>
        <div className="nb-row" style={{ gap: 8 }}>
          <Badge tone="neutral" className="nb-tabular">
            <Clock size={13} /> {studyMinutesToday}/{profile.dailyMinutes} min today
          </Badge>
          <Badge tone="primary" className="nb-tabular">
            <Flame size={13} /> {studyMinutesToday > 0 ? 'Active today' : 'Ready to start'}
          </Badge>
        </div>
      </div>

      <div className="nb-today-grid">
        {/* Left Main Column */}
        <div className="nb-stack-lg">
          {/* Hero Next Step */}
          <Card tone="hero" className="nb-stack">
            <div className="nb-row-between">
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  opacity: 0.9,
                }}
              >
                <Sparkles size={14} /> Recommended Next Step
              </span>
              <span className="nb-tabular" style={{ fontSize: '0.85rem', fontWeight: 600, opacity: 0.9 }}>
                ~{nextTask.minutes} min
              </span>
            </div>

            <div className="nb-stack" style={{ gap: 6 }}>
              <h2 style={{ fontSize: '1.35rem', color: 'inherit' }}>{nextTask.labelEn}</h2>
              {showBn && (
                <p className="nb-bn" lang="bn" style={{ fontSize: '0.96rem', opacity: 0.92 }}>
                  {nextTask.reasonBn}
                </p>
              )}
            </div>

            <div>
              <Link to={nextTask.route} className="nb-btn nb-btn-inverted">
                {nextTask.completed ? 'Review Again' : 'Start Now'}
                <ArrowRight size={16} />
              </Link>
            </div>
          </Card>

          {/* Daily Study Split */}
          <Card className="nb-stack">
            <div className="nb-row-between">
              <h2>Today&apos;s {profile.dailyMinutes}-Minute Plan</h2>
              <Badge tone="neutral" className="nb-tabular">
                {completedCount}/{tasks.length} done
              </Badge>
            </div>

            <div className="nb-progress-track" aria-hidden="true">
              <div
                className="nb-progress-fill"
                style={{ width: `${(completedCount / tasks.length) * 100}%` }}
              />
            </div>

            <div className="nb-stack" style={{ gap: 10 }}>
              {tasks.map((task) => (
                <Link key={task.id} to={task.route} className="nb-task-item">
                  <div className="nb-stack" style={{ gap: 4 }}>
                    <div className="nb-row" style={{ gap: 8 }}>
                      <CheckCircle2
                        size={17}
                        color={task.completed ? 'var(--nb-success)' : 'var(--nb-subtle)'}
                      />
                      <span
                        style={{
                          fontWeight: 600,
                          textDecoration: task.completed ? 'line-through' : 'none',
                          color: task.completed ? 'var(--nb-muted)' : 'var(--nb-ink)',
                        }}
                      >
                        {task.labelEn}
                      </span>
                    </div>
                    {showBn && (
                      <span
                        className="nb-bn"
                        lang="bn"
                        style={{ fontSize: '0.86rem', color: 'var(--nb-muted)', paddingLeft: 25 }}
                      >
                        {task.labelBn}
                      </span>
                    )}
                  </div>
                  <Badge tone="neutral" className="nb-tabular">
                    {task.minutes}m
                  </Badge>
                </Link>
              ))}
            </div>

            <p className="nb-disclaimer">
              Missed a day? Your plan adjusts gently with zero penalty or lost streak pressure.
            </p>
          </Card>
        </div>

        {/* Right Summary Rail */}
        <div className="nb-stack">
          <Card className="nb-stack">
            <div className="nb-row-between">
              <h3>Due Review Queue</h3>
              <Badge tone={dueMistakes > 0 ? 'warning' : 'success'} className="nb-tabular">
                {dueMistakes} due
              </Badge>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>
              {dueMistakes > 0
                ? 'Errors you queued from Reading practice are ready for spaced retry.'
                : 'No overdue mistake items right now. Complete a drill or review vocabulary.'}
            </p>
            <Link to="/review" className="nb-btn nb-btn-secondary nb-btn-sm" style={{ alignSelf: 'flex-start' }}>
              <RotateCcw size={14} /> Open Review Hub
            </Link>
          </Card>

          <Card className="nb-stack">
            <div className="nb-row-between">
              <h3>Skill Evidence Snapshot</h3>
              <Badge tone="neutral">Honest mode</Badge>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--nb-subtle)' }}>
              Overall band stays &ldquo;Not assessed&rdquo; until complete comparable data exists.
            </p>

            {/* Reading */}
            <div className="nb-stack" style={{ gap: 5 }}>
              <div className="nb-row-between" style={{ fontSize: '0.88rem' }}>
                <span style={{ fontWeight: 600 }}>Reading (Practice)</span>
                <span className="nb-tabular" style={{ color: 'var(--nb-muted)' }}>
                  {latestReading
                    ? `${latestReading.rawScore}/${latestReading.totalQuestions} (${latestReading.accuracyPercent}%)`
                    : 'Not assessed'}
                </span>
              </div>
              <div
                className={`nb-progress-track ${!latestReading ? 'nb-progress-unassessed' : ''}`}
              >
                {latestReading && (
                  <div
                    className="nb-progress-fill"
                    style={{ width: `${latestReading.accuracyPercent}%` }}
                  />
                )}
              </div>
            </div>

            {/* Other 3 skills explicitly unassessed */}
            {['Listening', 'Writing', 'Speaking'].map((skill) => (
              <div key={skill} className="nb-stack" style={{ gap: 5 }}>
                <div className="nb-row-between" style={{ fontSize: '0.88rem' }}>
                  <span style={{ fontWeight: 600 }}>{skill}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--nb-subtle)' }}>
                    Not assessed yet
                  </span>
                </div>
                <div className="nb-progress-track nb-progress-unassessed" />
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
};
