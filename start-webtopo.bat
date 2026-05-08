@echo off
chcp 65001 >nul
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                                                            ║
echo ║              🌍 WebTOPO - Inicializador                    ║
echo ║                                                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

:: Verifica Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js não encontrado! Instale o Node.js primeiro.
    pause
    exit /b 1
)

echo ✅ Node.js detectado
echo.

:: Inicia API em uma nova janela
echo 🚀 Iniciando API Backend (porta 3001)...
start "WebTOPO API" cmd /k "cd /d "%~dp0" && echo Aguardando inicializacao... && node api-server.js"

:: Aguarda API iniciar
timeout /t 3 /nobreak >nul

:: Inicia Frontend em outra janela
echo 🚀 Iniciando Frontend (porta 5173)...
start "WebTOPO Frontend" cmd /k "cd /d "%~dp0\frontend" && npm run dev"

echo.
echo ════════════════════════════════════════════════════════════
echo.
echo 📡 Acesse o sistema em:
echo    Frontend: http://localhost:5173
echo    API:      http://localhost:3001
echo.
echo 📋 Comandos úteis:
echo    Testar parser:  node test-collector-parser.js
echo    Testar API:     curl http://localhost:3001/api/health
echo.
echo ⚠️  Mantenha as janelas abertas enquanto usa o sistema
echo.
echo ════════════════════════════════════════════════════════════
echo.

pause
