// Quick localStorage checker - paste this into browser console
console.log('🔍 CHECKING QUEST SUBMISSIONS IN LOCALSTORAGE...\n');

// Get all quest-related keys
const questKeys = Object.keys(localStorage).filter(key => 
  key.startsWith('quest_') || key.includes('quest')
);

console.log(`📊 Found ${questKeys.length} quest-related items:`);
questKeys.forEach(key => {
  console.log(`  📝 ${key}`);
});

// Check specific quest submissions
const submissionKeys = questKeys.filter(key => key.startsWith('quest_submission_'));
console.log(`\n📋 Quest Submissions: ${submissionKeys.length}`);

submissionKeys.forEach(key => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    console.log(`\n✅ ${key}:`);
    console.log(`   Quest ID: ${data.questId}`);
    console.log(`   Text Response: ${data.textResponse ? 'YES (' + data.textResponse.length + ' chars)' : 'NO'}`);
    console.log(`   Uploaded Files: ${data.uploadedFiles ? data.uploadedFiles.length : 0}`);
    console.log(`   Local Files: ${data.localFiles ? data.localFiles.length : 0}`);
    console.log(`   Submitted: ${data.submittedAt}`);
  } catch (error) {
    console.log(`❌ Failed to parse ${key}:`, error);
  }
});

// Check for base64 file fallbacks
const fileKeys = questKeys.filter(key => key.startsWith('quest_files_'));
console.log(`\n📁 File Fallbacks: ${fileKeys.length}`);

fileKeys.forEach(key => {
  try {
    const files = JSON.parse(localStorage.getItem(key));
    console.log(`\n💾 ${key}:`);
    console.log(`   Files: ${files.length}`);
    files.forEach((file, index) => {
      console.log(`     ${index + 1}. ${file.name} (${file.size} bytes, ${file.type})`);
    });
  } catch (error) {
    console.log(`❌ Failed to parse ${key}:`, error);
  }
});

// Check current quest in progress
const currentQuestKey = questKeys.find(key => key.startsWith('quest_quest_'));
if (currentQuestKey) {
  try {
    const quest = JSON.parse(localStorage.getItem(currentQuestKey));
    console.log(`\n🎯 Current Quest: ${quest.title}`);
    console.log(`   ID: ${quest.id}`);
    console.log(`   Coins: ${quest.base_coins}`);
  } catch (error) {
    console.log('❌ Failed to parse current quest');
  }
}

console.log('\n✅ Check complete! Copy this output to share with developer.');