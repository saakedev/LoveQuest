@echo off
echo 🎂 Building LoveQuest for Birthday Launch...
echo.

echo 🧹 Cleaning previous builds...
if exist dist rmdir /s /q dist
if exist node_modules\.cache rmdir /s /q node_modules\.cache

echo.
echo 📦 Building production bundle...
set NODE_ENV=production
npm run build

echo.
echo 🔍 Checking build size...
if exist dist (
    echo ✅ Build successful!
    dir dist /s
) else (
    echo ❌ Build failed!
    exit /b 1
)

echo.
echo 🎉 Production build ready for birthday launch!
echo 📁 Files are in the 'dist' folder
echo.
pause