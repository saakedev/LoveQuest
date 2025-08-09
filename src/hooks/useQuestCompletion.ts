import { useMemo } from 'react';
import { useCurrencyStore } from '../store/currencyStore';
import { useQuestStore } from '../store/questStore';
import { getCelebrationMessage } from '../data/personalizedContent';

export const useQuestCompletion = () => {
  const earnCoins = useCurrencyStore(state => state.earnCoins);
  const completeQuest = useQuestStore(state => state.completeQuest);
  const availableQuests = useQuestStore(state => state.availableQuests);
  const getAvailableQuests = useQuestStore(state => state.getAvailableQuests);
  const getCompletedQuests = useQuestStore(state => state.getCompletedQuests);
  const isQuestCompleted = useQuestStore(state => state.isQuestCompleted);
  
  const handleQuestCompletion = useMemo(() => (questId: string, data?: any) => {
    const quest = availableQuests.find(q => q.id === questId);
    if (!quest || quest.isCompleted) return null;
    
    // Complete the quest
    completeQuest(questId, data);
    
    // Award coins
    earnCoins(
      quest.coinReward, 
      quest.title,
      `Completed "${quest.title}" and earned ${quest.coinReward} coins`
    );
    
    // Return celebration data for UI feedback
    return {
      coinReward: quest.coinReward,
      celebrationMessage: getCelebrationMessage('encouragement'),
      quest
    };
  }, [availableQuests, completeQuest, earnCoins]);
  
  const memoizedAvailableQuests = useMemo(() => getAvailableQuests(), [getAvailableQuests]);
  const memoizedCompletedQuests = useMemo(() => getCompletedQuests(), [getCompletedQuests]);
  
  return {
    handleQuestCompletion,
    availableQuests: memoizedAvailableQuests,
    completedQuests: memoizedCompletedQuests,
    isQuestCompleted
  };
};