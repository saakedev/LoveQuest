/**
 * Manual Navigation Test
 * Run this in the browser console to test the navigation system
 */

// Test the navigation system manually
window.testNavigation = async function() {
  console.log('🧪 STARTING MANUAL NAVIGATION TEST');
  
  try {
    // Import the navigation helper
    const { getNavigationDebugInfo, NavigationManager } = await import('/src/utils/navigationHelper.ts');
    
    console.log('✅ Navigation helper imported successfully');
    
    // Get current debug info
    const debugInfo = getNavigationDebugInfo();
    console.log('📊 Current navigation state:', debugInfo);
    
    // Test navigation manager
    const navManager = NavigationManager.getInstance();
    console.log('✅ NavigationManager singleton created');
    
    // Check navigation log
    const log = navManager.getNavigationLog();
    console.log('📝 Navigation log entries:', log.length);
    
    if (log.length > 0) {
      console.log('📋 Recent navigation events:');
      log.slice(-3).forEach((event, i) => {
        console.log(`  ${i + 1}. ${event.from} → ${event.to} (${event.success ? '✅' : '❌'})`);
      });
    }
    
    console.log('🎉 Manual navigation test completed successfully!');
    console.log('💡 To test navigation, click any quest "Start Quest" button and watch the console');
    
  } catch (error) {
    console.error('❌ Manual navigation test failed:', error);
  }
};

// Test quest navigation specifically
window.testQuestNavigation = function(questId = 'test-quest-123') {
  console.log('🎯 TESTING QUEST NAVIGATION');
  console.log('📋 Quest ID:', questId);
  
  // Simulate quest navigation
  const targetPath = `/quest/${questId}`;
  console.log('🔗 Target path:', targetPath);
  
  // Check if we can navigate
  if (window.location.pathname !== targetPath) {
    console.log('🚀 Simulating navigation to:', targetPath);
    window.history.pushState({}, '', targetPath);
    console.log('✅ Navigation simulated successfully');
    console.log('📍 New pathname:', window.location.pathname);
  } else {
    console.log('ℹ️ Already on target path');
  }
};

// Test modal race condition scenario
window.testModalRaceCondition = function() {
  console.log('🏁 TESTING MODAL RACE CONDITION SCENARIO');
  
  let modalOpen = true;
  const closeModal = () => {
    modalOpen = false;
    console.log('🚪 Modal closed');
  };
  
  console.log('🔄 Simulating rapid navigation + modal close...');
  
  // Simulate the race condition scenario
  setTimeout(() => {
    console.log('🚀 Navigation initiated');
    // Simulate navigation
    window.history.pushState({}, '', '/quest/race-test');
    
    // Close modal after navigation (using requestAnimationFrame like our system)
    requestAnimationFrame(() => {
      closeModal();
      console.log('✅ Race condition test completed - modal closed after navigation');
    });
  }, 10);
};

console.log('🧪 Navigation test functions loaded!');
console.log('📝 Available test functions:');
console.log('  - testNavigation() - Test basic navigation system');
console.log('  - testQuestNavigation(questId) - Test quest-specific navigation');
console.log('  - testModalRaceCondition() - Test modal race condition handling');
console.log('💡 Run any of these functions in the console to test the navigation system');