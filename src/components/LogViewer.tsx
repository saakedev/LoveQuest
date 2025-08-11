/**
 * LogViewer Component - Debug tool for viewing comprehensive logs
 */

import React, { useState, useEffect } from 'react';
import { logger } from '@/utils/logger';
import { Button } from '@/components/ui/button';

export const LogViewer: React.FC = () => {
  const [logs, setLogs] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);
  const [stats, setStats] = useState<any>({});

  const refreshLogs = () => {
    const exportedLogs = logger.exportLogs();
    setLogs(exportedLogs);
    setStats(logger.getLogStats());
  };

  const clearLogs = () => {
    logger.clearLogs();
    refreshLogs();
  };

  const downloadLogs = () => {
    const blob = new Blob([logs], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lovequest-logs-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    refreshLogs();
    const interval = setInterval(refreshLogs, 2000); // Refresh every 2 seconds
    return () => clearInterval(interval);
  }, []);

  // Only show in development
  if (import.meta.env.PROD) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999]">
      <Button
        onClick={() => setIsVisible(!isVisible)}
        size="sm"
        variant="outline"
        className="mb-2"
      >
        {isVisible ? 'Hide' : 'Show'} Logs ({stats.totalLines || 0})
      </Button>

      {isVisible && (
        <div className="bg-black/90 text-green-400 p-4 rounded-lg max-w-2xl max-h-96 overflow-auto font-mono text-xs">
          <div className="flex gap-2 mb-4">
            <Button onClick={refreshLogs} size="sm" variant="outline">
              Refresh
            </Button>
            <Button onClick={clearLogs} size="sm" variant="outline">
              Clear
            </Button>
            <Button onClick={downloadLogs} size="sm" variant="outline">
              Download
            </Button>
          </div>
          
          <div className="mb-2 text-yellow-400">
            Session: {stats.sessionId} | Lines: {stats.totalLines}
          </div>
          
          <pre className="whitespace-pre-wrap text-xs">
            {logs.split('\n').slice(-50).map((line, i) => {
              try {
                const parsed = JSON.parse(line);
                return (
                  <div key={i} className="mb-1 border-b border-gray-700 pb-1">
                    <span className="text-blue-400">{parsed.timestamp}</span>{' '}
                    <span className="text-purple-400">[{parsed.category}]</span>{' '}
                    <span className="text-white">{parsed.message}</span>
                    {parsed.data && Object.keys(parsed.data).length > 0 && (
                      <div className="text-gray-400 ml-4">
                        {JSON.stringify(parsed.data, null, 2)}
                      </div>
                    )}
                  </div>
                );
              } catch {
                return <div key={i} className="text-red-400">{line}</div>;
              }
            })}
          </pre>
        </div>
      )}
    </div>
  );
};