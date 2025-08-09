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
      {/* Living Watercolor Background */}
      <LivingBackground 
        mousePosition={mousePosition}
        animationIntensity="normal"
      />
      
      {/* Ethereal Memory Motes */}
      <MemoryMotesSystem density={4} />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <motion.div
          variants={standardAnimations.staggerContainer}
          initial="initial"
          animate="animate"
          className="max-w-4xl"
        >
          {/* Birthday Greeting */}
          <motion.h1 
            variants={standardAnimations.staggerChild}
            className="font-caveat text-4xl md:text-5xl lg:text-6xl text-foreground mb-4 leading-tight font-medium"
          >
            Happy Birthday, My Beautiful Princess! 🎂
          </motion.h1>

          {/* Personal Message */}
          <motion.p 
            variants={standardAnimations.staggerChild}
            className="font-caveat text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed"
          >
            This entire digital sanctuary was crafted just for you, sweetheart. Every quest, every memory, every corner of this space whispers how much you mean to me. Welcome to your personalized love story 💕
          </motion.p>

          {/* Birthday Decorative Elements */}
          <motion.div 
            variants={standardAnimations.staggerChild}
            className="flex items-center justify-center gap-4 mb-12 text-2xl opacity-70"
          >
            <span className="text-2xl animate-float" style={{ animationDelay: '0.5s' }}>🎂</span>
            <span className="text-2xl animate-sparkle" style={{ animationDelay: '1s' }}>✨</span>
            <span className="text-2xl animate-float" style={{ animationDelay: '1.5s' }}>🎉</span>
            <span className="text-2xl animate-sparkle" style={{ animationDelay: '2s' }}>💖</span>
            <span className="text-2xl animate-float" style={{ animationDelay: '2.5s' }}>🌸</span>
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
                className="font-caveat text-lg px-8 py-6 bg-gradient-romance hover:scale-105 transition-transform duration-300 dreamy-shadow"
              >
                Enter Your Birthday Surprise
              </Button>
            </motion.div>
            
            <motion.p 
              variants={standardAnimations.staggerChild}
              className="font-caveat text-lg text-muted-foreground"
            >
              Made with all my love, just for you, angel 💕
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

      {/* Bottom decoration */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-float opacity-40">
        <div className="text-3xl">🌹</div>
      </div>
    </motion.div>
  );
};