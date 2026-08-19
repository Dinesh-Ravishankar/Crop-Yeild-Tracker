
# Quick Start Guide

This project has 2 runnable parts:
- Frontend web app (React + Vite)
- C++ console app

## 1) Frontend App

### Prerequisites
- Node.js 20+
- npm

### Run
1. Open a terminal in `frontend`
2. Install dependencies:
   - `npm install`
3. Start dev server:
   - `npm run dev`
4. Open:
   - http://localhost:5173/

### Build Check
- `npm run build`

## 2) C++ Console App

### Prerequisites
- MSYS2 with MinGW64 g++
- Path used by this project:
  - `C:\msys64\mingw64\bin\g++.exe`

### Run (Recommended)
From project root, run:
- `./compile.ps1`

This script sanitizes PATH and then builds and runs the app.

### Manual Build
From project root:
- `C:\msys64\mingw64\bin\g++.exe -o CropTracker.exe main.cpp modules/CropRecord.cpp modules/DataPersistence.cpp modules/FinanceEngine.cpp modules/ReportGenerator.cpp modules/MenuController.cpp -std=c++17`

Then run:
- `./CropTracker.exe`

## Common Issues

### Frontend Tailwind/PostCSS issue
If CSS build fails, reinstall frontend deps:
- `npm install`

### C++ DLL mismatch or linker issues
Use the provided script:
- `./compile.ps1`

It applies PATH sanitization before compiling.

## Current Status
- Frontend app runs at: http://localhost:5173/
- Frontend build: passing
- C++ compile: passing in sanitized environment
