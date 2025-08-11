import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Upload, Send, Heart, Gift } from 'lucide-react';
import { useCurrencyStore } from '@/store/currencyStore';
import { katEngine } from '@/services/katEngine';

interface Quest {
  id: string;
  title: string;
  description: string;
  question: string;
  hints: string[];
  base_coins: number;
}

const QuestCompletion = () => {
  const { questId } = useParams();
  const navigate = useNavigate();
  const { addCoins } = useCurrencyStore();
  
  const [quest, setQuest] = useState<Quest | null>(null);
  const [response, setResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // COMPREHENSIVE LOGGING
    console.group('🎯 QUEST COMPLETION PAGE LOADED');
    console.log('📋 Quest ID:', questId);
    console.log('🔐 Auth Status:', localStorage.getItem('lovequest_profile'));
    console.log('🌐 Current URL:', window.location.href);
    console.log('📊 Component State:', { isGenerating, isCompleted, quest: !!quest });
    console.groupEnd();
    
    // Generate AI quest for birthday
    const generateBirthdayQuest = async () => {
      if (questId?.includes('birthday') || questId?.includes('ai_quest')) {
        console.log('🎂 GENERATING BIRTHDAY QUEST for:', questId);
        setIsGenerating(true);
        try {
          const aiQuest = await katEngine.generateQuest(
            'intimate',
            'romantic', 
            {
              eventType: 'birthday-2025',
              eventName: "Kat's Birthday Celebration",
              isSpecialEvent: true,
              isBirthday: true,
              personalityProfile: 'ultimate_kat_analysis'
            }
          );
          
          if (aiQuest) {
            setQuest({
              id: aiQuest.id,
              title: aiQuest.title,
              description: aiQuest.description,
              question: aiQuest.question,
              hints: aiQuest.hints || [],
              base_coins: aiQuest.base_coins || 500
            });
          }
        } catch (error) {
          console.error('Failed to generate birthday quest:', error);
          // Fallback to static quest
          setQuest({
            id: 'birthday_fallback',
            title: "🎂 Birthday Princess Quest",
            description: "Happy Birthday, my beautiful princess! This is your special day.",
            question: "Tell me about the best part of your birthday, princess!",
            hints: ["Share what made you happiest today!", "Tell me about your favorite birthday moment!"],
            base_coins: 500
          });
        } finally {
          setIsGenerating(false);
        }
      }
    };
    
    generateBirthdayQuest();
  }, [questId]);

  const handleSubmit = async () => {
    if (!response.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    
    // Simulate submission delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Award coins
    addCoins(quest?.base_coins || 500);
    
    setIsCompleted(true);
    setIsSubmitting(false);
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-300 border-t-pink-600 rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-2xl font-semibold text-pink-800 mb-2">Creating Your Birthday Quest</h2>
          <p className="text-pink-600">Generating a special personalized quest just for you...</p>
        </div>
      </div>
    );
  }

  if (!quest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Quest not found</h2>
          <button
            onClick={() => navigate('/quests')}
            className="bg-pink-500 text-white px-6 py-3 rounded-lg hover:bg-pink-600 transition-colors"
          >
            Back to Quests
          </button>
        </div>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 flex items-center justify-center p-4">
        <motion.div
          className="bg-white rounded-2xl p-8 max-w-2xl w-full text-center shadow-xl"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold text-pink-800 mb-4">Quest Completed!</h2>
          <p className="text-pink-700 mb-6">
            Happy Birthday, princess! Your response has been submitted and you've earned your reward!
          </p>
          
          <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-center gap-2 text-white">
              <Gift size={24} />
              <span className="text-2xl font-bold">+{quest.base_coins} COINS</span>
              <Gift size={24} />
            </div>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={() => navigate('/quests')}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all"
            >
              Back to Quests
            </button>
            <button
              onClick={() => navigate('/store')}
              className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 text-white py-3 rounded-xl font-medium hover:from-purple-600 hover:to-indigo-600 transition-all"
            >
              Visit Store
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/quests')}
            className="p-2 rounded-lg bg-white/80 hover:bg-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-pink-800">Quest Completion</h1>
            <p className="text-pink-600 text-sm">Complete your quest to earn coins</p>
          </div>
        </div>

        {/* Quest Details */}
        <div className="bg-white/90 rounded-2xl p-6 mb-6 shadow-lg">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-pink-800 mb-2">{quest.title}</h2>
            <div className="flex items-center justify-center gap-2 text-pink-600 mb-4">
              <Gift size={20} />
              <span className="font-semibold">{quest.base_coins} coins reward</span>
              <Gift size={20} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-pink-50 rounded-xl p-4 border border-pink-200/50">
              <h3 className="font-semibold text-pink-800 mb-2">Description</h3>
              <p className="text-pink-700 text-sm">{quest.description}</p>
            </div>

            <div className="bg-rose-50 rounded-xl p-4 border border-rose-200/50">
              <h3 className="font-semibold text-rose-800 mb-2">Your Quest</h3>
              <p className="text-rose-700">{quest.question}</p>
            </div>

            <div className="bg-purple-50 rounded-xl p-4 border border-purple-200/50">
              <h3 className="font-semibold text-purple-800 mb-2">Hints</h3>
              <ul className="space-y-1">
                {quest.hints.map((hint, index) => (
                  <li key={index} className="text-purple-700 text-sm flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    {hint}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Response Form */}
        <div className="bg-white/90 rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-pink-800 mb-4">Your Response</h3>
          
          <textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder="Share your thoughts, upload descriptions, or tell me about your creation..."
            className="w-full h-32 p-4 border border-pink-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent"
          />
          
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => navigate('/quests')}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!response.trim() || isSubmitting}
              className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Send size={18} />
                  Complete Quest
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestCompletion;