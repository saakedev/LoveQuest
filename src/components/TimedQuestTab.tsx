import { useState, useEffect } from 'react';
import { Clock, Calendar, Zap, Lock } from 'lucide-react';

interface TimedQuestTabProps {
  type: 'daily' | 'weekly';
  onGenerateQuest: (type: 'daily' | 'weekly') => void;
}

const TimedQuestTab = ({ type, onGenerateQuest }: TimedQuestTabProps) => {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [canGenerate, setCanGenerate] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      let nextUnlock: Date;

      if (type === 'daily') {
        // Daily quests unlock at 6 AM
        nextUnlock = new Date();
        nextUnlock.setHours(6, 0, 0, 0);
        
        // If it's past 6 AM today, set for tomorrow
        if (now.getHours() >= 6) {
          nextUnlock.setDate(nextUnlock.getDate() + 1);
        }
        
        // Check if we can generate (6 AM - 10 PM)
        const hour = now.getHours();
        setCanGenerate(hour >= 6 && hour <= 22);
      } else {
        // Weekly quests unlock on Monday 6 AM
        nextUnlock = new Date();
        const dayOfWeek = nextUnlock.getDay();
        const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
        
        nextUnlock.setDate(nextUnlock.getDate() + daysUntilMonday);
        nextUnlock.setHours(6, 0, 0, 0);
        
        // Check if we can generate (Monday 6 AM onwards)
        const isMonday = now.getDay() === 1;
        const hour = now.getHours();
        setCanGenerate(isMonday && hour >= 6);
      }

      const difference = nextUnlock.getTime() - now.getTime();
      
      if (difference > 0) {
        setTimeLeft({
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [type]);

  const handleGenerate = async () => {
    if (!canGenerate || isGenerating) return;
    
    setIsGenerating(true);
    try {
      await onGenerateQuest(type);
    } finally {
      setIsGenerating(false);
    }
  };

  const getDescription = () => {
    if (type === 'daily') {
      return canGenerate 
        ? "Create your personalized daily quest!"
        : "Daily quests unlock at 6 AM. Perfect for morning connection!";
    } else {
      return canGenerate
        ? "Create your weekly adventure quest!"
        : "Weekly quests unlock every Monday at 6 AM. Big adventures await!";
    }
  };

  const getNextUnlockText = () => {
    if (canGenerate) return null;
    
    return (
      <div className="text-center mb-4">
        <p className="text-sm text-pink-700/60 mb-2">Next unlock in:</p>
        <div className="flex justify-center gap-2">
          <div className="bg-pink-50 rounded-lg px-3 py-2 border border-pink-200/50">
            <div className="text-lg font-bold text-pink-800">{timeLeft.hours}</div>
            <div className="text-xs text-pink-600">hours</div>
          </div>
          <div className="bg-pink-50 rounded-lg px-3 py-2 border border-pink-200/50">
            <div className="text-lg font-bold text-pink-800">{timeLeft.minutes}</div>
            <div className="text-xs text-pink-600">min</div>
          </div>
          <div className="bg-pink-50 rounded-lg px-3 py-2 border border-pink-200/50">
            <div className="text-lg font-bold text-pink-800">{timeLeft.seconds}</div>
            <div className="text-xs text-pink-600">sec</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-pink-200/50">
        {/* Beautiful Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full mb-4">
            {type === 'daily' ? <Clock className="text-white" size={24} /> : <Calendar className="text-white" size={24} />}
          </div>
          <h3 className="font-playfair text-xl font-bold text-pink-800 mb-2">
            {type === 'daily' ? 'Daily Connection Quest' : 'Weekly Adventure Quest'}
          </h3>
          <p className="text-pink-700/70 text-sm max-w-md mx-auto">
            {getDescription()}
          </p>
        </div>

        {/* Timer or Generate Button */}
        {!canGenerate && getNextUnlockText()}

        {/* Generate Button */}
        <div className="text-center">
          <button
            onClick={handleGenerate}
            disabled={!canGenerate || isGenerating}
            className={`px-6 py-3 rounded-xl font-semibold text-base transition-all duration-200 ${
              canGenerate && !isGenerating
                ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white hover:shadow-lg'
                : 'bg-pink-100 text-pink-400 cursor-not-allowed'
            }`}
          >
            {isGenerating ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating Magic...
              </div>
            ) : canGenerate ? (
              <div className="flex items-center gap-2">
                <Zap size={18} />
                Generate {type === 'daily' ? 'Daily' : 'Weekly'} Quest
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Lock size={18} />
                Locked
              </div>
            )}
          </button>
        </div>

        {/* Beautiful Info */}
        <div className="mt-6 p-4 bg-pink-50 rounded-xl border border-pink-200/50">
          <div className="text-sm text-pink-800">
            <strong>How it works:</strong>
            <ul className="mt-2 space-y-1">
              <li>• {type === 'daily' ? 'Daily quests' : 'Weekly quests'} are personalized just for you</li>
              <li>• Each quest uses your favorite nicknames and interests</li>
              <li>• Complete quests to earn coins and unlock special rewards</li>
              <li>• {type === 'daily' ? 'Available every day 6 AM - 10 PM' : 'Available every Monday'}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimedQuestTab;