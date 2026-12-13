import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { getPersonalizedGreeting, getTimeBasedNickname } from '../../data/personalizedContent';
import { getContentFilter } from '../../utils/contentFilter';

interface PersonalizedGreetingProps {
  context?: 'morning' | 'afternoon' | 'evening' | 'night' | 'auto';
  showIcon?: boolean;
  className?: string;
  size?: 'small' | 'medium' | 'large';
}

export const PersonalizedGreeting: React.FC<PersonalizedGreetingProps> = ({
  context = 'auto',
  showIcon = true,
  className = '',
  size = 'medium'
}) => {
  const [greeting, setGreeting] = useState('');
  const [nickname, setNickname] = useState('');

  useEffect(() => {
    const contentFilter = getContentFilter();
    
    if (context === 'auto') {
      // Use content filter for appropriate greeting
      if (contentFilter) {
        setGreeting(contentFilter.getGreeting());
      } else {
        setGreeting(getPersonalizedGreeting());
      }
    } else {
      // Generate context-specific greeting
      const contextNickname = getTimeBasedNickname();
      setNickname(contextNickname);
      
      const contextGreetings = {
        morning: [
          `Good morning, ${contextNickname}! Ready to start another beautiful day?`,
          `Rise and shine, ${contextNickname}! Your smile is my favorite sunrise ☀️`,
          `Morning, beautiful ${contextNickname}! Hope you slept well 💕`
        ],
        afternoon: [
          `Hello there, ${contextNickname}! How's your day treating you?`,
          `Hey ${contextNickname}, thinking of you in the middle of my day 💭`,
          `Afternoon, sweet ${contextNickname}! You're my favorite notification 📱`
        ],
        evening: [
          `Good evening, ${contextNickname}! Ready to unwind together?`,
          `Hey ${contextNickname}, you made another day brighter just by being you ✨`,
          `Evening, my ${contextNickname}! Can't wait to hear about your day 🌙`
        ],
        night: [
          `Sweet dreams, ${contextNickname}! Dream of us tonight 💤`,
          `Goodnight, beautiful ${contextNickname}! Sleep tight 🌙`,
          `Rest well, my ${contextNickname}! I'll be thinking of you 💕`
        ]
      };
      
      const greetings = contextGreetings[context];
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
      setGreeting(randomGreeting);
    }
  }, [context]);

  const sizeClasses = {
    small: 'text-lg',
    medium: 'text-xl',
    large: 'text-2xl md:text-3xl'
  };

  const iconSizes = {
    small: 16,
    medium: 20,
    large: 24
  };

  return (
    <motion.div
      className={`flex items-center gap-3 ${sizeClasses[size]} ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {showIcon && (
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Heart 
            size={iconSizes[size]} 
            className="text-primary"
          />
        </motion.div>
      )}
      
      <motion.span
        className="font-display italic text-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        {greeting}
      </motion.span>
      
      {showIcon && (
        <motion.div
          animate={{ 
            opacity: [0.3, 0.8, 0.3],
            scale: [0.8, 1, 0.8]
          }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        >
          <Sparkles 
            size={iconSizes[size] - 4} 
            className="text-muted-foreground"
          />
        </motion.div>
      )}
    </motion.div>
  );
};