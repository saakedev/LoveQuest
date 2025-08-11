import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL, listAll, deleteObject } from 'firebase/storage';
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
const storage = getStorage(app);

export interface UploadResult {
  url: string;
  path: string;
  filename: string;
  size: number;
  type: string;
  uploadedAt: Date;
}

export class FirebaseStorageService {
  private profile: UserProfile;

  constructor(profile: UserProfile) {
    this.profile = profile;
  }

  // Upload quest response (text, image, audio, video)
  async uploadQuestResponse(
    questId: string, 
    file: File | Blob, 
    responseText?: string
  ): Promise<UploadResult> {
    const timestamp = new Date().toISOString();
    const userFolder = this.profile.mode === 'intimate' ? 'kat_responses' : 'guest_responses';
    
    // Create unique filename
    const fileExtension = file instanceof File ? file.name.split('.').pop() : 'txt';
    const filename = `${questId}_${timestamp}.${fileExtension}`;
    const storagePath = `${userFolder}/${this.profile.code}/${filename}`;
    
    try {
      // Upload file
      const storageRef = ref(storage, storagePath);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      // Also save metadata and text response if provided
      if (responseText) {
        const metadataPath = `${userFolder}/${this.profile.code}/metadata/${questId}_${timestamp}.json`;
        const metadata = {
          questId,
          responseText,
          uploadedAt: timestamp,
          fileUrl: downloadURL,
          filename,
          userProfile: this.profile.name
        };
        
        const metadataBlob = new Blob([JSON.stringify(metadata, null, 2)], { 
          type: 'application/json' 
        });
        const metadataRef = ref(storage, metadataPath);
        await uploadBytes(metadataRef, metadataBlob);
      }
      
      return {
        url: downloadURL,
        path: storagePath,
        filename,
        size: snapshot.metadata.size || 0,
        type: snapshot.metadata.contentType || 'unknown',
        uploadedAt: new Date()
      };
    } catch (error) {
      console.error('Upload failed:', error);
      throw new Error('Failed to upload quest response');
    }
  }

  // Upload multiple files (for complex quest responses)
  async uploadMultipleFiles(
    questId: string,
    files: File[],
    responseText?: string
  ): Promise<UploadResult[]> {
    const uploadPromises = files.map(file => 
      this.uploadQuestResponse(questId, file, responseText)
    );
    
    return Promise.all(uploadPromises);
  }

  // Get all responses for a specific quest
  async getQuestResponses(questId: string): Promise<UploadResult[]> {
    const userFolder = this.profile.mode === 'intimate' ? 'kat_responses' : 'guest_responses';
    const folderPath = `${userFolder}/${this.profile.code}/`;
    
    try {
      const folderRef = ref(storage, folderPath);
      const result = await listAll(folderRef);
      
      const responses: UploadResult[] = [];
      
      for (const itemRef of result.items) {
        if (itemRef.name.startsWith(questId)) {
          const url = await getDownloadURL(itemRef);
          const metadata = await itemRef.getMetadata();
          
          responses.push({
            url,
            path: itemRef.fullPath,
            filename: itemRef.name,
            size: metadata.size || 0,
            type: metadata.contentType || 'unknown',
            uploadedAt: new Date(metadata.timeCreated || Date.now())
          });
        }
      }
      
      return responses.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
    } catch (error) {
      console.error('Failed to get quest responses:', error);
      return [];
    }
  }

  // Get all user responses (for profile overview)
  async getAllUserResponses(): Promise<UploadResult[]> {
    const userFolder = this.profile.mode === 'intimate' ? 'kat_responses' : 'guest_responses';
    const folderPath = `${userFolder}/${this.profile.code}/`;
    
    try {
      const folderRef = ref(storage, folderPath);
      const result = await listAll(folderRef);
      
      const responses: UploadResult[] = [];
      
      for (const itemRef of result.items) {
        // Skip metadata files
        if (itemRef.name.includes('metadata/')) continue;
        
        const url = await getDownloadURL(itemRef);
        const metadata = await itemRef.getMetadata();
        
        responses.push({
          url,
          path: itemRef.fullPath,
          filename: itemRef.name,
          size: metadata.size || 0,
          type: metadata.contentType || 'unknown',
          uploadedAt: new Date(metadata.timeCreated || Date.now())
        });
      }
      
      return responses.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
    } catch (error) {
      console.error('Failed to get user responses:', error);
      return [];
    }
  }

  // Delete a specific response
  async deleteResponse(path: string): Promise<boolean> {
    try {
      const fileRef = ref(storage, path);
      await deleteObject(fileRef);
      return true;
    } catch (error) {
      console.error('Failed to delete response:', error);
      return false;
    }
  }

  // Get storage usage stats
  async getStorageStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    byType: Record<string, number>;
  }> {
    const responses = await this.getAllUserResponses();
    
    const stats = {
      totalFiles: responses.length,
      totalSize: responses.reduce((sum, r) => sum + r.size, 0),
      byType: {} as Record<string, number>
    };
    
    responses.forEach(response => {
      const type = response.type.split('/')[0] || 'unknown';
      stats.byType[type] = (stats.byType[type] || 0) + 1;
    });
    
    return stats;
  }
}

// Global storage service instance
let storageService: FirebaseStorageService | null = null;

export const initializeStorageService = (profile: UserProfile) => {
  storageService = new FirebaseStorageService(profile);
};

export const getStorageService = (): FirebaseStorageService | null => {
  return storageService;
};