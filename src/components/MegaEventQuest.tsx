import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Star, Gift } from 'lucide-react';
import { katEngine } from '@/services/katEngine';
import { logger } from '@/utils/logger';
import { EventProgressionManager, type MegaEvent } from '@/utils/eventProgressionManager';

// MegaEvent interface now imported from EventProgressionManager

const MegaEventQuest = () => {
  const navigate = useNavigate();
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
    // Get current event from progression manager
    const event = EventProgressionManager.getCurrentEvent();
    setCurrentEvent(event);
    
    if (event) {
      logger.info('MEGA_EVENT', 'Current event loaded', {
        eventId: event.id,
        eventName: event.name,
        isActive: event.isActive,
        isCompleted: event.isCompleted,
        coinReward: event.coinReward
      });
    } else {
      logger.info('MEGA_EVENT', 'No current events available - all completed');
    }
  }, []); // Empty dependency array - only run once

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
      } else if (!currentEvent.isActive) {
        // Event is now active! Only update if not already active
        setCurrentEvent(prev => prev ? { ...prev, isActive: true } : null);
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [currentEvent?.date, currentEvent?.isActive]); // Fixed dependency array

  if (!currentEvent) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No upcoming mega events scheduled</p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      {/* Beautiful Background */}
      <div className={`absolute inset-0 ${
        currentEvent.id.includes('birthday') 
          ? 'bg-accent'
          : currentEvent.id.includes('anniversary')
          ? 'bg-accent'
          : 'bg-success/15'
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
          
          <h2 className="font-playfair text-4xl font-bold text-foreground mb-2">
            {currentEvent.name}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {currentEvent.description}
          </p>
        </div>

        {/* Timer or Active State */}
        {currentEvent.isActive ? (
          <motion.div
            className="bg-card/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border-2 border-border"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 bg-success/15 text-success px-4 py-2 rounded-full font-semibold">
                <Star className="animate-spin" size={20} />
                EVENT ACTIVE NOW!
                <Star className="animate-spin" size={20} />
              </div>
            </div>
            
            <div className="bg-primary rounded-2xl p-6 text-white text-center">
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
                className="bg-card text-primary px-8 py-3 rounded-xl font-bold text-lg hover:bg-accent transition-colors disabled:opacity-50"
                whileHover={!isGenerating ? { scale: 1.05 } : {}}
                whileTap={!isGenerating ? { scale: 0.95 } : {}}
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    Creating Magic...
                  </div>
                ) : (
                  'START MEGA QUEST'
                )}
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl">
            <div className="text-center mb-6">
              <h3 className="font-playfair text-2xl font-bold text-muted-foreground mb-2">
                Next Mega Event
              </h3>
              <p className="text-muted-foreground">Get ready for something special!</p>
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
                  className="bg-accent rounded-xl p-4 text-center border border-border"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="text-3xl font-bold text-foreground">{item.value}</div>
                  <div className="text-sm text-primary font-medium">{item.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Preview of upcoming quest */}
            <div className="bg-accent rounded-xl p-6 text-center border border-border">
              <h4 className="font-semibold text-primary mb-2">Coming Soon:</h4>
              <p className="font-playfair text-xl text-foreground mb-2">
                {currentEvent.questTitle}
              </p>
              <p className="text-primary text-sm mb-3">
                {currentEvent.questDescription}
              </p>
              <div className="inline-flex items-center gap-2 text-primary">
                <Gift size={16} />
                <span className="font-semibold">{currentEvent.coinReward} coins reward</span>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* SIMPLE MEGA QUEST MODAL - NO COMPLEX EVENT HANDLING */}
      {generatedQuest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {generatedQuest.title}
              </h2>
              <div className="flex items-center justify-center gap-2 text-primary mb-4">
                <Gift size={20} />
                <span className="font-semibold">{generatedQuest.base_coins} coins</span>
                <Gift size={20} />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-accent rounded-xl p-4 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Description</h3>
                <p className="text-primary text-sm">{generatedQuest.description}</p>
              </div>
              
              <div className="bg-accent rounded-xl p-4 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Your Quest</h3>
                <p className="text-primary">{generatedQuest.question}</p>
              </div>
              
              {generatedQuest.hints && generatedQuest.hints.length > 0 && (
                <div className="bg-accent rounded-xl p-4 border border-border">
                  <h3 className="font-semibold text-foreground mb-2">Hints</h3>
                  <ul className="space-y-1">
                    {generatedQuest.hints.map((hint: string, index: number) => (
                      <li key={index} className="text-primary text-sm flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        {hint}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  console.log('🚪 Closing mega quest modal');
                  setGeneratedQuest(null);
                }}
                className="flex-1 bg-muted text-muted-foreground py-3 rounded-xl font-medium hover:bg-muted transition-colors"
              >
                Close
              </button>
              <button
                onClick={async (e) => {
                  // Prevent event bubbling
                  e.preventDefault();
                  e.stopPropagation();
                  
                  console.log('🎯 MEGA QUEST START BUTTON CLICKED!');
                  console.log('📋 Quest ID:', generatedQuest.id);
                  
                  const questId = generatedQuest.id;
                  
                  // Store the quest in localStorage so QuestCompletion can find it
                  localStorage.setItem(`quest_${questId}`, JSON.stringify(generatedQuest));
                  console.log('💾 Stored mega quest in localStorage for:', questId);
                  
                  // FIXED: Close modal first, then navigate
                  console.log('🚪 Closing modal and navigating...');
                  setGeneratedQuest(null);
                  
                  // Navigate after modal closes
                  setTimeout(async () => {
                    try {
                      const { navigateToQuest } = await import('@/utils/navigationHelper');
                      const success = await navigateToQuest(navigate, questId);
                      
                      if (!success) {
                        console.error('❌ All navigation methods failed for quest:', questId);
                        // Fallback: direct navigation
                        navigate(`/quest/${questId}`);
                      }
                    } catch (error) {
                      console.error('❌ Navigation error:', error);
                      // Fallback: direct navigation
                      navigate(`/quest/${questId}`);
                    }
                  }, 100);
                }}
                className="flex-1 bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary/90 transition-all"
              >
                Start Quest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MegaEventQuest;