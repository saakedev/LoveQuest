import React from 'react';
import { motion } from 'framer-motion';

interface PetProps {
  happiness: number;
  energy: number;
  mood: string;
  isHovered: boolean;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const SophisticatedCat: React.FC<PetProps> = ({ 
  happiness, 
  energy, 
  mood, 
  isHovered, 
  onClick, 
  onContextMenu 
}) => {
  const getEarColor = () => {
    if (happiness > 80) return '#ec4899'; // Pink when happy
    if (happiness > 50) return '#f97316'; // Orange when content
    return '#6b7280'; // Gray when sad
  };

  const getEyeState = () => {
    if (mood === 'sleepy') return 'closed';
    if (mood === 'happy') return 'sparkle';
    return 'normal';
  };

  return (
    <motion.div
      className="relative cursor-pointer"
      onClick={onClick}
      onContextMenu={onContextMenu}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      animate={{
        y: mood === 'playful' ? [-2, 2, -2] : [0],
        rotate: mood === 'excited' ? [-1, 1, -1] : [0]
      }}
      transition={{
        duration: mood === 'playful' ? 1.5 : 3,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      {/* Cat Body */}
      <svg width="60" height="50" viewBox="0 0 60 50" className="drop-shadow-lg">
        {/* Body */}
        <ellipse cx="30" cy="35" rx="20" ry="12" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2"/>
        
        {/* Head */}
        <circle cx="30" cy="20" r="15" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2"/>
        
        {/* Ears */}
        <path d="M18 12 L22 5 L26 12 Z" fill={getEarColor()} stroke="#e2e8f0" strokeWidth="1"/>
        <path d="M34 12 L38 5 L42 12 Z" fill={getEarColor()} stroke="#e2e8f0" strokeWidth="1"/>
        
        {/* Inner ears */}
        <path d="M20 11 L22 7 L24 11 Z" fill="#fce7f3"/>
        <path d="M36 11 L38 7 L40 11 Z" fill="#fce7f3"/>
        
        {/* Eyes */}
        {getEyeState() === 'closed' ? (
          <>
            <path d="M24 18 Q26 16 28 18" stroke="#374151" strokeWidth="2" fill="none"/>
            <path d="M32 18 Q34 16 36 18" stroke="#374151" strokeWidth="2" fill="none"/>
          </>
        ) : getEyeState() === 'sparkle' ? (
          <>
            <circle cx="26" cy="18" r="3" fill="#1f2937"/>
            <circle cx="34" cy="18" r="3" fill="#1f2937"/>
            <circle cx="26" cy="17" r="1" fill="#ffffff"/>
            <circle cx="34" cy="17" r="1" fill="#ffffff"/>
            <text x="24" y="14" fontSize="6" fill="#fbbf24">✨</text>
            <text x="32" y="14" fontSize="6" fill="#fbbf24">✨</text>
          </>
        ) : (
          <>
            <circle cx="26" cy="18" r="2.5" fill="#1f2937"/>
            <circle cx="34" cy="18" r="2.5" fill="#1f2937"/>
            <circle cx="26" cy="17" r="0.8" fill="#ffffff"/>
            <circle cx="34" cy="17" r="0.8" fill="#ffffff"/>
          </>
        )}
        
        {/* Nose */}
        <path d="M29 22 L30 20 L31 22 Z" fill="#ec4899"/>
        
        {/* Mouth */}
        <path d="M30 22 Q28 24 26 23" stroke="#374151" strokeWidth="1.5" fill="none"/>
        <path d="M30 22 Q32 24 34 23" stroke="#374151" strokeWidth="1.5" fill="none"/>
        
        {/* Whiskers */}
        <line x1="15" y1="20" x2="22" y2="19" stroke="#6b7280" strokeWidth="1"/>
        <line x1="15" y1="23" x2="22" y2="22" stroke="#6b7280" strokeWidth="1"/>
        <line x1="38" y1="19" x2="45" y2="20" stroke="#6b7280" strokeWidth="1"/>
        <line x1="38" y1="22" x2="45" y2="23" stroke="#6b7280" strokeWidth="1"/>
        
        {/* Tail */}
        <path d="M10 35 Q5 30 8 25 Q12 28 15 32" stroke="#e2e8f0" strokeWidth="3" fill="none"/>
        
        {/* Paws */}
        <ellipse cx="22" cy="45" rx="4" ry="3" fill="#f1f5f9"/>
        <ellipse cx="38" cy="45" rx="4" ry="3" fill="#f1f5f9"/>
      </svg>

      {/* Mood indicator */}
      {isHovered && (
        <motion.div
          className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium text-pink-700 shadow-lg"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          💖 {happiness}% ⚡ {energy}%
        </motion.div>
      )}

      {/* Happiness indicator */}
      <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-pink-400 to-rose-400"
            initial={{ width: 0 }}
            animate={{ width: `${happiness}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export const SophisticatedDog: React.FC<PetProps> = ({ 
  happiness, 
  energy, 
  mood, 
  isHovered, 
  onClick, 
  onContextMenu 
}) => {
  const getTailWag = () => {
    if (mood === 'excited') return [-15, 15, -15];
    if (mood === 'happy') return [-8, 8, -8];
    return [0];
  };

  return (
    <motion.div
      className="relative cursor-pointer"
      onClick={onClick}
      onContextMenu={onContextMenu}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      animate={{
        y: mood === 'excited' ? [-3, 3, -3] : [0]
      }}
      transition={{
        duration: mood === 'excited' ? 1 : 3,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      {/* Dog Body */}
      <svg width="70" height="55" viewBox="0 0 70 55" className="drop-shadow-lg">
        {/* Body */}
        <ellipse cx="35" cy="38" rx="25" ry="15" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2"/>
        
        {/* Head */}
        <ellipse cx="35" cy="22" rx="18" ry="15" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2"/>
        
        {/* Snout */}
        <ellipse cx="35" cy="28" rx="8" ry="6" fill="#fed7aa" stroke="#fb923c" strokeWidth="1"/>
        
        {/* Ears */}
        <ellipse cx="22" cy="15" rx="6" ry="10" fill="#f59e0b" stroke="#d97706" strokeWidth="1"/>
        <ellipse cx="48" cy="15" rx="6" ry="10" fill="#f59e0b" stroke="#d97706" strokeWidth="1"/>
        
        {/* Eyes */}
        <circle cx="29" cy="20" r="3" fill="#1f2937"/>
        <circle cx="41" cy="20" r="3" fill="#1f2937"/>
        <circle cx="29" cy="19" r="1" fill="#ffffff"/>
        <circle cx="41" cy="19" r="1" fill="#ffffff"/>
        
        {/* Nose */}
        <ellipse cx="35" cy="26" rx="2" ry="1.5" fill="#1f2937"/>
        
        {/* Mouth */}
        <path d="M35 28 Q32 31 29 30" stroke="#1f2937" strokeWidth="2" fill="none"/>
        <path d="M35 28 Q38 31 41 30" stroke="#1f2937" strokeWidth="2" fill="none"/>
        
        {/* Tongue (if happy) */}
        {(mood === 'happy' || mood === 'excited') && (
          <ellipse cx="35" cy="32" rx="3" ry="2" fill="#ec4899"/>
        )}
        
        {/* Legs */}
        <rect x="20" y="48" width="6" height="12" rx="3" fill="#f59e0b"/>
        <rect x="30" y="48" width="6" height="12" rx="3" fill="#f59e0b"/>
        <rect x="40" y="48" width="6" height="12" rx="3" fill="#f59e0b"/>
        <rect x="50" y="48" width="6" height="12" rx="3" fill="#f59e0b"/>
        
        {/* Tail */}
        <motion.path 
          d="M60 35 Q65 30 68 35 Q65 40 60 38"
          fill="#f59e0b" 
          stroke="#d97706" 
          strokeWidth="2"
          animate={{ rotate: getTailWag() }}
          transition={{
            duration: 0.3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{ transformOrigin: "60px 35px" }}
        />
        
        {/* Spots */}
        <circle cx="25" cy="35" r="3" fill="#d97706" opacity="0.6"/>
        <circle cx="45" cy="40" r="4" fill="#d97706" opacity="0.6"/>
        <circle cx="30" cy="45" r="2" fill="#d97706" opacity="0.6"/>
      </svg>

      {/* Mood indicator */}
      {isHovered && (
        <motion.div
          className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium text-amber-700 shadow-lg"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          💖 {happiness}% ⚡ {energy}%
        </motion.div>
      )}

      {/* Happiness indicator */}
      <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
        <div className="w-14 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-amber-400 to-orange-400"
            initial={{ width: 0 }}
            animate={{ width: `${happiness}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export const SophisticatedBed: React.FC<{
  energy: number;
  onClick: () => void;
  isHovered: boolean;
}> = ({ energy, onClick, isHovered }) => {
  return (
    <motion.div
      className="relative cursor-pointer"
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Bed SVG */}
      <svg width="120" height="80" viewBox="0 0 120 80" className="drop-shadow-xl">
        {/* Bed frame */}
        <rect x="10" y="35" width="100" height="35" rx="8" fill="#ec4899" stroke="#be185d" strokeWidth="2"/>
        
        {/* Mattress */}
        <rect x="15" y="30" width="90" height="25" rx="6" fill="#fce7f3" stroke="#f9a8d4" strokeWidth="1"/>
        
        {/* Pillows */}
        <ellipse cx="30" cy="25" rx="12" ry="8" fill="#fbcfe8" stroke="#f472b6" strokeWidth="1"/>
        <ellipse cx="90" cy="25" rx="12" ry="8" fill="#fbcfe8" stroke="#f472b6" strokeWidth="1"/>
        
        {/* Blanket */}
        <path d="M20 40 Q60 35 100 40 L100 50 Q60 45 20 50 Z" fill="#f9a8d4" opacity="0.8"/>
        
        {/* Bed legs */}
        <rect x="15" y="65" width="4" height="10" fill="#be185d"/>
        <rect x="101" y="65" width="4" height="10" fill="#be185d"/>
        
        {/* Decorative hearts */}
        <text x="45" y="45" fontSize="8" fill="#ec4899" opacity="0.6">💕</text>
        <text x="65" y="48" fontSize="6" fill="#f472b6" opacity="0.4">💖</text>
        
        {/* Energy glow effect */}
        {energy < 100 && (
          <circle cx="60" cy="40" r="45" fill="none" stroke="#fbbf24" strokeWidth="2" opacity="0.3">
            <animate attributeName="r" values="45;50;45" dur="2s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite"/>
          </circle>
        )}
      </svg>

      {/* Hover tooltip */}
      {isHovered && (
        <motion.div
          className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur-sm rounded-lg px-3 py-2 text-sm font-medium text-pink-700 shadow-lg border border-pink-200"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {energy < 100 ? `Click to rest! (${energy}% energy)` : 'Fully rested ✨'}
        </motion.div>
      )}
    </motion.div>
  );
};