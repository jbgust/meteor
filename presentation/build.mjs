// Génère presentation-serverless.html : présentation autonome (polices et icônes intégrées).
import fs from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as lu from 'react-icons/lu'

const font = (pkg, file) => fs.readFileSync(`node_modules/@fontsource/${pkg}/files/${file}`).toString('base64')
const fontFace = (family, pkg, weight) =>
    `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:block;src:url(data:font/woff2;base64,${font(pkg, `${pkg}-latin-${weight}-normal.woff2`)}) format('woff2')}`
const FONTS = [
    ...[500, 700].map(w => fontFace('Space Grotesk', 'space-grotesk', w)),
    ...[400, 600, 700].map(w => fontFace('Inter', 'inter', w)),
    ...[500, 700].map(w => fontFace('JetBrains Mono', 'jetbrains-mono', w))
].join('\n')

const icon = (name, size = 28) => renderToStaticMarkup(createElement(lu[name], { size, 'aria-hidden': true }))
const porthole = (name, tone = 'flame', size = 64) =>
    `<div class="porthole ${tone}" style="--s:${size}px">${icon(name, Math.round(size * 0.44))}</div>`

// champ d'étoiles déterministe, différent sur chaque diapositive
function stars(seed, count = 90) {
    let s = seed * 9301 + 49297
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280
    let out = ''
    for (let i = 0; i < count; i++) {
        const r = rnd() < 0.9 ? 0.6 + rnd() * 0.8 : 1.4 + rnd() * 0.8
        out += `<circle cx="${(rnd() * 1280).toFixed(1)}" cy="${(rnd() * 720).toFixed(1)}" r="${r.toFixed(2)}" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`
    }
    return `<svg class="stars" viewBox="0 0 1280 720" aria-hidden="true">${out}</svg>`
}

const TOTAL = 12
let index = 0
function slide({ stage, title, body, cls = '' }) {
    const t = TOTAL - 1 - index
    const n = index++
    return `<section class="slide ${cls}" data-index="${n}">
${stars(n + 3)}
<div class="glow"></div>
${title ? `<header class="head"><div class="countdown">T-${String(t).padStart(2, '0')}<span>${stage}</span></div><h2>${title}</h2></header><div class="content">${body}</div>` : body}
<footer class="foot"><span>METEOR · migration serverless</span><span class="pager">${n + 1} / ${TOTAL}</span></footer>
</section>`
}

// fusée qui largue son étage « back-end » au-dessus des nuages
const ROCKET = `<svg class="launch" viewBox="0 0 460 560" aria-hidden="true">
  <defs>
    <linearGradient id="flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset=".45" stop-color="#FFB13D"/><stop offset="1" stop-color="#FF5A1F" stop-opacity="0"/></linearGradient>
    <linearGradient id="hull" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9D3EE"/><stop offset=".5" stop-color="#F4F7FF"/><stop offset="1" stop-color="#A9B5DA"/></linearGradient>
  </defs>
  <g opacity=".9">
    <path d="M20 520 q40-46 92-30 q24-50 86-34 q40-30 86 4 q52-12 70 40 q48 6 56 48 H20Z" fill="#1A2550"/>
    <path d="M150 548 q30-34 72-22 q22-34 66-18 q34-18 62 12 q40 0 44 40 H150Z" fill="#24326A"/>
  </g>
  <g transform="translate(238 40) rotate(14)">
    <path d="M0 0 C26 30 34 70 34 120 V250 H-34 V120 C-34 70 -26 30 0 0Z" fill="url(#hull)"/>
    <circle cx="0" cy="110" r="15" fill="#0B1230" stroke="#5CE1E6" stroke-width="4"/>
    <path d="M-34 200 L-62 262 L-34 250Z M34 200 L62 262 L34 250Z" fill="#FF6A2B"/>
    <rect x="-22" y="250" width="44" height="14" rx="3" fill="#8E9AC0"/>
    <path d="M-20 264 Q0 380 20 264Z" fill="url(#flame)"/>
  </g>
  <g transform="translate(120 360) rotate(-24)" opacity=".85">
    <rect x="-34" y="0" width="68" height="96" rx="6" fill="#3A4675" stroke="#8E9AC0" stroke-width="2" stroke-dasharray="6 5"/>
    <text x="0" y="54" text-anchor="middle" font-family="JetBrains Mono" font-size="13" fill="#C9D3EE">back-end</text>
  </g>
  <path d="M196 330 q-30 20 -46 34" stroke="#8E9AC0" stroke-width="2" stroke-dasharray="3 7" fill="none"/>
</svg>`

