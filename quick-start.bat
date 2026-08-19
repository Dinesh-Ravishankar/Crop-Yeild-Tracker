@echo off
rem -------------------------------------------------
rem Quick-Start for Smart Crop Yield & Expense Tracker
rem -------------------------------------------------

:: Change to the frontend directory
cd "%~dp0frontend"

:: Install dependencies only if node_modules does not exist
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

:: Start the Vite dev server and open the browser
echo Starting development server…
npm run dev -- --open
