import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, Sparkles } from 'lucide-react';

interface CoinEarnedProps {
  amount: number;
  message?: string;
  onComplete?: () => void;
}

export const CoinEarned: React.FC<CoinEarnedProps> = ({ 
  amount, 
  message,
  onComplete 
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [canDismiss, setCanDismiss] = useState(false);
  
  useEffect(() => {
    // Allow manual dismiss after 4 seconds minimum
    const dismissTimer = setTimeout(() => {
      setCanDismiss(true);
    }, 4000);
    
    // Auto-dismiss after 8 seconds if not manually dismissed
    const autoTimer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, 8000);
    
    return () => {
      clearTimeout(dismissTimer);
      clearTimeout(autoTimer);
    };
  }, [onComplete]);
  
  const handleDismiss = () => {
    if (canDismiss) {
      setIsVisible(false);
      onComplete?.();
    }
  };
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: -50 }}
          transition={{ 
            type: "spring", 
            stiffness: 300, 
            damping: 20 
          }}
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50"
          onClick={handleDismiss}
        >
          <div className={`bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-2xl p-6 shadow-2xl relative ${canDismiss ? 'cursor-pointer' : ''}`}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  duration: 1,
                  repeat: 2,
                  ease: "easeInOut"
                }}
              >
                <Coins size={32} />
              </motion.div>
              
              <motion.span 
                className="text-3xl font-bold"
                animate={{ 
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 0.5,
                  repeat: 3,
                  ease: "easeInOut"
                }}
              >
                +{amount}
              </motion.span>
              
              <motion.div
                animate={{ 
                  opacity: [0, 1, 0],
                  scale: [0.5, 1, 0.5]
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Sparkles size={24} />
              </motion.div>
            </div>
            
            {message && (
              <motion.p 
                className="text-center text-sm opacity-90"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {message}
              </motion.p>
            )}
            
            {canDismiss && (
              <motion.p 
                className="text-center text-xs opacity-70 mt-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Click to dismiss
              </motion.p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};