#!/usr/bin/env python3
"""
Reset Quest Limits Script
Resets all quest refresh counts to 0 for development/testing
"""

import json
import os
from datetime import datetime

def reset_quest_limits():
    """Reset all quest refresh counts to 0"""
    
    # Path to scheduled quests file
    quests_file = "scheduled_quests.json"
    
    if not os.path.exists(quests_file):
        print("❌ No scheduled_quests.json file found")
        return False
    
    try:
        # Load existing quests
        with open(quests_file, 'r') as f:
            data = json.load(f)
        
        # Reset refresh counts
        reset_count = 0
        for quest in data.get('scheduled_quests', []):
            if quest.get('refresh_count', 0) > 0:
                quest['refresh_count'] = 0
                reset_count += 1
                print(f"🔄 Reset quest: {quest.get('title', quest.get('id'))}")
        
        # Save updated quests
        with open(quests_file, 'w') as f:
            json.dump(data, f, indent=2)
        
        print(f"✅ Reset {reset_count} quests successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Error resetting quest limits: {e}")
        return False

if __name__ == "__main__":
    print("🔄 Resetting Quest Refresh Limits...")
    print("=" * 40)
    
    success = reset_quest_limits()
    
    print("=" * 40)
    if success:
        print("🎉 Quest limits reset! You can now refresh quests again.")
    else:
        print("🚨 Failed to reset quest limits.")