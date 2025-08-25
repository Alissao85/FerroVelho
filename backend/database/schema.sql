-- =====================================================
-- SCRIPT DE CRIAÇÃO DA TABELA DE USUÁRIOS
-- Sistema: Ferro Velho - Gerenciamento de Usuários
-- Banco: PostgreSQL (Neon Tech)
-- =====================================================

-- Cria a tabela de usuários com todas as colunas necessárias
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf CHAR(11) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    status VARCHAR(10) DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo')),
    foto_perfil VARCHAR(255),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cria índices para melhorar a performance das consultas
CREATE INDEX IF NOT EXISTS idx_usuarios_status ON usuarios(status);
CREATE INDEX IF NOT EXISTS idx_usuarios_data_cadastro ON usuarios(data_cadastro);
CREATE INDEX IF NOT EXISTS idx_usuarios_nome ON usuarios(nome);
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_cpf ON usuarios(cpf);

-- Cria um índice composto para consultas frequentes
CREATE INDEX IF NOT EXISTS idx_usuarios_status_data ON usuarios(status, data_cadastro);

-- Cria uma função para atualizar automaticamente o campo data_atualizacao
CREATE OR REPLACE FUNCTION update_data_atualizacao()
RETURNS TRIGGER AS $$
BEGIN
    NEW.data_atualizacao = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Cria um trigger para executar a função automaticamente
CREATE TRIGGER trigger_update_data_atualizacao
    BEFORE UPDATE ON usuarios
    FOR EACH ROW
    EXECUTE FUNCTION update_data_atualizacao();

-- Cria uma view para usuários ativos (mais segura para consultas)
CREATE OR REPLACE VIEW usuarios_ativos AS
SELECT 
    id, 
    nome, 
    cpf, 
    email, 
    status, 
    foto_perfil, 
    data_cadastro, 
    data_atualizacao
FROM usuarios 
WHERE status = 'ativo';

-- Cria uma função para buscar usuários por termo de pesquisa
CREATE OR REPLACE FUNCTION buscar_usuarios_por_termo(termo_busca TEXT, limite_busca INTEGER DEFAULT 20)
RETURNS TABLE(
    id INTEGER,
    nome VARCHAR(100),
    cpf CHAR(11),
    email VARCHAR(100),
    status VARCHAR(10),
    foto_perfil VARCHAR(255),
    data_cadastro TIMESTAMP,
    relevancia INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.id,
        u.nome,
        u.cpf,
        u.email,
        u.status,
        u.foto_perfil,
        u.data_cadastro,
        CASE 
            WHEN u.nome ILIKE '%' || termo_busca || '%' THEN 1
            WHEN u.email ILIKE '%' || termo_busca || '%' THEN 2
            WHEN u.cpf ILIKE '%' || termo_busca || '%' THEN 3
            ELSE 4
        END as relevancia
    FROM usuarios u
    WHERE (u.nome ILIKE '%' || termo_busca || '%' 
           OR u.email ILIKE '%' || termo_busca || '%' 
           OR u.cpf ILIKE '%' || termo_busca || '%')
      AND u.status = 'ativo'
    ORDER BY relevancia, u.data_cadastro DESC
    LIMIT limite_busca;
END;
$$ LANGUAGE plpgsql;

-- Cria uma função para contar usuários por status
CREATE OR REPLACE FUNCTION contar_usuarios_por_status()
RETURNS TABLE(
    status VARCHAR(10),
    quantidade BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.status,
        COUNT(*) as quantidade
    FROM usuarios u
    GROUP BY u.status
    ORDER BY u.status;
END;
$$ LANGUAGE plpgsql;

-- Insere dados de exemplo (opcional - para testes)
-- Descomente as linhas abaixo se quiser inserir usuários de teste

/*
INSERT INTO usuarios (nome, cpf, email, senha, status) VALUES
('João Silva', '12345678901', 'joao@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iKqG', 'ativo'),
('Maria Santos', '98765432100', 'maria@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iKqG', 'ativo'),
('Pedro Oliveira', '11122233344', 'pedro@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iKqG', 'ativo');
*/

-- Comentários sobre a estrutura da tabela
COMMENT ON TABLE usuarios IS 'Tabela principal para armazenar dados dos usuários do sistema';
COMMENT ON COLUMN usuarios.id IS 'Identificador único do usuário (auto-incremento)';
COMMENT ON COLUMN usuarios.nome IS 'Nome completo do usuário';
COMMENT ON COLUMN usuarios.cpf IS 'CPF do usuário (11 dígitos)';
COMMENT ON COLUMN usuarios.email IS 'Email único do usuário';
COMMENT ON COLUMN usuarios.senha IS 'Senha criptografada do usuário (hash bcrypt)';
COMMENT ON COLUMN usuarios.status IS 'Status do usuário: ativo ou inativo';
COMMENT ON COLUMN usuarios.foto_perfil IS 'Caminho para foto de perfil do usuário';
COMMENT ON COLUMN usuarios.data_cadastro IS 'Data e hora do cadastro do usuário';
COMMENT ON COLUMN usuarios.data_atualizacao IS 'Data e hora da última atualização do usuário';

-- Verifica se a tabela foi criada corretamente
SELECT 
    'Tabela usuarios criada com sucesso!' as mensagem,
    COUNT(*) as total_usuarios
FROM usuarios;
