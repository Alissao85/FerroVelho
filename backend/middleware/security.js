const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Configuração do Helmet para segurança HTTP
const helmetConfig = helmet({
  // Previne ataques XSS
  xssFilter: true,
  // Previne clickjacking
  frameguard: { action: 'deny' },
  // Remove informações do servidor
  hidePoweredBy: true,
  // Força HTTPS em produção
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  // Previne MIME type sniffing
  noSniff: true,
  // Configura Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  }
});

// Rate Limiting para prevenir ataques de força bruta
const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs: windowMs, // Janela de tempo em milissegundos
    max: max, // Máximo de requisições por janela
    message: {
      success: false,
      message: message || 'Muitas requisições. Tente novamente mais tarde.',
      retryAfter: Math.ceil(windowMs / 1000)
    },
    standardHeaders: true, // Retorna headers padrão de rate limit
    legacyHeaders: false, // Não retorna headers legados
    // Handler personalizado para erros
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message: 'Muitas requisições. Tente novamente mais tarde.',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
  });
};

// Rate limiter para rotas de autenticação (mais restritivo)
const authRateLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutos
  5, // Máximo 5 tentativas
  'Muitas tentativas de login. Tente novamente em 15 minutos.'
);

// Rate limiter para rotas gerais
const generalRateLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutos
  100, // Máximo 100 requisições
  'Muitas requisições. Tente novamente em 15 minutos.'
);

// Rate limiter para criação de usuários (prevenir spam)
const createUserRateLimiter = createRateLimiter(
  60 * 60 * 1000, // 1 hora
  3, // Máximo 3 tentativas por hora
  'Muitas tentativas de criação de usuário. Tente novamente em 1 hora.'
);

// Middleware para validar origem das requisições (CORS)
const corsOptions = {
  origin: function (origin, callback) {
    // Em desenvolvimento, permite todas as origens
    if (process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      // Em produção, restringe as origens permitidas
      const allowedOrigins = [
        'https://seudominio.com',
        'https://www.seudominio.com'
      ];
      
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Origem não permitida pelo CORS'));
      }
    }
  },
  credentials: true, // Permite cookies e headers de autenticação
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 86400 // Cache preflight por 24 horas
};

// Middleware para validar tamanho do payload
const validatePayloadSize = (req, res, next) => {
  const contentLength = parseInt(req.headers['content-length'], 10);
  const maxSize = 1024 * 1024; // 1MB
  
  if (contentLength > maxSize) {
    return res.status(413).json({
      success: false,
      message: 'Payload muito grande. Tamanho máximo: 1MB'
    });
  }
  
  next();
};

// Middleware para logging de segurança
const securityLogger = (req, res, next) => {
  const start = Date.now();
  
  // Log da requisição
  console.log(`🔒 [${new Date().toISOString()}] ${req.method} ${req.path} - IP: ${req.ip}`);
  
  // Intercepta a resposta para logging
  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    
    // Log de segurança para status codes específicos
    if (status >= 400) {
      console.log(`⚠️  [${new Date().toISOString()}] ${req.method} ${req.path} - Status: ${status} - Duração: ${duration}ms`);
    } else {
      console.log(`✅ [${new Date().toISOString()}] ${req.method} ${req.path} - Status: ${status} - Duração: ${duration}ms`);
    }
  });
  
  next();
};

// Middleware para prevenir ataques de timing
const preventTimingAttacks = (req, res, next) => {
  // Adiciona delay aleatório para operações sensíveis
  if (req.path.includes('/auth') || req.path.includes('/login')) {
    const delay = Math.random() * 100; // 0-100ms
    setTimeout(next, delay);
  } else {
    next();
  }
};

module.exports = {
  helmetConfig,
  authRateLimiter,
  generalRateLimiter,
  createUserRateLimiter,
  corsOptions,
  validatePayloadSize,
  securityLogger,
  preventTimingAttacks
};
