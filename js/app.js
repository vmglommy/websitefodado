(() => {
'use strict';

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const byId = id => PRODUTOS.find(p => p.id === id);
const ico = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const setTitle = t => { document.title = `${t} | TECHBOOK`; };
const CHECK = '<path d="m5 12 5 5 9-10"/>';

/* ---------- carrinho (LocalStorage) ---------- */
const KEY = 'techbook:carrinho';
const cart = (() => {
  try {
    const c = JSON.parse(localStorage.getItem(KEY)) || {};
    return Object.fromEntries(Object.entries(c).filter(([id, q]) => byId(id) && q > 0));
  } catch { return {}; }
})();
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const total = () => Object.entries(cart).reduce((s, [id, q]) => s + byId(id).preco * q, 0);
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* armazenamento indisponível */ }
  const b = $('#badge');
  b.textContent = count();
  b.hidden = !count();
}
function bump() {
  const b = $('#badge');
  b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
const add = id => { cart[id] = Math.min((cart[id] || 0) + 1, 10); save(); bump(); };
const setQty = (id, q) => { if (q <= 0) delete cart[id]; else cart[id] = Math.min(q, 10); save(); };

let ultimoPedido = null;
let toastTimer;
function toast(html) {
  const t = $('#toast');
  t.innerHTML = `<span>${html}</span><a href="#/carrinho">Ver carrinho</a>`;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 3200);
}
function flash(btn) {
  const txt = btn.textContent;
  btn.classList.add('ok'); btn.textContent = 'Adicionado';
  setTimeout(() => { btn.classList.remove('ok'); btn.textContent = txt; }, 1400);
}

/* ---------- componentes ---------- */
const card = p => `
  <article class="card">
    <a class="card-capa" href="#/produto/${p.id}" aria-label="Ver detalhes de ${esc(p.titulo)}">${capa(p)}</a>
    <div class="card-body">
      <span class="cat">${p.categoria}</span>
      <h3>${p.titulo}</h3>
      <p>${p.descricao}</p>
      <div class="card-foot"><strong class="preco">${brl(p.preco)}</strong></div>
      <div class="card-btns">
        <a class="btn sm" href="#/produto/${p.id}">Detalhes</a>
        <button class="btn sm pri" data-add="${p.id}">Adicionar</button>
      </div>
    </div>
  </article>`;

const resumoPedido = cta => `
  <aside class="resumo">
    <h2 class="h3">Resumo do pedido</h2>
    <dl>
      <div><dt>Itens</dt><dd>${count()}</dd></div>
      <div><dt>Subtotal</dt><dd>${brl(total())}</dd></div>
      <div><dt>Entrega digital</dt><dd>Grátis</dd></div>
      <div class="tot"><dt>Total</dt><dd>${brl(total())}</dd></div>
    </dl>
    ${cta ? '<a class="btn pri full" href="#/checkout">Finalizar compra</a><a class="btn full" href="#/catalogo">Continuar comprando</a>' : ''}
  </aside>`;

/* ---------- páginas ---------- */
function home() {
  setTitle('Início');
  const top = [...PRODUTOS].sort((a, b) => b.vendas - a.vendas);
  const hero = ['python-do-zero-ao-avancado', 'arquitetura-de-computadores', 'seguranca-da-informacao'].map(byId);
  app.innerHTML = `
    <section class="hero wrap">
      <div>
        <h1>Aprenda TI do circuito ao código.</h1>
        <p class="lead">E-books em português que explicam como software e hardware funcionam de verdade, com exemplos práticos e exercícios em cada capítulo.</p>
        <div class="acoes">
          <a class="btn pri" href="#/catalogo">Ver catálogo</a>
          <a class="btn" href="#/categorias">Explorar categorias</a>
        </div>
        <div class="term" aria-hidden="true"><i></i><i></i><i></i>
          <p class="t1"><b>$</b> techbook --abrir catalogo</p>
          <p class="t2">12 e-books carregados</p>
        </div>
      </div>
      <div class="pilha">${hero.map(p => `<a href="#/produto/${p.id}" aria-label="${esc(p.titulo)}">${capa(p)}</a>`).join('')}</div>
    </section>

    <div class="wrap tags" aria-hidden="true">${['Python', 'Linux', 'SQL', 'HTML e CSS', 'Redes', 'Segurança', 'CPU e memória', 'Montagem', 'Eletrônica'].map(t => `<span>${t}</span>`).join('')}</div>

    <section class="sec wrap">
      <div class="sec-head"><h2>Mais vendidos</h2><a class="link" href="#/catalogo">Ver todos os e-books</a></div>
      <div class="grid">${top.slice(0, 4).map(card).join('')}</div>
    </section>

    <section class="sec wrap">
      <h2>Escolha por onde começar</h2>
      <div class="duo">${Object.entries(CATEGORIAS).map(([nome, c]) => `
        <a class="tile" href="#/catalogo/${c.slug}">
          ${ico(c.icone)}<h3>${nome}</h3><p>${c.desc}</p>
          <span class="mut">${PRODUTOS.filter(p => p.categoria === nome).length} e-books</span>
        </a>`).join('')}
      </div>
    </section>

    <section class="sec wrap">
      <h2>Por que estudar com a TECHBOOK</h2>
      <div class="bens">${BENEFICIOS.map(b => `<div>${ico(b.i)}<h3>${b.t}</h3><p>${b.d}</p></div>`).join('')}</div>
    </section>

    <section class="wrap">
      <div class="cta">
        <h2>Comece pelo e-book mais vendido.</h2>
        <p>${top[0].descricao}</p>
        <a class="btn pri" href="#/produto/${top[0].id}">Conhecer ${top[0].titulo}</a>
      </div>
    </section>`;
}

function catalogo(catSlug) {
  setTitle('Catálogo');
  const st = { q: '', cat: catSlug || 'todos', ord: 'rel' };
  const nomes = { todos: 'Todos', software: 'Software', hardware: 'Hardware' };
  app.innerHTML = `
    <section class="wrap sec">
      <h1>Catálogo de e-books</h1>
      <p class="lead">Busque pelo nome, filtre por categoria e ordene pelo preço.</p>
      <div class="filtros">
        <label class="busca"><span class="sr">Buscar e-book pelo nome</span>
          ${ico('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}
          <input id="q" type="search" placeholder="Buscar pelo nome do e-book" autocomplete="off">
        </label>
        <div class="chips" role="group" aria-label="Categoria">
          ${Object.entries(nomes).map(([k, v]) => `<button class="chip" data-c="${k}">${v}</button>`).join('')}
        </div>
        <label class="ord"><span class="sr">Ordenar por</span>
          <select id="ord">
            <option value="rel">Mais vendidos</option>
            <option value="asc">Menor preço</option>
            <option value="desc">Maior preço</option>
            <option value="az">Nome (A–Z)</option>
          </select>
        </label>
      </div>
      <p id="resumo"></p>
      <div class="grid" id="lista"></div>
    </section>`;

  const sorts = {
    rel: (a, b) => b.vendas - a.vendas,
    asc: (a, b) => a.preco - b.preco,
    desc: (a, b) => b.preco - a.preco,
    az: (a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR')
  };
  const draw = () => {
    const q = norm(st.q.trim());
    const l = PRODUTOS
      .filter(p => {
        const correspondeCategoria = st.cat === 'todos' || norm(p.categoria) === st.cat;
        const campos = norm(`${p.titulo} ${p.curto || ''} ${p.descricao} ${p.categoria}`);
        return correspondeCategoria && campos.includes(q);
      })
      .sort(sorts[st.ord]);
    $('#lista').innerHTML = l.map(card).join('') ||
      '<div class="vazio"><p>Nenhum e-book encontrado com esses filtros.</p><button class="btn" id="limpar">Limpar filtros</button></div>';
    $('#resumo').textContent = `${l.length} ${l.length === 1 ? 'e-book encontrado' : 'e-books encontrados'}`;
    document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.c === st.cat));
  };
  $('#q').addEventListener('input', e => { st.q = e.target.value; draw(); });
  $('#ord').addEventListener('change', e => { st.ord = e.target.value; draw(); });
  $('.chips').addEventListener('click', e => {
    const c = e.target.closest('[data-c]');
    if (c) { st.cat = c.dataset.c; draw(); }
  });
  $('#lista').addEventListener('click', e => {
    if (e.target.id === 'limpar') {
      Object.assign(st, { q: '', cat: 'todos', ord: 'rel' });
      $('#q').value = ''; $('#ord').value = 'rel'; draw();
    }
  });
  draw();
}

