import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Upload, Send, Heart, Gift, Check } from 'lucide-react';
import { useCurrencyStore } from '@/store/currencyStore';
import { katEngine } from '@/services/katEngine';
import { getStorageService } from '@/services/firebaseStorage';
import { MakeWebhook } from '@/services/makeWebhook';
import { questSubmissionService } from '@/services/questSubmissionService';
import { EventProgressionManager } from '@/utils/eventProgressionManager';
import { Seal } from '@/components/ui/seal';
import { Skeleton } from '@/components/ui/skeleton';

interface Quest {
  id: string;
  title: string;
  description: string;
  question: string;
  hints: string[];
  base_coins: number;
}

const QuestCompletion = () => {
  const { questId } = useParams();
  const navigate = useNavigate();
  const { earnCoins } = useCurrencyStore();
  
  const [quest, setQuest] = useState<Quest | null>(null);
  const [response, setResponse] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // COMPREHENSIVE LOGGING
    console.group('🎯 QUEST COMPLETION PAGE LOADED');
    console.log('📋 Quest ID:', questId);
    console.log('🔐 Auth Status:', localStorage.getItem('lovequest_profile'));
    console.log('🌐 Current URL:', window.location.href);
    console.log('📊 Component State:', { isGenerating, isCompleted, quest: !!quest });
    console.groupEnd();
    
    const loadQuest = async () => {
      if (!questId) return;
      
      // First, try to get quest from localStorage (where generated quests are temporarily stored)
      const storedQuest = localStorage.getItem(`quest_${questId}`);
      console.log('🔍 Looking for quest in localStorage with key:', `quest_${questId}`);
      console.log('📦 Found stored quest:', storedQuest ? 'YES' : 'NO');
      
      if (storedQuest) {
        try {
          const parsedQuest = JSON.parse(storedQuest);
          console.log('✅ Found quest in localStorage:', parsedQuest);
          setQuest({
            id: parsedQuest.id,
            title: parsedQuest.title,
            description: parsedQuest.description,
            question: parsedQuest.question,
            hints: parsedQuest.hints || [],
            base_coins: Math.min(parsedQuest.base_coins || parsedQuest.baseCoins || 10, 50)
          });
          return;
        } catch (error) {
          console.error('Failed to parse stored quest:', error);
        }
      }
      
      // If no quest found in localStorage, show quest not found
      console.log('❌ Quest not found in storage:', questId);
      console.log('💾 Available localStorage keys:', Object.keys(localStorage).filter(key => key.startsWith('quest_')));
    };
    
    loadQuest();
  }, [questId]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if ((!response.trim() && uploadedFiles.length === 0) || isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      console.log('🚀 Starting quest submission with server storage...');
      
      // Submit to server with proper storage
      const submissionResult = await questSubmissionService.submitQuestResponse(
        quest?.id || 'unknown',
        quest?.title || 'Unknown Quest',
        'daily', // Default type, could be enhanced
        response.trim(),
        uploadedFiles.length > 0 ? uploadedFiles : undefined
      );

      if (!submissionResult.success) {
        throw new Error(submissionResult.error || 'Submission failed');
      }

      console.log('✅ Quest submitted to server successfully!', {
        submissionId: submissionResult.submissionId,
        questId: quest?.id,
        hasFiles: uploadedFiles.length > 0
      });

      // BACKUP: Also save to localStorage for immediate access
      const backupData = {
        questId: quest?.id,
        questTitle: quest?.title,
        userAnswer: response.trim(),
        submittedAt: new Date().toISOString(),
        indonesiaTime: new Date(Date.now() + (7 * 60 * 60 * 1000)).toISOString(),
        fileCount: uploadedFiles.length,
        serverSubmissionId: submissionResult.submissionId,
      };

      // Store backup in localStorage
      localStorage.setItem(`quest_submission_${quest?.id}`, JSON.stringify(backupData));
      console.log('💾 Backup stored in localStorage');

      // ALSO send to Make.com webhook (non-blocking)
      try {
        const webhook = new MakeWebhook();
        webhook.sendQuestSubmission(quest?.id || 'unknown', backupData)
          .then((success) => {
            if (success) {
              console.log('☁️ Quest sent to Make.com webhook successfully!');
            } else {
              console.log('⚠️ Webhook failed (server storage still successful)');
            }
          })
          .catch(() => console.log('⚠️ Webhook error (server storage still successful)'));
      } catch (error) {
        console.log('⚠️ Webhook unavailable (server storage still successful)');
      }

      // Award coins - ENFORCED CAPS: Daily 10, Weekly 20, Mega 50
      let coinAmount = quest?.base_coins || 10;
      
      // Enforce server-side caps based on quest type
      if (quest?.id?.includes('daily')) {
        coinAmount = Math.min(coinAmount, 10);
      } else if (quest?.id?.includes('weekly')) {
        coinAmount = Math.min(coinAmount, 20);
      } else if (quest?.id?.includes('mega') || quest?.id?.includes('birthday') || quest?.id?.includes('anniversary')) {
        coinAmount = Math.min(coinAmount, 50);
      } else {
        // Default daily cap for unknown quest types
        coinAmount = Math.min(coinAmount, 10);
      }
      const questTitle = quest?.title || 'Quest Completion';
      
      console.log('💰 Awarding coins:', { amount: coinAmount, source: questTitle });
      earnCoins(coinAmount, questTitle, 'Quest completed successfully!');
      
      // Check if this is an event quest and advance progression
      if (quest?.id && quest.id.includes('birthday-2025')) {
        console.log('🎂 Birthday event quest completed - advancing to next event');
        const nextEvent = EventProgressionManager.completeEvent('birthday-2025');
        if (nextEvent) {
          console.log('🎯 Advanced to next event:', nextEvent.name);
        } else {
          console.log('🏁 All events completed!');
        }
      } else if (quest?.id && quest.id.includes('two-year-anniversary')) {
        console.log('💕 Anniversary event quest completed - advancing to next event');
        EventProgressionManager.completeEvent('two-year-anniversary-2025');
      } else if (quest?.id && quest.id.includes('christmas')) {
        console.log('🎄 Christmas event quest completed - advancing to next event');
        EventProgressionManager.completeEvent('christmas-2025');
      } else if (quest?.id && quest.id.includes('new-year')) {
        console.log('✨ New Year event quest completed - advancing to next event');
        EventProgressionManager.completeEvent('new-year-2026');
      }
      
      console.log('✅ Quest submission successful!');
      
      // Log all quest-related localStorage keys for debugging
      const questKeys = Object.keys(localStorage).filter(key => 
        key.startsWith('quest_') || key.includes(quest?.id || '')
      );
      console.log('🔍 All quest-related localStorage keys:', questKeys);
      
      setIsCompleted(true);
    } catch (error) {
      console.error('❌ Failed to submit quest:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        questId: quest?.id,
        hasResponse: !!response.trim(),
        fileCount: uploadedFiles.length
      });
      
      // Show more specific error message
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Failed to submit quest: ${errorMessage}. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div role="status" aria-live="polite" className="w-full max-w-xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Creating Your Birthday Quest</h2>
            <p className="text-muted-foreground">Generating a special personalized quest just for you...</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 page-shadow">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-11/12" />
            <Skeleton className="mt-2 h-4 w-3/5" />
            <Skeleton className="mt-6 h-11 w-40 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!quest) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Quest not found</h2>
          <button
            onClick={() => navigate('/quests')}
            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Quests
          </button>
        </div>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          className="bg-card rounded-2xl p-8 max-w-2xl w-full text-center shadow-xl"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <Seal icon={Check} size="lg" tone="success" className="mb-4" />
          <h2 className="text-3xl font-semibold text-foreground mb-4">Quest completed</h2>
          <p className="text-primary mb-6">
            Happy Birthday, princess! Your response has been submitted and you've earned your reward!
          </p>
          
          <div className="bg-brass rounded-xl p-4 mb-6">
            <div className="flex items-center justify-center gap-2 text-white">
              <Gift size={24} />
              <span className="text-2xl font-bold">+{quest.base_coins} COINS</span>
              <Gift size={24} />
            </div>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={() => navigate('/quests')}
              className="w-full bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary/90 transition-all"
            >
              Back to Quests
            </button>
            <button
              onClick={() => navigate('/store')}
              className="w-full bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary/90 transition-all"
            >
              Visit Store
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/quests')}
            className="p-2 rounded-lg bg-card/80 hover:bg-card transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Quest Completion</h1>
            <p className="text-primary text-sm">Complete your quest to earn coins</p>
          </div>
        </div>

        {/* Quest Details */}
        <div className="bg-card/90 rounded-2xl p-6 mb-6 shadow-lg">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">{quest.title}</h2>
            <div className="flex items-center justify-center gap-2 text-primary mb-4">
              <Gift size={20} />
              <span className="font-semibold">{quest.base_coins} coins reward</span>
              <Gift size={20} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-accent rounded-xl p-4 border border-border">
              <h3 className="font-semibold text-foreground mb-2">Description</h3>
              <p className="text-primary text-sm">{quest.description}</p>
            </div>

            <div className="bg-accent rounded-xl p-4 border border-border">
              <h3 className="font-semibold text-foreground mb-2">Your Quest</h3>
              <p className="text-primary">{quest.question}</p>
            </div>

            <div className="bg-accent rounded-xl p-4 border border-border">
              <h3 className="font-semibold text-foreground mb-2">Hints</h3>
              <ul className="space-y-1">
                {quest.hints.map((hint, index) => (
                  <li key={index} className="text-primary text-sm flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    {hint}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Response Form */}
        <div className="bg-card/90 rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-foreground mb-4">Your Response</h3>
          
          {/* Text Response */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-primary mb-2">
              Text Response
            </label>
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Share your thoughts, describe your creation, or tell me about your experience..."
              className="w-full h-32 p-4 border border-border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            />
          </div>

          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-primary mb-2">
              Upload Files (Photos, Videos, PDFs, Documents)
            </label>
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary transition-colors">
              <input
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.txt,.doc,.docx,.zip,.rar"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload size={32} className="mx-auto text-primary mb-2" />
                <p className="text-primary font-medium">Click to upload files</p>
                <p className="text-primary text-sm mt-1">
                  Supports: Images, Videos, PDFs, Documents, Archives
                </p>
              </label>
            </div>

            {/* Uploaded Files List */}
            {uploadedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="text-sm font-medium text-primary">Uploaded Files:</h4>
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-accent p-3 rounded-lg border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/15 rounded-lg flex items-center justify-center">
                        {file.type.startsWith('image/') ? '🖼️' : 
                         file.type.startsWith('video/') ? '🎥' : 
                         file.type.includes('pdf') ? '📄' : '📎'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{file.name}</p>
                        <p className="text-xs text-primary">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      className="text-primary hover:text-primary transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/quests')}
              className="flex-1 bg-muted text-muted-foreground py-3 rounded-xl font-medium hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={(!response.trim() && uploadedFiles.length === 0) || isSubmitting}
              className="flex-1 bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Send size={18} />
                  Complete Quest ({response.trim() || uploadedFiles.length > 0 ? 'Ready' : 'Add Response'})
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestCompletion;