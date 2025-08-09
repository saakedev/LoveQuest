import { useState } from 'react';
import { motion } from 'motion/react';
import FloatingElements from '@/components/FloatingElements';
import { QuestCard } from '@/components/quests';
import { CoinBalance, CoinEarned } from '@/components/currency';
import { useQuestStore } from '@/store/questStore';
import { useCurrencyStore } from '@/store/currencyStore';
import { getPersonalizedGreeting, getCelebrationMessage } from '@/data/personalizedContent';
import { Trophy, Sparkles } from 'lucide-react';

interface CelebrationData {
  coinReward: number;
  celebrationMessage: string;
  quest: any;
}



const Quests = () => {
  const [celebrationData, setCelebrationData] = useState<CelebrationData | null>(null);
  
  // Use stable selectors to prevent infinite loops
  const allQuests = useQuestStore(state => state.availableQuests);
  const completeQuest = useQuestStore(state => state.completeQuest);
  const earnCoins = useCurrencyStore(state => state.earnCoins);
  
  // Filter quests in component to avoid selector issues
  const availableQuests = allQuests.filter(q => !q.isCompleted);
  const completedQuests = allQuests.filter(q => q.isCompleted);
  
  const handleQuestComplete = (questId: string, data?: any) => {
    const quest = availableQuests.find(q => q.id === questId);
    if (!quest || quest.isCompleted) return;
    
    // Complete the quest
    completeQuest(questId, data);
    
    // Award coins
    earnCoins(
      quest.coinReward, 
      quest.title,
      `Completed "${quest.title}" and earned ${quest.coinReward} coins`
    );
    
    // Set celebration data
    setCelebrationData({
      coinReward: quest.coinReward,
      celebrationMessage: getCelebrationMessage('encouragement'),
      quest
    });
    
    // Clear celebration after animation
    setTimeout(() => setCelebrationData(null), 3000);
  };

  const completedCount = completedQuests.length;
  const totalCount = availableQuests.length + completedCount;

  return (
    <div className="min-h-screen pt-8 pb-24 px-4 relative overflow-hidden">
      <FloatingElements />
      
      {/* Floating decorations */}
      <motion.div
        className="absolute top-16 right-8 text-3xl opacity-30 animate-float"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 1 }}
      >
        🏆
      </motion.div>

      {/* Header */}
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="flex items-center justify-center gap-4 mb-4">
          <h1 className="font-playfair text-5xl md:text-6xl text-primary">
            Love Quests
          </h1>
          <CoinBalance size="large" />
        </div>
        <p className="font-caveat text-2xl text-secondary max-w-md mx-auto mb-6">
          {getPersonalizedGreeting().split('!')[0]}! Complete quests to earn coins ✨
        </p>

        {/* Progress indicator */}
        <motion.div
          className="bg-white/60 backdrop-blur-sm rounded-full p-4 max-w-sm mx-auto shadow-lg border border-primary/20"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: "spring" }}
        >
          <div className="flex items-center justify-center space-x-3">
            <span className="font-caveat text-lg text-primary">
              Progress:
            </span>
            <div className="flex-1 bg-background rounded-full h-3 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-romance"
                initial={{ width: 0 }}
                animate={{ width: `${(completedCount / totalCount) * 100}%` }}
                transition={{ duration: 1, delay: 0.8 }}
              />
            </div>
            <span className="font-inter text-sm text-primary font-medium">
              {completedCount}/{totalCount}
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Quests Grid */}
      <div className="max-w-4xl mx-auto">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...availableQuests, ...completedQuests].map((quest, index) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              onComplete={handleQuestComplete}
            />
          ))}
        </div>
        
        {availableQuests.length === 0 && completedQuests.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">
              No quests available right now.
            </p>
            <p className="text-sm text-muted-foreground">
              Check back later for new adventures! 💕
            </p>
          </div>
        )}
      </div>
      
      {/* Coin Earned Celebration */}
      {celebrationData && (
        <CoinEarned
          amount={celebrationData.coinReward}
          message={celebrationData.celebrationMessage}
          onComplete={() => setCelebrationData(null)}
        />
      )}

      {/* Motivational message */}
      <motion.div
        className="text-center mt-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: availableQuests.length * 0.15 + 0.5 }}
      >
        <div className="bg-gradient-enchanted rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-muted/30">
          <p className="font-caveat text-xl text-primary mb-2">
            Remember, my love...
          </p>
          <p className="font-inter text-sm text-gray-700">
            Every quest completed is another memory we create together. 
            The real treasure isn't the reward—it's the journey we share. 💕
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Quests;