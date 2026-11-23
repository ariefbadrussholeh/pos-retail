@echo off
setlocal
cd /d "%~dp0"
title Terapkan patch POS Retail
echo ===== TERAPKAN PATCH DATA =====
echo Salin berkas patch dari penyedia aplikasi ke folder patches, lalu lanjutkan.
echo Server dihentikan sebentar dan dinyalakan lagi otomatis. Backup dibuat otomatis sebelum patch.
echo.
pause
call _jeda.bat
call node scripts\apply-patch.js
call _lanjut.bat
echo.
pause