function categorias() {
  setTitle('Categorias');
  app.innerHTML = `
    <section class="wrap sec">
      <h1>Categorias</h1>
      <p class="lead">Duas trilhas de estudo: uma para quem quer programar e outra para quem quer entender a máquina.</p>
      <div class="duo">${Object.entries(CATEGORIAS).map(([nome, c]) => `
        <div class="painel">
          <div class="painel-top">${ico(c.icone)}<h2>${nome}</h2></div>
          <p>${c.desc}</p>
          <ul class="lista">${PRODUTOS.filter(p => p.categoria === nome).map(p =>
            `<li><a href="#/produto/${p.id}"><span>${p.titulo}</span><span class="mut">${brl(p.preco)}</span></a></li>`).join('')}</ul>
          <a class="btn pri" href="#/catalogo/${c.slug}">Ver e-books de ${nome}</a>
        </div>`).join('')}
      </div>
    </section>`;
}

function sobre() {
  setTitle('Sobre');
  app.innerHTML = `
    <section class="wrap sec">
      <h1>Conhecimento de TI ao alcance de todos.</h1>
      <p class="lead">A TECHBOOK é uma loja fictícia de e-books criada como projeto de um curso técnico de Tecnologia da Informação.</p>
      <div class="cols3">
        <div><h3>Missão</h3><p>Democratizar o conhecimento tecnológico por meio de materiais digitais claros, acessíveis e em português.</p></div>
        <div><h3>Objetivo</h3><p>Ajudar estudantes e iniciantes a entender software e hardware, do primeiro “Olá, mundo” à montagem do primeiro computador.</p></div>
        <div><h3>Como trabalhamos</h3><p>Todo e-book segue a mesma estrutura: conceito, exemplo prático, exercício e gabarito comentado.</p></div>
      </div>
      <h2 class="h3 gap">O que há por trás do site</h2>
      <p class="texto">O projeto usa HTML5, CSS3 e JavaScript puro, sem bibliotecas externas. O carrinho fica salvo no LocalStorage do navegador e nenhum pagamento ou envio de dados real acontece.</p>
      <div class="acoes"><a class="btn pri" href="#/catalogo">Conhecer o catálogo</a></div>
    </section>`;
}

function produto(id) {
  const p = byId(id);
  if (!p) return naoEncontrada();
  setTitle(p.titulo);
  const rel = PRODUTOS.filter(x => x.categoria === p.categoria && x.id !== p.id).slice(0, 4);
  app.innerHTML = `
    <section class="wrap sec">
      <a class="voltar" href="#/catalogo">Voltar ao catálogo</a>
      <div class="det">
        <div class="det-capa">${capa(p)}</div>
        <div class="det-info">
          <span class="cat">${p.categoria}</span>
          <h1>${p.titulo}</h1>
          <p class="lead">${p.descricao}</p>
          <dl class="ficha">
            <div><dt>Nível</dt><dd>${p.nivel}</dd></div>
            <div><dt>Páginas</dt><dd>${p.paginas}</dd></div>
            <div><dt>Formato</dt><dd>PDF e EPUB</dd></div>
            <div><dt>Idioma</dt><dd>Português</dd></div>
          </dl>
          <div class="compra">
            <strong class="preco big">${brl(p.preco)}</strong>
            <div class="acoes">
              <button class="btn pri" data-add="${p.id}">Adicionar ao carrinho</button>
              <button class="btn" data-buy="${p.id}">Comprar agora</button>
            </div>
          </div>
          <h2 class="h3">Sobre este e-book</h2>
          <p>${p.longa}</p>
          <h2 class="h3">Conteúdo abordado</h2>
          <ul class="topicos">${p.topicos.map(t => `<li>${ico(CHECK)}<span>${t}</span></li>`).join('')}</ul>
        </div>
      </div>
      <div class="sec-head rel"><h2>Mais em ${p.categoria}</h2></div>
      <div class="grid">${rel.map(card).join('')}</div>
    </section>`;
}

