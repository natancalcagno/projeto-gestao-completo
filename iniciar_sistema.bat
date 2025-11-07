@echo off
echo Iniciando o sistema de gestao de contratos...

echo.
echo === Iniciando o Backend (API Flask) ===
start cmd /k "cd gestao_contratos_api && python -m venv venv && venv\Scripts\activate && pip install -r requirements.txt && python src/main.py"

echo.
echo === Iniciando o Frontend (React) ===
start cmd /k "cd gestao-contratos && pnpm install && pnpm run dev"

echo.
echo Sistema iniciado! Acesse:
echo - Frontend: http://localhost:5173
echo - API: http://localhost:5000/api
echo - Documentacao API: http://localhost:5000/api/docs