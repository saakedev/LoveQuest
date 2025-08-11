/**
 * Quest System Integration Test
 * Tests the complete flow from frontend to backend
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_BASE = 'https://us-central1-lovequestkat.cloudfunctions.net';

describe('Quest System Integration', () => {
  beforeAll(async () => {
    // Ensure the backend is running
    try {
      const response = await fetch(`${API_BASE}/health`);
      if (!response.ok) {
        throw new Error('Backend not running');
      }
    } catch (error) {
      console.warn('⚠️ Backend may not be running. Start with: python kat_engine/start_server.py');
    }
  });

  it('should fetch scheduled quests', async () => {
    const response = await fetch(`${API_BASE}/scheduled-quests`);
    expect(response.ok).toBe(true);
    
    const data = await response.json();
    expect(data).toHaveProperty('available_quests');
    expect(data).toHaveProperty('total_available');
    expect(Array.isArray(data.available_quests)).toBe(true);
  });

  it('should generate quest schedule', async () => {
    const response = await fetch(`${API_BASE}/generate-quest-schedule`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ days_ahead: 3 })
    });
    
    expect(response.ok).toBe(true);
    
    const data = await response.json();
    expect(data).toHaveProperty('success');
    expect(data.success).toBe(true);
  });

  it('should track token usage', async () => {
    const response = await fetch(`${API_BASE}/token-usage`);
    expect(response.ok).toBe(true);
    
    const data = await response.json();
    expect(data).toHaveProperty('total_tokens');
    expect(data).toHaveProperty('total_cost_usd');
    expect(typeof data.total_tokens).toBe('number');
  });

  it('should handle quest refresh', async () => {
    // First get available quests
    const questsResponse = await fetch(`${API_BASE}/scheduled-quests`);
    const questsData = await questsResponse.json();
    
    if (questsData.available_quests.length > 0) {
      const questId = questsData.available_quests[0].id;
      
      const refreshResponse = await fetch(`${API_BASE}/refresh-quest/${questId}`, {
        method: 'POST'
      });
      
      expect(refreshResponse.ok).toBe(true);
      
      const refreshData = await refreshResponse.json();
      expect(refreshData).toHaveProperty('success');
    }
  });
});

export {};