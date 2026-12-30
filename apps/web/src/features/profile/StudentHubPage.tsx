import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  Lock,
  Pencil,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  computeDhakaStreak,
  computeLifetimeMinutes,
  daysUntilDhakaDate,
  getRecentDhakaDateKeys,
  isDueToday,
} from '@nextband/domain';
import { Badge, Button, Card, EmptyState } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { StudyCalendar, TargetRing } from '../../components/StudyWidgets.tsx';
import { TRAINING_LESSONS as CATALOG_LESSONS } from '../../fixtures/trainingContent.ts';
import { firstAttempts } from '../../app/training.ts';
import { useAppStore } from '../../app/store.tsx';
import { useAuth } from '../../app/auth.tsx';

const AVATAR_SWATCHES = ['#065D55', '#18578E', '#59429C', '#985020', '#344054'];

export const StudentHubPage: React.FC = () => {
  const {account,signOut}=useAuth();
  const {
    profile,
    updateProfile,
    attempts,
    completedLessonIds,
    savedLessonIds,
    toggleSavedLesson,
    reviewItems,
    dailyLogs,
    studyMinutesToday,
    writingDrafts,
    speakingSessionCount,
    todayKey,
  } = useAppStore();

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [bioInput, setBioInput] = useState(profile.bio ?? '');
  const [locationInput, setLocationInput] = useState(profile.location ?? '');
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor ?? '#065D55');
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [draftAvatar, setDraftAvatar] = useState<string | null>(profile.avatarDataUrl ?? null);
  const avatarEditVersion = useRef(0);
  const [pane, setPane] = useState<'overview' | 'activity' | 'saved' | 'achievements'>('overview');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openEdit = () => {
    setNameInput(profile.displayName);
    setBioInput(profile.bio ?? '');
    setLocationInput(profile.location ?? '');
    setAvatarColor(profile.avatarColor ?? '#065D55');
    setAvatarError(null);
    setDraftAvatar(profile.avatarDataUrl ?? null);
    avatarEditVersion.current += 1;
    setEditing(true);
  };

  const cancelEdit = () => {
    avatarEditVersion.current += 1;
    setEditing(false);
  };

  const saveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = nameInput.trim() || 'Learner';
    updateProfile({
      displayName: cleanedName,
      bio: bioInput.trim(),
      location: locationInput.trim(),
      avatarColor,
      avatarDataUrl: draftAvatar,
    });
    cancelEdit();
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 400_000) {
      setAvatarError('Image must be under 400 KB so it fits safely in browser storage.');
      return;
    }
    const reader = new FileReader();
    const version = ++avatarEditVersion.current;
    reader.onload = () => {
      if (version === avatarEditVersion.current && typeof reader.result === 'string') {
        setDraftAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const initials = profile.displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'NB';

  // Real dynamic statistics (zero invented numbers!)
  const streakDays = computeDhakaStreak(dailyLogs);
  const lifetimeMinutes = computeLifetimeMinutes(dailyLogs);
  const examDaysLeft = daysUntilDhakaDate(profile.examDate);
  const dueMistakes = reviewItems.filter((item) => isDueToday(item)).length;
  const fixedMistakes = reviewItems.filter((item) => item.lastOutcome === 'correct').length;

  const latestReading = firstAttempts(attempts).find((a) => a.skill === 'reading' && a.track===profile.track);
  const latestListening = firstAttempts(attempts).find((a) => a.skill === 'listening');
  const writingCount = Object.values(writingDrafts).filter(
    (d) => d.text.trim().length > 0 || d.submitted,
  ).length;

  const recentKeys = getRecentDhakaDateKeys(7);
  const recentBars = recentKeys.map((key) => ({
    key,
    mins: dailyLogs[key]?.minutes ?? 0,
    label: new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(
      new Date(`${key}T12:00:00Z`),
    ),
  }));
  const maxMins = Math.max(30, ...recentBars.map((b) => b.mins));

  const savedLessons = CATALOG_LESSONS.filter((l) => savedLessonIds.includes(l.id));

  const achievements = [
    {
      id: 'first-lesson',
      title: 'First Lesson',
      desc: 'Complete 1 lesson in Learn Hub',
      earned: completedLessonIds.length >= 1,
    },
    {
      id: 'first-practice',
      title: 'First Attempt',
      desc: 'Submit 1 Reading or Listening drill',
      earned: attempts.length >= 1,
    },
    {
      id: 'active-today',
      title: 'Active Today',
      desc: 'Log study minutes on today’s Dhaka date',
      earned: studyMinutesToday >= 1,
    },
    {
      id: 'daily-goal',
      title: 'Daily Goal Hit',
      desc: `Reach ${profile.dailyMinutes} min in a day`,
      earned: studyMinutesToday >= profile.dailyMinutes,
    },
    {
      id: 'mistake-fixer',
      title: 'Mistake Fixer',
      desc: 'Retry and pass 1 queued mistake',
      earned: fixedMistakes >= 1,
    },
    {
      id: 'streak-3',
      title: '3-Day Streak',
      desc: 'Study 3 consecutive Asia/Dhaka days',
      earned: streakDays >= 3,
    },
  ];
  const earnedCount = achievements.filter((a) => a.earned).length;

  const examCountdownLabel =
    examDaysLeft === null
      ? 'Not set'
      : examDaysLeft === 0
        ? 'Exam day'
        : examDaysLeft > 0
          ? `${examDaysLeft} day${examDaysLeft === 1 ? '' : 's'} left`
          : `${Math.abs(examDaysLeft)} day${Math.abs(examDaysLeft) === 1 ? '' : 's'} ago`;

  const skillCards = [
    {
      title: 'Listening',
      value: latestListening ? `${latestListening.accuracyPercent}%` : 'Not assessed',
      sub: latestListening
        ? `First attempt: ${latestListening.rawScore}/${latestListening.totalQuestions}`
        : 'Open form drill',
      img: ASSETS_3D.listening,
      cls: 'nb-skill-listening-card',
      to: '/listening',
    },
    {
      title: 'Reading',
      value: latestReading ? `${latestReading.accuracyPercent}%` : 'Not assessed',
      sub: latestReading
        ? `First attempt: ${latestReading.rawScore}/${latestReading.totalQuestions}`
        : 'Open 5-Q drill',
      img: ASSETS_3D.reading,
      cls: 'nb-skill-reading-card',
      to: '/practice?skill=reading',
    },
    {
      title: 'Writing',
      value: writingCount > 0 ? `${writingCount} draft${writingCount === 1 ? '' : 's'}` : 'Not assessed',
      sub: 'Self-review rubric',
      img: ASSETS_3D.writing,
      cls: 'nb-skill-writing-card',
      to: '/writing',
    },
    {
      title: 'Speaking',
      value:
        speakingSessionCount > 0
          ? `${speakingSessionCount} rec`
          : 'Not assessed',
      sub: 'Local recording',
      img: ASSETS_3D.speaking,
      cls: 'nb-skill-speaking-card',
      to: '/speaking',
    },
  ];

  return (
    <div className="nb-stack-lg nb-student-hub" data-pane={pane}>
      {/* Header */}
      <div className="nb-row-between">
        <div className="nb-stack-sm" style={{ gap: 4 }}>
          <h1>Student Hub</h1>
          <span style={{fontSize:".78rem",color:"var(--nb-muted)",overflowWrap:"anywhere"}}>{account?.email} · Local demo</span>
          <p style={{ color: 'var(--nb-muted)', fontSize: '0.92rem' }}>
            Your identity, real study stats, saved lessons, mistakes, and earned milestones.
          </p>
        </div>
        <div className="nb-row" style={{ gap: 8 }}>
          <Button variant="secondary" size="sm" onClick={() => (editing ? cancelEdit() : openEdit())}>
            <Pencil size={14} /> {editing ? 'Cancel' : 'Edit Profile'}
          </Button>
          <Link to="/settings" className="nb-btn nb-btn-primary nb-btn-sm">
            <Settings size={14} /> Settings
          </Link>
          <Button variant="ghost" size="sm" onClick={signOut}>Sign out</Button>
        </div>
      </div>

      {/* Hero Student Identity Banner */}
      <section className="nb-hero-banner nb-hub-hero">
        <div className="nb-row" style={{ gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="nb-avatar-wrap">
            {profile.avatarDataUrl ? (
              <img
                src={profile.avatarDataUrl}
                alt={`${profile.displayName} avatar`}
                className="nb-avatar-img"
              />
            ) : (
              <div
                className="nb-avatar-fallback"
                style={{ background: profile.avatarColor ?? '#065D55' }}
                aria-hidden="true"
              >
                {initials}
              </div>
            )}
            <button
              type="button"
              className="nb-avatar-edit-btn"
              onClick={openEdit}
              aria-label="Edit student avatar and profile"
              title="Edit avatar"
            >
              <Camera size={14} />
            </button>
          </div>

          <div className="nb-stack-sm" style={{ gap: 6, flex: 1, minWidth: 0 }}>
            <div className="nb-row" style={{ gap: 8 }}>
              <h2 style={{ fontSize: '1.55rem', letterSpacing: '-0.02em' }}>
                {profile.displayName}
              </h2>
              <Badge tone="primary">
                {profile.track === 'academic' ? 'Academic' : 'General Training'}
              </Badge>
            </div>
            {(profile.bio || profile.location) && (
              <p style={{ fontSize: '0.9rem', color: 'var(--nb-ink-secondary)' }}>
                {[profile.bio, profile.location].filter(Boolean).join(' · ')}
              </p>
            )}
            <div className="nb-row" style={{ gap: 14, fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
              <span className="nb-tabular" style={{ fontWeight: 600 }}>
                Target: <strong>{profile.targetBand ? `Band ${profile.targetBand.toFixed(1)}` : 'Not set'}</strong>
              </span>
              <span className="nb-tabular" style={{ fontWeight: 600 }}>
                Exam: <strong>{profile.examDate ? `${profile.examDate} (${examCountdownLabel})` : 'Not set'}</strong>
              </span>
              <span className="nb-tabular">
                Pace: <strong>{profile.dailyMinutes} min/day</strong>
              </span>
            </div>
            {(!profile.targetBand || !profile.examDate) && (
              <Link to="/settings" className="nb-btn nb-btn-secondary nb-btn-sm nb-hub-set-goal">
                <CalendarDays size={14} /> Set target &amp; exam date
              </Link>
            )}
          </div>
        </div>

        <img
          src={ASSETS_3D.targetJourney}
          alt=""
          width={145}
          height={145}
          className="nb-hero-art-sm"
        />
      </section>

      {/* Inline Identity & Avatar Editor */}
      {editing && (
        <Card className="nb-stack" aria-label="Edit student identity">
          <div className="nb-row-between">
            <h2>Edit Profile Identity</h2>
            <Badge tone="neutral">Saved locally in browser</Badge>
          </div>

          <form onSubmit={saveIdentity} className="nb-stack">
            <div className="nb-grid-2">
              <label className="nb-stack-sm" style={{ gap: 5 }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Display name</span>
                <input
                  type="text"
                  className="nb-text-input"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={50}
                  placeholder="Your name"
                />
              </label>

              <label className="nb-stack-sm" style={{ gap: 5 }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Location (optional)</span>
                <input
                  type="text"
                  className="nb-text-input"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  maxLength={50}
                  placeholder="e.g., Dhaka, Bangladesh"
                />
              </label>
            </div>

            <label className="nb-stack-sm" style={{ gap: 5 }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Study focus note (optional)</span>
              <input
                type="text"
                className="nb-text-input"
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                maxLength={100}
                placeholder="e.g., Preparing for Fall Masters admission"
              />
            </label>

            <div className="nb-row-between" style={{ gap: 14 }}>
              <div className="nb-stack-sm" style={{ gap: 6 }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Avatar color</span>
                <div className="nb-row" style={{ gap: 8 }}>
                  {AVATAR_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      className="nb-swatch-btn"
                      style={{
                        background: swatch,
                        outline: avatarColor === swatch ? '3px solid var(--nb-accent)' : 'none',
                        outlineOffset: 2,
                      }}
                      aria-label={`Choose avatar color ${swatch}`}
                      aria-pressed={avatarColor === swatch}
                      onClick={() => setAvatarColor(swatch)}
                    />
                  ))}
                </div>
              </div>

              <div className="nb-row" style={{ gap: 8 }}>
                {draftAvatar && <img src={draftAvatar} alt="Unsaved avatar preview" className="nb-avatar-edit-preview" />}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarUpload}
                  style={{ display: 'none' }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={14} /> Upload photo
                </Button>
                {draftAvatar && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => { avatarEditVersion.current += 1; setDraftAvatar(null); }}
                  >
                    <Trash2 size={14} /> Remove
                  </Button>
                )}
              </div>
            </div>

            {avatarError && (
              <Badge tone="warning" style={{ alignSelf: 'flex-start' }}>
                {avatarError}
              </Badge>
            )}

            <div className="nb-row" style={{ justifyContent: 'flex-end' }}>
              <Button type="button" variant="ghost" size="sm" onClick={cancelEdit}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                <CheckCircle2 size={14} /> Save Profile
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Mobile sections keep important actions close without hiding content on desktop. */}
      <nav className="nb-hub-tabs" aria-label="Student Hub sections">
        {([['overview', 'Overview'], ['activity', 'Activity'], ['saved', 'Saved'], ['achievements', 'Awards']] as const).map(([key, label]) => (
          <button type="button" key={key} aria-pressed={pane === key} onClick={() => setPane(key)}>{label}</button>
        ))}
      </nav>

      {/* 4 Real Study Stats */}
      <div className="nb-stats-grid nb-hub-overview" aria-label="Real study statistics">
        <Card className="nb-stat-card">
          <div className="nb-row-between">
            <span className="nb-stat-label">Study today</span>
            <Clock size={16} color="var(--nb-primary)" />
          </div>
          <strong className="nb-stat-val nb-tabular">
            {studyMinutesToday} / {profile.dailyMinutes}m
          </strong>
          <span className="nb-stat-sub">Resets at 00:00 Dhaka</span>
        </Card>

        <Card className="nb-stat-card">
          <div className="nb-row-between">
            <span className="nb-stat-label">Total logged</span>
            <CalendarDays size={16} color="var(--nb-skill-reading)" />
          </div>
          <strong className="nb-stat-val nb-tabular">{lifetimeMinutes} min</strong>
          <span className="nb-stat-sub">Lifetime history</span>
        </Card>

        <Card className="nb-stat-card">
          <div className="nb-row-between">
            <span className="nb-stat-label">Current streak</span>
            <Flame size={16} color="var(--nb-skill-writing)" />
          </div>
          <strong className="nb-stat-val nb-tabular">
            {streakDays} day{streakDays === 1 ? '' : 's'}
          </strong>
          <span className="nb-stat-sub">
            {streakDays > 0 ? 'Consecutive Dhaka days' : 'Start today to build one'}
          </span>
        </Card>

        <Card className="nb-stat-card">
          <div className="nb-row-between">
            <span className="nb-stat-label">Lessons done</span>
            <CheckCircle2 size={16} color="var(--nb-success)" />
          </div>
          <strong className="nb-stat-val nb-tabular">
            {completedLessonIds.length} / {CATALOG_LESSONS.length}
          </strong>
          <span className="nb-stat-sub">Persisted progress</span>
        </Card>
      </div>

      {/* 4 Pastel Skill Progress Cards */}
      <section className="nb-stack-sm nb-hub-overview" style={{ gap: 12 }}>
        <div className="nb-row-between">
          <h2>Skill Overview</h2>
          <Link to="/progress" className="nb-btn nb-btn-ghost nb-btn-sm">
            Full progress report <ArrowRight size={14} />
          </Link>
        </div>

        <div className="nb-skill-grid">
          {skillCards.map((skill) => (
            <Link key={skill.title} to={skill.to} className={`nb-skill-card ${skill.cls}`}>
              <img src={skill.img} alt="" width={54} height={54} className="nb-skill-art" />
              <div className="nb-stack-sm" style={{ gap: 2 }}>
                <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{skill.title}</span>
                <strong className="nb-tabular" style={{ fontSize: '1.22rem' }}>
                  {skill.value}
                </strong>
                <span style={{ fontSize: '0.76rem', color: 'var(--nb-muted)' }}>{skill.sub}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Main 2-Column Student Hub Grid */}
      <div className="nb-today-grid nb-hub-details">
        {/* Left Column */}
        <div className="nb-stack-lg">
          {/* Weekly Study Activity */}
          <Card className="nb-stack nb-hub-activity">
            <div className="nb-row-between">
              <div>
                <h2>Weekly Study Activity</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
                  Real minutes logged over the last 7 Asia/Dhaka days.
                </p>
              </div>
              <Link to="/progress" className="nb-btn nb-btn-secondary nb-btn-sm">
                Full report <ArrowRight size={13} />
              </Link>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 10,
                alignItems: 'end',
                height: 140,
                paddingTop: 14,
              }}
              role="img"
              aria-label="Weekly study minutes bar chart"
            >
              {recentBars.map((bar) => {
                const heightPct =
                  bar.mins > 0 ? Math.max(10, Math.round((bar.mins / maxMins) * 100)) : 5;
                return (
                  <div
                    key={bar.key}
                    className="nb-stack-sm"
                    style={{ alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}
                  >
                    <span className="nb-tabular" style={{ fontSize: '0.72rem', color: 'var(--nb-muted)' }}>
                      {bar.mins > 0 ? `${bar.mins}m` : ''}
                    </span>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 36,
                        height: `${heightPct}%`,
                        borderRadius: '8px 8px 4px 4px',
                        background:
                          bar.key === todayKey
                            ? 'var(--nb-primary)'
                            : bar.mins > 0
                              ? 'var(--nb-accent-soft)'
                              : 'var(--nb-surface-muted)',
                      }}
                    />
                    <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--nb-muted)' }}>
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Recent Practice & Mock Attempts */}
          <Card className="nb-stack nb-hub-activity">
            <div className="nb-row-between">
              <h2>Recent Attempts</h2>
              <Badge tone="neutral" className="nb-tabular">
                {attempts.length} total
              </Badge>
            </div>

            {attempts.length === 0 ? (
              <EmptyState
                icon={<ClipboardList size={22} />}
                title="No practice attempts yet"
                description="Complete a fresh Reading or Listening drill to see your real accuracy history here."
                action={
                  <Link to="/practice?skill=reading" className="nb-btn nb-btn-primary nb-btn-sm">
                    Start Reading Drill
                  </Link>
                }
              />
            ) : (
              <div className="nb-stack-sm">
                {attempts.slice(0, 5).map((a) => (
                  <Link key={a.attemptId} to={`/results/${a.attemptId}`} className="nb-task-item">
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.92rem' }}>{a.setTitle}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--nb-muted)', textTransform: 'capitalize' }}>
                        {a.skill} · {a.mode}
                      </span>
                    </div>
                    <Badge tone="primary" className="nb-tabular">
                      {a.rawScore}/{a.totalQuestions} ({a.accuracyPercent}%) · {a.assessmentStatus==='interrupted'?'Partial':firstAttempts(attempts).some(f=>f.attemptId===a.attemptId)?'First attempt':'Retake'}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {/* Saved Lessons */}
          <Card className="nb-stack nb-hub-saved">
            <div className="nb-row-between">
              <h2>Saved Lessons</h2>
              <Badge tone="neutral" className="nb-tabular">
                {savedLessons.length} saved
              </Badge>
            </div>

            {savedLessons.length === 0 ? (
              <div className="nb-stack-sm" style={{ gap: 10 }}>
                <p style={{ fontSize: '0.88rem', color: 'var(--nb-muted)' }}>
                  Bookmark lessons you want to revisit quickly before your exam:
                </p>
                {CATALOG_LESSONS.slice(0, 2).map((lesson) => (
                  <div key={lesson.id} className="nb-task-item">
                    <Link
                      to={`/learn/${lesson.id}`}
                      style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
                    >
                      <strong style={{ display: 'block', fontSize: '0.9rem' }}>
                        {lesson.titleEn}
                      </strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--nb-muted)', textTransform: 'capitalize' }}>
                        {lesson.skill} · {lesson.durationMinutes} min
                      </span>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSavedLesson(lesson.id)}
                      aria-label={`Save lesson ${lesson.titleEn}`}
                    >
                      <Bookmark size={15} /> Save
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="nb-stack-sm">
                {savedLessons.map((lesson) => (
                  <div key={lesson.id} className="nb-task-item">
                    <Link
                      to={`/learn/${lesson.id}`}
                      style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
                    >
                      <strong style={{ display: 'block', fontSize: '0.9rem' }}>
                        {lesson.titleEn}
                      </strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--nb-muted)', textTransform: 'capitalize' }}>
                        {lesson.skill} · {lesson.durationMinutes} min
                      </span>
                    </Link>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleSavedLesson(lesson.id)}
                      aria-label={`Remove bookmark for ${lesson.titleEn}`}
                    >
                      <BookmarkCheck size={15} color="var(--nb-primary)" /> Saved
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Earned Achievements (Strictly Real Data!) */}
          <Card className="nb-stack nb-hub-achievements">
            <div className="nb-row-between">
              <div className="nb-row" style={{ gap: 8 }}>
                <Award size={18} color="var(--nb-primary)" />
                <h2>Achievements</h2>
              </div>
              <Badge tone="neutral" className="nb-tabular">
                {earnedCount} / {achievements.length} earned
              </Badge>
            </div>

            <div className="nb-grid-2">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`nb-achievement-card ${ach.earned ? 'nb-achievement-earned' : ''}`}
                >
                  <span
                    className="nb-achievement-icon"
                    aria-hidden="true"
                  >
                    {ach.earned ? <CheckCircle2 size={16} /> : <Lock size={15} />}
                  </span>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.88rem' }}>{ach.title}</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--nb-muted)' }}>{ach.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Rail */}
        <aside className="nb-stack">
          <Card className="nb-stack nb-hub-desktop-target" style={{ alignItems: 'center', textAlign: 'center' }}>
            <h3 style={{ alignSelf: 'flex-start' }}>Your target</h3>
            <TargetRing
              targetBand={profile.targetBand}
              assessedLabel={
                latestReading
                  ? `Reading drill: ${latestReading.accuracyPercent}%`
                  : 'Not assessed yet'
              }
            />
          </Card>

          <Card className="nb-hub-activity">
            <StudyCalendar dailyLogs={dailyLogs} />
          </Card>

          <Card className="nb-stack-sm nb-hub-overview">
            <div className="nb-row-between">
              <h3>Mistake Notebook</h3>
              <Badge tone={dueMistakes > 0 ? 'warning' : 'success'} className="nb-tabular">
                {dueMistakes} due
              </Badge>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
              {dueMistakes > 0
                ? 'Revisit missed items before they fade from memory.'
                : 'No overdue mistakes right now.'}
            </p>
            <Link to="/review" className="nb-btn nb-btn-full nb-btn-primary nb-btn-sm">
              <RotateCcw size={14} /> Open Mistake Notebook
            </Link>
          </Card>

          <Card style={{ background: 'var(--nb-surface-mint)' }} className="nb-stack-sm nb-hub-overview">
            <h3>Next steps</h3>
            <div className="nb-stack-sm" style={{ gap: 6 }}>
              <Link to="/practice" className="nb-btn nb-btn-secondary nb-btn-sm nb-btn-full" style={{ justifyContent: 'space-between' }}>
                Practice Center <ArrowRight size={14} />
              </Link>
              <Link to="/vocabulary" className="nb-btn nb-btn-secondary nb-btn-sm nb-btn-full" style={{ justifyContent: 'space-between' }}>
                Vocabulary Studio <ArrowRight size={14} />
              </Link>
              <Link to="/ai-coach" className="nb-btn nb-btn-secondary nb-btn-sm nb-btn-full" style={{ justifyContent: 'space-between' }}>
                <span className="nb-row" style={{ gap: 6 }}>
                  <Sparkles size={14} color="var(--nb-primary)" /> AI Coach
                </span>
                <ArrowRight size={14} />
              </Link>
              <Link to="/settings" className="nb-btn nb-btn-secondary nb-btn-sm nb-btn-full" style={{ justifyContent: 'space-between' }}>
                <span className="nb-row" style={{ gap: 6 }}>
                  <Settings size={14} /> Settings &amp; Privacy
                </span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
};
