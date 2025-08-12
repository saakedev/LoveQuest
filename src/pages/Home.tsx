/**
 * Home Page - Main hub after the cinematic transition
 * The heart of the LoveQuest experience
 */

import { motion } from 'motion/react';
import { useEffect } from 'react';
import AnniversaryCountdown from '@/components/AnniversaryCountdown';
import { PersonalizedGreeting } from '@/components/personalization/PersonalizedGreeting';
import { standardAnimations } from '@/utils/animations';
import { useLoveQuestStore } from '@/store/loveQuestStore';
import { useCurrencyStore } from '@/store/currencyStore';
import { useQuestStore } from '@/store/questStore';
import { logger } from '@/utils/logger';
import { getTimeBasedNickname, isBirthdayToday } from '@/data/personalizedContent';


const Home = () => {
  const { 
    getUnlockedKeepsakesCount, 
    getFavoritedMemoriesCount
  } = useLoveQuestStore();
  
  const balance = useCurrencyStore(state => state.balance);
  const completedQuests = useQuestStore(state => state.completedQuests);

  const stats = {
    quests: completedQuests.length,
    keepsakes: getUnlockedKeepsakesCount(),
    memories: getFavoritedMemoriesCount(),
    coins: balance
  };

  // Log home page load with stats
  useEffect(() => {
    logger.userAction('Home Page Loaded', 'Home', { 
      stats,
      isFirstTimeUser: completedQuests.length === 0,
      hasCompletedQuests: completedQuests.length > 0
    });
  }, []);

  return (
    <div className="min-h-screen p-6 relative overflow-hidden bg-gradient-warm-blush">
      
      {/* SINGLE ELEGANT BEATING HEART - CENTERED */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.8, 1, 0.8]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <div 
          className="text-7xl"
          style={{ 
            filter: 'drop-shadow(0 0 25px rgba(236, 72, 153, 0.3))'
          }}
        >
          💕
        </div>
      </motion.div>
      
      {/* SUBTLE ROMANTIC ATMOSPHERE */}
      <motion.div
        className="absolute inset-0 opacity-20"
        animate={{
          opacity: [0.15, 0.25, 0.15]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          background: `radial-gradient(ellipse 600px 400px at 50% 50%, 
            rgba(244, 114, 182, 0.08) 0%, 
            transparent 70%
          )`
        }}
      />
      
      <div className="relative z-10">
        <motion.div
          className="max-w-4xl mx-auto"
          variants={standardAnimations.staggerContainer}
          initial="initial"
          animate="animate"
        >
          {/* ELEGANT MAIN HEADER */}
          <motion.div
            className="text-center mb-12"
            variants={standardAnimations.staggerChild}
          >
            <motion.h1 
              className="font-playfair text-3xl md:text-4xl lg:text-5xl text-pink-800 mb-4 font-medium"
              animate={{
                scale: [1, 1.01, 1]
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {isBirthdayToday() 
                ? `Happy Birthday ${getTimeBasedNickname()}! 🎂`
                : `Welcome back, ${getTimeBasedNickname()}! ✨`
              }
            </motion.h1>
            
            <p className="font-caveat text-lg md:text-xl color-rose-primary/80 max-w-2xl mx-auto leading-relaxed">
              Your magical sanctuary awaits, filled with love crafted just for you ✨
            </p>
          </motion.div>

          {/* DIGITAL SANCTUARY SECTION */}
          <motion.div
            className="mb-12"
            variants={standardAnimations.staggerChild}
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-pink-200/50 shadow-lg">
              <div className="text-center">
                <div className="text-3xl mb-4">🌸</div>
                <h2 className="font-playfair text-2xl text-pink-800 mb-4">
                  Welcome to Your Digital Sanctuary
                </h2>
                <p className="font-caveat text-lg text-pink-700 leading-relaxed max-w-2xl mx-auto">
                  Every quest, every memory, every corner of this space was designed with you in mind. 
                  This is your personal world of love and adventure.
                </p>
              </div>
            </div>
          </motion.div>

          {/* TWO YEAR ANNIVERSARY SECTION */}
          <motion.div
            className="mb-12"
            variants={standardAnimations.staggerChild}
          >
            <AnniversaryCountdown />
          </motion.div>

          {/* TODAY'S LOVE NOTE */}
          <motion.div
            className="mb-12"
            variants={standardAnimations.staggerChild}
          >
            <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-2xl p-8 border border-pink-200/50 shadow-lg">
              <div className="text-center">
                <div className="text-3xl mb-4">💕</div>
                <h2 className="font-playfair text-2xl text-pink-800 mb-4">
                  Today's Love Note
                </h2>
                <p className="font-caveat text-lg text-pink-700 leading-relaxed max-w-2xl mx-auto">
                  {isBirthdayToday() 
                    ? `Happy Birthday, my beautiful ${getTimeBasedNickname()}! This entire digital world was created just for you, filled with adventures, surprises, and all my love. You deserve everything magical! 🎉`
                    : `Hello my sweet ${getTimeBasedNickname()}! This magical space is yours to explore, filled with love, quests, and surprises crafted just for you. Every moment here is a celebration of us! 💕`
                  }
                </p>
              </div>
            </div>
          </motion.div>

          {/* STATS OVERVIEW - Only show after first quest */}
          {completedQuests.length > 0 && (
            <motion.div
              className="grid grid-cols-2 md:grid-cols-3 gap-4"
              variants={standardAnimations.staggerChild}
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 text-center border border-pink-200/30 shadow-sm">
                <div className="text-2xl font-bold text-pink-600 mb-1">{stats.quests}</div>
                <div className="text-sm font-caveat text-pink-700">Quests Complete</div>
              </div>
              
              <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 text-center border border-pink-200/30 shadow-sm">
                <div className="text-2xl font-bold text-pink-600 mb-1">{stats.memories}</div>
                <div className="text-sm font-caveat text-pink-700">Memories</div>
              </div>
              
              <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 text-center border border-pink-200/30 shadow-sm">
                <div className="text-2xl font-bold text-pink-600 mb-1">{balance}</div>
                <div className="text-sm font-caveat text-pink-700">Love Coins</div>
              </div>
            </motion.div>
          )}

        </motion.div>
      </div>
    </div>
  );
};

export default Home;