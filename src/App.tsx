import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { Suspense, lazy, memo, useState } from "react";
import { ProloguePage } from "./components/ProloguePage";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { CinematicTransition } from "./components/CinematicTransition";
import Navigation from "./components/Navigation";
import SimpleAuth, { UserProfile } from "./components/SimpleAuth";
import { useTransitionState } from "./hooks/useTransitionState";
import { usePerformanceMonitor } from "./hooks/usePerformanceMonitor";
import { performanceLogger } from "./utils/performanceLogger";
import { performanceOptimizer } from "./utils/performanceOptimizer";
import { initializeContentFilter } from "./utils/contentFilter";
import { initializeStorageService } from "./services/firebaseStorage";
import { AestheticStatus } from "./components/AestheticStatus";
import { DevTestLinks } from "./components/DevTestLinks";
import { LogViewer } from "./components/LogViewer";
import { NavigationDebugger } from "./components/NavigationDebugger";
import { initializePreloading } from "./utils/preloadUtils";
import { logger } from "./utils/logger";
import { nemesisScoring } from "./utils/nemesisScoring";
import { autoAudit } from "./utils/autoAudit";
import "./utils/aestheticTest"; // Auto-runs aesthetic tests

// DISABLED FOR BIRTHDAY LAUNCH - No more annoying scoring logs
// setTimeout(async () => {
//   // Run auto-audit first
//   const auditReport = await autoAudit.runFullAudit();
//   
//   // Then run nemesis scoring
//   const coderScore = nemesisScoring.selfEvaluate(
//     "Navigation and Logging System Fix", 
//     ['BIRTHDAY_EVENT', 'LOGGING_SYSTEM', 'QUEST_SYSTEM', 'NAVIGATION_FIX']
//   );
//   const nemesisReview = nemesisScoring.nemesisReview("Navigation and Logging System Fix", coderScore);
//   nemesisScoring.generateReport();
//   
//   // Log system health
//   logger.info('SYSTEM_HEALTH', `Auto-audit complete: ${auditReport.systemHealth}`, {
//     totalIssues: auditReport.totalIssues,
//     criticalIssues: auditReport.criticalIssues,
//     nemesisScore: nemesisReview.nemesisScore
//   });
// }, 3000);

// Initialize preloading early
initializePreloading();

// Lazy load route components for better initial performance
const Home = lazy(() => import("./pages/Home"));
const Timeline = lazy(() => import("./pages/Timeline"));
const Quests = lazy(() => import("./pages/Quests"));
const Store = lazy(() => import("./pages/Store"));
const Memories = lazy(() => import("./pages/Memories"));
const Keepsakes = lazy(() => import("./pages/Keepsakes"));
const Test = lazy(() => import("./pages/Test"));
const QuestSystemTest = lazy(() => import("./pages/QuestSystemTest"));
const ScheduledQuests = lazy(() => import("./pages/ScheduledQuests"));
const QuestCompletion = lazy(() => import("./pages/QuestCompletion"));
const NotFound = lazy(() => import("./pages/NotFound"));


// Loading component for Suspense fallback
const PageLoader = memo(() => {
  const { metrics } = usePerformanceMonitor();

  return (
    <div className="min-h-screen w-full flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground font-caveat">Loading magical experience...</p>
        {metrics.fps < 30 && (
          <p className="text-xs text-muted-foreground/60">
            Optimizing for your device...
          </p>
        )}
      </div>
    </div>
  );
});

PageLoader.displayName = 'PageLoader';

const queryClient = new QueryClient();

const AppContent = () => {
  const location = useLocation();
  const {
    transitionState,
    startTransition,
    completeTransition,
    isPrologue,
    isMain,
    isTransitioning
  } = useTransitionState();

  const { metrics } = usePerformanceMonitor();

  // Log page changes
  React.useEffect(() => {
    logger.userAction(`Page Load`, 'App', { 
      path: location.pathname, 
      state: location.state,
      isPrologue,
      isMain,
      isTransitioning
    });
  }, [location.pathname, isPrologue, isMain, isTransitioning]);

  const handleBeginJourney = () => {
    logger.userAction('Begin Journey Clicked', 'ProloguePage', { 
      transitionState,
      currentPath: location.pathname 
    });
    startTransition('forward');
  };

  const handleTransitionComplete = () => {
    logger.userAction('Transition Complete', 'CinematicTransition', { 
      from: 'prologue',
      to: 'main',
      transitionState 
    });
    completeTransition();
    
    // Only navigate to home if we're on the root path
    // Allow quest pages and other pages to stay where they are
    setTimeout(() => {
      const currentPath = location.pathname;
      if (currentPath === '/') {
        logger.userAction('Auto Navigate to Home', 'App', { 
          method: 'pushState',
          from: currentPath,
          reason: 'Root path redirect'
        });
        window.history.pushState({}, '', '/home');
        window.dispatchEvent(new PopStateEvent('popstate'));
      } else {
        logger.userAction('Skip Auto Navigate', 'App', { 
          currentPath,
          reason: 'User on specific page - no redirect needed'
        });
      }
    }, 100);
  };

  // Show navigation only when in main application (not on prologue)
  const showNavigation = isMain && !isTransitioning;

  return (
    <div className="min-h-screen w-full">
      {/* Always show prologue first */}
      {isPrologue && (
        <ProloguePage
          onBeginJourney={handleBeginJourney}
        />
      )}

      {/* Main application routes */}
      {isMain && (
        <div className="min-h-screen w-full">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Navigate to="/home" replace />} />
                <Route path="/home" element={<Home />} />
                <Route path="/timeline" element={<Timeline />} />
                <Route path="/quests" element={<Quests />} />
                <Route path="/quest/:questId" element={<QuestCompletion />} />
                <Route path="/store" element={<Store />} />
                <Route path="/memories" element={<Memories />} />
                <Route path="/keepsakes" element={<Keepsakes />} />
                {/* Development/Test Routes - Only in development */}
                {process.env.NODE_ENV === 'development' && (
                  <>
                    <Route path="/test" element={<Test />} />
                    <Route path="/quest-test" element={<QuestSystemTest />} />
                    <Route path="/scheduled-quests" element={<ScheduledQuests />} />
                  </>
                )}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </div>
      )}

      {/* Cinematic Transition Overlay */}
      <CinematicTransition
        isActive={isTransitioning}
        onComplete={handleTransitionComplete}
        direction="prologue-to-main"
      />

      {/* Conditional Navigation */}
      {showNavigation && <Navigation />}
    </div>
  );
};

const App = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const handleAuthenticated = (profile: UserProfile) => {
    logger.userAction('User Authenticated', 'SimpleAuth', { 
      profileId: profile.id,
      name: profile.name,
      hasAvatar: !!profile.avatar 
    });
    setUserProfile(profile);
    // Initialize content filter and storage service
    initializeContentFilter(profile);
    initializeStorageService(profile);
  };

  // Show profile auth if not authenticated
  if (!userProfile) {
    return <SimpleAuth onAuthenticated={handleAuthenticated} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true
          }}
        >
          <AppContent />
          <DevTestLinks />
          <LogViewer />
          <NavigationDebugger />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