const slides = []

// T-11 : titre
slides.push(slide({
    stage: '', cls: 'cover', title: '',
    body: `<div class="cover-grid">
  <div>
    <div class="countdown big">T-${String(TOTAL - 1).padStart(2, '0')}<span>briefing de lancement</span></div>
    <h1>METEOR largue son back-end</h1>
    <p class="lead">Migration serverless : les calculs, les données et l'accès passent dans le navigateur. Plus de serveur, plus de compte.</p>
    <div class="chips"><span>${icon('LuRocket', 16)} branche <code>serverless</code></span><span>${icon('LuTimer', 16)} décembre 2026</span></div>
  </div>
  ${ROCKET}
</div>`
}))

// T-10 : la mission
slides.push(slide({
    stage: 'la mission', title: 'Objectif : plus aucun serveur à faire tourner',
    body: `<div class="cards three">
  <article class="card">${porthole('LuCpu')}<h3>Calculer dans le navigateur</h3><p>JSRM, le moteur de calcul Java, porté en JavaScript : moteur, export RASP et fusée.</p></article>
  <article class="card">${porthole('LuDatabase', 'plasma')}<h3>Stocker dans le navigateur</h3><p>Moteurs, propergols et fusées dans IndexedDB, avec une sauvegarde en fichier.</p></article>
  <article class="card">${porthole('LuCloud', 'vapor')}<h3>Servir en statique</h3><p>Ni API ni connexion : de simples fichiers sur S3, derrière CloudFront.</p></article>
</div>
<div class="banner">${icon('LuServerOff', 26)}<span>Zéro serveur applicatif · zéro base de données · zéro compte utilisateur</span></div>`
}))

// T-09 : architecture avant / après
const box = (label, sub, cls = '') => `<div class="box ${cls}"><strong>${label}</strong>${sub ? `<span>${sub}</span>` : ''}</div>`
const down = `<div class="arrow">${icon('LuArrowRight', 22)}</div>`
slides.push(slide({
    stage: 'trajectoire', title: 'Avant : trois étages. Après : un seul',
    body: `<div class="arch">
  <div class="col">
    <div class="tag muted">Avant</div>
    ${box('Navigateur', 'Interface Vue')}
    ${down}
    ${box('API Spring Boot', 'connexion JWT · calculs JSRM Java', 'jettison')}
    ${down}
    ${box('MySQL', 'moteurs · propergols · fusées · comptes', 'jettison')}
  </div>
  <div class="col after">
    <div class="tag">Après</div>
    ${box('CloudFront / S3', 'fichiers statiques · Terraform', 'cdn')}
    ${down}
    <div class="ship">
      <div class="ship-title">${icon('LuMonitor', 20)} Navigateur</div>
      <div class="ship-grid">
        ${box('Interface Vue', 'écrans inchangés')}
        ${box('Adaptateur Axios local', 'mêmes réponses que l\'API')}
        ${box('Web Worker', 'JSRM en JavaScript')}
        ${box('IndexedDB', 'données de l\'utilisateur')}
      </div>
    </div>
  </div>
</div>`
}))

// T-08 : étage 1, le calcul
const bars = [['Étoile', 3.5, '3 à 4 s'], ['Finocyl', 5, '≈ 5 s'], ['C-slot', 3, '≈ 3 s'], ['Moon burner', 2, '≈ 2 s']]
slides.push(slide({
    stage: 'étage 1 · calcul', title: 'Le moteur de calcul tourne dans le navigateur',
    body: `<div class="split">
  <ul class="points">
    <li>${porthole('LuFlame', 'flame', 44)}<div><strong>JSRM 4.0 porté en JavaScript</strong><span>Les 7 grains : creux, rod and tube, étoile, finocyl, C-slot, moon burner, end burner.</span></div></li>
    <li>${porthole('LuLayers', 'plasma', 44)}<div><strong>Géométrie avec clipper2-js</strong><span>Elle remplace java.awt.geom.Area pour les grains à forme.</span></div></li>
    <li>${porthole('LuWorkflow', 'vapor', 44)}<div><strong>Calculs dans un Web Worker</strong><span>La page reste fluide pendant les grains lourds.</span></div></li>
    <li>${porthole('LuGauge', 'flame', 44)}<div><strong>La logique du serveur conservée</strong><span>Limites de calcul, relance safeKN, courbe réduite, export RASP, calcul fusée.</span></div></li>
  </ul>
  <figure class="chart">
    <figcaption>Temps de calcul d'un grain à forme, dans le navigateur</figcaption>
    ${bars.map(([label, v, text]) => `<div class="bar-row"><span class="bar-label">${label}</span><div class="bar-track"><div class="bar" style="width:${v / 5.5 * 100}%"></div></div><span class="bar-value">${text}</span></div>`).join('')}
    <p class="note">Grain creux et rod and tube : quasi instantanés.</p>
  </figure>
</div>`
}))

