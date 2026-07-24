@echo off
title NOMI - Vista para computadora
set "PATH=C:\Users\PC gaming\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%"
cd /d "%~dp0\apps\buyer"
echo.
echo ==========================================
echo   NOMI - Vista para computadora
echo ==========================================
echo.
echo Se abrira NOMI en tu navegador predeterminado.
echo No cierres esta ventana mientras revisas la app.
echo.
call "node_modules\.bin\expo.CMD" start --web --port 8090
echo.
echo El servidor se detuvo. Presiona cualquier tecla para cerrar.
pause >nul
