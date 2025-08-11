/**
 * Universal Quest Input Component
 * Handles text, image, PDF, audio, and video submissions
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Upload, FileText, Image, Video, Mic, X, Check } from 'lucide-react';
import { logger } from '@/utils/logger';

interface UniversalQuestInputProps {
  questId: string;
  questTitle: string;
  onSubmit: (submission: QuestSubmission) => void;
  onCancel: () => void;
}

interface QuestSubmission {
  type: 'text' | 'image' | 'pdf' | 'audio' | 'video';
  content: string | File;
  metadata?: any;
}

export const UniversalQuestInput: React.FC<UniversalQuestInputProps> = ({
  questId,
  questTitle,
  onSubmit,
  onCancel
}) => {
  const [submissionType, setSubmissionType] = useState<'text' | 'file'>('text');
  const [textContent, setTextContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      logger.warn('QUEST_INPUT', 'File too large', { fileSize: file.size, maxSize });
      return;
    }

    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf',
      'audio/mpeg', 'audio/wav', 'audio/ogg',
      'video/mp4', 'video/webm', 'video/ogg'
    ];

    if (!allowedTypes.includes(file.type)) {
      logger.warn('QUEST_INPUT', 'File type not allowed', { fileType: file.type });
      return;
    }

    setSelectedFile(file);
    setSubmissionType('file');
    
    logger.userAction('File Selected', 'UniversalQuestInput', {
      questId,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size
    });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      let submission: QuestSubmission;
      
      if (submissionType === 'text') {
        if (!textContent.trim()) {
          logger.warn('QUEST_INPUT', 'Empty text submission attempted');
          return;
        }
        
        submission = {
          type: 'text',
          content: textContent.trim(),
          metadata: { wordCount: textContent.trim().split(' ').length }
        };
      } else {
        if (!selectedFile) {
          logger.warn('QUEST_INPUT', 'No file selected for submission');
          return;
        }
        
        const fileType = selectedFile.type.startsWith('image/') ? 'image' :
                        selectedFile.type === 'application/pdf' ? 'pdf' :
                        selectedFile.type.startsWith('audio/') ? 'audio' :
                        selectedFile.type.startsWith('video/') ? 'video' : 'image';
        
        submission = {
          type: fileType as any,
          content: selectedFile,
          metadata: {
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            fileType: selectedFile.type
          }
        };
      }
      
      logger.userAction('Quest Submission', 'UniversalQuestInput', {
        questId,
        submissionType: submission.type,
        hasContent: !!submission.content,
        metadata: submission.metadata
      });
      
      onSubmit(submission);
    } catch (error) {
      logger.error('QUEST_INPUT', 'Submission failed', error as Error, { questId });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return <Image size={20} />;
    if (file.type === 'application/pdf') return <FileText size={20} />;
    if (file.type.startsWith('audio/')) return <Mic size={20} />;
    if (file.type.startsWith('video/')) return <Video size={20} />;
    return <Upload size={20} />;
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Complete Quest</h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Quest Title */}
        <div className="bg-pink-50 rounded-xl p-4 mb-6 border border-pink-200/50">
          <h3 className="font-semibold text-pink-800 mb-2">{questTitle}</h3>
          <p className="text-pink-600 text-sm">Share your response using text or upload a file</p>
        </div>

        {/* Input Type Selector */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setSubmissionType('text')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
              submissionType === 'text'
                ? 'bg-pink-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FileText size={18} />
            Text Response
          </button>
          <button
            onClick={() => setSubmissionType('file')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
              submissionType === 'file'
                ? 'bg-pink-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Upload size={18} />
            Upload File
          </button>
        </div>

        {/* Text Input */}
        {submissionType === 'text' && (
          <div className="mb-6">
            <textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Share your thoughts, feelings, or response to this quest..."
              className="w-full h-32 p-4 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
            <div className="text-right text-sm text-gray-500 mt-2">
              {textContent.trim().split(' ').filter(word => word).length} words
            </div>
          </div>
        )}

        {/* File Upload */}
        {submissionType === 'file' && (
          <div className="mb-6">
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                dragActive
                  ? 'border-pink-500 bg-pink-50'
                  : 'border-gray-300 hover:border-pink-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  {getFileIcon(selectedFile)}
                  <div>
                    <p className="font-medium text-gray-800">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="p-1 hover:bg-gray-100 rounded-full"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div>
                  <Upload size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-medium text-gray-700 mb-2">
                    Drop files here or click to browse
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Supports images, PDFs, audio, and video files (max 10MB)
                  </p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-pink-500 text-white px-6 py-2 rounded-xl hover:bg-pink-600 transition-colors"
                  >
                    Choose File
                  </button>
                </div>
              )}
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*,application/pdf,audio/*,video/*"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />
          </div>
        )}

        {/* Submit Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || (submissionType === 'text' && !textContent.trim()) || (submissionType === 'file' && !selectedFile)}
            className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Check size={20} />
                Submit Quest
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};