/**
 * Bulletproof Navigation System
 * Centralized, race-condition safe navigation logic
 */

import { NavigateFunction } from 'react-router-dom';
import { logger } from './logger';

class NavigationManager {
  private static instance: NavigationManager;
  private navigate: NavigateFunction | null = null;
  private isNavigating = false;
  private navigationQueue: Array<() => void> = [];

  static getInstance(): NavigationManager {
    if (!NavigationManager.instance) {
      NavigationManager.instance = new NavigationManager();
    }
    return NavigationManager.instance;
  }

  setNavigate(navigate: NavigateFunction) {
    this.navigate = navigate;
  }

  async safeNavigate(path: string, options?: { replace?: boolean }) {
    if (!this.navigate) {
      logger.error('NAVIGATION', 'Navigate function not initialized');
      return false;
    }

    if (this.isNavigating) {
      logger.warn('NAVIGATION', 'Navigation already in progress, queuing request', { path });
      return new Promise<boolean>((resolve) => {
        this.navigationQueue.push(() => {
          this.performNavigation(path, options).then(resolve);
        });
      });
    }

    return this.performNavigation(path, options);
  }

  private async performNavigation(path: string, options?: { replace?: boolean }): Promise<boolean> {
    try {
      this.isNavigating = true;
      
      // Close any open modals or overlays
      this.cleanupModals();
      
      // Clear any pending timers that might interfere
      this.clearPendingOperations();
      
      logger.info('NAVIGATION', `Navigating to ${path}`, { options });
      
      // Perform navigation
      this.navigate!(path, options);
      
      // Small delay to ensure navigation completes
      await new Promise(resolve => setTimeout(resolve, 100));
      
      this.isNavigating = false;
      
      // Process queued navigation requests
      if (this.navigationQueue.length > 0) {
        const nextNavigation = this.navigationQueue.shift();
        if (nextNavigation) {
          setTimeout(nextNavigation, 50);
        }
      }
      
      return true;
    } catch (error) {
      logger.error('NAVIGATION', 'Navigation failed', error as Error, { path });
      this.isNavigating = false;
      return false;
    }
  }

  private cleanupModals() {
    // Close any open dialogs
    const dialogs = document.querySelectorAll('[role="dialog"]');
    dialogs.forEach(dialog => {
      const closeButton = dialog.querySelector('[aria-label*="close"], [data-dismiss]');
      if (closeButton) {
        (closeButton as HTMLElement).click();
      }
    });

    // Remove modal backdrops
    const backdrops = document.querySelectorAll('.modal-backdrop, [data-backdrop]');
    backdrops.forEach(backdrop => backdrop.remove());

    // Reset body scroll
    document.body.style.overflow = '';
  }

  private clearPendingOperations() {
    // Clear any pending timeouts that might interfere with navigation
    const highestTimeoutId = setTimeout(() => {}, 0);
    for (let i = 0; i < highestTimeoutId; i++) {
      clearTimeout(i);
    }
  }

  isCurrentlyNavigating(): boolean {
    return this.isNavigating;
  }
}

export const navigationManager = NavigationManager.getInstance();

// Navigation helper functions
export const safeNavigate = (path: string, options?: { replace?: boolean }) => {
  return navigationManager.safeNavigate(path, options);
};

export const initializeNavigation = (navigate: NavigateFunction) => {
  navigationManager.setNavigate(navigate);
};