@echo off
setlocal
cd /d "%~dp0"
title Atur ulang password POS Retail
echo ===== ATUR ULANG PASSWORD =====
echo Tutup jendela jalankan.bat dulu.
echo.
call node scripts\reset-password.js
echo.
pause
