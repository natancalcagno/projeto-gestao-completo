# 🚀 Guia de Início Rápido

Este guia vai te ajudar a colocar o projeto para rodar em poucos minutos!

## ⚡ Passos Rápidos

### 1. Abrir no VSCode

```bash
# Extrair o arquivo ZIP
unzip projeto-gestao-completo.zip

# Abrir no VSCode
code projeto-gestao-completo
```

### 2. Instalar Dependências do Frontend

Abra um terminal no VSCode e execute:

```bash
cd gestao-contratos
pnpm install
```

**Não tem pnpm?** Instale com: `npm install -g pnpm`

### 3. Instalar Dependências do Backend

Abra outro terminal e execute:

```bash
cd gestao_contratos_api
python3 -m venv venv
source venv/bin/activate  # No Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 4. Fazer Build do Frontend

No terminal do frontend:

```bash
pnpm run build
```

### 5. Copiar Build para o Backend

No terminal raiz do projeto:

```bash
cp -r gestao-contratos/dist/* gestao_contratos_api/src/static/
```

### 6. Iniciar o Servidor

No terminal do backend:

```bash
python src/main.py
```

### 7. Acessar a Aplicação

Abra seu navegador em: **http://localhost:5000**

**Login:**
- Usuário: `admin`
- Senha: `admin123`

## 🎯 Modo Desenvolvimento

Se você quer desenvolver o frontend com hot-reload:

**Terminal 1 (Frontend):**
```bash
cd gestao-contratos
pnpm run dev
```

**Terminal 2 (Backend):**
```bash
cd gestao_contratos_api
source venv/bin/activate
python src/main.py
```

Acesse:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 📝 Comandos Úteis

### Frontend
```bash
pnpm run dev      # Desenvolvimento
pnpm run build    # Build de produção
pnpm run preview  # Preview do build
```

### Backend
```bash
python src/main.py  # Iniciar servidor
```

## ❓ Problemas Comuns

### Erro: "pnpm não encontrado"
```bash
npm install -g pnpm
```

### Erro: "python não encontrado"
Use `python3` ao invés de `python`

### Erro: "porta 5000 já em uso"
Mude a porta no arquivo `gestao_contratos_api/src/main.py`:
```python
app.run(debug=True, port=5001)  # Altere para 5001 ou outra porta
```

### Erro: "módulo não encontrado"
Certifique-se de que o ambiente virtual está ativado:
```bash
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows
```

## 🎉 Pronto!

Agora você está pronto para usar e desenvolver o sistema!

Para mais detalhes, consulte o arquivo `README.md`.

