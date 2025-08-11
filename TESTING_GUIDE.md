# LoveQuest Testing & Monitoring Guide

## 🔍 Real-Time Logging & Monitoring

### Firebase Functions Logs (Backend)
```bash
# Watch all function logs in real-time
firebase functions:log

# Watch specific function logs
firebase functions:log --only generateQuest
firebase functions:log --only completeQuest

# Get recent logs
firebase functions:log --lines 50
```

### Browser Console Logs (Frontend)
Open browser DevTools (F12) and check Console tab for:
- Quest generation events
- File upload progress
- Completion celebrations
- Error messages
- Performance metrics

## 🧪 Testing Checklist

### 1. Quest Generation Testing
**URL**: https://lovequestkat.web.app/quests

**What to test**:
- [ ] Page loads without errors
- [ ] Quests display with Kat's nicknames (sweetheart, princess, beauty, etc.)
- [ ] Quest descriptions use owner's voice (personal, loving tone)
- [ ] Personality match scores show 85-100%
- [ ] Coin rewards are appropriate (15-50+ coins)

**Expected logs**:
```
QUEST_STORE: Quest generation started
QUEST_GENERATION: Generated quest with 95% personality match
KAT_ENGINE: AI quest generation successful
```

### 2. Universal Input System Testing
**Test each completion type**:

**Text Input**:
- [ ] Can type in text area
- [ ] Submit button enables when text entered
- [ ] Completion modal appears
- [ ] Coins awarded correctly

**Photo Upload**:
- [ ] Drag & drop works
- [ ] File browser opens
- [ ] Progress bar shows during upload
- [ ] Image preview appears
- [ ] File size validation (10MB limit)

**Audio Recording**:
- [ ] Microphone permission requested
- [ ] Recording starts/stops correctly
- [ ] Visual feedback during recording
- [ ] Audio file created successfully

**Expected logs**:
```
QUEST_COMPLETION: File upload started
QUEST_COMPLETION: Upload progress: 50%
QUEST_COMPLETION: File upload completed
QUEST_COMPLETION: Quest completed successfully
```

### 3. Completion Modal Testing
**What to test**:
- [ ] Modal appears after quest completion
- [ ] Shows for minimum 4 seconds
- [ ] "Click to dismiss" appears after 4s
- [ ] Manual dismiss works
- [ ] Auto-dismiss after 8s if not clicked
- [ ] Coin animation plays smoothly

**Expected behavior**:
- 0-4s: Modal visible, no dismiss option
- 4-8s: Modal visible, click to dismiss available
- 8s+: Auto-dismiss if not manually closed

### 4. Personality Voice Testing
**Check quest text for**:
- [ ] Uses Kat's nicknames (sweetheart, princess, beauty, bunny, angel, sunshine, kitten)
- [ ] Personal tone ("my beautiful princess", "I love hearing from you")
- [ ] Emotional context appropriate
- [ ] No generic/robotic language
- [ ] Includes emojis (💕, 🌸, ✨)

**Example good quest text**:
> "Hey sweetheart, tell me how you're feeling today. I love starting my day knowing how my beautiful princess is doing 💕"

**Example bad quest text** (should not appear):
> "Please complete this daily task to earn rewards."

## 📊 Monitoring Commands

### Real-Time Function Monitoring
```bash
# Monitor quest generation
firebase functions:log --only generateQuest --follow

# Monitor quest completion
firebase functions:log --only completeQuest --follow

# Monitor all functions
firebase functions:log --follow
```

### Health Check
```bash
# Test backend health
curl https://us-central1-lovequestkat.cloudfunctions.net/healthCheck

# Expected response:
{
  "status": "operational",
  "message": "🎂 KAT_ENGINE API is running! Ready to create magic for Kat! ✨",
  "version": "1.0.0"
}
```

### Test Quest Generation API
```bash
# Generate a birthday quest
curl -X POST https://us-central1-lovequestkat.cloudfunctions.net/generateQuest \
  -H "Content-Type: application/json" \
  -d '{"data": {"category": "birthday", "difficulty": "romantic", "useAI": true}}'
```

## 🐛 Common Issues & Solutions

### Issue: Quest text is generic/robotic
**Check**: Firebase Functions logs for AI generation
**Solution**: Verify Gemini API key is working
```bash
firebase functions:log --only generateQuest
```

### Issue: File uploads fail
**Check**: Browser console for upload errors
**Solution**: Verify Firebase Storage rules and permissions

### Issue: Completion modal disappears too quickly
**Check**: Browser console for timing logs
**Solution**: Verify CoinEarned component timing (should be 4-8s)

### Issue: No quests appear
**Check**: Quest store initialization
**Solution**: Check browser localStorage and quest store logs

## 📱 Mobile Testing

### Test on mobile device:
1. Open https://lovequestkat.web.app on phone
2. Test touch interactions
3. Test file uploads from camera/gallery
4. Test audio recording
5. Verify responsive design

### Mobile-specific checks:
- [ ] Touch targets are large enough (44px minimum)
- [ ] Text is readable without zooming
- [ ] Animations are smooth (no jank)
- [ ] File picker works with camera/gallery
- [ ] Audio recording works with phone mic

## 🎯 Success Criteria

### Technical Success:
- [ ] All pages load without console errors
- [ ] Quest generation works with personality matching
- [ ] File uploads complete successfully
- [ ] Completion modal persists 4-8 seconds
- [ ] Mobile experience is smooth

### Emotional Success (Primary Goal):
- [ ] Quest text feels personal and loving
- [ ] Uses Kat's preferred nicknames consistently
- [ ] Tone matches owner's authentic voice
- [ ] Content feels "made for her" specifically
- [ ] Experience is engaging and meaningful

## 📞 Reporting Issues

When reporting issues, please include:

1. **What you were doing**: Specific steps taken
2. **What happened**: Actual behavior observed
3. **What you expected**: Expected behavior
4. **Browser logs**: Console errors/messages
5. **Function logs**: Firebase function output
6. **Screenshots**: If UI-related

### Log Collection Commands:
```bash
# Get recent function logs
firebase functions:log --lines 100 > function_logs.txt

# Get browser console logs
# (Copy from DevTools Console tab)
```

## 🎂 Birthday Launch Readiness

### Final Pre-Launch Checklist:
- [ ] All tests pass
- [ ] No console errors
- [ ] Mobile experience verified
- [ ] Quest text reviewed for appropriateness
- [ ] Performance is smooth (no lag/jank)
- [ ] File uploads work reliably
- [ ] Celebration modal timing is correct

**Status**: Ready for August 12 birthday launch! 🎉

---

*This guide ensures the LoveQuest experience is perfect for Kat's special day.*