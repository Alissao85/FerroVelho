const { Pool } = require('pg');
require('dotenv').config({ path: './config.env' });

// Configuração do pool de conexões para PostgreSQL (Neon Tech)
// O Neon Tech exige SSL e configurações específicas para conexão segura
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Necessário para o Neon Tech
    require: true
  },
  // Configurações do pool para melhor performance e estabilidade
  max: 20, // Máximo de conexões no pool
  idleTimeoutMillis: 30000, // Tempo máximo que uma conexão pode ficar ociosa
  connectionTimeoutMillis: 2000, // Tempo máximo para estabelecer conexão
  // Configurações específicas para Neon Tech
  application_name: 'ferro_velho_app',
  // Configurações de SSL adicionais
  sslmode: 'require'
});

// Evento de erro no pool - importante para monitoramento
pool.on('error', (err) => {
  console.error('Erro inesperado no pool de conexões:', err);
  // Em produção, você pode querer enviar um alerta ou log para um serviço de monitoramento
});

// Evento de conexão estabelecida - útil para debug
pool.on('connect', (client) => {
  console.log('Nova conexão estabelecida com o banco de dados');
});

// Função para testar a conexão com o banco
async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('✅ Conexão com o banco de dados estabelecida com sucesso!');
    console.log('📊 Informações da conexão:', {
      database: client.connectionParameters.database,
      host: client.connectionParameters.host,
      port: client.connectionParameters.port,
      ssl: client.connectionParameters.ssl ? 'Ativado' : 'Desativado'
    });
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar com o banco de dados:', error.message);
    console.error('🔍 Detalhes do erro:', {
      code: error.code,
      detail: error.detail,
      hint: error.hint
    });
    return false;
  }
}

// Função para executar queries com tratamento de erro
async function executeQuery(query, params = []) {
  const client = await pool.connect();
  try {
    const result = await client.query(query, params);
    return { success: true, data: result.rows, rowCount: result.rowCount };
  } catch (error) {
    console.error('Erro na execução da query:', error);
    return { 
      success: false, 
      error: error.message, 
      code: error.code,
      detail: error.detail 
    };
  } finally {
    client.release();
  }
}

// Função para fechar o pool (útil para testes ou shutdown graceful)
async function closePool() {
  await pool.end();
  console.log('Pool de conexões fechado');
}

module.exports = {
  pool,
  testConnection,
  executeQuery,
  closePool
};