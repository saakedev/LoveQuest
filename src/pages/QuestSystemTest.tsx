import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useQuestStore } from '@/store/questStore';
import { ScheduledQuestCard } from '@/components/quests/ScheduledQuestCard';
import { PersonalizedGreeting } from '@/components/personalization/PersonalizedGreeting';

const QuestSystemTest: React.FC = () => {
  const {
    scheduledQuests,
    isLoading,
    error,
    fetchScheduledQuests,
    refreshQuest,
    generateQuestSchedule
  } = useQuestStore();

  const [testResults, setTestResults] = useState<string[]>([]);

  useEffect(() => {
    // Auto-fetch quests on load - only once
    if (scheduledQuests.length === 0) {
      fetchScheduledQuests();
    }
  }, []); // Empty dependency array

  const addTestResult = (result: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${result}`]);
  };

  const handleTestFetch = async () => {
    addTestResult('🔄 Testing quest fetch...');
    try {
      await fetchScheduledQuests();
      addTestResult(`✅ Fetched ${scheduledQuests.length} quests`);
    } catch (err) {
      addTestResult(`❌ Fetch failed: ${err}`);
    }
  };

  const handleTestGenerate = async () => {
    addTestResult('🔄 Testing quest generation...');
    try {
      await generateQuestSchedule(7);
      addTestResult('✅ Generated 7-day schedule');
    } catch (err) {
      addTestResult(`❌ Generation failed: ${err}`);
    }
  };

  const handleTestRefresh = async () => {
    if (scheduledQuests.length === 0) {
      addTestResult('❌ No quests to refresh');
      return;
    }

    const questToRefresh = scheduledQuests[0];
    addTestResult(`🔄 Testing refresh for: ${questToRefresh.title}`);
    
    try {
      const success = await refreshQuest(questToRefresh.id);
      if (success) {
        addTestResult('✅ Quest refreshed successfully');
      } else {
        addTestResult('❌ Quest refresh failed');
      }
    } catch (err) {
      addTestResult(`❌ Refresh error: ${err}`);
    }
  };

  const handleStartQuest = (questId: string) => {
    addTestResult(`🎯 Started quest: ${questId}`);
  };

  const handleRefreshQuest = async (questId: string) => {
    addTestResult(`🔄 Refreshing quest: ${questId}`);
    const success = await refreshQuest(questId);
    addTestResult(success ? '✅ Refresh successful' : '❌ Refresh failed');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <PersonalizedGreeting />
          <h2 className="text-2xl font-bold text-gray-800 mt-4">
            🧪 Quest System Integration Test
          </h2>
          <p className="text-gray-600">
            Testing the new scheduled quest system with live API integration
          </p>
        </div>

        {/* Test Controls */}
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <h3 className="text-lg font-semibold mb-4">Test Controls</h3>
          <div className="flex gap-4 flex-wrap">
            <button
              onClick={handleTestFetch}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Test Fetch Quests
            </button>
            <button
              onClick={handleTestGenerate}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              Test Generate Schedule
            </button>
            <button
              onClick={handleTestRefresh}
              className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
            >
              Test Refresh Quest
            </button>
          </div>
        </div>

        {/* Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-lg">
            <h4 className="font-semibold text-gray-800">Loading Status</h4>
            <p className={`text-lg ${isLoading ? 'text-yellow-600' : 'text-green-600'}`}>
              {isLoading ? '🔄 Loading...' : '✅ Ready'}
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-lg">
            <h4 className="font-semibold text-gray-800">Quest Count</h4>
            <p className="text-lg text-blue-600">
              📋 {scheduledQuests.length} quests
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-lg">
            <h4 className="font-semibold text-gray-800">Error Status</h4>
            <p className={`text-lg ${error ? 'text-red-600' : 'text-green-600'}`}>
              {error ? `❌ ${error}` : '✅ No errors'}
            </p>
          </div>
        </div>

        {/* Test Results Log */}
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <h3 className="text-lg font-semibold mb-4">Test Results Log</h3>
          <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
            {testResults.length === 0 ? (
              <p className="text-gray-500">No test results yet. Run some tests!</p>
            ) : (
              testResults.map((result, index) => (
                <div key={index} className="text-sm font-mono mb-1">
                  {result}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quest Display */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Available Quests</h3>
          {scheduledQuests.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
              <p className="text-gray-500 mb-4">No quests available</p>
              <button
                onClick={handleTestGenerate}
                className="px-6 py-3 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
              >
                Generate Test Quests
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {scheduledQuests.slice(0, 4).map((quest) => (
                <ScheduledQuestCard
                  key={quest.id}
                  quest={quest}
                  onStart={handleStartQuest}
                  onRefresh={handleRefreshQuest}
                />
              ))}
            </div>
          )}
        </div>

        {/* API Test */}
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4">Direct API Test</h3>
          <div className="space-y-2 text-sm">
            <p><strong>Backend URL:</strong> https://us-central1-lovequestkat.cloudfunctions.net</p>
            <p><strong>Scheduled Quests:</strong> GET /scheduled-quests</p>
            <p><strong>Generate Schedule:</strong> POST /generate-quest-schedule</p>
            <p><strong>Refresh Quest:</strong> POST /refresh-quest/:id</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestSystemTest;