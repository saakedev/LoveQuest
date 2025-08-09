import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Upload, Mic, Check } from 'lucide-react';
import { Quest } from '../../store/questStore';

interface QuestCompletionProps {
  quest: Quest;
  onComplete: (data?: any) => void;
  onCancel: () => void;
}

export const QuestCompletion: React.FC<QuestCompletionProps> = ({
  quest,
  onComplete,
  onCancel
}) => {
  const [completionData, setCompletionData] = useState<any>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    // Simulate processing time for better UX
    await new Promise(resolve => setTimeout(resolve, 500));
    
    onComplete(completionData);
    setIsSubmitting(false);
  };
  
  const renderCompletionInput = () => {
    switch (quest.completionType) {
      case 'text':
        return (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-foreground">
              Your response:
            </label>
            <textarea
              value={completionData}
              onChange={(e) => setCompletionData(e.target.value)}
              placeholder="Share your thoughts here..."
              className="w-full p-4 border border-border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              rows={4}
            />
          </div>
        );
        
      case 'photo':
        return (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-foreground">
              Upload a photo:
            </label>
            <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
              <Upload size={48} className="mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                Drag and drop a photo here, or click to browse
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setCompletionData(file);
                  }
                }}
                className="hidden"
                id="photo-upload"
              />
              <label
                htmlFor="photo-upload"
                className="inline-block px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90"
              >
                Choose Photo
              </label>
              {completionData && (
                <p className="mt-2 text-sm text-green-600">
                  ✓ Photo selected: {completionData.name}
                </p>
              )}
            </div>
          </div>
        );
        
      case 'audio':
        return (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-foreground">
              Record your voice:
            </label>
            <div className="border border-border rounded-xl p-6 text-center">
              <Mic size={48} className="mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                Click to start recording your message
              </p>
              <button
                onClick={() => {
                  // Simplified: just mark as recorded for MVP
                  setCompletionData('voice_message_recorded');
                }}
                className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                {completionData ? '✓ Recorded' : 'Start Recording'}
              </button>
            </div>
          </div>
        );
        
      case 'choice':
        return (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-foreground">
              Make your choice:
            </label>
            <div className="space-y-2">
              {['Option 1', 'Option 2', 'Option 3'].map((option, index) => (
                <button
                  key={index}
                  onClick={() => setCompletionData(option)}
                  className={`w-full p-3 text-left rounded-lg border transition-colors ${
                    completionData === option
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        );
        
      case 'action':
        return (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-foreground">
              Complete the action:
            </label>
            <div className="text-center py-8">
              <Check size={48} className="mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                Click when you've completed the quest action
              </p>
              <button
                onClick={() => setCompletionData('action_completed')}
                className={`px-6 py-2 rounded-lg transition-colors ${
                  completionData
                    ? 'bg-green-500 text-white'
                    : 'bg-primary text-white hover:bg-primary/90'
                }`}
              >
                {completionData ? '✓ Completed' : 'Mark as Complete'}
              </button>
            </div>
          </div>
        );
        
      default:
        return (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              Quest completion type not supported yet.
            </p>
          </div>
        );
    }
  };
  
  const canSubmit = () => {
    switch (quest.completionType) {
      case 'text':
        return completionData && completionData.trim().length > 0;
      case 'photo':
        return completionData instanceof File;
      case 'audio':
      case 'choice':
      case 'action':
        return !!completionData;
      default:
        return false;
    }
  };
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onCancel}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-playfair font-semibold">
              Complete Quest
            </h2>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          
          {/* Quest Info */}
          <div className="mb-6">
            <h3 className="font-medium text-foreground mb-2">
              {quest.title}
            </h3>
            <p className="text-sm text-muted-foreground">
              {quest.description}
            </p>
          </div>
          
          {/* Completion Input */}
          {renderCompletionInput()}
          
          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={onCancel}
              className="flex-1 py-3 px-4 border border-border rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit() || isSubmitting}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-200"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Completing...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Send size={16} />
                  Complete Quest
                </div>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};