// T-07 : fidélité des résultats
const rows = [['Classe', 'L1672'], ['Poussée max', '2060,35 N'], ['Impulsion totale', '3603,07 Ns'], ['Impulsion spécifique', '130,65 s'], ['Pression max', '59,36 bar'], ['Durée de poussée', '2,15 s'], ['Masse de propergol', '2812 g']]
slides.push(slide({
    stage: 'contrôle', title: 'Mêmes résultats que le back-end',
    body: `<div class="split wide-left">
  <table class="compare">
    <thead><tr><th>Grain creux de test</th><th>Back-end Java</th><th>Navigateur</th></tr></thead>
    <tbody>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td><td><span class="ok">${icon('LuCheck', 16)}</span>${v}</td></tr>`).join('')}</tbody>
  </table>
  <div class="stack">
    <div class="stat"><div class="num">=</div><div><strong>Grain creux</strong><span>performances et courbe identiques</span></div></div>
    <div class="stat"><div class="num">=</div><div><strong>Export RASP</strong><span>fichier .eng identique</span></div></div>
    <div class="stat"><div class="num">=</div><div><strong>Fusée</strong><span>même stabilité, même vol</span></div></div>
    <div class="stat soft"><div class="num small">&lt; 0,2 %</div><div><strong>Grains à forme</strong><span>écart dû à Clipper2 au lieu de Java2D</span></div></div>
  </div>
</div>
<p class="source">Valeurs attendues par les tests du back-end, reprises dans les tests unitaires du front.</p>`
}))

// T-06 : étage 2, les données
slides.push(slide({
    stage: 'étage 2 · données', title: 'Les données restent à bord du navigateur',
    body: `<div class="split">
  <div class="flow">
    ${box('Écrans existants', 'appels /motors, /compute…')}
    <div class="arrow v">${icon('LuArrowRight', 22)}</div>
    ${box('Adaptateur Axios local', 'mêmes réponses et erreurs que l\'API', 'hot')}
    <div class="fork">
      ${box('IndexedDB', 'moteurs · propergols · fusées')}
      ${box('Web Worker', 'calculs')}
    </div>
    <p class="note">Toute autre adresse : réponse 404, aucun appel ne quitte le navigateur.</p>
  </div>
  <div class="panel">
    <div class="panel-title">${porthole('LuHardDrive', 'plasma', 40)}<h3>Page Sauvegarde</h3></div>
    <ul class="ticks">
      <li>${icon('LuDownload', 18)}<span><strong>Exporter</strong> : meteor-sauvegarde-AAAA-MM-JJ.json</span></li>
      <li>${icon('LuUpload', 18)}<span><strong>Importer</strong> : tout le fichier est vérifié, sinon rien n'est importé</span></li>
      <li>${icon('LuRefreshCw', 18)}<span>Même identifiant remplacé, nom déjà pris renommé « (2) »</span></li>
      <li>${icon('LuFileJson', 18)}<span>Anciens fichiers moteur v3 acceptés, unités impériales converties</span></li>
      <li>${icon('LuBellRing', 18)}<span>Rappel d'export après 7 jours de changements non exportés</span></li>
      <li>${icon('LuPackage', 18)}<span>Exemples prêts à importer dans <code>export/</code> : Meteor V3, Horizon…</span></li>
    </ul>
  </div>
</div>`
}))

// T-05 : étage 3, simplifications
slides.push(slide({
    stage: 'étage 3 · allègement', title: 'Tout ce qui ne sert plus est largué',
    body: `<div class="cards four">
  <article class="card">${porthole('LuLockOpen')}<h3>Connexion</h3><p>Pages de connexion et d'inscription, jeton et « session expirée » retirés.</p></article>
  <article class="card">${porthole('LuRocket', 'plasma')}<h3>Fusée pour tous</h3><p>La conception fusée n'est plus réservée aux bêta-testeurs.</p></article>
  <article class="card">${porthole('LuRuler', 'vapor')}<h3>Tout en métrique</h3><p>Plus de choix d'unités ; les données impériales sont converties à l'import.</p></article>
  <article class="card">${porthole('LuCreditCard', 'muted')}<h3>Ni Stripe ni dons</h3><p>Rien n'est repris du paiement ni des dons.</p></article>
</div>`
}))

// T-04 : essais en vol
// résultats de la suite complète (skill run-all-tests) sur la branche serverless
const UNIT_TESTS = 435
const E2E_TESTS = 83
const flights = [['Meteor V3', 'KNSB, grain creux', 'F54'], ['Meteor V3 KNDX', 'propergol personnalisé', 'F79'], ['Finocyl K', 'grain à forme, Web Worker', 'K969'], ['Fusée Horizon', 'stabilité et vol', '282 m · 2,46 cal']]
slides.push(slide({
    stage: 'essais en vol', title: 'Essais réussis, sans serveur',
    body: `<div class="stats">
  <div class="big-stat"><div class="value">${UNIT_TESTS}</div><div class="label">tests unitaires Vitest réussis</div></div>
  <div class="big-stat"><div class="value">${E2E_TESTS}</div><div class="label">tests e2e Cypress réussis</div></div>
  <div class="big-stat"><div class="value">0</div><div class="label">serveur applicatif</div></div>
</div>
<div class="flights">
  <div class="flights-title">${icon('LuSatellite', 20)} Vol d'essai dans Chromium, fichiers de <code>export/</code> importés</div>
  ${flights.map(([name, sub, res]) => `<div class="flight"><div><strong>${name}</strong><span>${sub}</span></div><div class="result">${res}</div></div>`).join('')}
</div>`
}))

// T-03 : bilan carburant, coût des tokens et comparaison avec un développeur
// Mesures du 15 décembre 2026 : journaux locaux de Claude Code (usage de chaque réponse), aux tarifs API d'Opus 5.5.
const fuel = [['Lecture du cache', '55,6 M tokens', 11.13], ['Écriture du cache (1 h)', '0,94 M tokens', 7.55], ['Sortie', '0,20 M tokens', 4.05], ['Entrée hors cache', '546 tokens', 0.002]]
const money = v => v < 0.01 ? '&lt; 0,01 $' : `${v.toFixed(2).replace('.', ',')} $`
slides.push(slide({
    stage: 'bilan carburant', title: 'Le coût en tokens, face à un développeur',
    body: `<div class="split wide-left">
  <figure class="chart">
    <figcaption>Coût mesuré au 15 décembre : 22,74 $, réparti par type de token</figcaption>
    ${fuel.map(([label, tokens, v]) => `<div class="bar-row fuel"><span class="bar-label">${label}<small>${tokens}</small></span><div class="bar-track"><div class="bar" style="width:${Math.max(v / 11.13 * 100, 1)}%"></div></div><span class="bar-value">${money(v)}</span></div>`).join('')}
    <p class="note">98 % des tokens sont relus depuis le cache, à 0,20 $ le million : c'est ce qui garde la facture basse.</p>
  </figure>
  <div class="stack">
    <div class="stat cost"><div class="num small">≈ 23 $</div><div><strong>Mesuré</strong><span>sessions journalisées jusqu'au 15 décembre, 2 h 15 de travail actif</span></div></div>
    <div class="stat cost"><div class="num small">45 à 65 $</div><div><strong>Migration entière, estimée</strong><span>avec le portage du calcul, non journalisé ici</span></div></div>
    <div class="stat cost"><div class="num small">≈ 15 000 €</div><div><strong>Un développeur senior</strong><span>25 jours à 600 €, fourchette 9&nbsp;000 à 20&nbsp;000&nbsp;€</span></div></div>
  </div>
</div>
<p class="source">Tarifs API Opus 5.5 : 4 $ / 20 $ par million de tokens en entrée / sortie, 8 $ en écriture de cache 1 h. Inclus dans l'abonnement Claude. Développeur : 20 à 30 jours (portage JSRM, stockage, sauvegarde, tests), TJM 450 à 670 €. Hors travail après le 15 décembre (déploiement, ECharts, accueil).</p>`
}))

