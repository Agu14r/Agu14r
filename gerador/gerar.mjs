// Desenha as imagens do perfil. Sem dependências: node gerador/gerar.mjs
// Com GITHUB_TOKEN busca os dados no GitHub; sem ele usa gerador/dados.json.
import fs from 'node:fs';
import { USUARIO, NOME, FRASES, FORA_DA_CONTA, LINHAS, CONEXOES, NAVIGG, LUMIE, PROJETOS } from './conteudo.mjs';

const aqui = new URL('.', import.meta.url);
const saida = new URL('../imagens/', aqui);
const arqDados = new URL('dados.json', aqui);

async function buscar() {
  const query = `query($u:String!){user(login:$u){
    contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}
    repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{name languages(first:20){edges{size node{name}}}}}}}`;
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { u: USUARIO } }),
  });
  const j = await r.json();
  if (!j.data?.user) throw new Error('O GitHub não devolveu os dados: ' + JSON.stringify(j));
  const niveis = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  const dias = j.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((s) => s.contributionDays)
    .map((d) => [d.date, niveis[d.contributionLevel], d.contributionCount]);
  const linguagens = {};
  for (const repo of j.data.user.repositories.nodes) {
    if (FORA_DA_CONTA.includes(repo.name)) continue;
    for (const { size, node } of repo.languages.edges) linguagens[node.name] = (linguagens[node.name] ?? 0) + size;
  }
  return { dias, linguagens };
}

const dados = process.env.GITHUB_TOKEN ? await buscar() : JSON.parse(fs.readFileSync(arqDados, 'utf8'));
fs.writeFileSync(arqDados, JSON.stringify(dados));

// ---------- apoio ----------
const f64 = (n) => fs.readFileSync(new URL(`fontes/${n}-normal.woff2`, aqui)).toString('base64');
const FONTES = { 400: f64('overpass-latin-400'), 700: f64('overpass-latin-700'), 900: f64('overpass-latin-900'), led: f64('doto-latin-900') };
const fonte = (...q) => q.map((k) => `@font-face{font-family:${k === 'led' ? 'L' : 'O'};font-weight:${k === 'led' ? 900 : k};src:url(data:font/woff2;base64,${FONTES[k]}) format('woff2')}`).join('');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let semente = 7;
const sorte = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
const n1 = (v) => Math.round(v * 10) / 10;
const svg = (nome, w, h, rotulo, css, corpo) => fs.writeFileSync(new URL(nome + '.svg', saida),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(rotulo)}"><style>text{font-family:O,Verdana,sans-serif}.led{font-family:L,monospace;font-weight:900}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${corpo}</svg>\n`);
const FUNDO = '#22070f', BORDA = '#5a1a2a', CREME = '#f9e9dc', ROSA = '#d9a3a8';

const total = dados.dias.reduce((s, d) => s + d[2], 0);

// ---------- 1. cidade ----------
{
  const W = 1000, H = 500, chao = 455;
  const LUZ = ['#e2566a', '#ff8f6b', '#ffc070', '#fff0c4'];
  // semanas, de domingo a sábado
  const semanas = [];
  for (const d of dados.dias) {
    const dow = new Date(d[0] + 'T12:00:00Z').getUTCDay();
    if (dow === 0 || !semanas.length) semanas.push([]);
    semanas.at(-1)[dow] = d;
  }
  const larguras = [4, 3, 5, 3, 4, 5, 3, 4, 4, 5, 3, 4, 3, 5, 4, 3];
  const passo = 14, vao = 6;
  const predios = [];
  for (let i = 0, k = 0; i < semanas.length; k++) {
    let n = larguras[k % larguras.length];
    if (semanas.length - i - n < 3) n = semanas.length - i;
    predios.push(semanas.slice(i, i + n));
    i += n;
  }
  const largura = predios.reduce((s, p) => s + p.length * passo + 8 + vao, -vao);
  let x = (W - largura) / 2, corpo = '', brilho = '';
  predios.forEach((p, k) => {
    const w = p.length * passo + 8, topo = 232 + [40, 8, 58, 22, 0, 48, 14, 66, 30, 4, 52, 18, 36, 0][k % 14];
    corpo += `<path d="M${n1(x)} ${chao}V${topo}h${w}V${chao}z" fill="#2b0a13"/>`;
    if (k % 3 === 1) corpo += `<path d="M${n1(x + w / 2)} ${topo}v-26" stroke="#2b0a13" stroke-width="3"/><circle class="antena" cx="${n1(x + w / 2)}" cy="${topo - 27}" r="2.6" fill="#ff5c74" style="animation-delay:${k * 0.3}s"/>`;
    if (k % 4 === 2) corpo += `<path d="M${n1(x + 8)} ${topo}v-12h18v12z" fill="#2b0a13"/>`;
    p.forEach((s, c) => {
      for (let r = 0; r < 7; r++) {
        const wx = n1(x + 6 + c * passo), wy = topo + 10 + r * 16;
        if (sorte() > 0.46) { corpo += `<rect x="${wx}" y="${wy}" width="10" height="11" fill="#4c1826"/>`; continue; }
        const cor = LUZ[Math.floor(sorte() * LUZ.length)], forte = sorte() < 0.22, muda = sorte() < 0.2;
        corpo += `<rect x="${wx}" y="${wy}" width="10" height="11" fill="#4c1826"/>`;
        brilho += `<g class="acende" style="animation-delay:${n1(sorte() * 3)}s">${forte ? `<circle cx="${wx + 5}" cy="${wy + 5.5}" r="20" fill="url(#halo)" opacity=".55"/>` : ''}<rect${muda ? ` class="muda" style="animation-duration:${n1(6 + sorte() * 9)}s"` : ''} x="${wx}" y="${wy}" width="10" height="11" fill="${cor}"/></g>`;
      }
    });
    x += w + vao;
  });
  // prédios ao fundo, só silhueta
  let longe = '';
  for (let fx = -10; fx < W; ) { const w = 30 + sorte() * 50, t = 215 + sorte() * 90; longe += `M${n1(fx)} ${chao}V${n1(t)}h${n1(w)}V${chao}z`; fx += w + sorte() * 12; }
  let chuva = '';
  for (let c = 0; c < 3; c++) {
    let d = '';
    for (let i = 0; i < 46; i++) { const rx = n1(sorte() * (W + 80)), ry = n1(sorte() * H), l = 10 + c * 6; for (const o of [0, -H]) d += `M${rx} ${n1(ry + o)}l${-l * 0.18} ${l}`; }
    chuva += `<path class="chuva" d="${d}" style="animation-duration:${2.4 - c * 0.55}s" stroke="#ffd9d2" stroke-opacity="${0.16 + c * 0.07}" stroke-width="${1 + c * 0.3}" fill="none"/>`;
  }
  let estrelas = '';
  for (let i = 0; i < 40; i++) estrelas += `<circle class="estrela" cx="${n1(sorte() * W)}" cy="${n1(sorte() * 190)}" r="${n1(0.6 + sorte())}" style="animation-delay:-${n1(sorte() * 5)}s"/>`;
  let vagoes = '';
  for (let v = 0; v < 4; v++) {
    const vx = v * 74;
    vagoes += `<rect x="${vx}" y="0" width="70" height="25" rx="${v === 3 ? 9 : 4}" fill="#c22c47"/><rect x="${vx}" y="17" width="70" height="3" fill="${CREME}"/>`;
    for (let j = 0; j < 4; j++) vagoes += `<rect x="${vx + 7 + j * 15}" y="5" width="11" height="9" rx="1.500" fill="#ffe2ac"/>`;
  }
  let pilares = '';
  for (let px = 30; px < W; px += 118) pilares += `M${px} 448h16l-4 52h-8z`;
  svg('cidade', W, H, `${NOME}. ${FRASES.join('. ')}. Cidade à noite, com chuva, janelas acesas e um metrô passando.`,
    fonte(400, 900) + `
.estrela{fill:${CREME};animation:pisca 5s ease-in-out infinite}@keyframes pisca{50%{opacity:.15}}
.antena{animation:pisca 2.4s infinite}
.chuva{animation:cai linear infinite}@keyframes cai{to{transform:translate(-90px,${H}px)}}
.acende{animation:acende 1.1s steps(1) both}@keyframes acende{0%,30%,50%{opacity:0}20%,40%,60%,100%{opacity:1}}
.muda{animation:muda steps(1) infinite}@keyframes muda{0%,100%{opacity:1}55%{opacity:0}80%{opacity:1}}
.trem{transform:translate(360px,417px);animation:trem 17s linear infinite}@keyframes trem{0%{transform:translate(-320px,417px)}62%,100%{transform:translate(1040px,417px)}}`,
    `<defs><linearGradient id="ceu" x2="0" y2="1"><stop stop-color="#16040a"/><stop offset=".55" stop-color="#4b0f20"/><stop offset="1" stop-color="#a02c40"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#ffb870" stop-opacity=".9"/><stop offset="1" stop-color="#ffb870" stop-opacity="0"/></radialGradient>
<radialGradient id="lua"><stop offset=".25" stop-color="#ff9a86" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a86" stop-opacity="0"/></radialGradient><clipPath id="r"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="url(#ceu)"/>${estrelas}
<circle cx="880" cy="92" r="105" fill="url(#lua)"/><circle cx="880" cy="92" r="37" fill="#ffd9c4"/>
<path d="${longe}" fill="#651a2c"/>${corpo}${brilho}
<path d="M0 442h${W}v9H0z${pilares}" fill="#14040a"/><g class="trem">${vagoes}</g><path d="M0 440h${W}v3H0z" fill="#14040a"/>
${chuva}
<text x="46" y="102" font-size="66" font-weight="900" fill="${CREME}" letter-spacing="-1.500">${esc(NOME)}</text>
${FRASES.map((t, i) => `<text x="49" y="${146 + i * 35}" font-size="27" fill="#f3bdb8">${esc(t)}</text>`).join('')}</g>`);
}

// ---------- 2. mapa do metrô ----------
{
  const W = 1000, H = 600;
  let trilhos = '', estacoes = '', trens = '', conex = '';
  LINHAS.forEach((l, i) => {
    const fim = l.estacoes.at(-1).x, d = `M196 ${l.y}H${fim}`;
    trilhos += `<text x="38" y="${l.y + 8}" font-size="25" font-weight="700" fill="${l.cor}">${esc(l.nome)}</text><path class="trilho" pathLength="1" d="${d}" stroke="${l.cor}" stroke-width="9" stroke-linecap="round" style="animation-delay:${i * 0.25}s"/>`;
    trens += `<rect class="t" x="-15" y="-5" width="30" height="10" rx="5" fill="${FUNDO}" stroke="#fff" stroke-width="2.500" style="offset-path:path('${d}');animation-duration:${7 + i * 1.3}s"/>`;
    for (const e of l.estacoes) {
      if (e.agora) estacoes += `<circle class="onda" cx="${e.x}" cy="${l.y}" r="11" stroke="${l.cor}" stroke-width="3" fill="none"/>`;
      estacoes += `<circle cx="${e.x}" cy="${l.y}" r="10" fill="${e.agora ? FUNDO : CREME}" stroke="${e.agora ? l.cor : FUNDO}" stroke-width="4"/>`;
      const [tx, ty, a] = e.lado ? [e.x + 24, l.y + 8, 'start'] : [e.x, e.embaixo ? l.y + 38 : l.y - 23, 'middle'];
      estacoes += `<text x="${tx}" y="${ty}" font-size="22" text-anchor="${a}" fill="${CREME}">${esc(e.nome)}</text>`;
    }
  });
  for (const c of CONEXOES) {
    const y1 = LINHAS[c.de].y, y2 = LINHAS[c.ate].y, ym = (LINHAS[c.de].y + LINHAS[c.de + 1].y) / 2;
    conex += `<path d="M${c.x} ${y1}V${y2}" stroke="${CREME}" stroke-width="20" stroke-linecap="round"/><path d="M${c.x} ${y1}V${y2}" stroke="${FUNDO}" stroke-width="12" stroke-linecap="round"/>`;
    estacoes += `<text x="${c.x + 20}" y="${ym + 8}" font-size="22" font-weight="700" fill="#ff8a9a">${esc(c.nome)}</text>`;
  }
  const desc = LINHAS.map((l) => `${l.nome}: ${l.estacoes.map((e) => e.nome + (e.agora ? ' (estudando agora)' : '')).join(', ')}`).join('. ');
  svg('estudos', W, H, `Mapa de estudos. ${desc}.`, fonte(400, 700) + `
.trilho{fill:none;stroke-dasharray:1;animation:traca 1.6s ease-out both}@keyframes traca{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.t{animation:vai linear infinite alternate;offset-rotate:0deg}@keyframes vai{0%,4%{offset-distance:0%}96%,100%{offset-distance:100%}}
.onda{transform-box:fill-box;transform-origin:center;animation:onda 2.2s ease-out infinite}@keyframes onda{to{transform:scale(2.300);opacity:0}}`,
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${FUNDO}" stroke="${BORDA}" stroke-width="2"/>${trilhos}${conex}${estacoes}${trens}
<circle cx="47" cy="40" r="8" fill="${FUNDO}" stroke="#ff5c74" stroke-width="4"/><text x="66" y="47" font-size="20" fill="${ROSA}">estudando agora</text>
<rect x="232" y="32" width="26" height="16" rx="8" fill="${FUNDO}" stroke="${CREME}" stroke-width="4"/><text x="270" y="47" font-size="20" fill="${ROSA}">projeto que liga as linhas</text>`);
}

// ---------- 2a. destaque do Navigg ----------
{
  const W = 1000, H = 300, C = '#ffb866', px = (i) => 536 + i * 104;
  const alvo = NAVIGG.produtos.findIndex((p) => p.erro);
  const camiseta = 'M-26-26l14-8c4 9 20 9 24 0l14 8 10 18-13 7-5-8v39h-36v-39l-5 8-13-7z';
  const produtos = NAVIGG.produtos.map((p, i) => `<rect x="${px(i)}" y="98" width="90" height="100" rx="6" fill="#fff"/><path d="${camiseta}" transform="translate(${px(i) + 45} 148)" fill="${p.cor}"/><rect x="${px(i)}" y="208" width="66" height="8" rx="4" fill="#d9b9ad"/><rect x="${px(i)}" y="223" width="42" height="8" rx="4" fill="#b98a86"/>`).join('');
  const olho = (cx) => `<circle cx="${cx}" cy="0" r="25" fill="#fff" stroke="#16040a" stroke-width="7"/><g class="pupila"><circle cx="${cx}" cy="0" r="10" fill="#16040a"/><circle cx="${cx + 3}" cy="-4" r="3" fill="#fff"/></g>`;
  svg('navigg', W, H, `Navigg. ${NAVIGG.frase.join(' ')} ${NAVIGG.selo}. Exemplo animado: o robô percorre os produtos da loja e encontra um erro.`, fonte(400, 700, 900) + `
.lupa{animation:anda 10s ease-in-out infinite}@keyframes anda{0%,6%{transform:translateX(0)}14%,20%{transform:translateX(104px)}28%,92%{transform:translateX(${alvo * 104}px)}100%{transform:translateX(0)}}
.pupila{animation:olha 10s ease-in-out infinite}@keyframes olha{0%,6%{transform:translate(4px,-6px)}14%,20%{transform:translate(8px,-5px)}28%,92%{transform:translate(11px,-2px)}100%{transform:translate(4px,-6px)}}
.erro{animation:erro 10s infinite}@keyframes erro{0%,32%{opacity:0}35%,91%{opacity:1}94%,100%{opacity:0}}`,
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${FUNDO}" stroke="${BORDA}" stroke-width="2"/>
<text x="43" y="92" font-size="66" font-weight="900" fill="${CREME}" letter-spacing="-1.500">Navigg</text>
${NAVIGG.frase.map((t, i) => `<text x="46" y="${134 + i * 32}" font-size="26" fill="#f3bdb8">${esc(t)}</text>`).join('')}
<rect x="46" y="204" width="196" height="46" rx="23" fill="none" stroke="${C}" stroke-width="3"/><text x="144" y="235" font-size="23" font-weight="700" text-anchor="middle" fill="${C}">${esc(NAVIGG.selo)}</text>
<rect x="510" y="36" width="450" height="228" rx="10" fill="${CREME}"/><path d="M510 76V46a10 10 0 0 1 10-10h430a10 10 0 0 1 10 10v30z" fill="#c22c47"/><circle cx="532" cy="56" r="5" fill="${CREME}"/><circle cx="550" cy="56" r="5" fill="${CREME}"/><circle cx="568" cy="56" r="5" fill="${CREME}"/>
${produtos}
<rect class="lupa" x="${px(0) - 7}" y="90" width="104" height="149" rx="10" fill="none" stroke="#7a1f34" stroke-width="5"/>
<g class="erro"><rect x="${px(alvo) - 7}" y="90" width="104" height="149" rx="10" fill="#ff5c74" fill-opacity=".18" stroke="#ff3d5a" stroke-width="6"/><rect x="${px(alvo) - 68}" y="216" width="226" height="42" rx="8" fill="#b3182f"/><text x="${px(alvo) + 45}" y="244" font-size="22" font-weight="700" text-anchor="middle" fill="#fff">${esc(NAVIGG.achado)}</text></g>
<g transform="translate(410 170)">${olho(-27)}${olho(27)}</g>`);
}

