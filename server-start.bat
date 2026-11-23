@echo off
setlocal
cd /d "%~dp0"
set "SILENT=%~1"
title Menyalakan server POS Retail
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Klik install.bat dulu.
  if not "%SILENT%"=="silent" pause
  exit /b 1
)
if not exist node_modules\.bin\pm2.cmd (
  echo Memasang komponen server ^(perlu internet, hanya sekali^)...
  call npm install --no-audit --no-fund
  if errorlevel 1 goto GAGAL
)
if not exist .env call node scripts\make-env.js
call node scripts\trim-logs.js
echo Menyalakan server di background...
call node_modules\.bin\pm2.cmd startOrRestart ecosystem.config.js --update-env >nul
if errorlevel 1 goto GAGAL
call node scripts\server-check.js --wait=60 --quiet
if errorlevel 1 goto GAGAL
echo Server berjalan. Jendela ini boleh ditutup; server tetap hidup dan otomatis menyala lagi bila mati.
if not "%SILENT%"=="silent" timeout /t 4 >nul
exit /b 0

:GAGAL
echo.
echo SERVER GAGAL MENYALA. Klik server-cek.bat lalu foto layarnya dan kirim ke penyedia aplikasi.
if not "%SILENT%"=="silent" pause
exit /b 1
