/**
 * NavigationDebugger - Debug tool for navigation issues
 * Enhanced with bulletproof navigation system monitoring
 */

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { logger } from '@/utils/logger';
import { getNavigationDebugInfo } from '@/utils/navigationHelper';

export const NavigationDebugger: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const [navigationHistory, setNavigationHistory] = useState<string[]>([]);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    const newEntry = `${new Date().toLocaleTimeString()}: ${location.pathname}`;
    setNavigationHistory(prev => [...prev.slice(-10), newEntry]); // Keep last 10
    
    // Update debug info
    setDebugInfo(getNavigationDebugInfo());
    
    logger.info('NAVIGATION_DEBUG', 'Location changed', {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      state: location.state
    });
  }, [location]);

  const testNavigation = async (path: string) => {
    logger.info('NAVIGATION_DEBUG', `Testing navigation to ${path}`);
    
    // Use bulletproof navigation for testing
    const { safeNavigate } = await import('@/utils/navigationHelper');
    const success = await safeNavigate(navigate, path);
    
    console.log(`Navigation test to ${path}:`, success ? 'SUCCESS' : 'FAILED');
  };

  const refreshDebugInfo = () => {
    setDebugInfo(getNavigationDebugInfo());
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
        <div className="bg-black/90 text-white p-4 rounded-lg max-w-sm text-xs max-h-96 overflow-y-auto">
          <div className="mb-2 flex justify-between items-center">
            <strong>Navigation Debugger</strong>
            <button
              onClick={refreshDebugInfo}
              className="bg-gray-700 px-2 py-1 rounded text-xs hover:bg-gray-600"
            >
              Refresh
            </button>
          </div>
          
          <div className="mb-2">
            <strong>Current:</strong> {location.pathname}
          </div>
          
          <div className="mb-4">
            <strong>React Router History:</strong>
            <div className="max-h-20 overflow-y-auto">
              {navigationHistory.map((entry, i) => (
                <div key={i} className="text-gray-300">{entry}</div>
              ))}
            </div>
          </div>

          {debugInfo && (
            <div className="mb-4">
              <strong>Navigation System Log:</strong>
              <div className="max-h-32 overflow-y-auto">
                {debugInfo.log.slice(-5).map((event: any, i: number) => (
                  <div key={i} className={`text-xs p-1 rounded mb-1 ${
                    event.success ? 'bg-green-900/30' : 'bg-red-900/30'
                  }`}>
                    <div>{event.from} → {event.to}</div>
                    <div className="text-gray-400">
                      {event.method} | {event.success ? '✅' : '❌'}
                      {event.questId && ` | Quest: ${event.questId}`}
                    </div>
                    {event.error && (
                      <div className="text-red-400">Error: {event.error}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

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

          <div className="mb-4">
            <strong>Quest Navigation Test:</strong>
            <button
              onClick={() => testNavigation('/quest/test-quest-123')}
              className="bg-purple-700 px-2 py-1 rounded text-xs hover:bg-purple-600 w-full"
            >
              Test Quest Navigation
            </button>
          </div>

          <div>
            <strong>DOM Check:</strong>
            <div className="text-gray-300">
              Nav elements: {document.querySelectorAll('nav button').length}
            </div>
            <div className="text-gray-300">
              Overlays: {document.querySelectorAll('[style*="z-index"]').length}
            </div>
            <div className="text-gray-300">
              Modals: {document.querySelectorAll('[class*="modal"], [class*="fixed"]').length}
            </div>
          </div>

          {debugInfo?.navigationIntent && (
            <div className="mt-4 p-2 bg-yellow-900/30 rounded">
              <strong>Pending Navigation:</strong>
              <div className="text-yellow-300 text-xs">
                {JSON.parse(debugInfo.navigationIntent).targetPath}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};