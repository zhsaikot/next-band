import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Badge, Card, SegmentedControl } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { ORIGINAL_READING_PRACTICE_SET } from '../../fixtures/readingSlice.ts';
import { LISTENING_PRACTICE_SET } from '../../fixtures/studiosSlice.ts';
import { useAppStore } from '../../app/store.tsx';

export const PracticeHubPage: React.FC = () => {
  const { attempts, activeDraft, profile } = useAppStore();
  const [statusFilter, setStatusFilter] = useState<'all' | 'unseen' | 'seen'>('all');

  const deltaAttempts = attempts.filter((a) => a.setId === ORIGINAL_READING_PRACTICE_SET.id);
  const listenAttempts = attempts.filter((a) => a.setId === LISTENING_PRACTICE_SET.id);
  const hasReadingDraft = activeDraft?.setId === ORIGINAL_READING_PRACTICE_SET.id;

  const items = [
    {
      id: ORIGINAL_READING_PRACTICE_SET.id,
      title: ORIGINAL_READING_PRACTICE_SET.title,
      skill: 'Reading',
      meta: '5 questions · T/F/NG, MCQ & Short Answer',
      duration: '10m',
      seen: deltaAttempts.length > 0,
      to: '/practice/reading-delta-01',
      cta: hasReadingDraft ? 'Resume draft' : 'Start drill',
      img: ASSETS_3D.reading,
      badgeTone: 'skill-reading' as const,
      lastAttempt: deltaAttempts[0],
    },
    {
      id: LISTENING_PRACTICE_SET.id,
      title: LISTENING_PRACTICE_SET.title,
      skill: 'Listening',
      meta: '5 questions · Part 1 Form Completion',
      duration: '8m',
      seen: listenAttempts.length > 0,
      to: '/listening',
      cta: 'Open player',
      img: ASSETS_3D.listening,
      badgeTone: 'skill-listening' as const,
      lastAttempt: listenAttempts[0],
    },
    {
      id: 'writing-studio',
      title: 'Writing Studio',
      skill: 'Writing',
      meta: 'Academic Task 1, GT Letter & Task 2 Essay',
      duration: '20–40m',
      seen: false,
      to: '/writing',
      cta: 'Open studio',
      img: ASSETS_3D.writing,
      badgeTone: 'skill-writing' as const,
      lastAttempt: undefined,
    },
    {
      id: 'speaking-studio',
      title: 'Speaking Studio',
      skill: 'Speaking',
      meta: 'Part 1–3 prompts, 1m prep / 2m speak timer',
      duration: '11–14m',
      seen: false,
      to: '/speaking',
      cta: 'Open studio',
      img: ASSETS_3D.speaking,
      badgeTone: 'skill-speaking' as const,
      lastAttempt: undefined,
    },
  ].filter((item) => {
    if (statusFilter === 'unseen') return !item.seen;
    if (statusFilter === 'seen') return item.seen;
    return true;
  });

  return (
    <div className="nb-stack-lg">
      <div className="nb-row-between">
        <div className="nb-stack-sm" style={{ gap: 4 }}>
          <h1>Practice &amp; Mock Center</h1>
          <p style={{ color: 'var(--nb-muted)' }}>
            Target key IELTS skills with flexible drills, studios, and timed mock previews.
          </p>
        </div>
        <Badge tone="primary">
          {profile.track === 'academic' ? 'Academic' : 'General Training'}
        </Badge>
      </div>

      {/* Mint Hero Banner */}
      <section className="nb-hero-banner">
        <div className="nb-stack" style={{ gap: 10 }}>
          <h2 style={{ fontSize: '1.45rem' }}>Practice your next skill</h2>
          <p style={{ color: 'var(--nb-muted)', maxWidth: 460, fontSize: '0.93rem' }}>
            Short 5–10 min drills for mobile momentum, and full split-pane practice on desktop.
          </p>
          <div className="nb-row" style={{ gap: 10 }}>
            <Link to="/practice/reading-delta-01" className="nb-btn nb-btn-primary nb-btn-sm">
              {hasReadingDraft ? 'Resume Reading Draft' : 'Start a quick drill'}
              <ArrowRight size={14} />
            </Link>
            <Link to="/mock" className="nb-btn nb-btn-secondary nb-btn-sm">
              Mock Exams
            </Link>
          </div>
        </div>
        <div className="nb-row" style={{ gap: 8, justifyContent: 'center' }}>
          <img src={ASSETS_3D.listening} alt="" width={104} height={104} className="nb-hero-art-sm" />
          <img src={ASSETS_3D.writing} alt="" width={104} height={104} className="nb-hero-art-sm" />
        </div>
      </section>

      {/* Filter Bar */}
      <div className="nb-row-between">
        <SegmentedControl
          ariaLabel="Filter practice items by seen status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'unseen', label: 'Unseen' },
            { value: 'seen', label: 'Seen' },
          ]}
        />
        <Link to="/ai-coach" className="nb-btn nb-btn-ghost nb-btn-sm">
          Need help? Open AI Coach <ArrowRight size={14} />
        </Link>
      </div>

      {/* Practice Cards */}
      <div className="nb-grid-2">
        {items.map((item) => (
          <Card key={item.id} className="nb-stack">
            <div className="nb-row-between">
              <div className="nb-row" style={{ gap: 10 }}>
                <img
                  src={item.img}
                  alt=""
                  width={44}
                  height={44}
                  style={{ width: 44, height: 44, objectFit: 'contain' }}
                />
                <div>
                  <Badge tone={item.badgeTone}>{item.skill}</Badge>
                </div>
              </div>
              <div className="nb-row" style={{ gap: 6 }}>
                {item.seen ? (
                  <Badge tone="info">
                    <CheckCircle2 size={12} /> Seen
                  </Badge>
                ) : (
                  <Badge tone="success">Unseen</Badge>
                )}
                <Badge tone="neutral" className="nb-tabular">
                  <Clock size={12} /> {item.duration}
                </Badge>
              </div>
            </div>

            <div className="nb-stack-sm" style={{ gap: 4 }}>
              <h3>{item.title}</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--nb-muted)' }}>{item.meta}</p>
            </div>

            <div className="nb-row">
              <Link to={item.to} className="nb-btn nb-btn-primary nb-btn-sm">
                {item.cta} <ArrowRight size={14} />
              </Link>
              {item.lastAttempt && (
                <Link
                  to={`/results/${item.lastAttempt.attemptId}`}
                  className="nb-btn nb-btn-secondary nb-btn-sm"
                >
                  Last result ({item.lastAttempt.rawScore}/{item.lastAttempt.totalQuestions})
                </Link>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
