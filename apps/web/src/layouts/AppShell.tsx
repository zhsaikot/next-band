import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  BookA,
  ClipboardCheck,
  Home,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  User,
} from 'lucide-react';
import { isDueToday } from '@nextband/domain';
import { Badge, BrandMark, Button } from '@nextband/ui';
import { useAppStore } from '../app/store.tsx';
import { PwaNotice } from '../pwa/PwaProvider.tsx';

export const AppShell: React.FC = () => {
  const { profile, reviewItems, toggleTheme, updateProfile } = useAppStore();
  const dueCount = reviewItems.filter((item) => isDueToday(item)).length;

  const desktopNavItems = [
    { to: '/today', label: 'Today', icon: Home },
    { to: '/learn', label: 'Learn', icon: BookOpen },
    { to: '/practice', label: 'Practice', icon: Target },
    { to: '/vocabulary', label: 'Vocabulary Studio', icon: BookA },
    { to: '/mock', label: 'IELTS mock tests', icon: ClipboardCheck },
    {
      to: '/review',
      label: 'Mistake Notebook',
      icon: RotateCcw,
      badge: dueCount > 0 ? dueCount : undefined,
    },
    { to: '/ai-coach', label: 'AI Coach', icon: Sparkles },
    { to: '/progress', label: 'Progress', icon: BarChart3 },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  // Vocabulary is a first-class destination; keep every existing primary tab.
  const mobileNavItems = [
    { to: '/today', label: 'Today', icon: Home },
    { to: '/learn', label: 'Learn', icon: BookOpen },
    { to: '/practice', label: 'Practice', icon: Target },
    { to: '/vocabulary', label: 'Vocab', icon: BookA },
    { to: '/mock', label: 'Mocks', icon: ClipboardCheck },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const cycleLanguage = () => {
    updateProfile({
      language: profile.language === 'bilingual' ? 'en' : 'bilingual',
    });
  };

  return (
    <div className="nb-shell">
      {/* Desktop Left Sidebar */}
      <aside className="nb-sidebar" aria-label="Primary navigation">
        <div>
          <NavLink to="/today" style={{ textDecoration: 'none' }}>
            <BrandMark size={30} showWordmark showTagline />
          </NavLink>

          <nav className="nb-nav-list">
            {desktopNavItems.map(({ to, label, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  ['nb-nav-link', isActive ? 'nb-nav-link-active' : ''].filter(Boolean).join(' ')
                }
              >
                <span className="nb-nav-link-inner">
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </span>
                {badge !== undefined && (
                  <Badge tone="warning" className="nb-tabular">
                    {badge}
                  </Badge>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="nb-sidebar-footer">
          <div className="nb-row-between" style={{ gap: 6 }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={cycleLanguage}
              aria-label="Toggle bilingual Bangla explanations"
            >
              {profile.language === 'en' ? 'EN Only' : 'EN + BN'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              aria-label={profile.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {profile.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </Button>
          </div>
          <p className="nb-disclaimer">
            Independent IELTS-style study tool. Not affiliated with IELTS Partners.
          </p>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="nb-mobile-header">
        <NavLink to="/today" style={{ textDecoration: 'none' }}>
          <BrandMark size={26} showWordmark showTagline />
        </NavLink>
        <div className="nb-row" style={{ gap: 6 }}>
          <Button variant="secondary" size="sm" onClick={cycleLanguage}>
            {profile.language === 'en' ? 'EN' : 'EN+BN'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            aria-label={profile.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {profile.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="nb-main">
        <PwaNotice />
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="nb-bottom-nav" aria-label="Mobile navigation">
        {mobileNavItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={to==='/vocabulary'?'Vocabulary Studio':undefined}
            className={({ isActive }) =>
              ['nb-bottom-link', isActive ? 'nb-bottom-link-active' : '']
                .filter(Boolean)
                .join(' ')
            }
          >
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
