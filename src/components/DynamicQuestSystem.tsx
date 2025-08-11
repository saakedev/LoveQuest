/**
 * Dynamic Quest System - NO HARDCODED QUESTS
 * Fetches all quests from quest engine only
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, Zap, Loader } from 'lucide-react';
import { katEngine } from '@/services/katEngine';
import { logger } from '@/utils/logger';
import { UniversalQuestInput } from './UniversalQuestInput';
import { PersistentCompletionModal } from './PersistentCompletionModal';

interface DynamicQuest {
  id: string;
  title: string;
  description: string;
  question: string;
  type: 'daily' | 'weekly' | 'mega';
  difficulty: string;
  coinReward: number;
  hints?: string[];
  personalityMatch: number;
  isCompleted: boolean;
}

interface QuestSubmission {
  type: 'text' | 'image' | 'pdf' | 'audio' | 'video';
  content: string | File;
  metadata?: any;
}

export const DynamicQuestSystem: React.FC = () => {
  const [quests, setQuests] = useState<DynamicQuest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeQuest, setActiveQuest] = useState<DynamicQuest | null>(null);
  const [showInput, setShowInput] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [completionData, setCompletionData] = useState<any>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'daily' | 'weekly' | 'mega'>('all');

  useEffect(() => {
    loadDynamicQuests();
  }, []);

  const loadDynamicQuests = async () => {
    setIsLoading(true);
    logger.info('QUEST_SYSTEM', 'Loading dynamic quests from engine', { 
      source: 'katEngine',
      hardcodedQuests: false 
    });

    try {
      // Generate a variety of quests dynamically
      const questTypes = [
        { category: 'daily_life', difficulty: 'easy', type: 'daily' },
        { category: 'intimate', difficulty: 'romantic', type: 'daily' },
        { category: 'memory', difficulty: 'medium', type: 'weekly' },
        { category: 'future', difficulty: 'medium', type: 'weekly' },
        { category: 'birthday', difficulty: 'romantic', type: 'mega' }
      ];

      const generatedQuests: DynamicQuest[] = [];

      for (const questType of questTypes) {
        try {
          const quest = await katEngine.generateQuest(
            questType.category,
            questType.difficulty,
            {
              questType: questType.type,
              personalityProfile: 'ultimate_kat_analysis',
              usePersonalizedContent: true,
              useOwnerVoice: true,
              ownerTone: 'loving, personal, specific, playful when appropriate'
            }
          );

          if (quest) {
            generatedQuests.push({
              id: quest.id || `quest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
              title: quest.title || 'Generated Quest',
              description: quest.description || 'A personalized quest just for you',
              question: quest.question || quest.description || 'Complete this quest',
              type: questType.type as any,
              difficulty: quest.difficulty || questType.difficulty,
              coinReward: quest.base_coins || quest.coinReward || (questType.type === 'daily' ? 15 : questType.type === 'weekly' ? 35 : 100),
              hints: quest.hints || [],
              personalityMatch: quest.personalityMatch || 0.95,
              isCompleted: false
            });

            logger.questGenerated(quest);
          }
        } catch (error) {
          logger.error('QUEST_SYSTEM', `Failed to generate ${questType.type} quest`, error as Error, questType);
        }
      }

      setQuests(generatedQuests);
      logger.info('QUEST_SYSTEM', 'Dynamic quests loaded successfully', { 
        questCount: generatedQuests.length,
        questTypes: generatedQuests.map(q => q.type)
      });

    } catch (error) {
      logger.error('QUEST_SYSTEM', 'Failed to load dynamic quests', error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuestStart = (quest: DynamicQuest) => {
    logger.userAction('Quest Started', 'DynamicQuestSystem', {
      questId: quest.id,
      questTitle: quest.title,
      questType: quest.type
    });

    setActiveQuest(quest);
    setShowInput(true);
  };

  const handleQuestSubmission = async (submission: QuestSubmission) => {
    if (!activeQuest) return;

    logger.userAction('Quest Submitted', 'DynamicQuestSystem', {
      questId: activeQuest.id,
      submissionType: submission.type,
      hasContent: !!submission.content
    });

    // Mark quest as completed
    setQuests(prev => prev.map(q => 
      q.id === activeQuest.id ? { ...q, isCompleted: true } : q
    ));

    // Show completion modal
    setCompletionData({
      questTitle: activeQuest.title,
      coinsEarned: activeQuest.coinReward,
      celebrationMessage: `Amazing work on "${activeQuest.title}"! You've earned ${activeQuest.coinReward} coins and made me so proud, sweetheart! 💕`
    });

    setShowInput(false);
    setShowCompletion(true);
    setActiveQuest(null);

    logger.questCompleted(activeQuest.id, activeQuest.title, activeQuest.coinReward, {
      submissionType: submission.type,
      personalityMatch: activeQuest.personalityMatch
    });
  };

  const filteredQuests = quests.filter(quest => {
    if (activeFilter === 'all') return true;
    return quest.type === activeFilter;
  });

  const availableQuests = filteredQuests.filter(q => !q.isCompleted);
  const completedQuests = filteredQuests.filter(q => q.isCompleted);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader className="animate-spin mx-auto mb-4 text-pink-500" size={48} />
          <p className="text-lg font-medium text-gray-700">Generating personalized quests...</p>
          <p className="text-sm text-gray-500">Creating content just for you, princess 💕</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex justify-center">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-pink-200/50">
          <div className="flex items-center gap-1">
            {[
              { key: 'all', label: 'All Quests', icon: Zap },
              { key: 'daily', label: 'Daily', icon: Clock },
              { key: 'weekly', label: 'Weekly', icon: Calendar },
              { key: 'mega', label: 'MEGA', icon: Zap, special: true }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeFilter === tab.key;
              
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveFilter(tab.key as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 relative ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-400 to-rose-500 text-white shadow-md'
                      : 'text-pink-700/70 hover:bg-pink-50 hover:text-pink-800'
                  }`}
                >
                  <Icon size={18} />
                  <span className="font-semibold">{tab.label}</span>
                  {tab.special && isActive && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Available Quests */}
      {availableQuests.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Available Quests</h3>
          <div className="grid gap-4">
            {availableQuests.map((quest) => (
              <motion.div
                key={quest.id}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-pink-200/50 hover:shadow-xl transition-all duration-300"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">{quest.title}</h4>
                    <p className="text-gray-600 text-sm mb-3">{quest.description}</p>
                    
                    {quest.hints && quest.hints.length > 0 && (
                      <div className="bg-pink-50 rounded-lg p-3 mb-3">
                        <p className="text-xs font-medium text-pink-700 mb-1">Hints:</p>
                        <ul className="text-xs text-pink-600 space-y-1">
                          {quest.hints.slice(0, 2).map((hint, i) => (
                            <li key={i}>• {hint}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  
                  <div className="text-right ml-4">
                    <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full text-sm font-bold mb-2">
                      {quest.coinReward} coins
                    </div>
                    <div className="text-xs text-gray-500 capitalize">
                      {quest.type} • {quest.difficulty}
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => handleQuestStart(quest)}
                  className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all"
                >
                  Start Quest
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Quests */}
      {completedQuests.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Completed Quests</h3>
          <div className="grid gap-4">
            {completedQuests.map((quest) => (
              <div
                key={quest.id}
                className="bg-green-50 rounded-2xl p-6 border border-green-200/50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-lg font-semibold text-green-800">{quest.title}</h4>
                    <p className="text-green-600 text-sm">Completed • +{quest.coinReward} coins earned</p>
                  </div>
                  <div className="text-2xl">✅</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Quests Available */}
      {availableQuests.length === 0 && completedQuests.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No quests available for this filter</p>
          <button
            onClick={loadDynamicQuests}
            className="bg-pink-500 text-white px-6 py-2 rounded-xl hover:bg-pink-600 transition-colors"
          >
            Generate New Quests
          </button>
        </div>
      )}

      {/* Universal Quest Input Modal */}
      {showInput && activeQuest && (
        <UniversalQuestInput
          questId={activeQuest.id}
          questTitle={activeQuest.title}
          onSubmit={handleQuestSubmission}
          onCancel={() => {
            setShowInput(false);
            setActiveQuest(null);
          }}
        />
      )}

      {/* Persistent Completion Modal */}
      {showCompletion && completionData && (
        <PersistentCompletionModal
          isVisible={showCompletion}
          questTitle={completionData.questTitle}
          coinsEarned={completionData.coinsEarned}
          celebrationMessage={completionData.celebrationMessage}
          onComplete={() => {
            setShowCompletion(false);
            setCompletionData(null);
          }}
        />
      )}
    </div>
  );
};