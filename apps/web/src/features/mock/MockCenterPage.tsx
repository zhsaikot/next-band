import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Headphones, Volume2 } from 'lucide-react';
import { Badge, Button } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { useAppStore } from '../../app/store.tsx';

export const MockCenterPage: React.FC = () => {
  const { profile } = useAppStore();
  const [selected, setSelected] = useState<'reading' | 'listening' | 'writing' | 'speaking'>('reading');
  const [audioChecked, setAudioChecked] = useState(false);

  const playTestChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 523.25;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
      setAudioChecked(true);
    } catch {
      setAudioChecked(true);
    }
  };

  const sections = [
    {
      id: 'reading' as const,
      title: 'Reading Section',
      meta: '40 questions · 60 min (Full mock planned; 5-Q drill ready)',
      img: ASSETS_3D.reading,
      to: '/practice/reading-delta-01',
    },
    {
      id: 'listening' as const,
      title: 'Listening Section',
      meta: '4 parts · ~30 min (Full audio planned; Part 1 form ready)',
      img: ASSETS_3D.listening,
      to: '/listening',
    },
    {
      id: 'writing' as const,
      title: 'Writing Section',
      meta: 'Task 1 (150w) + Task 2 (250w) · 60 min',
      img: ASSETS_3D.writing,
      to: '/writing',
    },
    {
      id: 'speaking' as const,
      title: 'Speaking Section',
      meta: '3 parts · 11–14 min',
      img: ASSETS_3D.speaking,
      to: '/speaking',
    },
  ];

  const active = sections.find((s) => s.id === selected) ?? sections[0];

  return (
    <div className="nb-stack-lg">
      <div className="nb-row-between">
        <div className="nb-stack-sm" style={{ gap: 4 }}>
          <h1>Mock Exam Center</h1>
          <p style={{ color: 'var(--nb-muted)' }}>
            Prepare under realistic test formats. Complete full 40-question objective mocks only
            after Phase 3 media &amp; server-timer integration.
          </p>
        </div>
        <Badge tone="primary">
          {profile.track === 'academic' ? 'Academic' : 'General Training'}
        </Badge>
      </div>

      <section className="nb-hero-banner">
        <div className="nb-stack" style={{ gap: 10 }}>
          <Badge tone="warning" style={{ alignSelf: 'flex-start' }}>
            Practice preview · Strict server timer coming in Phase 3
          </Badge>
          <h2 style={{ fontSize: '1.4rem' }}>Preflight check before every mock</h2>
          <p style={{ color: 'var(--nb-muted)', maxWidth: 480, fontSize: '0.92rem' }}>
            Test your headphones or speakers before launching Listening practice. No hints or
            transcripts are shown before submission in mock mode.
          </p>
          <div className="nb-row">
            <Button variant="secondary" size="sm" onClick={playTestChime}>
              {audioChecked ? <CheckCircle2 size={15} color="var(--nb-success)" /> : <Volume2 size={15} />}
              {audioChecked ? 'Audio check passed' : 'Play test chime'}
            </Button>
          </div>
        </div>
        <img src={ASSETS_3D.targetJourney} alt="" width={145} height={145} className="nb-hero-art-sm" />
      </section>

      <div className="nb-stack-sm" style={{ gap: 10 }}>
        <h2>Select section</h2>
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            className="nb-task-item"
            style={{
              width: '100%',
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: selected === s.id ? 'var(--nb-primary)' : 'var(--nb-border-subtle)',
              background: selected === s.id ? 'var(--nb-surface-mint)' : 'var(--nb-surface)',
            }}
            onClick={() => setSelected(s.id)}
          >
            <div className="nb-row" style={{ gap: 14 }}>
              <img src={s.img} alt="" width={42} height={42} style={{ width: 42, height: 42, objectFit: 'contain' }} />
              <div>
                <strong style={{ display: 'block' }}>{s.title}</strong>
                <span style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>{s.meta}</span>
              </div>
            </div>
            <Headphones size={16} color={selected === s.id ? 'var(--nb-primary)' : 'var(--nb-subtle)'} />
          </button>
        ))}
      </div>

      <div className="nb-row">
        <Link to={active.to} className="nb-btn nb-btn-primary">
          Open {active.title} <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
};
