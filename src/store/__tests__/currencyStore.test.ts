import { useCurrencyStore } from '../currencyStore';

// Mock localStorage for testing
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock as any;

describe('CurrencyStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useCurrencyStore.getState().resetCurrency();
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
  });

  describe('earnCoins', () => {
    it('should increase balance when earning coins', () => {
      const { earnCoins, getBalance } = useCurrencyStore.getState();
      
      earnCoins(50, 'Test Quest');
      
      expect(getBalance()).toBe(50);
    });

    it('should create transaction record when earning coins', () => {
      const { earnCoins, getTransactionHistory } = useCurrencyStore.getState();
      
      earnCoins(25, 'Daily Quest', 'Completed morning check-in');
      
      const transactions = getTransactionHistory();
      expect(transactions).toHaveLength(1);
      expect(transactions[0]).toMatchObject({
        type: 'earn',
        amount: 25,
        source: 'Daily Quest',
        description: 'Completed morning check-in'
      });
    });

    it('should update totalEarned when earning coins', () => {
      const { earnCoins } = useCurrencyStore.getState();
      
      earnCoins(30, 'Quest 1');
      earnCoins(20, 'Quest 2');
      
      expect(useCurrencyStore.getState().totalEarned).toBe(50);
    });
  });

  describe('spendCoins', () => {
    beforeEach(() => {
      // Add some coins to spend
      useCurrencyStore.getState().earnCoins(100, 'Setup');
    });

    it('should decrease balance when spending coins', () => {
      const { spendCoins, getBalance } = useCurrencyStore.getState();
      
      const success = spendCoins(30, 'Test Coupon');
      
      expect(success).toBe(true);
      expect(getBalance()).toBe(70);
    });

    it('should fail when insufficient funds', () => {
      const { spendCoins, getBalance } = useCurrencyStore.getState();
      
      const success = spendCoins(150, 'Expensive Coupon');
      
      expect(success).toBe(false);
      expect(getBalance()).toBe(100); // Balance unchanged
    });

    it('should create transaction record when spending coins', () => {
      const { spendCoins, getTransactionHistory } = useCurrencyStore.getState();
      
      spendCoins(40, 'Love Letter', 'Purchased romantic coupon');
      
      const transactions = getTransactionHistory();
      const spendTransaction = transactions.find(t => t.type === 'spend');
      expect(spendTransaction).toMatchObject({
        type: 'spend',
        amount: 40,
        source: 'Love Letter',
        description: 'Purchased romantic coupon'
      });
    });

    it('should update totalSpent when spending coins', () => {
      const { spendCoins } = useCurrencyStore.getState();
      
      spendCoins(25, 'Coupon 1');
      spendCoins(15, 'Coupon 2');
      
      expect(useCurrencyStore.getState().totalSpent).toBe(40);
    });
  });

  describe('canAfford', () => {
    beforeEach(() => {
      useCurrencyStore.getState().earnCoins(75, 'Setup');
    });

    it('should return true when user can afford amount', () => {
      const { canAfford } = useCurrencyStore.getState();
      
      expect(canAfford(50)).toBe(true);
      expect(canAfford(75)).toBe(true);
    });

    it('should return false when user cannot afford amount', () => {
      const { canAfford } = useCurrencyStore.getState();
      
      expect(canAfford(100)).toBe(false);
    });
  });

  describe('transaction history', () => {
    it('should limit transaction history to 100 entries', () => {
      const { earnCoins, getTransactionHistory } = useCurrencyStore.getState();
      
      // Add 105 transactions
      for (let i = 0; i < 105; i++) {
        earnCoins(1, `Quest ${i}`);
      }
      
      const transactions = getTransactionHistory();
      expect(transactions).toHaveLength(100);
    });

    it('should keep most recent transactions', () => {
      const { earnCoins, getTransactionHistory } = useCurrencyStore.getState();
      
      earnCoins(10, 'Old Quest');
      // Add delay to ensure different timestamps
      setTimeout(() => {
        earnCoins(20, 'New Quest');
        
        const transactions = getTransactionHistory();
        expect(transactions[0].source).toBe('New Quest'); // Most recent first
        expect(transactions[1].source).toBe('Old Quest');
      }, 10);
    });
  });

  describe('resetCurrency', () => {
    it('should reset all currency data', () => {
      const { earnCoins, spendCoins, resetCurrency } = useCurrencyStore.getState();
      
      // Add some data
      earnCoins(100, 'Test');
      spendCoins(30, 'Test');
      
      // Reset
      resetCurrency();
      
      const state = useCurrencyStore.getState();
      expect(state.balance).toBe(0);
      expect(state.totalEarned).toBe(0);
      expect(state.totalSpent).toBe(0);
      expect(state.transactions).toHaveLength(0);
    });
  });
});