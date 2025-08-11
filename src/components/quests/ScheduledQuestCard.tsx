import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  Star, 
  RefreshCw, 
  Calendar, 
  Coins, 
  Heart,
  Lock,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Sun,
  Zap,
  Gift,
  Play,
  Info
} from 'lucide-react';
import { Quest } from '@/store/questStore';
import { formatDistanceToNow, isAfter, isBefore } from 'date-fns';

interface ScheduledQuestCardProps {
  quest: Quest;
  onStart: (questId: string) => void;
  onRefresh: (questId: string) => void;
  className?: string;
}

export const ScheduledQuestCard: React.FC<ScheduledQuestCardProps> = ({
  quest,
  onStart,
  onRefresh,
  className = ''
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const getQuestTypeIcon = () => {
    switch (quest.type) {
      case 'daily':
        return <Sun className="w-5 h-5" />;
      case 'weekly':
        return <Calendar className="w-5 h-5" />;
      case 'special_event':
      case 'anniversary':
      case 'birthday':
        return <Sparkles className="w-5 h-5" />;
      default:
        return <Heart className="w-5 h-5" />;
    }
  };

  const getQuestTypeColor = () => {
    switch (quest.type) {
      case 'daily':
        return 'from-orange-400 to-yellow-500';
      case 'weekly':
        return 'from-purple-500 to-indigo-600';
      case 'special_event':
      case 'anniversary':
      case 'birthday':
        return 'from-pink-500 to-rose-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getQuestTypeBg = () => {
    switch (quest.type) {
      case 'daily':
        return 'bg-gradient-to-br from-orange-50 to-yellow-50';
      case 'weekly':
        return 'bg-gradient-to-br from-purple-50 to-indigo-50';
      case 'special_event':
      case 'anniversary':
      case 'birthday':
        return 'bg-gradient-to-br from-pink-50 to-rose-50';
      default:
        return 'bg-gradient-to-br from-gray-50 to-gray-100';
    }
  };

  const getQuestTypeLabel = () => {
    switch (quest.type) {
      case 'daily':
        return 'Daily Quest';
      case 'weekly':
        return 'Weekly Quest';
      case 'special_event':
        return 'Special Event';
      case 'anniversary':
        return 'Anniversary';
      case 'birthday':
        return 'Birthday';
      default:
        return 'Quest';
    }
  };

  const getDifficultyColor = () => {
    switch (quest.difficulty) {
      case 'easy':
        return 'text-green-600 bg-green-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'hard':
        return 'text-red-600 bg-red-100';
      case 'romantic':
        return 'text-pink-600 bg-pink-100';
      case 'intimate':
        return 'text-rose-600 bg-rose-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = () => {
    switch (quest.status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'locked':
        return <Lock className="w-5 h-5 text-gray-400" />;
      case 'expired':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const isExpiringSoon = () => {
    if (!quest.expireDate) return false;
    const expireDate = new Date(quest.expireDate);
    if (isNaN(expireDate.getTime())) return false;
    
    const now = new Date();
    const hoursUntilExpiry = (expireDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilExpiry <= 24 && hoursUntilExpiry > 0;
  };

  const canRefresh = quest.refreshCount < quest.maxRefreshes && quest.status === 'available';

  const handleRefresh = async () => {
    if (!canRefresh) return;
    
    setIsRefreshing(true);
    try {
      await onRefresh(quest.id);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleStart = () => {
    if (quest.status === 'available') {
      onStart(quest.id);
    }
  };

  const isDisabled = quest.status === 'locked' || quest.status === 'expired';
  const isCompleted = quest.status === 'completed';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={!isDisabled && !isCompleted ? { y: -4, scale: 1.02 } : {}}
      className={`relative overflow-hidden rounded-3xl shadow-lg border transition-all duration-300 ${
        isDisabled 
          ? 'bg-gray-50 border-gray-200 opacity-60' 
          : isCompleted
          ? 'bg-green-50 border-green-200'
          : `${getQuestTypeBg()} border-white shadow-xl hover:shadow-2xl`
      } ${className}`}
    >
      {/* Animated Quest Type Header */}
      <div className={`relative h-16 bg-gradient-to-r ${getQuestTypeColor()} overflow-hidden`}>
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full animate-pulse"></div>
          <div className="absolute top-4 right-8 w-4 h-4 bg-white rounded-full animate-pulse delay-300"></div>
          <div className="absolute top-8 right-16 w-6 h-6 bg-white rounded-full animate-pulse delay-700"></div>
        </div>
        
        <div className="relative flex items-center justify-between h-full px-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
              {getQuestTypeIcon()}
            </div>
            <div>
              <h4 className="text-white font-bold text-lg">{getQuestTypeLabel()}</h4>
              <p className="text-white/80 text-sm">
                {quest.type === 'daily' ? '☀️ Fresh daily challenge' : 
                 quest.type === 'weekly' ? '📅 Weekly adventure' : 
                 '⭐ Special experience'}
              </p>
            </div>
          </div>
          
          {/* Status Badge */}
          <div className="flex items-center gap-2">
            {quest.isNsfw && (
              <div className="px-2 py-1 bg-white/20 text-white text-xs font-medium rounded-full backdrop-blur-sm">
                18+
              </div>
            )}
            {getStatusIcon()}
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Quest Content */}
        <div className="mb-6">
          {quest.specialEvent && (
            <div className="flex items-center gap-2 mb-3">
              <Gift className="w-4 h-4 text-pink-500" />
              <span className="text-sm bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent font-semibold">
                {quest.specialEvent}
              </span>
            </div>
          )}
          
          <h3 className={`text-xl font-bold mb-3 leading-tight ${
            isDisabled ? 'text-gray-400' : 'text-gray-900'
          }`}>
            {quest.title}
          </h3>
          
          <p className={`text-sm leading-relaxed ${
            isDisabled ? 'text-gray-400' : 'text-gray-600'
          }`}>
            {quest.description}
          </p>
        </div>

        {/* Quest Stats */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1">
            <Coins className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium text-gray-700">
              {quest.baseCoins}
            </span>
          </div>
          
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor()}`}>
            {quest.difficulty}
          </div>
          
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-amber-400" />
            <span className="text-sm text-gray-600">
              {Math.round(quest.personalityMatchScore * 100)}%
            </span>
          </div>
        </div>

        {/* Timing Info */}
        <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>
              Expires {quest.expireDate && !isNaN(new Date(quest.expireDate).getTime()) 
                ? formatDistanceToNow(new Date(quest.expireDate), { addSuffix: true })
                : 'soon'
              }
            </span>
          </div>
          
          {isExpiringSoon() && (
            <span className="text-orange-600 font-medium">
              ⚠️ Expiring soon!
            </span>
          )}
        </div>

        {/* Refresh Info */}
        {quest.refreshCount > 0 && (
          <div className="text-xs text-gray-500 mb-4">
            Refreshed {quest.refreshCount}/{quest.maxRefreshes} times
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3">
          {quest.status === 'available' && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStart}
              className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 px-4 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Start Quest
            </motion.button>
          )}
          
          {quest.status === 'completed' && (
            <div className="flex-1 bg-green-100 text-green-700 py-3 px-4 rounded-xl font-medium text-center">
              ✅ Completed
            </div>
          )}
          
          {quest.status === 'locked' && (
            <div className="flex-1 bg-gray-100 text-gray-500 py-3 px-4 rounded-xl font-medium text-center">
              🔒 Locked
            </div>
          )}
          
          {quest.status === 'expired' && (
            <div className="flex-1 bg-red-100 text-red-600 py-3 px-4 rounded-xl font-medium text-center">
              ⏰ Expired
            </div>
          )}

          {/* Refresh Button */}
          {canRefresh && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors duration-200 disabled:opacity-50"
              title={`Refresh quest (${quest.refreshCount}/${quest.maxRefreshes})`}
            >
              <RefreshCw className={`w-4 h-4 text-gray-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            </motion.button>
          )}
        </div>

        {/* Details Toggle */}
        <motion.button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 transition-colors duration-200"
        >
          {showDetails ? '▼ Hide Details' : '▶ Show Details'}
        </motion.button>

        {/* Expandable Details */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="space-y-3">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Quest:</h4>
                    <p className="text-sm text-gray-600">{quest.question}</p>
                  </div>
                  
                  {quest.hints && quest.hints.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-1">Hints:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {quest.hints.map((hint, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-pink-400 mt-1">•</span>
                            <span>{hint}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                    <div>
                      <span className="font-medium">Category:</span> {quest.category}
                    </div>
                    <div>
                      <span className="font-medium">Unlock:</span> {new Date(quest.unlockDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};