// T-02 : go / no-go
const go = ['Calcul moteur, RASP et fusée', 'Stockage, sauvegarde et rappel d\'export', 'Connexion retirée, tout en métrique', 'Tests e2e Cypress sans back-end', 'Pipeline CircleCI du front seul', 'S3 + CloudFront par Terraform : prod, préprod, PR', 'Back-end retiré de la branche']
const wait = ['Passage sur main : préproduction', 'Premier tag X.Y.Z : production', 'Migration des utilisateurs de meteor.open-sky.fr']
slides.push(slide({
    stage: 'go / no-go', title: 'Avant la mise à feu',
    body: `<div class="gonogo">
  <div class="poll go"><div class="poll-head"><span class="dot"></span>GO</div>${go.map(i => `<div class="item">${icon('LuCircleCheck', 20)}<span>${i}</span></div>`).join('')}</div>
  <div class="poll hold"><div class="poll-head"><span class="dot"></span>EN ATTENTE</div>${wait.map(i => `<div class="item">${icon('LuCircle', 20)}<span>${i}</span></div>`).join('')}</div>
</div>`
}))

// T-01 : points d'attention
slides.push(slide({
    stage: 'points d\'attention', title: 'Trois choses à savoir avant le décollage',
    body: `<div class="cards three">
  <article class="card warn">${porthole('LuHardDrive', 'plasma')}<h3>Données dans le navigateur</h3><p>Elles ne suivent pas l'utilisateur : exporter une sauvegarde pour les garder ou changer de navigateur.</p></article>
  <article class="card warn">${porthole('LuServer', 'vapor')}<h3>Données de l'ancien serveur</h3><p>Pas de reprise automatique : « Exporter mes données » sur l'ancienne version, puis importer le fichier.</p></article>
  <article class="card warn">${porthole('LuTriangleAlert')}<h3>Node 22.12 et plus</h3><p>Le projet l'exige (engines, .nvmrc) : avec une version plus ancienne, le front ne démarre pas.</p></article>
</div>`
}))

