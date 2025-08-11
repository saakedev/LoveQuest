/**
 * Navigation Regression Test
 * Ensures navigation always works and doesn't get locked up
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import { logger } from '@/utils/logger';

// Mock the logger
vi.mock('@/utils/logger', () => ({
  logger: {
    userAction: vi.fn(),
  }
}));

// Mock react-router-dom hooks
const mockNavigate = vi.fn();
const mockLocation = { pathname: '/home' };

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => mockLocation,
  };
});

describe('Navigation Regression Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderNavigation = () => {
    return render(
      <BrowserRouter>
        <Navigation />
      </BrowserRouter>
    );
  };

  it('should render all navigation items', () => {
    renderNavigation();
    
    expect(screen.getByLabelText(/home/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/timeline/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/quests/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/store/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/memories/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/keepsakes/i)).toBeInTheDocument();
  });

  it('should navigate when clicking different tabs', async () => {
    renderNavigation();
    
    const questsButton = screen.getByRole('button', { name: /quests/i });
    fireEvent.click(questsButton);
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/quests');
    });
    
    expect(logger.userAction).toHaveBeenCalledWith(
      'Navigate to Quests',
      'Navigation',
      expect.objectContaining({
        from: 'home',
        to: 'quests',
        path: '/quests'
      })
    );
  });

  it('should handle clicking the same tab (regression test)', async () => {
    // Simulate being on home page
    mockLocation.pathname = '/home';
    
    renderNavigation();
    
    const homeButton = screen.getByRole('button', { name: /home/i });
    fireEvent.click(homeButton);
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/home', { replace: true });
    });
  });

  it('should log hover events', async () => {
    renderNavigation();
    
    const questsButton = screen.getByRole('button', { name: /quests/i });
    fireEvent.mouseEnter(questsButton);
    
    expect(logger.userAction).toHaveBeenCalledWith(
      'Hover Quests',
      'Navigation',
      { item: 'quests' }
    );
  });

  it('should navigate from quests back to home (critical regression)', async () => {
    // Simulate being on quests page
    mockLocation.pathname = '/quests';
    
    renderNavigation();
    
    const homeButton = screen.getByRole('button', { name: /home/i });
    fireEvent.click(homeButton);
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/home');
    });
    
    expect(logger.userAction).toHaveBeenCalledWith(
      'Navigate to Home',
      'Navigation',
      expect.objectContaining({
        from: 'quests',
        to: 'home',
        path: '/home'
      })
    );
  });

  it('should not have any blocking overlays', () => {
    renderNavigation();
    
    const nav = screen.getByRole('navigation');
    const computedStyle = window.getComputedStyle(nav);
    
    // Navigation should be clickable
    expect(computedStyle.pointerEvents).not.toBe('none');
    expect(computedStyle.zIndex).toBe('50'); // Should be high enough
  });
});