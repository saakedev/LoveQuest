# Currency System Specification

## Executive Summary

The Currency System is the core gamification mechanic that rewards Kat for engaging with quests and enables her to purchase meaningful coupons from the store. This system creates a satisfying feedback loop: complete quests → earn coins → buy rewards → feel loved and appreciated. The implementation uses client-side localStorage for the MVP, ensuring fast performance and simple deployment by the August 11 deadline.

## Technical Requirements

### Core Functionality
- **Coin Earning**: Award coins when quests are completed
- **Coin Spending**: Deduct coins when coupons are purchased  
- **Balance Tracking**: Maintain accurate coin balance across sessions
- **Transaction History**: Log all earning and spending activities
- **Persistence**: Store data in localStorage for browser session survival
- **Real-time Updates**: Update UI immediately when balance changes

### Performance Requirements
- **Response Time**: Coin transactions must complete in <100ms
- **Memory Usage**: Currency system must use <5MB of total memory budget
- **Storage Size**: localStorage data must stay under 1MB
- **Animation Performance**: Coin earning animations must maintain 60fps

## Component Specifications

### CurrencyStore (Zustand Store)

```typescript
// src/store/currencyStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Transaction {
  id: string;
  type: 'earn' | 'spend';
  amount: number;
  source: string; // Quest name or coupon name
  timestamp: number;
  description: string;
}

interface CurrencyState {
  balance: number;
  transactions: Transaction[];
  totalEarned: number;
  totalSpent: number;
  
  // Actions
  earnCoins: (amount: number, source: string, description?: string) => void;
  spendCoins: (amount: number, source: string, description?: string) => boolean;
  getBalance: () => number;
  getTransactionHistory: () => Transaction[];
  canAfford: (amount: number) => boolean;
  resetCurrency: () => void; // For testing/debugging
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      balance: 0,
      transactions: [],
      totalEarned: 0,
      totalSpent: 0,
      
      earnCoins: (amount, source, description = '') => {
        const transaction: Transaction = {
          id: `earn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'earn',
          amount,
          source,
          timestamp: Date.now(),
          description: description || `Earned ${amount} coins from ${source}`
        };
        
        set(state => ({
          balance: state.balance + amount,
          totalEarned: state.totalEarned + amount,
          transactions: [transaction, ...state.transactions].slice(0, 100) // Keep last 100 transactions
        }));
      },
      
      spendCoins: (amount, source, description = '') => {
        const { balance } = get();
        
        if (balance < amount) {
          return false; // Insufficient funds
        }
        
        const transaction: Transaction = {
          id: `spend_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'spend',
          amount,
          source,
          timestamp: Date.now(),
          description: description || `Spent ${amount} coins on ${source}`
        };
        
        set(state => ({
          balance: state.balance - amount,
          totalSpent: state.totalSpent + amount,
          transactions: [transaction, ...state.transactions].slice(0, 100)
        }));
        
        return true; // Purchase successful
      },
      
      getBalance: () => get().balance,
      
      getTransactionHistory: () => get().transactions,
      
      canAfford: (amount) => get().balance >= amount,
      
      resetCurrency: () => set({
        balance: 0,
        transactions: [],
        totalEarned: 0,
        totalSpent: 0
      })
    }),
    {
      name: 'lovequest-currency',
      version: 1
    }
  )
);
```

### CoinBalance Component

```typescript
// src/components/currency/CoinBalance.tsx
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
```

### CoinEarned Component

```typescript
// src/components/currency/CoinEarned.tsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, Sparkles } from 'lucide-react';
import { useCurrencyStore } from '../../store/currencyStore';

interface CoinEarnedProps {
  amount: number;
  message?: string;
  onComplete?: () => void;
}

export const CoinEarned: React.FC<CoinEarnedProps> = ({ 
  amount, 
  message,
  onComplete 
}) => {
  const [isVisible, setIsVisible] = useState(true);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [onComplete]);
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: -50 }}
          transition={{ 
            type: "spring", 
            stiffness: 300, 
            damping: 20 
          }}
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50"
        >
          <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-center gap-3 mb-3">
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  duration: 1,
                  repeat: 2,
                  ease: "easeInOut"
                }}
              >
                <Coins size={32} />
              </motion.div>
              
              <motion.span 
                className="text-3xl font-bold"
                animate={{ 
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 0.5,
                  repeat: 3,
                  ease: "easeInOut"
                }}
              >
                +{amount}
              </motion.span>
              
              <motion.div
                animate={{ 
                  opacity: [0, 1, 0],
                  scale: [0.5, 1, 0.5]
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Sparkles size={24} />
              </motion.div>
            </div>
            
            {message && (
              <motion.p 
                className="text-center text-sm opacity-90"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {message}
              </motion.p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
```

### TransactionHistory Component

```typescript
// src/components/currency/TransactionHistory.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { useCurrencyStore } from '../../store/currencyStore';

export const TransactionHistory: React.FC = () => {
  const transactions = useCurrencyStore(state => state.getTransactionHistory());
  
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
      <div className="flex items-center gap-2 mb-4">
        <Clock size={20} className="text-muted-foreground" />
        <h3 className="text-lg font-semibold">Transaction History</h3>
      </div>
      
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {transactions.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            No transactions yet. Complete a quest to earn your first coins! 💕
          </p>
        ) : (
          transactions.map((transaction, index) => (
            <motion.div
              key={transaction.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-3 bg-white/50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                {transaction.type === 'earn' ? (
                  <TrendingUp size={16} className="text-green-500" />
                ) : (
                  <TrendingDown size={16} className="text-red-500" />
                )}
                
                <div>
                  <p className="font-medium text-sm">{transaction.source}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(transaction.timestamp)}
                  </p>
                </div>
              </div>
              
              <span className={`font-semibold ${
                transaction.type === 'earn' ? 'text-green-600' : 'text-red-600'
              }`}>
                {transaction.type === 'earn' ? '+' : '-'}{transaction.amount}
              </span>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
```

## Data Models

### Coin Reward Structure

```typescript
// src/data/coinRewards.ts
export const COIN_REWARDS = {
  // Daily Quests
  DAILY_CHECKIN: 10,
  DAILY_PHOTO: 15,
  DAILY_MESSAGE: 12,
  
  // Weekly Quests  
  WEEKLY_MEMORY: 25,
  WEEKLY_VOICE: 30,
  WEEKLY_PLAN: 35,
  
  // Special Quests
  SPECIAL_SURPRISE: 50,
  SPECIAL_MILESTONE: 75,
  SPECIAL_ANNIVERSARY: 100,
  
  // Bonus Multipliers
  STREAK_BONUS: 1.2, // 20% bonus for consecutive days
  PERFECT_WEEK: 1.5, // 50% bonus for completing all weekly quests
  BIRTHDAY_BONUS: 2.0 // Double coins during birthday week
} as const;

export const calculateQuestReward = (
  baseReward: number,
  streakDays: number = 0,
  isBirthdayWeek: boolean = false
): number => {
  let reward = baseReward;
  
  // Apply streak bonus
  if (streakDays >= 3) {
    reward *= COIN_REWARDS.STREAK_BONUS;
  }
  
  // Apply birthday bonus
  if (isBirthdayWeek) {
    reward *= COIN_REWARDS.BIRTHDAY_BONUS;
  }
  
  return Math.floor(reward);
};
```

### Currency Configuration

```typescript
// src/config/currency.ts
export const CURRENCY_CONFIG = {
  // Starting balance for new users
  INITIAL_BALANCE: 0,
  
  // Maximum coins that can be earned per day
  DAILY_EARNING_LIMIT: 200,
  
  // Maximum coins that can be stored
  MAX_BALANCE: 10000,
  
  // Transaction history limits
  MAX_TRANSACTIONS: 100,
  
  // Animation durations (ms)
  EARN_ANIMATION_DURATION: 3000,
  BALANCE_UPDATE_DURATION: 300,
  
  // localStorage keys
  STORAGE_KEY: 'lovequest-currency',
  BACKUP_KEY: 'lovequest-currency-backup'
} as const;
```

## Integration Points

### Quest System Integration

```typescript
// src/hooks/useQuestCompletion.ts
import { useCurrencyStore } from '../store/currencyStore';
import { COIN_REWARDS, calculateQuestReward } from '../data/coinRewards';

export const useQuestCompletion = () => {
  const earnCoins = useCurrencyStore(state => state.earnCoins);
  
  const completeQuest = (questId: string, questType: string) => {
    // Calculate reward based on quest type
    const baseReward = COIN_REWARDS[questType as keyof typeof COIN_REWARDS] || 10;
    const finalReward = calculateQuestReward(baseReward);
    
    // Award coins
    earnCoins(finalReward, `Quest: ${questId}`, `Completed quest and earned ${finalReward} coins`);
    
    // Return reward amount for UI feedback
    return finalReward;
  };
  
  return { completeQuest };
};
```

### Store System Integration

```typescript
// src/hooks/useCouponPurchase.ts
import { useCurrencyStore } from '../store/currencyStore';

export const useCouponPurchase = () => {
  const { spendCoins, canAfford } = useCurrencyStore();
  
  const purchaseCoupon = (couponId: string, cost: number, title: string) => {
    if (!canAfford(cost)) {
      return {
        success: false,
        error: 'Insufficient coins. Complete more quests to earn coins!'
      };
    }
    
    const success = spendCoins(cost, title, `Purchased coupon: ${title}`);
    
    return {
      success,
      error: success ? null : 'Purchase failed. Please try again.'
    };
  };
  
  return { purchaseCoupon, canAfford };
};
```

## Testing Strategy

### Unit Tests

```typescript
// src/store/__tests__/currencyStore.test.ts
import { useCurrencyStore } from '../currencyStore';

describe('CurrencyStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useCurrencyStore.getState().resetCurrency();
  });
  
  test('should earn coins correctly', () => {
    const { earnCoins, getBalance } = useCurrencyStore.getState();
    
    earnCoins(25, 'Test Quest');
    
    expect(getBalance()).toBe(25);
  });
  
  test('should spend coins when sufficient balance', () => {
    const { earnCoins, spendCoins, getBalance } = useCurrencyStore.getState();
    
    earnCoins(100, 'Test Quest');
    const success = spendCoins(50, 'Test Coupon');
    
    expect(success).toBe(true);
    expect(getBalance()).toBe(50);
  });
  
  test('should reject spending when insufficient balance', () => {
    const { spendCoins, getBalance } = useCurrencyStore.getState();
    
    const success = spendCoins(50, 'Test Coupon');
    
    expect(success).toBe(false);
    expect(getBalance()).toBe(0);
  });
  
  test('should track transaction history', () => {
    const { earnCoins, spendCoins, getTransactionHistory } = useCurrencyStore.getState();
    
    earnCoins(100, 'Test Quest');
    spendCoins(25, 'Test Coupon');
    
    const history = getTransactionHistory();
    expect(history).toHaveLength(2);
    expect(history[0].type).toBe('spend'); // Most recent first
    expect(history[1].type).toBe('earn');
  });
});
```

### Integration Tests

```typescript
// src/components/__tests__/currency-integration.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { CoinBalance } from '../currency/CoinBalance';
import { useCurrencyStore } from '../../store/currencyStore';

describe('Currency Integration', () => {
  test('should update balance display when coins are earned', () => {
    render(<CoinBalance />);
    
    // Initial balance should be 0
    expect(screen.getByText('0')).toBeInTheDocument();
    
    // Earn some coins
    useCurrencyStore.getState().earnCoins(25, 'Test');
    
    // Balance should update
    expect(screen.getByText('25')).toBeInTheDocument();
  });
});
```

## Implementation Timeline

### Day 1 (August 9) - 4 hours
- **Hour 1-2**: Implement CurrencyStore with localStorage persistence
- **Hour 3**: Create CoinBalance component with animations
- **Hour 4**: Build CoinEarned celebration component

### Day 2 (August 10) - 2 hours  
- **Hour 1**: Integrate currency system with quest completion
- **Hour 2**: Add transaction history and error handling

### Day 3 (August 11) - 1 hour
- **Hour 1**: Final testing, mobile optimization, and bug fixes

## Error Handling

### Insufficient Funds
```typescript
const handleInsufficientFunds = (requiredAmount: number, currentBalance: number) => {
  const shortfall = requiredAmount - currentBalance;
  
  return {
    title: "Not enough coins, sweetheart! 💕",
    message: `You need ${shortfall} more coins. Complete some quests to earn them!`,
    suggestions: [
      "Try the daily check-in quest (15 coins)",
      "Share a memory for 25 coins", 
      "Send a voice message for 35 coins"
    ]
  };
};
```

### Data Corruption Recovery
```typescript
const recoverCurrencyData = () => {
  try {
    // Try to load from backup
    const backup = localStorage.getItem(CURRENCY_CONFIG.BACKUP_KEY);
    if (backup) {
      const data = JSON.parse(backup);
      useCurrencyStore.setState(data);
      return true;
    }
  } catch (error) {
    console.error('Currency data recovery failed:', error);
  }
  
  // Reset to initial state if recovery fails
  useCurrencyStore.getState().resetCurrency();
  return false;
};
```

## Success Criteria

### Technical Success
- [ ] Coins are earned correctly when quests are completed
- [ ] Coins are spent correctly when coupons are purchased
- [ ] Balance persists across browser sessions
- [ ] Animations maintain 60fps performance
- [ ] Error handling provides helpful feedback

### User Experience Success
- [ ] Earning coins feels rewarding and celebratory
- [ ] Balance is always visible and up-to-date
- [ ] Insufficient funds messages are gentle and encouraging
- [ ] Transaction history provides clear activity overview
- [ ] System works smoothly on mobile devices

### Emotional Success
- [ ] Coin earning creates excitement and motivation
- [ ] Balance display creates sense of progress and achievement
- [ ] Error messages maintain loving, supportive tone
- [ ] Overall system enhances rather than complicates the romantic experience

This currency system creates the foundation for the entire LoveQuest gamification experience, turning simple interactions into meaningful progress toward romantic rewards.