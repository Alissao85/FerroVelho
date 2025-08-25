# 🚀 Sistema Ferro Velho - Gerenciamento de Usuários

Um sistema completo de CRUD para gerenciamento de usuários com backend Node.js + Express e frontend HTML/CSS/JavaScript, conectando-se ao PostgreSQL hospedado no Neon Tech.

## 📋 Índice

- [🎯 Objetivo](#-objetivo)
- [🔧 Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [🏗️ Estrutura do Projeto](#️-estrutura-do-projeto)
- [🚀 Instalação e Configuração](#-instalação-e-configuração)
- [📊 Banco de Dados](#-banco-de-dados)
- [🔒 Funcionalidades de Segurança](#-funcionalidades-de-segurança)
- [📱 Funcionalidades do Sistema](#-funcionalidades-do-sistema)
- [🌐 Como Usar](#-como-usar)
- [⚠️ Troubleshooting](#️-troubleshooting)
- [🔮 Melhorias Futuras](#-melhorias-futuras)

## 🎯 Objetivo

Este projeto foi desenvolvido para demonstrar as melhores práticas de desenvolvimento web seguro, incluindo:

- ✅ Conexão segura com PostgreSQL (Neon Tech)
- ✅ Proteção contra SQL Injection
- ✅ Hash de senhas com bcrypt
- ✅ Validação robusta de dados
- ✅ Rate limiting e proteções de segurança
- ✅ Interface responsiva e moderna
- ✅ Tratamento de erros abrangente

## 🔧 Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **PostgreSQL** - Banco de dados (via Neon Tech)
- **pg** - Driver PostgreSQL para Node.js
- **bcrypt** - Hash de senhas
- **express-validator** - Validação de dados
- **helmet** - Headers de segurança HTTP
- **express-rate-limit** - Rate limiting

### Frontend
- **HTML5** - Estrutura semântica
- **CSS3** - Estilos modernos e responsivos
- **JavaScript ES6+** - Funcionalidades interativas
- **Font Awesome** - Ícones

### Segurança
- **SSL/TLS** - Conexão criptografada
- **CORS** - Controle de origem
- **XSS Protection** - Prevenção de ataques XSS
- **CSRF Protection** - Prevenção de CSRF
- **Input Sanitization** - Sanitização de entrada

## 🏗️ Estrutura do Projeto

```
Ferro_Velho/
├── backend/                 # Backend Node.js
│   ├── config/             # Configurações
│   │   └── db.js          # Configuração do banco
│   ├── controllers/        # Controladores
│   │   └── userController.js
│   ├── middleware/         # Middlewares
│   │   ├── validation.js   # Validações
│   │   └── security.js     # Segurança
│   ├── routes/             # Rotas da API
│   │   └── users.js        # Rotas de usuários
│   ├── database/           # Scripts SQL
│   │   └── schema.sql      # Schema do banco
│   ├── config.env          # Variáveis de ambiente
│   ├── package.json        # Dependências
│   └── server.js           # Servidor principal
├── css/                    # Estilos CSS
│   ├── style.css           # Estilos globais
│   ├── cabecalho.css       # Estilos do cabeçalho
│   └── cadastro.css        # Estilos do cadastro
├── js/                     # Scripts JavaScript
│   └── cadastro.js         # Script de cadastro
├── index.html              # Página inicial
├── cadastro.html           # Página de cadastro
└── README.md               # Este arquivo
```

## 🚀 Instalação e Configuração

### Pré-requisitos

- Node.js 16+ instalado
- NPM ou Yarn
- Acesso ao banco PostgreSQL (Neon Tech)

### Passo a Passo

#### 1. Clone o Repositório
```bash
git clone <url-do-repositorio>
cd Ferro_Velho
```

#### 2. Instale as Dependências do Backend
```bash
cd backend
npm install
```

#### 3. Configure as Variáveis de Ambiente
Edite o arquivo `config.env` com suas configurações:

```env
# Configurações do Banco de Dados PostgreSQL (Neon Tech)
DATABASE_URL=postgresql://seu_usuario:sua_senha@seu_host/seu_banco?sslmode=require

# Configurações do Servidor
PORT=3000
NODE_ENV=development

# Configurações de Segurança
JWT_SECRET=sua_chave_secreta_muito_segura_aqui_2024
BCRYPT_ROUNDS=12
```

#### 4. Configure o Banco de Dados
Execute o script SQL em seu banco PostgreSQL:

```bash
# Via psql
psql "sua_string_de_conexao" -f database/schema.sql

# Ou copie e cole o conteúdo de database/schema.sql no seu cliente SQL
```

#### 5. Inicie o Servidor
```bash
# Desenvolvimento (com nodemon)
npm run dev

# Produção
npm start
```

#### 6. Verifique se Está Funcionando
Acesse: `http://localhost:3000`

## 📊 Banco de Dados

### Tabela `usuarios`

```sql
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf CHAR(11) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    status VARCHAR(10) DEFAULT 'ativo',
    foto_perfil VARCHAR(255),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Funcionalidades do Banco

- ✅ **Triggers automáticos** para `data_atualizacao`
- ✅ **Índices otimizados** para performance
- ✅ **Views seguras** para consultas
- ✅ **Funções de busca** com relevância
- ✅ **Validações de integridade** no nível do banco

## 🔒 Funcionalidades de Segurança

### Backend
- **Helmet.js** - Headers de segurança HTTP
- **Rate Limiting** - Prevenção de ataques de força bruta
- **CORS configurado** - Controle de origem
- **Validação de entrada** - Prevenção de dados maliciosos
- **Hash de senhas** - Bcrypt com salt rounds configurável
- **SQL Injection Protection** - Uso de parâmetros preparados
- **Input Sanitization** - Remoção de caracteres perigosos

### Frontend
- **Validação em tempo real** - Feedback imediato ao usuário
- **Sanitização de entrada** - Prevenção de XSS
- **Máscaras de entrada** - Formatação automática (CPF)
- **Indicador de força de senha** - Feedback visual
- **Tratamento de erros** - Mensagens amigáveis

## 📱 Funcionalidades do Sistema

### 🆕 Cadastro de Usuários (CREATE)
- Formulário responsivo e moderno
- Validação em tempo real
- Máscara automática para CPF
- Indicador de força de senha
- Verificação de duplicatas (apenas Email)

### 👥 Listagem de Usuários (READ)
- Listagem paginada
- Filtros por status
- Busca por termo
- Ordenação por relevância
- Informações detalhadas

### ✏️ Edição de Usuários (UPDATE)
- Edição de dados pessoais
- Alteração de senha
- Mudança de status
- Histórico de alterações

### 🗑️ Exclusão de Usuários (DELETE)
- Exclusão lógica (mudança de status)
- Exclusão física (permanente)
- Confirmação de ação
- Auditoria de operações

## 🌐 Como Usar

### 1. Acesse o Sistema
Abra `http://localhost:3000` no seu navegador

### 2. Navegue pelas Funcionalidades
- **Início** - Status do sistema
- **Cadastro** - Criar novos usuários
- **Usuários** - Visualizar lista de usuários
- **Perfil** - Editar usuários existentes

### 3. API REST
O sistema expõe uma API REST completa:

```bash
# Criar usuário
POST /api/users

# Listar usuários
GET /api/users?status=ativo&limit=50&offset=0

# Buscar usuário por ID
GET /api/users/:id

# Atualizar usuário
PUT /api/users/:id

# Desativar usuário
PATCH /api/users/:id/deactivate

# Excluir usuário
DELETE /api/users/:id

# Pesquisar usuários
GET /api/users/search?q=termo&limit=20
```

### 4. Exemplo de Uso da API

```javascript
// Criar usuário
const response = await fetch('http://localhost:3000/api/users', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({
        nome: 'João Silva',
        cpf: '12345678901',
        email: 'joao@email.com',
        senha: 'Senha123!'
    })
});

const result = await response.json();
console.log(result);
```

## ⚠️ Troubleshooting

### Problemas Comuns

#### 1. Erro de Conexão com o Banco
```
❌ Falha na conexão com o banco de dados
```

**Solução:**
- Verifique se a string de conexão está correta
- Confirme se o banco está acessível
- Verifique as configurações SSL do Neon Tech

#### 2. Erro de CORS
```
❌ Acesso negado: origem não permitida
```

**Solução:**
- Configure as origens permitidas em `middleware/security.js`
- Verifique se o frontend está na origem correta

#### 3. Erro de Validação
```
❌ Dados de entrada inválidos
```

**Solução:**
- Verifique se todos os campos obrigatórios estão preenchidos
- Confirme se o CPF tem 11 dígitos
- Verifique se a senha atende aos requisitos

#### 4. Erro de Rate Limiting
```
❌ Muitas requisições. Tente novamente mais tarde.
```

**Solução:**
- Aguarde o tempo de cooldown
- Ajuste os limites em `middleware/security.js`

### Logs e Debug

O sistema possui logs detalhados:

```bash
# Logs do servidor
🔌 Testando conexão com o banco de dados...
✅ Conexão com o banco de dados estabelecida com sucesso!
🚀 SERVIDOR INICIADO COM SUCESSO!

# Logs de operações
✅ Usuário criado com sucesso: João Silva (ID: 1)
📋 Usuários listados: 5 de 10 total
👤 Usuário encontrado: Maria Santos (ID: 2)
```

## 🔮 Melhorias Futuras

### Funcionalidades Planejadas
- [ ] **Autenticação JWT** - Sistema de login/logout
- [ ] **Upload de fotos** - Gerenciamento de imagens
- [ ] **Relatórios** - Estatísticas e análises
- [ ] **Notificações** - Sistema de alertas
- [ ] **Backup automático** - Exportação de dados
- [ ] **API Documentation** - Swagger/OpenAPI
- [ ] **Testes automatizados** - Jest/Supertest
- [ ] **Docker** - Containerização
- [ ] **CI/CD** - Pipeline de deploy

### Melhorias de Performance
- [ ] **Cache Redis** - Para consultas frequentes
- [ ] **Compressão** - Gzip/Brotli
- [ ] **CDN** - Para assets estáticos
- [ ] **Lazy Loading** - Carregamento sob demanda
- [ ] **PWA** - Progressive Web App

## 📞 Suporte

### Documentação
- Este README
- Comentários no código
- Logs do sistema

### Comunidade
- Issues no GitHub
- Discussões no repositório
- Contribuições são bem-vindas!

---

## 🎉 Conclusão

Este projeto demonstra as melhores práticas de desenvolvimento web seguro e moderno. Com uma arquitetura robusta, segurança implementada em múltiplas camadas e uma interface responsiva, o sistema está pronto para uso em produção.

**Lembre-se:** Sempre mantenha suas dependências atualizadas e monitore os logs de segurança!

---

**Desenvolvido com ❤️ para a comunidade de desenvolvedores**
