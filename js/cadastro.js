// =====================================================
// SCRIPT DE CADASTRO DE USUÁRIOS
// Sistema: Ferro Velho - Gerenciamento de Usuários
// =====================================================

// Configurações da API
const API_CONFIG = {
    BASE_URL: 'http://localhost:3000',
    ENDPOINTS: {
        CREATE_USER: '/api/users',
        HEALTH_CHECK: '/api/health'
    }
};

// Estado global do formulário
let formState = {
    isSubmitting: false,
    errors: {},
    passwordStrength: 0
};

// Elementos do DOM
const elements = {
    form: document.getElementById('cadastroForm'),
    submitBtn: document.getElementById('submitBtn'),
    feedback: document.getElementById('feedback'),
    passwordStrength: document.getElementById('password-strength'),
    strengthFill: document.getElementById('strength-fill'),
    strengthText: document.getElementById('strength-text')
};

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupEventListeners();
    checkApiHealth();
});

// ===== INICIALIZAÇÃO DO FORMULÁRIO =====
function initializeForm() {
    console.log('🚀 Inicializando formulário de cadastro...');
    
    // Adiciona máscara ao campo CPF
    setupCPFMask();
    
    // Adiciona validação em tempo real
    setupRealTimeValidation();
    
    // Configura indicador de força da senha
    setupPasswordStrength();
}

// ===== CONFIGURAÇÃO DE MÁSCARAS =====
function setupCPFMask() {
    const cpfInput = document.getElementById('cpf');
    
    cpfInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // Remove tudo que não é dígito
        value = value.replace(/(\d{3})(\d)/, '$1.$2'); // Coloca ponto após 3 dígitos
        value = value.replace(/(\d{3})(\d)/, '$1.$2'); // Coloca ponto após 6 dígitos
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2'); // Coloca hífen antes dos últimos 2 dígitos
        
        e.target.value = value;
    });
}

// ===== VALIDAÇÃO EM TEMPO REAL =====
function setupRealTimeValidation() {
    const inputs = document.querySelectorAll('.form-group input');
    
    inputs.forEach(input => {
        // Validação ao perder o foco
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        // Validação ao digitar
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

// ===== CONFIGURAÇÃO DE FORÇA DA SENHA =====
function setupPasswordStrength() {
    const senhaInput = document.getElementById('senha');
    
    senhaInput.addEventListener('input', function(e) {
        const password = e.target.value;
        const strength = calculatePasswordStrength(password);
        updatePasswordStrengthIndicator(strength);
    });
}

// ===== CÁLCULO DA FORÇA DA SENHA =====
function calculatePasswordStrength(password) {
    let score = 0;
    
    if (password.length === 0) return 0;
    
    // Comprimento da senha
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    
    // Caracteres especiais
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    
    // Padrões comuns (penaliza)
    if (/(.)\1{2,}/.test(password)) score -= 1; // Caracteres repetidos
    if (/123|abc|qwe/i.test(password)) score -= 1; // Sequências comuns
    
    return Math.max(0, Math.min(4, score));
}

// ===== ATUALIZAÇÃO DO INDICADOR DE FORÇA =====
function updatePasswordStrengthIndicator(strength) {
    const strengthClasses = ['', 'weak', 'fair', 'good', 'strong'];
    const strengthTexts = ['', 'Fraca', 'Regular', 'Boa', 'Forte'];
    const strengthColors = ['', '#f44336', '#ff9800', '#ffc107', '#4caf50'];
    
    elements.strengthFill.className = `strength-fill ${strengthClasses[strength]}`;
    elements.strengthText.textContent = strengthTexts[strength];
    elements.strengthText.style.color = strengthColors[strength];
    
    formState.passwordStrength = strength;
}

// ===== CONFIGURAÇÃO DE EVENTOS =====
function setupEventListeners() {
    // Submissão do formulário
    elements.form.addEventListener('submit', handleFormSubmit);
    
    // Botão de visualizar senha
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('toggle-password')) {
            togglePasswordVisibility(e.target);
        }
    });
}

