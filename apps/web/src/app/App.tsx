import React from 'react';
import { BrowserRouter, HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppStoreProvider, useAppStore } from './store.tsx';
import { AuthProvider,useAuth } from './auth.tsx';
import { AuthPage } from '../features/auth/AuthPage.tsx';
import { AppShell } from '../layouts/AppShell.tsx';
import { LandingPage } from '../features/landing/LandingPage.tsx';
import { OnboardingPage } from '../features/onboarding/OnboardingPage.tsx';
import { TodayPage } from '../features/today/TodayPage.tsx';
import { LearnHubPage, LessonDetailPage } from '../features/learn/LearnPages.tsx';
import { PracticeHubPage } from '../features/practice/PracticeHubPage.tsx';
import { MockCenterPage } from '../features/mock/MockCenterPage.tsx';
import { ReadingPlayerPage } from '../features/player/ReadingPlayerPage.tsx';
import { MockSessionPage } from '../features/full-mock/MockSessionPage.tsx';
import { MockReadingPage } from '../features/full-mock/MockReadingPage.tsx';
import { MockWritingPage } from '../features/full-mock/MockWritingPage.tsx';
import { MockSpeakingPage } from '../features/full-mock/MockSpeakingPage.tsx';
import { FullListeningExamRoute } from '../features/listening/FullListeningExam.tsx';
import { ListeningPlayerPage } from '../features/listening/ListeningPlayerPage.tsx';
import { WritingStudioPage } from '../features/writing/WritingStudioPage.tsx';
import { SpeakingStudioPage } from '../features/speaking/SpeakingStudioPage.tsx';
import { AICoachPage } from '../features/ai-coach/AICoachPage.tsx';
import { ResultsPage } from '../features/results/ResultsPage.tsx';
import { ReviewHubPage } from '../features/review/ReviewHubPage.tsx';
import { VocabularyPage } from '../features/review/VocabularyStudio.tsx';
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

// Hash routes share the same document. Reset the viewport on page changes so
// navigating from a lower settings/lessons section never hides a new page header.
// Filter/search-param changes intentionally keep the current scroll position.
function RouteScrollReset(){
  const {pathname}=useLocation();
  React.useLayoutEffect(()=>{window.scrollTo(0,0);},[pathname]);
  return null;
}
function RequireAccount(){
  const {account}=useAuth();const location=useLocation();
  if(!account)return <Navigate to="/login" replace state={{from:location.pathname+location.search}}/>;
  return <AppStoreProvider key={account.id} account={account}><Outlet/></AppStoreProvider>;
}
function RequireOnboarding(){
  const {profile}=useAppStore();
  return profile.onboarded?<Outlet/>:<Navigate to="/onboarding" replace/>;
}
function OnboardingRoute(){
  const {profile}=useAppStore();
  return profile.onboarded?<Navigate to="/today" replace/>:<OnboardingPage/>;
}
export const App: React.FC = () => (
  <AuthProvider>
    <Router>
      <RouteScrollReset/>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage key="login" mode="login"/>}/>
        <Route path="/register" element={<AuthPage key="register" mode="register"/>}/>
        <Route element={<RequireAccount/>}>
          <Route path="/onboarding" element={<OnboardingRoute/>}/>
          <Route element={<RequireOnboarding/>}>
            <Route path="/listening/exam/:packId" element={<FullListeningExamRoute/>}/>
            <Route path="/mock/session/:sessionId/reading" element={<MockReadingPage/>}/>
            <Route path="/mock/session/:sessionId/writing" element={<MockWritingPage/>}/>
            <Route path="/mock/session/:sessionId/speaking" element={<MockSpeakingPage/>}/>
            <Route path="/practice/:setId" element={<ReadingPlayerPage/>}/>
            <Route element={<AppShell/>}>
              <Route path="/today" element={<TodayPage/>}/>
              <Route path="/learn" element={<LearnHubPage/>}/>
              <Route path="/learn/:lessonId" element={<LessonDetailPage/>}/>
              <Route path="/practice" element={<PracticeHubPage/>}/>
              <Route path="/mock" element={<MockCenterPage/>}/>
              <Route path="/mock/session/:sessionId" element={<MockSessionPage/>}/>
              <Route path="/listening" element={<ListeningPlayerPage/>}/>
              <Route path="/writing" element={<WritingStudioPage/>}/>
              <Route path="/speaking" element={<SpeakingStudioPage/>}/>
              <Route path="/ai-coach" element={<AICoachPage/>}/>
              <Route path="/results/:attemptId" element={<ResultsPage/>}/>
              <Route path="/review" element={<ReviewHubPage/>}/>
              <Route path="/vocabulary" element={<VocabularyPage/>}/>
              <Route path="/progress" element={<ProgressPage/>}/>
              <Route path="/profile" element={<StudentHubPage/>}/>
              <Route path="/settings" element={<ProfileSettingsPage/>}/>
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </Router>
  </AuthProvider>
);
