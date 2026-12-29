import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Moon,
  RotateCcw,
  Sun,
  User,
} from 'lucide-react';
import { isDueToday } from '@nextband/domain';
import { Badge, BrandMark, Button } from '@nextband/ui';
import { useAppStore } from '../app/store.tsx';

export const AppShell: React.FC = () => {
  const { profile, reviewItems, toggleTheme, updateProfile } = useAppStore();
  const dueCount = reviewItems.filter((item) => isDueToday(item)).length;

  const navItems = [
    { to: '/today', label: 'Today', icon: CalendarCheck },
    { to: '/learn', label: 'Learn', icon: BookOpen },
    { to: '/practice', label: 'Practice', icon: ClipboardList },
    { to: '/review', label: 'Review', icon: RotateCcw, badge: dueCount > 0 ? dueCount : undefined },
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
            <BrandMark size={34} showWordmark showTagline />
          </NavLink>

          <div style={{ marginTop: 14 }}>
            <Badge tone="primary">
              {profile.track === 'academic' ? 'Academic Track' : 'General Training'}
            </Badge>
          </div>

          <nav className="nb-nav-list">
            {navItems.map(({ to, label, icon: Icon, badge }) => (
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
          <div className="nb-row-between">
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
            Independent practice companion. Not affiliated with IELTS Partners.
          </p>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="nb-mobile-header">
        <NavLink to="/today" style={{ textDecoration: 'none' }}>
          <BrandMark size={28} showWordmark />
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
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="nb-bottom-nav" aria-label="Mobile navigation">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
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
