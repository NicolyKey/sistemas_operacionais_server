@echo off
REM Gera o executavel nicc2-server.exe (rode ESTE arquivo numa maquina Windows).
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js/npm nao encontrado. Instale em https://nodejs.org e rode de novo.
  pause
  exit /b 1
)

echo Instalando dependencias (inclui binarios nativos do Windows)...
call npm install
if errorlevel 1 ( echo Falha no npm install. & pause & exit /b 1 )

echo Empacotando em dist\nicc2-server.exe ...
call npm run build:exe
if errorlevel 1 ( echo Falha no empacotamento. & pause & exit /b 1 )

echo.
echo Pronto! O executavel esta em:  %~dp0dist\nicc2-server.exe
echo (Mantenha os arquivos .node/.ps1 que o pkg copiar junto ao .exe.)
pause
