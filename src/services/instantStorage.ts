// INSTANT cloud storage - no CORS, no delays
export class InstantStorage {
  // Option 1: Webhook to Make.com (easiest setup)
  private webhookUrl = 'https://hook.eu1.make.com/YOUR_WEBHOOK_ID';
  
  // Option 2: Direct email via EmailJS
  private emailConfig = {
    serviceId: 'service_lovequest',
    templateId: 'template_quest',
    userId: 'YOUR_EMAILJS_USER_ID'
  };

  async saveQuestSubmission(questId: string, data: any): Promise<boolean> {
    // Try multiple methods for reliability
    const methods = [
      () => this.sendToWebhook(questId, data),
      () => this.sendToEmail(questId, data),
      () => this.sendToGoogleSheets(questId, data)
    ];

    for (const method of methods) {
      try {
        await method();
        return true;
      } catch (error) {
        console.log('Method failed, trying next...', error);
      }
    }
    
    return false; // All methods failed
  }

  private async sendToWebhook(questId: string, data: any): Promise<void> {
    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questId, ...data, timestamp: new Date().toISOString() })
    });
    
    if (!response.ok) throw new Error('Webhook failed');
    console.log('✅ Sent to webhook');
  }

  private async sendToEmail(questId: string, data: any): Promise<void> {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...this.emailConfig,
        template_params: {
          quest_id: questId,
          quest_data: JSON.stringify(data, null, 2),
          timestamp: new Date().toLocaleString()
        }
      })
    });
    
    if (!response.ok) throw new Error('Email failed');
    console.log('✅ Sent to email');
  }

  private async sendToGoogleSheets(questId: string, data: any): Promise<void> {
    // Google Sheets API endpoint (requires setup)
    const sheetsUrl = 'https://sheets.googleapis.com/v4/spreadsheets/YOUR_SHEET_ID/values/Sheet1:append';
    
    const response = await fetch(`${sheetsUrl}?valueInputOption=RAW&key=YOUR_API_KEY`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        values: [[
          new Date().toISOString(),
          questId,
          data.textResponse || '',
          data.uploadedFiles?.length || 0,
          JSON.stringify(data)
        ]]
      })
    });
    
    if (!response.ok) throw new Error('Sheets failed');
    console.log('✅ Sent to Google Sheets');
  }
}