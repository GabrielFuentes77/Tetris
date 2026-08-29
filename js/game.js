"use strict";
const canvas = document.querySelector("#jogo"),
  ctx = canvas.getContext("2d"),
  preview = document.querySelector("#preview"),
  pctx = preview.getContext("2d");
const COLS = 10,
  ROWS = 20,
  T = 30,
  cores = [
    "",
    "#58d8ff",
    "#ffd15a",
    "#b873ff",
    "#69e4a4",
    "#ff5c78",
    "#668cff",
    "#ff944d",
  ];
const formatos = {
  I: [[1, 1, 1, 1]],
  O: [
    [2, 2],
    [2, 2],
  ],
  T: [
    [0, 3, 0],
    [3, 3, 3],
  ],
  S: [
    [0, 4, 4],
    [4, 4, 0],
  ],
  Z: [
    [5, 5, 0],
    [0, 5, 5],
  ],
  J: [
    [6, 0, 0],
    [6, 6, 6],
  ],
  L: [
    [0, 0, 7],
    [7, 7, 7],
  ],
};
let grade,
  peca,
  proxima,
  estado = "menu",
  pontos = 0,
  linhas = 0,
  nivel = 1,
  ultimo = 0,
  acumulado = 0,
  somAtivo = true;
const el = {
  overlay: document.querySelector("#overlay"),
  menu: document.querySelector("#menu"),
  pausa: document.querySelector("#pausa"),
  fim: document.querySelector("#fim"),
  pontos: document.querySelector("#pontos"),
  linhas: document.querySelector("#linhas"),
  nivel: document.querySelector("#nivel"),
  final: document.querySelector("#pontosFinal"),
  pausar: document.querySelector("#pausarBtn"),
  som: document.querySelector("#som"),
};
const matriz = (l, c) => Array.from({ length: l }, () => Array(c).fill(0));
function aleatoria() {
  const nomes = Object.keys(formatos),
    nome = nomes[Math.floor(Math.random() * nomes.length)];
  return { forma: formatos[nome].map((l) => [...l]), x: 0, y: 0 };
}
function novaPeca() {
  peca = proxima || aleatoria();
  proxima = aleatoria();
  peca.x = Math.floor((COLS - peca.forma[0].length) / 2);
  peca.y = -1;
  desenharPreview();
  if (colide(peca.forma, peca.x, peca.y)) {
    estado = "fim";
    el.final.textContent = pontos;
    mostrar("fim");
  }
}
function iniciar() {
  grade = matriz(ROWS, COLS);
  pontos = 0;
  linhas = 0;
  nivel = 1;
  proxima = aleatoria();
  novaPeca();
  placar();
  acumulado = 0;
  mostrar("jogando");
}
function mostrar(tela) {
  estado = tela;
  el.overlay.classList.toggle("escondida", tela === "jogando");
  el.menu.classList.toggle("oculto", tela !== "menu");
  el.pausa.classList.toggle("oculto", tela !== "pausa");
  el.fim.classList.toggle("oculto", tela !== "fim");
  el.pausar.textContent = tela === "pausa" ? "▶ CONTINUAR" : "Ⅱ PAUSAR";
}
function colide(forma, x, y) {
  for (let l = 0; l < forma.length; l++)
    for (let c = 0; c < forma[l].length; c++)
      if (forma[l][c]) {
        const nx = x + c,
          ny = y + l;
        if (nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && grade[ny][nx]))
          return true;
      }
  return false;
}
function mover(dx) {
  if (estado === "jogando" && !colide(peca.forma, peca.x + dx, peca.y))
    peca.x += dx;
}
function girar() {
  if (estado !== "jogando") return;
  const nova = peca.forma[0].map((_, i) =>
    peca.forma.map((l) => l[i]).reverse(),
  );
  for (const ajuste of [0, -1, 1, -2, 2])
    if (!colide(nova, peca.x + ajuste, peca.y)) {
      peca.forma = nova;
      peca.x += ajuste;
      som(420);
      return;
    }
}
function descer() {
  if (estado !== "jogando") return false;
  if (!colide(peca.forma, peca.x, peca.y + 1)) {
    peca.y++;
    return true;
  }
  fixar();
  return false;
}
function soltar() {
  if (estado !== "jogando") return;
  let d = 0;
  while (!colide(peca.forma, peca.x, peca.y + 1)) {
    peca.y++;
    d++;
  }
  pontos += d * 2;
  fixar();
}
function fixar() {
  peca.forma.forEach((l, i) =>
    l.forEach((v, c) => {
      if (v && peca.y + i >= 0) grade[peca.y + i][peca.x + c] = v;
    }),
  );
  limparLinhas();
  novaPeca();
  som(220);
}
function limparLinhas() {
  let qtd = 0;
  for (let l = ROWS - 1; l >= 0; l--)
    if (grade[l].every(Boolean)) {
      grade.splice(l, 1);
      grade.unshift(Array(COLS).fill(0));
      qtd++;
      l++;
    }
  if (qtd) {
    linhas += qtd;
    pontos += [0, 100, 300, 500, 800][qtd] * nivel;
    nivel = Math.floor(linhas / 10) + 1;
    placar();
    som(650);
  }
}
function placar() {
  el.pontos.textContent = String(pontos).padStart(6, "0");
  el.linhas.textContent = String(linhas).padStart(2, "0");
  el.nivel.textContent = String(nivel).padStart(2, "0");
}
function bloco(context, x, y, cor, tam = T) {
  context.fillStyle = cores[cor];
  context.shadowColor = cores[cor];
  context.shadowBlur = 8;
  context.fillRect(x + 1, y + 1, tam - 2, tam - 2);
  context.fillStyle = "#ffffff42";
  context.fillRect(x + 4, y + 4, tam - 8, 3);
  context.strokeStyle = "#00000045";
  context.strokeRect(x + 1.5, y + 1.5, tam - 3, tam - 3);
  context.shadowBlur = 0;
}
function desenhar() {
  ctx.fillStyle = "#060916";
  ctx.fillRect(0, 0, 300, 600);
  ctx.strokeStyle = "#ffffff0a";
  for (let x = 0; x <= 300; x += T) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 600);
    ctx.stroke();
  }
  for (let y = 0; y <= 600; y += T) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(300, y);
    ctx.stroke();
  }
  grade?.forEach((l, y) =>
    l.forEach((v, x) => {
      if (v) bloco(ctx, x * T, y * T, v);
    }),
  );
  if (peca && estado !== "menu") {
    let fantasma = peca.y;
    while (!colide(peca.forma, peca.x, fantasma + 1)) fantasma++;
    ctx.globalAlpha = 0.18;
    peca.forma.forEach((l, y) =>
      l.forEach((v, x) => {
        if (v && fantasma + y >= 0)
          bloco(ctx, (peca.x + x) * T, (fantasma + y) * T, v);
      }),
    );
    ctx.globalAlpha = 1;
    peca.forma.forEach((l, y) =>
      l.forEach((v, x) => {
        if (v && peca.y + y >= 0)
          bloco(ctx, (peca.x + x) * T, (peca.y + y) * T, v);
      }),
    );
  }
}
function desenharPreview() {
  pctx.clearRect(0, 0, 120, 120);
  const tam = 22,
    w = proxima.forma[0].length * tam,
    h = proxima.forma.length * tam,
    ox = (120 - w) / 2,
    oy = (120 - h) / 2;
  proxima.forma.forEach((l, y) =>
    l.forEach((v, x) => {
      if (v) bloco(pctx, ox + x * tam, oy + y * tam, v, tam);
    }),
  );
}
function som(freq) {
  if (!somAtivo) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext,
      a = new AC(),
      o = a.createOscillator(),
      g = a.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.035, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.07);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.07);
  } catch {}
}
function pausar() {
  if (estado === "jogando") mostrar("pausa");
  else if (estado === "pausa") mostrar("jogando");
}
function loop(tempo = 0) {
  const delta = tempo - ultimo;
  ultimo = tempo;
  if (estado === "jogando") {
    acumulado += delta;
    if (acumulado > Math.max(100, 800 - (nivel - 1) * 65)) {
      descer();
      acumulado = 0;
    }
  }
  desenhar();
  requestAnimationFrame(loop);
}
document.querySelector("#iniciar").onclick = iniciar;
document.querySelector("#novamente").onclick = iniciar;
document.querySelector("#continuar").onclick = pausar;
document
  .querySelectorAll(".menuBtn")
  .forEach((b) => (b.onclick = () => mostrar("menu")));
el.pausar.onclick = pausar;
el.som.onclick = () => {
  somAtivo = !somAtivo;
  el.som.textContent = somAtivo ? "♪ SOM ATIVO" : "♩ SOM DESATIVADO";
};
addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key))
    e.preventDefault();
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") mover(-1);
  if (k === "arrowright" || k === "d") mover(1);
  if (k === "arrowup" || k === "w") girar();
  if (k === "arrowdown" || k === "s") descer();
  if (k === " ") soltar();
  if (k === "p" || k === "escape") pausar();
});
document.querySelectorAll("[data-acao]").forEach(
  (b) =>
    (b.onclick = () =>
      ({
        esquerda: () => mover(-1),
        direita: () => mover(1),
        girar,
        descer,
        soltar,
      })[b.dataset.acao]()),
);
grade = matriz(ROWS, COLS);
proxima = aleatoria();
peca = aleatoria();
peca.x = 3;
peca.y = 3;
desenharPreview();
requestAnimationFrame(loop);
