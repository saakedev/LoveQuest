import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Coins, Clock, Star, CheckCircle, Play } from 'lucide-react';
import { Quest } from '../../store/questStore';
import { QuestCompletion } from './QuestCompletion';

interface QuestCardProps {
  quest: Quest;
  onComplete?: (questId: string, data?: any) => void;
}

export const QuestCard: React.FC<QuestCardProps> = ({ quest, onComplete }) => {
  const [showCompletion, setShowCompletion] = useState(false);
  
  const getDifficultyColor = (difficulty: Quest['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };
  
  const getTypeIcon = (type: Quest['type']) => {
    switch (type) {
      case 'daily': return '☀️';
      case 'weekly': return '📅';
      case 'special': return '⭐';
      case 'anniversary': return '💕';
      default: return '🎯';
    }
  };
  
  const handleStartQuest = () => {
    if (quest.isCompleted) return;
    setShowCompletion(true);
  };
  
  const handleQuestComplete = (data?: any) => {
    onComplete?.(quest.id, data);
    setShowCompletion(false);
  };
  
  return (
    <>
      <motion.div
        className={`relative bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-border hover:shadow-xl transition-all duration-300 overflow-hidden ${
          quest.isCompleted ? 'opacity-75' : 'hover:scale-105'
        }`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={quest.isCompleted ? {} : { y: -4 }}
      >
        {/* Floating Hearts */}
        {!quest.isCompleted && (
          <>
            <motion.div
              className="absolute -top-2 -right-2 text-pink-400 text-sm opacity-60"
              animate={{
                y: [-5, -15, -5],
                x: [-2, 2, -2],
                rotate: [0, 10, -10, 0]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              💕
            </motion.div>
            <motion.div
              className="absolute -bottom-2 -left-2 text-rose-400 text-xs opacity-40"
              animate={{
                y: [5, -5, 5],
                x: [2, -2, 2],
                rotate: [0, -10, 10, 0]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1
              }}
            >
              💖
            </motion.div>
          </>
        )}
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getTypeIcon(quest.type)}</span>
            <div>
              <h3 className="font-playfair text-lg font-semibold text-foreground">
                {quest.title}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(quest.difficulty)}`}>
                  {quest.difficulty}
                </span>
                {quest.ldrFriendly && (
                  <span className="px-2 py-1 rounded-full text-xs font-medium text-blue-600 bg-blue-100">
                    LDR Friendly
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {quest.isCompleted && (
            <CheckCircle size={24} className="text-green-500" />
          )}
        </div>
        
        {/* Description */}
        <p className="text-muted-foreground mb-4 leading-relaxed">
          {quest.description}
        </p>
        
        {/* Reward and Stats */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Coins size={16} className="text-yellow-500" />
              <span className="font-semibold text-yellow-600">
                {quest.coinReward || quest.baseCoins} coins
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <Star size={16} className="text-purple-500" />
              <span className="text-sm text-muted-foreground">
                {Math.round((quest.personalityMatch || quest.personalityMatchScore * 100))}% match
              </span>
            </div>
          </div>
          
          {quest.repeatInterval && (
            <div className="flex items-center gap-1">
              <Clock size={16} className="text-blue-500" />
              <span className="text-sm text-muted-foreground capitalize">
                {quest.repeatInterval}
              </span>
            </div>
          )}
        </div>
        
        {/* Action Button */}
        <motion.button
          onClick={handleStartQuest}
          disabled={quest.isCompleted}
          className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
            quest.isCompleted
              ? 'bg-green-100 text-green-700 cursor-not-allowed'
              : 'bg-gradient-to-r from-primary to-secondary text-white hover:shadow-lg'
          }`}
          whileHover={quest.isCompleted ? {} : { scale: 1.02 }}
          whileTap={quest.isCompleted ? {} : { scale: 0.98 }}
        >
          {quest.isCompleted ? (
            <div className="flex items-center justify-center gap-2">
              <CheckCircle size={20} />
              Completed
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <Play size={20} />
              Start Quest
            </div>
          )}
        </motion.button>
        
        {/* Completion Date */}
        {quest.isCompleted && quest.completedAt && (
          <p className="text-xs text-muted-foreground text-center mt-2">
            Completed on {new Date(quest.completedAt).toLocaleDateString()}
          </p>
        )}
      </motion.div>
      
      {/* Quest Completion Modal */}
      {showCompletion && (
        <QuestCompletion
          quest={quest}
          onComplete={handleQuestComplete}
          onCancel={() => setShowCompletion(false)}
        />
      )}
    </>
  );
};