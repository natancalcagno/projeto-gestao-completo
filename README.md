# 📋 Sistema de Gestão de Contratos e Notas Fiscais

Sistema web completo para gerenciamento de contratos e notas fiscais, desenvolvido com React (frontend) e Flask (backend).

## 🚀 Funcionalidades

### ✅ Gerenciamento de Contratos
- Cadastro, edição e exclusão de contratos
- Campos: número, empresa, data de início, data de vencimento, status
- **Alerta discreto** de vencimento (30 dias antes)

### ✅ Gerenciamento de Notas Fiscais
- Cadastro completo de notas fiscais
- Campos: data de entrada, empenho, empresa, setor, número da nota, data da nota, valor, data de saída, observação
- Listagem com ações de editar e excluir
- Seleção múltipla via checkbox

### ✅ Geração de Protocolo de Entrega
- Seleção de notas fiscais via checkbox
- Geração de protocolo oficial baseado em modelo
- **Opção de Impressão** direta
- **Opção de Exportação para Word** (DOCX)

### ✅ Cadastro de Usuários
- Gerenciamento de usuários (admin)
- Campos: nome, email, usuário, senha, tipo de usuário
- Controle de acesso por tipo de usuário

### ✅ Relatórios e Estatísticas
- Dashboard com métricas
- Gráficos e visualizações

### ✅ Autenticação
- Tela de login moderna e responsiva
- Sistema de sessão seguro

## 📁 Estrutura do Projeto

```
projeto-gestao-completo/
├── gestao-contratos/          # Frontend React
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   ├── assets/            # Imagens e recursos
│   │   ├── hooks/             # Hooks personalizados
│   │   ├── lib/               # Utilitários
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── gestao_contratos_api/      # Backend Flask
│   ├── src/
│   │   ├── models/            # Modelos de dados
│   │   ├── routes/            # Rotas da API
│   │   ├── static/            # Frontend build (após build)
│   │   ├── config.py
│   │   └── main.py
│   └── requirements.txt
│
└── README.md                  # Este arquivo
```

## 🛠️ Instalação e Configuração

### Pré-requisitos

- **Node.js** (versão 18 ou superior)
- **Python** (versão 3.11 ou superior)
- **pnpm** (gerenciador de pacotes Node.js)
- **pip** (gerenciador de pacotes Python)

### 1️⃣ Configurar o Frontend (React)

```bash
# Navegar para o diretório do frontend
cd gestao-contratos

# Instalar dependências
pnpm install

# Iniciar servidor de desenvolvimento (opcional)
pnpm run dev

# Ou fazer build para produção
pnpm run build
```

### 2️⃣ Configurar o Backend (Flask)

```bash
# Navegar para o diretório do backend
cd gestao_contratos_api

# Criar ambiente virtual Python
python3 -m venv venv

# Ativar ambiente virtual
# No Linux/Mac:
source venv/bin/activate
# No Windows:
venv\Scripts\activate

# Instalar dependências
pip install -r requirements.txt
```

### 3️⃣ Copiar Build do Frontend para o Backend

```bash
# A partir do diretório raiz do projeto
cp -r gestao-contratos/dist/* gestao_contratos_api/src/static/
```

### 4️⃣ Iniciar o Servidor

```bash
# Navegar para o diretório do backend
cd gestao_contratos_api

# Ativar ambiente virtual (se não estiver ativo)
source venv/bin/activate

# Iniciar servidor Flask
python src/main.py
```

O servidor estará disponível em: **http://localhost:5000**

## 🔐 Credenciais Padrão

- **Usuário:** admin
- **Senha:** admin123

**⚠️ IMPORTANTE:** Altere a senha padrão após o primeiro login!

## 📦 Tecnologias Utilizadas

### Frontend
- **React** 19.1.0
- **Vite** 6.3.5
- **Tailwind CSS** 4.0.0
- **Shadcn/ui** (componentes de UI)
- **Lucide React** (ícones)
- **Recharts** (gráficos)
- **React Router DOM** (rotas)
- **docx** (geração de Word)
- **file-saver** (download de arquivos)

### Backend
- **Flask** 3.1.0
- **SQLAlchemy** 2.0.41
- **SQLite** (banco de dados)
- **Werkzeug** (segurança e hash de senhas)
- **Flask-CORS** (CORS)

## 📝 Scripts Disponíveis

### Frontend (gestao-contratos)

```bash
pnpm run dev      # Inicia servidor de desenvolvimento
pnpm run build    # Cria build de produção
pnpm run preview  # Visualiza build de produção
```

### Backend (gestao_contratos_api)

```bash
python src/main.py  # Inicia servidor Flask
```

## 🎨 Personalização

### Alterar Configurações do Backend

Edite o arquivo `gestao_contratos_api/src/config.py`:

```python
SECRET_KEY = 'sua-chave-secreta-aqui'
SQLALCHEMY_DATABASE_URI = 'sqlite:///database.db'
```

### Alterar Cores e Estilos

O projeto usa Tailwind CSS. Edite `gestao-contratos/tailwind.config.js` para personalizar cores e temas.

## 📄 Licença

Este projeto foi desenvolvido para uso interno. Todos os direitos reservados.

## 🆘 Suporte

Para dúvidas ou problemas, consulte a documentação completa ou entre em contato com o desenvolvedor.

---

**Desenvolvido com ❤️ usando React e Flask**

