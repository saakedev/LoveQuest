import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, Zap, Lock, Star, Heart, Sparkles, Sun, Moon } from 'lucide-react';
import { QuestTimingManager } from '@/utils/questTimingManager';
import { getFunctions, httpsCallable } from 'firebase/functions';
import app from '@/lib/firebase';

interface TimedQuestTabProps {
  type: 'daily' | 'weekly';
  onGenerateQuest: (type: 'daily' | 'weekly') => Promise<boolean>;
}

interface QuestTimingData {
  lastGenerated: string;
  regenerationCount: number;
  maxRegenerations: number;
}

const TimedQuestTab = ({ type, onGenerateQuest }: TimedQuestTabProps) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [canGenerate, setCanGenerate] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [questData, setQuestData] = useState<QuestTimingData>({ 
    lastGenerated: '', 
    regenerationCount: 0, 
    maxRegenerations: 3 
  });
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    const updateTimer = async () => {
      try {
        // Use server-side validation for accurate timing
        const functions = getFunctions(app);
        const validateTiming = httpsCallable(functions, 'validateQuestTiming');
        
        const result = await validateTiming({ questType: type, userName: 'Kat' });
        const data = result.data as any;
        
        if (data.success) {
          setCanGenerate(data.canGenerate);
          setErrorMessage(data.errorMessage || '');
          
          // Calculate time until next unlock
          if (data.nextUnlock) {
            const nextUnlock = new Date(data.nextUnlock);
            const now = new Date();
            const timeDiff = nextUnlock.getTime() - now.getTime();
            
            if (timeDiff > 0) {
              setTimeLeft({
                days: Math.floor(timeDiff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((timeDiff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((timeDiff / 1000 / 60) % 60),
                seconds: Math.floor((timeDiff / 1000) % 60)
              });
            }
          }
          
          // Update quest data for display
          setQuestData({
            lastGenerated: '',
            regenerationCount: data.regenerationsUsed,
            maxRegenerations: data.maxRegenerations
          });
        }
      } catch (error) {
        console.warn('Server validation failed, falling back to client-side:', error);
        
        // Fallback to client-side validation
        const timingResult = QuestTimingManager.canGenerateQuest(type);
        setCanGenerate(timingResult.canGenerate);
        setTimeLeft(timingResult.timeUntilNext);
        setErrorMessage(timingResult.errorMessage || '');
        
        setQuestData({
          lastGenerated: '',
          regenerationCount: timingResult.regenerationsUsed,
          maxRegenerations: timingResult.maxRegenerations
        });
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 5000); // Check every 5 seconds for server validation
    return () => clearInterval(timer);
  }, [type]);

  const handleGenerate = async () => {
    if (!canGenerate || isGenerating) return;
    
    setIsGenerating(true);
    try {
      // Only count it against the allowance when a quest actually arrived.
      if (await onGenerateQuest(type)) {
        QuestTimingManager.recordQuestGeneration(type);
      }

    } finally {
      setIsGenerating(false);
    }
  };

  const getQuestInfo = () => {
    if (type === 'daily') {
      return {
        title: '💕 Daily Princess Quest',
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
        title: '🌸 Weekly Princess Adventure',
        subtitle: 'Epic Love Journey',
        description: canGenerate
          ? "Ready for a bigger adventure? Create your weekly quest for deeper connection, beautiful!"
          : "Weekly quests unlock every Monday at 6 AM - time for our weekly love adventure!",
        availableTime: 'Every Monday at 6 AM',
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
      
      {/* Floating particles - Only 3 particles for performance */}
      <div className="absolute inset-0 overflow-hidden rounded-3xl">
        {questInfo.particles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl opacity-20"
            initial={{ 
              x: Math.random() * 80 + 10 + '%',
              y: '100%',
              rotate: 0
            }}
            animate={{
              y: '-10%',
              rotate: 180,
              x: Math.random() * 80 + 10 + '%'
            }}
            transition={{
              duration: 15 + Math.random() * 5,
              repeat: Infinity,
              delay: i * 4,
              ease: "linear"
            }}
          >
            {particle}
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 p-8">
        {/* Quest Header */}
        <div className="text-center mb-8">
          <motion.div
            className="text-5xl mb-4"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            {questInfo.icon}
          </motion.div>
          
          <h2 className="font-playfair text-3xl font-bold text-foreground mb-2">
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
              <motion.div 
                className="inline-flex items-center gap-2 bg-accent text-foreground px-4 py-2 rounded-full font-semibold"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Heart className="animate-pulse" size={20} />
                PRINCESS QUEST READY!
                <Heart className="animate-pulse" size={20} />
              </motion.div>
            </div>
            
            <div className={`${questInfo.cardGradient} rounded-2xl p-6 text-white text-center`}>
              <h3 className="font-playfair text-2xl font-bold mb-2">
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
                    Regenerations used: {questData.regenerationCount}/{questData.maxRegenerations}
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
                  : "Weekly princess adventures unlock every Monday morning to give you fresh romantic quests for the week ahead. This creates anticipation and makes each quest feel extra special for you!"
                }
              </p>
            </div>

            {/* Countdown Timer - Super Pink! */}
            <div className="mb-6">
              <h4 className="text-center font-semibold text-primary mb-4">
                {type === 'daily' ? '💕 Princess quest unlocks in:' : '🌸 Next adventure in:'}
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
              <p className="font-playfair text-lg text-foreground mb-2">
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
                <div className="text-xs text-primary mb-1">Quest regenerations available:</div>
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