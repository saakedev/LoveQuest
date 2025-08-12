/**
 * ProloguePage Component - Kat's Birthday Landing Experience
 * Cozy, lively, and filled with all her favorite things
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { standardAnimations } from '@/utils/animations';
import { logger } from '@/utils/logger';

interface ProloguePageProps {
  onBeginJourney: () => void;
}

// 🩸 BLOOD OATH TYPEWRITER - BULLETPROOF WITH PERMANENT DEBUG SYSTEM
const AuthenticNicknameTypewriter = () => {
  // DEBUG MODE - Set to true for production debugging
  const debugMode = import.meta.env.VITE_TYPEWRITER_DEBUG === 'true' || false;
  
  // Using YOUR actual voice and HER actual favorite nicknames from the personality analysis
  const messages = [
    'baby',
    'princess', 
    'beauty',
    'bunny',
    'pretty baby',
    'my girl',
    'angel',
    'sunshine',
    'kitten',
    'sweetheart'
  ];
  
  // EXPLICIT PHASE LOCK - Only one phase active at any time
  const [phase, setPhase] = useState<'typing' | 'pausing' | 'deleting'>('typing');
  const [messageIndex, setMessageIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [currentTimer, setCurrentTimer] = useState<NodeJS.Timeout | null>(null);

  // TIMER ISOLATION - Clear any existing timer before setting new one
  const clearCurrentTimer = () => {
    if (currentTimer) {
      clearTimeout(currentTimer);
      if (debugMode) console.log('[TIMER CLEARED]', currentTimer);
      setCurrentTimer(null);
    }
  };

  const setNewTimer = (callback: () => void, delay: number) => {
    clearCurrentTimer();
    const newTimer = setTimeout(callback, delay);
    setCurrentTimer(newTimer);
    if (debugMode) console.log('[TIMER SET]', newTimer, `delay: ${delay}ms`);
    return newTimer;
  };

  useEffect(() => {
    const currentMessage = messages[messageIndex];
    
    // PHASE LOCK LOGGING
    if (debugMode) {
      console.log('[PHASE]', phase, `"${displayText}" (${displayText.length}/${currentMessage.length})`);
    }
    
    switch (phase) {
      case 'typing':
        if (displayText.length < currentMessage.length) {
          // Continue typing
          setNewTimer(() => {
            setDisplayText(currentMessage.substring(0, displayText.length + 1));
          }, 150);
        } else {
          // Finished typing, move to pause phase
          if (debugMode) console.log('[PHASE CHANGE]', 'typing → pausing');
          setPhase('pausing');
        }
        break;
        
      case 'pausing':
        // Pause for reading, then move to deleting
        setNewTimer(() => {
          if (debugMode) console.log('[PHASE CHANGE]', 'pausing → deleting');
          setPhase('deleting');
        }, 3000);
        break;
        
      case 'deleting':
        if (displayText.length > 0) {
          // Continue deleting
          setNewTimer(() => {
            setDisplayText(displayText.substring(0, displayText.length - 1));
          }, 75);
        } else {
          // Finished deleting, move to next message and start typing
          const nextIndex = (messageIndex + 1) % messages.length;
          if (debugMode) console.log('[NICKNAME ADVANCE]', `${messageIndex} → ${nextIndex}`, `"${messages[messageIndex]}" → "${messages[nextIndex]}"`);
          setMessageIndex(nextIndex);
          if (debugMode) console.log('[PHASE CHANGE]', 'deleting → typing');
          setPhase('typing');
        }
        break;
    }

    // Cleanup timer on unmount
    return () => clearCurrentTimer();
  }, [displayText, phase, messageIndex, messages, currentTimer, debugMode]);

  return (
    <>
      <span className="text-black font-semibold">
        {displayText}
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="text-black/70 ml-1"
        >
          |
        </motion.span>
      </span>
      
      {/* IN-BROWSER DEBUG OVERLAY */}
      {debugMode && (
        <div className="fixed bottom-4 right-4 bg-black/90 text-white text-xs p-3 rounded-lg font-mono z-50 min-w-[200px]">
          <div className="text-yellow-400 font-bold mb-2">🩸 TYPEWRITER DEBUG</div>
          <div>Phase: <span className="text-green-400">{phase}</span></div>
          <div>Nickname: <span className="text-blue-400">{messages[messageIndex]}</span></div>
          <div>Timer Active: <span className="text-red-400">{currentTimer ? '✓' : '✗'}</span></div>
          <div>Letters: <span className="text-purple-400">{displayText.length}/{messages[messageIndex].length}</span></div>
          <div>Display: "<span className="text-cyan-400">{displayText}</span>"</div>
        </div>
      )}
    </>
  );
};



