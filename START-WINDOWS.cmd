@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 20 or newer from https://nodejs.org and run this file again.
  echo For a preview with Python see README.md.
  pause
  exit /b 1
)
node start.mjs --open
if errorlevel 1 pause
endlocal
