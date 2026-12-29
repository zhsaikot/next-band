import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { isDueToday, daysUntilDhakaDate } from '@nextband/domain';
import { buildTrainingPlan, firstAttempts } from '../../app/training.ts';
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
    seenSetIds, completedLessonIds, writingDrafts, speakingCompletedIds, todayKey, readingDrafts,
  } = useAppStore();

  const dueMistakes = reviewItems.filter((item) => isDueToday(item)).length;
  const tasks=buildTrainingPlan({profile,attempts,seenSetIds,completedLessonIds,dueReviewCount:dueMistakes,completedTaskIdsToday,todayKey,writingDrafts,speakingCompletedIds,draftIds:Object.keys(readingDrafts)});
  const days=daysUntilDhakaDate(profile.examDate);
  const baseline=firstAttempts(attempts);

  const nextTask = tasks.find((t) => !t.completed);
  const latestReading = baseline.find((a) => a.skill === 'reading'&&a.track===profile.track);

  const skillCards = [
    {
      title: 'Listening',
      desc: 'Build listening accuracy with fresh recordings.',
      img: ASSETS_3D.listening,
      cls: 'nb-skill-listening-card',
      to: '/listening',
    },
    {
      title: 'Reading',
      desc: 'Improve reading speed and evidence skills.',
      img: ASSETS_3D.reading,
      cls: 'nb-skill-reading-card',
      to: '/practice?skill=reading',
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
            <span style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>Adaptive study plan{days!==null&&days>=0?' · '+days+' days to exam':''}</span>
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
                  {!nextTask ? 'Explore practice' : nextTask.kind === 'practice' ? 'Open recommended drill' : nextTask.route.includes('tab=vocab') ? 'Review vocabulary' : 'Start next step'}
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

          {/* Next Steps Checklist */}
          <section className="nb-stack-sm" style={{ gap: 10 }}>
            <div className="nb-row-between">
              <h2>Next steps</h2>
              <Badge tone="neutral" className="nb-tabular">
                {tasks.filter((t) => t.completed).length}/{tasks.length} done today
              </Badge>
            </div>
            <div className="nb-stack-sm nb-next-steps" style={{ gap: 8 }}>
              {tasks.map(task=><Link to={task.route} key={task.id} className="nb-task-item">
                <div className="nb-row" style={{gap:10}}>
                  <Badge tone={task.completed?'success':'neutral'} style={{padding:9,borderRadius:10}}>{task.completed?<CheckCircle2 size={17}/>:<Clock size={17}/>}</Badge>
                  <div><strong style={{fontSize:'.94rem'}}>{task.labelEn}</strong><p style={{fontSize:'.8rem',color:'var(--nb-muted)'}}>{task.minutes} min · {task.skill}{showBn?' · '+task.reasonBn:''}</p></div>
                </div><Badge tone={task.completed?'success':'primary'}>{task.completed?'Done':'Start'}</Badge>
              </Link>)}
              <Link to="/mock" className="nb-task-item"><div><strong>Mini Mock Center</strong><p style={{fontSize:'.8rem',color:'var(--nb-muted)'}}>Independent timed assessments, with unseen and retake labels.</p></div><ArrowRight size={16}/></Link>
            </div>
          </section>
          <Card className="nb-stack-sm">
            <div className="nb-row-between"><h2>Starting assessment</h2><Badge tone="neutral">Learning baseline</Badge></div>
            <p style={{fontSize:'.85rem',color:'var(--nb-muted)'}}>Fresh Reading and Listening drills establish accuracy. Writing and Speaking use guided self-review, not a band score.</p>
            <div className="nb-baseline-grid">
              {[
                {title:'Reading',completed:baseline.some(a=>a.skill==='reading'&&a.track===profile.track),to:'/practice?skill=reading'},
                {title:'Listening',completed:baseline.some(a=>a.skill==='listening'),to:'/listening'},
                {title:'Writing',completed:Object.values(writingDrafts).some(d=>d.submitted),to:'/writing'},
                {title:'Speaking',completed:speakingCompletedIds.length>0,to:'/speaking'}
              ].map(x=><Link key={x.title} className="nb-task-item" to={x.to}><strong>{x.title}</strong><Badge tone={x.completed?'success':'neutral'}>{x.completed?'Started':'Not started'}</Badge></Link>)}
            </div>
            <p style={{fontSize:'.78rem',color:'var(--nb-muted)'}}>Study horizon: {days===null?'30-day starter goal':days<0?'Set a new exam date':days+' days until your exam'} · Daily selection reacts to your real attempts, not memorised retake scores.</p>
          </Card>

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
