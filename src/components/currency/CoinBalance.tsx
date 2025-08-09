import React from 'react';
import { motion } from 'framer-motion';
import { Coins } from 'lucide-react';
import { useCurrencyStore } from '../../store/currencyStore';

interface CoinBalanceProps {
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  className?: string;
}

export const CoinBalance: React.FC<CoinBalanceProps> = ({ 
  size = 'medium', 
  showLabel = true,
  className = '' 
}) => {
  const balance = useCurrencyStore(state => state.balance);
  
  const sizeClasses = {
    small: 'text-sm',
    medium: 'text-lg',
    large: 'text-2xl'
  };
  
  const iconSizes = {
    small: 16,
    medium: 20,
    large: 24
  };
  
  return (
    <motion.div 
      className={`flex items-center gap-2 ${sizeClasses[size]} ${className}`}
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <motion.div
        animate={{ 
          scale: [1, 1.1, 1],
          rotate: [0, 5, -5, 0]
        }}
        transition={{ 
          duration: 2,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut"
        }}
      >
        <Coins 
          size={iconSizes[size]} 
          className="text-yellow-500"
        />
      </motion.div>
      
      <motion.span 
        key={balance} // Re-animate when balance changes
        initial={{ scale: 1.2, color: '#10b981' }}
        animate={{ scale: 1, color: '#374151' }}
        transition={{ duration: 0.3 }}
        className="font-semibold"
      >
        {balance.toLocaleString()}
      </motion.span>
      
      {showLabel && (
        <span className="text-muted-foreground text-sm">
          coins
        </span>
      )}
    </motion.div>
  );
};