// Make.com webhook for instant quest storage
export class MakeWebhook {
  private webhookUrl = 'https://hook.eu1.make.com/YOUR_WEBHOOK_ID_HERE';

  async sendQuestSubmission(questId: string, data: any): Promise<boolean> {
    try {
      const payload = {
        questId,
        timestamp: new Date().toISOString(),
        userProfile: 'Kat',
        ...data
      };

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        console.log('✅ Quest sent to Make.com webhook successfully');
        return true;
      } else {
        console.error('❌ Webhook failed:', response.status);
        return false;
      }
    } catch (error) {
      console.error('❌ Webhook error:', error);
      return false;
    }
  }
}