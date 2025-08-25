const bcrypt = require('bcrypt');
const { pool, executeQuery } = require('../config/db');

class UserController {
  // CREATE - Criar novo usuário
  static async createUser(req, res) {
    try {
      const { nome, cpf, email, senha } = req.body;

        // CPF será validado apenas no frontend (formato e estrutura)
  // Não verifica duplicatas para permitir múltiplos cadastros

      // Verifica se email já existe
      const emailExists = await executeQuery(
        'SELECT id FROM usuarios WHERE email = $1',
        [email]
      );

      if (!emailExists.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao verificar email',
          error: emailExists.error
        });
      }

      if (emailExists.data.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Email já cadastrado no sistema'
        });
      }

      // Hash da senha com bcrypt
      const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
      const hashedPassword = await bcrypt.hash(senha, saltRounds);

      // Insere o usuário no banco
      const result = await executeQuery(
        `INSERT INTO usuarios (nome, cpf, email, senha, status, data_cadastro)
         VALUES ($1, $2, $3, $4, 'ativo', CURRENT_TIMESTAMP)
         RETURNING id, nome, cpf, email, status, data_cadastro`,
        [nome, cpf, email, hashedPassword]
      );

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao criar usuário',
          error: result.error
        });
      }

      // Remove a senha do retorno por segurança
      const userData = result.data[0];
      delete userData.senha;

      console.log(`✅ Usuário criado com sucesso: ${userData.nome} (ID: ${userData.id})`);

      res.status(201).json({
        success: true,
        message: 'Usuário criado com sucesso',
        data: userData
      });

    } catch (error) {
      console.error('❌ Erro ao criar usuário:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
      });
    }
  }

  // READ - Listar todos os usuários (ativos por padrão)
  static async listUsers(req, res) {
    try {
      const { status = 'ativo', limit = 50, offset = 0 } = req.query;

      // Validação dos parâmetros
      if (!['ativo', 'inativo', 'todos'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status deve ser "ativo", "inativo" ou "todos"'
        });
      }

      const limitNum = Math.min(parseInt(limit), 100); // Máximo 100 usuários por vez
      const offsetNum = Math.max(parseInt(offset), 0);

      let query, params;
      
      if (status === 'todos') {
        query = `
          SELECT id, nome, cpf, email, status, foto_perfil, data_cadastro
          FROM usuarios 
          ORDER BY data_cadastro DESC 
          LIMIT $1 OFFSET $2
        `;
        params = [limitNum, offsetNum];
      } else {
        query = `
          SELECT id, nome, cpf, email, status, foto_perfil, data_cadastro
          FROM usuarios 
          WHERE status = $1
          ORDER BY data_cadastro DESC 
          LIMIT $2 OFFSET $3
        `;
        params = [status, limitNum, offsetNum];
      }

      const result = await executeQuery(query, params);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao buscar usuários',
          error: result.error
        });
      }

      // Conta total de usuários para paginação
      let countQuery, countParams;
      if (status === 'todos') {
        countQuery = 'SELECT COUNT(*) as total FROM usuarios';
        countParams = [];
      } else {
        countQuery = 'SELECT COUNT(*) as total FROM usuarios WHERE status = $1';
        countParams = [status];
      }

      const countResult = await executeQuery(countQuery, countParams);
      const totalUsers = countResult.success ? countResult.data[0].total : 0;

      console.log(`📋 Usuários listados: ${result.data.length} de ${totalUsers} total`);

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: parseInt(totalUsers),
          limit: limitNum,
          offset: offsetNum,
          hasMore: offsetNum + limitNum < totalUsers
        }
      });

    } catch (error) {
      console.error('❌ Erro ao listar usuários:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
      });
    }
  }

  // READ - Buscar usuário por ID
  static async getUserById(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          success: false,
          message: 'ID inválido'
        });
      }

      const result = await executeQuery(
        `SELECT id, nome, cpf, email, status, foto_perfil, data_cadastro
         FROM usuarios 
         WHERE id = $1`,
        [id]
      );

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao buscar usuário',
          error: result.error
        });
      }

      if (result.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      const user = result.data[0];
      console.log(`👤 Usuário encontrado: ${user.nome} (ID: ${user.id})`);

      res.json({
        success: true,
        data: user
      });

    } catch (error) {
      console.error('❌ Erro ao buscar usuário por ID:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
      });
    }
  }

  // UPDATE - Atualizar usuário
  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { nome, email, senha, status } = req.body;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          success: false,
          message: 'ID inválido'
        });
      }

      // Verifica se o usuário existe
      const userExists = await executeQuery(
        'SELECT id FROM usuarios WHERE id = $1',
        [id]
      );

      if (!userExists.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao verificar usuário',
          error: userExists.error
        });
      }

      if (userExists.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      // Prepara os campos para atualização
      const updateFields = [];
      const updateValues = [];
      let paramIndex = 1;

      if (nome !== undefined) {
        updateFields.push(`nome = $${paramIndex}`);
        updateValues.push(nome);
        paramIndex++;
      }

      if (email !== undefined) {
        // Verifica se o novo email já existe em outro usuário
        const emailExists = await executeQuery(
          'SELECT id FROM usuarios WHERE email = $1 AND id != $2',
          [email, id]
        );

        if (!emailExists.success) {
          return res.status(500).json({
            success: false,
            message: 'Erro ao verificar email',
            error: emailExists.error
          });
        }

        if (emailExists.data.length > 0) {
          return res.status(409).json({
            success: false,
            message: 'Email já está sendo usado por outro usuário'
          });
        }

        updateFields.push(`email = $${paramIndex}`);
        updateValues.push(email);
        paramIndex++;
      }

      if (senha !== undefined) {
        // Hash da nova senha
        const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
        const hashedPassword = await bcrypt.hash(senha, saltRounds);
        updateFields.push(`senha = $${paramIndex}`);
        updateValues.push(hashedPassword);
        paramIndex++;
      }

      if (status !== undefined) {
        if (!['ativo', 'inativo'].includes(status)) {
          return res.status(400).json({
            success: false,
            message: 'Status deve ser "ativo" ou "inativo"'
          });
        }
        updateFields.push(`status = $${paramIndex}`);
        updateValues.push(status);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Nenhum campo foi fornecido para atualização'
        });
      }

      // Adiciona o ID aos parâmetros
      updateValues.push(id);

      const updateQuery = `
        UPDATE usuarios 
        SET ${updateFields.join(', ')}, 
            data_atualizacao = CURRENT_TIMESTAMP
        WHERE id = $${paramIndex}
        RETURNING id, nome, cpf, email, status, foto_perfil, data_cadastro, data_atualizacao
      `;

      const result = await executeQuery(updateQuery, updateFields);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao atualizar usuário',
          error: result.error
        });
      }

      const updatedUser = result.data[0];
      console.log(`✅ Usuário atualizado: ${updatedUser.nome} (ID: ${updatedUser.id})`);

      res.json({
        success: true,
        message: 'Usuário atualizado com sucesso',
        data: updatedUser
      });

    } catch (error) {
      console.error('❌ Erro ao atualizar usuário:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
      });
    }
  }

  // DELETE - Desativar usuário (delete lógico)
  static async deactivateUser(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          success: false,
          message: 'ID inválido'
        });
      }

      // Verifica se o usuário existe
      const userExists = await executeQuery(
        'SELECT id, nome, status FROM usuarios WHERE id = $1',
        [id]
      );

      if (!userExists.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao verificar usuário',
          error: userExists.error
        });
      }

      if (userExists.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      const user = userExists.data[0];

      if (user.status === 'inativo') {
        return res.status(400).json({
          success: false,
          message: 'Usuário já está inativo'
        });
      }

      // Desativa o usuário (delete lógico)
      const result = await executeQuery(
        `UPDATE usuarios 
         SET status = 'inativo', data_atualizacao = CURRENT_TIMESTAMP
         WHERE id = $1
         RETURNING id, nome, status, data_atualizacao`,
        [id]
      );

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao desativar usuário',
          error: result.error
        });
      }

      const deactivatedUser = result.data[0];
      console.log(`🚫 Usuário desativado: ${deactivatedUser.nome} (ID: ${deactivatedUser.id})`);

      res.json({
        success: true,
        message: 'Usuário desativado com sucesso',
        data: deactivatedUser
      });

    } catch (error) {
      console.error('❌ Erro ao desativar usuário:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
      });
    }
  }

  // DELETE - Excluir usuário permanentemente (cuidado!)
  static async deleteUserPermanently(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          success: false,
          message: 'ID inválido'
        });
      }

      // Verifica se o usuário existe
      const userExists = await executeQuery(
        'SELECT id, nome FROM usuarios WHERE id = $1',
        [id]
      );

      if (!userExists.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao verificar usuário',
          error: userExists.error
        });
      }

      if (userExists.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      const user = userExists.data[0];

      // Exclui o usuário permanentemente
      const result = await executeQuery(
        'DELETE FROM usuarios WHERE id = $1 RETURNING id, nome',
        [id]
      );

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao excluir usuário',
          error: result.error
        });
      }

      const deletedUser = result.data[0];
      console.log(`🗑️  Usuário excluído permanentemente: ${deletedUser.nome} (ID: ${deletedUser.id})`);

      res.json({
        success: true,
        message: 'Usuário excluído permanentemente',
        data: deletedUser
      });

    } catch (error) {
      console.error('❌ Erro ao excluir usuário:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
      });
    }
  }

  // Buscar usuários por termo de pesquisa
  static async searchUsers(req, res) {
    try {
      const { q, limit = 20 } = req.query;

      if (!q || q.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Termo de pesquisa deve ter pelo menos 2 caracteres'
        });
      }

      const searchTerm = `%${q.trim()}%`;
      const limitNum = Math.min(parseInt(limit), 50);

      const result = await executeQuery(
        `SELECT id, nome, cpf, email, status, foto_perfil, data_cadastro
         FROM usuarios 
         WHERE (nome ILIKE $1 OR email ILIKE $1 OR cpf ILIKE $1)
           AND status = 'ativo'
         ORDER BY 
           CASE 
             WHEN nome ILIKE $1 THEN 1
             WHEN email ILIKE $1 THEN 2
             WHEN cpf ILIKE $1 THEN 3
             ELSE 4
           END,
           data_cadastro DESC
         LIMIT $2`,
        [searchTerm, limitNum]
      );

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao pesquisar usuários',
          error: result.error
        });
      }

      console.log(`🔍 Pesquisa realizada: "${q}" - ${result.data.length} resultados`);

      res.json({
        success: true,
        data: result.data,
        searchTerm: q,
        totalResults: result.data.length
      });

    } catch (error) {
      console.error('❌ Erro ao pesquisar usuários:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
      });
    }
  }
}

module.exports = UserController;