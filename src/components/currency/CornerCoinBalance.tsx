import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useCurrencyStore } from '../../store/currencyStore';
import { useQuestStore } from '../../store/questStore';

export const CornerCoinBalance: React.FC = () => {
  const balance = useCurrencyStore(state => state.balance);
  const completedQuests = useQuestStore(state => state.completedQuests);
  
  // Only show after first quest completion
  if (completedQuests.length === 0) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8, x: 20 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        exit={{ opacity: 0, scale: 0.8, x: 20 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="fixed top-4 right-4 z-50"
      >
        <div className="bg-gradient-to-r from-pink-100 to-purple-100 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg border border-pink-200/50">
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <Sparkles className="w-4 h-4 text-pink-500" />
            </motion.div>
            <span className="font-caveat text-lg font-medium text-pink-700">
              {balance}
            </span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};