// ===== MANIPULAÇÃO DA SUBMISSÃO DO FORMULÁRIO =====
async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (formState.isSubmitting) {
        return;
    }
    
    // Validação completa do formulário
    if (!validateForm()) {
        showFeedback('error', 'Por favor, corrija os erros no formulário.');
        return;
    }
    
    // Prepara dados para envio
    const formData = getFormData();
    
    // Inicia submissão
    setSubmittingState(true);
    
    try {
        const response = await createUser(formData);
        
        if (response.success) {
            showFeedback('success', 'Usuário cadastrado com sucesso!');
            elements.form.reset();
            resetPasswordStrength();
        } else {
            showFeedback('error', response.message || 'Erro ao cadastrar usuário.');
        }
    } catch (error) {
        console.error('❌ Erro na submissão:', error);
        showFeedback('error', 'Erro de conexão. Tente novamente.');
    } finally {
        setSubmittingState(false);
    }
}

// ===== VALIDAÇÃO DO FORMULÁRIO =====
function validateForm() {
  let isValid = true;
  const fields = ['nome', 'cpf', 'email', 'senha', 'confirmarSenha'];
  
  // Limpa erros anteriores
  clearAllErrors();
  
  // Valida cada campo
  fields.forEach(fieldName => {
    const field = document.getElementById(fieldName);
    if (!validateField(field)) {
      isValid = false;
    }
  });
  
  // Validações específicas
  if (!validateCPF(document.getElementById('cpf').value)) {
    showFieldError('cpf', 'CPF deve ter 11 dígitos válidos');
    isValid = false;
  }
  
  if (!validateEmail(document.getElementById('email').value)) {
    showFieldError('email', 'Email inválido');
    isValid = false;
  }
  
  if (!validatePasswordMatch()) {
    showFieldError('confirmarSenha', 'As senhas não coincidem');
    isValid = false;
  }
  
  if (formState.passwordStrength < 2) {
    showFieldError('senha', 'A senha deve ser pelo menos regular');
    isValid = false;
  }
  
  return isValid;
}

// ===== VALIDAÇÃO DE CAMPOS INDIVIDUAIS =====
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    
    // Validações básicas
    if (!value) {
        showFieldError(fieldName, 'Este campo é obrigatório');
        return false;
    }
    
    // Validações específicas por campo
    switch (fieldName) {
        case 'nome':
            if (value.length < 2) {
                showFieldError(fieldName, 'Nome deve ter pelo menos 2 caracteres');
                return false;
            }
            if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(value)) {
                showFieldError(fieldName, 'Nome deve conter apenas letras e espaços');
                return false;
            }
            break;
            
                case 'cpf':
          if (!validateCPF(value)) {
            showFieldError(fieldName, 'CPF deve ter 11 dígitos válidos');
            return false;
          }
          break;
            
        case 'email':
            if (!validateEmail(value)) {
                showFieldError(fieldName, 'Email inválido');
                return false;
            }
            break;
            
        case 'senha':
            if (value.length < 6) {
                showFieldError(fieldName, 'Senha deve ter pelo menos 6 caracteres');
                return false;
            }
            break;
            
        case 'confirmarSenha':
            if (!validatePasswordMatch()) {
                showFieldError(fieldName, 'As senhas não coincidem');
                return false;
            }
            break;
    }
    
    return true;
}

