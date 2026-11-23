@echo off
setlocal
cd /d "%~dp0"
title Atur ulang password POS Retail
echo ===== ATUR ULANG PASSWORD =====
echo Server dihentikan sebentar dan dinyalakan lagi otomatis.
echo.
call _jeda.bat
call node scripts\reset-password.js
call _lanjut.bat
echo.
pause
