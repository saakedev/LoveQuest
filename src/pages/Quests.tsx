import { useState, useEffect } from 'react';
import { DynamicQuestSystem } from '@/components/DynamicQuestSystem';
import { useCurrencyStore } from '@/store/currencyStore';
import { logger } from '@/utils/logger';

const Quests = () => {
  // Log page load
  useEffect(() => {
    logger.userAction('Quests Page Loaded', 'Quests', { 
      systemType: 'dynamic',
      hardcodedQuests: false,
      coinBalance: useCurrencyStore.getState().balance
    });
  }, []);


  return (
    <div className="min-h-screen pt-8 pb-24 px-4 relative overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
      {/* Beautiful Header */}
      <div className="text-center mb-8">
        <h1 className="font-playfair text-5xl md:text-6xl bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent mb-4">
          Love Quests
        </h1>
        
        {/* Beautiful Coin Balance */}
        <div className="inline-flex items-center gap-3 bg-gradient-to-r from-pink-400 to-rose-400 text-white px-6 py-3 rounded-2xl shadow-lg mb-4">
          <div className="text-2xl">💕</div>
          <div>
            <div className="text-xl font-semibold">{useCurrencyStore.getState().balance} Coins</div>
            <div className="text-xs opacity-90">Love Currency</div>
          </div>
        </div>
        
        <p className="text-pink-700/70 text-lg max-w-md mx-auto">
          Complete quests to earn rewards and create beautiful memories together ✨
        </p>
      </div>

      {/* Dynamic Quest System - NO HARDCODED CONTENT */}
      <div className="max-w-6xl mx-auto">
        <DynamicQuestSystem />
      </div>
      
      {/* Motivational message */}
      <div className="text-center mt-12">
        <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-pink-200/50">
          <p className="text-lg font-semibold text-pink-800 mb-2">
            Remember, my love...
          </p>
          <p className="text-sm text-pink-700">
            Every quest completed is another memory we create together. 
            The real treasure isn't the reward—it's the journey we share. 💕
          </p>
        </div>
      </div>
      

    </div>
  );
};

export default Quests;