// T-00 : décollage
slides.push(slide({
    stage: 'décollage', cls: 'finale', title: 'Prochaine fenêtre de tir',
    body: `<div class="steps">
  <div class="step"><div class="step-num">1</div><h3>Préproduction</h3><p>Pousser sur <code>main</code> : preprod.rocketry.open-sky.fr.</p></div>
  <div class="step"><div class="step-num">2</div><h3>Mise en orbite</h3><p>Un tag <code>X.Y.Z</code> publie rocketry.open-sky.fr.</p></div>
  <div class="step"><div class="step-num">3</div><h3>Passagers</h3><p>Exporter ses données de meteor.open-sky.fr, puis les importer.</p></div>
</div>
<p class="tagline">${icon('LuRocket', 26)} METEOR : la conception de moteurs-fusées, sans serveur ni compte.</p>`
}))

const CSS = `
${FONTS}
:root{--space:#05081A;--deep:#0B1230;--panel:#121B42;--panel2:#18234F;--line:#2A3870;--flame:#FF6A2B;--plasma:#FFC23D;--vapor:#5CE1E6;--text:#EEF2FF;--muted:#9AA6CF}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#02040D;color:var(--text);font-family:'Inter',sans-serif}
.deck{display:flex;flex-direction:column;align-items:center;gap:24px;padding:24px 0}
.slide{position:relative;width:1280px;height:720px;overflow:hidden;padding:56px 72px 64px;flex:none;
  background:radial-gradient(1200px 700px at 85% -10%,#1B2A6B 0%,transparent 55%),radial-gradient(900px 600px at -10% 110%,#3A1846 0%,transparent 55%),var(--space)}
.stars{position:absolute;inset:0;width:100%;height:100%;fill:#fff;pointer-events:none}
.glow{position:absolute;right:-160px;bottom:-200px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(255,106,43,.16),transparent 65%);pointer-events:none}
.slide>*{position:relative}
.slide>.stars,.slide>.glow,.slide>.foot{position:absolute}
.head{margin-bottom:8px}
.slide:has(>.content){display:flex;flex-direction:column}
.content{flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:28px}
.countdown{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:15px;letter-spacing:.12em;color:var(--flame);text-transform:uppercase;display:flex;gap:14px;align-items:center}
.countdown span{color:var(--muted);font-weight:500}
.countdown span:not(:empty)::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--plasma);margin-right:14px;vertical-align:middle}
.countdown.big{font-size:20px;margin-bottom:26px}
h1,h2,h3{font-family:'Space Grotesk',sans-serif;font-weight:700;letter-spacing:-.01em}
h2{font-size:40px;line-height:1.1;margin-top:10px}
h3{font-size:21px;margin:18px 0 8px}
p,li,td,th,span{font-size:16px;line-height:1.45}
code{font-family:'JetBrains Mono',monospace;font-size:.9em;color:var(--vapor)}
.foot{position:absolute;left:72px;right:72px;bottom:24px;display:flex;justify-content:space-between;font-family:'JetBrains Mono',monospace;font-size:12px;color:#5F6A96;letter-spacing:.06em}
.foot span{font-size:12px}
.porthole{width:var(--s);height:var(--s);border-radius:50%;display:grid;place-items:center;flex:none;position:relative;
  background:radial-gradient(circle at 35% 30%,#24326A,#0B1230 70%);border:2px solid currentColor;box-shadow:0 0 0 5px rgba(255,255,255,.04),0 0 24px -6px currentColor}
.porthole::after{content:'';position:absolute;inset:-9px;border-radius:50%;border:1px dashed rgba(154,166,207,.35)}
.porthole.flame{color:var(--flame)}.porthole.plasma{color:var(--plasma)}.porthole.vapor{color:var(--vapor)}.porthole.muted{color:var(--muted)}
/* couverture */
.cover-grid{display:grid;grid-template-columns:1.15fr .85fr;align-items:center;height:100%;gap:24px}
.cover h1{font-size:68px;line-height:1.02;margin-bottom:24px}
.lead{font-size:21px;color:#C9D3EE;max-width:600px;margin-bottom:30px}
.chips{display:flex;gap:12px}
.chips span{display:inline-flex;align-items:center;gap:8px;font-size:14px;padding:8px 14px;border-radius:999px;background:rgba(18,27,66,.85);border:1px solid var(--line);color:#C9D3EE}
.chips svg{color:var(--plasma)}
.launch{width:100%;height:560px}
/* cartes */
.cards{display:grid;gap:28px}
.cards.three{grid-template-columns:repeat(3,1fr)}
.cards.four{grid-template-columns:repeat(4,1fr);margin-top:20px}
.card{background:linear-gradient(180deg,rgba(24,35,79,.92),rgba(13,20,52,.92));border:1px solid var(--line);border-radius:20px;padding:30px 26px 28px}
.card p{color:#C3CCEA}
.cards.four .card{padding:28px 22px}
.banner{margin-top:34px;display:flex;align-items:center;gap:16px;padding:20px 26px;border-radius:16px;background:rgba(255,106,43,.1);border:1px solid rgba(255,106,43,.45);color:#FFD9C7}
.banner span{font-family:'Space Grotesk',sans-serif;font-size:20px;font-weight:700}
.banner svg{color:var(--flame)}
/* architecture */
.arch{display:grid;grid-template-columns:.8fr 1.2fr;gap:64px;align-items:start}
.col{display:flex;flex-direction:column;align-items:stretch;gap:8px}
.tag{align-self:flex-start;font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:5px 12px;border-radius:6px;background:rgba(92,225,230,.14);color:var(--vapor);margin-bottom:6px}
.tag.muted{background:rgba(154,166,207,.14);color:var(--muted)}
.box{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 18px;display:flex;flex-direction:column;gap:3px}
.box strong{font-family:'Space Grotesk',sans-serif;font-size:18px}
.box span{font-size:14px;color:var(--muted)}
.box.jettison{border-style:dashed;opacity:.55;background:rgba(18,27,66,.4)}
.box.jettison strong{text-decoration:line-through;text-decoration-color:var(--flame);text-decoration-thickness:2px}
.box.cdn{border-style:dashed;border-color:var(--vapor)}
.box.hot{border-color:var(--flame);box-shadow:0 0 24px -10px var(--flame)}
.arrow{display:flex;justify-content:center;color:var(--muted)}
.arrow svg{transform:rotate(90deg)}
.ship{border:1px solid rgba(255,194,61,.5);border-radius:16px;padding:16px;background:rgba(255,194,61,.05)}
.ship-title{display:flex;align-items:center;gap:8px;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:18px;color:var(--plasma);margin-bottom:12px}
.ship-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
/* listes à hublots */
.split{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:start}
.split.wide-left{grid-template-columns:1.25fr .75fr;gap:44px}
.points{list-style:none;display:flex;flex-direction:column;gap:22px}
.points li{display:flex;gap:20px;align-items:center}
.points strong{display:block;font-family:'Space Grotesk',sans-serif;font-size:18px;margin-bottom:2px}
.points span{color:#C3CCEA;font-size:15px}
.chart{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:28px 28px 22px}
.chart figcaption{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:18px;margin-bottom:22px}
.bar-row{display:grid;grid-template-columns:110px 1fr 74px;align-items:center;gap:14px;margin-bottom:16px}
.bar-label,.bar-value{font-size:15px}
.stat.cost .num.small{white-space:nowrap;width:132px;flex:none;text-align:left}
.bar-row.fuel{grid-template-columns:190px 1fr 74px}
.bar-label small{display:block;font-size:12px;color:var(--muted);font-family:'JetBrains Mono',monospace}
.bar-value{font-family:'JetBrains Mono',monospace;color:var(--plasma);text-align:right;font-size:14px}
.bar-track{height:20px;border-radius:10px;background:#0B1230}
.bar{height:100%;border-radius:10px;background:linear-gradient(90deg,#FF5A1F,#FFC23D)}
.note{color:var(--muted);font-size:14px;margin-top:10px}
/* tableau */
.compare{width:100%;border-collapse:collapse;background:var(--panel);border-radius:16px;overflow:hidden;border:1px solid var(--line)}
.compare th{font-family:'Space Grotesk',sans-serif;text-align:left;font-size:15px;color:var(--muted);padding:13px 18px;background:var(--panel2)}
.compare td{padding:10px 18px;border-top:1px solid rgba(42,56,112,.7);font-size:15px}
.compare td:nth-child(2),.compare td:nth-child(3){font-family:'JetBrains Mono',monospace;font-size:14px}
.compare td:nth-child(3){color:var(--plasma)}
.ok{color:#4ADE80;margin-right:8px;vertical-align:-3px}
.stack{display:flex;flex-direction:column;gap:14px}
.stat{display:flex;gap:18px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 18px}
.stat .num{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:36px;color:var(--flame);width:52px;text-align:center}
.stat .num.small{font-size:19px;width:auto;min-width:52px;color:var(--plasma)}
.stat strong{display:block;font-family:'Space Grotesk',sans-serif;font-size:17px}
.stat span{font-size:14px;color:var(--muted)}
.source{margin-top:18px;font-size:13px;color:#6E7AA6}
/* flux de données */
.flow{display:flex;flex-direction:column;gap:8px}
.arrow.v{margin:0}
.fork{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px;padding-top:14px;border-top:1px dashed var(--line)}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:24px 26px}
.panel-title{display:flex;align-items:center;gap:18px;margin-bottom:14px}
.panel-title h3{margin:0;font-size:22px}
.ticks{list-style:none;display:flex;flex-direction:column;gap:13px}
.ticks li{display:flex;gap:12px;align-items:flex-start}
.ticks svg{color:var(--plasma);flex:none;margin-top:3px}
.ticks span{font-size:15px;color:#D5DCF2}
/* essais */
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin-bottom:30px}
.big-stat{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px 26px}
.big-stat .value{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:64px;line-height:1;background:linear-gradient(180deg,#FFE08A,#FF6A2B);-webkit-background-clip:text;background-clip:text;color:transparent}
.big-stat .label{color:#C3CCEA;margin-top:6px}
.flights{background:rgba(18,27,66,.7);border:1px solid var(--line);border-radius:18px;padding:18px 26px}
.flights-title{display:flex;align-items:center;gap:10px;color:var(--vapor);font-size:15px;margin-bottom:6px}
.flight{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-top:1px solid rgba(42,56,112,.7)}
.flight strong{font-family:'Space Grotesk',sans-serif;font-size:17px;margin-right:12px}
.flight span{color:var(--muted);font-size:14px}
.flight .result{font-family:'JetBrains Mono',monospace;font-weight:700;color:var(--plasma);font-size:16px}
/* go / no-go */
.gonogo{display:grid;grid-template-columns:1fr 1.25fr;gap:32px}
.poll{border-radius:20px;padding:24px 28px;border:1px solid var(--line);background:var(--panel)}
.poll-head{display:flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:18px;letter-spacing:.14em;margin-bottom:16px}
.dot{width:14px;height:14px;border-radius:50%}
.go .poll-head{color:#4ADE80}.go .dot{background:#4ADE80;box-shadow:0 0 14px #4ADE80}
.hold .poll-head{color:var(--plasma)}.hold .dot{background:var(--plasma);box-shadow:0 0 14px var(--plasma)}
.item{display:flex;gap:14px;align-items:center;padding:11px 0;border-top:1px solid rgba(42,56,112,.7)}
.item span{font-size:16px}
.go .item svg{color:#4ADE80;flex:none}.hold .item svg{color:var(--plasma);flex:none}
/* finale */
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin-top:10px}
.step{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:26px 26px 28px}
.step-num{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:24px;color:#05081A;background:linear-gradient(180deg,#FFE08A,#FF6A2B)}
.step p{color:#C3CCEA}
.tagline{margin-top:46px;display:flex;align-items:center;gap:14px;font-family:'Space Grotesk',sans-serif;font-size:24px;font-weight:700;color:#FFD9C7}
.tagline svg{color:var(--flame)}
/* mode présentation */
body.present{overflow:hidden;background:#000}
body.present .hint{display:block}
body.present .deck{padding:0;gap:0;height:100vh;justify-content:center}
body.present .slide{display:none;transform-origin:center;position:absolute;top:50%;left:50%}
body.present .slide.active{display:block}
body.present .slide.active:has(>.content){display:flex}
.hint{display:none;position:fixed;right:16px;bottom:12px;font:12px 'JetBrains Mono',monospace;color:#5F6A96}
@page{size:1280px 720px;margin:0}
@media print{html,body{background:var(--space)}.deck{padding:0;gap:0}.slide{page-break-after:always;break-after:page}.hint{display:none}}
`