// ---------- 2b. destaque do Lumie ----------
{
  const W = 1000, H = 470, C = '#ffb866';
  const linhas = LUMIE.laudo.map(([n, v], i) => {
    const y = 298 + i * 46;
    return (i === LUMIE.destaque ? `<rect class="marca" x="66" y="${y - 28}" width="338" height="41" rx="6" fill="#ffc9a3"/>` : '')
      + `<text x="80" y="${y}" font-size="22" fill="#3b0d19">${esc(n)}</text><text x="390" y="${y}" font-size="22" font-weight="700" text-anchor="end" fill="#3b0d19">${esc(v)}</text>`;
  }).join('');
  const fala = LUMIE.explicacao.map((t, i) => `<text class="f${i}" x="584" y="${297 + i * 38}" font-size="24" ${i === 2 ? 'font-weight="700" ' : ''}fill="${CREME}">${esc(t)}</text>`).join('');
  svg('lumie', W, H, `Lumie. ${LUMIE.frase.join(' ')} ${LUMIE.selo.join(', ')}. Exemplo animado: um laudo com glicose acima da faixa vira uma explicação simples.`, fonte(400, 700, 900) + `
.leitor{animation:ler 12s ease-in-out infinite}@keyframes ler{0%{transform:translateY(0);opacity:0}4%{opacity:1}26%{transform:translateY(178px);opacity:1}30%,100%{transform:translateY(178px);opacity:0}}
.marca{animation:some 12s infinite}@keyframes some{0%,26%{opacity:0}30%,96%{opacity:1}100%{opacity:0}}
.seta{stroke-dasharray:1 12;animation:corre 1s linear infinite}@keyframes corre{to{stroke-dashoffset:-13}}
.balao{animation:b 12s infinite}@keyframes b{0%,34%{opacity:0}37%,96%{opacity:1}100%{opacity:0}}
${[0, 1, 2].map((i) => `.f${i}{animation:f${i} 12s infinite}@keyframes f${i}{0%,${38 + i * 7}%{opacity:0}${42 + i * 7}%,96%{opacity:1}100%{opacity:0}}`).join('')}
.brilho{animation:br 6s ease-in-out infinite}@keyframes br{50%{opacity:.45}}`,
    `<defs><radialGradient id="g"><stop stop-color="#c22c47" stop-opacity=".55"/><stop offset="1" stop-color="#c22c47" stop-opacity="0"/></radialGradient><clipPath id="r"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${FUNDO}"/><circle class="brilho" cx="760" cy="330" r="330" fill="url(#g)"/></g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="none" stroke="${BORDA}" stroke-width="2"/>
<text x="42" y="100" font-size="78" font-weight="900" fill="${CREME}" letter-spacing="-2">Lumie</text>
${LUMIE.frase.map((t, i) => `<text x="46" y="${143 + i * 33}" font-size="27" fill="#f3bdb8">${esc(t)}</text>`).join('')}
<g transform="translate(838 98) rotate(-5)"><rect x="-122" y="-62" width="244" height="124" rx="10" fill="none" stroke="${C}" stroke-width="4"/><rect x="-113" y="-53" width="226" height="106" rx="5" fill="none" stroke="${C}" stroke-width="1.500"/>
<text y="-17" font-size="31" font-weight="900" text-anchor="middle" fill="${C}">${esc(LUMIE.selo[0])}</text><text y="12" font-size="22" font-weight="700" text-anchor="middle" fill="${C}">${esc(LUMIE.selo[1])}</text><text y="39" font-size="22" font-weight="700" text-anchor="middle" fill="${C}">${esc(LUMIE.selo[2])}</text></g>
<rect x="46" y="212" width="378" height="222" rx="8" fill="${CREME}"/><text x="80" y="250" font-size="18" fill="#8a4a55">Laudo (exemplo fictício)</text>${linhas}
<g class="leitor"><rect x="46" y="226" width="378" height="5" fill="#d63a55"/><rect x="46" y="206" width="378" height="20" fill="#d63a55" opacity=".16"/></g>
<path class="seta" d="M448 323H526" stroke="${C}" stroke-width="7" stroke-linecap="round" fill="none"/>
<g class="balao"><path d="M572 238h370a14 14 0 0 1 14 14v142a14 14 0 0 1-14 14H572a14 14 0 0 1-14-14v-56l-17-15 17-15v-56a14 14 0 0 1 14-14z" fill="#4a1020" stroke="#d63a55" stroke-width="2.500"/></g>${fala}`);
}

