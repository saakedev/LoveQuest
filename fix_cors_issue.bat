@echo off
echo 🔧 LoveQuest CORS Fix Script
echo ============================
echo.

echo Step 1: Checking Google Cloud SDK installation...
gsutil version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Google Cloud SDK not found
    echo.
    echo Please install Google Cloud SDK:
    echo https://cloud.google.com/sdk/docs/install
    echo.
    echo After installation, run:
    echo   gcloud auth login
    echo   gcloud config set project lovequestkat
    echo.
    pause
    exit /b 1
)

echo ✅ Google Cloud SDK found
echo.

echo Step 2: Checking authentication...
gcloud auth list --filter=status:ACTIVE --format="value(account)" >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Not authenticated with Google Cloud
    echo.
    echo Please run: gcloud auth login
    echo.
    pause
    exit /b 1
)

echo ✅ Authenticated with Google Cloud
echo.

echo Step 3: Setting project...
gcloud config set project lovequestkat
echo.

echo Step 4: Deploying CORS configuration...
gsutil cors set cors.json gs://lovequestkat.appspot.com

if %errorlevel% equ 0 (
    echo ✅ CORS configuration deployed successfully!
    echo.
    echo Step 5: Verifying CORS configuration...
    gsutil cors get gs://lovequestkat.appspot.com
    echo.
    echo 🎉 CORS fix complete! 
    echo Your Firebase Storage should now accept uploads from your domain.
    echo.
    echo If you still see CORS errors:
    echo 1. Wait 5-10 minutes for changes to propagate
    echo 2. Clear your browser cache
    echo 3. Try uploading again
) else (
    echo ❌ Failed to deploy CORS configuration
    echo.
    echo Troubleshooting:
    echo 1. Make sure you have Storage Admin permissions
    echo 2. Verify project ID is correct: lovequestkat
    echo 3. Check if bucket exists: gs://lovequestkat.appspot.com
)

echo.
pause