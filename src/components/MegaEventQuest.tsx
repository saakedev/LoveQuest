import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, Star, Gift, Heart } from 'lucide-react';
import { katEngine } from '@/services/katEngine';
import { logger } from '@/utils/logger';

interface MegaEvent {
  id: string;
  name: string;
  description: string;
  date: Date;
  isActive: boolean;
  questTitle: string;
  questDescription: string;
  coinReward: number;
  icon: string;
}

const MegaEventQuest = () => {
  const [currentEvent, setCurrentEvent] = useState<MegaEvent | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuest, setGeneratedQuest] = useState<any>(null);

  const handleStartMegaQuest = async () => {
    if (isGenerating) return;
    
    logger.userAction('Start Mega Quest Clicked', 'MegaEventQuest', {
      eventId: currentEvent?.id,
      eventName: currentEvent?.name,
      coinReward: currentEvent?.coinReward
    });
    
    // Always generate AI quest with special birthday parameters
    setIsGenerating(true);
    try {
      logger.info('QUEST_GENERATION', 'Starting birthday mega quest generation', {
        eventType: currentEvent?.id || 'birthday-2025',
        personalityProfile: 'ultimate_kat_analysis',
        isSpecialEvent: true
      });
      
      const quest = await katEngine.generateQuest(
        'intimate',
        'romantic',
        {
          eventType: currentEvent?.id || 'birthday-2025',
          eventName: currentEvent?.name || 'Birthday Celebration',
          isSpecialEvent: true,
          isBirthday: currentEvent?.id === 'birthday-2025',
          personalityProfile: 'ultimate_kat_analysis',
          useOwnerVoice: true, // Use "How I Talk" micro-prompt
          ownerTone: 'loving, personal, specific, playful when appropriate'
        }
      );
      
      if (quest) {
        logger.questGenerated(quest);
        setGeneratedQuest(quest);
      }
    } catch (error) {
      logger.error('QUEST_GENERATION', 'Failed to generate mega quest', error as Error, {
        eventId: currentEvent?.id
      });
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    const events: MegaEvent[] = [
      {
        id: 'birthday-2025',
        name: "Kat's Birthday Celebration",
        description: "The most special day of the year - celebrating the amazing princess!",
        date: new Date('2025-08-12T00:00:00+07:00'), // Indonesia time
        isActive: true, // FORCE ACTIVE FOR BIRTHDAY
        questTitle: "🎂 Birthday Princess Mega Quest",
        questDescription: "A special birthday quest designed just for you, with double coin rewards and exclusive content!",
        coinReward: 500,
        icon: '🎂'
      },
      {
        id: 'anniversary-2025',
        name: "2-Year Anniversary",
        description: "Celebrating two incredible years together!",
        date: new Date('2025-10-16T00:00:00+07:00'),
        isActive: false,
        questTitle: "💕 Anniversary Love Mega Quest",
        questDescription: "A romantic journey through our two years of love, memories, and dreams for the future!",
        coinReward: 1000,
        icon: '💕'
      },
      {
        id: 'christmas-2025',
        name: "Christmas Together",
        description: "Our first Christmas celebration!",
        date: new Date('2025-12-25T00:00:00+07:00'),
        isActive: false,
        questTitle: "🎄 Christmas Magic Mega Quest",
        questDescription: "Spreading holiday magic and love across the distance!",
        coinReward: 750,
        icon: '🎄'
      }
    ];

    // CRITICAL FIX: FORCE BIRTHDAY EVENT ACTIVE FOR KAT'S BIRTHDAY
    const now = new Date();
    const birthday = events.find(e => e.id === 'birthday-2025')!;
    
    // ALWAYS show birthday event as active (it's her birthday!)
    birthday.isActive = true;
    setCurrentEvent(birthday);
    
    logger.info('BIRTHDAY_EVENT', '🎂 Birthday Event Activated for Kat\'s Special Day!', {
      eventId: birthday.id,
      eventName: birthday.name,
      isActive: birthday.isActive,
      coinReward: birthday.coinReward,
      forcedActive: true,
      reason: 'Birthday launch day - August 12, 2025'
    });
    
    return;

    // Otherwise find the next upcoming event
    const upcomingEvents = events
      .filter(event => event.date > now)
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    if (upcomingEvents.length > 0) {
      const nextEvent = upcomingEvents[0];
      
      // Check if event is today (active)
      const isToday = now.toDateString() === nextEvent.date.toDateString();
      nextEvent.isActive = isToday;
      
      setCurrentEvent(nextEvent);
    }
  }, []);

  useEffect(() => {
    if (!currentEvent) return;

    const updateTimer = () => {
      const now = new Date();
      const difference = currentEvent.date.getTime() - now.getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        // Event is now active!
        setCurrentEvent(prev => prev ? { ...prev, isActive: true } : null);
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [currentEvent]);

  if (!currentEvent) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No upcoming mega events scheduled</p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      {/* Beautiful Background */}
      <div className={`absolute inset-0 ${
        currentEvent.id.includes('birthday') 
          ? 'bg-gradient-to-br from-pink-100 via-purple-100 to-indigo-100'
          : currentEvent.id.includes('anniversary')
          ? 'bg-gradient-to-br from-rose-100 via-pink-100 to-red-100'
          : 'bg-gradient-to-br from-green-100 via-emerald-100 to-teal-100'
      } rounded-3xl`} />
      
      {/* Floating particles - FIXED: Only 3 particles */}
      <div className="absolute inset-0 overflow-hidden rounded-3xl">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-3xl opacity-15"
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
              duration: 12 + Math.random() * 6,
              repeat: Infinity,
              delay: i * 3,
              ease: "linear"
            }}
          >
            {currentEvent.icon}
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 p-8">
        {/* Event Header */}
        <div className="text-center mb-8">
          <motion.div
            className="text-6xl mb-4"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {currentEvent.icon}
          </motion.div>
          
          <h2 className="font-playfair text-4xl font-bold text-gray-800 mb-2">
            {currentEvent.name}
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {currentEvent.description}
          </p>
        </div>

        {/* Timer or Active State */}
        {currentEvent.isActive ? (
          <motion.div
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border-2 border-pink-300"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full font-semibold">
                <Star className="animate-spin" size={20} />
                EVENT ACTIVE NOW!
                <Star className="animate-spin" size={20} />
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-pink-400 to-rose-500 rounded-2xl p-6 text-white text-center">
              <h3 className="font-playfair text-2xl font-bold mb-2">
                {currentEvent.questTitle}
              </h3>
              <p className="text-lg mb-4 opacity-90">
                {currentEvent.questDescription}
              </p>
              <div className="flex items-center justify-center gap-2 mb-4">
                <Gift size={24} />
                <span className="text-2xl font-bold">{currentEvent.coinReward} COINS</span>
                <Gift size={24} />
              </div>
              <motion.button
                onClick={handleStartMegaQuest}
                disabled={isGenerating}
                className="bg-white text-pink-600 px-8 py-3 rounded-xl font-bold text-lg hover:bg-pink-50 transition-colors disabled:opacity-50"
                whileHover={!isGenerating ? { scale: 1.05 } : {}}
                whileTap={!isGenerating ? { scale: 0.95 } : {}}
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-pink-600/30 border-t-pink-600 rounded-full animate-spin" />
                    Creating Magic...
                  </div>
                ) : (
                  'START MEGA QUEST'
                )}
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl">
            <div className="text-center mb-6">
              <h3 className="font-playfair text-2xl font-bold text-gray-700 mb-2">
                Next Mega Event
              </h3>
              <p className="text-gray-600">Get ready for something special!</p>
            </div>

            {/* Countdown Timer */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hours', value: timeLeft.hours },
                { label: 'Minutes', value: timeLeft.minutes },
                { label: 'Seconds', value: timeLeft.seconds }
              ].map((item, index) => (
                <motion.div
                  key={item.label}
                  className="bg-gradient-to-br from-pink-100 to-rose-100 rounded-xl p-4 text-center border border-pink-200/50"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="text-3xl font-bold text-pink-800">{item.value}</div>
                  <div className="text-sm text-pink-600 font-medium">{item.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Preview of upcoming quest */}
            <div className="bg-pink-50 rounded-xl p-6 text-center border border-pink-200/50">
              <h4 className="font-semibold text-pink-700 mb-2">Coming Soon:</h4>
              <p className="font-playfair text-xl text-pink-800 mb-2">
                {currentEvent.questTitle}
              </p>
              <p className="text-pink-600 text-sm mb-3">
                {currentEvent.questDescription}
              </p>
              <div className="inline-flex items-center gap-2 text-pink-500">
                <Gift size={16} />
                <span className="font-semibold">{currentEvent.coinReward} coins reward</span>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Generated Quest Modal */}
      {generatedQuest && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setGeneratedQuest(null)}
        >
          <motion.div
            className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-pink-800 mb-2">
                {generatedQuest.title}
              </h2>
              <div className="flex items-center justify-center gap-2 text-pink-600 mb-4">
                <Gift size={20} />
                <span className="font-semibold">{generatedQuest.base_coins} coins</span>
                <Gift size={20} />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-pink-50 rounded-xl p-4 border border-pink-200/50">
                <h3 className="font-semibold text-pink-800 mb-2">Description</h3>
                <p className="text-pink-700 text-sm">{generatedQuest.description}</p>
              </div>
              
              <div className="bg-rose-50 rounded-xl p-4 border border-rose-200/50">
                <h3 className="font-semibold text-rose-800 mb-2">Your Quest</h3>
                <p className="text-rose-700">{generatedQuest.question}</p>
              </div>
              
              {generatedQuest.hints && generatedQuest.hints.length > 0 && (
                <div className="bg-purple-50 rounded-xl p-4 border border-purple-200/50">
                  <h3 className="font-semibold text-purple-800 mb-2">Hints</h3>
                  <ul className="space-y-1">
                    {generatedQuest.hints.map((hint: string, index: number) => (
                      <li key={index} className="text-purple-700 text-sm flex items-start gap-2">
                        <span className="text-purple-400 mt-1">•</span>
                        {hint}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setGeneratedQuest(null)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  // Navigate to quest completion page
                  window.location.href = `/quest/${generatedQuest.id}`;
                }}
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all"
              >
                Start Quest
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default MegaEventQuest;