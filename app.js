// app.js - lógica da SPA

// Navegação entre views
const navButtons = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');
navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const v = btn.getAttribute('data-view');
    views.forEach(sec => sec.classList.remove('active'));
    document.getElementById(v).classList.add('active');
  });
});

// ---------- LOGIN ----------
const loginForm = document.getElementById('loginForm');
const loginResult = document.getElementById('loginResult');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(loginForm);
  const payload = {
    email: fd.get('email') || undefined,
    cpf_cnpj: fd.get('cpf_cnpj') || undefined,
    senha: fd.get('senha'),
  };
  try {
    const data = await API.post('/usuarios/auth/login', payload);
    loginResult.innerHTML = data.sucesso
      ? `<div class="card"><h4>Logado!</h4><pre>${sanitize(JSON.stringify(data.usuario, null, 2))}</pre></div>`
      : `<div class="card"><h4>Erro</h4><p class="muted">${data.mensagem || 'Credenciais inválidas'}</p></div>`;
  } catch (err) {
    loginResult.innerHTML = `<div class="card"><h4>Erro</h4><p class="muted">${err.message}</p></div>`;
  }
});

// ---------- USUÁRIOS ----------
const userForm = document.getElementById('userForm');
const userFormTitle = document.getElementById('userFormTitle');
const userFormMsg = document.getElementById('userFormMsg');
const btnUserFormReset = document.getElementById('btnUserFormReset');
const usersTableBody = document.querySelector('#usersTable tbody');
const usersInfo = document.getElementById('usersInfo');
const usersPage = document.getElementById('usersPage');
const usersLimit = document.getElementById('usersLimit');
const btnUsersPaginar = document.getElementById('btnUsersPaginar');

async function carregarUsuarios() {
  const params = {
    page: usersPage.value || 1,
    limit: usersLimit.value || 10
  };
  const data = await API.get('/usuarios', params);
  renderUsuarios(data);
}

function renderUsuarios({ items = [], total = 0, page = 1, limit = 10 } = {}) {
  usersTableBody.innerHTML = items.map(u => `
    <tr>
      <td>${u.id}</td>
      <td>${sanitize(u.nome)}</td>
      <td>${sanitize(u.email)}</td>
      <td>${sanitize(u.cpf_cnpj)}</td>
      <td><span class="badge">${sanitize(u.tipo_usuario)}</span></td>
      <td>${u.nivel_usuario}</td>
      <td class="action">
        <button class="btn" onclick='editarUsuario(${u.id})'>Editar</button>
        <button class="btn" onclick='excluirUsuario(${u.id})' style="background:var(--danger);border-color:#b91c1c">Excluir</button>
      </td>
    </tr>
  `).join('');
  usersInfo.textContent = `Total: ${total} • Página ${page} • Limite ${limit}`;
}

window.editarUsuario = async function (id) {
  const u = await API.get(`/usuarios/${id}`);
  fillForm(userForm, u);
  userFormTitle.textContent = `Editar Usuário #${id}`;
};

window.excluirUsuario = async function (id) {
  if (!confirm(`Excluir usuário #${id}?`)) return;
  await API.del(`/usuarios/${id}`);
  await carregarUsuarios();
  userFormMsg.textContent = 'Usuário excluído com sucesso.';
  resetForm(userForm);
  userFormTitle.textContent = 'Criar Usuário';
};

userForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = formToObject(userForm);
  if (data.nivel_usuario !== undefined) data.nivel_usuario = Number(data.nivel_usuario);

  try {
    if (data.id) {
      const id = data.id; delete data.id;
      const updated = await API.put(`/usuarios/${id}`, data);
      userFormMsg.textContent = `Usuário #${updated.id} atualizado.`;
    } else {
      const created = await API.post('/usuarios', data);
      userFormMsg.textContent = `Usuário #${created.id} criado.`;
    }
    resetForm(userForm);
    userFormTitle.textContent = 'Criar Usuário';
    await carregarUsuarios();
  } catch (err) {
    userFormMsg.textContent = 'Erro: ' + err.message;
  }
});

btnUserFormReset.addEventListener('click', () => {
  resetForm(userForm);
  userFormTitle.textContent = 'Criar Usuário';
  userFormMsg.textContent = '';
});

btnUsersPaginar.addEventListener('click', carregarUsuarios);

// ---------- ANÚNCIOS ----------
const anuncioForm = document.getElementById('anuncioForm');
const anuncioFormTitle = document.getElementById('anuncioFormTitle');
const anuncioFormMsg = document.getElementById('anuncioFormMsg');
const btnAnuncioFormReset = document.getElementById('btnAnuncioFormReset');
const anunciosTableBody = document.querySelector('#anunciosTable tbody');
const anunciosInfo = document.getElementById('anunciosInfo');
const anunciosPage = document.getElementById('anunciosPage');
const anunciosLimit = document.getElementById('anunciosLimit');
const btnAnunciosPaginar = document.getElementById('btnAnunciosPaginar');

async function carregarAnuncios() {
  const params = {
    page: anunciosPage.value || 1,
    limit: anunciosLimit.value || 10
  };
  const data = await API.get('/anuncios', params);
  renderAnuncios(data);
}

