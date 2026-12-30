import React,{useEffect,useState} from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { BrandMark, Button, Card } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { useAuth } from '../../app/auth.tsx';
import { PwaInstallPanel, PwaNotice, usePwa } from '../../pwa/PwaProvider.tsx';

export const LandingPage: React.FC = () => {
  const {account}=useAuth();
  const [theme,setTheme]=useState<"light"|"dark">("light");
  const toggleTheme=()=>setTheme(t=>t==="light"?"dark":"light");
  useEffect(()=>{document.documentElement.setAttribute("data-theme",theme);document.documentElement.style.setProperty("--nb-text-scale","1");},[theme]);
  const { installed } = usePwa();
  if (installed || new URLSearchParams(window.location.search).get('launch') === 'pwa') {
    return <Navigate to={account?"/today":"/login"} replace />;
  }

  const skillCards = [
    {
      title: 'Listening',
      desc: 'Build key listening and form-filling skills.',
      img: ASSETS_3D.listening,
      cls: 'nb-skill-listening-card',
      to: '/listening',
    },
    {
      title: 'Reading',
      desc: 'Improve reading speed and answer accuracy.',
      img: ASSETS_3D.reading,
      cls: 'nb-skill-reading-card',
      to: '/practice?skill=reading',
    },
    {
      title: 'Writing',
      desc: 'Plan, write and review structured responses.',
      img: ASSETS_3D.writing,
      cls: 'nb-skill-writing-card',
      to: '/writing',
    },
    {
      title: 'Speaking',
      desc: 'Build fluency, clarity and confidence.',
      img: ASSETS_3D.speaking,
      cls: 'nb-skill-speaking-card',
      to: '/speaking',
    },
  ];

  return (
    <div className="nb-landing">
      <header className="nb-landing-nav">
        <BrandMark size={32} showWordmark showTagline />
        <div className="nb-landing-actions">
          <Button variant="ghost" size="sm" className="nb-landing-how" onClick={()=>document.getElementById("landing-skills")?.scrollIntoView({behavior:"smooth"})}>How it works</Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </Button>
          <Link
            to={account ? '/today' : '/login'}
            className="nb-btn nb-btn-secondary nb-btn-sm"
          >
            {account ? 'Open Today' : 'Sign in'}
          </Link>
        </div>
      </header>

      <main className="nb-landing-wrap">
        {/* Mint Hero Banner with 3D target-journey */}
        <PwaNotice />
        <section className="nb-hero-banner nb-landing-hero">
          <div className="nb-stack" style={{ gap: 14 }}>
            <h1 className="nb-landing-title">
              Your next IELTS <span className="nb-landing-title-break">band starts here.</span>
            </h1>
            <div className="nb-landing-track-pills"><span>Academic</span><span>General Training</span></div>
            <p className="nb-landing-description">
              Prepare for IELTS with a daily plan, four skill studios, timed mini mocks and bilingual English &amp; Bangla explanations.
            </p>
            <div className="nb-row nb-landing-ctas">
              <Link
                to={account ? '/today' : '/register'}
                className="nb-btn nb-btn-primary"
              >
                {account ? 'Open study plan' : 'Create account'}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                to={account?"/practice?skill=reading":"/login"}
                className="nb-btn nb-btn-secondary"
              >
                {account?"Try a reading drill":"Sign in"}
              </Link>
            </div>
            <p className="nb-disclaimer">
              Each demo learner gets a separate local study space. Cloud authentication is not connected yet.
            </p>
          </div>

          <img
            src={ASSETS_3D.targetJourney}
            alt=""
            width={220}
            height={220}
            className="nb-hero-art nb-landing-art"
          />
        </section>

        <div id="landing-skills" className="nb-row-between nb-landing-skills-heading">
          <h2>Practice all four IELTS skills</h2>
          <Link to={account?"/learn":"/register"} className="nb-btn nb-btn-ghost nb-btn-sm">{account?"Open lessons":"Get started"} <ArrowRight size={14} /></Link>
        </div>
        {/* 4 Pastel Skill Cards */}
        <section className="nb-skill-grid" aria-label="IELTS skills">
          {skillCards.map((skill) => (
            <Link key={skill.title} to={skill.to} className={`nb-skill-card ${skill.cls}`}>
              <img src={skill.img} alt="" width={66} height={66} className="nb-skill-art" />
              <div className="nb-stack-sm" style={{ gap: 4 }}>
                <h2 style={{ fontSize: '1.05rem' }}>{skill.title}</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--nb-muted)', lineHeight: 1.4 }}>
                  {skill.desc}
                </p>
              </div>
              <span style={{ alignSelf: 'flex-end', color: 'var(--nb-ink-secondary)' }}>
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </section>

        <PwaInstallPanel compact />
        {/* Independent practice bottom strip */}
        <Card className="nb-row-between" style={{ padding: '18px 24px' }}>
          <div className="nb-row" style={{ gap: 16 }}>
            <img
              src={ASSETS_3D.reading}
              alt=""
              width={56}
              height={56}
              style={{ width: 56, height: 56, objectFit: 'contain' }}
            />
            <div className="nb-stack-sm" style={{ gap: 2 }}>
              <h3>Independent IELTS-style practice</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>
                Realistic computer-style split-pane practice with Bangla explanations and zero
                fabricated scores.
              </p>
            </div>
          </div>
          <Link to="/practice" className="nb-btn nb-btn-primary nb-btn-sm">
            Start practice <ArrowRight size={14} />
          </Link>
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
