import { CampaignSetupWizard } from './components/CampaignSetupWizard.tsx';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PlayerHudBar } from './components/PlayerHudBar.tsx';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { AchievementsPage } from './pages/AchievementsPage.tsx';
import { ChallengesPage } from './pages/ChallengesPage.tsx';
import { CodePracticePage } from './pages/CodePracticePage.tsx';
import {
  PRACTICE_LANGUAGE_ORDER,
  type PracticeLanguageId,
} from './data/languagePractice.ts';
import { CourseDetailsPage } from './pages/CourseDetailsPage.tsx';
import { CoursesPage } from './pages/CoursesPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LearningPathsPage } from './pages/LearningPathsPage.tsx';
import { LessonPage } from './pages/LessonPage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { MentorPage } from './pages/MentorPage.tsx';
import { PlaygroundPage } from './pages/PlaygroundPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import { SignupPage } from './pages/SignupPage.tsx';
import { StoryModePage } from './pages/StoryModePage.tsx';

function RouterOutlet() {
  const { route } = useApp();
  const cleanPath = route === '/' ? '/' : route.replace(/\/+$/, '');

  if (cleanPath === '/') return <HomePage />;
  if (cleanPath === '/courses') return <CoursesPage />;
  if (cleanPath === '/paths' || cleanPath === '/pricing') return <LearningPathsPage />;
  if (cleanPath.startsWith('/courses/')) {
    const slug = cleanPath.slice('/courses/'.length);
    return <CourseDetailsPage key={slug} slug={slug} />;
  }
  if (cleanPath.startsWith('/lesson/')) {
    const rest = cleanPath.slice('/lesson/'.length);
    const parts = rest.split('/stage/');
    const lessonId = parts[0];
    const parsedStage = Number(parts[1]);
    const initialStage =
      parsedStage === 1 || parsedStage === 2 || parsedStage === 3 || parsedStage === 4
        ? (parsedStage as 1 | 2 | 3 | 4)
        : undefined;
    return (
      <LessonPage
        key={`${lessonId}-${initialStage ?? 'default'}`}
        lessonId={lessonId}
        initialStage={initialStage}
      />
    );
  }
  if (cleanPath === '/playground') return <PlaygroundPage />;
  if (cleanPath === '/practice') return <CodePracticePage />;
  if (cleanPath.startsWith('/practice/')) {
    const langCandidate = cleanPath.slice('/practice/'.length) as PracticeLanguageId;
    if (PRACTICE_LANGUAGE_ORDER.includes(langCandidate)) {
      return <CodePracticePage initialLanguage={langCandidate} />;
    }
  }
  if (cleanPath === '/story') return <StoryModePage />;
  if (cleanPath === '/challenges') return <ChallengesPage />;
  if (cleanPath === '/achievements') return <AchievementsPage />;
  if (cleanPath === '/dashboard') return <DashboardPage />;
  if (cleanPath === '/mentor') return <MentorPage />;
  if (cleanPath === '/login') return <LoginPage />;
  if (cleanPath === '/signup') return <SignupPage />;
  if (cleanPath === '/profile') return <ProfilePage />;
  if (cleanPath === '/settings') return <SettingsPage />;

  return <HomePage />;
}

function GlobalSetupModal() {
  const { isSetupModalOpen, setSetupModalOpen } = useApp();
  if (!isSetupModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md overflow-y-auto">
      <div className="my-8 w-full max-w-5xl">
        <CampaignSetupWizard
          isModal
          onClose={() => setSetupModalOpen(false)}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="cosmos-backdrop flex min-h-screen flex-col text-slate-100">
        <Navbar />
        <PlayerHudBar />
        <main className="flex-1">
          <RouterOutlet />
        </main>
        <GlobalSetupModal />
        <Footer />
      </div>
    </AppProvider>
  );
}
