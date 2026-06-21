@echo off
REM Faz o nicc2-server.exe iniciar junto com o Windows (cria um atalho na pasta Inicializar).
cd /d "%~dp0"

set "EXE=%~dp0dist\nicc2-server.exe"
if not exist "%EXE%" (
  echo Executavel nao encontrado. Rode build-exe.bat primeiro.
  pause
  exit /b 1
)

powershell -NoProfile -Command ^
  "$ws = New-Object -ComObject WScript.Shell;" ^
  "$lnk = $ws.CreateShortcut([Environment]::GetFolderPath('Startup') + '\nicc2-server.lnk');" ^
  "$lnk.TargetPath = '%EXE%';" ^
  "$lnk.WorkingDirectory = '%~dp0dist';" ^
  "$lnk.Save()"

echo Atalho criado. O servidor iniciara automaticamente no proximo login do Windows.
echo Para remover: apague nicc2-server.lnk da pasta que abre com  shell:startup
pause
