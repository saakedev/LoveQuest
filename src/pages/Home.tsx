/**
 * Home Page - Main hub after the cinematic transition
 * The heart of the LoveQuest experience
 */

import { motion } from 'motion/react';
import { useEffect } from 'react';
import AnniversaryCountdown from '@/components/AnniversaryCountdown';
import { PersonalizedGreeting } from '@/components/personalization/PersonalizedGreeting';
import { standardAnimations } from '@/utils/animations';
import { useCurrencyStore } from '@/store/currencyStore';
import { useQuestJournal } from '@/store/questJournal';
import { useMemoryAlbum } from '@/store/memoryAlbum';
import { logger } from '@/utils/logger';
import { getTimeBasedNickname, isBirthdayToday } from '@/data/personalizedContent';
import { Seal } from '@/components/ui/seal';
import { Flower2, Heart } from 'lucide-react';
import { TodaysQuestCard } from '@/components/TodaysQuestCard';
import { getContentFilter } from '@/utils/contentFilter';


/** A journal-style chapter mark: small roman numeral, title, hairline rule. */
const Chapter = ({ numeral, title }: { numeral: string; title: string }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="font-display text-sm italic text-primary">{numeral}</span>
    <span className="text-eyebrow uppercase font-semibold text-muted-foreground">{title}</span>
    <span className="h-px flex-1 bg-border" aria-hidden="true" />
  </div>
);

const Home = () => {
  const balance = useCurrencyStore(state => state.balance);
  const completedCount = useQuestJournal(state => Object.keys(state.completed).length);
  const memoriesAdded = useMemoryAlbum(state => state.added.length);
  // The family profile sees the page without Kat's nicknames
  const cleanMode = getContentFilter()?.isCleanMode() ?? false;

  const stats = {
    quests: completedCount,
    memories: memoriesAdded,
    coins: balance
  };

  // Log home page load with stats
  useEffect(() => {
    logger.userAction('Home Page Loaded', 'Home', { 
      stats,
      isFirstTimeUser: completedCount === 0,
      hasCompletedQuests: completedCount > 0
    });
  }, []);

  return (
    <div className="min-h-screen px-5 pt-10 pb-8 sm:px-8 bg-background">
      <div>
        <motion.div
          className="max-w-2xl mx-auto"
          variants={standardAnimations.staggerContainer}
          initial="initial"
          animate="animate"
        >
          {/* ELEGANT MAIN HEADER */}
          <motion.header
            className="mb-10"
            variants={standardAnimations.staggerChild}
          >
            <p className="font-hand text-xl text-primary mb-1">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            <motion.h1 
              className="font-display text-display text-foreground mb-3 font-medium"
            >
              {cleanMode
                ? 'Welcome back'
                : isBirthdayToday()
                  ? `Happy Birthday, ${getTimeBasedNickname()}`
                  : `Welcome back, ${getTimeBasedNickname()}`
              }
            </motion.h1>
            
            <p className="text-lg text-muted-foreground leading-relaxed">
              Your quests, memories and love notes, kept in one book.
            </p>
          </motion.header>

          {/* HERO: TODAY'S QUEST */}
          <motion.div
            className="mb-12"
            variants={standardAnimations.staggerChild}
          >
            <TodaysQuestCard completedCount={completedCount} />
          </motion.div>

          {/* DIGITAL SANCTUARY SECTION */}
          <motion.div
            className="mb-12"
            variants={standardAnimations.staggerChild}
          >
            <Chapter numeral="i." title="Welcome" />
            <div className="bg-card rounded-2xl p-8 border border-border page-shadow">
              <div className="text-center">
                <Seal icon={Flower2} className="mb-4" />
                <h2 className="font-display text-2xl text-foreground mb-4">
                  Welcome to Your Digital Sanctuary
                </h2>
                <p className="text-lg text-primary leading-relaxed max-w-2xl mx-auto">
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
            <Chapter numeral="ii." title="Our anniversary" />
            <AnniversaryCountdown />
          </motion.div>

          {/* TODAY'S LOVE NOTE */}
          <motion.div
            className="mb-12"
            variants={standardAnimations.staggerChild}
          >
            <Chapter numeral="iii." title="Today's love note" />
            <div className="bg-accent rounded-2xl p-8 border border-border page-shadow">
              <div className="text-center">
                <Seal icon={Heart} className="mb-4" />
                <h2 className="font-display text-2xl text-foreground mb-4">
                  Today's Love Note
                </h2>
                <p className="font-display italic text-lg text-primary leading-relaxed max-w-2xl mx-auto">
                  {cleanMode
                    ? 'This space is yours to explore, with quests, memories and surprises along the way.'
                    : isBirthdayToday()
                    ? `Happy Birthday, my beautiful ${getTimeBasedNickname()}! This entire digital world was created just for you, filled with adventures, surprises, and all my love. You deserve everything magical! 🎉`
                    : `Hello my sweet ${getTimeBasedNickname()}! This magical space is yours to explore, filled with love, quests, and surprises crafted just for you. Every moment here is a celebration of us! 💕`
                  }
                </p>
              </div>
            </div>
          </motion.div>

          {/* STATS OVERVIEW - Only show after first quest */}
          {completedCount > 0 && (
            <motion.div
              className="grid grid-cols-3 gap-3"
              variants={standardAnimations.staggerChild}
            >
              <div className="bg-card rounded-xl p-4 text-center border border-border">
                <div className="font-display text-2xl font-semibold tabular-nums text-foreground mb-1">{stats.quests}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Quests Complete</div>
              </div>
              
              <div className="bg-card rounded-xl p-4 text-center border border-border">
                <div className="font-display text-2xl font-semibold tabular-nums text-foreground mb-1">{stats.memories}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Memories Added</div>
              </div>
              
              <div className="bg-card rounded-xl p-4 text-center border border-border">
                <div className="font-display text-2xl font-semibold tabular-nums text-foreground mb-1">{balance}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Love Coins</div>
              </div>
            </motion.div>
          )}

        </motion.div>
      </div>
    </div>
  );
};

export default Home;