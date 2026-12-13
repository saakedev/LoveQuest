import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Lock, Heart, Sparkles } from 'lucide-react';
import { QuestTimingManager } from '@/utils/questTimingManager';

interface TimedQuestTabProps {
  type: 'daily' | 'weekly';
  onGenerateQuest: (type: 'daily' | 'weekly') => Promise<boolean>;
}

const TimedQuestTab = ({ type, onGenerateQuest }: TimedQuestTabProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  // The device clock, read in Jakarta time, is the only source of truth for the
  // quest window, the countdown and draws left (the same clock as the Home page).
  const [status, setStatus] = useState(() => QuestTimingManager.canGenerateQuest(type));
  const refresh = useCallback(() => setStatus(QuestTimingManager.canGenerateQuest(type)), [type]);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 1000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const canGenerate = status.canGenerate;
  const timeLeft = status.timeUntilNext;
  const errorMessage = status.errorMessage ?? '';
  const questData = { regenerationCount: status.regenerationsUsed, maxRegenerations: status.maxRegenerations };

  const handleGenerate = async () => {
    if (!canGenerate || isGenerating) return;
    
    setIsGenerating(true);
    try {
      // Only count it against the allowance when a quest actually arrived.
      if (await onGenerateQuest(type)) {
        QuestTimingManager.recordQuestGeneration(type);
      }
      refresh();

    } finally {
      setIsGenerating(false);
    }
  };

  const getQuestInfo = () => {
    if (type === 'daily') {
      return {
        title: 'Daily Princess Quest',
        subtitle: 'Morning Love Ritual',
        description: canGenerate 
          ? "Start your day with a personalized quest designed to bring us closer together, princess!"
          : "Daily quests unlock at 6 AM Indonesia time - perfect for our morning connection ritual!",
        availableTime: '6 AM - 10 PM daily',
        coinReward: '10',
        bgGradient: 'bg-accent',
        cardGradient: 'bg-primary',
        icon: '💕',
        particles: ['💕', '🌸', '💖']
      };
    } else {
      return {
        title: 'Weekly Princess Adventure',
        subtitle: 'Epic Love Journey',
        description: canGenerate
          ? "Ready for a bigger adventure? Create your weekly quest for deeper connection, beautiful!"
          : "Weekly quests open every Monday at 6 AM Indonesia time and stay open all week - time for our weekly love adventure!",
        availableTime: 'Opens Monday 6 AM, stays open all week',
        coinReward: '20',
        bgGradient: 'bg-accent',
        cardGradient: 'bg-primary',
        icon: '🌸',
        particles: ['🌸', '💕', '💖']
      };
    }
  };

  const questInfo = getQuestInfo();

  return (
    <div className="relative overflow-hidden">
      {/* Beautiful Background with Gradient */}
      <div className={`absolute inset-0 ${questInfo.bgGradient} rounded-3xl`} />
      
      <div className="relative z-10 p-8">
        {/* Quest Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4" aria-hidden="true">
            {questInfo.icon}
          </div>
          
          <h2 className="font-display text-3xl font-bold text-foreground mb-2">
            {questInfo.title}
          </h2>
          <p className="text-lg text-muted-foreground font-medium mb-2">
            {questInfo.subtitle}
          </p>
          <p className="text-muted-foreground max-w-md mx-auto">
            {questInfo.description}
          </p>
        </div>

        {canGenerate ? (
          /* AVAILABLE STATE - Vibrant and exciting */
          <motion.div
            className="bg-card/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border-2 border-border"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 bg-accent text-foreground px-4 py-2 rounded-full font-semibold">
                <Heart size={20} />
                PRINCESS QUEST READY!
                <Heart size={20} />
              </div>
            </div>
            
            <div className={`${questInfo.cardGradient} rounded-2xl p-6 text-white text-center`}>
              <h3 className="font-display text-2xl font-bold mb-2">
                Create Your {type === 'daily' ? 'Daily' : 'Weekly'} Quest
              </h3>
              <p className="text-lg mb-4 opacity-90">
                Personalized just for you, princess! ✨
              </p>
              <div className="flex items-center justify-center gap-2 mb-4">
                <Heart size={20} />
                <span className="text-xl font-bold">{questInfo.coinReward} COINS</span>
                <Heart size={20} />
              </div>
              <motion.button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="bg-card/90 text-foreground px-8 py-3 rounded-xl font-bold text-lg hover:bg-card transition-colors disabled:opacity-50 shadow-lg"
                whileHover={!isGenerating ? { scale: 1.05 } : {}}
                whileTap={!isGenerating ? { scale: 0.95 } : {}}
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-border border-t-border rounded-full animate-spin" />
                    Creating Magic...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles size={20} />
                    GENERATE QUEST
                    <Sparkles size={20} />
                  </div>
                )}
              </motion.button>
            </div>
          </motion.div>
        ) : (
          /* LOCKED STATE - Beautiful but informative */
          <div className="bg-card/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border-2 border-border">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 bg-accent text-primary px-4 py-2 rounded-full font-semibold">
                <Lock size={18} />
                Princess Quest Locked
                <Lock size={18} />
              </div>
              {errorMessage && (
                <div className="mt-4 bg-destructive/10 border border-destructive/50 rounded-xl p-4">
                  <p className="text-destructive text-sm font-medium">{errorMessage}</p>
                  <p className="text-destructive text-xs mt-2">
                    Draws used: {questData.regenerationCount}/{questData.maxRegenerations}
                  </p>
                </div>
              )}
            </div>

            {/* Why is it locked? */}
            <div className="bg-accent rounded-xl p-4 mb-6 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Heart size={16} className="text-primary" />
                <h4 className="font-semibold text-foreground">Why is this locked, princess?</h4>
              </div>
              <p className="text-primary text-sm">
                {type === 'daily' 
                  ? "Daily princess quests are only available during your active hours (6 AM - 10 PM Indonesia time) to match your natural rhythm and ensure you're at your best, beautiful!"
                  : "Weekly princess adventures open every Monday at 6 AM Indonesia time and stay open all week, with 3 draws to find the one you love. When they're used up, a fresh adventure arrives next Monday morning, so each one feels extra special for you!"
                }
              </p>
            </div>

            {/* Countdown Timer - Super Pink! */}
            <div className="mb-6">
              <h4 className="text-center font-semibold text-primary mb-4">
                {type === 'daily' ? 'Princess quest unlocks in' : 'Next adventure in'}
              </h4>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Days', value: timeLeft.days, color: 'bg-accent border-border' },
                  { label: 'Hours', value: timeLeft.hours, color: 'bg-accent border-border' },
                  { label: 'Minutes', value: timeLeft.minutes, color: 'bg-primary/15 border-border' },
                  { label: 'Seconds', value: timeLeft.seconds, color: 'bg-accent border-border' }
                ].map((item, index) => (
                  <motion.div
                    key={item.label}
                    className={`${item.color} rounded-xl p-4 text-center border`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="text-2xl font-bold text-foreground">{item.value}</div>
                    <div className="text-xs text-primary font-medium">{item.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
            
            {/* Preview of what's coming */}
            <div className={`${questInfo.bgGradient} rounded-xl p-6 text-center border border-border`}>
              <div className="flex items-center justify-center gap-2 mb-3">
                <Heart size={20} className="text-primary" />
                <h4 className="font-semibold text-primary">Coming Soon for Princess:</h4>
                <Heart size={20} className="text-primary" />
              </div>
              <p className="font-display text-lg text-foreground mb-2">
                Your personalized {type} princess quest awaits!
              </p>
              <p className="text-primary text-sm mb-3">
                {type === 'daily' 
                  ? "A sweet morning ritual to start our day with love and connection, beautiful 💕"
                  : "An exciting weekly adventure to deepen our bond and create magical memories ✨"
                }
              </p>
              <div className="inline-flex items-center gap-2 text-primary font-semibold">
                <Heart size={16} />
                <span>{questInfo.coinReward} love coins reward</span>
                <Heart size={16} />
              </div>
              
              {/* Regeneration counter */}
              <div className="mt-3 pt-3 border-t border-border">
                <div className="text-xs text-primary mb-1">Quest draws left {type === 'daily' ? 'today' : 'this week'}:</div>
                <div className="text-sm font-medium text-primary">
                  {questData.maxRegenerations - questData.regenerationCount} of {questData.maxRegenerations} remaining
                </div>
              </div>
              
              {/* Schedule info */}
              <div className="mt-4 pt-4 border-t border-border">
                <div className="text-xs text-primary mb-1">Available for princess:</div>
                <div className="text-sm font-medium text-primary">
                  {questInfo.availableTime}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimedQuestTab;