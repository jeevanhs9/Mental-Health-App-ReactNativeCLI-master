@echo off
setlocal

set "PROJECT_DIR=%~dp0"
set "ADB=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"
set "EMU=%LOCALAPPDATA%\Android\Sdk\emulator\emulator.exe"
set "AVD_NAME=Medium_Phone_API_36.1"

echo.
echo === React Native One-Click Runner ===

if not exist "%ADB%" (
  echo [ERROR] adb not found: %ADB%
  echo Install Android SDK platform-tools in Android Studio.
  pause
  exit /b 1
)

if not exist "%EMU%" (
  echo [ERROR] emulator not found: %EMU%
  echo Install Android Emulator in Android Studio SDK Manager.
  pause
  exit /b 1
)

cd /d "%PROJECT_DIR%"

echo [1/5] Checking emulator...
"%ADB%" devices | findstr /R /C:"emulator-[0-9][0-9][0-9][0-9][ ]*device" >nul
if errorlevel 1 (
  echo Starting emulator: %AVD_NAME%
  start "Android Emulator" "%EMU%" -avd "%AVD_NAME%"
  "%ADB%" wait-for-device
)

echo [2/5] Installing app (debug)...
cd /d "%PROJECT_DIR%android"
call gradlew app:installDebug
if errorlevel 1 (
  echo [ERROR] Build/install failed.
  pause
  exit /b 1
)

echo [3/5] Ensuring Metro is running on 8081...
cd /d "%PROJECT_DIR%"
netstat -ano | findstr ":8081" >nul
if errorlevel 1 (
  start "Metro" cmd /k cd /d "%PROJECT_DIR%" ^&^& npm start -- --reset-cache
  timeout /t 4 /nobreak >nul
) else (
  echo Metro already running.
)

echo [4/5] Connecting emulator to Metro...
"%ADB%" reverse tcp:8081 tcp:8081

echo [5/5] Launching app...
"%ADB%" shell am start -n com.mentalhealthreactnativecli/.MainActivity

echo.
echo Done. App should open now.
pause
exit /b 0
