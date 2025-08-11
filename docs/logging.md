# 🔍 COMPREHENSIVE LOGGING SYSTEM

## Overview
The LoveQuest logging system provides complete visibility into all user interactions, system events, and quest generation processes. It combines real-time console output with persistent storage for debugging and monitoring.

## Console Output Format

### Structured Console Logs
```javascript
📘 INFO [BIRTHDAY_EVENT] 🎂 Birthday Event Activated for Kat's Special Day!
📊 STRUCTURED DATA:
{
  "eventId": "birthday-2025",
  "eventName": "Kat's Birthday Celebration",
  "isActive": true,
  "coinReward": 500,
  "forcedActive": true,
  "reason": "Birthday launch day - August 12, 2025"
}
⏰ 2025-08-12T11:22:19.580Z | 🔗 Session: session_1754911339564_zllruv
```

### Log Categories
- **USER**: User interactions (clicks, hovers, form submissions)
- **NAVIGATION**: Page navigation and routing
- **BIRTHDAY_EVENT**: Birthday-specific events and activations
- **QUEST_GENERATION**: AI quest creation and processing
- **FIREBASE_RESPONSE**: Backend API responses
- **PERSONALITY_ANALYSIS**: Personality matching and analysis
- **PAGE_LOAD**: Page lifecycle events
- **CURRENCY**: Coin transactions and balance changes
- **STORE**: Coupon purchases and redemptions
- **SYSTEM**: Application lifecycle and errors

## Persistent Storage

### localStorage Integration
- **Key**: `lovequest-logs`
- **Format**: JSON lines (one JSON object per line)
- **Rotation**: Keeps last 1000 log entries
- **Auto-flush**: Every 5 seconds and on page unload

### Log Entry Structure
```json
{
  "timestamp": "2025-08-12T11:22:19.580Z",
  "sessionId": "session_1754911339564_zllruv",
  "category": "BIRTHDAY_EVENT",
  "message": "📘 INFO Birthday Event Activated for Kat's Special Day!",
  "data": {
    "eventId": "birthday-2025",
    "isActive": true,
    "coinReward": 500
  },
  "url": "http://localhost:3000/quests",
  "userAgent": "Mozilla/5.0..."
}
```

## Usage Examples

### Basic Logging
```typescript
import { logger } from '@/utils/logger';

// User action
logger.userAction('Button Clicked', 'ComponentName', { buttonId: 'submit' });

// Quest generation
logger.questGenerated(questData);

// System events
logger.info('SYSTEM', 'Component initialized', { version: '1.0.0' });
```

### Navigation Logging
```typescript
// Automatic navigation logging
logger.navigationClick('home', 'quests', '/quests');

// Page load logging
logger.pageLoad('Quests', 1250); // page name, load time
```

### Error Logging
```typescript
try {
  // risky operation
} catch (error) {
  logger.error('QUEST_GENERATION', 'Failed to generate quest', error, {
    questType: 'birthday',
    userId: 'kat'
  });
}
```

## Debug Tools

### LogViewer Component
- Real-time log display in development
- Export logs to file
- Clear logs functionality
- JSON syntax highlighting

### Log Management
```typescript
// Export all logs
const logs = logger.exportLogs();

// Clear all logs
logger.clearLogs();

// Get statistics
const stats = logger.getLogStats();
```

## Production Behavior

### Always Logged (Even in Production)
- Navigation events
- Quest generation
- Birthday events
- Error events
- Performance alerts

### Development Only
- Debug messages
- Detailed data dumps
- Performance metrics
- System lifecycle events

## Integration with Other Systems

### Auto-Audit System
- Checks for missing log categories
- Validates log storage
- Reports logging health

### Nemesis Scoring
- Evaluates logging completeness
- Scores console output quality
- Validates structured data format

## Best Practices

1. **Use Appropriate Categories**: Choose the most specific category
2. **Include Context Data**: Always provide relevant data objects
3. **Structured Messages**: Use consistent message formats
4. **Error Context**: Include full error context for debugging
5. **Performance Awareness**: Don't log in tight loops

## Troubleshooting

### Common Issues
- **No Console Output**: Check if category is in `alwaysShowCategories`
- **Missing Persistent Logs**: Check localStorage quota
- **Performance Impact**: Reduce logging frequency in production

### Debug Commands
```javascript
// In browser console
logger.getLogStats()
logger.exportLogs()
localStorage.getItem('lovequest-logs')
```