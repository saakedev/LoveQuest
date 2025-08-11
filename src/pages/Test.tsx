import React, { useState } from 'react';
import { useCurrencyStore } from '../store/currencyStore';
import { useQuestStore } from '../store/questStore';
import QuestSubmissionViewer from '../components/QuestSubmissionViewer';

const Test: React.FC = () => {
  const [showSubmissionViewer, setShowSubmissionViewer] = useState(false);
  const { balance, earnCoins, spendCoins, getTransactionHistory } = useCurrencyStore();
  const { availableQuests, completeQuest } = useQuestStore();
  const transactions = getTransactionHistory();

  const handleTestEarnCoins = () => {
    earnCoins(25, 'Test Quest', 'Testing coin earning');
  };

  const handleTestSpendCoins = () => {
    const success = spendCoins(10, 'Test Coupon', 'Testing coin spending');
    console.log('Spend result:', success);
  };

  const handleCompleteFirstQuest = () => {
    if (availableQuests.length > 0) {
      const firstQuest = availableQuests[0];
      completeQuest(firstQuest.id, 'Test completion data');
      earnCoins(firstQuest.coinReward, firstQuest.title, `Completed ${firstQuest.title}`);
    }
  };

  if (showSubmissionViewer) {
    return <QuestSubmissionViewer />;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">LoveQuest System Test</h1>
        <button
          onClick={() => setShowSubmissionViewer(true)}
          className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600 transition-colors"
        >
          View Quest Submissions
        </button>
      </div>
      
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Currency System</h2>
        <p className="mb-2">Current Balance: {balance} coins</p>
        <div className="space-x-2">
          <button 
            onClick={handleTestEarnCoins}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            Test Earn 25 Coins
          </button>
          <button 
            onClick={handleTestSpendCoins}
            className="bg-red-500 text-white px-4 py-2 rounded"
          >
            Test Spend 10 Coins
          </button>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Quest System</h2>
        <p className="mb-2">Available Quests: {availableQuests.length}</p>
        {availableQuests.length > 0 && (
          <div className="mb-2">
            <p>First Quest: {availableQuests[0].title} ({availableQuests[0].coinReward} coins)</p>
            <button 
              onClick={handleCompleteFirstQuest}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Complete First Quest
            </button>
          </div>
        )}
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Transaction History</h2>
        {transactions.length === 0 ? (
          <p>No transactions yet</p>
        ) : (
          <ul className="space-y-1">
            {transactions.slice(0, 5).map((transaction, index) => (
              <li key={transaction.id} className="text-sm">
                {transaction.type === 'earn' ? '+' : '-'}{transaction.amount} coins - {transaction.source}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Test;