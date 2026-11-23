@echo off
rem Pasangan _jeda.bat: nyalakan lagi server bila tadi hidup.
if defined WASRUN (
  echo Menyalakan server kembali...
  call server-start.bat silent
)
exit /b 0
