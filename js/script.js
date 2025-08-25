// Máscara CPF
function maskCPF() {
  let cpf = document.getElementById("cpf");
  let value = cpf.value.replace(/\D/g, '');
  value = value.replace(/(\d{3})(\d)/, '$1.$2');
  value = value.replace(/(\d{3})(\d)/, '$1.$2');
  value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  cpf.value = value;
}

// Enviar formulário
document.getElementById("formCadastro")?.addEventListener("submit", async function(e) {
  e.preventDefault();

  const form = e.target;
  const formData = new FormData(form);

  const data = {
    nome: formData.get("nome"),
    cpf: formData.get("cpf"),
    email: formData.get("email"),
    senha: formData.get("senha")
  };

  try {
    const res = await fetch('http://localhost:3000/api/auth/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (res.ok) {
      alert('Cadastro realizado com sucesso!');
      form.reset();
    } else {
      const error = await res.json();
      alert(`Erro: ${error.error || 'Não foi possível cadastrar'}`);
    }
  } catch (err) {
    console.error("Erro de conexão:", err);
    alert("Erro de conexão com o servidor. Verifique se o backend está rodando.");
  }
});