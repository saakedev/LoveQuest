import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { logger } from '../utils/logger';
import { bulletproofStorage } from '../utils/bulletproofStorage';
import { errorMaster } from '../utils/errorMaster';
import { securityLayer, ValidationSchemas } from '../utils/securityLayer';

export interface Transaction {
  id: string;
  type: 'earn' | 'spend';
  amount: number;
  source: string; // Quest name or coupon name
  timestamp: number;
  description: string;
}

export interface CurrencyState {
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
        const operationId = logger.performanceStart('earnCoins', { amount, source });
        
        const currentState = get();
        const newBalance = currentState.balance + amount;
        
        const transaction: Transaction = {
          id: `earn_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
          type: 'earn',
          amount,
          source,
          timestamp: Date.now(),
          description: description || `Earned ${amount} coins from ${source}`
        };
        
        logger.coinsEarned(amount, source, newBalance, transaction.id, {
          previousBalance: currentState.balance,
          totalEarned: currentState.totalEarned + amount,
          transactionCount: currentState.transactions.length + 1,
          description
        });
        
        set(state => ({
          balance: state.balance + amount,
          totalEarned: state.totalEarned + amount,
          transactions: [transaction, ...state.transactions].slice(0, 100) // Keep last 100 transactions
        }));

        logger.performanceEnd(operationId, 'earnCoins', {
          success: true,
          newBalance,
          transactionId: transaction.id
        });
      },
      
      spendCoins: (amount, source, description = '') => {
        const operationId = logger.performanceStart('spendCoins', { amount, source });
        
        const currentState = get();
        
        if (currentState.balance < amount) {
          logger.insufficientFunds(amount, currentState.balance, source);
          
          logger.performanceEnd(operationId, 'spendCoins', {
            success: false,
            reason: 'insufficient_funds',
            deficit: amount - currentState.balance
          });
          
          return false; // Insufficient funds
        }
        
        const newBalance = currentState.balance - amount;
        
        const transaction: Transaction = {
          id: `spend_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
          type: 'spend',
          amount,
          source,
          timestamp: Date.now(),
          description: description || `Spent ${amount} coins on ${source}`
        };
        
        logger.coinsSpent(amount, source, newBalance, transaction.id, {
          previousBalance: currentState.balance,
          totalSpent: currentState.totalSpent + amount,
          transactionCount: currentState.transactions.length + 1,
          description
        });
        
        set(state => ({
          balance: state.balance - amount,
          totalSpent: state.totalSpent + amount,
          transactions: [transaction, ...state.transactions].slice(0, 100)
        }));
        
        logger.performanceEnd(operationId, 'spendCoins', {
          success: true,
          newBalance,
          transactionId: transaction.id
        });
        
        return true; // Purchase successful
      },
      
      getBalance: () => get().balance,
      
      getTransactionHistory: () => get().transactions,
      
      canAfford: (amount) => get().balance >= amount,
      
      resetCurrency: () => {
        const currentState = get();
        
        logger.warn('CURRENCY_SYSTEM', '🔄 Resetting all currency data', {
          previousBalance: currentState.balance,
          previousTotalEarned: currentState.totalEarned,
          previousTotalSpent: currentState.totalSpent,
          previousTransactionCount: currentState.transactions.length
        });

        set({
          balance: 0,
          transactions: [],
          totalEarned: 0,
          totalSpent: 0
        });
      },

      // Profile-based currency initialization
      initializeForProfile: (profileCode: string) => {
        const currentState = get();
        
        if (profileCode === '1208') {
          // Kat gets fresh start with small welcome gift
          logger.info('CURRENCY_SYSTEM', '💕 Initializing fresh balance for Kat', {
            newBalance: 20,
            reason: 'birthday_gift'
          });

          const welcomeTransaction: Transaction = {
            id: `welcome_kat_${Date.now()}`,
            type: 'earn',
            amount: 20,
            source: 'Birthday Welcome Gift',
            timestamp: Date.now(),
            description: 'Happy Birthday, Princess! Here\'s 20 Love Coins to start your adventure 🎂💕'
          };

          set({
            balance: 20,
            transactions: [welcomeTransaction],
            totalEarned: 20,
            totalSpent: 0
          });
        } else if (profileCode === '1610') {
          // Family mode - persistent coins, starts at 0
          if (currentState.balance === 0 && currentState.transactions.length === 0) {
            logger.info('CURRENCY_SYSTEM', '👨‍👩‍👧‍👦 Initializing family mode currency', {
              newBalance: 0,
              reason: 'family_mode_start'
            });
            
            set({
              balance: 0,
              transactions: [],
              totalEarned: 0,
              totalSpent: 0
            });
          }
          // Otherwise keep existing balance for family mode
        } else {
          // Demo mode - reset every time
          logger.info('CURRENCY_SYSTEM', '🔄 Demo mode - resetting currency', {
            previousBalance: currentState.balance,
            reason: 'demo_mode'
          });
          
          set({
            balance: 0,
            transactions: [],
            totalEarned: 0,
            totalSpent: 0
          });
        }
      },

      // Enhanced earn coins with daily limits
      earnCoinsWithLimits: (amount: number, source: string, description?: string) => {
        const today = new Date().toDateString();
        const dailyKey = `daily_coins_${today}`;
        const dailyEarned = parseInt(localStorage.getItem(dailyKey) || '0');
        
        // Daily limits based on source
        const dailyLimits = {
          'Daily Quest': 10,
          'Weekly Quest': 20,
          'Pet Interaction': 5,
          'Bed Rest': 3,
          'Level Up': 50
        };
        
        const limit = dailyLimits[source as keyof typeof dailyLimits] || 10;
        
        if (dailyEarned >= limit) {
          logger.warn('CURRENCY_SYSTEM', `Daily limit reached for ${source}`, {
            dailyEarned,
            limit,
            source
          });
          return false;
        }
        
        // Cap the amount to not exceed daily limit
        const cappedAmount = Math.min(amount, limit - dailyEarned);
        
        if (cappedAmount > 0) {
          get().earnCoins(cappedAmount, source, description);
          localStorage.setItem(dailyKey, (dailyEarned + cappedAmount).toString());
          return true;
        }
        
        return false;
      }
    }),
    {
      name: 'lovequest-currency',
      version: 1,
      onRehydrateStorage: () => (state) => {
        if (state) {
          logger.dataLoaded('CurrencyStore', 'localStorage', state.transactions.length);
          
          logger.currencyInitialized(state.balance, 'localStorage');
          
          logger.info('CURRENCY_SYSTEM', '🔄 Currency store rehydrated from localStorage', {
            balance: state.balance,
            totalEarned: state.totalEarned,
            totalSpent: state.totalSpent,
            transactionCount: state.transactions.length
          });
        }
      }
    }
  )
);