function renderAnuncios({ items = [], total = 0, page = 1, limit = 10 } = {}) {
  anunciosTableBody.innerHTML = items.map(a => `
    <tr>
      <td>${a.id}</td>
      <td>${sanitize(a.titulo)}</td>
      <td>${sanitize(a.categoria || '')}</td>
      <td><span class="badge">${sanitize(a.tipo_negociacao)}</span></td>
      <td>${Number(a.preco).toFixed(2)}</td>
      <td>${a.usuario?.id ?? '-'}</td>
      <td class="action">
        <button class="btn" onclick='editarAnuncio(${a.id})'>Editar</button>
        <button class="btn" onclick='excluirAnuncio(${a.id})' style="background:var(--danger);border-color:#b91c1c">Excluir</button>
      </td>
    </tr>
  `).join('');
  anunciosInfo.textContent = `Total: ${total} • Página ${page} • Limite ${limit}`;
}

window.editarAnuncio = async function (id) {
  const a = await API.get(`/anuncios/${id}`);
  const data = {
    ...a,
    id_usuario: a.usuario?.id ?? '',
    fotos: a.fotos ? JSON.stringify(a.fotos) : ''
  };
  fillForm(anuncioForm, data);
  anuncioFormTitle.textContent = `Editar Anúncio #${id}`;
};

window.excluirAnuncio = async function (id) {
  if (!confirm(`Excluir anúncio #${id}?`)) return;
  await API.del(`/anuncios/${id}`);
  await carregarAnuncios();
  anuncioFormMsg.textContent = 'Anúncio excluído com sucesso.';
  resetForm(anuncioForm);
  anuncioFormTitle.textContent = 'Criar Anúncio';
};

// SUBMIT DE ANÚNCIO (normalização & validação de payload)
anuncioForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = formToObject(anuncioForm);

  // Limpa id vazio para não ir no create
  if (!data.id || String(data.id).trim() === '') delete data.id;

  // Remover campos vazios em texto
  ['titulo', 'descricao', 'categoria', 'fotos', 'validade', 'tipo_negociacao', 'id_usuario'].forEach(k => {
    if (data[k] !== undefined && String(data[k]).trim() === '') delete data[k];
  });

  // --------- NÚMEROS COM VÍRGULA ---------
  const toFloat = (v) => {
    if (v === undefined) return undefined;
    const s = String(v).replace(/\./g,'').replace(',', '.'); // "1.234,56" -> "1234.56"
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : NaN;
  };
  const toInt = (v) => {
    if (v === undefined) return undefined;
    const s = String(v).replace(/[^\d-]/g,''); // remove tudo que não é dígito/sinal
    const n = parseInt(s, 10);
    return Number.isFinite(n) ? n : NaN;
  };

  if (data.preco !== undefined) {
    const p = toFloat(data.preco);
    if (!Number.isFinite(p)) { alert('Preço inválido. Use números. Ex: 180.50'); return; }
    data.preco = p;
  }
  if (data.quantidade !== undefined) {
    const q = toInt(data.quantidade);
    if (!Number.isFinite(q)) { alert('Quantidade inválida. Use números inteiros.'); return; }
    data.quantidade = q;
  }

  // validade (YYYY-MM-DD) ou remove
  if (data.validade && !/^\d{4}-\d{2}-\d{2}$/.test(data.validade)) {
    alert('Validade deve estar no formato YYYY-MM-DD');
    return;
  }

  // fotos JSON ou remove
  if (data.fotos) {
    try { data.fotos = JSON.parse(data.fotos); }
    catch { alert('Fotos deve ser JSON válido. Ex: ["img1.png","img2.png"]'); return; }
  }

  // tipo_negociacao válido
  if (data.tipo_negociacao && !['venda', 'troca', 'ambos'].includes(data.tipo_negociacao)) {
    alert('Tipo de negociação inválido. Use venda, troca ou ambos.');
    return;
  }

  // relacionamento com usuário
  if (data.id_usuario) {
    const uid = toInt(data.id_usuario);
    if (!Number.isFinite(uid) || uid <= 0) { alert('ID de usuário inválido.'); return; }
    data.usuario = { id: uid };
  }
  delete data.id_usuario;

  try {
    if (data.id) {
      const id = data.id; delete data.id;
      const updated = await API.put(`/anuncios/${id}`, data);
      anuncioFormMsg.textContent = `Anúncio #${updated.id} atualizado.`;
    } else {
      const created = await API.post('/anuncios', data);
      anuncioFormMsg.textContent = `Anúncio #${created.id} criado.`;
    }
    resetForm(anuncioForm);
    anuncioFormTitle.textContent = 'Criar Anúncio';
    await carregarAnuncios();
  } catch (err) {
    anuncioFormMsg.textContent = 'Erro: ' + err.message;
  }
});

btnAnuncioFormReset.addEventListener('click', () => {
  resetForm(anuncioForm);
  anuncioFormTitle.textContent = 'Criar Anúncio';
  anuncioFormMsg.textContent = '';
});

btnAnunciosPaginar.addEventListener('click', carregarAnuncios);

// ---------- Utils ----------
function formToObject(form) {
  const fd = new FormData(form);
  return Object.fromEntries([...fd.entries()].map(([k, v]) => [k, v.trim?.() ?? v]));
}
function fillForm(form, obj) {
  [...form.elements].forEach(el => {
    if (!el.name) return;
    if (obj[el.name] !== undefined && obj[el.name] !== null) {
      el.value = obj[el.name];
    } else {
      el.value = '';
    }
  });
}
function resetForm(form) {
  form.reset();
  form.querySelector('input[name="id"]')?.setAttribute('value', '');
}
function sanitize(str) {
  return String(str).replace(/[&<>"'`]/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[s]));
}

// Carregamentos iniciais
(async function init() {
  try {
    await API.get('/health');
  } catch {
    alert('Não foi possível acessar o backend. Verifique se está rodando em http://localhost:3001 e se o CORS está habilitado.');
  }
  carregarUsuarios().catch(() => { });
  carregarAnuncios().catch(() => { });
})();
