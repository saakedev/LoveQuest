/**
 * Quest Generation System Test
 * Validates that the new quest generation pipeline works correctly
 */

import { generatePersonalizedQuest, generateQuestBatch, generateEmotionalQuest } from '../utils/questGenerator';

// Test basic quest generation
console.log('🧪 Testing Quest Generation System...\n');

// Test 1: Generate a basic personalized quest
console.log('Test 1: Basic Quest Generation');
const basicQuest = generatePersonalizedQuest();
console.log(`✅ Generated quest: "${basicQuest.title}"`);
console.log(`   Category: ${basicQuest.category}`);
console.log(`   Personality Match: ${Math.round(basicQuest.personalityMatchScore * 100)}%`);
console.log(`   Coins: ${basicQuest.baseCoins}`);
console.log(`   Description: ${basicQuest.description.substring(0, 100)}...`);
console.log('');

// Test 2: Generate quest for specific emotional state
console.log('Test 2: Emotional Quest Generation');
const anxiousQuest = generateEmotionalQuest('anxious');
console.log(`✅ Generated anxious quest: "${anxiousQuest.title}"`);
console.log(`   Category: ${anxiousQuest.category}`);
console.log(`   Completion Type: ${anxiousQuest.completionType}`);
console.log('');

const happyQuest = generateEmotionalQuest('happy');
console.log(`✅ Generated happy quest: "${happyQuest.title}"`);
console.log(`   Category: ${happyQuest.category}`);
console.log(`   Completion Type: ${happyQuest.completionType}`);
console.log('');

// Test 3: Generate quest batch
console.log('Test 3: Quest Batch Generation');
const questBatch = generateQuestBatch(3);
console.log(`✅ Generated ${questBatch.length} quests:`);
questBatch.forEach((quest, index) => {
  console.log(`   ${index + 1}. "${quest.title}" (${quest.category})`);
});
console.log('');

// Test 4: Validate quest structure
console.log('Test 4: Quest Structure Validation');
const testQuest = generatePersonalizedQuest({ category: 'daily_connection' });

const requiredFields = [
  'id', 'title', 'description', 'question', 'hints', 'category',
  'type', 'difficulty', 'baseCoins', 'personalityMatchScore',
  'completionType', 'unlockDate', 'expireDate', 'status'
];

const missingFields = requiredFields.filter(field => !(field in testQuest));
if (missingFields.length === 0) {
  console.log('✅ All required fields present');
} else {
  console.log(`❌ Missing fields: ${missingFields.join(', ')}`);
}

// Test 5: Validate owner's voice integration
console.log('Test 5: Owner\'s Voice Integration');
const voiceQuest = generatePersonalizedQuest({ category: 'daily_connection' });
const hasNickname = voiceQuest.description.includes('sweetheart') || 
                   voiceQuest.description.includes('princess') ||
                   voiceQuest.description.includes('beauty') ||
                   voiceQuest.description.includes('bunny') ||
                   voiceQuest.description.includes('angel');

if (hasNickname) {
  console.log('✅ Owner\'s voice nicknames detected');
} else {
  console.log('⚠️  No nicknames detected in quest description');
}

const hasPersonalTone = voiceQuest.description.includes('my ') || 
                       voiceQuest.description.includes('I ') ||
                       voiceQuest.description.includes('you');

if (hasPersonalTone) {
  console.log('✅ Personal tone detected');
} else {
  console.log('⚠️  Generic tone detected');
}

console.log('\n🎉 Quest Generation System Test Complete!');

export { basicQuest, anxiousQuest, happyQuest, questBatch };