import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Eye, FileText, Image, Video, Download, Trash2 } from 'lucide-react';

interface QuestSubmission {
  questId: string;
  textResponse: string;
  uploadedFiles: Array<{
    url: string;
    filename: string;
    size: number;
    type: string;
    uploadedAt: string;
  }>;
  localFiles: Array<{
    name: string;
    size: number;
    type: string;
    lastModified: number;
  }>;
  submittedAt: string;
}

const QuestSubmissionViewer = () => {
  const [submissions, setSubmissions] = useState<QuestSubmission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<QuestSubmission | null>(null);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = () => {
    const allSubmissions: QuestSubmission[] = [];
    
    // Check localStorage for quest submissions
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('quest_submission_')) {
        try {
          const submissionData = localStorage.getItem(key);
          if (submissionData) {
            const submission = JSON.parse(submissionData);
            allSubmissions.push(submission);
          }
        } catch (error) {
          console.error('Failed to parse submission:', key, error);
        }
      }
    }
    
    // Sort by submission date (newest first)
    allSubmissions.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    setSubmissions(allSubmissions);
  };

  const clearAllSubmissions = () => {
    if (confirm('Are you sure you want to clear all quest submissions? This cannot be undone.')) {
      // Remove all quest submission keys
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('quest_submission_')) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      setSubmissions([]);
      setSelectedSubmission(null);
      alert('All quest submissions cleared!');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image size={16} className="text-blue-500" />;
    if (type.startsWith('video/')) return <Video size={16} className="text-purple-500" />;
    return <FileText size={16} className="text-gray-500" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-playfair text-4xl font-bold text-pink-800 mb-2">
            Quest Submissions Viewer
          </h1>
          <p className="text-pink-600">
            Check stored quest answers and submissions
          </p>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-pink-700">
            <span className="font-semibold">{submissions.length}</span> submissions found
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadSubmissions}
              className="bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition-colors"
            >
              Refresh
            </button>
            <button
              onClick={clearAllSubmissions}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
            >
              <Trash2 size={16} />
              Clear All
            </button>
          </div>
        </div>

        {submissions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-pink-800 mb-2">No Submissions Found</h3>
            <p className="text-pink-600">Complete some quests to see submissions here!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Submissions List */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-pink-800 mb-4">All Submissions</h2>
              {submissions.map((submission, index) => (
                <motion.div
                  key={submission.questId + submission.submittedAt}
                  className={`bg-white rounded-xl p-4 shadow-lg border-2 cursor-pointer transition-all ${
                    selectedSubmission === submission 
                      ? 'border-pink-400 bg-pink-50' 
                      : 'border-pink-200 hover:border-pink-300'
                  }`}
                  onClick={() => setSelectedSubmission(submission)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Eye size={16} className="text-pink-500" />
                      <span className="font-semibold text-pink-800">
                        Quest #{index + 1}
                      </span>
                    </div>
                    <span className="text-xs text-pink-600">
                      {new Date(submission.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="text-sm text-pink-700 mb-2">
                    <strong>Quest ID:</strong> {submission.questId}
                  </div>
                  
                  <div className="text-sm text-pink-600">
                    {submission.textResponse ? (
                      <div className="mb-1">
                        <strong>Text:</strong> {submission.textResponse.substring(0, 100)}
                        {submission.textResponse.length > 100 && '...'}
                      </div>
                    ) : (
                      <div className="text-gray-500 mb-1">No text response</div>
                    )}
                    
                    {submission.uploadedFiles.length > 0 && (
                      <div className="flex items-center gap-1 text-blue-600">
                        <FileText size={12} />
                        {submission.uploadedFiles.length} uploaded file(s)
                      </div>
                    )}
                    
                    {submission.localFiles.length > 0 && (
                      <div className="flex items-center gap-1 text-purple-600">
                        <FileText size={12} />
                        {submission.localFiles.length} local file(s)
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Submission Details */}
            <div className="sticky top-4">
              {selectedSubmission ? (
                <div className="bg-white rounded-xl p-6 shadow-lg border border-pink-200">
                  <h2 className="text-xl font-semibold text-pink-800 mb-4">Submission Details</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-pink-700 mb-1">Quest ID</label>
                      <div className="bg-pink-50 p-2 rounded border text-sm font-mono">
                        {selectedSubmission.questId}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-pink-700 mb-1">Submitted At</label>
                      <div className="bg-pink-50 p-2 rounded border text-sm">
                        {new Date(selectedSubmission.submittedAt).toLocaleString()}
                      </div>
                    </div>
                    
                    {selectedSubmission.textResponse && (
                      <div>
                        <label className="block text-sm font-medium text-pink-700 mb-1">Text Response</label>
                        <div className="bg-pink-50 p-3 rounded border text-sm max-h-32 overflow-y-auto">
                          {selectedSubmission.textResponse}
                        </div>
                      </div>
                    )}
                    
                    {selectedSubmission.uploadedFiles.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-pink-700 mb-1">
                          Uploaded Files ({selectedSubmission.uploadedFiles.length})
                        </label>
                        <div className="space-y-2">
                          {selectedSubmission.uploadedFiles.map((file, index) => (
                            <div key={index} className="bg-blue-50 p-2 rounded border text-sm flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {getFileIcon(file.type)}
                                <span className="font-medium">{file.filename}</span>
                                <span className="text-gray-500">({formatFileSize(file.size)})</span>
                              </div>
                              <a
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Download size={16} />
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {selectedSubmission.localFiles.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-pink-700 mb-1">
                          Local Files ({selectedSubmission.localFiles.length})
                        </label>
                        <div className="space-y-2">
                          {selectedSubmission.localFiles.map((file, index) => (
                            <div key={index} className="bg-purple-50 p-2 rounded border text-sm flex items-center gap-2">
                              {getFileIcon(file.type)}
                              <span className="font-medium">{file.name}</span>
                              <span className="text-gray-500">({formatFileSize(file.size)})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl p-6 shadow-lg border border-pink-200 text-center">
                  <div className="text-4xl mb-4">👈</div>
                  <h3 className="text-lg font-semibold text-pink-800 mb-2">Select a Submission</h3>
                  <p className="text-pink-600">Click on a submission to view its details</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestSubmissionViewer;