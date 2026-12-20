'use strict';
/* ==========================================================
   RYSE OF LEGENDS — mappe disegnate in SVG (stile pittorico)
   Se in assets/maps ci sono le immagini "forest" o "m0", app.js le usa
   al posto di questi disegni.
   ========================================================== */

const Maps = (() => {
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function smooth(pts) {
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

  /* ---------- definizioni comuni: gradienti, texture, ombre ---------- */
  function defs(prefix) {
    const canopy = (id, l, m, d) => `<radialGradient id="${prefix}${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${l}"/><stop offset=".55" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></radialGradient>`;
    return `
      ${canopy('c0', '#9ccc5a', '#4f8a2c', '#1f4a17')}${canopy('c1', '#b4d66a', '#679a34', '#2b5a1c')}${canopy('c2', '#7fb24c', '#3d7326', '#17391a')}
      <linearGradient id="${prefix}pine0" x1="0" x2="1"><stop offset="0" stop-color="#5f9a48"/><stop offset=".5" stop-color="#2f6a32"/><stop offset="1" stop-color="#143a1e"/></linearGradient>
      <linearGradient id="${prefix}pine1" x1="0" x2="1"><stop offset="0" stop-color="#7aa858"/><stop offset=".5" stop-color="#3d7a3a"/><stop offset="1" stop-color="#1b4424"/></linearGradient>
      <linearGradient id="${prefix}trunk" x1="0" x2="1"><stop offset="0" stop-color="#8a6240"/><stop offset=".5" stop-color="#5c3d22"/><stop offset="1" stop-color="#2e1c0e"/></linearGradient>
      <linearGradient id="${prefix}wood" x1="0" x2="1"><stop offset="0" stop-color="#b98a58"/><stop offset=".6" stop-color="#8a5f36"/><stop offset="1" stop-color="#4e3218"/></linearGradient>
      <linearGradient id="${prefix}woodV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c49a66"/><stop offset="1" stop-color="#6b4626"/></linearGradient>
      <linearGradient id="${prefix}roof" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c96a48"/><stop offset=".5" stop-color="#9a3f26"/><stop offset="1" stop-color="#5a2010"/></linearGradient>
      <linearGradient id="${prefix}stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9c3b8"/><stop offset=".6" stop-color="#8f897f"/><stop offset="1" stop-color="#5a554e"/></linearGradient>
      <linearGradient id="${prefix}light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c0" stop-opacity=".28"/><stop offset=".5" stop-color="#fff3c0" stop-opacity="0"/><stop offset="1" stop-color="#0b2a3a" stop-opacity=".35"/></linearGradient>
      <filter id="${prefix}soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="${prefix}shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="8" dy="10" stdDeviation="7" flood-color="#0b1a08" flood-opacity=".45"/></filter>
      <filter id="${prefix}mottle" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="4" seed="5"/>
        <feColorMatrix values="0 0 0 0 0.10  0 0 0 0 0.22  0 0 0 0 0.05  0 0 0 1.6 -0.55"/></filter>
      <filter id="${prefix}mottleL" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="3" seed="9"/>
        <feColorMatrix values="0 0 0 0 0.85  0 0 0 0 0.92  0 0 0 0 0.45  0 0 0 1.4 -0.7"/></filter>
      <filter id="${prefix}grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2"/>
        <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 .35 0"/></filter>
      <filter id="${prefix}rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="9"/></filter>`;
  }
  function oak(P, x, y, s, R) {
    const g = Math.floor(R() * 3);
    let blobs = '';
    const n = 5 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, rr = 9 + R() * 6;
      blobs += `<circle cx="${Math.cos(a) * 11}" cy="${-34 + Math.sin(a) * 8}" r="${rr}" fill="url(#${P}c${g})"/>`;
    }
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})">
      <ellipse cx="14" cy="4" rx="28" ry="9" fill="#0b1a08" opacity=".35" filter="url(#${P}soft)"/>
      <path d="M-4,2 L-3,-22 L3,-22 L4,2Z" fill="url(#${P}trunk)"/>
      ${blobs}<circle cx="0" cy="-38" r="16" fill="url(#${P}c${g})"/>
      <circle cx="-6" cy="-45" r="7" fill="#d8f08a" opacity=".22"/></g>`;
  }
  function pine(P, x, y, s, R) {
    const g = Math.floor(R() * 2);
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})">
      <ellipse cx="12" cy="3" rx="22" ry="7" fill="#0b1a08" opacity=".35" filter="url(#${P}soft)"/>
      <rect x="-2.5" y="-10" width="5" height="12" fill="url(#${P}trunk)"/>
      <path d="M0,-74 L13,-48 L7,-48 L19,-26 L10,-26 L24,-4 L-24,-4 L-10,-26 L-19,-26 L-7,-48 L-13,-48Z" fill="url(#${P}pine${g})"/>
      <path d="M0,-74 L-13,-48 L-7,-48 L-19,-26 L-10,-26 L-24,-4 L-6,-4Z" fill="#a6d07a" opacity=".18"/></g>`;
  }
  function forest(P, R, n, ok, b) {
    const trees = [];
    for (let i = 0, tries = 0; i < n && tries < n * 14; tries++) {
      const x = b[0] + R() * (b[2] - b[0]), y = b[1] + R() * (b[3] - b[1]);
      if (!ok(x, y)) continue;
      trees.push([x, y, 0.75 + R() * 0.65, R() < 0.5]);
      i++;
    }
    return trees.sort((a, c) => a[1] - c[1]).map(t => t[3] ? pine(P, t[0], t[1], t[2], R) : oak(P, t[0], t[1], t[2], R)).join('');
  }
  function label(x, y, text) {
    const w = text.length * 10.5 + 40;
    return `<g class="spot-label" transform="translate(${x},${y})">
      <path d="M${-w / 2 - 14},0 L${-w / 2},-17 L${w / 2},-17 L${w / 2 + 14},0 L${w / 2},17 L${-w / 2},17Z" fill="#5a2414" stroke="#e8c877" stroke-width="2.5" opacity=".95"/>
      <text x="0" y="6" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="18" fill="#fff3d0">${text}</text></g>`;
  }

  /* ================= LA FORESTA (base) ================= */
  function hub() {
    const P = 'h', R = rng(7);
    const river = [[2600, -40], [1900, 80], [1420, 170], [1260, 300], [1110, 420], [960, 520], [810, 615], [620, 715], [360, 800], [-200, 880], [-1200, 1000]];
    const paths = [
      [[520, 410], [440, 350], [360, 320]],
      [[610, 520], [690, 560], [760, 585]],
      [[690, 420], [850, 360], [1010, 305], [1120, 285]],
      [[770, 590], [890, 520], [1005, 470], [1090, 520], [1210, 600], [1340, 680], [1470, 720], [1700, 780], [2400, 900]],
    ];
    const spots = { fortino: [560, 450, 210], albero: [290, 250, 175], barca: [830, 640, 120], allenamento: [1210, 270, 175], campagna: [1470, 715, 130] };
    const ok = (x, y) => {
      for (const k in spots) { const [sx, sy, r] = spots[k]; if (Math.hypot(x - sx, y - sy) < r) return false; }
      if (distToPoly(x, y, river) < 95) return false;
      for (const p of paths) if (distToPoly(x, y, p) < 40) return false;
      return true;
    };
    const inner = forest(P, R, 240, ok, [-30, 0, 1630, 930]);
    const outer = forest(P, R, 420, (x, y) => ok(x, y) && (x < -20 || x > 1620 || y < -10 || y > 920), [-1300, -700, 2900, 1650]);
    const stakes = [];
    for (let a = 0; a < 360; a += 7) {
      if (a > 74 && a < 106) continue;
      const rad = a * Math.PI / 180, x = 560 + Math.cos(rad) * 165, y = 455 + Math.sin(rad) * 100;
      stakes.push([y, `<path d="M${x - 7},${y} L${x - 7},${y - 36} L${x},${y - 48} L${x + 7},${y - 36} L${x + 7},${y}Z" fill="url(#${P}wood)" stroke="#3a2410" stroke-width="1.2"/>`]);
    }
    stakes.sort((a, b) => a[0] - b[0]);
    const back = stakes.filter(s => s[0] < 455).map(s => s[1]).join(''), front = stakes.filter(s => s[0] >= 455).map(s => s[1]).join('');
    const tower = (x, y) => `<g transform="translate(${x},${y})" filter="url(#${P}shadow)">
      <path d="M-18,0 L-18,-64 L18,-64 L18,0Z" fill="url(#${P}wood)" stroke="#3a2410" stroke-width="1.5"/>
      <path d="M-22,-64 L22,-64 L22,-74 L-22,-74Z" fill="#5a3a1c"/><path d="M-26,-74 L0,-108 L26,-74Z" fill="url(#${P}roof)" stroke="#3a1408" stroke-width="1.5"/>
      <path d="M0,-108 L26,-74 L8,-74Z" fill="#000" opacity=".18"/><rect x="-5" y="-54" width="10" height="14" fill="#1a1008"/></g>`;

    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" class="hub-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>${defs(P)}
        <linearGradient id="hgrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f8f3a"/><stop offset="1" stop-color="#456f2a"/></linearGradient>
        <radialGradient id="hvig" cx="50%" cy="50%" r="80%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#06110a" stop-opacity=".65"/></radialGradient>
      </defs>
      <rect x="-1400" y="-800" width="4400" height="2600" fill="url(#hgrass)"/>
      <rect x="-1400" y="-800" width="4400" height="2600" filter="url(#hmottle)"/>
      <rect x="-1400" y="-800" width="4400" height="2600" filter="url(#hmottleL)" opacity=".5"/>
      <!-- fiume -->
      <g filter="url(#hrough)">
        <path d="${smooth(river)}" fill="none" stroke="#5c4a2a" stroke-width="128" stroke-linecap="round" opacity=".85"/>
        <path d="${smooth(river)}" fill="none" stroke="#8a7a4a" stroke-width="112" stroke-linecap="round"/>
      </g>
      <path d="${smooth(river)}" fill="none" stroke="#2e6f8f" stroke-width="98" stroke-linecap="round"/>
      <path d="${smooth(river)}" fill="none" stroke="#3f8fb0" stroke-width="72" stroke-linecap="round"/>
      <path d="${smooth(river)}" fill="none" stroke="#2a6a8a" stroke-width="30" stroke-linecap="round" opacity=".7"/>
      <path d="${smooth(river)}" fill="none" stroke="#bfe6ff" stroke-width="3" stroke-dasharray="18 70" opacity=".55" class="river-flow"/>
      <path d="${smooth(river)}" fill="none" stroke="#e8fbff" stroke-width="1.5" stroke-dasharray="6 120" opacity=".7" class="river-flow slow" transform="translate(0,-22)"/>
      <!-- sentieri -->
      <g filter="url(#hrough)">
        ${paths.map(p => `<path d="${smooth(p)}" fill="none" stroke="#6e5530" stroke-width="36" stroke-linecap="round" opacity=".6"/>`).join('')}
        ${paths.map(p => `<path d="${smooth(p)}" fill="none" stroke="#b4955e" stroke-width="27" stroke-linecap="round"/>`).join('')}
        ${paths.map(p => `<path d="${smooth(p)}" fill="none" stroke="#d2b67c" stroke-width="12" stroke-linecap="round" opacity=".6"/>`).join('')}
      </g>
      <!-- ponte -->
      <g transform="translate(1012,478) rotate(-38)" filter="url(#hshadow)">
        <rect x="-72" y="-22" width="144" height="44" fill="url(#hwoodV)" stroke="#3a2410" stroke-width="2"/>
        ${Array.from({ length: 10 }, (_, i) => `<line x1="${-64 + i * 14}" y1="-22" x2="${-64 + i * 14}" y2="22" stroke="#4a2e14" stroke-width="1.5" opacity=".7"/>`).join('')}
        <rect x="-74" y="-28" width="148" height="7" fill="#5a3a1c"/><rect x="-74" y="21" width="148" height="7" fill="#5a3a1c"/></g>
      ${outer}${inner}

      <!-- ACCAMPAMENTO SULL'ALBERO -->
      <g class="spot" data-place="camp">
        <circle cx="290" cy="250" r="155" fill="transparent"/>
        <ellipse cx="310" cy="380" rx="110" ry="26" fill="#0b1a08" opacity=".4" filter="url(#hsoft)"/>
        <path d="M258,378 C268,300 258,235 272,165 L308,165 C322,235 312,300 324,378Z" fill="url(#htrunk)" stroke="#2a180a" stroke-width="2"/>
        <path d="M258,378 Q236,382 222,392 M324,378 Q346,384 362,394 M292,376 Q296,388 290,398" stroke="#3a2410" stroke-width="9" fill="none" stroke-linecap="round"/>
        <g>${[[205, 130, 64], [375, 122, 68], [290, 74, 82], [235, 64, 44], [345, 60, 42], [300, 150, 50]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#hc${i % 3})"/>`).join('')}</g>
        <g filter="url(#hshadow)">
          <rect x="200" y="186" width="180" height="15" fill="url(#hwoodV)" stroke="#3a2410" stroke-width="1.5"/>
          <path d="M232,188 L232,136 L348,136 L348,188Z" fill="url(#hwood)" stroke="#3a2410" stroke-width="2"/>
          <path d="M218,139 L290,96 L362,139Z" fill="url(#hroof)" stroke="#3a1408" stroke-width="2"/>
          <path d="M290,96 L362,139 L320,139Z" fill="#000" opacity=".2"/>
          <rect x="277" y="152" width="26" height="36" fill="#1a1008"/>
          <rect x="246" y="148" width="20" height="15" fill="#ffd27a" opacity=".9"/><rect x="314" y="148" width="20" height="15" fill="#ffd27a" opacity=".9"/>
        </g>
        <path d="M360,201 L364,334 M378,201 L382,334" stroke="#a88552" stroke-width="2.5"/>
        ${Array.from({ length: 9 }, (_, i) => `<line x1="361" y1="${214 + i * 14}" x2="381" y2="${214 + i * 14}" stroke="#a88552" stroke-width="2.5"/>`).join('')}
        <line x1="290" y1="96" x2="290" y2="58" stroke="#2a180a" stroke-width="3"/><path d="M290,58 L322,66 L290,75Z" fill="#3a7bd5" class="flag"/>
        ${label(222, 428, 'Accampamento sull\'Albero')}
      </g>

      <!-- FORTINO -->
      <g class="spot" data-place="fortress">
        <ellipse cx="560" cy="455" rx="195" ry="128" fill="transparent"/>
        <ellipse cx="575" cy="470" rx="182" ry="110" fill="#0b1a08" opacity=".35" filter="url(#hsoft)"/>
        <ellipse cx="560" cy="455" rx="160" ry="96" fill="#a8885a" filter="url(#hrough)"/>
        <ellipse cx="560" cy="455" rx="150" ry="88" fill="#bb9a66" opacity=".7"/>
        ${back}
        ${tower(410, 430)}${tower(710, 430)}
        <g transform="translate(560,445)" filter="url(#hshadow)">
          <path d="M-62,10 L-62,-70 L62,-70 L62,10Z" fill="url(#hwood)" stroke="#3a2410" stroke-width="2"/>
          <path d="M-62,10 L-62,-70 L-40,-70 L-40,10Z" fill="#fff" opacity=".07"/>
          <path d="M-76,-70 L0,-124 L76,-70Z" fill="url(#hroof)" stroke="#3a1408" stroke-width="2"/>
          <path d="M0,-124 L76,-70 L22,-70Z" fill="#000" opacity=".2"/>
          <path d="M-16,10 L-16,-18 Q0,-34 16,-18 L16,10Z" fill="#1a1008"/>
          <rect x="-48" y="-56" width="18" height="18" fill="#ffd27a" opacity=".9"/><rect x="30" y="-56" width="18" height="18" fill="#ffd27a" opacity=".9"/>
          <line x1="0" y1="-124" x2="0" y2="-168" stroke="#2a180a" stroke-width="3.5"/><path d="M0,-168 L40,-156 L0,-144Z" fill="#d9b45f" class="flag"/>
        </g>
        ${front}
        ${tower(470, 556)}${tower(650, 556)}
        <g transform="translate(640,502)"><ellipse cx="0" cy="6" rx="16" ry="5" fill="#3a2a18"/><path d="M-8,6 Q0,-22 8,6Z" fill="#ff9f1c" class="fire"/><path d="M-4,6 Q0,-10 4,6Z" fill="#ffe27a" class="fire"/>
          <circle cx="0" cy="-30" r="10" fill="#cfcfcf" opacity=".25" class="smoke"/></g>
        ${label(560, 615, 'Il Fortino')}
      </g>

      <!-- MERCATO SUL FIUME -->
      <g class="spot" data-place="boat">
        <circle cx="830" cy="630" r="115" fill="transparent"/>
        <g transform="rotate(-30 775 581)" filter="url(#hshadow)"><rect x="725" y="570" width="100" height="22" fill="url(#hwoodV)" stroke="#3a2410" stroke-width="1.5"/>
          ${[0, 1, 2, 3].map(i => `<rect x="${730 + i * 28}" y="590" width="6" height="16" fill="#3a2410"/>`).join('')}</g>
        <g class="boat" transform="translate(850,650)">
          <ellipse cx="6" cy="34" rx="78" ry="10" fill="#0b2a3a" opacity=".45" filter="url(#hsoft)"/>
          <path d="M-72,0 Q-62,32 0,34 Q62,32 72,0Z" fill="url(#hwood)" stroke="#2a180a" stroke-width="2"/>
          <path d="M-66,4 Q0,14 66,4" stroke="#3a2410" stroke-width="2" fill="none" opacity=".6"/>
          <rect x="-64" y="-6" width="128" height="8" fill="#a8783e"/>
          <line x1="0" y1="-2" x2="0" y2="-114" stroke="#3a2410" stroke-width="4.5"/>
          <path d="M4,-108 Q58,-62 4,-14Z" fill="#efe4c8" stroke="#a89a7a" stroke-width="1.5"/><path d="M4,-108 Q30,-62 4,-14Z" fill="#fff" opacity=".35"/>
          <path d="M-4,-92 L-48,-24 L-4,-24Z" fill="#e2d4b4" stroke="#a89a7a" stroke-width="1.5"/>
          <path d="M0,-114 L26,-106 L0,-98Z" fill="#d9b45f" class="flag"/>
          <rect x="-42" y="-26" width="22" height="18" fill="url(#hwoodV)" stroke="#3a2410"/><rect x="18" y="-22" width="18" height="14" fill="url(#hwoodV)" stroke="#3a2410"/>
          <circle cx="-14" cy="-14" r="7" fill="#c0392b" stroke="#5a1a10"/></g>
        ${label(840, 740, 'Mercato sul Fiume')}
      </g>

      <!-- CAMPO D'ALLENAMENTO -->
      <g class="spot" data-place="training">
        <ellipse cx="1210" cy="270" rx="170" ry="110" fill="transparent"/>
        <ellipse cx="1222" cy="285" rx="160" ry="96" fill="#0b1a08" opacity=".3" filter="url(#hsoft)"/>
        <ellipse cx="1210" cy="275" rx="150" ry="88" fill="#b89a66" filter="url(#hrough)"/>
        <ellipse cx="1210" cy="275" rx="135" ry="78" fill="#c9ab74" opacity=".6"/>
        ${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, x = 1210 + Math.cos(a) * 156, y = 275 + Math.sin(a) * 94; return `<rect x="${x - 3}" y="${y - 24}" width="6" height="26" fill="url(#hwood)"/>`; }).join('')}
        <ellipse cx="1210" cy="261" rx="156" ry="94" fill="none" stroke="#6b4626" stroke-width="4"/>
        ${[[1130, 262], [1210, 302], [1290, 257]].map(([x, y]) => `<g transform="translate(${x},${y})" filter="url(#hshadow)"><line x1="0" y1="10" x2="0" y2="-50" stroke="#4e3218" stroke-width="6"/><line x1="-24" y1="-30" x2="24" y2="-30" stroke="#4e3218" stroke-width="5"/>
          <ellipse cx="0" cy="-26" rx="15" ry="22" fill="#d8bb82"/><ellipse cx="-4" cy="-30" rx="7" ry="12" fill="#fff" opacity=".2"/><circle cx="0" cy="-57" r="11" fill="#d8bb82"/></g>`).join('')}
        ${[[1150, 214], [1275, 204]].map(([x, y]) => `<g transform="translate(${x},${y})" filter="url(#hshadow)"><line x1="-11" y1="22" x2="0" y2="-4" stroke="#4e3218" stroke-width="4"/><line x1="11" y1="22" x2="0" y2="-4" stroke="#4e3218" stroke-width="4"/>
          <circle r="22" fill="#f0e6d0"/><circle r="16" fill="#b8302a"/><circle r="10" fill="#f0e6d0"/><circle r="5" fill="#b8302a"/></g>`).join('')}
        ${label(1210, 405, 'Campo d\'Allenamento')}
      </g>

      <!-- VERSO LA CAMPAGNA -->
      <g class="spot" data-place="campaign">
        <circle cx="1470" cy="700" r="135" fill="transparent"/>
        <g transform="translate(1470,700)" filter="url(#hshadow)">
          <path d="M-72,12 L-72,-92 L-36,-92 L-36,12Z M36,12 L36,-92 L72,-92 L72,12Z" fill="url(#hstone)" stroke="#3e3a34" stroke-width="2"/>
          ${[-80, -60, -40, -20, 0].map(y => `<line x1="-72" y1="${y}" x2="-36" y2="${y}" stroke="#5a554e" opacity=".5"/><line x1="36" y1="${y}" x2="72" y2="${y}" stroke="#5a554e" opacity=".5"/>`).join('')}
          <path d="M-78,-92 L78,-92 L78,-120 Q0,-154 -78,-120Z" fill="url(#hstone)" stroke="#3e3a34" stroke-width="2"/>
          <path d="M-36,12 L-36,-60 Q0,-92 36,-60 L36,12" fill="#0e1a10" opacity=".55"/>
          <path d="M-20,-118 L20,-118 L20,-58 L0,-70 L-20,-58Z" fill="#9a2a1e" stroke="#4a1008" stroke-width="1.5" class="flag"/>
          <g transform="translate(112,-8)"><rect x="-4" y="-42" width="8" height="62" fill="url(#htrunk)"/><path d="M-6,-42 L58,-42 L72,-29 L58,-16 L-6,-16Z" fill="url(#hwoodV)" stroke="#3a2410" stroke-width="1.5"/>
            <text x="30" y="-24" text-anchor="middle" font-size="11" font-weight="800" fill="#2a180a" font-family="Inter, sans-serif">BATTAGLIA</text></g>
        </g>
        ${label(1460, 818, 'Verso la Campagna')}
      </g>
      <rect x="-1400" y="-800" width="4400" height="2600" fill="url(#hlight)" pointer-events="none"/>
      <rect x="-1400" y="-800" width="4400" height="2600" filter="url(#hgrain)" pointer-events="none" style="mix-blend-mode:multiply"/>
      <rect x="-1400" y="-800" width="4400" height="2600" fill="url(#hvig)" pointer-events="none"/>
    </svg>`;
  }

  /* ================= MAPPA DELLA CAMPAGNA ================= */
  const BLOBS = [[500, 330, 390, 225], [170, 465, 140, 120], [850, 165, 120, 100], [300, 195, 190, 110], [700, 465, 200, 115], [560, 535, 170, 70], [880, 320, 70, 110]];
  function campaignArt(map) {
    const P = 'c', R = rng(11);
    const st = map.stages;
    const land = BLOBS.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('');
    const pathPts = st.map(s => [s.x, s.y]);
    const nearPath = (x, y, d) => distToPoly(x, y, pathPts) < d;
    const inLand = (x, y) => BLOBS.some(([bx, by, rx, ry]) => ((x - bx) / (rx - 25)) ** 2 + ((y - by) / (ry - 25)) ** 2 < 1);
    const okTree = (x, y) => inLand(x, y) && !nearPath(x, y, 30) && !st.some(s => Math.hypot(x - s.x, y - s.y) < 50) && !(x > 600 && y < 270) && !(x > 610 && y > 440) && Math.hypot(x - 420, y - 420) > 75;
    const trees = forest(P, R, 230, okTree, [40, 40, 960, 620]).replace(/scale\((\d\.\d+)\)/g, (m, v) => `scale(${(v * 0.55).toFixed(2)})`);
    const mtn = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" filter="url(#cshadow)">
      <path d="M-46,0 L-10,-66 L4,-48 L22,-76 L54,0Z" fill="url(#cstone)"/>
      <path d="M22,-76 L54,0 L26,0 L14,-40Z M-10,-66 L4,-48 L-4,0 L-46,0Z" fill="#000" opacity=".22"/>
      <path d="M-10,-66 L-20,-46 L-8,-50 L0,-40 L4,-48Z M22,-76 L12,-54 L22,-58 L32,-50Z" fill="#f4f7fa"/></g>`;
    const R2 = rng(42);
    let mountains = '';
    [[600, 200], [640, 230], [690, 205], [740, 240], [790, 210], [830, 260], [660, 270], [760, 290], [560, 150], [620, 140], [700, 120], [480, 140], [870, 230],
     [640, 520], [700, 560], [760, 540], [820, 500], [600, 560], [860, 430], [780, 470]].sort((a, b) => a[1] - b[1]).forEach(([x, y]) => {
      if (!nearPath(x, y, 28) && !st.some(s => Math.hypot(x - s.x, y - s.y) < 48)) mountains += mtn(x + R2() * 10, y, 0.6 + R2() * 0.45);
    });
    const graves = [[150, 282], [170, 302], [215, 306], [232, 282], [160, 322], [200, 330]].map(([x, y]) => `<g transform="translate(${x},${y})"><path d="M-4,0 L-4,-12 Q0,-17 4,-12 L4,0Z" fill="#9a958c" stroke="#4a4640" stroke-width=".8"/></g>`).join('');
    return `
      <g filter="url(#crough)">
        <g fill="#d9c48a">${BLOBS.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx + 16}" ry="${ry + 16}"/>`).join('')}</g>
        <g fill="#6f9a3e">${land}</g>
      </g>
      <g fill="#4f7a2c" opacity=".55" filter="url(#csoft)">${BLOBS.map(([x, y, rx, ry]) => `<ellipse cx="${x + 25}" cy="${y + 20}" rx="${rx * 0.65}" ry="${ry * 0.55}"/>`).join('')}</g>
      <g fill="#a6c868" opacity=".35" filter="url(#csoft)">${BLOBS.map(([x, y, rx, ry]) => `<ellipse cx="${x - 30}" cy="${y - 25}" rx="${rx * 0.45}" ry="${ry * 0.4}"/>`).join('')}</g>
      <ellipse cx="560" cy="410" rx="72" ry="38" fill="#4a5f30" filter="url(#crough)"/><ellipse cx="540" cy="405" rx="20" ry="8" fill="#4f7389"/><ellipse cx="586" cy="420" rx="15" ry="6" fill="#4f7389"/>
      <ellipse cx="420" cy="420" rx="72" ry="42" fill="#2f6f8f" stroke="#c9b27a" stroke-width="5" filter="url(#crough)"/><ellipse cx="410" cy="410" rx="40" ry="18" fill="#5aa0c0" opacity=".6"/>
      <path d="${smooth([[420, 420], [380, 470], [340, 540], [320, 585]])}" fill="none" stroke="#2f6f8f" stroke-width="12" filter="url(#crough)"/>
      ${graves}${mountains}
      <circle cx="700" cy="185" r="16" fill="#ff5a2a" filter="url(#csoft)"/><circle cx="700" cy="185" r="7" fill="#ffd27a"/>
      ${trees}
      <path d="${smooth(pathPts)}" fill="none" stroke="#5a4426" stroke-width="15" stroke-linecap="round" opacity=".55" filter="url(#crough)"/>
      <path d="${smooth(pathPts)}" fill="none" stroke="#e6d3a0" stroke-width="9" stroke-linecap="round" filter="url(#crough)"/>
      <path d="${smooth(pathPts)}" fill="none" stroke="#8a6a3a" stroke-width="2.5" stroke-dasharray="3 11" stroke-linecap="round"/>
      <rect x="0" y="0" width="1000" height="640" fill="url(#clight)" pointer-events="none"/>`;
  }

  function campaign(mapIdx, progress) {
    const map = MAPS[mapIdx], R = rng(3);
    const art = campaignArt(map);
    const reveal = map.stages.map((s, i) => i <= progress ? `<circle cx="${s.x}" cy="${s.y}" r="${i === progress ? 95 : 85}"/>` : '').join('');
    return `<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" class="campaign-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>${defs('c')}
        <filter id="grayf" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="saturate" values="0.08"/><feComponentTransfer><feFuncR type="linear" slope=".72"/><feFuncG type="linear" slope=".72"/><feFuncB type="linear" slope=".78"/></feComponentTransfer></filter>
        <clipPath id="reveal">${reveal}</clipPath>
        <linearGradient id="csea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f78a0"/><stop offset="1" stop-color="#1d4f72"/></linearGradient>
      </defs>
      <rect x="-1200" y="-800" width="3400" height="2240" fill="url(#csea)"/>
      <rect x="-1200" y="-800" width="3400" height="2240" filter="url(#cmottleL)" opacity=".25"/>
      ${Array.from({ length: 70 }, () => `<path d="M${R() * 2200 - 600},${R() * 1400 - 380} q9,-5 18,0 q9,5 18,0" stroke="#bfe0f5" stroke-width="1.6" fill="none" opacity=".45"/>`).join('')}
      <g filter="url(#grayf)">${art}</g>
      <g clip-path="url(#reveal)">${art}</g>
      ${nodesSvg(map, progress)}
      <rect x="-1200" y="-800" width="3400" height="2240" filter="url(#cgrain)" pointer-events="none" style="mix-blend-mode:multiply" opacity=".7"/>
    </svg>`;
  }

  function nodesSvg(map, progress) {
    return map.stages.map((s, i) => {
      const state = i < progress ? 'done' : (i === progress ? 'current' : 'locked');
      const w = s.name.length * 7.4 + 26;
      return `<g class="node ${state} ${s.boss ? 'boss' : ''}" data-stage="${i}" transform="translate(${s.x},${s.y})">
        ${state === 'current' ? '<circle r="40" class="node-pulse"/>' : ''}
        <ellipse cx="0" cy="18" rx="30" ry="9" fill="rgba(0,0,0,.35)"/>
        <circle r="${s.boss ? 34 : 27}" class="node-base"/>
        <text y="${s.boss ? 12 : 10}" text-anchor="middle" font-size="${s.boss ? 34 : 28}">${s.icon}</text>
        ${state === 'done' ? '<g transform="translate(20,-26)"><line x1="0" y1="0" x2="0" y2="22" stroke="#4a2e14" stroke-width="3"/><path d="M0,0 L18,5 L0,11Z" fill="#4fc46a"/></g>' : ''}
        <g transform="translate(0,${s.boss ? 56 : 48})"><rect x="${-w / 2}" y="-13" width="${w}" height="24" rx="5" class="node-label"/>
          <text y="4" text-anchor="middle" font-size="13" font-weight="800" font-family="Cinzel, Georgia, serif" class="node-text">${i + 1}. ${s.name}</text></g>
      </g>`;
    }).join('');
  }

  /* versione con immagine di sfondo (assets/maps/m0.*): solo le tappe in SVG */
  function campaignNodesOnly(mapIdx, progress) {
    const map = MAPS[mapIdx];
    /* il luogo dipinto resta visibile: area cliccabile trasparente, medaglia col numero ed etichetta sotto */
    const nodes = map.stages.map((s, i) => {
      const state = i < progress ? 'done' : (i === progress ? 'current' : 'locked');
      const w = s.name.length * 7.2 + 44, r = s.boss ? 62 : 46, ly = s.boss ? 62 : 50;
      return `<g class="node pnode ${state} ${s.boss ? 'boss' : ''}" data-stage="${i}" transform="translate(${s.x},${s.y})">
        <ellipse rx="${r}" ry="${r * .8}" class="pn-hit"/>
        ${state === 'current' ? `<ellipse rx="${r}" ry="${r * .8}" class="pn-pulse"/>` : ''}
        <g transform="translate(0,${ly})"><rect x="${-w / 2}" y="-13" width="${w}" height="24" rx="12" class="node-label"/>
          <circle cx="${-w / 2 + 12}" cy="-1" r="11" class="pn-medal"/>
          <text x="${-w / 2 + 12}" y="3.5" text-anchor="middle" font-size="12" font-weight="900" class="pn-num">${state === 'done' ? '✓' : i + 1}</text>
          <text x="11" y="4" text-anchor="middle" font-size="13" font-weight="800" font-family="Cinzel, Georgia, serif" class="node-text">${s.name}</text></g>
      </g>`;
    }).join('');
    return `<svg viewBox="0 0 1000 640" preserveAspectRatio="none" class="campaign-svg nodes-only" xmlns="http://www.w3.org/2000/svg">${nodes}</svg>`;
  }

  /* luoghi della foresta sull'immagine di sfondo (percentuali): area cliccabile e posizione dell'etichetta */
  const HUB_SPOTS = {
    camp:     { area: [5, 4, 27, 40],   label: [18, 44], name: 'Accampamento sull\'Albero', hint: 'Libro delle creature e mazzo' },
    fortress: { area: [24, 33, 26, 31], label: [37, 64], name: 'Il Fortino', hint: 'Il tuo eroe e le sue abilità' },
    arena:    { area: [48, 11, 24, 29], label: [60, 41], name: 'Arena dei Campioni', hint: '5 sfide al giorno, Gloria e gradi' },
    tower:    { area: [77, 3, 17, 41],  label: [85, 45], name: 'La Torre Infinita', hint: 'Sali di piano in piano' },
    training: { area: [61, 46, 24, 22], label: [73, 69], name: 'Campo d\'Allenamento', hint: 'Duelli per esperienza' },
    boat:     { area: [44, 63, 26, 27], label: [57, 91], name: 'Mercato sul Fiume', hint: 'Combina, compra e vendi carte' },
    exped:    { area: [4, 72, 36, 25],  label: [21, 92], name: 'Il Porto delle Spedizioni', hint: 'Avventure tra le isole' },
    campaign: { area: [77, 65, 19, 27], label: [87, 91], name: 'Verso la Campagna', hint: 'Mappa delle sfide' },
  };

  return { hub, campaign, campaignNodesOnly, HUB_SPOTS };
})();
