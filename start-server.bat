@echo off
REM Inicia o servidor nicc2 com duplo-clique (requer Node.js instalado).
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js nao encontrado. Instale em https://nodejs.org e rode de novo.
  echo.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Instalando dependencias na primeira execucao...
  call npm install
)

node src\index.js
pause
