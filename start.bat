@echo off
REM ============================================================
REM  Politisk kunnskapstest - local launcher
REM  Starts the Vite dev server and opens the app in your browser.
REM  Leave this window open while using the app; Ctrl+C stops it.
REM ============================================================
setlocal
cd /d "%~dp0"

set "PORT=5173"
set "URL=http://localhost:%PORT%/"

REM Prefer pnpm (per the project), fall back to npm.
where pnpm >nul 2>nul
if %errorlevel%==0 (
  set "PM=pnpm"
) else (
  where npm >nul 2>nul
  if errorlevel 1 (
    echo Could not find pnpm or npm on your PATH.
    echo Install Node.js 20+ from https://nodejs.org and try again.
    pause
    exit /b 1
  )
  set "PM=npm"
)

REM Install dependencies on first run.
if not exist "node_modules" (
  echo Installing dependencies with %PM% ^(first run only^)...
  call %PM% install
  if errorlevel 1 (
    echo.
    echo Dependency installation failed - see the messages above.
    pause
    exit /b 1
  )
)

echo.
echo Starting the local server with %PM%...
echo The browser will open at %URL% in a few seconds.
echo Leave this window open while you use the app. Press Ctrl+C to stop.
echo.

REM Open the browser after a short delay so the server is ready.
start "" cmd /c "timeout /t 4 >nul & start %URL%"

REM Run the dev server in this window (blocks until you stop it).
call %PM% run dev -- --port %PORT% --strictPort

endlocal