// ===== VALIDAÇÕES ESPECÍFICAS =====
function validateCPF(cpf) {
  // Remove caracteres não numéricos
  cpf = cpf.replace(/\D/g, '');
  
  // Verifica se tem exatamente 11 dígitos
  if (cpf.length !== 11) return false;
  
  // Verifica se todos os dígitos são iguais (CPF inválido)
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  
  // Validação básica: apenas verifica se tem 11 dígitos e não são todos iguais
  // Não valida os dígitos verificadores para permitir cadastros mais flexíveis
  return true;
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePasswordMatch() {
    const senha = document.getElementById('senha').value;
    const confirmarSenha = document.getElementById('confirmarSenha').value;
    return senha === confirmarSenha;
}

// ===== MANIPULAÇÃO DE ERROS =====
function showFieldError(fieldName, message) {
    const errorElement = document.getElementById(`${fieldName}-error`);
    const field = document.getElementById(fieldName);
    
    if (errorElement && field) {
        errorElement.textContent = message;
        field.classList.add('error');
        formState.errors[fieldName] = message;
    }
}

function clearFieldError(field) {
    const fieldName = field.name;
    const errorElement = document.getElementById(`${fieldName}-error`);
    
    if (errorElement) {
        errorElement.textContent = '';
        field.classList.remove('error');
        delete formState.errors[fieldName];
    }
}

function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    const errorFields = document.querySelectorAll('.form-group input.error');
    
    errorElements.forEach(element => element.textContent = '');
    errorFields.forEach(field => field.classList.remove('error'));
    
    formState.errors = {};
}

// ===== MANIPULAÇÃO DE ESTADOS =====
function setSubmittingState(isSubmitting) {
    formState.isSubmitting = isSubmitting;
    
    if (isSubmitting) {
        elements.submitBtn.disabled = true;
        elements.submitBtn.classList.add('loading');
        elements.submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cadastrando...';
    } else {
        elements.submitBtn.disabled = false;
        elements.submitBtn.classList.remove('loading');
        elements.submitBtn.innerHTML = '<i class="fas fa-save"></i> Cadastrar Usuário';
    }
}

// ===== FUNÇÕES DE UTILIDADE =====
function getFormData() {
    const formData = new FormData(elements.form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        if (key === 'cpf') {
            // Remove formatação do CPF para envio
            data[key] = value.replace(/\D/g, '');
        } else {
            data[key] = value.trim();
        }
    }
    
    return data;
}

function resetPasswordStrength() {
    elements.strengthFill.className = 'strength-fill';
    elements.strengthText.textContent = 'Digite uma senha';
    formState.passwordStrength = 0;
}

// ===== FUNÇÕES DE VISUALIZAÇÃO DE SENHA =====
function togglePasswordVisibility(button) {
    const input = button.parentElement.querySelector('input');
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

// ===== INTEGRAÇÃO COM A API =====
async function createUser(userData) {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CREATE_USER}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Erro na requisição');
        }
        
        return data;
    } catch (error) {
        console.error('❌ Erro na API:', error);
        throw error;
    }
}

// ===== VERIFICAÇÃO DE SAÚDE DA API =====
async function checkApiHealth() {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.HEALTH_CHECK}`);
        const data = await response.json();
        
        if (data.success) {
            console.log('✅ API está funcionando:', data.message);
        } else {
            console.warn('⚠️ API com problemas:', data.message);
        }
    } catch (error) {
        console.error('❌ Não foi possível conectar com a API:', error.message);
        showFeedback('info', 'Servidor não está disponível. Verifique se o backend está rodando.');
    }
}

// ===== SISTEMA DE FEEDBACK =====
function showFeedback(type, message) {
    elements.feedback.className = `feedback ${type}`;
    elements.feedback.querySelector('.feedback-message').textContent = message;
    elements.feedback.style.display = 'block';
    
    // Auto-hide após 5 segundos
    setTimeout(() => {
        elements.feedback.style.display = 'none';
    }, 5000);
    
    // Scroll para o feedback
    elements.feedback.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ===== FUNÇÕES GLOBAIS (para uso no HTML) =====
window.togglePassword = function() {
    const button = event.target;
    togglePasswordVisibility(button);
};

window.toggleConfirmPassword = function() {
    const button = event.target;
    togglePasswordVisibility(button);
};

// ===== LOGS DE INICIALIZAÇÃO =====
console.log('📝 Script de cadastro carregado com sucesso!');
console.log('🔧 Configurações da API:', API_CONFIG);