export const ProloguePage: React.FC<ProloguePageProps> = ({ onBeginJourney }) => {
  return (
    <motion.div 
      className="min-h-screen w-full relative overflow-hidden"
      style={{
        background: "#fdf2f8"
      }}
      variants={standardAnimations.pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Moving white gradients */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 1000px 500px at 50% 30%, rgba(236, 72, 153, 0.25) 0%, rgba(236, 72, 153, 0.08) 60%, transparent 80%)`
        }}
        animate={{
          background: [
            `radial-gradient(ellipse 1000px 500px at 50% 30%, rgba(236, 72, 153, 0.25) 0%, rgba(236, 72, 153, 0.08) 60%, transparent 80%)`,
            `radial-gradient(ellipse 1100px 550px at 30% 40%, rgba(236, 72, 153, 0.22) 0%, rgba(236, 72, 153, 0.07) 58%, transparent 78%)`,
            `radial-gradient(ellipse 950px 475px at 70% 50%, rgba(236, 72, 153, 0.28) 0%, rgba(236, 72, 153, 0.09) 62%, transparent 82%)`,
            `radial-gradient(ellipse 1050px 525px at 40% 20%, rgba(236, 72, 153, 0.24) 0%, rgba(236, 72, 153, 0.08) 59%, transparent 79%)`,
            `radial-gradient(ellipse 1000px 500px at 50% 30%, rgba(236, 72, 153, 0.25) 0%, rgba(236, 72, 153, 0.08) 60%, transparent 80%)`
          ]
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Gentle floating elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-pink-200/20 text-lg"
            style={{
              left: `${10 + (i * 6)}%`,
              top: `${15 + (i * 5)}%`,
            }}
            animate={{
              y: [-8, 8, -8],
              opacity: [0.2, 0.4, 0.2],
              rotate: [-3, 3, -3]
            }}
            transition={{
              duration: 8 + i * 1.5,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeInOut"
            }}
          >
            {['🌸', '✨', '💕', '🌿', '💫', '🦋', '🌺', '💖', '🌷', '🌹', '💝', '🌻', '🌼', '🤍', '🕊️'][i]}
          </motion.div>
        ))}
      </div>

      {/* Main Content - No boring box! */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-8 text-center">
        <motion.div
          variants={standardAnimations.staggerContainer}
          initial="initial"
          animate="animate"
          className="max-w-4xl"
        >
          {/* Birthday Greeting with typewriter nicknames */}
          <motion.div 
            variants={standardAnimations.staggerChild}
            className="mb-8"
          >
            <motion.h1 
              className="text-3xl md:text-4xl lg:text-5xl mb-4 leading-tight font-medium"
              style={{
                fontFamily: "'Comfortaa', cursive",
                color: "#be185d"
              }}
            >
              Happy Birthday, My <AuthenticNicknameTypewriter />
            </motion.h1>
          </motion.div>



          {/* Personal Message */}
          <motion.div
            variants={standardAnimations.staggerChild}
            className="mb-12"
          >
            <motion.p 
              className="text-lg md:text-xl font-caveat text-black max-w-2xl mx-auto leading-relaxed"
            >
              This entire digital sanctuary was crafted just for you, sweetheart. Every quest, every memory, every corner of this space whispers how much you mean to me.
            </motion.p>
          </motion.div>

          {/* Call to Action */}
          <motion.div 
            variants={standardAnimations.staggerChild}
            className="space-y-4"
          >
            <motion.div
              variants={standardAnimations.gentleHover}
              whileHover="hover"
              whileTap="tap"
            >
              <Button 
                onClick={() => {
                  logger.userAction('Enter Birthday Surprise Clicked', 'ProloguePage', { 
                    buttonText: 'Enter Your Birthday Surprise',
                    timestamp: new Date().toISOString()
                  });
                  onBeginJourney();
                }}
                size="lg"
                className="font-caveat text-lg px-10 py-4 bg-gradient-to-r from-pink-400 to-rose-400 text-white hover:from-pink-500 hover:to-rose-500 hover:scale-105 transition-all duration-300 rounded-full shadow-lg border-0"
              >
                Enter Your Birthday Surprise
              </Button>
            </motion.div>
            
            <motion.p 
              variants={standardAnimations.staggerChild}
              className="font-caveat text-base text-muted-foreground/80 mt-4"
            >
              Made with all my love, just for you, angel
            </motion.p>
          </motion.div>

          {/* Signature */}
          <motion.div 
            variants={standardAnimations.staggerChild}
            className="mt-16"
          >
            <p className="font-caveat text-xl text-pink-600/70">
              Made with love, ink, and a thousand butterflies
            </p>
          </motion.div>
        </motion.div>
      </div>




    </motion.div>
  );
};