const JS = `
const slides=[...document.querySelectorAll('.slide')];let i=0
function fit(){const s=Math.min(innerWidth/1280,innerHeight/720);slides.forEach(el=>el.style.transform='translate(-50%,-50%) scale('+s+')')}
function show(n){i=Math.max(0,Math.min(slides.length-1,n));slides.forEach((el,k)=>el.classList.toggle('active',k===i));location.hash=i+1}
function present(on){document.body.classList.toggle('present',on);if(on){fit();show(i)}else{slides.forEach(el=>el.style.transform='')}}
addEventListener('resize',()=>document.body.classList.contains('present')&&fit())
addEventListener('keydown',e=>{const p=document.body.classList.contains('present')
 if(e.key==='p'||e.key==='P'){present(!p);return}
 if(!p)return
 if(['ArrowRight','PageDown',' ','Enter'].includes(e.key))show(i+1)
 if(['ArrowLeft','PageUp','Backspace'].includes(e.key))show(i-1)
 if(e.key==='Home')show(0);if(e.key==='End')show(slides.length-1);if(e.key==='Escape')present(false)})
addEventListener('click',e=>{if(document.body.classList.contains('present'))show(i+(e.clientX>innerWidth/3?1:-1))})
const start=parseInt(location.hash.slice(1));if(start){i=start-1}
if(!new URLSearchParams(location.search).has('scroll'))present(true)
`

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>METEOR largue son back-end : migration serverless</title>
<style>${CSS}</style>
</head>
<body>
<main class="deck">
${slides.join('\n')}
</main>
<div class="hint">← → naviguer · P plein écran / défilement · Échap</div>
<script>${JS}</script>
</body>
</html>`

fs.writeFileSync('presentation-serverless.html', html)
console.log('ok', (html.length / 1024).toFixed(0) + ' Ko')
