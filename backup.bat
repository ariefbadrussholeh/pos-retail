@echo off
setlocal
cd /d "%~dp0"
title Backup POS Retail
echo ===== BACKUP DATA =====
echo Jendela jalankan.bat harus ditutup dulu. (Saat aplikasi berjalan, pakai menu Backup ^& Restore di aplikasi.)
echo.
call node scripts\backup-cli.js --keep=100
if errorlevel 1 (
  echo.
  echo Backup gagal. Tutup jendela jalankan.bat lalu coba lagi.
  pause
  exit /b 1
)
echo.
echo Salin berkas terbaru di folder backups ke flashdisk atau kirim ke penyedia aplikasi bila diminta.
start "" explorer "%~dp0backups"
pause
