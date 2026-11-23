@echo off
rem Dipanggil skrip lain: hentikan server sementara (database tertanam hanya boleh dibuka satu proses).
rem Menyetel WASRUN=1 bila server tadi hidup, supaya _lanjut.bat menyalakannya lagi.
set "WASRUN="
call node scripts\server-check.js --quiet
if not errorlevel 1 set "WASRUN=1"
if defined WASRUN echo Menghentikan server sementara...
call server-stop.bat silent
exit /b 0
