@echo off
setlocal
cd /d "%~dp0"
title Instalasi POS Retail
echo ===== INSTALASI POS RETAIL =====
echo.
where node >nul 2>nul
if errorlevel 1 goto NONODE
echo [1/3] Memasang komponen (perlu internet, hanya sekali)...
call npm install --no-audit --no-fund
if errorlevel 1 goto GAGAL
echo.
echo [2/3] Membuat pengaturan...
call node scripts\make-env.js
if errorlevel 1 goto GAGAL
echo.
echo [3/3] Menyiapkan database...
call node scripts\init-db.js
if errorlevel 1 goto GAGAL
echo.
call server-autostart.bat x silent
echo =====================================================
echo SELESAI. Klik dua kali jalankan.bat untuk memulai.
echo Login awal: owner / owner123  (segera ganti password)
echo =====================================================
pause
exit /b 0

:NONODE
echo Node.js belum terpasang.
echo Pasang Node.js versi LTS dari https://nodejs.org lalu klik install.bat lagi.
start "" https://nodejs.org/en/download
pause
exit /b 1

:GAGAL
echo.
echo INSTALASI GAGAL. Foto layar ini dan kirim ke penyedia aplikasi.
pause
exit /b 1
