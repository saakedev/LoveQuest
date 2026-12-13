import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import './index.css'
import { initFirebase } from './lib/firebase'
import { pullBeforeStart, startProgressSync } from './services/progressSync'

const root = createRoot(document.getElementById("root")!);

// Firebase must be initialised before the app's modules load, because several of them
// create Firestore/Functions/Storage handles when they are imported.
async function start() {
  try {
    await initFirebase();
  } catch (error) {
    console.error('[LoveQuest] Firebase failed to start', error);
    renderStartupError((error as Error).message);
    return;
  }
  // Bring in progress saved from another device before the stores read localStorage.
  await pullBeforeStart();
  const { default: App } = await import('./App.tsx');
  // reducedMotion="user": Motion skips movement/scale animations when the OS asks for reduced motion.
  root.render(
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  );
  startProgressSync();
}

function renderStartupError(message: string) {
  root.render(
    <div role="alert" className="min-h-screen flex items-center justify-center bg-background p-6 text-center">
      <div className="max-w-[420px]">
        <h1 className="mb-3 text-2xl text-foreground">LoveQuest couldn't connect</h1>
        <p className="mb-5 text-muted-foreground">Check your internet connection and try again.</p>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 py-2.5 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Try again
        </button>
        <p className="mt-5 text-xs text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

start();
