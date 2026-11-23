@echo off
setlocal
cd /d "%~dp0"
title Backup POS Retail
echo ===== BACKUP DATA =====
echo Backup harian sudah dibuat otomatis oleh server. Skrip ini untuk backup tambahan sekarang.
echo Server dihentikan sebentar lalu dinyalakan lagi otomatis.
echo.
call _jeda.bat
call node scripts\backup-cli.js --keep=100
set "RC=%errorlevel%"
call _lanjut.bat
if not "%RC%"=="0" (
  echo.
  echo Backup gagal. Foto layar ini dan kirim ke penyedia aplikasi.
  pause
  exit /b 1
)
echo.
echo Salin berkas terbaru di folder backups ke flashdisk atau kirim ke penyedia aplikasi bila diminta.
start "" explorer "%~dp0backups"
pause
