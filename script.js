(() => {
  'use strict';

  // ===== Legendas das fotos (os textos das cartinhas ficam em cartinhas.js
  // e as perguntas do quiz ficam em perguntas.js) =====
  const legendas = ['Nossa primeira foto', 'Só nós dois', 'Meu sorriso favorito', 'Entre uma aula e outra', 'Cúmplices', 'Dia bom é com você', 'Olha a gente!', 'Minha dupla', 'Mais um pra coleção', 'Parabéns, meu amor', 'Você brilhando', 'Um brinde a você', 'Feliz por te ver feliz', 'Que venham muitos'];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tempo = ms => (reduzir.matches ? 0 : ms);
  const espera = ms => new Promise(res => setTimeout(res, tempo(ms)));
  const comFoco = el => { try { el.focus({ preventScroll: true }); } catch { el.focus(); } };
  const festa = n => {
    if (window.confetti) confetti({ particleCount: n, spread: 100, origin: { y: .65 }, disableForReducedMotion: true });
  };

  // No iOS Safari o :active só é aplicado em botões se existir um listener de toque
  document.addEventListener('touchstart', () => { }, { passive: true, capture: true });

  // ===== Trava a rolagem do fundo quando há um overlay aberto =====
  let travas = 0;
  function travar(travarSim) {
    travas = Math.max(0, travas + (travarSim ? 1 : -1));
    document.documentElement.classList.toggle('travado', travas > 0);
  }

  // ===== Coraçõezinhos flutuando discretamente ao fundo =====
  const coracoes = $('#coracoes');
  const coresCoracao = ['#e8608f', '#f48fb1', '#c92f66', '#ffd66b', '#f7b7cd'];
  const TOTAL_CORACOES = 12;
  for (let i = 0; i < TOTAL_CORACOES; i++) {
    const s = document.createElement('span');
    s.style.setProperty('--x', `${((i + .5) / TOTAL_CORACOES) * 100 + (Math.random() * 5 - 2.5)}%`);
    s.style.setProperty('--t', `${Math.round(12 + Math.random() * 12)}px`);
    s.style.setProperty('--d', `${(16 + Math.random() * 10).toFixed(1)}s`);
    s.style.setProperty('--atraso', `${(-(i * 2.3 + Math.random() * 4)).toFixed(1)}s`);
    s.style.setProperty('--deriva', `${Math.round(Math.random() * 56 - 28)}px`);
    s.style.setProperty('--op', (0.18 + Math.random() * 0.16).toFixed(2));
    s.style.setProperty('--c', coresCoracao[i % coresCoracao.length]);
    s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-10-9.2C.3 8.7 2 5 5.6 5c2 0 3.4 1 4.4 2.4C11 6 12.4 5 14.4 5 18 5 19.7 8.7 18 11.8 15.5 16.4 12 21 12 21z"/></svg>';
    coracoes.appendChild(s);
  }

  // ===== Navegação entre abas =====
  const abas = $$('main > section');
  const botoesNav = $$('.navbar button');
  let abaAtual = 'historia';

  function trocarAba(nome) {
    const alvo = document.getElementById(nome);
    if (!alvo || !alvo.matches('main > section') || nome === abaAtual) return;
    if (abaAtual === 'namoro') cancelarEnvelope();
    abaAtual = nome;
    abas.forEach(sec => sec.classList.toggle('on', sec === alvo));
    botoesNav.forEach(b => {
      const on = b.dataset.aba === nome;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }

  botoesNav.forEach(b => b.addEventListener('click', () => trocarAba(b.dataset.aba)));

  // ===== Fotos: entram aos poucos conforme a rolagem =====
  const observadorFotos = 'IntersectionObserver' in window
    ? new IntersectionObserver((entradas, obs) => {
      entradas.forEach(entrada => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('visivel');
        obs.unobserve(entrada.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;

  const contagemGrupos = { g1: 0, g2: 0, g3: 0 };

  legendas.forEach((legenda, i) => {
    const idGrupo = i === 0 ? 'g1' : i < 9 ? 'g2' : 'g3';
    const ordem = contagemGrupos[idGrupo]++;
    const fig = document.createElement('figure');
    fig.className = 'foto';
    fig.style.setProperty('--ordem', Math.min(ordem, 5));

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'foto-btn';
    botao.setAttribute('aria-label', `Ampliar foto: ${legenda}`);

    const img = document.createElement('img');
    img.src = `fotos/Foto${String(i + 1).padStart(2, '0')}.webp`;
    img.alt = legenda;
    img.loading = i === 0 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.draggable = false;

    botao.appendChild(img);
    botao.addEventListener('click', () => abrirLightbox(img.src, legenda));

    const legendaEl = document.createElement('figcaption');
    legendaEl.textContent = legenda;

    fig.append(botao, legendaEl);
    document.getElementById(idGrupo).appendChild(fig);

    if (observadorFotos) observadorFotos.observe(fig);
    else fig.classList.add('visivel');
  });

  // ===== Lightbox: foto ampliada com zoom suave =====
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxLegenda = $('#lightbox-legenda');
  let focoLightbox = null;
  let timerLightbox = null;
  let lightboxAberto = false;

  function abrirLightbox(src, legenda) {
    focoLightbox = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = legenda;
    lightboxLegenda.textContent = legenda;
    clearTimeout(timerLightbox);
    lightboxAberto = true;
    lightbox.hidden = false;
    void lightbox.offsetWidth;
    lightbox.classList.add('aberto');
    travar(true);
    comFoco($('#fechar-lightbox'));
  }

  function fecharLightbox() {
    if (!lightboxAberto) return;
    lightboxAberto = false;
    lightbox.classList.remove('aberto');
    travar(false);
    clearTimeout(timerLightbox);
    timerLightbox = setTimeout(() => {
      if (lightboxAberto) return;
      lightbox.hidden = true;
      lightboxImg.removeAttribute('src');
      if (focoLightbox && document.contains(focoLightbox)) comFoco(focoLightbox);
    }, tempo(360));
  }

  $('#fechar-lightbox').addEventListener('click', fecharLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) fecharLightbox(); });

  // ===== Motivos: envelopes que abrem cartinhas em tela cheia =====
  const cartinhas = Array.isArray(window.CARTINHAS) ? window.CARTINHAS : [];
  const listaMotivos = $('#lista-motivos');
  const overlayCartinha = $('#carta-overlay');
  const tituloCartinha = $('#cartinha-titulo');
  const textoCartinha = $('#cartinha-texto');
  const fecharCartinhaBtn = $('#fechar-cartinha');
  let focoCartinha = null;
  let timerCartinha = null;
  let cartinhaAberta = false;

  cartinhas.forEach((cartinha, i) => {
    const dados = cartinha || {};
    const titulo = dados.titulo ? String(dados.titulo) : `Motivo ${i + 1}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'motivo';
    btn.style.setProperty('--ordem', Math.min(i, 7));
    btn.setAttribute('aria-label', `Abrir cartinha ${i + 1}: ${titulo}`);

    const env = document.createElement('span');
    env.className = 'envelope-mini';
    env.setAttribute('aria-hidden', 'true');
    const selo = document.createElement('span');
    selo.className = 'selo-mini';
    selo.textContent = '💗';
    env.appendChild(selo);

    const num = document.createElement('span');
    num.className = 'motivo-num';
    num.textContent = `Motivo ${String(i + 1).padStart(2, '0')}`;

    const tit = document.createElement('span');
    tit.className = 'motivo-titulo';
    tit.textContent = titulo;

    btn.append(env, num, tit);
    btn.addEventListener('click', () => abrirCartinha(i));
    listaMotivos.appendChild(btn);
  });

  function abrirCartinha(i) {
    const dados = cartinhas[i];
    if (!dados) return;
    focoCartinha = document.activeElement;
    tituloCartinha.textContent = dados.titulo ? String(dados.titulo) : `Motivo ${i + 1}`;
    textoCartinha.textContent = dados.texto ? String(dados.texto) : '';
    clearTimeout(timerCartinha);
    cartinhaAberta = true;
    overlayCartinha.hidden = false;
    overlayCartinha.scrollTop = 0;
    void overlayCartinha.offsetWidth;
    overlayCartinha.classList.add('aberto');
    travar(true);
    comFoco(fecharCartinhaBtn);
  }

  function fecharCartinha() {
    if (!cartinhaAberta) return;
    cartinhaAberta = false;
    overlayCartinha.classList.remove('aberto');
    travar(false);
    clearTimeout(timerCartinha);
    timerCartinha = setTimeout(() => {
      if (cartinhaAberta) return;
      overlayCartinha.hidden = true;
      if (focoCartinha && document.contains(focoCartinha)) comFoco(focoCartinha);
    }, tempo(360));
  }

  fecharCartinhaBtn.addEventListener('click', fecharCartinha);
  overlayCartinha.addEventListener('click', e => { if (e.target === overlayCartinha) fecharCartinha(); });

  // ===== Segredo: quiz com progresso (perguntas em perguntas.js) =====
  const perguntas = Array.isArray(window.PERGUNTAS) ? window.PERGUNTAS : [];
  const quizEl = $('#quiz');
  const perguntaEl = $('#pergunta');
  const opcoesEl = $('#opcoes');
  const avisoEl = $('#aviso');
  const proximaBtn = $('#proxima');
  const progressoEl = $('#progresso');
  const barraProgresso = $('#progresso-barra');
  const contadorEl = $('#contador');
  let indicePergunta = 0;
  let respondida = false;
  let finalizado = false;

  function definirProgresso(pct) {
    const valor = Math.max(0, Math.min(100, Math.round(pct)));
    barraProgresso.style.width = `${valor}%`;
    progressoEl.setAttribute('aria-valuenow', String(valor));
  }

  function garantirVisivel(btn) {
    const navTopo = $('.navbar').getBoundingClientRect().top;
    const r = btn.getBoundingClientRect();
    if (r.bottom > navTopo - 14) {
      window.scrollBy({ top: Math.ceil(r.bottom - navTopo + 22), behavior: reduzir.matches ? 'auto' : 'smooth' });
    }
  }

  function animarQuiz() {
    quizEl.classList.remove('animar');
    void quizEl.offsetWidth;
    quizEl.classList.add('animar');
  }

  function finalizarQuiz() {
    finalizado = true;
    respondida = true;
    definirProgresso(100);
    contadorEl.textContent = 'Fim do segredo';
    perguntaEl.textContent = 'Acertou tudo! O segredo: eu escolheria você de novo. 💗';
    opcoesEl.innerHTML = '';
    avisoEl.textContent = '';
    avisoEl.classList.remove('fofo');
    proximaBtn.textContent = 'Jogar de novo';
    proximaBtn.classList.add('jogar-de-novo');
    proximaBtn.hidden = false;
    garantirVisivel(proximaBtn);
    animarQuiz();
    festa(120);
  }

  function mostrarPergunta() {
    finalizado = false;
    respondida = false;
    avisoEl.textContent = '';
    avisoEl.classList.remove('fofo');
    proximaBtn.hidden = true;
    proximaBtn.classList.remove('jogar-de-novo');
    opcoesEl.innerHTML = '';
    animarQuiz();

    if (!perguntas.length) {
      perguntaEl.textContent = 'O segredo ainda está sendo escrito… 💌';
      contadorEl.textContent = '';
      definirProgresso(0);
      return;
    }

    if (indicePergunta >= perguntas.length) {
      finalizarQuiz();
      return;
    }

    const atual = perguntas[indicePergunta] || {};
    const opcoes = Array.isArray(atual.opcoes) ? atual.opcoes : [];
    contadorEl.textContent = `Pergunta ${indicePergunta + 1} de ${perguntas.length}`;
    definirProgresso((indicePergunta / perguntas.length) * 100);
    perguntaEl.textContent = atual.pergunta ? String(atual.pergunta) : '';

    opcoes.forEach((texto, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opcao';
      b.textContent = String(texto);
      b.addEventListener('click', () => responder(b, i, atual));
      opcoesEl.appendChild(b);
    });
  }

  function responder(botao, indice, atual) {
    if (respondida) return;
    if (indice !== Number(atual.certa)) {
      botao.classList.remove('errada');
      void botao.offsetWidth;
      botao.classList.add('errada');
      avisoEl.classList.remove('fofo');
      avisoEl.textContent = 'Quase! Tenta outra, amor.';
      return;
    }

    respondida = true;
    botao.classList.add('certa');
    $$('.opcao', opcoesEl).forEach(b => {
      b.disabled = true;
      if (b !== botao) b.classList.add('apagada');
    });

    avisoEl.textContent = atual.respostaFofa ? String(atual.respostaFofa) : 'Isso! Você me conhece bem. 💗';
    avisoEl.classList.add('fofo');
    definirProgresso(((indicePergunta + 1) / perguntas.length) * 100);

    const ultima = indicePergunta + 1 >= perguntas.length;
    proximaBtn.textContent = ultima ? 'Ver resultado 💌' : 'Próxima pergunta →';
    proximaBtn.hidden = false;
    garantirVisivel(proximaBtn);
  }

  proximaBtn.addEventListener('click', () => {
    if (finalizado) {
      indicePergunta = 0;
      mostrarPergunta();
      return;
    }
    indicePergunta++;
    mostrarPergunta();
  });

  mostrarPergunta();

  // ===== Namoro: botão "Não" que foge e nunca sai da área visível =====
  const pedido = $('#pedido');
  const final = $('#final');
  const escolha = $('.escolha');
  const sim = $('#sim');
  const nao = $('#nao');
  const navbar = $('.navbar');

  function limitesNao(w, h) {
    const navTopo = navbar.getBoundingClientRect().top;
    const vv = window.visualViewport;
    const topoVisivel = vv ? vv.offsetTop : 0;
    const baseVisivel = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const css = getComputedStyle(document.documentElement);
    const sat = Math.max(0, parseFloat(css.getPropertyValue('--sat')) || 0);
    const sal = Math.max(0, parseFloat(css.getPropertyValue('--sal')) || 0);
    const sar = Math.max(0, parseFloat(css.getPropertyValue('--sar')) || 0);
    const margem = 12;
    const minX = sal + margem;
    const maxX = Math.max(minX, window.innerWidth - sar - margem - w);
    const minY = topoVisivel + sat + margem;
    const maxY = Math.max(minY, Math.min(baseVisivel, navTopo) - margem - h);
    return { minX, maxX, minY, maxY };
  }

  function fugir() {
    if (nao.hidden) return;
    if (!nao.classList.contains('solto')) {
      escolha.classList.add('solto');
      nao.classList.add('solto');
    }
    const r = nao.getBoundingClientRect();
    const lim = limitesNao(r.width, r.height);
    const simR = sim.getBoundingClientRect();
    let x = lim.minX;
    let y = lim.minY;
    for (let tentativa = 0; tentativa < 16; tentativa++) {
      x = lim.minX + Math.random() * (lim.maxX - lim.minX);
      y = lim.minY + Math.random() * (lim.maxY - lim.minY);
      const longeDoSim = x + r.width < simR.left - 10 || x > simR.right + 10 || y + r.height < simR.top - 10 || y > simR.bottom + 10;
      if (longeDoSim || lim.maxY - lim.minY < 170) break;
    }
    nao.style.left = `${Math.round(x)}px`;
    nao.style.top = `${Math.round(y)}px`;
  }

  function manterNaoDentro() {
    if (!nao.classList.contains('solto') || nao.hidden) return;
    const r = nao.getBoundingClientRect();
    const lim = limitesNao(r.width, r.height);
    const x = Math.min(Math.max(r.left, lim.minX), lim.maxX);
    const y = Math.min(Math.max(r.top, lim.minY), lim.maxY);
    if (Math.abs(x - r.left) > .5) nao.style.left = `${Math.round(x)}px`;
    if (Math.abs(y - r.top) > .5) nao.style.top = `${Math.round(y)}px`;
  }

  if ('onpointerdown' in window) {
    nao.addEventListener('pointerdown', e => { e.preventDefault(); fugir(); });
    nao.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') fugir(); });
  } else {
    nao.addEventListener('touchstart', e => { e.preventDefault(); fugir(); }, { passive: false });
    nao.addEventListener('mousedown', e => { e.preventDefault(); fugir(); });
  }
  nao.addEventListener('click', e => e.preventDefault());
  nao.addEventListener('focus', fugir);
  window.addEventListener('resize', manterNaoDentro);
  window.addEventListener('orientationchange', () => setTimeout(manterNaoDentro, 260));
  window.addEventListener('scroll', manterNaoDentro, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', manterNaoDentro);
    window.visualViewport.addEventListener('scroll', manterNaoDentro);
  }

  sim.addEventListener('click', async () => {
    if (sim.disabled) return;
    sim.disabled = true;
    pedido.classList.add('saindo');
    await espera(320);
    pedido.hidden = true;
    pedido.classList.remove('saindo');
    final.hidden = false;
    window.scrollTo(0, 0);
    festa(90);
  });

  // ===== Envelope final: tremer, abrir a aba, a carta sobe, depois confetes + foto =====
  const envelope = $('#envelope');
  const cartaNamoro = $('#carta');
  const fecharCartaNamoroBtn = $('#fechar-carta-namoro');
  let abrindoEnvelope = false;
  let cartaNamoroAberta = false;
  let focoCartaNamoro = null;
  let timerCarta = null;
  let seqEnvelope = 0;
  let seqCarta = 0;

  async function abrirCartaNamoro() {
    const atual = ++seqCarta;
    clearTimeout(timerCarta);
    focoCartaNamoro = document.activeElement;
    cartaNamoroAberta = true;
    cartaNamoro.hidden = false;
    cartaNamoro.classList.remove('aberto', 'conteudo');
    cartaNamoro.scrollTop = 0;
    void cartaNamoro.offsetWidth;
    cartaNamoro.classList.add('aberto');
    travar(true);
    comFoco(fecharCartaNamoroBtn);

    await espera(600);
    if (atual !== seqCarta || !cartaNamoroAberta) return;
    cartaNamoro.classList.add('conteudo');
    festa(180);

    await espera(450);
    if (atual === seqCarta && cartaNamoroAberta) festa(100);
  }

  function fecharCartaNamoro() {
    if (!cartaNamoroAberta) return;
    cartaNamoroAberta = false;
    seqCarta++;
    cartaNamoro.classList.remove('aberto');
    travar(false);
    clearTimeout(timerCarta);
    timerCarta = setTimeout(() => {
      if (cartaNamoroAberta) return;
      cartaNamoro.hidden = true;
      cartaNamoro.classList.remove('conteudo');
      if (focoCartaNamoro && document.contains(focoCartaNamoro)) comFoco(focoCartaNamoro);
    }, tempo(600));
  }

  async function sequenciaEnvelope() {
    abrindoEnvelope = true;
    const atual = ++seqEnvelope;
    envelope.classList.add('tremer');
    await espera(520);
    if (atual !== seqEnvelope) return;
    envelope.classList.remove('tremer');
    envelope.classList.add('aberta');
    await espera(420);
    if (atual !== seqEnvelope) return;
    abrindoEnvelope = false;
    abrirCartaNamoro();
  }

  function cancelarEnvelope() {
    abrindoEnvelope = false;
    seqEnvelope++;
    envelope.classList.remove('tremer');
    if (cartaNamoroAberta) fecharCartaNamoro();
  }

  envelope.addEventListener('click', () => {
    if (abrindoEnvelope) return;
    if (envelope.classList.contains('aberta')) {
      if (!cartaNamoroAberta) abrirCartaNamoro();
      return;
    }
    sequenciaEnvelope();
  });

  fecharCartaNamoroBtn.addEventListener('click', fecharCartaNamoro);
  cartaNamoro.addEventListener('click', e => { if (e.target === cartaNamoro) fecharCartaNamoro(); });

  // ===== Esc fecha o overlay que estiver aberto =====
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!lightbox.hidden) fecharLightbox();
    else if (cartinhaAberta) fecharCartinha();
    else if (cartaNamoroAberta) fecharCartaNamoro();
  });
})();
