/**
 * NavigationDebugger - Debug tool for navigation issues
 */

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { logger } from '@/utils/logger';

export const NavigationDebugger: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const [navigationHistory, setNavigationHistory] = useState<string[]>([]);

  useEffect(() => {
    const newEntry = `${new Date().toLocaleTimeString()}: ${location.pathname}`;
    setNavigationHistory(prev => [...prev.slice(-10), newEntry]); // Keep last 10
    
    logger.info('NAVIGATION_DEBUG', 'Location changed', {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      state: location.state
    });
  }, [location]);

  const testNavigation = (path: string) => {
    logger.info('NAVIGATION_DEBUG', `Testing navigation to ${path}`);
    navigate(path);
  };

  // Only show in development
  if (import.meta.env.PROD) return null;

  return (
    <div className="fixed bottom-20 right-4 z-[9998]">
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="bg-blue-600 text-white px-3 py-1 rounded text-xs mb-2"
      >
        {isVisible ? 'Hide' : 'Show'} Nav Debug
      </button>

      {isVisible && (
        <div className="bg-black/90 text-white p-4 rounded-lg max-w-sm text-xs">
          <div className="mb-2">
            <strong>Current:</strong> {location.pathname}
          </div>
          
          <div className="mb-4">
            <strong>History:</strong>
            <div className="max-h-20 overflow-y-auto">
              {navigationHistory.map((entry, i) => (
                <div key={i} className="text-gray-300">{entry}</div>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <strong>Test Navigation:</strong>
            <div className="flex flex-wrap gap-1 mt-1">
              {['/home', '/quests', '/store', '/timeline'].map(path => (
                <button
                  key={path}
                  onClick={() => testNavigation(path)}
                  className="bg-gray-700 px-2 py-1 rounded text-xs hover:bg-gray-600"
                >
                  {path}
                </button>
              ))}
            </div>
          </div>

          <div>
            <strong>DOM Check:</strong>
            <div className="text-gray-300">
              Nav elements: {document.querySelectorAll('nav button').length}
            </div>
            <div className="text-gray-300">
              Overlays: {document.querySelectorAll('[style*="z-index"]').length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};