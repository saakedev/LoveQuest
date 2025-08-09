import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { Suspense, lazy, memo } from "react";
import { ProloguePage } from "./components/ProloguePage";
import { CinematicTransition } from "./components/CinematicTransition";
import Navigation from "./components/Navigation";
import { useTransitionState } from "./hooks/useTransitionState";
import { usePerformanceMonitor } from "./hooks/usePerformanceMonitor";
import { performanceLogger } from "./utils/performanceLogger";
import { performanceOptimizer } from "./utils/performanceOptimizer";
import { AestheticStatus } from "./components/AestheticStatus";
import { initializePreloading } from "./utils/preloadUtils";
import "./utils/aestheticTest"; // Auto-runs aesthetic tests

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
const NotFound = lazy(() => import("./pages/NotFound"));
const CornerCoinBalance = lazy(() => import("./components/currency/CornerCoinBalance").then(m => ({ default: m.CornerCoinBalance })));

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

  const handleBeginJourney = () => {
    startTransition('forward');
  };

  const handleTransitionComplete = () => {
    completeTransition();
    // Navigate to home after transition
    setTimeout(() => {
      window.history.pushState({}, '', '/home');
      window.dispatchEvent(new PopStateEvent('popstate'));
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
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<Home />} />
              <Route path="/timeline" element={<Timeline />} />
              <Route path="/quests" element={<Quests />} />
              <Route path="/store" element={<Store />} />
              <Route path="/memories" element={<Memories />} />
              <Route path="/keepsakes" element={<Keepsakes />} />
              <Route path="/test" element={<Test />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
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

      {/* Corner Coin Balance - Shows after first quest */}
      {showNavigation && (
        <Suspense fallback={null}>
          <CornerCoinBalance />
        </Suspense>
      )}

      {/* Aesthetic Revolution Status (development only) */}
      <AestheticStatus />
    </div>
  );
};

const App = () => (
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
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
