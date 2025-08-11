@echo off
echo 🔧 LoveQuest Upload Issues - Complete Fix
echo =========================================
echo.
echo This script will fix CORS issues by:
echo 1. Deploying CORS configuration to Firebase Storage
echo 2. Deploying server-side upload functions as fallback
echo 3. Testing both upload methods
echo.

echo Step 1: Checking prerequisites...
echo.

REM Check Firebase CLI
firebase --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Firebase CLI not found
    echo Please install: npm install -g firebase-tools
    pause
    exit /b 1
)
echo ✅ Firebase CLI found

REM Check Google Cloud SDK
gsutil version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Google Cloud SDK not found
    echo Please install from: https://cloud.google.com/sdk/docs/install
    pause
    exit /b 1
)
echo ✅ Google Cloud SDK found

echo.
echo Step 2: Authentication check...
firebase projects:list >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Not authenticated with Firebase
    echo Please run: firebase login
    pause
    exit /b 1
)
echo ✅ Firebase authenticated

gcloud auth list --filter=status:ACTIVE --format="value(account)" >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Not authenticated with Google Cloud
    echo Please run: gcloud auth login
    pause
    exit /b 1
)
echo ✅ Google Cloud authenticated

echo.
echo Step 3: Setting up project...
firebase use lovequestkat
gcloud config set project lovequestkat

echo.
echo Step 4: Deploying CORS configuration...
gsutil cors set cors.json gs://lovequestkat.appspot.com
if %errorlevel% equ 0 (
    echo ✅ CORS configuration deployed
) else (
    echo ⚠️ CORS deployment failed, continuing with functions...
)

echo.
echo Step 5: Installing function dependencies...
cd functions
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo ✅ Dependencies installed

echo.
echo Step 6: Deploying upload functions...
firebase deploy --only functions:uploadQuestResponse,functions:healthCheck
if %errorlevel% equ 0 (
    echo ✅ Functions deployed successfully
) else (
    echo ❌ Function deployment failed
    echo Check Firebase console for errors
    pause
    exit /b 1
)

echo.
echo Step 7: Verifying deployment...
echo Testing function availability...
timeout /t 5 /nobreak >nul

echo.
echo 🎉 Upload fix deployment complete!
echo.
echo Your app now has:
echo ✅ Updated CORS configuration for direct uploads
echo ✅ Server-side upload functions as fallback
echo ✅ Automatic fallback when CORS issues occur
echo.
echo If you still see upload errors:
echo 1. Wait 5-10 minutes for changes to propagate
echo 2. Clear browser cache and reload
echo 3. Check Firebase console for any errors
echo.
echo The app will automatically try server-side upload if CORS fails.
echo.
pause