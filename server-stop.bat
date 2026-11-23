@echo off
setlocal
cd /d "%~dp0"
set "SILENT=%~1"
if not exist node_modules\.bin\pm2.cmd goto SELESAI
call node_modules\.bin\pm2.cmd delete pos-retail >nul 2>nul
call node_modules\.bin\pm2.cmd kill >nul 2>nul
:SELESAI
echo Server dihentikan.
if not "%SILENT%"=="silent" pause
exit /b 0
