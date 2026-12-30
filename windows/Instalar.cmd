@echo off
setlocal
cd /d "%~dp0"
echo Gigi para Idle Multi-Viewer - Windows 64 bits
echo.
echo Feche o Viewer pelo icone ao lado do relogio: Sair completamente.
echo Esta instalacao ativa a Gigi nos perfis do Viewer, inclusive as
echo automacoes de combate, compra com ouro do jogo e venda de itens.
echo O Windows consultara Simpnick/Gigi no GitHub a cada 30 minutos.
echo Novas versoes serao carregadas ao reabrir o Viewer.
echo.
if not exist "suporte\node.exe" goto incompleto
if not exist "Gigi\viewer.js" goto incompleto
choice /C SN /N /M "Instalar a Gigi e ativar a atualizacao automatica? [S/N] "
if not "%errorlevel%"=="1" exit /b 0
"suporte\node.exe" "suporte\instalar.cjs"
if errorlevel 1 goto falha
echo Pronto. Abra o Viewer, selecione o jogo e use Alt+G.
pause
exit /b 0
:incompleto
echo Extraia todo o ZIP antes de executar este instalador.
:falha
echo A instalacao completa nao foi confirmada. Confira o aviso acima.
pause
exit /b 1
