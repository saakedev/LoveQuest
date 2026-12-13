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
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 420 }}>
        <h1 style={{ fontSize: 22, marginBottom: 12 }}>LoveQuest couldn't connect</h1>
        <p style={{ opacity: 0.75, marginBottom: 20 }}>Check your internet connection and try again.</p>
        <button
          onClick={() => window.location.reload()}
          style={{ padding: '10px 20px', borderRadius: 999, border: 'none', background: '#e11d48', color: 'white', fontSize: 16, cursor: 'pointer' }}
        >
          Try again
        </button>
        <p style={{ marginTop: 20, fontSize: 12, opacity: 0.5 }}>{message}</p>
      </div>
    </div>
  );
}

start();
