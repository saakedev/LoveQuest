import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Upload, Mic, Check, Video, FileText, Camera } from 'lucide-react';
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
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  
  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // Handle file uploads
      if (completionData instanceof File) {
        const uploadedData = await handleFileUpload(completionData);
        onComplete(uploadedData);
      } else {
        // Simulate processing time for better UX
        await new Promise(resolve => setTimeout(resolve, 500));
        onComplete(completionData);
      }
    } catch (error) {
      console.error('Quest completion error:', error);
      // Still complete the quest, just log the error
      onComplete(completionData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = async (file: File): Promise<any> => {
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i);
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    // In MVP, we'll store file metadata and create a data URL for images
    const fileData = {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      uploadedAt: new Date().toISOString()
    };

    // For images, create a preview URL
    if (file.type.startsWith('image/')) {
      fileData.preview = URL.createObjectURL(file);
    }

    return fileData;
  };

  const handleAudioRecording = async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        const audioChunks: BlobPart[] = [];

        mediaRecorder.ondataavailable = (event) => {
          audioChunks.push(event.data);
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
          const audioFile = new File([audioBlob], 'voice-message.wav', { type: 'audio/wav' });
          setCompletionData(audioFile);
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.start();
        setIsRecording(true);
      } catch (error) {
        console.error('Error accessing microphone:', error);
        alert('Could not access microphone. Please check permissions.');
      }
    } else {
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
      }
    }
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
              Upload a photo, video, or document:
            </label>
            <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
              <div className="flex justify-center gap-4 mb-4">
                <Camera size={32} className="text-muted-foreground" />
                <Video size={32} className="text-muted-foreground" />
                <FileText size={32} className="text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">
                Drag and drop files here, or click to browse
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                Supports: Images, Videos, PDFs, Audio files (Max 10MB)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.size > 10 * 1024 * 1024) {
                      alert('File size must be less than 10MB');
                      return;
                    }
                    setCompletionData(file);
                  }
                }}
                className="hidden"
                id="universal-upload"
              />
              <label
                htmlFor="universal-upload"
                className="inline-block px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90 mr-2"
              >
                Choose File
              </label>
              <button
                type="button"
                onClick={handleAudioRecording}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  isRecording 
                    ? 'bg-red-500 text-white hover:bg-red-600' 
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                <Mic size={16} className="inline mr-2" />
                {isRecording ? 'Stop Recording' : 'Record Audio'}
              </button>
              
              {completionData && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700">
                    ✓ File selected: {completionData.name || 'Audio recording'}
                  </p>
                  {completionData.type?.startsWith('image/') && completionData.preview && (
                    <img 
                      src={completionData.preview} 
                      alt="Preview" 
                      className="mt-2 max-w-32 max-h-32 object-cover rounded"
                    />
                  )}
                </div>
              )}
              
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Uploading... {uploadProgress}%
                  </p>
                </div>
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
              <Mic size={48} className={`mx-auto mb-4 ${isRecording ? 'text-red-500 animate-pulse' : 'text-muted-foreground'}`} />
              <p className="text-muted-foreground mb-4">
                {isRecording ? 'Recording... Click to stop' : 'Click to start recording your message'}
              </p>
              <button
                onClick={handleAudioRecording}
                className={`px-6 py-2 rounded-lg transition-colors ${
                  isRecording 
                    ? 'bg-red-500 text-white hover:bg-red-600' 
                    : completionData 
                      ? 'bg-green-500 text-white' 
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                {isRecording ? 'Stop Recording' : completionData ? '✓ Recorded' : 'Start Recording'}
              </button>
              {completionData && !isRecording && (
                <p className="mt-2 text-sm text-green-600">
                  Voice message ready to send! 🎤
                </p>
              )}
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
    if (isSubmitting || isRecording) return false;
    
    switch (quest.completionType) {
      case 'text':
        return completionData && completionData.trim().length > 0;
      case 'photo':
      case 'audio':
        return completionData && (completionData instanceof File || typeof completionData === 'object');
      case 'choice':
      case 'action':
        return !!completionData;
      default:
        return !!completionData;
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