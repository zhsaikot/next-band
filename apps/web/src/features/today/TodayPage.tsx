import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Mic,
  RotateCcw,
} from 'lucide-react';
import { buildDailyPlan, isDueToday } from '@nextband/domain';
import { Badge, Card } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { StudyCalendar, TargetRing } from '../../components/StudyWidgets.tsx';
import { useAppStore } from '../../app/store.tsx';

export const TodayPage: React.FC = () => {
  const {
    profile,
    attempts,
    reviewItems,
    dailyLogs,
    studyMinutesToday,
    completedTaskIdsToday,
    showBn,
  } = useAppStore();

  const dueMistakes = reviewItems.filter((item) => isDueToday(item)).length;
  const tasks = buildDailyPlan({
    dailyMinutes: profile.dailyMinutes,
    dueReviewCount: dueMistakes,
    completedTaskIdsToday,
  });

  const nextTask = tasks.find((t) => !t.completed);
  const latestReading = attempts.find((a) => a.skill === 'reading');

  const skillCards = [
    {
      title: 'Listening',
      desc: 'Build listening accuracy with form tasks.',
      img: ASSETS_3D.listening,
      cls: 'nb-skill-listening-card',
      to: '/listening',
    },
    {
      title: 'Reading',
      desc: 'Improve reading speed and evidence skills.',
      img: ASSETS_3D.reading,
      cls: 'nb-skill-reading-card',
      to: '/practice/reading-delta-01',
    },
    {
      title: 'Writing',
      desc: 'Plan, write and self-review responses.',
      img: ASSETS_3D.writing,
      cls: 'nb-skill-writing-card',
      to: '/writing',
    },
    {
      title: 'Speaking',
      desc: 'Practice fluency with prep & record timers.',
      img: ASSETS_3D.speaking,
      cls: 'nb-skill-speaking-card',
      to: '/speaking',
    },
  ];

  return (
    <div className="nb-stack-lg">
      {/* Header */}
      <div className="nb-row-between">
        <div className="nb-stack-sm" style={{ gap: 4 }}>
          <h1>Ready for your next band?</h1>
          <div className="nb-row" style={{ gap: 8 }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>Your study plan</span>
            <Badge tone="primary">
              {profile.track === 'academic' ? 'Academic' : 'General Training'}
              {profile.targetBand ? ` · Target ${profile.targetBand.toFixed(1)}` : ''}
            </Badge>
          </div>
        </div>
      </div>

      <div className="nb-today-grid">
        {/* Main Column */}
        <div className="nb-stack-lg">
          {/* Mint Hero Banner */}
          <section className="nb-hero-banner nb-today-hero">
            <div className="nb-stack" style={{ gap: 12 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--nb-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Your plan for today
              </span>
              <h2 style={{ fontSize: '1.55rem', letterSpacing: '-0.02em' }}>
                {nextTask?.labelEn ?? "Today’s plan is complete!"}
              </h2>
              {showBn && (
                <p className="nb-bn" lang="bn" style={{ fontSize: '0.93rem', color: 'var(--nb-muted)' }}>
                  {nextTask?.reasonBn ?? "আজকের পরিকল্পনা সম্পন্ন। চাইলে আরও অনুশীলন করুন।"}
                </p>
              )}

              <div>
                <Link to={nextTask?.route ?? "/practice"} className="nb-btn nb-btn-primary">
                  {!nextTask ? 'Explore practice' : nextTask.kind === 'practice' ? 'Continue Reading' : nextTask.route.includes('tab=vocab') ? 'Review vocabulary' : 'Start next step'}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>

              <div className="nb-row" style={{ gap: 20, paddingTop: 4, fontSize: '0.88rem' }}>
                <span className="nb-row nb-tabular" style={{ gap: 6, fontWeight: 600 }}>
                  <Clock size={16} color="var(--nb-primary)" />
                  {studyMinutesToday} / {profile.dailyMinutes} min today
                </span>
                <span className="nb-row nb-tabular" style={{ gap: 6, fontWeight: 600 }}>
                  <CalendarDays size={16} color="var(--nb-primary)" />
                  {dueMistakes} review{dueMistakes === 1 ? '' : 's'} due
                </span>
              </div>
            </div>

            <img
              src={ASSETS_3D.targetJourney}
              alt=""
              width={185}
              height={185}
              className="nb-hero-art"
            />
          </section>

          {/* Learn & Practice 4 Pastel Skill Cards */}
          <section className="nb-stack-sm" style={{ gap: 12 }}>
            <div className="nb-row" style={{ gap: 10 }}>
              <h2>Learn &amp; Practice</h2>
              <span style={{ fontSize: '0.86rem', color: 'var(--nb-muted)' }}>
                Build all four IELTS skills with focused practice.
              </span>
            </div>

            <div className="nb-skill-grid">
              {skillCards.map((skill) => (
                <Link key={skill.title} to={skill.to} className={`nb-skill-card ${skill.cls}`}>
                  <img src={skill.img} alt="" width={62} height={62} className="nb-skill-art" />
                  <div className="nb-stack-sm" style={{ gap: 3 }}>
                    <h3 style={{ fontSize: '1rem' }}>{skill.title}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--nb-muted)', lineHeight: 1.38 }}>
                      {skill.desc}
                    </p>
                  </div>
                  <span style={{ alignSelf: 'flex-end', color: 'var(--nb-ink-secondary)' }}>
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Next Steps Checklist */}
          <section className="nb-stack-sm" style={{ gap: 10 }}>
            <div className="nb-row-between">
              <h2>Next steps</h2>
              <Badge tone="neutral" className="nb-tabular">
                {tasks.filter((t) => t.completed).length}/{tasks.length} done today
              </Badge>
            </div>
            <div className="nb-stack-sm nb-next-steps" style={{ gap: 8 }}>
              <Link to="/review" className="nb-task-item">
                <div className="nb-row" style={{ gap: 12 }}>
                  <Badge tone="skill-listening" style={{ padding: 9, borderRadius: 10 }}>
                    <RotateCcw size={17} />
                  </Badge>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Review mistakes</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                      {dueMistakes > 0
                        ? `${dueMistakes} question${dueMistakes > 1 ? 's' : ''} ready for spaced retry.`
                        : 'Revisit missed questions and learn the right approach.'}
                    </div>
                  </div>
                </div>
                <ArrowRight size={16} color="var(--nb-muted)" />
              </Link>

              <Link to="/mock" className="nb-task-item">
                <div className="nb-row" style={{ gap: 12 }}>
                  <Badge tone="skill-reading" style={{ padding: 9, borderRadius: 10 }}>
                    <ClipboardCheck size={17} />
                  </Badge>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Timed mock exams</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                      Preview section formats and check audio before starting.
                    </div>
                  </div>
                </div>
                <ArrowRight size={16} color="var(--nb-muted)" />
              </Link>

              <Link to="/speaking" className="nb-task-item">
                <div className="nb-row" style={{ gap: 12 }}>
                  <Badge tone="skill-speaking" style={{ padding: 9, borderRadius: 10 }}>
                    <Mic size={17} />
                  </Badge>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Speaking practice</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                      Guided Part 1–3 prompts with local recording &amp; self-review.
                    </div>
                  </div>
                </div>
                <ArrowRight size={16} color="var(--nb-muted)" />
              </Link>

              {tasks.map((task) =>
                task.completed ? (
                  <div key={task.id} className="nb-task-item" style={{ opacity: 0.72 }}>
                    <span className="nb-row" style={{ gap: 8, fontSize: '0.86rem' }}>
                      <CheckCircle2 size={16} color="var(--nb-success)" />
                      <span>Completed today: {task.labelEn}</span>
                    </span>
                    <Badge tone="success">Done</Badge>
                  </div>
                ) : null,
              )}
            </div>
          </section>
        </div>

        {/* Right Summary Rail */}
        <aside className="nb-stack">
          <Card className="nb-stack" style={{ alignItems: 'center', textAlign: 'center' }}>
            <h3 style={{ alignSelf: 'flex-start' }}>Your target</h3>
            <TargetRing
              targetBand={profile.targetBand}
              assessedLabel={
                latestReading
                  ? `Reading drill: ${latestReading.accuracyPercent}%`
                  : 'Not assessed yet'
              }
            />
            {!profile.targetBand && <Link to="/settings" className="nb-btn nb-btn-secondary nb-btn-sm">Set target band</Link>}
          </Card>

          <Card>
            <StudyCalendar dailyLogs={dailyLogs} />
          </Card>

          <Card style={{ background: 'var(--nb-surface-mint)' }} className="nb-stack-sm">
            <div className="nb-row" style={{ gap: 10 }}>
              <img
                src={ASSETS_3D.aiCoach}
                alt=""
                width={42}
                height={42}
                style={{ width: 42, height: 42, objectFit: 'contain' }}
              />
              <div>
                <h3 style={{ fontSize: '0.96rem' }}>AI Coach</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--nb-muted)' }}>
                  Free core practice guide
                </span>
              </div>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--nb-ink-secondary)' }}>
              Get bilingual explanations for your real mistakes, writing checklists, and speaking
              prompts.
            </p>
            <Link to="/ai-coach" className="nb-btn nb-btn-primary nb-btn-sm" style={{ marginTop: 4 }}>
              Open practice guide <ArrowRight size={14} />
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  );
};
