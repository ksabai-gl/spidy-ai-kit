@echo off
rem Starts the AI kit dashboard and opens it in the browser. Double-click it, or run it from a terminal.
rem Closing this window stops the dashboard. Extra arguments go to the server, for example:
rem   dashboard.bat --port 4478 --root C:\code
setlocal
title AI kit dashboard
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or not on PATH. Install Node 20 or newer, then try again.
  pause
  exit /b 1
)
node "%~dp0server.mjs" --open %*
if errorlevel 1 pause
endlocal
