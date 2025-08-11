import { useState, useEffect } from 'react';
import MegaEventQuest from '@/components/MegaEventQuest';
import TimedQuestTab from '@/components/TimedQuestTab';
import { CoinEarned } from '@/components/currency';
import { useCurrencyStore } from '@/store/currencyStore';
import { katEngine } from '@/services/katEngine';
import { Calendar, Clock, Zap } from 'lucide-react';
import { logger } from '@/utils/logger';

interface CelebrationData {
  coinReward: number;
  celebrationMessage: string;
  quest: any;
}



type QuestFilter = 'mega' | 'all' | 'daily' | 'weekly' | 'event';

const Quests = () => {
  const [celebrationData, setCelebrationData] = useState<CelebrationData | null>(null);
  const [activeFilter, setActiveFilter] = useState<QuestFilter>('mega'); // Default to mega event

  // Log page load
  useEffect(() => {
    logger.userAction('Quests Page Loaded', 'Quests', { 
      defaultFilter: activeFilter,
      coinBalance: useCurrencyStore.getState().balance
    });
  }, []);

  // Log filter changes
  useEffect(() => {
    if (activeFilter !== 'mega') { // Don't log initial load
      logger.userAction(`Quest Filter Changed`, 'Quests', { 
        newFilter: activeFilter,
        previousFilter: 'previous' // Could track this better
      });
    }
  }, [activeFilter]);

  const handleGenerateQuest = async (type: 'daily' | 'weekly') => {
    logger.userAction(`Generate ${type} Quest Clicked`, 'Quests', { questType: type });
    
    try {
      const quest = await katEngine.generateQuest(
        type === 'daily' ? 'daily_life' : 'future',
        type === 'daily' ? 'easy' : 'medium',
        {
          questType: type,
          personalityProfile: 'ultimate_kat_analysis',
          usePersonalizedContent: true
        }
      );
      
      if (quest) {
        logger.questGenerated(quest);
        // TODO: Add quest to store or show in modal
      }
    } catch (error) {
      logger.error('QUEST_GENERATION', `Failed to generate ${type} quest`, error as Error, { questType: type });
    }
  };


  return (
    <div className="min-h-screen pt-8 pb-24 px-4 relative overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
      {/* Beautiful Header */}
      <div className="text-center mb-8">
        <h1 className="font-playfair text-5xl md:text-6xl bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent mb-4">
          Love Quests
        </h1>
        
        {/* Beautiful Coin Balance */}
        <div className="inline-flex items-center gap-3 bg-gradient-to-r from-pink-400 to-rose-400 text-white px-6 py-3 rounded-2xl shadow-lg mb-4">
          <div className="text-2xl">💕</div>
          <div>
            <div className="text-xl font-semibold">{useCurrencyStore.getState().balance} Coins</div>
            <div className="text-xs opacity-90">Love Currency</div>
          </div>
        </div>
        
        <p className="text-pink-700/70 text-lg max-w-md mx-auto">
          Complete quests to earn rewards and create beautiful memories together ✨
        </p>
      </div>

      {/* Beautiful Tab Navigation */}
      <div className="flex justify-center mb-8">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-pink-200/50">
          <div className="flex items-center gap-1">
            {[
              { key: 'mega', label: 'MEGA EVENT', icon: Zap, special: true },
              { key: 'daily', label: 'Daily', icon: Clock },
              { key: 'weekly', label: 'Weekly', icon: Calendar }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeFilter === tab.key;
              
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    logger.userAction(`Quest Tab Clicked`, 'Quests', { 
                      tabKey: tab.key,
                      tabLabel: tab.label,
                      wasActive: isActive
                    });
                    setActiveFilter(tab.key as QuestFilter);
                  }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 relative ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-400 to-rose-500 text-white shadow-md'
                      : 'text-pink-700/70 hover:bg-pink-50 hover:text-pink-800'
                  }`}
                >
                  <Icon size={18} />
                  <span className="font-semibold">{tab.label}</span>
                  {isActive && tab.special && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto">
        {activeFilter === 'mega' ? (
          <MegaEventQuest />
        ) : activeFilter === 'daily' ? (
          <TimedQuestTab type="daily" onGenerateQuest={handleGenerateQuest} />
        ) : activeFilter === 'weekly' ? (
          <TimedQuestTab type="weekly" onGenerateQuest={handleGenerateQuest} />
        ) : null}
      </div>
      
      {/* Motivational message */}
      <div className="text-center mt-12">
        <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-pink-200/50">
          <p className="text-lg font-semibold text-pink-800 mb-2">
            Remember, my love...
          </p>
          <p className="text-sm text-pink-700">
            Every quest completed is another memory we create together. 
            The real treasure isn't the reward—it's the journey we share. 💕
          </p>
        </div>
      </div>
      
      {/* Coin Earned Celebration */}
      {celebrationData && (
        <CoinEarned
          amount={celebrationData.coinReward}
          message={celebrationData.celebrationMessage}
          onComplete={() => setCelebrationData(null)}
        />
      )}
    </div>
  );
};

export default Quests;