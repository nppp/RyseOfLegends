'use strict';
/* ==========================================================
   RYSE OF LEGENDS — mappe disegnate in SVG
   ========================================================== */

const Maps = (() => {
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function smooth(pts) {   // Catmull-Rom -> Bézier
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    return d;
  }
  function distToPoly(x, y, pts) {
    let m = 1e9;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
      let t = l ? ((x - ax) * dx + (y - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t));
      m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
    return m;
  }
  function pine(x, y, s, c) {
    return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="2" rx="16" ry="5" fill="rgba(0,0,0,.18)"/><rect x="-3" y="-10" width="6" height="12" fill="#6b4423"/>
      <path d="M0,-58 L18,-22 L-18,-22Z" fill="${c[0]}"/><path d="M0,-44 L22,-8 L-22,-8Z" fill="${c[1]}"/><path d="M0,-30 L25,4 L-25,4Z" fill="${c[2]}" transform="translate(0,-8)"/></g>`;
  }
  function oak(x, y, s, c) {
    return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="2" rx="22" ry="6" fill="rgba(0,0,0,.18)"/><rect x="-4" y="-16" width="8" height="18" fill="#6b4423"/>
      <circle cx="-11" cy="-26" r="15" fill="${c[2]}"/><circle cx="11" cy="-27" r="15" fill="${c[2]}"/><circle cx="0" cy="-40" r="17" fill="${c[1]}"/><circle cx="-5" cy="-44" r="7" fill="${c[0]}" opacity=".7"/></g>`;
  }
  const GREENS = [['#7fd16a', '#4ea64a', '#2f7d3a'], ['#8bd86f', '#5bb453', '#3a8c3f'], ['#6cc160', '#3f9443', '#266b33']];
  function forest(R, n, ok, bounds) {
    const trees = [];
    for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) {
      const x = bounds[0] + R() * (bounds[2] - bounds[0]), y = bounds[1] + R() * (bounds[3] - bounds[1]);
      if (!ok(x, y)) continue;
      trees.push([x, y, 0.6 + R() * 0.6, R() < 0.55 ? 'pine' : 'oak', GREENS[Math.floor(R() * 3)]]);
      i++;
    }
    return trees.sort((a, b) => a[1] - b[1]).map(t => t[3] === 'pine' ? pine(t[0], t[1], t[2], t[4]) : oak(t[0], t[1], t[2], t[4])).join('');
  }
  function label(x, y, text, w) {
    w = w || text.length * 11 + 40;
    return `<g class="spot-label" transform="translate(${x},${y})">
      <path d="M${-w / 2 - 14},0 L${-w / 2},-17 L${w / 2},-17 L${w / 2 + 14},0 L${w / 2},17 L${-w / 2},17Z" fill="#7a2f1d" stroke="#f3d98b" stroke-width="3"/>
      <text x="0" y="6" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="19" fill="#fff3d0">${text}</text></g>`;
  }

  /* ================= MAPPA DELLA FORESTA (hub) ================= */
  function hub() {
    const R = rng(7);
    const river = [[1660, 110], [1420, 170], [1260, 300], [1110, 420], [960, 520], [810, 615], [620, 715], [360, 800], [-60, 860]];
    const paths = [
      [[520, 410], [440, 350], [360, 320]],
      [[610, 520], [690, 560], [760, 585]],
      [[690, 420], [850, 360], [1010, 305], [1120, 285]],
      [[770, 590], [890, 520], [1005, 470], [1090, 520], [1210, 600], [1340, 680], [1470, 720], [1640, 770]],
    ];
    const spots = { fortino: [560, 450, 210], albero: [290, 250, 170], barca: [830, 640, 120], allenamento: [1210, 270, 170], campagna: [1470, 715, 130] };
    const ok = (x, y) => {
      for (const k in spots) { const [sx, sy, r] = spots[k]; if (Math.hypot(x - sx, y - sy) < r) return false; }
      if (distToPoly(x, y, river) < 85) return false;
      for (const p of paths) if (distToPoly(x, y, p) < 38) return false;
      return true;
    };
    const trees = forest(R, 260, ok, [-20, 10, 1620, 920]);
    const grass = Array.from({ length: 40 }, () => `<ellipse cx="${R() * 1600}" cy="${R() * 900}" rx="${40 + R() * 90}" ry="${15 + R() * 30}" fill="#8fd16a" opacity=".25"/>`).join('');
    const flowers = Array.from({ length: 70 }, () => { const x = R() * 1600, y = R() * 900; return ok(x, y) ? `<circle cx="${x}" cy="${y}" r="3" fill="${['#ffe066', '#ff8fab', '#ffffff', '#c084fc'][Math.floor(R() * 4)]}"/>` : ''; }).join('');

    // palizzata del fortino
    let stakes = '';
    for (let a = 0; a < 360; a += 7.5) {
      if (a > 75 && a < 105) continue;   // ingresso (in basso)
      const rad = a * Math.PI / 180, x = 560 + Math.cos(rad) * 165, y = 455 + Math.sin(rad) * 100;
      stakes += `<path d="M${x - 7},${y} L${x - 7},${y - 34} L${x},${y - 46} L${x + 7},${y - 34} L${x + 7},${y}Z" fill="${a % 15 ? '#9a6a3a' : '#a8784a'}" stroke="#5c3a1a" stroke-width="1.5"/>`;
    }
    const stakesBack = stakes; // disegnata tutta insieme (semplice)
    const tower = (x, y) => `<g transform="translate(${x},${y})"><rect x="-16" y="-62" width="32" height="62" fill="#8a5a2e" stroke="#4a2e14" stroke-width="2"/><rect x="-20" y="-70" width="40" height="10" fill="#6b4423"/>
      <path d="M-24,-70 L0,-102 L24,-70Z" fill="#b5523b" stroke="#5c2414" stroke-width="2"/><rect x="-5" y="-52" width="10" height="14" fill="#2a1a0a"/></g>`;

    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="hub-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78b84c"/><stop offset="1" stop-color="#5c9a3c"/></linearGradient>
        <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#0b1a10" stop-opacity=".7"/></radialGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="1600" height="900" fill="url(#hg)"/>${grass}
      <path d="${smooth(river)}" fill="none" stroke="#3f7f3a" stroke-width="120" stroke-linecap="round"/>
      <path d="${smooth(river)}" fill="none" stroke="#3d8fd0" stroke-width="96" stroke-linecap="round"/>
      <path d="${smooth(river)}" fill="none" stroke="#5fb2ea" stroke-width="64" stroke-linecap="round"/>
      <path d="${smooth(river)}" fill="none" stroke="#a9dcff" stroke-width="4" stroke-dasharray="30 60" opacity=".7" class="river-flow"/>
      ${paths.map(p => `<path d="${smooth(p)}" fill="none" stroke="#a88552" stroke-width="34" stroke-linecap="round"/>`).join('')}
      ${paths.map(p => `<path d="${smooth(p)}" fill="none" stroke="#dcc28a" stroke-width="24" stroke-linecap="round"/>`).join('')}
      <!-- ponte -->
      <g transform="translate(1012,478) rotate(-38)"><rect x="-70" y="-22" width="140" height="44" fill="#8a5a2e" stroke="#4a2e14" stroke-width="3"/>
        ${Array.from({ length: 9 }, (_, i) => `<line x1="${-62 + i * 15.5}" y1="-22" x2="${-62 + i * 15.5}" y2="22" stroke="#5c3a1a" stroke-width="2"/>`).join('')}
        <rect x="-72" y="-27" width="144" height="7" fill="#6b4423"/><rect x="-72" y="20" width="144" height="7" fill="#6b4423"/></g>
      ${flowers}
      ${trees}

      <!-- ACCAMPAMENTO SULL'ALBERO -->
      <g class="spot" data-place="camp">
        <circle cx="290" cy="250" r="150" fill="transparent"/>
        <ellipse cx="290" cy="372" rx="90" ry="22" fill="rgba(0,0,0,.2)"/>
        <path d="M262,375 C270,300 262,240 275,170 L305,170 C318,240 310,300 322,375Z" fill="#7a4a24" stroke="#4a2a10" stroke-width="3"/>
        <path d="M262,375 L230,385 M322,375 L355,388" stroke="#4a2a10" stroke-width="8" stroke-linecap="round"/>
        <circle cx="210" cy="130" r="62" fill="#3a8c3f"/><circle cx="370" cy="125" r="66" fill="#3a8c3f"/><circle cx="290" cy="80" r="80" fill="#4ea64a"/>
        <circle cx="240" cy="70" r="40" fill="#5bb453"/><circle cx="340" cy="65" r="38" fill="#5bb453"/>
        <rect x="205" y="185" width="170" height="16" fill="#8a5a2e" stroke="#4a2e14" stroke-width="2"/>
        <rect x="235" y="135" width="110" height="52" fill="#b07a44" stroke="#5c3a1a" stroke-width="3"/>
        <path d="M222,138 L290,98 L358,138Z" fill="#8a3a22" stroke="#4a1a0a" stroke-width="3"/>
        <rect x="276" y="152" width="26" height="35" fill="#3a2410"/><rect x="246" y="148" width="20" height="16" fill="#ffd27a" stroke="#5c3a1a" stroke-width="2"/>
        <rect x="314" y="148" width="20" height="16" fill="#ffd27a" stroke="#5c3a1a" stroke-width="2"/>
        <path d="M355,201 L360,330 M375,201 L380,330" stroke="#c9a46a" stroke-width="3"/>
        ${Array.from({ length: 8 }, (_, i) => `<line x1="356" y1="${215 + i * 15}" x2="379" y2="${215 + i * 15}" stroke="#c9a46a" stroke-width="3"/>`).join('')}
        <line x1="290" y1="98" x2="290" y2="60" stroke="#4a2a10" stroke-width="3"/><path d="M290,60 L320,68 L290,76Z" fill="#3a7bd5"/>
        ${label(222, 425, 'Accampamento sull\'Albero')}
      </g>

      <!-- FORTINO -->
      <g class="spot" data-place="fortress">
        <ellipse cx="560" cy="455" rx="190" ry="125" fill="transparent"/>
        <ellipse cx="560" cy="462" rx="172" ry="106" fill="rgba(0,0,0,.18)"/>
        <ellipse cx="560" cy="455" rx="160" ry="96" fill="#c9a66a"/>
        ${stakesBack}
        ${tower(410, 430)}${tower(710, 430)}
        <g transform="translate(560,445)">
          <rect x="-60" y="-70" width="120" height="80" fill="#9a6a3a" stroke="#4a2e14" stroke-width="3"/>
          <path d="M-72,-70 L0,-120 L72,-70Z" fill="#b5523b" stroke="#5c2414" stroke-width="3"/>
          <rect x="-16" y="-30" width="32" height="40" rx="14" fill="#3a2410"/>
          <rect x="-46" y="-55" width="18" height="18" fill="#ffd27a" stroke="#4a2e14" stroke-width="2"/><rect x="28" y="-55" width="18" height="18" fill="#ffd27a" stroke="#4a2e14" stroke-width="2"/>
          <line x1="0" y1="-120" x2="0" y2="-165" stroke="#3a2410" stroke-width="4"/><path d="M0,-165 L40,-153 L0,-141Z" fill="#d9b45f" class="flag"/>
        </g>
        ${tower(470, 555)}${tower(650, 555)}
        <g transform="translate(640,500)"><path d="M-12,8 L0,-6 L12,8Z" fill="#6b4423"/><path d="M-6,4 Q0,-16 6,4Z" fill="#ff9f1c" class="fire"/></g>
        ${label(560, 610, 'Il Fortino', 150)}
      </g>

      <!-- MERCATO SUL FIUME (barchetta) -->
      <g class="spot" data-place="boat">
        <circle cx="830" cy="630" r="110" fill="transparent"/>
        <rect x="730" y="570" width="90" height="22" fill="#8a5a2e" stroke="#4a2e14" stroke-width="2" transform="rotate(-30 775 581)"/>
        <g class="boat" transform="translate(850,650)">
          <path d="M-70,0 Q-60,30 0,32 Q60,30 70,0Z" fill="#8a4a24" stroke="#4a2410" stroke-width="3"/>
          <rect x="-62" y="-6" width="124" height="8" fill="#a8683a"/>
          <line x1="0" y1="-2" x2="0" y2="-110" stroke="#4a2410" stroke-width="5"/>
          <path d="M4,-104 Q52,-60 4,-14Z" fill="#f4ead2" stroke="#a89a7a" stroke-width="2"/>
          <path d="M-4,-90 L-46,-24 L-4,-24Z" fill="#e9dcc0" stroke="#a89a7a" stroke-width="2"/>
          <path d="M0,-110 L26,-102 L0,-94Z" fill="#d9b45f"/>
          <rect x="-40" y="-26" width="22" height="18" fill="#c9a46a" stroke="#5c3a1a" stroke-width="2"/><rect x="18" y="-22" width="18" height="14" fill="#c9a46a" stroke="#5c3a1a" stroke-width="2"/>
        </g>
        ${label(840, 735, 'Mercato sul Fiume')}
      </g>

      <!-- CAMPO D'ALLENAMENTO -->
      <g class="spot" data-place="training">
        <ellipse cx="1210" cy="270" rx="165" ry="105" fill="transparent"/>
        <ellipse cx="1210" cy="275" rx="150" ry="88" fill="#d8bd86" stroke="#a88552" stroke-width="4"/>
        ${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, x = 1210 + Math.cos(a) * 156, y = 275 + Math.sin(a) * 94; return `<rect x="${x - 3}" y="${y - 22}" width="6" height="24" fill="#7a4a24"/>`; }).join('')}
        <ellipse cx="1210" cy="275" rx="156" ry="94" fill="none" stroke="#8a5a2e" stroke-width="4" transform="translate(0,-14)"/>
        ${[[1130, 260], [1210, 300], [1290, 255]].map(([x, y]) => `<g transform="translate(${x},${y})"><line x1="0" y1="10" x2="0" y2="-50" stroke="#6b4423" stroke-width="6"/><line x1="-24" y1="-30" x2="24" y2="-30" stroke="#6b4423" stroke-width="6"/>
          <ellipse cx="0" cy="-26" rx="15" ry="22" fill="#e2c48a" stroke="#8a6a3a" stroke-width="2"/><circle cx="0" cy="-56" r="11" fill="#e2c48a" stroke="#8a6a3a" stroke-width="2"/></g>`).join('')}
        ${[[1150, 215], [1275, 205]].map(([x, y]) => `<g transform="translate(${x},${y})"><line x1="-10" y1="20" x2="0" y2="-5" stroke="#6b4423" stroke-width="4"/><line x1="10" y1="20" x2="0" y2="-5" stroke="#6b4423" stroke-width="4"/>
          <circle r="22" fill="#fff"/><circle r="16" fill="#e0403a"/><circle r="10" fill="#fff"/><circle r="5" fill="#e0403a"/></g>`).join('')}
        ${label(1210, 400, 'Campo d\'Allenamento')}
      </g>

      <!-- VERSO LA CAMPAGNA -->
      <g class="spot" data-place="campaign">
        <circle cx="1470" cy="700" r="130" fill="transparent"/>
        <g transform="translate(1470,700)">
          <rect x="-70" y="-90" width="34" height="100" fill="#9aa0a8" stroke="#5a6068" stroke-width="3"/><rect x="36" y="-90" width="34" height="100" fill="#9aa0a8" stroke="#5a6068" stroke-width="3"/>
          <path d="M-74,-90 L74,-90 L74,-120 Q0,-150 -74,-120Z" fill="#b0b6be" stroke="#5a6068" stroke-width="3"/>
          <path d="M-36,10 L-36,-60 Q0,-92 36,-60 L36,10" fill="#2a3a2a" opacity=".55"/>
          <path d="M-20,-118 L20,-118 L20,-60 L0,-72 L-20,-60Z" fill="#b5523b" stroke="#5c2414" stroke-width="2" class="flag"/>
          <text x="0" y="-86" text-anchor="middle" font-size="22">⚔️</text>
          <g transform="translate(110,-10)"><rect x="-4" y="-40" width="8" height="60" fill="#6b4423"/><path d="M-6,-40 L56,-40 L70,-28 L56,-16 L-6,-16Z" fill="#c9a46a" stroke="#5c3a1a" stroke-width="2"/>
            <text x="28" y="-23" text-anchor="middle" font-size="12" font-weight="800" fill="#3a2410" font-family="Inter, sans-serif">BATTAGLIA</text></g>
        </g>
        ${label(1460, 815, 'Verso la Campagna')}
      </g>
      <rect width="1600" height="900" fill="url(#vig)" pointer-events="none"/>
    </svg>`;
  }

  /* ================= MAPPA DELLA CAMPAGNA ================= */
  function campaignArt(map, R) {
    const st = map.stages;
    const blobs = [[500, 330, 390, 225], [170, 465, 140, 120], [850, 165, 120, 100], [300, 195, 190, 110], [700, 465, 200, 115], [560, 535, 170, 70], [880, 320, 70, 110]];
    const land = blobs.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('');
    const pathPts = st.map(s => [s.x, s.y]);
    const nearPath = (x, y, d) => distToPoly(x, y, pathPts) < d;
    const inLand = (x, y) => blobs.some(([bx, by, rx, ry]) => ((x - bx) / (rx - 30)) ** 2 + ((y - by) / (ry - 30)) ** 2 < 1);
    const okTree = (x, y) => inLand(x, y) && !nearPath(x, y, 34) && !st.some(s => Math.hypot(x - s.x, y - s.y) < 55);
    const trees = forest(R, 150, (x, y) => okTree(x, y) && !(x > 600 && y < 260) && !(x > 620 && y > 430), [40, 40, 960, 620]);
    const mtn = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-40,0 L-8,-62 L8,-40 L22,-70 L50,0Z" fill="#c8a165" stroke="#8a6a3a" stroke-width="2"/>
      <path d="M-8,-62 L-18,-42 L-6,-46 L2,-36 L8,-40Z M22,-70 L12,-48 L22,-52 L32,-46Z" fill="#fff"/><path d="M22,-70 L50,0 L30,0Z" fill="#a88350"/></g>`;
    const R2 = rng(42);
    let mountains = '';
    [[640, 230], [690, 205], [740, 240], [600, 200], [790, 210], [830, 260], [660, 270], [760, 290], [560, 150], [620, 140], [700, 120], [480, 140],
     [640, 520], [700, 560], [760, 540], [820, 500], [600, 560], [860, 430]].forEach(([x, y]) => {
      if (!nearPath(x, y, 30) && !st.some(s => Math.hypot(x - s.x, y - s.y) < 50)) mountains += mtn(x + R2() * 10, y, 0.7 + R2() * 0.5);
    });
    const graves = [[150, 280], [170, 300], [215, 305], [232, 280], [160, 320]].map(([x, y]) => `<path d="M${x},${y} l0,-16 m-6,6 l12,0" stroke="#7a7a7a" stroke-width="3"/>`).join('');
    const swamp = `<ellipse cx="560" cy="410" rx="70" ry="38" fill="#4f6b3a" opacity=".8"/><ellipse cx="540" cy="405" rx="20" ry="8" fill="#5a7f9a"/><ellipse cx="585" cy="420" rx="16" ry="6" fill="#5a7f9a"/>`;
    const lake = `<ellipse cx="420" cy="420" rx="70" ry="40" fill="#5fb2ea" stroke="#3d8fd0" stroke-width="4"/>`;
    const river = `<path d="${smooth([[420, 420], [380, 470], [340, 540], [320, 585]])}" fill="none" stroke="#5fb2ea" stroke-width="14"/>`;
    const lava = `<circle cx="700" cy="185" r="14" fill="#ff6a3d"/><circle cx="700" cy="185" r="7" fill="#ffd27a"/>`;
    return `
      <g fill="#e9d59a" stroke="#e9d59a" stroke-width="40">${land}</g>
      <g fill="#8cc85a">${land}</g>
      <g fill="#a3d66a" opacity=".55">${blobs.map(([x, y, rx, ry]) => `<ellipse cx="${x - 20}" cy="${y - 20}" rx="${rx * 0.6}" ry="${ry * 0.5}"/>`).join('')}</g>
      ${lake}${river}${swamp}${graves}
      ${mountains}${lava}
      ${trees}
      <path d="${smooth(pathPts)}" fill="none" stroke="#8a6a3a" stroke-width="16" stroke-linecap="round" opacity=".5"/>
      <path d="${smooth(pathPts)}" fill="none" stroke="#fff6dc" stroke-width="10" stroke-linecap="round"/>
      <path d="${smooth(pathPts)}" fill="none" stroke="#c9a46a" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  }

  function campaign(mapIdx, progress) {
    const map = MAPS[mapIdx], R = rng(11);
    const art = campaignArt(map, R);
    const reveal = map.stages.map((s, i) => i <= progress ? `<circle cx="${s.x}" cy="${s.y}" r="${i === progress ? 95 : 85}"/>` : '').join('');
    const nodes = map.stages.map((s, i) => {
      const state = i < progress ? 'done' : (i === progress ? 'current' : 'locked');
      const w = s.name.length * 7.4 + 26;
      return `<g class="node ${state} ${s.boss ? 'boss' : ''}" data-stage="${i}" transform="translate(${s.x},${s.y})">
        ${state === 'current' ? '<circle r="40" class="node-pulse"/>' : ''}
        <ellipse cx="0" cy="18" rx="30" ry="9" fill="rgba(0,0,0,.25)"/>
        <circle r="${s.boss ? 34 : 27}" class="node-base"/>
        <text y="${s.boss ? 12 : 10}" text-anchor="middle" font-size="${s.boss ? 34 : 28}">${s.icon}</text>
        ${state === 'done' ? '<g transform="translate(20,-26)"><line x1="0" y1="0" x2="0" y2="22" stroke="#4a2e14" stroke-width="3"/><path d="M0,0 L18,5 L0,11Z" fill="#4fc46a"/></g>' : ''}
        <g transform="translate(0,${s.boss ? 56 : 48})"><rect x="${-w / 2}" y="-13" width="${w}" height="24" rx="5" class="node-label"/>
          <text y="4" text-anchor="middle" font-size="13" font-weight="800" font-family="Cinzel, Georgia, serif" class="node-text">${i + 1}. ${s.name}</text></g>
      </g>`;
    }).join('');
    return `<svg viewBox="0 0 1000 640" class="campaign-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="grayf" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="saturate" values="0.05"/><feComponentTransfer><feFuncR type="linear" slope=".75"/><feFuncG type="linear" slope=".75"/><feFuncB type="linear" slope=".8"/></feComponentTransfer></filter>
        <clipPath id="reveal">${reveal}</clipPath>
        <radialGradient id="cvig" cx="50%" cy="50%" r="70%"><stop offset="70%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".45"/></radialGradient>
      </defs>
      <rect x="-300" y="-200" width="1600" height="1040" fill="#4aa3df"/>
      ${Array.from({ length: 40 }, () => `<path d="M${R() * 1300 - 150},${R() * 800 - 80} q10,-6 20,0 q10,6 20,0" stroke="#a9dcff" stroke-width="2" fill="none" opacity=".6"/>`).join('')}
      <g filter="url(#grayf)">${art}</g>
      <g clip-path="url(#reveal)">${art}</g>
      ${nodes}
    </svg>`;
  }

  return { hub, campaign };
})();
