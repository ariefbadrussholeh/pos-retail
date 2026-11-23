@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Klik install.bat dulu.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Belum diinstal. Menjalankan install.bat ...
  call install.bat
  if errorlevel 1 exit /b 1
)
rem Server berjalan di background. Bila sudah hidup, langsung buka browser (cepat).
call node scripts\server-check.js --quiet
if errorlevel 1 (
  echo Server belum menyala, menyalakan dulu ^(hanya perlu saat komputer baru dihidupkan^)...
  call server-start.bat silent
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
call node scripts\open-browser.js
exit /b 0
