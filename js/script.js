/* =========================================================
   Portfólio de Rebeca Briolli Borges
   JavaScript puro (sem bibliotecas)
   ========================================================= */

// ---------- 1. TEMA CLARO / ESCURO ----------
var botaoTema = document.getElementById('botao-tema');

// Aplica o tema na tela e atualiza o texto do botão
function aplicarTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);
  botaoTema.setAttribute('aria-pressed', tema === 'escuro');
  botaoTema.querySelector('.rotulo').textContent = tema === 'escuro' ? 'Tema claro' : 'Tema escuro';
}

// Ao carregar, o tema já foi definido no <head>; aqui só sincronizamos o botão
aplicarTema(document.documentElement.getAttribute('data-theme') || 'claro');

botaoTema.addEventListener('click', function () {
  var novoTema = document.documentElement.getAttribute('data-theme') === 'escuro' ? 'claro' : 'escuro';
  aplicarTema(novoTema);
  // Guarda a escolha no navegador (em try/catch porque pode estar bloqueado)
  try { localStorage.setItem('tema', novoTema); } catch (e) { /* sem armazenamento: tudo bem */ }
});


// ---------- 2. MENU RESPONSIVO (celular) ----------
var botaoMenu = document.getElementById('botao-menu');
var menu = document.getElementById('menu');

function alternarMenu(abrir) {
  menu.classList.toggle('aberto', abrir);
  botaoMenu.setAttribute('aria-expanded', abrir);
  botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
}

botaoMenu.addEventListener('click', function () {
  alternarMenu(!menu.classList.contains('aberto'));
});

// Fecha o menu depois de escolher uma tela
menu.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function () { alternarMenu(false); });
});


// ---------- 3. NAVEGAÇÃO ENTRE TELAS (sem rolagem) ----------
// Cada <section class="tela"> funciona como uma "página": só uma fica visível por vez.
var principal = document.getElementById('principal');
var telas = document.querySelectorAll('.tela');
var linksMenu = document.querySelectorAll('.menu a');

// Mostra a tela cujo id foi informado e esconde as demais
function mostrarTela(id, moverFoco) {
  var existe = Array.prototype.some.call(telas, function (tela) { return tela.id === id; });
  if (!existe) { id = 'sobre'; }            // se o endereço não for de uma tela, volta para o início

  telas.forEach(function (tela) {
    tela.hidden = (tela.id !== id);         // esconde todas, menos a escolhida
  });

  // Destaca no menu o link da tela atual
  linksMenu.forEach(function (link) {
    link.classList.toggle('ativo', link.getAttribute('href') === '#' + id);
    if (link.getAttribute('href') === '#' + id) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  principal.scrollTop = 0;                  // começa sempre do topo da tela

  // Acessibilidade: leva o foco ao título da nova tela (para leitores de tela)
  if (moverFoco) {
    var titulo = document.getElementById(id).querySelector('h1, h2');
    if (titulo) {
      titulo.setAttribute('tabindex', '-1');
      titulo.focus({ preventScroll: true });
    }
  }
}

// Quando o link do menu muda o endereço (#formacao, #contato...), trocamos a tela
window.addEventListener('hashchange', function () {
  mostrarTela(window.location.hash.replace('#', ''), true);
});

// Ao abrir o site, mostra a tela indicada no endereço (ou a inicial)
mostrarTela(window.location.hash.replace('#', ''), false);


// ---------- 4. FORMULÁRIO DE CONTATO ----------
var formulario = document.getElementById('formulario-contato');
var campoNome = document.getElementById('nome');
var campoEmail = document.getElementById('email');
var campoMensagem = document.getElementById('mensagem');

// Formato básico de e-mail: texto + @ + domínio + ponto + extensão (ex.: usuario@dominio.com)
var formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Mostra ou limpa a mensagem de erro de um campo
function definirErro(campo, mensagem) {
  var area = document.getElementById('erro-' + campo.id);
  area.textContent = mensagem;
  campo.parentElement.classList.toggle('invalido', mensagem !== '');
  campo.setAttribute('aria-invalid', mensagem !== '');
}

// Valida os três campos; devolve o primeiro campo com problema (ou null se estiver tudo certo)
function validarFormulario() {
  var primeiroInvalido = null;

  var nome = campoNome.value.trim();
  if (nome === '') {
    definirErro(campoNome, 'Informe seu nome.');
    primeiroInvalido = primeiroInvalido || campoNome;
  } else {
    definirErro(campoNome, '');
  }

  var email = campoEmail.value.trim();
  if (email === '') {
    definirErro(campoEmail, 'Informe seu e-mail.');
    primeiroInvalido = primeiroInvalido || campoEmail;
  } else if (!formatoEmail.test(email)) {
    definirErro(campoEmail, 'Digite um e-mail válido, como usuario@dominio.com.');
    primeiroInvalido = primeiroInvalido || campoEmail;
  } else {
    definirErro(campoEmail, '');
  }

  var mensagem = campoMensagem.value.trim();
  if (mensagem === '') {
    definirErro(campoMensagem, 'Escreva uma mensagem.');
    primeiroInvalido = primeiroInvalido || campoMensagem;
  } else {
    definirErro(campoMensagem, '');
  }

  return primeiroInvalido;
}

formulario.addEventListener('submit', function (evento) {
  evento.preventDefault();               // impede o envio real da página

  var invalido = validarFormulario();
  if (invalido) {
    invalido.focus();                    // leva o cursor ao primeiro campo com erro
    return;
  }

  // SIMULAÇÃO do envio: nada é enviado para servidor algum.
  formulario.reset();                    // limpa os campos
  abrirModal();                          // mostra "Mensagem enviada com sucesso!"
});

// Some o erro de um campo assim que a pessoa volta a digitar nele
[campoNome, campoEmail, campoMensagem].forEach(function (campo) {
  campo.addEventListener('input', function () { definirErro(campo, ''); });
});


// ---------- 5. MODAL DE CONFIRMAÇÃO ----------
var modal = document.getElementById('modal');
var botaoFecharModal = document.getElementById('modal-fechar');

function abrirModal() {
  modal.hidden = false;
  botaoFecharModal.focus();              // acessibilidade: foco vai para o botão do modal
}

function fecharModal() {
  modal.hidden = true;
}

botaoFecharModal.addEventListener('click', fecharModal);

// Clicar fora da caixa também fecha
modal.addEventListener('click', function (evento) {
  if (evento.target === modal) { fecharModal(); }
});

// Tecla Esc fecha o modal
document.addEventListener('keydown', function (evento) {
  if (evento.key === 'Escape' && !modal.hidden) { fecharModal(); }
});


// ---------- 6. ANO AUTOMÁTICO NO RODAPÉ ----------
document.getElementById('ano').textContent = new Date().getFullYear();