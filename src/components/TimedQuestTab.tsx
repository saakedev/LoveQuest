import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, Zap, Lock, Star, Heart, Sparkles, Sun, Moon } from 'lucide-react';
import { QuestTimingManager } from '@/utils/questTimingManager';
import { getFunctions, httpsCallable } from 'firebase/functions';
import app from '@/lib/firebase';

interface TimedQuestTabProps {
  type: 'daily' | 'weekly';
  onGenerateQuest: (type: 'daily' | 'weekly') => void;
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
      await onGenerateQuest(type);
      
      // Record the quest generation
      QuestTimingManager.recordQuestGeneration(type);
      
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
        coinReward: '25-50',
        bgGradient: 'from-pink-100 via-rose-100 to-pink-200',
        cardGradient: 'from-pink-400 to-rose-500',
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
        coinReward: '75-150',
        bgGradient: 'from-pink-100 via-rose-100 to-fuchsia-100',
        cardGradient: 'from-pink-500 to-fuchsia-600',
        icon: '🌸',
        particles: ['🌸', '💕', '💖']
      };
    }
  };

  const questInfo = getQuestInfo();

  return (
    <div className="relative overflow-hidden">
      {/* Beautiful Background with Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${questInfo.bgGradient} rounded-3xl`} />
      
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
          
          <h2 className="font-playfair text-3xl font-bold text-gray-800 mb-2">
            {questInfo.title}
          </h2>
          <p className="text-lg text-gray-600 font-medium mb-2">
            {questInfo.subtitle}
          </p>
          <p className="text-gray-600 max-w-md mx-auto">
            {questInfo.description}
          </p>
        </div>

        {canGenerate ? (
          /* AVAILABLE STATE - Vibrant and exciting */
          <motion.div
            className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border-2 border-pink-300"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <div className="text-center mb-6">
              <motion.div 
                className="inline-flex items-center gap-2 bg-pink-100 text-pink-800 px-4 py-2 rounded-full font-semibold"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Heart className="animate-pulse" size={20} />
                PRINCESS QUEST READY!
                <Heart className="animate-pulse" size={20} />
              </motion.div>
            </div>
            
            <div className={`bg-gradient-to-r ${questInfo.cardGradient} rounded-2xl p-6 text-white text-center`}>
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
                className="bg-white/90 text-gray-800 px-8 py-3 rounded-xl font-bold text-lg hover:bg-white transition-colors disabled:opacity-50 shadow-lg"
                whileHover={!isGenerating ? { scale: 1.05 } : {}}
                whileTap={!isGenerating ? { scale: 0.95 } : {}}
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-gray-800/30 border-t-gray-800 rounded-full animate-spin" />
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
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border-2 border-gray-300">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 bg-pink-100 text-pink-600 px-4 py-2 rounded-full font-semibold">
                <Lock size={18} />
                Princess Quest Locked
                <Lock size={18} />
              </div>
              {errorMessage && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-700 text-sm font-medium">{errorMessage}</p>
                  <p className="text-red-600 text-xs mt-2">
                    Regenerations used: {questData.regenerationCount}/{questData.maxRegenerations}
                  </p>
                </div>
              )}
            </div>

            {/* Why is it locked? */}
            <div className="bg-pink-50 rounded-xl p-4 mb-6 border border-pink-200/50">
              <div className="flex items-center gap-2 mb-2">
                <Heart size={16} className="text-pink-600" />
                <h4 className="font-semibold text-pink-800">Why is this locked, princess?</h4>
              </div>
              <p className="text-pink-700 text-sm">
                {type === 'daily' 
                  ? "Daily princess quests are only available during your active hours (6 AM - 10 PM Indonesia time) to match your natural rhythm and ensure you're at your best, beautiful!"
                  : "Weekly princess adventures unlock every Monday morning to give you fresh romantic quests for the week ahead. This creates anticipation and makes each quest feel extra special for you!"
                }
              </p>
            </div>

            {/* Countdown Timer - Super Pink! */}
            <div className="mb-6">
              <h4 className="text-center font-semibold text-pink-700 mb-4">
                {type === 'daily' ? '💕 Princess quest unlocks in:' : '🌸 Next adventure in:'}
              </h4>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Days', value: timeLeft.days, color: 'from-pink-100 to-rose-100 border-pink-300' },
                  { label: 'Hours', value: timeLeft.hours, color: 'from-rose-100 to-pink-200 border-rose-300' },
                  { label: 'Minutes', value: timeLeft.minutes, color: 'from-pink-200 to-fuchsia-100 border-pink-300' },
                  { label: 'Seconds', value: timeLeft.seconds, color: 'from-fuchsia-100 to-pink-100 border-fuchsia-300' }
                ].map((item, index) => (
                  <motion.div
                    key={item.label}
                    className={`bg-gradient-to-br ${item.color} rounded-xl p-4 text-center border`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="text-2xl font-bold text-pink-800">{item.value}</div>
                    <div className="text-xs text-pink-600 font-medium">{item.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
            
            {/* Preview of what's coming */}
            <div className={`bg-gradient-to-r ${questInfo.bgGradient} rounded-xl p-6 text-center border border-pink-300/50`}>
              <div className="flex items-center justify-center gap-2 mb-3">
                <Heart size={20} className="text-pink-600" />
                <h4 className="font-semibold text-pink-700">Coming Soon for Princess:</h4>
                <Heart size={20} className="text-pink-600" />
              </div>
              <p className="font-playfair text-lg text-pink-800 mb-2">
                Your personalized {type} princess quest awaits!
              </p>
              <p className="text-pink-600 text-sm mb-3">
                {type === 'daily' 
                  ? "A sweet morning ritual to start our day with love and connection, beautiful 💕"
                  : "An exciting weekly adventure to deepen our bond and create magical memories ✨"
                }
              </p>
              <div className="inline-flex items-center gap-2 text-pink-700 font-semibold">
                <Heart size={16} />
                <span>{questInfo.coinReward} love coins reward</span>
                <Heart size={16} />
              </div>
              
              {/* Regeneration counter */}
              <div className="mt-3 pt-3 border-t border-pink-200">
                <div className="text-xs text-pink-500 mb-1">Quest regenerations available:</div>
                <div className="text-sm font-medium text-pink-700">
                  {questData.maxRegenerations - questData.regenerationCount} of {questData.maxRegenerations} remaining
                </div>
              </div>
              
              {/* Schedule info */}
              <div className="mt-4 pt-4 border-t border-pink-200">
                <div className="text-xs text-pink-500 mb-1">Available for princess:</div>
                <div className="text-sm font-medium text-pink-700">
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