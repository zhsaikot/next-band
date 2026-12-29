import React from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { Badge, Button, Card } from '@nextband/ui';
import { useAppStore } from '../../app/store.tsx';

export const ProfileSettingsPage: React.FC = () => {
  const { profile, updateProfile, attempts, exportDataJson, resetDemoData } = useAppStore();

  const handleExport = () => {
    const blob = new Blob([exportDataJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nextband-study-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="nb-stack-lg" style={{ maxWidth: 740 }}>
      <div className="nb-stack" style={{ gap: 6 }}>
        <h1>Profile &amp; Settings</h1>
        <p style={{ color: 'var(--nb-muted)' }}>
          Manage your exam track, Bangla explanation preference, accessibility text zoom, and
          local demo data.
        </p>
      </div>

      <Card className="nb-stack">
        <h2>Study Preferences</h2>

        <div className="nb-grid-2">
          <label className="nb-stack" style={{ gap: 6 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Exam Track</span>
            <select
              className="nb-text-input"
              value={profile.track}
              onChange={(e) =>
                updateProfile({ track: e.target.value as 'academic' | 'general_training' })
              }
            >
              <option value="academic">Academic</option>
              <option value="general_training">General Training</option>
            </select>
          </label>

          <label className="nb-stack" style={{ gap: 6 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Daily Goal</span>
            <select
              className="nb-text-input"
              value={profile.dailyMinutes}
              onChange={(e) =>
                updateProfile({
                  dailyMinutes: Number(e.target.value) as 15 | 30 | 45 | 60,
                })
              }
            >
              <option value={15}>15 min / day</option>
              <option value={30}>30 min / day</option>
              <option value={45}>45 min / day</option>
              <option value={60}>60 min / day</option>
            </select>
          </label>

          <label className="nb-stack" style={{ gap: 6 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Explanation Language</span>
            <select
              className="nb-text-input"
              value={profile.language}
              onChange={(e) =>
                updateProfile({
                  language: e.target.value as 'bilingual' | 'en',
                })
              }
            >
              <option value="bilingual">EN + বাংলা (Bilingual)</option>
              <option value="en">English Only</option>
            </select>
          </label>

          <label className="nb-stack" style={{ gap: 6 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Appearance</span>
            <select
              className="nb-text-input"
              value={profile.theme}
              onChange={(e) =>
                updateProfile({ theme: e.target.value as 'light' | 'dark' })
              }
            >
              <option value="light">Warm Light</option>
              <option value="dark">Calm Dark</option>
            </select>
          </label>
        </div>

        <label className="nb-stack" style={{ gap: 6 }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
            Passage Text Zoom ({Math.round(profile.textScale * 100)}%)
          </span>
          <input
            type="range"
            min="0.9"
            max="1.3"
            step="0.05"
            value={profile.textScale}
            onChange={(e) => updateProfile({ textScale: Number(e.target.value) })}
          />
        </label>
      </Card>

      <Card className="nb-stack">
        <div className="nb-row-between">
          <h2>Data &amp; Privacy</h2>
          <Badge tone="neutral" className="nb-tabular">
            {attempts.length} recorded attempt{attempts.length === 1 ? '' : 's'}
          </Badge>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>
          This vertical slice stores your progress locally in this browser. Phase 2 adds Supabase
          Auth, PostgreSQL Row-Level Security (RLS), and cross-device sync.
        </p>
        <div className="nb-row">
          <Button variant="secondary" onClick={handleExport}>
            <Download size={15} /> Export JSON
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (window.confirm('Reset all local NextBand demo progress?')) {
                resetDemoData();
              }
            }}
          >
            <RotateCcw size={15} /> Reset Demo Data
          </Button>
        </div>
      </Card>

      <p className="nb-disclaimer">
        NextBand — Your Next IELTS Band Starts Here. Independent English-learning and
        IELTS-style practice tool. Not affiliated with or endorsed by the IELTS Partners.
      </p>
    </div>
  );
};
