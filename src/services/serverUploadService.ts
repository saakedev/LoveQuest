import { getFunctions, httpsCallable } from 'firebase/functions';
import { initializeApp } from 'firebase/app';
import { UserProfile } from '@/components/ProfileAuth';

const firebaseConfig = {
  apiKey: "AIzaSyBvOsrGai3_Hbmq4cOHiGgLJzMgEOHyLiA",
  authDomain: "lovequestkat.firebaseapp.com",
  projectId: "lovequestkat",
  storageBucket: "lovequestkat.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

const app = initializeApp(firebaseConfig);
const functions = getFunctions(app);

export interface ServerUploadResult {
  success: boolean;
  url: string;
  path: string;
  fileName: string;
  size: number;
  type: string;
  uploadedAt: string;
  requestId: string;
}

export class ServerUploadService {
  private profile: UserProfile;

  constructor(profile: UserProfile) {
    this.profile = profile;
  }

  // Upload quest response using server-side function (bypasses CORS)
  async uploadQuestResponse(
    questId: string, 
    file: File | Blob, 
    responseText?: string
  ): Promise<ServerUploadResult> {
    console.log('🔄 Starting server-side upload:', { 
      questId, 
      fileName: file instanceof File ? file.name : 'blob', 
      fileSize: file.size,
      fileType: file.type
    });
    
    try {
      // Convert file to base64
      const fileData = await this.fileToBase64(file);
      const fileName = file instanceof File ? file.name : `${questId}_${Date.now()}.jpg`;
      
      console.log('📦 File converted to base64:', {
        fileName,
        fileType: file.type,
        base64Length: fileData.length
      });
      
      // Call server-side upload function
      const uploadFunction = httpsCallable(functions, 'uploadQuestResponse');
      const result = await uploadFunction({
        questId,
        fileData,
        fileName,
        fileType: file.type,
        responseText,
        userProfile: this.profile
      });
      
      const uploadResult = result.data as ServerUploadResult;
      
      console.log('✅ Server-side upload successful:', {
        questId,
        fileName: uploadResult.fileName,
        url: uploadResult.url.substring(0, 100) + '...',
        size: uploadResult.size,
        requestId: uploadResult.requestId
      });
      
      return uploadResult;
      
    } catch (error) {
      console.error('❌ Server-side upload failed:', error);
      
      // Provide more specific error information
      if (error instanceof Error) {
        if (error.message.includes('permission')) {
          throw new Error('Permission denied: Check Firebase Functions permissions');
        } else if (error.message.includes('network')) {
          throw new Error('Network error: Please check your internet connection');
        } else if (error.message.includes('quota')) {
          throw new Error('Upload quota exceeded: Please try again later');
        }
      }
      
      throw new Error(`Server upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Upload multiple files using server-side function
  async uploadMultipleFiles(
    questId: string,
    files: File[],
    responseText?: string
  ): Promise<ServerUploadResult[]> {
    console.log('🔄 Starting multiple file upload:', {
      questId,
      fileCount: files.length,
      totalSize: files.reduce((sum, f) => sum + f.size, 0)
    });
    
    const uploadPromises = files.map((file, index) => {
      console.log(`📁 Uploading file ${index + 1}/${files.length}:`, {
        fileName: file.name,
        size: file.size,
        type: file.type
      });
      
      return this.uploadQuestResponse(questId, file, index === 0 ? responseText : undefined);
    });
    
    const results = await Promise.all(uploadPromises);
    
    console.log('✅ Multiple file upload complete:', {
      questId,
      uploadedCount: results.length,
      successCount: results.filter(r => r.success).length
    });
    
    return results;
  }

  // Convert file to base64 string
  private async fileToBase64(file: File | Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to convert file to base64'));
      };
      
      reader.readAsDataURL(file);
    });
  }

  // Test upload functionality
  async testUpload(): Promise<boolean> {
    try {
      console.log('🧪 Testing server-side upload...');
      
      // Create a small test file
      const testData = 'Test upload data for LoveQuest';
      const testBlob = new Blob([testData], { type: 'text/plain' });
      
      const result = await this.uploadQuestResponse(
        'test_upload_' + Date.now(),
        testBlob,
        'Test upload from client'
      );
      
      console.log('✅ Upload test successful:', result);
      return true;
      
    } catch (error) {
      console.error('❌ Upload test failed:', error);
      return false;
    }
  }
}

// Global server upload service instance
let serverUploadService: ServerUploadService | null = null;

export const initializeServerUploadService = (profile: UserProfile) => {
  serverUploadService = new ServerUploadService(profile);
};

export const getServerUploadService = (): ServerUploadService | null => {
  return serverUploadService;
};

// Utility function to check if server upload is available
export const isServerUploadAvailable = async (): Promise<boolean> => {
  try {
    const functions = getFunctions();
    const testFunction = httpsCallable(functions, 'healthCheck');
    await testFunction();
    return true;
  } catch (error) {
    console.warn('Server upload not available:', error);
    return false;
  }
};