// ---------- 3. painel de partidas ----------
for (const [i, p] of PROJETOS.entries()) {
  const W = 1000, H = 108;
  const letras = [...p.nome].map((c, k) => c === ' ' ? '' : `<text class="led vira" x="${34 + k * 27}" y="51" font-size="42" fill="#ffb866" style="animation-delay:${n1(i * 0.3 + k * 0.07)}s">${esc(c)}</text>`).join('');
  svg('projeto-' + p.arquivo, W, H, `${p.nome}: ${p.texto}. Status: ${p.status}.`, fonte(400, 700, 'led') + `
.vira{transform-box:fill-box;transform-origin:center;animation:vira .5s steps(5) both}@keyframes vira{from{transform:scaleY(0);opacity:0}}
.pisca{animation:p 1.8s ease-in-out infinite}@keyframes p{50%{opacity:.25}}`,
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="#16040a" stroke="${BORDA}" stroke-width="2"/>${letras}
<text x="35" y="85" font-size="23" fill="${ROSA}">${esc(p.texto)}</text>
<circle class="pisca" cx="762" cy="54" r="8" fill="${p.cor}"/><text x="782" y="62" font-size="25" font-weight="700" fill="${p.cor}">${esc(p.status)}</text>`);
}

// ---------- 4. desempenho ----------
{
  const W = 490, H = 300, MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const meses = new Map();
  for (const [d, , q] of dados.dias) meses.set(d.slice(0, 7), (meses.get(d.slice(0, 7)) ?? 0) + q);
  const m = [...meses].slice(-12), max = Math.max(1, ...m.map((v) => v[1]));
  const melhor = dados.dias.reduce((a, b) => (b[2] > a[2] ? b : a));
  const cartao = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${FUNDO}" stroke="${BORDA}" stroke-width="2"/>`;
  const barras = m.map(([k, q], i) => {
    const h = q ? Math.max(5, (q / max) * 105) : 2, bx = 28 + i * 36.500;
    return `<rect class="b" x="${bx}" y="${n1(252 - h)}" width="26" height="${n1(h)}" rx="2" fill="${q === max ? '#ffb866' : q ? '#d63a55' : '#4c1826'}" style="animation-delay:${i * 0.08}s"/><text x="${bx + 13}" y="276" font-size="15" text-anchor="middle" fill="${ROSA}">${MES[+k.slice(5) - 1]}</text>`;
  }).join('');
  svg('contribuicoes', W, H, `${total} contribuições no último ano. Melhor dia: ${melhor[2]}.`, fonte(400, 900) + `.b{transform-box:fill-box;transform-origin:bottom;animation:c .8s ease-out both}@keyframes c{from{transform:scaleY(0)}}`,
    `${cartao}<text x="26" y="74" font-size="62" font-weight="900" fill="${CREME}">${total}</text><text x="28" y="106" font-size="21" fill="${ROSA}">contribuições no último ano</text>
<text x="462" y="52" font-size="19" text-anchor="end" fill="${ROSA}">melhor dia</text><text x="462" y="80" font-size="25" font-weight="900" text-anchor="end" fill="#ffb866">${melhor[2]} em ${+melhor[0].slice(8)} ${MES[+melhor[0].slice(5, 7) - 1]}</text>${barras}`);

  const cores = ['#ff5c74', '#ffb866', '#f6e6d8', '#c98bb4', '#8a2f45'];
  const nomes = { 'Java Server Pages': 'JSP' };
  const soma = Object.values(dados.linguagens).reduce((a, b) => a + b, 0) || 1;
  const top = Object.entries(dados.linguagens).sort((a, b) => b[1] - a[1]).slice(0, 5);
  let bx = 28;
  const topoSoma = top.reduce((s, t) => s + t[1], 0);
  const faixa = top.map(([, v], i) => { const w = (v / topoSoma) * 434, r = `<rect x="${n1(bx)}" y="72" width="${n1(Math.max(2, w - 3))}" height="22" fill="${cores[i]}"/>`; bx += w; return r; }).join('');
  const lista = top.map(([k, v], i) => `<rect x="28" y="${118 + i * 34}" width="14" height="14" rx="3" fill="${cores[i]}"/><text x="54" y="${132 + i * 34}" font-size="22" fill="${CREME}">${esc(nomes[k] ?? k)}</text><text x="462" y="${132 + i * 34}" font-size="22" font-weight="700" text-anchor="end" fill="${CREME}">${Math.round((v / soma) * 100)}%</text>`).join('');
  svg('linguagens', W, H, 'Linguagens dos meus projetos: ' + top.map(([k, v]) => `${nomes[k] ?? k} ${Math.round((v / soma) * 100)}%`).join(', '), fonte(400, 700) + `.f{animation:f 1.4s ease-out both;transform-origin:28px 0}@keyframes f{from{transform:scaleX(0)}}`,
    `${cartao}<text x="28" y="48" font-size="23" font-weight="700" fill="${CREME}">Linguagens nos meus projetos</text><g class="f">${faixa}</g>${lista}`);
}
