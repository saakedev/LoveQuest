import { NavigateFunction } from 'react-router-dom';

interface NavigationEvent {
  timestamp: number;
  from: string;
  to: string;
  questId?: string;
  success: boolean;
  method: 'react-router' | 'window-location';
  error?: string;
}

// Navigation event log for debugging
const navigationLog: NavigationEvent[] = [];

/**
 * BULLETPROOF NAVIGATION SYSTEM
 * Handles all navigation with comprehensive logging and fallback mechanisms
 */
export class NavigationManager {
  private static instance: NavigationManager;
  
  static getInstance(): NavigationManager {
    if (!NavigationManager.instance) {
      NavigationManager.instance = new NavigationManager();
    }
    return NavigationManager.instance;
  }

  private logNavigation(event: NavigationEvent) {
    navigationLog.push(event);
    // Keep only last 50 events
    if (navigationLog.length > 50) {
      navigationLog.shift();
    }
    
    console.group('🚀 NAVIGATION EVENT');
    console.log('📍 From:', event.from);
    console.log('🎯 To:', event.to);
    console.log('⏰ Timestamp:', new Date(event.timestamp).toLocaleTimeString());
    console.log('✅ Success:', event.success);
    console.log('🔧 Method:', event.method);
    if (event.questId) console.log('📋 Quest ID:', event.questId);
    if (event.error) console.log('❌ Error:', event.error);
    console.groupEnd();
  }

  /**
   * Navigate with comprehensive error handling and logging
   */
  navigate(navigate: NavigateFunction, path: string, options?: {
    questId?: string;
    closeModal?: () => void;
    replace?: boolean;
  }): Promise<boolean> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const fromPath = window.location.pathname;
      
      console.log('🚀 BULLETPROOF NAVIGATION INITIATED:', fromPath, '->', path);
      
      try {
        // Store navigation intent immediately
        const navigationIntent = {
          targetPath: path,
          questId: options?.questId,
          timestamp: startTime
        };
        sessionStorage.setItem('navigation_intent', JSON.stringify(navigationIntent));
        
        // FIXED: Close modal FIRST, then navigate with delay
        if (options?.closeModal) {
          console.log('🚪 Closing modal before navigation');
          options.closeModal();
        }
        
        // Navigate with proper delay to ensure modal closes
        const performNavigation = () => {
          try {
            console.log('🎯 Executing React Router navigation to:', path);
            navigate(path, { replace: options?.replace || false });
            
            // Verify navigation success with multiple checks
            let checkCount = 0;
            const maxChecks = 10;
            
            const checkNavigation = () => {
              checkCount++;
              const currentPath = window.location.pathname;
              const success = currentPath === path;
              
              console.log(`🔍 Navigation check ${checkCount}/${maxChecks}:`, currentPath, success ? '✅' : '❌');
              
              if (success) {
                this.logNavigation({
                  timestamp: startTime,
                  from: fromPath,
                  to: path,
                  questId: options?.questId,
                  success: true,
                  method: 'react-router'
                });
                sessionStorage.removeItem('navigation_intent');
                resolve(true);
              } else if (checkCount < maxChecks) {
                // Continue checking
                setTimeout(checkNavigation, 50);
              } else {
                console.warn('⚠️ React Router navigation failed after max checks, trying fallback');
                this.fallbackNavigation(path, fromPath, startTime, options?.questId).then(resolve);
              }
            };
            
            // Start checking after brief delay
            setTimeout(checkNavigation, 100);
            
          } catch (navError) {
            console.error('❌ React Router navigation error:', navError);
            this.fallbackNavigation(path, fromPath, startTime, options?.questId).then(resolve);
          }
        };
        
        // Delay navigation to ensure modal is fully closed
        setTimeout(performNavigation, options?.closeModal ? 150 : 50);
        
      } catch (error) {
        console.error('❌ React Router navigation failed:', error);
        this.logNavigation({
          timestamp: startTime,
          from: fromPath,
          to: path,
          questId: options?.questId,
          success: false,
          method: 'react-router',
          error: error instanceof Error ? error.message : String(error)
        });
        
        this.fallbackNavigation(path, fromPath, startTime, options?.questId).then(resolve);
      }
    });
  }

  /**
   * Fallback navigation using window.location
   */
  private fallbackNavigation(path: string, fromPath: string, timestamp: number, questId?: string): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        console.log('🔄 Using fallback navigation to:', path);
        window.location.href = path;
        
        this.logNavigation({
          timestamp,
          from: fromPath,
          to: path,
          questId,
          success: true,
          method: 'window-location'
        });
        
        resolve(true);
      } catch (error) {
        console.error('❌ Fallback navigation also failed:', error);
        this.logNavigation({
          timestamp,
          from: fromPath,
          to: path,
          questId,
          success: false,
          method: 'window-location',
          error: error instanceof Error ? error.message : String(error)
        });
        
        resolve(false);
      }
    });
  }

  /**
   * Get navigation history for debugging
   */
  getNavigationLog(): NavigationEvent[] {
    return [...navigationLog];
  }

  /**
   * Clear navigation log
   */
  clearLog(): void {
    navigationLog.length = 0;
  }
}

// Singleton instance
const navManager = NavigationManager.getInstance();

/**
 * Bulletproof navigation helper that ensures navigation works reliably
 * even when called from modals or complex component hierarchies
 */
export const safeNavigate = async (navigate: NavigateFunction, path: string, onComplete?: () => void): Promise<boolean> => {
  const success = await navManager.navigate(navigate, path, { closeModal: onComplete });
  return success;
};

/**
 * Navigate to quest completion page with bulletproof reliability
 */
export const navigateToQuest = async (navigate: NavigateFunction, questId: string, closeModal?: () => void): Promise<boolean> => {
  const questPath = `/quest/${questId}`;
  
  console.log('🎯 QUEST NAVIGATION INITIATED');
  console.log('📋 Quest ID:', questId);
  console.log('🔗 Target path:', questPath);
  
  const success = await navManager.navigate(navigate, questPath, { 
    questId, 
    closeModal 
  });
  
  return success;
};

/**
 * Get navigation debug information
 */
export const getNavigationDebugInfo = () => {
  return {
    log: navManager.getNavigationLog(),
    currentPath: window.location.pathname,
    navigationIntent: sessionStorage.getItem('navigation_intent')
  };
};