import React from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStoreProvider } from './store.tsx';
import { AppShell } from '../layouts/AppShell.tsx';
import { LandingPage } from '../features/landing/LandingPage.tsx';
import { OnboardingPage } from '../features/onboarding/OnboardingPage.tsx';
import { TodayPage } from '../features/today/TodayPage.tsx';
import { LearnHubPage, LessonDetailPage } from '../features/learn/LearnPages.tsx';
import { PracticeHubPage } from '../features/practice/PracticeHubPage.tsx';
import { MockCenterPage } from '../features/mock/MockCenterPage.tsx';
import { ReadingPlayerPage } from '../features/player/ReadingPlayerPage.tsx';
import { ListeningPlayerPage } from '../features/listening/ListeningPlayerPage.tsx';
import { WritingStudioPage } from '../features/writing/WritingStudioPage.tsx';
import { SpeakingStudioPage } from '../features/speaking/SpeakingStudioPage.tsx';
import { AICoachPage } from '../features/ai-coach/AICoachPage.tsx';
import { ResultsPage } from '../features/results/ResultsPage.tsx';
import { ReviewHubPage } from '../features/review/ReviewHubPage.tsx';
import { ProgressPage } from '../features/progress/ProgressPage.tsx';
import { StudentHubPage } from '../features/profile/StudentHubPage.tsx';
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

        {/* Distraction-free chrome-free exam player */}
        <Route path="/practice/reading-delta-01" element={<ReadingPlayerPage />} />

        {/* Standard App Shell */}
        <Route element={<AppShell />}>
          <Route path="/today" element={<TodayPage />} />
          <Route path="/learn" element={<LearnHubPage />} />
          <Route path="/learn/:lessonId" element={<LessonDetailPage />} />
          <Route path="/practice" element={<PracticeHubPage />} />
          <Route path="/mock" element={<MockCenterPage />} />
          <Route path="/listening" element={<ListeningPlayerPage />} />
          <Route path="/writing" element={<WritingStudioPage />} />
          <Route path="/speaking" element={<SpeakingStudioPage />} />
          <Route path="/ai-coach" element={<AICoachPage />} />
          <Route path="/results/:attemptId" element={<ResultsPage />} />
          <Route path="/review" element={<ReviewHubPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/profile" element={<StudentHubPage />} />
          <Route path="/settings" element={<ProfileSettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  </AppStoreProvider>
);