function carrinho() {
  setTitle('Carrinho');
  const ids = Object.keys(cart);
  if (!ids.length) {
    app.innerHTML = `
      <section class="wrap sec vazio-pg">
        <h1>Seu carrinho está vazio</h1>
        <p class="lead">Escolha um e-book no catálogo e ele aparece aqui.</p>
        <div class="acoes"><a class="btn pri" href="#/catalogo">Ir para o catálogo</a></div>
      </section>`;
    return;
  }
  const itens = ids.map(id => {
    const p = byId(id), q = cart[id];
    return `
      <li class="item">
        <a class="item-capa" href="#/produto/${id}" aria-label="${esc(p.titulo)}">${capa(p)}</a>
        <div class="item-info">
          <span class="cat">${p.categoria}</span>
          <a href="#/produto/${id}"><h3>${p.titulo}</h3></a>
          <span class="mut">${brl(p.preco)} cada</span>
        </div>
        <div class="qtd" role="group" aria-label="Quantidade de ${esc(p.titulo)}">
          <button data-dec="${id}" aria-label="Diminuir quantidade">−</button>
          <output>${q}</output>
          <button data-inc="${id}" aria-label="Aumentar quantidade">+</button>
        </div>
        <strong class="item-total">${brl(p.preco * q)}</strong>
        <button class="rm" data-rm="${id}" aria-label="Remover ${esc(p.titulo)}">${ico('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')}</button>
      </li>`;
  }).join('');
  app.innerHTML = `
    <section class="wrap sec">
      <h1>Carrinho</h1>
      <div class="carrinho"><ul class="itens">${itens}</ul>${resumoPedido(true)}</div>
    </section>`;
}

