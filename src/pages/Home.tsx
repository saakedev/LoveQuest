/**
 * Home Page - Main hub after the cinematic transition
 * The heart of the LoveQuest experience
 */

import { motion } from 'motion/react';
import { useEffect } from 'react';
import AnniversaryCountdown from '@/components/AnniversaryCountdown';
import { standardAnimations } from '@/utils/animations';
import { useLoveQuestStore } from '@/store/loveQuestStore';
import { useCurrencyStore } from '@/store/currencyStore';
import { useQuestStore } from '@/store/questStore';
import { logger } from '@/utils/logger';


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
    <div 
      className="min-h-screen p-6 relative overflow-hidden"
    >
      {/* Layer 1: Base Pink Fill - Like bucket tool fill (lighter) */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #f9a8d4 100%)"
        }}
      />
      
      {/* Layer 2: Beating Heart with Romantic Glow */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{
          scale: [1, 1.15, 1, 1.08, 1],
          opacity: [0.8, 1, 0.8, 0.95, 0.8]
        }}
        transition={{
          duration: 1.2,
          repeat: Infinity,
          ease: "easeInOut",
          times: [0, 0.3, 0.5, 0.7, 1]
        }}
      >
        <div className="relative">
          {/* Heart emoji with multiple glow layers */}
          <div 
            className="text-9xl absolute inset-0 blur-3xl"
            style={{ 
              color: 'rgba(236, 72, 153, 0.6)',
              transform: 'scale(1.5)'
            }}
          >
            💕
          </div>
          <div 
            className="text-9xl absolute inset-0 blur-2xl"
            style={{ 
              color: 'rgba(219, 39, 119, 0.7)',
              transform: 'scale(1.3)'
            }}
          >
            💕
          </div>
          <div 
            className="text-9xl absolute inset-0 blur-xl"
            style={{ 
              color: 'rgba(236, 72, 153, 0.8)',
              transform: 'scale(1.1)'
            }}
          >
            💕
          </div>
          <div 
            className="text-9xl relative z-10"
            style={{ 
              color: 'rgba(236, 72, 153, 0.9)',
              filter: 'drop-shadow(0 0 20px rgba(236, 72, 153, 0.5))'
            }}
          >
            💕
          </div>
        </div>
      </motion.div>
      
      {/* Pinkish Smoke Effects - Multiple layers for depth */}
      <motion.div
        className="absolute inset-0"
        animate={{
          x: [-20, 20, -20],
          y: [-10, 10, -10],
          rotate: [0, 2, -2, 0]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          background: `
            radial-gradient(ellipse 600px 400px at 20% 60%, 
              rgba(244, 114, 182, 0.15) 0%, 
              rgba(236, 72, 153, 0.1) 40%, 
              transparent 70%
            ),
            radial-gradient(ellipse 500px 350px at 80% 30%, 
              rgba(219, 39, 119, 0.12) 0%, 
              rgba(244, 114, 182, 0.08) 50%, 
              transparent 75%
            )
          `
        }}
      />
      
      <motion.div
        className="absolute inset-0"
        animate={{
          x: [15, -15, 15],
          y: [8, -8, 8],
          rotate: [0, -1.5, 1.5, 0]
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1
        }}
        style={{
          background: `
            radial-gradient(ellipse 700px 500px at 70% 70%, 
              rgba(251, 207, 232, 0.2) 0%, 
              rgba(236, 72, 153, 0.12) 35%, 
              transparent 65%
            ),
            radial-gradient(ellipse 400px 300px at 30% 20%, 
              rgba(244, 114, 182, 0.18) 0%, 
              rgba(219, 39, 119, 0.1) 45%, 
              transparent 70%
            )
          `
        }}
      />
      
      {/* Magical Sparkle Smoke */}
      <motion.div
        className="absolute inset-0"
        animate={{
          opacity: [0.3, 0.6, 0.3],
          scale: [0.98, 1.02, 0.98]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5
        }}
        style={{
          background: `
            radial-gradient(ellipse 900px 300px at 50% 80%, 
              rgba(251, 207, 232, 0.25) 0%, 
              rgba(244, 114, 182, 0.15) 30%, 
              rgba(236, 72, 153, 0.08) 60%, 
              transparent 85%
            )
          `
        }}
      />
      
      <div className="relative z-10">
      <motion.div
        className="max-w-4xl mx-auto"
        variants={standardAnimations.staggerContainer}
        initial="initial"
        animate="animate"
      >
        {/* Main Header */}
        <motion.div
          className="text-center mb-8"
          variants={standardAnimations.staggerChild}
        >
          <motion.h1 
            className="font-playfair text-3xl md:text-4xl text-black mb-3 font-medium"
            animate={{
              scale: [1, 1.02, 1]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            Your Birthday Adventure Awaits! 🍰
          </motion.h1>
          
          <p className="font-caveat text-lg text-black/60 max-w-xl mx-auto">
            Ready to explore your personalized world of quests and surprises?
          </p>
        </motion.div>

        {/* Stats Overview - Hidden until first quest completion */}
        {completedQuests.length > 0 && (
          <motion.div
            className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-12"
            variants={standardAnimations.staggerChild}
          >
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-6 text-center border border-pink-200/30 shadow-lg">
              <div className="text-3xl font-bold text-pink-600 mb-2">{stats.quests}</div>
              <div className="text-sm font-caveat text-black/60">Adventures Complete</div>
            </div>
            
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-6 text-center border border-pink-200/30 shadow-lg">
              <div className="text-3xl font-bold text-pink-600 mb-2">{stats.memories}</div>
              <div className="text-sm font-caveat text-black/60">Precious Memories</div>
            </div>
            
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-6 text-center border border-pink-200/30 shadow-lg">
              <div className="text-3xl font-bold text-pink-600 mb-2">{stats.keepsakes}</div>
              <div className="text-sm font-caveat text-black/60">Treasures Found</div>
            </div>
          </motion.div>
        )}

        {/* Cozy Welcome Card */}
        <motion.div
          className="text-center mb-12"
          variants={standardAnimations.staggerChild}
        >
          <div className="bg-white/15 backdrop-blur-sm rounded-3xl p-10 border border-white/20 shadow-lg max-w-4xl mx-auto">
            <div className="text-4xl mb-6">🌸</div>
            
            <h3 className="font-playfair text-2xl mb-6 text-black">
              Welcome to Your Digital Sanctuary
            </h3>
            
            <p className="font-caveat text-lg text-black/70 leading-relaxed">
              Every corner of this space was crafted with love, just for you.
            </p>
          </div>
        </motion.div>

        {/* Anniversary Countdown */}
        <motion.div
          className="mb-20 max-w-2xl mx-auto"
          variants={standardAnimations.staggerChild}
        >
          <AnniversaryCountdown />
        </motion.div>

        {/* Birthday Love Note */}
        <motion.div
          className="mt-20 text-center"
          variants={standardAnimations.staggerChild}
        >
          <div className="bg-white/15 backdrop-blur-sm rounded-3xl p-10 border border-white/20 shadow-lg max-w-4xl mx-auto">
            <div className="text-4xl mb-6">🌸</div>
            
            <h3 className="font-playfair text-2xl mb-6 text-black">
              Today's Love Note
            </h3>
            
            <p className="font-caveat text-lg text-black/80 leading-relaxed">
              Happy Birthday, my beautiful princess! This entire digital world was created just for you, filled with adventures, surprises, and all my love. You deserve everything magical! 🎉💕
            </p>
          </div>
        </motion.div>


      </motion.div>
      </div>
    </div>
  );
};

export default Home;