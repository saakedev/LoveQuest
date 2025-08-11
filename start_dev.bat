@echo off
echo 🚀 Starting LoveQuest Development Environment...
echo.

echo 📡 Starting Backend Server...
cd kat_engine
start /B python api_server.py
timeout /t 3 /nobreak >nul
echo ✅ Backend started on http://localhost:8000

echo.
echo 🌐 Starting Frontend Server...
cd ..
start /B npm run dev
timeout /t 3 /nobreak >nul
echo ✅ Frontend starting on http://localhost:8080

echo.
echo 🔍 Running Health Check...
cd kat_engine
python health_check.py

echo.
echo 🎉 LoveQuest Development Environment Ready!
echo 📱 Frontend: http://localhost:8080
echo 📡 Backend: http://localhost:8000
echo.
echo Press any key to exit...
pause >nul