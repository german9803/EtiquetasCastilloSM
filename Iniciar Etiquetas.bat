@echo off
cd /d "%~dp0"

where python >nul 2>nul
if %errorlevel%==0 (
  python server.py
) else (
  where python3 >nul 2>nul
  if %errorlevel%==0 (
    python3 server.py
  ) else (
    echo No se encontro Python instalado en este computador.
    echo Instalalo desde https://www.python.org/downloads/ marcando la opcion "Add Python to PATH"
    echo y vuelve a abrir este archivo.
    pause
    exit /b 1
  )
)

pause
