import { getFunctions, httpsCallable } from 'firebase/functions';
import { getFirestore, collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import app from '@/lib/firebase';
import { logger } from '@/utils/logger';

const functions = getFunctions(app);
const db = getFirestore(app);
const storage = getStorage(app);

export interface QuestSubmission {
  id?: string;
  questId: string;
  questTitle: string;
  questType: 'daily' | 'weekly' | 'special_event';
  userAnswer: string;
  submissionType: 'text' | 'photo' | 'audio' | 'mixed';
  files?: QuestFile[];
  submittedAt: Date;
  indonesiaTime: string;
  userProfile: {
    name: string;
    deviceInfo?: any;
    sessionId?: string;
  };
  analysis?: {
    score: number;
    feedback: string;
    coinsAwarded: number;
    isValid: boolean;
  };
  status: 'submitted' | 'analyzed' | 'approved' | 'rejected';
}

export interface QuestFile {
  fileName: string;
  fileType: string;
  fileSize: number;
  downloadUrl: string;
  storagePath: string;
  uploadedAt: Date;
}

export class QuestSubmissionService {
  
  /**
   * Submit a quest response with proper server storage
   */
  async submitQuestResponse(
    questId: string,
    questTitle: string,
    questType: 'daily' | 'weekly' | 'special_event',
    userAnswer: string,
    files?: File[]
  ): Promise<{ success: boolean; submissionId?: string; error?: string }> {
    
    const operationId = logger.performanceStart('submitQuestResponse', { 
      questId, 
      questType, 
      hasFiles: !!files?.length 
    });
    
    try {
      logger.info('QUEST_SUBMISSION', 'Starting quest submission', {
        questId,
        questTitle,
        questType,
        answerLength: userAnswer.length,
        fileCount: files?.length || 0
      });

      // Upload files to Firebase Storage if provided
      let uploadedFiles: QuestFile[] = [];
      if (files && files.length > 0) {
        uploadedFiles = await this.uploadQuestFiles(questId, files);
      }

      // Get Indonesia time
      const now = new Date();
      const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));

      // Create submission document
      const submission: Omit<QuestSubmission, 'id'> = {
        questId,
        questTitle,
        questType,
        userAnswer,
        submissionType: files?.length ? 'mixed' : 'text',
        files: uploadedFiles,
        submittedAt: now,
        indonesiaTime: indonesiaTime.toISOString(),
        userProfile: {
          name: 'Kat',
          deviceInfo: this.getDeviceInfo(),
          sessionId: this.getSessionId()
        },
        status: 'submitted'
      };

      // Store in Firestore
      const docRef = await addDoc(collection(db, 'quest_submissions'), {
        ...submission,
        submittedAt: serverTimestamp()
      });

      logger.info('QUEST_SUBMISSION', 'Quest submission stored successfully', {
        submissionId: docRef.id,
        questId,
        questTitle,
        fileCount: uploadedFiles.length
      });

      // Call cloud function for analysis (async)
      this.analyzeSubmissionAsync(docRef.id, submission);

      logger.performanceEnd(operationId, 'submitQuestResponse', {
        success: true,
        submissionId: docRef.id
      });

      return { success: true, submissionId: docRef.id };

    } catch (error) {
      logger.error('QUEST_SUBMISSION', 'Failed to submit quest response', error as Error, {
        questId,
        questType
      });

      logger.performanceEnd(operationId, 'submitQuestResponse', {
        success: false,
        error: (error as Error).message
      });

      return { 
        success: false, 
        error: `Submission failed: ${(error as Error).message}` 
      };
    }
  }

  /**
   * Upload quest files to Firebase Storage
   */
  private async uploadQuestFiles(questId: string, files: File[]): Promise<QuestFile[]> {
    const uploadPromises = files.map(async (file, index) => {
      const fileName = `${questId}_${Date.now()}_${index}_${file.name}`;
      const storagePath = `quest_submissions/${questId}/${fileName}`;
      const storageRef = ref(storage, storagePath);

      logger.info('QUEST_SUBMISSION', 'Uploading file', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        storagePath
      });

      // Upload file
      const snapshot = await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(snapshot.ref);

      const questFile: QuestFile = {
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        downloadUrl,
        storagePath,
        uploadedAt: new Date()
      };

      logger.info('QUEST_SUBMISSION', 'File uploaded successfully', {
        fileName: file.name,
        downloadUrl: downloadUrl.substring(0, 100) + '...',
        fileSize: file.size
      });

      return questFile;
    });

    return Promise.all(uploadPromises);
  }

  /**
   * Analyze submission using cloud function (async)
   */
  private async analyzeSubmissionAsync(submissionId: string, submission: Omit<QuestSubmission, 'id'>) {
    try {
      const analyzeSubmission = httpsCallable(functions, 'analyzeQuestSubmission');
      
      logger.info('QUEST_SUBMISSION', 'Starting async analysis', {
        submissionId,
        questId: submission.questId
      });

      // This runs in the background
      analyzeSubmission({
        submissionId,
        questId: submission.questId,
        questTitle: submission.questTitle,
        userAnswer: submission.userAnswer,
        submissionType: submission.submissionType
      }).then((result) => {
        logger.info('QUEST_SUBMISSION', 'Analysis completed', {
          submissionId,
          result: result.data
        });
      }).catch((error) => {
        logger.error('QUEST_SUBMISSION', 'Analysis failed', error, {
          submissionId
        });
      });

    } catch (error) {
      logger.error('QUEST_SUBMISSION', 'Failed to start analysis', error as Error, {
        submissionId
      });
    }
  }

  /**
   * Get user's quest submissions
   */
  async getUserSubmissions(limit: number = 50): Promise<QuestSubmission[]> {
    try {
      const q = query(
        collection(db, 'quest_submissions'),
        where('userProfile.name', '==', 'Kat')
      );

      const querySnapshot = await getDocs(q);
      const submissions: QuestSubmission[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        submissions.push({
          id: doc.id,
          ...data,
          submittedAt: data.submittedAt?.toDate() || new Date(),
        } as QuestSubmission);
      });

      // Sort by submission date (newest first)
      submissions.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());

      logger.info('QUEST_SUBMISSION', 'Retrieved user submissions', {
        count: submissions.length,
        limit
      });

      return submissions.slice(0, limit);

    } catch (error) {
      logger.error('QUEST_SUBMISSION', 'Failed to get user submissions', error as Error);
      return [];
    }
  }

  /**
   * Check if quest submission system is working
   */
  async testSubmissionSystem(): Promise<boolean> {
    try {
      logger.info('QUEST_SUBMISSION', 'Testing submission system...');

      const testSubmission = await this.submitQuestResponse(
        'test_' + Date.now(),
        'Test Quest',
        'daily',
        'This is a test submission to verify the system is working properly.'
      );

      logger.info('QUEST_SUBMISSION', 'Submission system test result', testSubmission);
      return testSubmission.success;

    } catch (error) {
      logger.error('QUEST_SUBMISSION', 'Submission system test failed', error as Error);
      return false;
    }
  }

  /**
   * Get device information for tracking
   */
  private getDeviceInfo() {
    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get session ID from localStorage or generate new one
   */
  private getSessionId(): string {
    let sessionId = localStorage.getItem('lovequest_session_id');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('lovequest_session_id', sessionId);
    }
    return sessionId;
  }
}

// Global instance
export const questSubmissionService = new QuestSubmissionService();

// Utility function to check if submission system is available
export const isSubmissionSystemAvailable = async (): Promise<boolean> => {
  try {
    // Test Firestore connection
    const testQuery = query(collection(db, 'quest_submissions'));
    await getDocs(testQuery);
    return true;
  } catch (error) {
    logger.warn('QUEST_SUBMISSION', 'Submission system not available', error as Error);
    return false;
  }
};