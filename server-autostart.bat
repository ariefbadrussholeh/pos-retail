@echo off
setlocal
cd /d "%~dp0"
set "SILENT=%~2"
if /i "%~1"=="hapus" goto HAPUS
schtasks /create /tn "POS Retail Server" /tr "\"%~dp0server-start.bat\" silent" /sc onlogon /delay 0000:20 /f >nul 2>nul
if errorlevel 1 (
  echo Gagal mendaftarkan start otomatis. Coba klik kanan file ini - Run as administrator.
  if not "%SILENT%"=="silent" pause
  exit /b 1
)
echo Server akan menyala otomatis setiap kali Windows login. Untuk membatalkan: jalankan "server-autostart.bat hapus".
if not "%SILENT%"=="silent" pause
exit /b 0

:HAPUS
schtasks /delete /tn "POS Retail Server" /f >nul 2>nul
echo Start otomatis dibatalkan.
pause
exit /b 0
