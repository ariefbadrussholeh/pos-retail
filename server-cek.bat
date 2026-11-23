@echo off
setlocal
cd /d "%~dp0"
title Cek server POS Retail
call node scripts\server-check.js
if errorlevel 1 (
  echo.
  choice /C YN /M "Server tidak sehat. Nyalakan/restart sekarang"
  if not errorlevel 2 call server-start.bat silent
  echo.
  call node scripts\server-check.js
)
echo.
pause
