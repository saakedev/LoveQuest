import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Heart, Send } from 'lucide-react';
import { useQuestStore } from '@/store/questStore';
import { useCurrencyStore } from '@/store/currencyStore';
import { CoinEarned } from '@/components/currency';

interface FocusedQuestExperienceProps {
  onComplete: () => void;
}

const FocusedQuestExperience = ({ onComplete }: FocusedQuestExperienceProps) => {
  const [currentQuest, setCurrentQuest] = useState<any>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  
  const generateDynamicQuest = useQuestStore(state => state.generateDynamicQuest);
  const analyzeDynamicResponse = useQuestStore(state => state.analyzeDynamicResponse);
  const earnCoins = useCurrencyStore(state => state.earnCoins);

  const handleGenerateQuest = async () => {
    setIsGenerating(true);
    setCurrentQuest(null);
    setUserAnswer('');
    setAnalysis(null);
    
    try {
      await generateDynamicQuest();
      // Get the latest generated quest
      const dynamicQuests = useQuestStore.getState().dynamicQuests;
      const latestQuest = dynamicQuests[dynamicQuests.length - 1];
      setCurrentQuest(latestQuest);
    } catch (error) {
      console.error('Failed to generate quest:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentQuest || !userAnswer.trim()) return;
    
    setIsAnalyzing(true);
    
    try {
      const result = await analyzeDynamicResponse(currentQuest.id, userAnswer);
      setAnalysis(result);
      
      // Check if retry needed (score < 4)
      if (result && result.correctness_score < 4) {
        // Retry needed - don't award coins, just show error
        return;
      }
      
      // Award coins and celebrate
      if (result && result.coins_awarded > 0) {
        earnCoins(
          result.coins_awarded,
          currentQuest.title,
          `Completed quest and earned ${result.coins_awarded} coins!`
        );
        
        setShowCelebration(true);
        setTimeout(() => {
          setShowCelebration(false);
          onComplete();
        }, 3000);
      }
      
    } catch (error) {
      console.error('Failed to analyze response:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRetry = () => {
    setUserAnswer('');
    setAnalysis(null);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Generate Quest Button */}
      {!currentQuest && (
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={handleGenerateQuest}
            disabled={isGenerating}
            className="bg-gradient-romance text-white px-12 py-4 rounded-full font-caveat text-2xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
          >
            {isGenerating ? (
              <span className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 animate-spin" />
                Creating your perfect quest...
              </span>
            ) : (
              <span className="flex items-center gap-3">
                <Heart className="w-6 h-6" />
                Create My Quest ✨
              </span>
            )}
          </button>
          <p className="text-muted-foreground mt-4 font-caveat text-lg">
            A special quest made just for you, sweetheart! 💕
          </p>
        </motion.div>
      )}

      {/* Current Quest */}
      {currentQuest && (
        <motion.div
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-primary/20"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-6">
            <h2 className="font-playfair text-3xl text-primary mb-2">
              {currentQuest.title}
            </h2>
            <p className="text-muted-foreground font-caveat text-lg">
              {currentQuest.description}
            </p>
          </div>

          <div className="bg-gradient-enchanted rounded-xl p-6 mb-6">
            <p className="font-caveat text-xl text-primary text-center mb-3">
              {currentQuest.question}
            </p>
            {/* Show completion type hint */}
            <div className="text-center">
              {currentQuest.completionType === 'audio' && (
                <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                  🎙️ Voice Message Required
                </span>
              )}
              {currentQuest.completionType === 'photo' && (
                <span className="inline-flex items-center gap-1 bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-sm font-medium">
                  📸 Photo Required
                </span>
              )}
              {currentQuest.completionType === 'action' && (
                <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                  ✅ Action Required
                </span>
              )}
              {(!currentQuest.completionType || currentQuest.completionType === 'text') && (
                <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                  💭 Written Response
                </span>
              )}
            </div>
          </div>

          {/* Answer Input - Different types based on quest */}
          <div className="mb-6">
            {currentQuest.completionType === 'audio' ? (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                  <p className="text-blue-700 font-caveat text-lg mb-2">🎙️ Voice Message Required</p>
                  <p className="text-blue-600 text-sm">Record your voice message and describe it below, or upload the file name</p>
                </div>
                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Describe your voice message or paste the file name (e.g., 'message.mp3' or 'I recorded a sweet message saying I love you')... 💕"
                  className="w-full h-24 p-4 rounded-xl border border-primary/20 focus:border-primary focus:outline-none resize-none font-inter"
                  disabled={isAnalyzing}
                />
              </div>
            ) : currentQuest.completionType === 'photo' ? (
              <div className="space-y-4">
                <div className="bg-pink-50 border border-pink-200 rounded-xl p-4 text-center">
                  <p className="text-pink-700 font-caveat text-lg mb-2">📸 Photo Required</p>
                  <p className="text-pink-600 text-sm">Take the photo and describe it below, or share the file name</p>
                </div>
                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Describe your photo or paste the file name (e.g., 'selfie.jpg' or 'I took a cute selfie with my boba')... 💕"
                  className="w-full h-24 p-4 rounded-xl border border-primary/20 focus:border-primary focus:outline-none resize-none font-inter"
                  disabled={isAnalyzing}
                />
              </div>
            ) : currentQuest.completionType === 'action' ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                  <p className="text-green-700 font-caveat text-lg mb-2">✅ Action Required</p>
                  <p className="text-green-600 text-sm">Complete the task and tell me about it below</p>
                </div>
                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Tell me about completing this task... What did you do? How did it go? 💕"
                  className="w-full h-32 p-4 rounded-xl border border-primary/20 focus:border-primary focus:outline-none resize-none font-inter"
                  disabled={isAnalyzing}
                />
              </div>
            ) : (
              <textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Share your thoughts, sweetheart... 💕"
                className="w-full h-32 p-4 rounded-xl border border-primary/20 focus:border-primary focus:outline-none resize-none font-inter"
                disabled={isAnalyzing}
              />
            )}
          </div>

          {/* Submit Button - Always Available for Retry */}
          {(!analysis || (analysis && analysis.correctness_score < 4)) && (
            <div className="text-center">
              <button
                onClick={handleSubmitAnswer}
                disabled={!userAnswer.trim() || isAnalyzing}
                className="bg-gradient-romance text-white px-8 py-3 rounded-full font-caveat text-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 animate-spin" />
                    Analyzing your beautiful answer...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Send className="w-5 h-5" />
                    {analysis && analysis.correctness_score < 4 ? 'Try Again' : 'Submit Answer'}
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Simple Error Validation - Like Email */}
          {analysis && analysis.correctness_score < 4 && (
            <motion.div
              className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="text-red-600 text-sm font-medium text-center">
                ❌ Please provide a meaningful answer and try again
              </p>
            </motion.div>
          )}

          {/* Success Result */}
          {analysis && analysis.correctness_score >= 4 && (
            <motion.div
              className="mt-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-green-100 border border-green-300 rounded-xl p-6 text-center">
                <p className="text-green-700 font-caveat text-xl mb-2">
                  {analysis.feedback}
                </p>
                <p className="text-green-600 font-inter text-sm">
                  Score: {analysis.correctness_score}/10 • Coins Earned: {analysis.coins_awarded}
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Coin Celebration */}
      {showCelebration && analysis && (
        <CoinEarned
          amount={analysis.coins_awarded}
          message={analysis.feedback}
          onComplete={() => setShowCelebration(false)}
        />
      )}
    </div>
  );
};

export default FocusedQuestExperience;