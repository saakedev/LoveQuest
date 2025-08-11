#!/usr/bin/env python3
"""
Start KAT_ENGINE server in background
"""
import subprocess
import sys
import os
import time

def start_server():
    """Start the server in background"""
    print("🚀 Starting KAT_ENGINE server in background...")
    
    # Change to kat_engine directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Start server process in background
    if sys.platform == "win32":
        # Windows - use CREATE_NEW_PROCESS_GROUP to run in background
        process = subprocess.Popen(
            [sys.executable, "start_server.py"],
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
    else:
        # Unix-like systems
        process = subprocess.Popen(
            [sys.executable, "start_server.py"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
    
    print(f"✅ Server started with PID: {process.pid}")
    print("🌐 Server available at: http://localhost:8000")
    print("📚 API docs at: http://localhost:8000/docs")
    print("🎂 Ready for Kat's birthday surprise! ✨")
    
    return process.pid

if __name__ == "__main__":
    start_server()