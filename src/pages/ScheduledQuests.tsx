import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  Star, 
  RefreshCw, 
  Plus,
  Sparkles,
  Heart,
  Trophy
} from 'lucide-react';
import { useQuestStore } from '@/store/questStore';
import { ScheduledQuestCard } from '@/components/quests/ScheduledQuestCard';
import { PersonalizedGreeting } from '@/components/personalization/PersonalizedGreeting';
import { Quest } from '@/store/questStore';

const ScheduledQuests: React.FC = () => {
  const {
    scheduledQuests,
    isLoading,
    error,
    fetchScheduledQuests,
    refreshQuest,
    generateQuestSchedule,
    getQuestsByStatus,
    getQuestsByType
  } = useQuestStore();

  const [selectedFilter, setSelectedFilter] = useState<'all' | 'daily' | 'weekly' | 'special'>('all');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    fetchScheduledQuests();
  }, []);

  const handleStartQuest = (questId: string) => {
    // Navigate to quest completion page or open modal
    // TODO: Implement quest start logic
  };

  const handleRefreshQuest = async (questId: string) => {
    await refreshQuest(questId);
  };

  const handleGenerateSchedule = async () => {
    setIsGenerating(true);
    try {
      await generateQuestSchedule(7);
    } finally {
      setIsGenerating(false);
    }
  };

  const getFilteredQuests = () => {
    let filtered = scheduledQuests;
    
    if (selectedFilter !== 'all') {
      if (selectedFilter === 'special') {
        filtered = filtered.filter(quest => 
          quest.type === 'special_event' || 
          quest.type === 'anniversary' || 
          quest.type === 'birthday'
        );
      } else {
        filtered = scheduledQuests.filter(quest => quest.type === selectedFilter);
      }
    }
    
    return filtered;
  };

  const getQuestStats = () => {
    const available = getQuestsByStatus('available').length;
    const completed = getQuestsByStatus('completed').length;
    const total = scheduledQuests.length;
    
    return { available, completed, total };
  };

  const stats = getQuestStats();
  const filteredQuests = getFilteredQuests();
  


  if (isLoading && scheduledQuests.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your personalized quests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <PersonalizedGreeting />
          <p className="text-gray-600 mt-2">
            Complete quests to earn coins and unlock special rewards! 💕
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.available}</p>
                <p className="text-gray-600 text-sm">Available Quests</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-xl">
                <Trophy className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
                <p className="text-gray-600 text-sm">Completed</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-pink-100 rounded-xl">
                <Heart className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-gray-600 text-sm">Total Quests</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Filter Buttons */}
          <div className="flex gap-2 flex-wrap">
            {[
              { key: 'all', label: 'All Quests', icon: Star },
              { key: 'daily', label: 'Daily', icon: Calendar },
              { key: 'weekly', label: 'Weekly', icon: Clock },
              { key: 'special', label: 'Special', icon: Sparkles }
            ].map(({ key, label, icon: Icon }) => (
              <motion.button
                key={key}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedFilter(key as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  selectedFilter === key
                    ? 'bg-pink-500 text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </motion.button>
            ))}
          </div>

          {/* Generate Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerateSchedule}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-200 shadow-lg disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {isGenerating ? 'Generating...' : 'Generate More'}
          </motion.button>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6"
          >
            <p className="font-medium">Error loading quests</p>
            <p className="text-sm">{error}</p>
          </motion.div>
        )}

        {/* Quest Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredQuests.map((quest, index) => (
              <motion.div
                key={quest.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.1 }}
              >
                <ScheduledQuestCard
                  quest={quest}
                  onStart={handleStartQuest}
                  onRefresh={handleRefreshQuest}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {filteredQuests.length === 0 && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No quests found
            </h3>
            <p className="text-gray-600 mb-6">
              {selectedFilter === 'all' 
                ? "Generate some quests to get started!"
                : `No ${selectedFilter} quests available right now.`
              }
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGenerateSchedule}
              disabled={isGenerating}
              className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all duration-200 shadow-lg disabled:opacity-50"
            >
              {isGenerating ? 'Generating...' : 'Generate Quests'}
            </motion.button>
          </motion.div>
        )}

        {/* Loading More */}
        {isLoading && scheduledQuests.length > 0 && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduledQuests;