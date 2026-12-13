import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import MegaEventQuest from '@/components/MegaEventQuest';
import TimedQuestTab from '@/components/TimedQuestTab';
import { useCurrencyStore } from '@/store/currencyStore';
import { katEngine } from '@/services/katEngine';
import { logger } from '@/utils/logger';
import { getContentFilter } from '@/utils/contentFilter';
import { toast } from 'sonner';
import { useQuestJournal, openList, questKind } from '@/store/questJournal';

const Quests = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'mega' | 'daily' | 'weekly'>('mega');
  const [generatedQuest, setGeneratedQuest] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { balance } = useCurrencyStore();
  const startedQuests = useQuestJournal(state => state.started);
  const startQuest = useQuestJournal(state => state.startQuest);
  const unfinished = openList(startedQuests).filter(q => localStorage.getItem(`quest_${q.questId}`));

  // Keep a generated quest even if the preview is closed, so it can be picked up later.
  const keepQuest = (quest: { id: string; title: string; type?: string }, type: 'daily' | 'weekly') => {
    localStorage.setItem(`quest_${quest.id}`, JSON.stringify({ ...quest, questType: type }));
    startQuest({ id: quest.id, title: quest.title, kind: questKind({ ...quest, questType: type }) });
  };

  // Log page load
  useEffect(() => {
    logger.userAction('Quests Page Loaded', 'Quests', { 
      activeTab,
      coinBalance: balance
    });
  }, [activeTab, balance]);

  const handleGenerateQuest = async (type: 'daily' | 'weekly'): Promise<boolean> => {
    if (isGenerating) return false;
    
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
            const visibleQuest = {
              ...quest,
              title: filteredQuest.title,
              description: filteredQuest.description,
              question: filteredQuest.question,
              hints: filteredQuest.hints
            };
            keepQuest(visibleQuest, type);
            setGeneratedQuest(visibleQuest);
            return true;
          }
          // Quest filtered out for family mode
          logger.info('CONTENT_FILTER', 'Quest filtered out for family mode', { questId: quest.id });
          setGeneratedQuest(null);
          toast.info("That quest wasn't a fit, so it wasn't counted", {
            description: 'Try again for a different one.'
          });
          return false;
        }
        keepQuest(quest, type);
        setGeneratedQuest(quest);
        return true;
      }
      throw new Error('No quest came back');
    } catch (error) {
      logger.error('QUEST_GENERATION', `Failed to generate ${type} quest`, error as Error);
      toast.error("Couldn't create a quest right now", {
        description: "It wasn't counted against your quests. Try again in a minute."
      });
      return false;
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
    <div className="min-h-screen pt-8 pb-24 px-4 relative overflow-hidden bg-accent">
      
      {/* CURRENCY DISPLAY - TOP RIGHT */}
      <div className="absolute top-6 right-6 z-10">
        <div className="bg-card/90 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg border border-border">
          <div className="flex items-center gap-2">
            <div className="text-lg">💕</div>
            <div>
              <div className="text-lg font-semibold text-foreground">{balance}</div>
              <div className="text-xs text-primary">Coins</div>
            </div>
          </div>
        </div>
      </div>

      {/* ELEGANT HEADER */}
      <div className="text-center mb-8">
        <h1 className="font-playfair text-4xl md:text-5xl text-foreground mb-4">
          Love Quests
        </h1>
        
        <p className="text-primary text-lg max-w-md mx-auto">
          Complete quests to earn rewards and create beautiful memories together ✨
        </p>
      </div>

      {unfinished.length > 0 && (
        <section className="max-w-4xl mx-auto mb-6" aria-labelledby="unfinished-heading">
          <div className="bg-card/90 rounded-2xl p-4 shadow-lg border border-border">
            <h2 id="unfinished-heading" className="font-semibold text-foreground mb-3">
              Pick up where you left off
            </h2>
            <ul className="space-y-2">
              {unfinished.map(q => (
                <li key={q.questId}>
                  <button
                    onClick={() => navigate(`/quest/${q.questId}`)}
                    className="w-full flex items-center justify-between gap-3 rounded-xl bg-accent hover:bg-muted border border-border px-4 py-3 text-left transition-colors"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium text-foreground truncate">{q.title}</span>
                      <span className="block text-xs text-muted-foreground capitalize">
                        {q.kind} quest · started {new Date(q.startedAt).toLocaleDateString()}
                      </span>
                    </span>
                    <span className="text-sm font-medium text-primary flex-shrink-0">Continue</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Beautiful Tab Navigation */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-border">
          <div className="grid grid-cols-3 gap-2">
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative p-4 rounded-xl text-center transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-primary text-white shadow-lg'
                    : 'text-primary hover:bg-accent'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="text-2xl mb-1">{tab.icon}</div>
                <div className="font-semibold text-sm">{tab.label}</div>
                <div className={`text-xs mt-1 ${
                  activeTab === tab.id ? 'text-white/80' : 'text-primary/70'
                }`}>
                  {tab.description}
                </div>
                
                {activeTab === tab.id && (
                  <motion.div
                    className="absolute inset-0 bg-primary rounded-xl -z-10"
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
          <div className="bg-card rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {generatedQuest.title}
              </h2>
              <div className="flex items-center justify-center gap-2 text-primary mb-4">
                <span className="text-2xl">💕</span>
                <span className="font-semibold">{generatedQuest.base_coins || generatedQuest.baseCoins} coins</span>
                <span className="text-2xl">💕</span>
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
                onClick={() => setGeneratedQuest(null)}
                className="flex-1 bg-muted text-muted-foreground py-3 rounded-xl font-medium hover:bg-muted transition-colors"
              >
                Start later
              </button>
              <button
                onClick={async (e) => {
                  // Prevent event bubbling
                  e.preventDefault();
                  e.stopPropagation();
                  
                  const questId = generatedQuest.id;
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
      
      {/* Motivational message */}
      <div className="text-center mt-12">
        <div className="bg-accent rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-border">
          <p className="text-lg font-semibold text-foreground mb-2">
            Remember, my love...
          </p>
          <p className="text-sm text-primary">
            Every quest completed is another memory we create together. 
            The real treasure isn't the reward—it's the journey we share. 💕
          </p>
        </div>
      </div>
    </div>
  );
};

export default Quests;