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

// Authentic typewriter using owner's voice and tone - Kat's favorites
const AuthenticNicknameTypewriter = () => {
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
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const currentMessage = messages[currentIndex];
    
    // If paused, wait before starting to delete
    if (isPaused) {
      const pauseTimeout = setTimeout(() => {
        setIsPaused(false);
        setIsDeleting(true);
      }, 2000);
      return () => clearTimeout(pauseTimeout);
    }
    
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < currentMessage.length) {
          // Still typing
          setDisplayText(currentMessage.slice(0, displayText.length + 1));
        } else {
          // Finished typing, pause before deleting
          setIsPaused(true);
        }
      } else {
        if (displayText.length > 0) {
          // Still deleting
          setDisplayText(displayText.slice(0, -1));
        } else {
          // Finished deleting, move to next message
          setIsDeleting(false);
          setCurrentIndex((prev) => (prev + 1) % messages.length);
        }
      }
    }, isDeleting ? 50 : 100);

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, isPaused, currentIndex, messages]);

  return (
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
              Happy Birthday, <AuthenticNicknameTypewriter />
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