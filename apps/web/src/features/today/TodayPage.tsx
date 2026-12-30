import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  ClipboardCheck,
  RotateCcw,
  Target,
  BarChart3,
  Bookmark,
  Search,
  Sparkles,
} from 'lucide-react';
import { isDueToday, daysUntilDhakaDate } from '@nextband/domain';
import { buildTrainingPlan, firstAttempts, availableFor } from '../../app/training.ts';
import { Badge, Card } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { StudyCalendar } from '../../components/StudyWidgets.tsx';
import { TRAINING_WRITING_TASKS } from '../../fixtures/trainingContent.ts';
import { MOCK_BANK } from '../../fixtures/contentBank.ts';
import { FULL_MOCK_PACKS,fullMockReadingId } from '../../fixtures/fullMocks.ts';
import { useAppStore } from '../../app/store.tsx';

export const TodayPage: React.FC = () => {
  const {
    profile,
    attempts,
    reviewItems, vocabCards, dailyVocabulary, savedVocabulary,
    dailyLogs,
    studyMinutesToday,
    completedTaskIdsToday,
    showBn,
    seenSetIds, completedLessonIds, writingDrafts, speakingCompletedIds, todayKey, readingDrafts,
  } = useAppStore();

  const dueMistakes = reviewItems.filter((item) => isDueToday(item)).length;
  const dueVocabCount = vocabCards.filter(card => isDueToday(card)).length;
  const newVocabCount=dailyVocabulary.ids.length-dailyVocabulary.completedIds.length;
  const [dictionaryCount,setDictionaryCount]=React.useState<number|null>(null);
  React.useEffect(()=>{let active=true;fetch(import.meta.env.BASE_URL+'dictionary/manifest.json').then(r=>r.ok?r.json():null).then(m=>{if(active&&Number.isInteger(m?.count)&&m.count>0)setDictionaryCount(m.count)}).catch(()=>{});return()=>{active=false}},[]);
  const tasks=buildTrainingPlan({profile,attempts,seenSetIds,completedLessonIds,dueReviewCount:dueMistakes,dueVocabCount,newVocabCount,completedTaskIdsToday,todayKey,writingDrafts,speakingCompletedIds,draftIds:Object.keys(readingDrafts)});
  const days=daysUntilDhakaDate(profile.examDate);
  const baseline=firstAttempts(attempts);

  const nextTask = tasks.find((t) => !t.completed);
  const latestReading = baseline.find(a => a.skill === 'reading' && a.track === profile.track);
  const latestListening = baseline.find(a => a.skill === 'listening');
  const writingCount = TRAINING_WRITING_TASKS.filter(t => (t.track === 'both' || t.track === profile.track) && writingDrafts[t.id]?.submitted).length;
  const speakingCount = speakingCompletedIds.length;
  const freshFull=FULL_MOCK_PACKS.filter(p=>!seenSetIds.includes(p.listening.id)&&!seenSetIds.includes(fullMockReadingId(p.id,profile.track))&&!attempts.some(a=>a.setId===p.listening.id)).length;
  const freshMocks = MOCK_BANK.filter(set => availableFor(set, profile.track) && !seenSetIds.includes(set.id) && !attempts.some(a => a.setId === set.id)).length;
  const completedToday = tasks.filter(t => t.completed).length;
  const trackName = profile.track === 'academic' ? 'Academic' : 'General Training';

  const skillCards = [
    {
      title: 'Listening',
      desc: 'Audio & listening drills',
      status: latestListening ? `${latestListening.accuracyPercent}% latest accuracy` : 'No attempt yet',
      img: ASSETS_3D.listening,
      cls: 'nb-skill-listening-card',
      to: '/listening',
    },
    {
      title: 'Reading',
      desc: 'Passages & question types',
      status: latestReading ? `${latestReading.accuracyPercent}% latest accuracy` : 'No attempt yet',
      img: ASSETS_3D.reading,
      cls: 'nb-skill-reading-card',
      to: '/practice?skill=reading',
    },
    {
      title: 'Writing',
      desc: 'Task 1 & Task 2',
      status: writingCount ? `${writingCount} self-reviewed` : 'No task reviewed',
      img: ASSETS_3D.writing,
      cls: 'nb-skill-writing-card',
      to: '/writing',
    },
    {
      title: 'Speaking',
      desc: 'Parts 1, 2 & 3',
      status: speakingCount ? `${speakingCount} topics completed` : 'No topic completed',
      img: ASSETS_3D.speaking,
      cls: 'nb-skill-speaking-card',
      to: '/speaking',
    },
  ];

  return (
    <div className="nb-stack-lg">
      <header className="nb-ielts-heading">
        <div>
          <span className="nb-ielts-kicker">YOUR PREPARATION JOURNEY</span>
          <h1>IELTS Study Dashboard</h1>
          <Link className="nb-ielts-start-link" to={nextTask?.route ?? '/practice'}>{nextTask ? "Start today's plan" : "Explore more practice"} <ArrowRight size={15}/></Link>
        </div>
        <Link to="/settings" className="nb-btn nb-btn-secondary nb-btn-sm"><Target size={15}/> Edit study plan</Link>
      </header>
      <section className="nb-exam-summary" aria-label="Your IELTS exam goals">
        <div><span className="nb-exam-label"><ClipboardCheck size={15}/> IELTS track</span><strong>{trackName}</strong></div>
        <Link to="/settings"><span className="nb-exam-label"><Target size={15}/> Target band</span><strong>{profile.targetBand ? profile.targetBand.toFixed(1) : 'Set goal'}</strong></Link>
        <Link to="/settings"><span className="nb-exam-label"><CalendarDays size={15}/> Exam countdown</span><strong>{days === null ? 'Set date' : days < 0 ? 'Update date' : days === 0 ? 'Today' : days + ' days'}</strong></Link>
      </section>
      <section className="nb-today-vocab" aria-label="Vocabulary Studio">
        <div className="nb-today-vocab-intro">
          <div className="nb-today-vocab-art"><img src={ASSETS_3D.reading} alt="" width={72} height={72}/><span>Aa</span></div>
          <div className="nb-today-vocab-copy">
            <span className="nb-today-vocab-kicker">BUILD YOUR WORD POWER</span>
            <h2><Link to="/vocabulary">Vocabulary Studio <ArrowRight size={17}/></Link></h2>
            <p>{dictionaryCount!==null?dictionaryCount.toLocaleString('en-US')+' searchable dictionary entries':'Explore the English dictionary'} · IELTS daily practice</p>
            <div className="nb-today-vocab-progress"><progress max={dailyVocabulary.ids.length||1} value={dailyVocabulary.completedIds.length} aria-label="Daily vocabulary progress"/><span>{dailyVocabulary.completedIds.length}/{dailyVocabulary.ids.length} today</span></div>
          </div>
        </div>
        <div className="nb-today-vocab-actions">
          <Link to="/vocabulary"><Sparkles size={19}/><strong>Daily 5</strong><small>{newVocabCount?newVocabCount+' new':dailyVocabulary.ids.length?'Complete':'Pool complete'}</small></Link>
          <Link to="/vocabulary?mode=dictionary"><Search size={19}/><strong>Dictionary</strong><small>Look up words</small></Link>
          <Link to="/vocabulary?mode=saved"><Bookmark size={19}/><strong>My words</strong><small>{savedVocabulary.length} saved</small></Link>
        </div>
        {dueVocabCount>0&&<Link className="nb-today-vocab-due" to="/vocabulary?mode=revision"><RotateCcw size={14}/>{dueVocabCount} {dueVocabCount===1?'word':'words'} due for revision <ArrowRight size={14}/></Link>}
      </section>
      <section className="nb-stack-sm nb-ielts-skills" aria-label="Four IELTS skills">
        <div className="nb-row-between">
          <h2>Four IELTS skills</h2>
          <Link className="nb-text-link" to="/progress">View progress <ArrowRight size={14}/></Link>
        </div>
        <div className="nb-skill-grid nb-ielts-skill-grid">
          {skillCards.map(skill => <Link key={skill.title} to={skill.to} className={`nb-skill-card ${skill.cls}`}>
            <div className="nb-ielts-skill-top"><img src={skill.img} alt="" width={64} height={64} className="nb-skill-art"/><ArrowRight size={16} aria-hidden="true"/></div>
            <div className="nb-ielts-skill-copy"><h3>{skill.title}</h3><p>{skill.desc}</p><span className="nb-ielts-skill-status">{skill.status}</span></div>
          </Link>)}
        </div>
        <p className="nb-ielts-skill-note">Reading &amp; Listening show first-attempt accuracy; Writing &amp; Speaking show practice activity, not band scores.</p>
      </section>
      <section className="nb-ielts-quick-actions" aria-label="IELTS assessment and review">
        <Link to="/mock"><span className="nb-ielts-action-icon"><ClipboardCheck size={21}/></span><span><strong>IELTS Mock Center</strong><small>{freshFull} full · {freshMocks} mini fresh sets</small></span><ArrowRight size={16}/></Link>
        <Link to="/review"><span className="nb-ielts-action-icon"><RotateCcw size={21}/></span><span><strong>Review mistakes</strong><small>{dueMistakes} due for review</small></span><ArrowRight size={16}/></Link>
      </section>

      <div className="nb-today-grid">
        {/* Main Column */}
        <div className="nb-stack-lg">
          {/* Mint Hero Banner */}
          <section className="nb-hero-banner nb-today-hero">
            <div className="nb-stack" style={{ gap: 12 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--nb-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Your IELTS plan for today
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
                  {!nextTask ? 'Explore practice' : nextTask.kind === 'practice' ? 'Open recommended drill' : nextTask.route.startsWith('/vocabulary') ? 'Review vocabulary' : 'Start next step'}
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
                {completedToday}/{tasks.length} done today
              </Badge>
            </div>
            <div className="nb-stack-sm nb-next-steps" style={{ gap: 8 }}>
              {tasks.map(task=><Link to={task.route} key={task.id} className="nb-task-item">
                <div className="nb-row" style={{gap:10}}>
                  <Badge tone={task.completed?'success':'neutral'} style={{padding:9,borderRadius:10}}>{task.completed?<CheckCircle2 size={17}/>:<Clock size={17}/>}</Badge>
                  <div><strong style={{fontSize:'.94rem'}}>{task.labelEn}</strong><p style={{fontSize:'.8rem',color:'var(--nb-muted)'}}>{task.minutes} min · {task.skill}{showBn?' · '+task.reasonBn:''}</p></div>
                </div><Badge tone={task.completed?'success':'primary'}>{task.completed?'Done':'Start'}</Badge>
              </Link>)}
            </div>
          </section>
          <Card className="nb-stack-sm">
            <div className="nb-row-between"><h2>How your study plan works</h2><Badge tone="neutral">Adaptive</Badge></div>
            <p style={{fontSize:'.85rem',color:'var(--nb-muted)'}}>Start with fresh practice in each skill. The daily plan adapts to your attempts and mistakes, then helps you review without counting memorised retakes as new progress.</p>
          </Card>
        </div>

        {/* Right Summary Rail */}
        <aside className="nb-stack">
          <Card className="nb-stack-sm">
            <div className="nb-row-between"><h3>Today's study progress</h3><BarChart3 size={19} color="var(--nb-primary)"/></div>
            <div className="nb-ielts-progress-value"><strong>{studyMinutesToday}</strong><span>/ {profile.dailyMinutes} min</span></div>
            <progress className="nb-ielts-progress" max={profile.dailyMinutes} value={Math.min(studyMinutesToday, profile.dailyMinutes)} aria-label="Today's study minutes"/>
            <p style={{fontSize:'.85rem',color:'var(--nb-muted)'}}>{completedToday} of {tasks.length} study activities completed.</p>
            <Link className="nb-btn nb-btn-secondary nb-btn-sm" to="/progress">See IELTS progress <ArrowRight size={15}/></Link>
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
