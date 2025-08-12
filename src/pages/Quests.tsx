import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import MegaEventQuest from '@/components/MegaEventQuest';
import TimedQuestTab from '@/components/TimedQuestTab';
import { useCurrencyStore } from '@/store/currencyStore';
import { katEngine } from '@/services/katEngine';
import { logger } from '@/utils/logger';
import { getContentFilter } from '@/utils/contentFilter';

const Quests = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'mega' | 'daily' | 'weekly'>('mega');
  const [generatedQuest, setGeneratedQuest] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { balance } = useCurrencyStore();

  // Log page load
  useEffect(() => {
    logger.userAction('Quests Page Loaded', 'Quests', { 
      activeTab,
      coinBalance: balance
    });
  }, [activeTab, balance]);

  const handleGenerateQuest = async (type: 'daily' | 'weekly') => {
    if (isGenerating) return;
    
    setIsGenerating(true);
    logger.userAction(`Generate ${type} Quest`, 'Quests', { questType: type });
    
    try {
      const quest = await katEngine.generateQuest(
        type === 'daily' ? 'daily_life' : 'memory',
        type === 'daily' ? 'easy' : 'medium',
        {
          questType: type,
          personalityProfile: 'ultimate_kat_analysis',
          usePersonalizedContent: true,
          useOwnerVoice: true,
          ownerTone: 'loving, personal, specific, playful when appropriate'
        }
      );
      
      if (quest) {
        logger.questGenerated(quest);
        
        // Apply content filtering based on user profile
        const contentFilter = getContentFilter();
        if (contentFilter) {
          const filteredQuest = contentFilter.filterQuest(quest);
          if (filteredQuest.isVisible) {
            setGeneratedQuest({
              ...quest,
              title: filteredQuest.title,
              description: filteredQuest.description,
              question: filteredQuest.question,
              hints: filteredQuest.hints
            });
          } else {
            // Quest filtered out for family mode
            logger.info('CONTENT_FILTER', 'Quest filtered out for family mode', { questId: quest.id });
            setGeneratedQuest(null);
          }
        } else {
          setGeneratedQuest(quest);
        }
      }
    } catch (error) {
      logger.error('QUEST_GENERATION', `Failed to generate ${type} quest`, error as Error);
    } finally {
      setIsGenerating(false);
    }
  };

  const tabs = [
    { id: 'mega' as const, label: 'Mega Events', icon: '🎯', description: 'Special occasions & celebrations' },
    { id: 'daily' as const, label: 'Daily', icon: '☀️', description: 'Morning connection quests' },
    { id: 'weekly' as const, label: 'Weekly', icon: '🌟', description: 'Adventure quests' }
  ];

  return (
    <div className="min-h-screen pt-8 pb-24 px-4 relative overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
      
      {/* CURRENCY DISPLAY - TOP RIGHT */}
      <div className="absolute top-6 right-6 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg border border-pink-200/50">
          <div className="flex items-center gap-2">
            <div className="text-lg">💕</div>
            <div>
              <div className="text-lg font-semibold text-pink-800">{balance}</div>
              <div className="text-xs text-pink-600">Coins</div>
            </div>
          </div>
        </div>
      </div>

      {/* ELEGANT HEADER */}
      <div className="text-center mb-8">
        <h1 className="font-playfair text-4xl md:text-5xl text-pink-800 mb-4">
          Love Quests
        </h1>
        
        <p className="text-pink-700 text-lg max-w-md mx-auto">
          Complete quests to earn rewards and create beautiful memories together ✨
        </p>
      </div>

      {/* Beautiful Tab Navigation */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-pink-200/50">
          <div className="grid grid-cols-3 gap-2">
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative p-4 rounded-xl text-center transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg'
                    : 'text-pink-700 hover:bg-pink-50'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="text-2xl mb-1">{tab.icon}</div>
                <div className="font-semibold text-sm">{tab.label}</div>
                <div className={`text-xs mt-1 ${
                  activeTab === tab.id ? 'text-white/80' : 'text-pink-600/70'
                }`}>
                  {tab.description}
                </div>
                
                {activeTab === tab.id && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl -z-10"
                    layoutId="activeTab"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-6xl mx-auto">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'mega' && <MegaEventQuest />}
          {activeTab === 'daily' && (
            <TimedQuestTab 
              type="daily" 
              onGenerateQuest={handleGenerateQuest}
            />
          )}
          {activeTab === 'weekly' && (
            <TimedQuestTab 
              type="weekly" 
              onGenerateQuest={handleGenerateQuest}
            />
          )}
        </motion.div>
      </div>
      
      {/* SIMPLE QUEST MODAL - NO COMPLEX EVENT HANDLING */}
      {generatedQuest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-pink-800 mb-2">
                {generatedQuest.title}
              </h2>
              <div className="flex items-center justify-center gap-2 text-pink-600 mb-4">
                <span className="text-2xl">💕</span>
                <span className="font-semibold">{generatedQuest.base_coins || generatedQuest.baseCoins} coins</span>
                <span className="text-2xl">💕</span>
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
                onClick={() => {
                  console.log('🚪 Closing quest modal');
                  setGeneratedQuest(null);
                }}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
              <button
                onClick={async (e) => {
                  // Prevent event bubbling
                  e.preventDefault();
                  e.stopPropagation();
                  
                  console.log('🎯 DAILY/WEEKLY QUEST START BUTTON CLICKED!');
                  console.log('📋 Quest ID:', generatedQuest.id);
                  
                  const questId = generatedQuest.id;
                  
                  // Store the quest in localStorage so QuestCompletion can find it
                  localStorage.setItem(`quest_${questId}`, JSON.stringify(generatedQuest));
                  console.log('💾 Stored quest in localStorage for:', questId);
                  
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
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all"
              >
                Start Quest
              </button>
            </div>
          </div>
        </div>
      )}
      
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
    </div>
  );
};

export default Quests;