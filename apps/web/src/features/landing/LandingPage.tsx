import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Languages, Moon, Sun, Target } from 'lucide-react';
import { Badge, BilingualBlock, BrandMark, Button, Card } from '@nextband/ui';
import { useAppStore } from '../../app/store.tsx';

export const LandingPage: React.FC = () => {
  const { profile, toggleTheme } = useAppStore();
  const [previewBn, setPreviewBn] = useState(true);

  return (
    <div className="nb-landing">
      <header className="nb-landing-nav">
        <BrandMark size={34} showWordmark showTagline />
        <div className="nb-row" style={{ gap: 8 }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
          >
            {profile.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </Button>
          <Link to={profile.onboarded ? '/today' : '/onboarding'} className="nb-btn nb-btn-primary nb-btn-sm">
            {profile.onboarded ? 'Open Today' : 'Start Demo'}
          </Link>
        </div>
      </header>

      <main className="nb-landing-hero">
        <div className="nb-stack-lg">
          <div className="nb-stack">
            <Badge tone="primary" style={{ alignSelf: 'flex-start' }}>
              Bilingual Personal IELTS Companion · Bangladesh
            </Badge>
            <h1 className="nb-landing-title">
              Your Next IELTS Band Starts Here.
            </h1>
            <p style={{ fontSize: '1.08rem', color: 'var(--nb-muted)', maxWidth: 520 }}>
              A calm, distraction-free study command center built around daily clarity—not
              endless video libraries. Learn in English &amp; Bangla, practice with real
              split-pane timing, and fix every mistake with spaced retry.
            </p>
          </div>

          <div className="nb-row">
            <Link
              to={profile.onboarded ? '/today' : '/onboarding'}
              className="nb-btn nb-btn-primary"
            >
              {profile.onboarded ? 'Continue Studying' : 'Launch Personal Demo'}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/practice/reading-delta-01" className="nb-btn nb-btn-secondary">
              Try 5-Question Reading
            </Link>
          </div>

          <div className="nb-row" style={{ gap: 18, color: 'var(--nb-muted)', fontSize: '0.88rem' }}>
            <span className="nb-row" style={{ gap: 6 }}>
              <Target size={16} color="var(--nb-primary)" /> Honest metrics (no fake bands)
            </span>
            <span className="nb-row" style={{ gap: 6 }}>
              <BookOpen size={16} color="var(--nb-primary)" /> Computer-style split pane
            </span>
            <span className="nb-row" style={{ gap: 6 }}>
              <Languages size={16} color="var(--nb-primary)" /> EN + Bangla evidence
            </span>
          </div>
        </div>

        {/* Interactive Bilingual Preview Card */}
        <Card style={{ boxShadow: 'var(--nb-shadow-md)' }} className="nb-stack">
          <div className="nb-row-between">
            <Badge tone="success">
              <CheckCircle2 size={13} aria-hidden="true" /> Evidence Preview
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPreviewBn((prev) => !prev)}
            >
              {previewBn ? 'Hide Bangla' : 'Show Bangla'}
            </Button>
          </div>

          <p style={{ fontWeight: 600, fontSize: '0.96rem' }}>
            Q2: &ldquo;The pilot schools reported lower electricity bills than the previous year.&rdquo;
          </p>

          <div className="nb-row" style={{ gap: 8 }}>
            <Badge tone="danger">Your Answer: TRUE</Badge>
            <Badge tone="success">Correct: NOT GIVEN</Badge>
          </div>

          <div className="nb-evidence-quote">
            &ldquo;Indoor afternoon temperatures fell by an average of 2.6°C without requiring any
            additional electricity.&rdquo; — Paragraph B
          </div>

          <BilingualBlock
            showBn={previewBn}
            en="No additional electricity does not confirm whether total yearly bills were lower than the previous year."
            bn="প্যাসেজে বলা হয়েছে অতিরিক্ত বিদ্যুৎ ছাড়াই তাপমাত্রা কমেছে। কিন্তু আগের বছরের তুলনায় মোট বিদ্যুৎ বিল কমেছিল কি না—তা কোথাও উল্লেখ নেই। তাই উত্তর NOT GIVEN।"
          />
        </Card>
      </main>

      <footer className="nb-landing-footer">
        <p>
          <strong>NextBand</strong> — Independent English-learning and IELTS-style practice tool.
          Not affiliated with or endorsed by the IELTS Partners. Practice estimates and
          self-assessments are not official IELTS results.
        </p>
      </footer>
    </div>
  );
};
