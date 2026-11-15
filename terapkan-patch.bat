@echo off
setlocal
cd /d "%~dp0"
title Terapkan patch POS Retail
echo ===== TERAPKAN PATCH DATA =====
echo Salin berkas patch dari penyedia aplikasi ke folder patches, tutup jalankan.bat, lalu lanjutkan.
echo Backup dibuat otomatis sebelum patch diterapkan.
echo.
pause
call node scripts\apply-patch.js
echo.
pause
