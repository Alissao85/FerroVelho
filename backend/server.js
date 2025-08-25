const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: './config.env' });

// Importa configurações de segurança
const { 
  helmetConfig, 
  corsOptions, 
  validatePayloadSize, 
  securityLogger, 
  preventTimingAttacks 
} = require('./middleware/security');

// Importa configuração do banco de dados
const { testConnection } = require('./config/db');

// Importa rotas
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// ===== CONFIGURAÇÕES DE SEGURANÇA =====
// Helmet para headers de segurança HTTP
app.use(helmetConfig);

// CORS configurado de forma segura
app.use(cors(corsOptions));

// Middleware de segurança
app.use(securityLogger);
app.use(preventTimingAttacks);
app.use(validatePayloadSize);

// ===== MIDDLEWARE BÁSICO =====
// Parser para JSON com limite de tamanho
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ===== ROTAS =====
// Rota de teste/health check
app.get('/', (req, res) => {
  res.json({ 
    message: '🚀 Servidor Ferro Velho rodando com sucesso!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

// Rota de status do banco de dados
app.get('/api/health', async (req, res) => {
  try {
    const isConnected = await testConnection();
    res.json({
      success: true,
      message: 'Status do sistema',
      database: isConnected ? 'Conectado' : 'Desconectado',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao verificar status',
      error: error.message
    });
  }
});

// Rotas da API de usuários
app.use('/api/users', userRoutes);

// ===== MIDDLEWARE DE TRATAMENTO DE ERROS =====
// Middleware para capturar erros 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada',
    path: req.originalUrl,
    method: req.method
  });
});

// Middleware global para tratamento de erros
app.use((error, req, res, next) => {
  console.error('❌ Erro não tratado:', error);
  
  // Se for erro de CORS
  if (error.message === 'Origem não permitida pelo CORS') {
    return res.status(403).json({
      success: false,
      message: 'Acesso negado: origem não permitida'
    });
  }

  // Erro genérico
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
  });
});

// ===== INICIALIZAÇÃO DO SERVIDOR =====
async function startServer() {
  try {
    // Testa conexão com o banco antes de iniciar
    console.log('🔌 Testando conexão com o banco de dados...');
    const isConnected = await testConnection();
    
    if (!isConnected) {
      console.error('❌ Falha na conexão com o banco de dados. Servidor não iniciará.');
      process.exit(1);
    }

    // Inicia o servidor
    app.listen(PORT, () => {
      console.log('='.repeat(60));
      console.log('🚀 SERVIDOR INICIADO COM SUCESSO!');
      console.log('='.repeat(60));
      console.log(`📡 Servidor rodando em: http://localhost:${PORT}`);
      console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️  Banco de dados: Conectado`);
      console.log(`🔒 Segurança: Ativada (Helmet, CORS, Rate Limiting)`);
      console.log(`📊 Logs: Ativados`);
      console.log('='.repeat(60));
      console.log('📋 Endpoints disponíveis:');
      console.log(`   GET  /                    - Status do servidor`);
      console.log(`   GET  /api/health          - Health check do sistema`);
      console.log(`   POST /api/users           - Criar usuário`);
      console.log(`   GET  /api/users           - Listar usuários`);
      console.log(`   GET  /api/users/:id       - Buscar usuário por ID`);
      console.log(`   PUT  /api/users/:id       - Atualizar usuário`);
      console.log(`   PATCH /api/users/:id/deactivate - Desativar usuário`);
      console.log(`   DELETE /api/users/:id     - Excluir usuário`);
      console.log(`   GET  /api/users/search    - Pesquisar usuários`);
      console.log('='.repeat(60));
    });

  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

// ===== TRATAMENTO DE SINAIS PARA SHUTDOWN GRACEFUL =====
process.on('SIGINT', async () => {
  console.log('\n🛑 Recebido sinal SIGINT. Encerrando servidor...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Recebido sinal SIGTERM. Encerrando servidor...');
  process.exit(0);
});

// ===== INICIA O SERVIDOR =====
startServer();