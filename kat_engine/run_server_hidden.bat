@echo off
echo Starting KAT_ENGINE server in background...
start /B python start_server.py > server.log 2>&1
echo Server started! Check server.log for output.
echo Server will be available at: http://localhost:8000