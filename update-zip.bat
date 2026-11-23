@echo off
setlocal
cd /d "%~dp0"
title Update POS Retail dari file zip
echo ===== UPDATE DARI FILE ZIP (tanpa internet) =====
echo Pakai: seret file zip versi baru ke file ini, ATAU simpan zip bernama update.zip di folder ini.
echo Server dihentikan sebentar dan dinyalakan lagi otomatis setelah update.
echo.
set "ZIP=%~1"
if "%ZIP%"=="" set "ZIP=%~dp0update.zip"
if not exist "%ZIP%" (
  echo File zip tidak ditemukan: %ZIP%
  pause
  exit /b 1
)
call _jeda.bat
echo [1/5] Backup sebelum update...
call node scripts\backup-cli.js --keep=60
if errorlevel 1 goto GAGAL
echo [2/5] Membuka zip...
set "TMPD=%~dp0_update_tmp"
if exist "%TMPD%" rmdir /s /q "%TMPD%"
mkdir "%TMPD%"
tar -xf "%ZIP%" -C "%TMPD%"
if errorlevel 1 goto GAGAL
set "SRC=%TMPD%"
if exist "%TMPD%\pos-retail\package.json" set "SRC=%TMPD%\pos-retail"
if not exist "%SRC%\package.json" (
  echo Isi zip tidak sesuai ^(package.json tidak ditemukan^).
  goto GAGAL
)
echo [3/5] Menyalin berkas baru ^(data, backup, dan .env tidak disentuh^)...
robocopy "%SRC%" "%~dp0." /E /XD "%SRC%\node_modules" "%SRC%\data" "%SRC%\backups" "%SRC%\.git" /XF .env update.zip update-zip.bat /NFL /NDL /NJH /NJS /NP
if errorlevel 8 goto GAGAL
rmdir /s /q "%TMPD%"
echo [4/5] Memasang komponen bila ada yang baru ^(butuh internet hanya jika ada komponen baru^)...
call npm install --no-audit --no-fund --prefer-offline
if errorlevel 1 echo Peringatan: npm install gagal. Bila versi ini tidak menambah komponen, tidak apa-apa.
echo [5/5] Memperbarui database dan menerapkan patch...
call node scripts\init-db.js
if errorlevel 1 goto GAGAL
call node scripts\apply-patch.js
if errorlevel 1 goto GAGAL
echo.
call _lanjut.bat
echo UPDATE SELESAI. Klik jalankan.bat.
pause
exit /b 0

:GAGAL
echo.
echo UPDATE GAGAL. Foto layar ini dan kirim ke penyedia aplikasi. Data aman: backup ada di folder backups.
pause
exit /b 1
