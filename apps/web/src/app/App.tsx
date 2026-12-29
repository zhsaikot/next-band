import React from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStoreProvider } from './store.tsx';
import { AppShell } from '../layouts/AppShell.tsx';
import { LandingPage } from '../features/landing/LandingPage.tsx';
import { OnboardingPage } from '../features/onboarding/OnboardingPage.tsx';
import { TodayPage } from '../features/today/TodayPage.tsx';
import { LearnHubPage, LessonDetailPage } from '../features/learn/LearnPages.tsx';
import { PracticeHubPage } from '../features/practice/PracticeHubPage.tsx';
import { ReadingPlayerPage } from '../features/player/ReadingPlayerPage.tsx';
import { ResultsPage } from '../features/results/ResultsPage.tsx';
import { ReviewHubPage } from '../features/review/ReviewHubPage.tsx';
import { ProfileSettingsPage } from '../features/settings/ProfileSettingsPage.tsx';

const useHashRouter =
  import.meta.env.VITE_DEMO_MODE === 'true' ||
  (typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' ||
      window.location.protocol === 'about:' ||
      window.location.protocol === 'blob:' ||
      window.location.hostname.endsWith('github.io') ||
      window.location.pathname.endsWith('.html')));

const Router = useHashRouter ? HashRouter : BrowserRouter;

export const App: React.FC = () => (
  <AppStoreProvider>
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />

        {/* Focused chrome-free exam player */}
        <Route path="/practice/reading-delta-01" element={<ReadingPlayerPage />} />

        {/* Standard App Shell */}
        <Route element={<AppShell />}>
          <Route path="/today" element={<TodayPage />} />
          <Route path="/learn" element={<LearnHubPage />} />
          <Route path="/learn/:lessonId" element={<LessonDetailPage />} />
          <Route path="/practice" element={<PracticeHubPage />} />
          <Route path="/results/:attemptId" element={<ResultsPage />} />
          <Route path="/review" element={<ReviewHubPage />} />
          <Route path="/profile" element={<ProfileSettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  </AppStoreProvider>
);
