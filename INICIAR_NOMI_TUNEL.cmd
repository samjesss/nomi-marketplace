@echo off
title NOMI - Prototipo comprador (tunel)
set "PATH=C:\Users\PC gaming\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%"
cd /d "%~dp0\apps\buyer"
echo.
echo ==========================================
echo   NOMI - Conexion alternativa por tunel
echo ==========================================
echo.
echo Usa esta opcion solo si el codigo QR normal no conecta.
echo No cierres esta ventana mientras pruebas la app.
echo.
call "node_modules\.bin\expo.CMD" start --tunnel
echo.
echo El servidor se detuvo. Presiona cualquier tecla para cerrar.
pause >nul
