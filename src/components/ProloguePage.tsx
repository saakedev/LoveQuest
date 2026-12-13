/**
 * ProloguePage Component - Kat's Birthday Landing Experience
 * Cozy, lively, and filled with all her favorite things
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { standardAnimations, usePrefersReducedMotion } from '@/utils/animations';
import { logger } from '@/utils/logger';
import { nextTypewriterStep, type TypewriterPhase } from '@/utils/typewriter';

interface ProloguePageProps {
  onBeginJourney: () => void;
}

// Her favorite nicknames, typed in this order and looped
const NICKNAMES = [
  'baby',
  'princess',
  'beauty',
  'bunny',
  'pretty baby',
  'my girl',
  'angel',
  'sunshine',
  'kitten',
  'sweetheart',
] as const;

// With reduced motion, whole nicknames swap at this pace instead of being typed
const REDUCED_MOTION_SWAP_MS = 3500;

const AuthenticNicknameTypewriter = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<TypewriterPhase>('typing');
  const [messageIndex, setMessageIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    if (prefersReducedMotion) {
      const timer = setTimeout(
        () => setMessageIndex((i) => (i + 1) % NICKNAMES.length),
        REDUCED_MOTION_SWAP_MS
      );
      return () => clearTimeout(timer);
    }

    const { next, delay } = nextTypewriterStep(
      { text: displayText, phase, index: messageIndex },
      NICKNAMES
    );
    const timer = setTimeout(() => {
      setDisplayText(next.text);
      setPhase(next.phase);
      setMessageIndex(next.index);
    }, delay);
    return () => clearTimeout(timer);
  }, [displayText, phase, messageIndex, prefersReducedMotion]);

  const shownText = prefersReducedMotion ? NICKNAMES[messageIndex] : displayText;

  return (
    <span aria-hidden="true" className="text-black font-semibold">
      {shownText}
      {/* The one looping accent in the app: a blinking caret, still when reduced motion is on */}
      <motion.span
        aria-hidden="true"
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: [1, 0, 1] }}
        transition={prefersReducedMotion ? { duration: 0 } : { duration: 1, repeat: Infinity }}
        className="text-foreground/70 ml-1"
      >
        |
      </motion.span>
    </span>
  );
};

export const ProloguePage: React.FC<ProloguePageProps> = ({ onBeginJourney }) => {
  return (
    <motion.div 
      className="min-h-screen w-full relative overflow-hidden"
      style={{
        background: "hsl(var(--paper))"
      }}
      variants={standardAnimations.pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
    >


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
              className="font-display text-display mb-4 font-medium text-primary"
              aria-label="Happy Birthday, My love"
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
              className="text-lg md:text-xl font-display italic text-black max-w-2xl mx-auto leading-relaxed"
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
                className="text-lg px-10 py-4 bg-primary text-white hover:bg-primary/90 hover:scale-105 transition-all duration-300 rounded-full shadow-lg border-0"
              >
                Enter Your Birthday Surprise
              </Button>
            </motion.div>
            
            <motion.p 
              variants={standardAnimations.staggerChild}
              className="font-hand text-base text-muted-foreground/80 mt-4"
            >
              Made with all my love, just for you, angel
            </motion.p>
          </motion.div>

          {/* Signature */}
          <motion.div 
            variants={standardAnimations.staggerChild}
            className="mt-16"
          >
            <p className="font-hand text-xl text-primary/70">
              Made with love, ink, and a thousand butterflies
            </p>
          </motion.div>
        </motion.div>
      </div>




    </motion.div>
  );
};