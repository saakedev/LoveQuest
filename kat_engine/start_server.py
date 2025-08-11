#!/usr/bin/env python3
"""
KAT_ENGINE API Server Startup Script
Easy way to start the server for Kat's birthday surprise!
"""

import os
import sys
import subprocess
from pathlib import Path

def check_requirements():
    """Check if all requirements are met"""
    print("🔍 Checking requirements...")
    
    # Check if .env file exists (in the kat_engine directory)
    script_dir = Path(__file__).parent
    env_file = script_dir / ".env"
    if not env_file.exists():
        print("❌ .env file not found!")
        print("📝 Create a .env file with:")
        print("   GEMINI_API_KEY=your_gemini_api_key_here")
        print("   TOGETHER_API_KEY=your_together_api_key_here (optional)")
        return False
    
    # Check if required files exist
    required_files = [
        "final_complete_kat_engine.py",
        "final_complete_kat_engine_database.json",
        "api_server.py"
    ]
    
    for file in required_files:
        if not Path(file).exists():
            print(f"❌ Required file missing: {file}")
            return False
    
    print("✅ All requirements met!")
    return True

def install_dependencies():
    """Install required Python packages"""
    print("📦 Installing dependencies...")
    
    packages = [
        "fastapi",
        "uvicorn",
        "python-dotenv",
        "google-generativeai",
        "requests"
    ]
    
    for package in packages:
        try:
            subprocess.run([sys.executable, "-m", "pip", "install", package], 
                         check=True, capture_output=True)
            print(f"✅ {package} installed")
        except subprocess.CalledProcessError:
            print(f"❌ Failed to install {package}")
            return False
    
    return True

def start_server():
    """Start the API server"""
    print("🚀 Starting KAT_ENGINE API Server...")
    print("🎂 Ready for Kat's birthday surprise! ✨")
    print()
    print("Server will be available at: http://localhost:8000")
    print("API docs will be at: http://localhost:8000/docs")
    print()
    print("Press Ctrl+C to stop the server")
    print("=" * 50)
    
    try:
        # Start the server
        subprocess.run([
            sys.executable, "-m", "uvicorn", 
            "api_server:app", 
            "--host", "0.0.0.0", 
            "--port", "8000", 
            "--reload"
        ])
    except KeyboardInterrupt:
        print("\n👋 Server stopped. Goodbye!")
    except Exception as e:
        print(f"❌ Server error: {e}")

def main():
    """Main startup function"""
    print("🎀 KAT_ENGINE API Server Startup")
    print("=" * 40)
    
    # Change to script directory to ensure .env file is found
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    # Check requirements
    if not check_requirements():
        return
    
    # Install dependencies
    if not install_dependencies():
        print("❌ Failed to install dependencies")
        return
    
    # Start server
    start_server()

if __name__ == "__main__":
    main()