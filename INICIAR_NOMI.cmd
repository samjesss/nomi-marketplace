@echo off
title NOMI - Prototipo comprador
set "PATH=C:\Users\PC gaming\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%"
cd /d "%~dp0\apps\buyer"
echo.
echo ==========================================
echo   NOMI - Prototipo comprador para iPhone
echo ==========================================
echo.
echo Iniciando el servidor. No cierres esta ventana mientras pruebas la app.
echo Cuando aparezca el codigo QR, escanealo con la Camara de tu iPhone.
echo.
call "node_modules\.bin\expo.CMD" start
echo.
echo El servidor se detuvo. Presiona cualquier tecla para cerrar.
pause >nul
