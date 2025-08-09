import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getNickname, getTimeBasedNickname, PERSONALITY_PROFILE } from '../../data/personalizedContent';

interface NicknameRotatorProps {
  interval?: number; // milliseconds between rotations
  timeBased?: boolean; // use time-based selection instead of random
  className?: string;
  size?: 'small' | 'medium' | 'large';
  showTransition?: boolean;
}

export const NicknameRotator: React.FC<NicknameRotatorProps> = ({
  interval = 4000,
  timeBased = false,
  className = '',
  size = 'medium',
  showTransition = true
}) => {
  const [currentNickname, setCurrentNickname] = useState('');
  const [nicknameIndex, setNicknameIndex] = useState(0);

  useEffect(() => {
    // Set initial nickname
    if (timeBased) {
      setCurrentNickname(getTimeBasedNickname());
    } else {
      setCurrentNickname(PERSONALITY_PROFILE.nicknames[0]);
    }

    // Set up rotation interval
    const rotationInterval = setInterval(() => {
      if (timeBased) {
        setCurrentNickname(getTimeBasedNickname());
      } else {
        setNicknameIndex(prev => {
          const nextIndex = (prev + 1) % PERSONALITY_PROFILE.nicknames.length;
          setCurrentNickname(PERSONALITY_PROFILE.nicknames[nextIndex]);
          return nextIndex;
        });
      }
    }, interval);

    return () => clearInterval(rotationInterval);
  }, [interval, timeBased]);

  const sizeClasses = {
    small: 'text-base',
    medium: 'text-lg',
    large: 'text-xl'
  };

  if (!showTransition) {
    return (
      <span className={`${sizeClasses[size]} ${className}`}>
        {currentNickname}
      </span>
    );
  }

  return (
    <div className={`inline-block ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={currentNickname}
          initial={{ opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.9 }}
          transition={{ 
            duration: 0.5,
            ease: "easeInOut"
          }}
          className={`${sizeClasses[size]} text-primary font-medium`}
        >
          {currentNickname}
        </motion.span>
      </AnimatePresence>
    </div>
  );
};