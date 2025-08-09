import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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