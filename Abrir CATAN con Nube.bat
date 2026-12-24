@echo off
title Generador CATAN - Servidor Local (con Nube)
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  node "%~dp0scripts\serve_local.js"
  goto :eof
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://localhost:4173/index.html"
  python -m http.server 4173 --bind 127.0.0.1
  goto :eof
)
echo No se encontro Node.js ni Python para iniciar el servidor local.
echo Abre https://nanomasterelite.github.io/catan-board-generator/ o instala Node.js.
pause
