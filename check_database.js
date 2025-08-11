const admin = require('firebase-admin');
const fs = require('fs');

// Initialize Firebase Admin
const serviceAccount = {
  "type": "service_account",
  "project_id": "lovequestkat",
  "private_key_id": "your_private_key_id",
  "private_key": "-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@lovequestkat.iam.gserviceaccount.com",
  "client_id": "your_client_id",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs/firebase-adminsdk-xxxxx%40lovequestkat.iam.gserviceaccount.com"
};

try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://lovequestkat-default-rtdb.firebaseio.com/",
    storageBucket: "lovequestkat.appspot.com"
  });
  console.log('✅ Firebase Admin initialized');
} catch (error) {
  console.log('❌ Firebase Admin initialization failed:', error.message);
  console.log('📝 Using alternative method to check storage...');
}

async function checkQuestSubmissions() {
  console.log('\n🔍 CHECKING QUEST SUBMISSIONS IN DATABASE...\n');
  
  try {
    // Check Firestore for quest submissions
    const db = admin.firestore();
    
    // Check quest_submissions collection
    const questSubmissions = await db.collection('quest_submissions').get();
    console.log(`📋 Quest Submissions Collection: ${questSubmissions.size} documents`);
    
    if (questSubmissions.size > 0) {
      questSubmissions.forEach(doc => {
        const data = doc.data();
        console.log(`\n📝 Submission ID: ${doc.id}`);
        console.log(`   Quest ID: ${data.questId || 'N/A'}`);
        console.log(`   User: ${data.userId || data.userName || 'N/A'}`);
        console.log(`   Submitted: ${data.submittedAt || data.timestamp || 'N/A'}`);
        console.log(`   Text Response: ${data.textResponse ? 'YES' : 'NO'}`);
        console.log(`   Files: ${data.uploadedFiles ? data.uploadedFiles.length : 0}`);
      });
    }
    
    // Check user_responses collection
    const userResponses = await db.collection('user_responses').get();
    console.log(`\n👤 User Responses Collection: ${userResponses.size} documents`);
    
    if (userResponses.size > 0) {
      userResponses.forEach(doc => {
        const data = doc.data();
        console.log(`\n📝 Response ID: ${doc.id}`);
        console.log(`   Quest: ${data.questId || 'N/A'}`);
        console.log(`   Response: ${data.response ? data.response.substring(0, 100) + '...' : 'N/A'}`);
      });
    }
    
    // Check kat_responses collection (intimate mode)
    const katResponses = await db.collection('kat_responses').get();
    console.log(`\n💕 Kat Responses Collection: ${katResponses.size} documents`);
    
    if (katResponses.size > 0) {
      katResponses.forEach(doc => {
        const data = doc.data();
        console.log(`\n📝 Kat Response ID: ${doc.id}`);
        console.log(`   Quest: ${data.questId || 'N/A'}`);
        console.log(`   Date: ${data.createdAt || data.timestamp || 'N/A'}`);
        console.log(`   Has Response: ${data.textResponse ? 'YES' : 'NO'}`);
      });
    }
    
  } catch (error) {
    console.log('❌ Firestore check failed:', error.message);
  }
}

async function checkFirebaseStorage() {
  console.log('\n📁 CHECKING FIREBASE STORAGE...\n');
  
  try {
    const bucket = admin.storage().bucket();
    
    // Check kat_responses folder
    const [katFiles] = await bucket.getFiles({ prefix: 'kat_responses/' });
    console.log(`💕 Kat Responses Storage: ${katFiles.length} files`);
    
    if (katFiles.length > 0) {
      console.log('\n📂 Recent files in kat_responses:');
      katFiles.slice(-5).forEach(file => {
        console.log(`   📄 ${file.name} (${file.metadata.size} bytes)`);
        console.log(`      Created: ${file.metadata.timeCreated}`);
      });
    }
    
    // Check guest_responses folder
    const [guestFiles] = await bucket.getFiles({ prefix: 'guest_responses/' });
    console.log(`\n👤 Guest Responses Storage: ${guestFiles.length} files`);
    
    if (guestFiles.length > 0) {
      console.log('\n📂 Recent files in guest_responses:');
      guestFiles.slice(-5).forEach(file => {
        console.log(`   📄 ${file.name} (${file.metadata.size} bytes)`);
        console.log(`      Created: ${file.metadata.timeCreated}`);
      });
    }
    
  } catch (error) {
    console.log('❌ Storage check failed:', error.message);
  }
}

async function checkRealtimeDatabase() {
  console.log('\n🔥 CHECKING REALTIME DATABASE...\n');
  
  try {
    const db = admin.database();
    
    // Check quest submissions
    const questSubmissionsRef = db.ref('quest_submissions');
    const questSubmissionsSnapshot = await questSubmissionsRef.once('value');
    const questSubmissionsData = questSubmissionsSnapshot.val();
    
    if (questSubmissionsData) {
      const count = Object.keys(questSubmissionsData).length;
      console.log(`📋 Quest Submissions in Realtime DB: ${count} entries`);
      
      Object.entries(questSubmissionsData).slice(-3).forEach(([key, data]) => {
        console.log(`\n📝 Submission: ${key}`);
        console.log(`   Quest: ${data.questId || 'N/A'}`);
        console.log(`   User: ${data.userId || 'N/A'}`);
        console.log(`   Date: ${data.submittedAt || 'N/A'}`);
      });
    } else {
      console.log('📋 No quest submissions found in Realtime DB');
    }
    
    // Check user responses
    const userResponsesRef = db.ref('user_responses');
    const userResponsesSnapshot = await userResponsesRef.once('value');
    const userResponsesData = userResponsesSnapshot.val();
    
    if (userResponsesData) {
      const count = Object.keys(userResponsesData).length;
      console.log(`\n👤 User Responses in Realtime DB: ${count} entries`);
    } else {
      console.log('\n👤 No user responses found in Realtime DB');
    }
    
  } catch (error) {
    console.log('❌ Realtime Database check failed:', error.message);
  }
}

async function main() {
  console.log('🎯 LOVEQUEST DATABASE VERIFICATION');
  console.log('==================================');
  
  await checkQuestSubmissions();
  await checkFirebaseStorage();
  await checkRealtimeDatabase();
  
  console.log('\n✅ Database check complete!');
  console.log('\n📊 SUMMARY:');
  console.log('- Check the numbers above to see if quest submissions are being saved');
  console.log('- Look for recent timestamps to verify new submissions');
  console.log('- Files in storage indicate successful file uploads');
  
  process.exit(0);
}

// Run the check
main().catch(error => {
  console.error('❌ Database check failed:', error);
  process.exit(1);
});