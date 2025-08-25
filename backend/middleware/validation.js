const { body, validationResult } = require('express-validator');

// Middleware para validar dados de criação de usuário
const validateCreateUser = [
  // Validação do nome
  body('nome')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nome deve ter entre 2 e 100 caracteres')
    .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
    .withMessage('Nome deve conter apenas letras e espaços')
    .escape(), // Previne XSS

  // Validação do CPF
  body('cpf')
    .trim()
    .isLength({ min: 11, max: 11 })
    .withMessage('CPF deve ter exatamente 11 dígitos')
    .matches(/^\d{11}$/)
    .withMessage('CPF deve conter apenas números')
    .custom((value) => {
      // Validação básica de CPF (pode ser expandida)
      if (value === '00000000000' || 
          value === '11111111111' || 
          value === '22222222222' || 
          value === '33333333333' || 
          value === '44444444444' || 
          value === '55555555555' || 
          value === '66666666666' || 
          value === '77777777777' || 
          value === '88888888888' || 
          value === '99999999999') {
        throw new Error('CPF inválido');
      }
      return true;
    }),

  // Validação do email
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email deve ser válido')
    .normalizeEmail() // Normaliza o email
    .isLength({ max: 100 })
    .withMessage('Email deve ter no máximo 100 caracteres'),

  // Validação da senha
  body('senha')
    .isLength({ min: 6, max: 255 })
    .withMessage('Senha deve ter entre 6 e 255 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Senha deve conter pelo menos uma letra maiúscula, uma minúscula e um número')
];

// Middleware para validar dados de atualização de usuário
const validateUpdateUser = [
  // Validação do nome (opcional na atualização)
  body('nome')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nome deve ter entre 2 e 100 caracteres')
    .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
    .withMessage('Nome deve conter apenas letras e espaços')
    .escape(),

  // Validação do email (opcional na atualização)
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Email deve ser válido')
    .normalizeEmail()
    .isLength({ max: 100 })
    .withMessage('Email deve ter no máximo 100 caracteres'),

  // Validação da senha (opcional na atualização)
  body('senha')
    .optional()
    .isLength({ min: 6, max: 255 })
    .withMessage('Senha deve ter entre 6 e 255 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Senha deve conter pelo menos uma letra maiúscula, uma minúscula e um número'),

  // Validação do status
  body('status')
    .optional()
    .isIn(['ativo', 'inativo'])
    .withMessage('Status deve ser "ativo" ou "inativo"')
];

// Middleware para validar ID numérico
const validateId = [
  body('id')
    .isInt({ min: 1 })
    .withMessage('ID deve ser um número inteiro positivo')
];

// Middleware para processar erros de validação
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    // Formata os erros para uma resposta mais amigável
    const formattedErrors = errors.array().map(error => ({
      field: error.path,
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json({
      success: false,
      message: 'Dados de entrada inválidos',
      errors: formattedErrors
    });
  }
  
  next();
};

// Função para sanitizar dados de entrada (adicional)
const sanitizeInput = (data) => {
  if (typeof data === 'string') {
    return data.trim().replace(/[<>]/g, ''); // Remove caracteres perigosos
  }
  if (typeof data === 'object' && data !== null) {
    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = sanitizeInput(value);
    }
    return sanitized;
  }
  return data;
};

module.exports = {
  validateCreateUser,
  validateUpdateUser,
  validateId,
  handleValidationErrors,
  sanitizeInput
};