function checkout() {
  if (!count()) { location.hash = '#/carrinho'; return; }
  setTitle('Finalizar compra');
  app.innerHTML = `
    <section class="wrap sec">
      <h1>Finalizar compra</h1>
      <p class="aviso">Ambiente de demonstração: nenhum pagamento é processado. Use dados fictícios.</p>
      <div class="carrinho">
        <form id="form" class="form" novalidate>
          <h2 class="h3">Seus dados</h2>
          <label>Nome completo<input name="nome" autocomplete="off"><small class="erro" data-e="nome"></small></label>
          <label>E-mail<input name="email" type="email" autocomplete="off"><small class="erro" data-e="email"></small></label>
          <button class="btn pri" type="submit">Confirmar compra</button>
        </form>
        <aside class="resumo">
          <h2 class="h3">Resumo do pedido</h2>
          <ul class="mini">${Object.keys(cart).map(id => `<li><span>${cart[id]}× ${byId(id).titulo}</span><span>${brl(byId(id).preco * cart[id])}</span></li>`).join('')}</ul>
          <div class="tot"><span>Total</span><span>${brl(total())}</span></div>
        </aside>
      </div>
    </section>`;
  $('#form').addEventListener('input', e => {
    if (e.target.name === 'nome') $('[data-e=nome]', $('#form')).textContent = '';
    if (e.target.name === 'email') $('[data-e=email]', $('#form')).textContent = '';
  });
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, el = f.elements, nome = el.nome.value.trim(), email = el.email.value.trim();
    const en = nome.length < 3 ? 'Informe seu nome completo.' : '';
    const ee = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Informe um e-mail válido, como nome@exemplo.com.';
    $('[data-e=nome]', f).textContent = en;
    $('[data-e=email]', f).textContent = ee;
    if (en || ee) { (en ? el.nome : el.email).focus(); return; }
    ultimoPedido = {
      num: `TB-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      nome, email, total: total(),
      itens: Object.keys(cart).map(id => ({ titulo: byId(id).titulo, q: cart[id], sub: byId(id).preco * cart[id] }))
    };
    try { sessionStorage.setItem('techbook:pedido', JSON.stringify(ultimoPedido)); } catch { /* ignora */ }
    const submit = f.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Pedido confirmado';
    Object.keys(cart).forEach(k => delete cart[k]);
    save();
    location.hash = '#/confirmacao';
  });
}

function confirmacao() {
  let p = ultimoPedido;
  if (!p) { try { p = JSON.parse(sessionStorage.getItem('techbook:pedido')); } catch { p = null; } }
  if (!p) { location.hash = '#/'; return; }
  setTitle('Compra confirmada');
  app.innerHTML = `
    <section class="wrap sec confirma">
      <svg class="check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="m15 27 8 8 15-17"/></svg>
      <h1>Compra confirmada</h1>
      <p class="lead">Obrigado, ${esc(p.nome.split(' ')[0])}. Este é um pedido de demonstração: nenhuma cobrança foi feita e nenhum e-mail foi enviado para ${esc(p.email)}.</p>
      <div class="pedido"><span>Número do pedido</span><strong>${p.num}</strong></div>
      <ul class="mini">${p.itens.map(i => `<li><span>${i.q}× ${i.titulo}</span><span>${brl(i.sub)}</span></li>`).join('')}</ul>
      <div class="tot"><span>Total</span><span>${brl(p.total)}</span></div>
      <div class="acoes"><a class="btn pri" href="#/catalogo">Voltar ao catálogo</a><a class="btn" href="#/">Ir para o início</a></div>
    </section>`;
}

function naoEncontrada() {
  setTitle('Página não encontrada');
  app.innerHTML = `
    <section class="wrap sec vazio-pg">
      <h1>Página não encontrada</h1>
      <p class="lead">O endereço que você abriu não existe na TECHBOOK.</p>
      <div class="acoes"><a class="btn pri" href="#/">Voltar ao início</a></div>
    </section>`;
}

/* ---------- roteador ---------- */
const rotas = [
  [/^\/?$/, home],
  [/^\/catalogo(?:\/(software|hardware))?$/, catalogo],
  [/^\/categorias$/, categorias],
  [/^\/sobre$/, sobre],
  [/^\/produto\/([\w-]+)$/, produto],
  [/^\/carrinho$/, carrinho],
  [/^\/checkout$/, checkout],
  [/^\/confirmacao$/, confirmacao]
];

function render(manterScroll) {
  const path = location.hash.slice(1) || '/';
  const r = rotas.find(([re]) => re.test(path));
  if (r) r[1](...path.match(r[0]).slice(1)); else naoEncontrada();

  const sec = path.split('/')[1] || 'inicio';
  const chave = sec === 'produto' ? 'catalogo' : sec;
  document.querySelectorAll('#menu a').forEach(a => {
    const on = a.dataset.r === chave;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  $('#menu').classList.remove('open');
  $('#burger').setAttribute('aria-expanded', 'false');
  if (!manterScroll) { window.scrollTo(0, 0); app.focus({ preventScroll: true }); }
}

/* ---------- eventos globais ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add],[data-buy],[data-inc],[data-dec],[data-rm],#burger');
  if (!b) return;
  const d = b.dataset;
  if (b.id === 'burger') {
    const aberto = $('#menu').classList.toggle('open');
    b.setAttribute('aria-expanded', aberto);
  } else if (d.add) {
    add(d.add); flash(b);
    toast(`<b>${esc(byId(d.add).titulo)}</b> foi adicionado.`);
  } else if (d.buy) {
    if (!cart[d.buy]) add(d.buy);
    location.hash = '#/carrinho';
  } else if (d.inc) {
    if (cart[d.inc] >= 10) { toast('Limite de 10 unidades por e-book.'); return; }
    setQty(d.inc, cart[d.inc] + 1); render(true);
  }
  else if (d.dec) { setQty(d.dec, cart[d.dec] - 1); render(true); }
  else if (d.rm) { setQty(d.rm, 0); render(true); }
});
window.addEventListener('hashchange', () => render(false));

$('#ano').textContent = new Date().getFullYear();
save();
render(false);
})();
