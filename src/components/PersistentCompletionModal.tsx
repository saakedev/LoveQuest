/**
 * Persistent Completion Modal
 * 4-5 second minimum display with manual dismiss option
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Star, X } from 'lucide-react';
import { logger } from '@/utils/logger';

interface PersistentCompletionModalProps {
  isVisible: boolean;
  questTitle: string;
  coinsEarned: number;
  celebrationMessage: string;
  onComplete: () => void;
}

export const PersistentCompletionModal: React.FC<PersistentCompletionModalProps> = ({
  isVisible,
  questTitle,
  coinsEarned,
  celebrationMessage,
  onComplete
}) => {
  const [canDismiss, setCanDismiss] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(5);

  useEffect(() => {
    if (isVisible) {
      logger.userAction('Quest Completion Modal Shown', 'PersistentCompletionModal', {
        questTitle,
        coinsEarned,
        minimumDisplayTime: 5000
      });

      setCanDismiss(false);
      setTimeRemaining(5);

      // Start countdown
      const countdown = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(countdown);
            setCanDismiss(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdown);
    }
  }, [isVisible, questTitle, coinsEarned]);

  const handleDismiss = () => {
    if (!canDismiss) return;
    
    logger.userAction('Quest Completion Modal Dismissed', 'PersistentCompletionModal', {
      questTitle,
      coinsEarned,
      displayDuration: 5000 - (timeRemaining * 1000)
    });
    
    onComplete();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-3xl p-8 max-w-md w-full text-center relative overflow-hidden"
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Confetti Background */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: ['#ec4899', '#f97316', '#eab308', '#22c55e', '#3b82f6'][i % 5],
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    y: [0, -20, 0],
                    x: [0, Math.random() * 40 - 20, 0],
                    rotate: [0, 360],
                    scale: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.1,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>

            {/* Dismiss Button (only after countdown) */}
            {canDismiss && (
              <button
                onClick={handleDismiss}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
              >
                <X size={20} className="text-gray-500" />
              </button>
            )}

            {/* Countdown Timer (while waiting) */}
            {!canDismiss && (
              <div className="absolute top-4 right-4 bg-pink-100 text-pink-600 px-3 py-1 rounded-full text-sm font-medium">
                {timeRemaining}s
              </div>
            )}

            {/* Main Content */}
            <div className="relative z-10">
              {/* Celebration Icon */}
              <motion.div
                className="text-6xl mb-4"
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                🎉
              </motion.div>

              {/* Success Message */}
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Quest Complete!
              </h2>
              
              <p className="text-gray-600 mb-6">
                {celebrationMessage}
              </p>

              {/* Quest Title */}
              <div className="bg-pink-50 rounded-xl p-4 mb-6 border border-pink-200/50">
                <h3 className="font-semibold text-pink-800 text-lg">
                  {questTitle}
                </h3>
              </div>

              {/* Coin Reward */}
              <motion.div
                className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl p-6 text-white mb-6"
                animate={{ 
                  boxShadow: [
                    "0 0 20px rgba(251, 191, 36, 0.3)",
                    "0 0 40px rgba(251, 191, 36, 0.5)",
                    "0 0 20px rgba(251, 191, 36, 0.3)"
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <div className="flex items-center justify-center gap-3 mb-2">
                  <Gift size={24} />
                  <span className="text-2xl font-bold">+{coinsEarned} COINS</span>
                  <Gift size={24} />
                </div>
                <p className="text-yellow-100 text-sm">
                  Added to your love currency balance
                </p>
              </motion.div>

              {/* Motivational Message */}
              <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-xl p-4 border border-pink-200/50">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Star className="text-pink-500" size={20} />
                  <span className="font-semibold text-pink-800">Amazing work, princess!</span>
                  <Star className="text-pink-500" size={20} />
                </div>
                <p className="text-pink-700 text-sm">
                  Every quest you complete brings us closer together. You're absolutely incredible! 💕
                </p>
              </div>

              {/* Continue Button (only after countdown) */}
              {canDismiss && (
                <motion.button
                  onClick={handleDismiss}
                  className="mt-6 bg-gradient-to-r from-pink-500 to-rose-500 text-white px-8 py-3 rounded-xl font-bold text-lg hover:from-pink-600 hover:to-rose-600 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Continue Adventure
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};