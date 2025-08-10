/**
 * ProloguePage Component
 * Self-contained landing experience without navigation bar
 * Act I of the two-act structure
 */

import React from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { standardAnimations } from '@/utils/animations';
import { LivingBackground } from './LivingBackground';
import { MemoryMotesSystem } from './MemoryMotesSystem';
import { useMouseParallax } from '@/hooks/useMouseParallax';

interface ProloguePageProps {
  onBeginJourney: () => void;
}

export const ProloguePage: React.FC<ProloguePageProps> = ({ onBeginJourney }) => {
  const mousePosition = useMouseParallax(true);

  return (
    <motion.div 
      className="min-h-screen w-full relative overflow-hidden"
      variants={standardAnimations.pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Cozy Birthday Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Warm, cozy gradient base */}
        <div 
          className="absolute inset-0 bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(251, 207, 232, 0.3) 0%, transparent 60%),
              radial-gradient(circle at 80% 20%, rgba(254, 215, 215, 0.25) 0%, transparent 50%),
              radial-gradient(circle at 60% 80%, rgba(253, 230, 138, 0.2) 0%, transparent 70%)
            `
          }}
        />
        
        {/* Soft texture overlay */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              repeating-linear-gradient(
                45deg,
                transparent,
                transparent 2px,
                rgba(255, 255, 255, 0.03) 2px,
                rgba(255, 255, 255, 0.03) 4px
              )
            `
          }}
        />
      </div>
      
      {/* Gentle floating elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-pink-200/40 text-sm"
            style={{
              left: `${20 + (i * 15)}%`,
              top: `${30 + (i * 10)}%`,
            }}
            animate={{
              y: [-10, 10, -10],
              opacity: [0.2, 0.4, 0.2],
              rotate: [-5, 5, -5]
            }}
            transition={{
              duration: 8 + i * 2,
              repeat: Infinity,
              delay: i * 1.5,
              ease: "easeInOut"
            }}
          >
            {['🌸', '✨', '🤍', '🌿', '💫', '🕊️'][i]}
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-8 text-center">
        <motion.div
          variants={standardAnimations.staggerContainer}
          initial="initial"
          animate="animate"
          className="max-w-3xl bg-white/20 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-white/30"
        >
          {/* Birthday Greeting */}
          <motion.h1 
            variants={standardAnimations.staggerChild}
            className="font-playfair text-3xl md:text-4xl lg:text-5xl text-foreground mb-6 leading-tight font-normal"
          >
            Happy Birthday, My Beautiful Princess
          </motion.h1>

          {/* Personal Message */}
          <motion.p 
            variants={standardAnimations.staggerChild}
            className="font-caveat text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed"
          >
            This entire digital sanctuary was crafted just for you, sweetheart. Every quest, every memory, every corner of this space whispers how much you mean to me.
          </motion.p>

          {/* Simple Decorative Elements */}
          <motion.div 
            variants={standardAnimations.staggerChild}
            className="flex items-center justify-center gap-6 mb-16 text-xl opacity-60"
          >
            <span className="animate-float" style={{ animationDelay: '0.5s' }}>🌸</span>
            <span className="animate-sparkle" style={{ animationDelay: '1s' }}>✨</span>
            <span className="animate-float" style={{ animationDelay: '1.5s' }}>🌸</span>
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
                onClick={onBeginJourney}
                size="lg"
                className="font-playfair text-base px-10 py-4 bg-gradient-to-r from-pink-200 to-pink-300 text-pink-800 hover:from-pink-300 hover:to-pink-400 hover:scale-105 transition-all duration-300 rounded-full shadow-lg border-0"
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
            <p className="font-caveat text-xl text-dusty-lavender">
              Made with love, ink, and a thousand butterflies
            </p>
          </motion.div>
        </motion.div>
      </div>


    </motion.div>
  );
};