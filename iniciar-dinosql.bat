@echo off
chcp 65001 >nul
title DinoSQL - Laboratorio Paleontologico Phygital
echo ====================================================================
echo   DINO SQL - Inicializador Inteligente (Compativel com Google Drive)
echo ====================================================================
echo.

set "SRC_DIR=%~dp0"
set "RUNTIME_DIR=%LOCALAPPDATA%\DinoSQL-Runtime"

if not exist "%RUNTIME_DIR%" mkdir "%RUNTIME_DIR%"

echo [1/3] Sincronizando arquivos fonte do Google Drive para o SSD local...
robocopy "%SRC_DIR%src" "%RUNTIME_DIR%\src" /MIR /NFL /NDL /NJH /NJS >nul
robocopy "%SRC_DIR%public" "%RUNTIME_DIR%\public" /MIR /NFL /NDL /NJH /NJS >nul
copy /Y "%SRC_DIR%package.json" "%RUNTIME_DIR%\" >nul
copy /Y "%SRC_DIR%tsconfig.json" "%RUNTIME_DIR%\" >nul
copy /Y "%SRC_DIR%next.config.mjs" "%RUNTIME_DIR%\" >nul
copy /Y "%SRC_DIR%tailwind.config.ts" "%RUNTIME_DIR%\" >nul
copy /Y "%SRC_DIR%postcss.config.mjs" "%RUNTIME_DIR%\" >nul
if exist "%SRC_DIR%.env.local" copy /Y "%SRC_DIR%.env.local" "%RUNTIME_DIR%\" >nul
if exist "%SRC_DIR%.env" copy /Y "%SRC_DIR%.env" "%RUNTIME_DIR%\" >nul

cd /d "%RUNTIME_DIR%"

if not exist "%RUNTIME_DIR%\node_modules\next" (
    echo [2/3] Instalando pacotes no cache rapido do Windows ^(apenas na 1a vez^)...
    call npm install --no-audit --no-fund
) else (
    echo [2/3] Dependencias ja instaladas no cache local!
)

echo [3/3] Iniciando servidor DinoSQL em http://localhost:3000 ...
start "" "http://localhost:3000"
call npm run dev
pause
