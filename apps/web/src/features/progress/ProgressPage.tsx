import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getRecentDhakaDateKeys } from '@nextband/domain';
import { Badge, Card } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { StudyCalendar, TargetRing } from '../../components/StudyWidgets.tsx';
import { useAppStore } from '../../app/store.tsx';
import { firstAttempts } from '../../app/training.ts';

export const ProgressPage: React.FC = () => {
  const { profile, attempts, dailyLogs, speakingSessionCount, todayKey } = useAppStore();

  const fresh=firstAttempts(attempts);
  const readingAttempts = fresh.filter((a) => a.skill === 'reading'&&a.track===profile.track);
  const listeningAttempts = fresh.filter((a) => a.skill === 'listening');
  const latestReading = readingAttempts[0];
  const latestListening = listeningAttempts[0];

  const recentKeys = getRecentDhakaDateKeys(7);
  const recentBars = recentKeys.map((key) => {
    const mins = dailyLogs[key]?.minutes ?? 0;
    const label = new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(
      new Date(`${key}T12:00:00Z`),
    );
    return { key, label, mins };
  });
  const maxMins = Math.max(30, ...recentBars.map((b) => b.mins));

  const skillStatuses = [
    {
      title: 'Reading',
      value: latestReading ? `${latestReading.accuracyPercent}%` : 'Not assessed',
      sub: latestReading ? `Latest first attempt (${latestReading.rawScore}/${latestReading.totalQuestions})` : 'No attempt yet',
      img: ASSETS_3D.reading,
      cls: 'nb-skill-reading-card',
      to: '/practice?skill=reading',
    },
    {
      title: 'Listening',
      value: latestListening ? `${latestListening.accuracyPercent}%` : 'Not assessed',
      sub: latestListening ? `Latest first attempt (${latestListening.rawScore}/${latestListening.totalQuestions})` : 'No attempt yet',
      img: ASSETS_3D.listening,
      cls: 'nb-skill-listening-card',
      to: '/listening',
    },
    {
      title: 'Writing',
      value: 'Not assessed',
      sub: 'Self-review rubric only',
      img: ASSETS_3D.writing,
      cls: 'nb-skill-writing-card',
      to: '/writing',
    },
    {
      title: 'Speaking',
      value: speakingSessionCount > 0 ? `${speakingSessionCount} rec` : 'Not assessed',
      sub: speakingSessionCount > 0 ? 'Local practice logged' : 'No session yet',
      img: ASSETS_3D.speaking,
      cls: 'nb-skill-speaking-card',
      to: '/speaking',
    },
  ];

  return (
    <div className="nb-stack-lg">
      <div className="nb-row-between">
        <div className="nb-stack-sm" style={{ gap: 4 }}>
          <h1>Your IELTS progress</h1>
          <p style={{ color: 'var(--nb-muted)' }}>
            Real history keyed by Asia/Dhaka date ({todayKey}). Lifetime logs stay intact after
            daily resets.
          </p>
        </div>
        <Badge tone="primary">
          {profile.track === 'academic' ? 'Academic' : 'General Training'}
        </Badge>
      </div>

      {/* Top Row: Banner + Target */}
      <div className="nb-today-grid">
        <section className="nb-hero-banner">
          <div className="nb-stack" style={{ gap: 10 }}>
            <h2 style={{ fontSize: '1.55rem' }}>Track, plan and reach your target</h2>
            <p style={{ color: 'var(--nb-muted)', maxWidth: 440, fontSize: '0.92rem' }}>
              Stay consistent and review real accuracy trends—no invented band scores or fake
              graphs.
            </p>
            <div>
              <Link to="/profile" className="nb-btn nb-btn-primary nb-btn-sm">
                Edit study plan <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <img src={ASSETS_3D.targetJourney} alt="" width={165} height={165} className="nb-hero-art" />
        </section>

        <Card className="nb-stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <h3 style={{ alignSelf: 'flex-start' }}>Your target</h3>
          <TargetRing
            targetBand={profile.targetBand}
            assessedLabel="Target band (not a score)"
          />
        </Card>
      </div>

      {/* 4 Skill Status Cards */}
      <div className="nb-skill-grid">
        {skillStatuses.map((s) => (
          <Link key={s.title} to={s.to} className={`nb-skill-card ${s.cls}`}>
            <img src={s.img} alt="" width={54} height={54} className="nb-skill-art" />
            <div className="nb-stack-sm" style={{ gap: 2 }}>
              <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{s.title}</span>
              <strong className="nb-tabular" style={{ fontSize: '1.25rem' }}>{s.value}</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--nb-muted)' }}>{s.sub}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Activity Chart + Study Calendar */}
      <div className="nb-today-grid">
        <Card className="nb-stack">
          <div className="nb-row-between">
            <div>
              <h2>Practice activity</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
                Minutes logged over the last 7 days (Asia/Dhaka).
              </p>
            </div>
            <Badge tone="neutral" className="nb-tabular">
              {attempts.length} total attempt{attempts.length === 1 ? '' : 's'} · {fresh.length} first attempts
            </Badge>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: 10,
              alignItems: 'end',
              height: 150,
              paddingTop: 18,
            }}
            role="img"
            aria-label="Bar chart of study minutes over the last 7 days"
          >
            {recentBars.map((bar) => {
              const heightPct = bar.mins > 0 ? Math.max(8, Math.round((bar.mins / maxMins) * 100)) : 4;
              return (
                <div key={bar.key} className="nb-stack-sm" style={{ alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <span className="nb-tabular" style={{ fontSize: '0.72rem', color: 'var(--nb-muted)' }}>
                    {bar.mins > 0 ? `${bar.mins}m` : ''}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: 38,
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
                  <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--nb-muted)' }}>
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <StudyCalendar dailyLogs={dailyLogs} />
        </Card>
      </div>

      {/* Attempt History */}
      {attempts.length > 0 && (
        <Card className="nb-stack">
          <h2>Recent attempts</h2>
          <div className="nb-stack-sm">
            {attempts.slice(0, 8).map((a) => (
              <Link key={a.attemptId} to={`/results/${a.attemptId}`} className="nb-task-item">
                <div>
                  <strong style={{ display: 'block', fontSize: '0.92rem' }}>{a.setTitle}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--nb-muted)', textTransform: 'capitalize' }}>
                    {a.skill} · {a.mode}
                  </span>
                </div>
                <Badge tone="primary" className="nb-tabular">
                  {a.rawScore}/{a.totalQuestions} ({a.accuracyPercent}%) · {a.assessmentStatus==='interrupted'?'Partial':fresh.some(f=>f.attemptId===a.attemptId)?'First attempt':'Retake'}
                </Badge>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
