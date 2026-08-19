# Smart Crop Tracker - Automated Build
# This script isolates the environment from conflicting software (PostgreSQL, Git, etc.)

$env:PATH = "C:\msys64\mingw64\bin;C:\msys64\usr\bin;" + ($env:PATH -replace 'C:\\Program Files\\PostgreSQL\\18\\bin;', '' -replace 'C:\\Program Files\\Git\\mingw64\\bin;', '')

Write-Host "--- Environment Sanitized ---" -ForegroundColor Cyan
& "C:\msys64\mingw64\bin\g++.exe" -o CropTracker.exe main.cpp modules/CropRecord.cpp modules/DataPersistence.cpp modules/FinanceEngine.cpp modules/ReportGenerator.cpp modules/PortfolioOptimizer.cpp modules/MenuController.cpp -std=c++17

if ($LASTEXITCODE -eq 0) {
    Write-Host "[SUCCESS] Running Application..." -ForegroundColor Green
    .\CropTracker.exe
} else {
    Write-Host "[ERROR] DLL mismatch detected. Please run 'pacman -Syu' in MSYS2." -ForegroundColor Red
}
