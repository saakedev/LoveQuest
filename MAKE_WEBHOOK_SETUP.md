# Make.com Webhook Setup for LoveQuest

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Make.com Account
1. Go to https://make.com
2. Sign up with your email
3. Create new scenario

### Step 2: Add Webhook Trigger
1. Click "+" to add module
2. Search "Webhooks" → Select "Custom webhook"
3. Click "Add" → Copy the webhook URL
4. It will look like: `https://hook.eu1.make.com/abc123xyz`

### Step 3: Add Google Drive Action
1. Click "+" after webhook
2. Search "Google Drive" → Select "Upload a file"
3. Connect your Google account
4. Configure:
   - **File Name**: `{{1.questId}}_{{1.timestamp}}.json`
   - **File Content**: `{{1}}`
   - **Folder**: Create "LoveQuest Responses" folder
   - **Convert to Google Docs**: No

### Step 4: Update Code
Replace `YOUR_WEBHOOK_ID_HERE` in `src/services/makeWebhook.ts`:
```typescript
private webhookUrl = 'https://hook.eu1.make.com/YOUR_ACTUAL_WEBHOOK_ID';
```

### Step 5: Test & Activate
1. Save scenario in Make.com
2. Turn it ON
3. Complete a quest in LoveQuest
4. Check your Google Drive for the JSON file!

## 📋 What Gets Sent to Make.com

```json
{
  "questId": "quest_12345...",
  "timestamp": "2025-08-11T22:15:04.328Z",
  "userProfile": "Kat",
  "textResponse": "Kat's romantic response...",
  "uploadedFiles": [
    {
      "filename": "photo.jpg",
      "size": 1024000,
      "type": "image/jpeg",
      "data": "data:image/jpeg;base64,..."
    }
  ],
  "submittedAt": "2025-08-11T22:15:04.328Z"
}
```

## 🎯 Alternative: Email Integration

If you prefer email, add this module after webhook:
1. Add "Email" → "Send an email"
2. Configure:
   - **To**: your.email@gmail.com
   - **Subject**: `New LoveQuest Response: {{1.questId}}`
   - **Content**: `{{1}}`

## ✅ Benefits

- **Instant**: No delays, no CORS issues
- **Reliable**: Make.com handles retries automatically
- **Accessible**: Files go directly to your Google Drive
- **Organized**: Each quest response is a separate file
- **Searchable**: Easy to find specific quest responses

Once you set this up, every quest Kat completes will instantly appear in your Google Drive! 🎉