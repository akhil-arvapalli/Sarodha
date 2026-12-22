@echo off
rem Starts the Sarodha site on this computer. Double-click it.
rem First run installs the packages (a few minutes); later runs start at once.
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Install version 22 or newer from https://nodejs.org and run this again.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing packages. This takes a few minutes the first time...
  call npm install
  if errorlevel 1 (
    echo.
    echo The install failed. Check your internet connection and run this again.
    pause
    exit /b 1
  )
)

echo.
echo Starting the site at http://localhost:3000
echo Leave this window open. Press Ctrl+C here to stop the site.
echo.
rem open the browser once the server has had a moment to start
start "" cmd /c "timeout /t 8 >nul & start http://localhost:3000"
call npm run dev
pause
