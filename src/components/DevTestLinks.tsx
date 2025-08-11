import React from 'react';
import { Link } from 'react-router-dom';
import { TestTube, Zap, Calendar } from 'lucide-react';

export const DevTestLinks: React.FC = () => {
  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">🧪 Dev Tools</h3>
        <div className="space-y-2">
          <Link
            to="/quest-test"
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            <TestTube className="w-4 h-4" />
            Quest System Test
          </Link>
          <Link
            to="/scheduled-quests"
            className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-800 transition-colors"
          >
            <Calendar className="w-4 h-4" />
            Scheduled Quests
          </Link>
          <Link
            to="/test"
            className="flex items-center gap-2 text-sm text-green-600 hover:text-green-800 transition-colors"
          >
            <Zap className="w-4 h-4" />
            Original Test
          </Link>
        </div>
      </div>
    </div>
  );
};