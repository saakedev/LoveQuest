/**
 * Comprehensive Navigation System Test
 * Tests the bulletproof navigation system under various conditions
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NavigationManager, navigateToQuest, safeNavigate } from '../utils/navigationHelper';

// Mock React Router
const mockNavigate = vi.fn();
const mockLocation = { pathname: '/home' };

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    pathname: '/home',
    href: 'http://localhost:3000/home'
  },
  writable: true
});

// Mock sessionStorage
const mockSessionStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn()
};
Object.defineProperty(window, 'sessionStorage', {
  value: mockSessionStorage
});

describe('Bulletproof Navigation System', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    NavigationManager.getInstance().clearLog();
  });

  describe('NavigationManager', () => {
    it('should be a singleton', () => {
      const instance1 = NavigationManager.getInstance();
      const instance2 = NavigationManager.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should log navigation events', async () => {
      const navManager = NavigationManager.getInstance();
      
      // Mock successful navigation
      window.location.pathname = '/quests';
      
      await navManager.navigate(mockNavigate, '/quests');
      
      const log = navManager.getNavigationLog();
      expect(log).toHaveLength(1);
      expect(log[0]).toMatchObject({
        from: '/home',
        to: '/quests',
        success: true,
        method: 'react-router'
      });
    });

    it('should handle navigation failures with fallback', async () => {
      const navManager = NavigationManager.getInstance();
      
      // Mock React Router failure
      mockNavigate.mockImplementation(() => {
        throw new Error('React Router failed');
      });
      
      const success = await navManager.navigate(mockNavigate, '/quests');
      
      // Should still succeed via fallback
      expect(success).toBe(true);
      
      const log = navManager.getNavigationLog();
      expect(log).toHaveLength(2); // One failed, one successful fallback
      expect(log[0].success).toBe(false);
      expect(log[0].method).toBe('react-router');
      expect(log[1].success).toBe(true);
      expect(log[1].method).toBe('window-location');
    });

    it('should store navigation intent in sessionStorage', async () => {
      const navManager = NavigationManager.getInstance();
      
      await navManager.navigate(mockNavigate, '/quest/test-123', {
        questId: 'test-123'
      });
      
      expect(mockSessionStorage.setItem).toHaveBeenCalledWith(
        'navigation_intent',
        expect.stringContaining('test-123')
      );
    });

    it('should clear navigation intent on successful navigation', async () => {
      const navManager = NavigationManager.getInstance();
      
      // Mock successful navigation
      window.location.pathname = '/quest/test-123';
      
      await navManager.navigate(mockNavigate, '/quest/test-123');
      
      expect(mockSessionStorage.removeItem).toHaveBeenCalledWith('navigation_intent');
    });
  });

  describe('navigateToQuest', () => {
    it('should navigate to quest page with correct path', async () => {
      window.location.pathname = '/quest/birthday-quest-456';
      
      const success = await navigateToQuest(mockNavigate, 'birthday-quest-456');
      
      expect(success).toBe(true);
      expect(mockNavigate).toHaveBeenCalledWith('/quest/birthday-quest-456', {
        replace: false
      });
    });

    it('should call closeModal callback after navigation', async () => {
      const closeModal = vi.fn();
      window.location.pathname = '/quest/test-789';
      
      await navigateToQuest(mockNavigate, 'test-789', closeModal);
      
      // closeModal should be called via requestAnimationFrame
      await new Promise(resolve => requestAnimationFrame(resolve));
      expect(closeModal).toHaveBeenCalled();
    });

    it('should handle quest navigation failures gracefully', async () => {
      mockNavigate.mockImplementation(() => {
        throw new Error('Navigation failed');
      });
      
      const success = await navigateToQuest(mockNavigate, 'failing-quest');
      
      // Should still succeed via fallback
      expect(success).toBe(true);
    });
  });

  describe('safeNavigate', () => {
    it('should navigate to any path safely', async () => {
      window.location.pathname = '/store';
      
      const success = await safeNavigate(mockNavigate, '/store');
      
      expect(success).toBe(true);
      expect(mockNavigate).toHaveBeenCalledWith('/store', { replace: false });
    });

    it('should execute onComplete callback', async () => {
      const onComplete = vi.fn();
      window.location.pathname = '/timeline';
      
      await safeNavigate(mockNavigate, '/timeline', onComplete);
      
      // onComplete should be called via requestAnimationFrame
      await new Promise(resolve => requestAnimationFrame(resolve));
      expect(onComplete).toHaveBeenCalled();
    });
  });

  describe('Modal Race Condition Prevention', () => {
    it('should handle rapid modal close + navigation', async () => {
      let modalClosed = false;
      const closeModal = () => { modalClosed = true; };
      
      window.location.pathname = '/quest/race-test';
      
      // Simulate rapid navigation + modal close
      const navigationPromise = navigateToQuest(mockNavigate, 'race-test', closeModal);
      
      // Navigation should complete successfully
      const success = await navigationPromise;
      expect(success).toBe(true);
      
      // Modal should be closed after navigation
      await new Promise(resolve => requestAnimationFrame(resolve));
      expect(modalClosed).toBe(true);
    });

    it('should prevent navigation state corruption', async () => {
      const navManager = NavigationManager.getInstance();
      
      // Simulate multiple rapid navigation attempts
      const promises = [
        navManager.navigate(mockNavigate, '/quest/1'),
        navManager.navigate(mockNavigate, '/quest/2'),
        navManager.navigate(mockNavigate, '/quest/3')
      ];
      
      const results = await Promise.all(promises);
      
      // All should complete (though only the last one will be the actual location)
      results.forEach(result => expect(result).toBe(true));
      
      // Should have logged all attempts
      const log = navManager.getNavigationLog();
      expect(log.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Error Recovery', () => {
    it('should recover from complete navigation system failure', async () => {
      // Mock both React Router and window.location failures
      mockNavigate.mockImplementation(() => {
        throw new Error('React Router failed');
      });
      
      const originalHref = window.location.href;
      Object.defineProperty(window.location, 'href', {
        set: () => {
          throw new Error('Window location failed');
        }
      });
      
      const success = await safeNavigate(mockNavigate, '/emergency-test');
      
      // Should fail gracefully
      expect(success).toBe(false);
      
      // Restore original href
      Object.defineProperty(window.location, 'href', {
        value: originalHref,
        writable: true
      });
    });
  });
});

describe('Navigation Flow Integration Tests', () => {
  it('should handle complete quest start flow', async () => {
    // Simulate the complete flow: Quests page -> Modal -> Quest completion
    const questId = 'integration-test-quest';
    let modalOpen = true;
    const closeModal = () => { modalOpen = false; };
    
    // Start from quests page
    window.location.pathname = '/quests';
    
    // User clicks "Start Quest" button
    window.location.pathname = `/quest/${questId}`;
    const success = await navigateToQuest(mockNavigate, questId, closeModal);
    
    expect(success).toBe(true);
    expect(mockNavigate).toHaveBeenCalledWith(`/quest/${questId}`, { replace: false });
    
    // Modal should be closed
    await new Promise(resolve => requestAnimationFrame(resolve));
    expect(modalOpen).toBe(false);
  });

  it('should handle navigation from different starting points', async () => {
    const testCases = [
      { from: '/home', to: '/quests' },
      { from: '/store', to: '/quest/store-quest' },
      { from: '/timeline', to: '/memories' },
      { from: '/quest/old-quest', to: '/quest/new-quest' }
    ];
    
    for (const testCase of testCases) {
      window.location.pathname = testCase.from;
      
      const success = await safeNavigate(mockNavigate, testCase.to);
      expect(success).toBe(true);
      
      // Simulate successful navigation
      window.location.pathname = testCase.to;
    }
  });
});