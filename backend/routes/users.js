const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { 
  validateCreateUser, 
  validateUpdateUser, 
  validateId, 
  handleValidationErrors 
} = require('../middleware/validation');
const { 
  generalRateLimiter, 
  createUserRateLimiter 
} = require('../middleware/security');

// Rota para criar usuário (CREATE)
// POST /api/users
router.post('/', 
  createUserRateLimiter, // Rate limiting específico para criação
  validateCreateUser, // Validação dos dados de entrada
  handleValidationErrors, // Processa erros de validação
  UserController.createUser
);

// Rota para listar usuários (READ)
// GET /api/users?status=ativo&limit=50&offset=0
router.get('/', 
  generalRateLimiter, // Rate limiting geral
  UserController.listUsers
);

// Rota para buscar usuário por ID (READ)
// GET /api/users/:id
router.get('/:id', 
  generalRateLimiter,
  UserController.getUserById
);

// Rota para atualizar usuário (UPDATE)
// PUT /api/users/:id
router.put('/:id', 
  generalRateLimiter,
  validateUpdateUser, // Validação dos dados de atualização
  handleValidationErrors,
  UserController.updateUser
);

// Rota para desativar usuário (DELETE lógico)
// PATCH /api/users/:id/deactivate
router.patch('/:id/deactivate', 
  generalRateLimiter,
  UserController.deactivateUser
);

// Rota para excluir usuário permanentemente (DELETE físico)
// DELETE /api/users/:id
router.delete('/:id', 
  generalRateLimiter,
  UserController.deleteUserPermanently
);

// Rota para pesquisar usuários
// GET /api/users/search?q=termo&limit=20
router.get('/search', 
  generalRateLimiter,
  UserController.searchUsers
);

module.exports = router;
