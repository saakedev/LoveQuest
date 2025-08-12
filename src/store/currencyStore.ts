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

      // Special function for Kat's fresh start
      initializeKatBalance: () => {
        logger.info('CURRENCY_SYSTEM', '💕 Initializing fresh balance for Kat', {
          newBalance: 100,
          reason: 'birthday_gift'
        });

        const welcomeTransaction: Transaction = {
          id: `welcome_kat_${Date.now()}`,
          type: 'earn',
          amount: 100,
          source: 'Birthday Welcome Gift',
          timestamp: Date.now(),
          description: 'Happy Birthday, Princess! Here\'s 100 Love Coins to start your adventure 🎂💕'
        };

        set({
          balance: 100,
          transactions: [welcomeTransaction],
          totalEarned: 100,
          totalSpent: 0
        });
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