(() => {
  const NAME_COLORS = ['#fbbf24','#38bdf8','#f87171','#34d399','#a78bfa','#f472b6','#fb923c','#e2e8f0'];
  // v2.4: 1000 → 1k, 100000 → 100k, 1000000 → 1m
  const kfmt = v => { const n = Math.round(Number(v) || 0); const a = Math.abs(n), s = n < 0 ? '-' : ''; if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'm'; if (a >= 1e3) return s + (a / 1e3).toFixed(a >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'k'; return s + a; };
  const defaultAvatar = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1e293b"/><circle cx="32" cy="24" r="12" fill="#94a3b8"/><path d="M12 56c0-11 9-18 20-18s20 7 20 18" fill="#94a3b8"/></svg>`);

  // F5'te aynı kimlik kalsın (sekme başına sessionStorage + tarayıcıya localStorage); aynı anda ikinci sekme yeni kimlik alır
  function initProfileId() {
    const rnd = () => 'p_' + Math.random().toString(36).slice(2, 9), ok = v => typeof v === 'string' && /^p_[a-z0-9]{4,12}$/.test(v);
    try {
      let id = sessionStorage.getItem('msz_pid_tab');
      if (!ok(id)) {
        const stored = localStorage.getItem('msz_profile_id');
        let lock = null; try { lock = JSON.parse(localStorage.getItem('msz_pid_lock') || 'null'); } catch (_) {}
        const busy = lock && lock.id === stored && Date.now() - lock.t < 6000;
        id = (ok(stored) && !busy) ? stored : rnd();
        if (!ok(stored)) localStorage.setItem('msz_profile_id', id);
        sessionStorage.setItem('msz_pid_tab', id);
      }
      return id;
    } catch (_) { return rnd(); }
  }
  const profile = {
    id: initProfileId(),
    name: 'Komutan',
    color: '#fbbf24',
    avatar: defaultAvatar,
    nationId: null,
    ready: false,
    joinedAt: Date.now(),
    isHost: false
  };

  const _pidBeat = () => { try { localStorage.setItem('msz_pid_lock', JSON.stringify({ id: profile.id, t: Date.now() })); } catch (_) {} };
  _pidBeat(); setInterval(_pidBeat, 2000);

  const NATIONS_1939 = {
    GER: { name: 'Nazi Almanyası', flag: '🇩🇪', flagSvg:'', color: '#4b5563', isos: ['276','040','203'] },
    SOV: { name: 'Sovyetler Birliği', flag: '🚩', flagSvg:'https://upload.wikimedia.org/wikipedia/commons/8/86/Flag_of_the_Soviet_Union_%281936_%E2%80%93_1955%29.svg', color: '#991b1b', isos: ['643','804','112','398','860','795','762','417','268','051','031'] },
    ITA: { name: 'İtalya Krallığı', flag: '🇮🇹', color: '#15803d', isos: ['380','008','434','232','706'] },
    ENG: { name: 'Britanya İmparatorluğu', flag: '🇬🇧', color: '#b91c1c', isos: ['826','356','586','050','036','554','124','710','818','729','566','288','404','834','800','894','716','072','516','368','400','458','104','144'] },
    FRA: { name: 'Fransa', flag: '🇫🇷', color: '#1d4ed8', isos: ['250','012','504','788','466','562','148','478','686','384','854','204','768','120','266','178','140','450','760','422','704','418','116','254'] },
    TUR: { name: 'Türkiye', flag: '🇹🇷', color: '#dc2626', isos: ['792'] },
    USA: { name: 'ABD', flag: '🇺🇸', color: '#2563eb', isos: ['840','608'] },
    JAP: { name: 'Japon İmparatorluğu', flag: '🇯🇵', color: '#e11d48', isos: ['392','410','408','158'] },
    CHI: { name: 'Çin Cumhuriyeti', flag: '🇹🇼', color: '#ca8a04', isos: ['156','496'] },
    POL: { name: 'Polonya', flag: '🇵🇱', color: '#db2777', isos: ['616'] },
    ROM: { name: 'Romanya', flag: '🇷🇴', color: '#d97706', isos: ['642'] },
    YUG: { name: 'Yugoslavya', flag: '🇷🇸', color: '#4f46e5', isos: ['688','191','070','705','807','499'] },
    GRE: { name: 'Yunanistan', flag: '🇬🇷', color: '#0284c7', isos: ['300'] },
    BUL: { name: 'Bulgaristan', flag: '🇧🇬', color: '#059669', isos: ['100'] },
    HUN: { name: 'Macaristan', flag: '🇭🇺', color: '#65a30d', isos: ['348'] },
    SPA: { name: 'İspanya', flag: '🇪🇸', color: '#eab308', isos: ['724','732'] },
    POR: { name: 'Portekiz', flag: '🇵🇹', color: '#16a34a', isos: ['620','024','508'] },
    SWE: { name: 'İsveç', flag: '🇸🇪', color: '#0ea5e9', isos: ['752'] },
    NOR: { name: 'Norveç', flag: '🇳🇴', color: '#ef4444', isos: ['578','304','352'] },
    FIN: { name: 'Finlandiya', flag: '🇫🇮', color: '#38bdf8', isos: ['246'] },
    BEL: { name: 'Belçika', flag: '🇧🇪', color: '#f59e0b', isos: ['056','180'] },
    HOL: { name: 'Hollanda', flag: '🇳🇱', color: '#ea580c', isos: ['528','360','740'] },
    SWI: { name: 'İsviçre', flag: '🇨🇭', color: '#f43f5e', isos: ['756'] },
    DEN: { name: 'Danimarka', flag: '🇩🇰', color: '#be123c', isos: ['208'] },
    BAL: { name: 'Baltık Devletleri', flag: '🇱🇹', color: '#7c3aed', isos: ['440','428','233'] },
    IRN: { name: 'İran', flag: '🇮🇷', color: '#10b981', isos: ['364'] },
    AFG: { name: 'Afganistan', flag: '🇦🇫', color: '#475569', isos: ['004'] },
    SAU: { name: 'Suudi Arabistan', flag: '🇸🇦', color: '#047857', isos: ['682','887','512','784'] },
    THA: { name: 'Siyam (Tayland)', flag: '🇹🇭', color: '#6366f1', isos: ['764'] },
    BRA: { name: 'Brezilya', flag: '🇧🇷', color: '#22c55e', isos: ['076'] },
    ARG: { name: 'Arjantin', flag: '🇦🇷', color: '#60a5fa', isos: ['032'] },
    MEX: { name: 'Meksika', flag: '🇲🇽', color: '#15803d', isos: ['484'] },
    COL: { name: 'Kolombiya', flag: '🇨🇴', color: '#facc15', isos: ['170','862','218','604','068','152','600','858','328'] },
    CEN: { name: 'Orta Amerika', flag: '🇨🇷', color: '#14b8a6', isos: ['320','340','222','558','188','591','192','332','214'] },
    ETH: { name: 'Habeşistan', flag: '🇪🇹', color: '#84cc16', isos: ['231'] },
    LIB: { name: 'Liberya', flag: '🇱🇷', color: '#64748b', isos: ['430'] },
    IRL: { name: 'İrlanda', flag: '🇮🇪', color: '#22c55e', isos: ['372'] },
    NEP: { name: 'Nepal & Butan', flag: '🇳🇵', color: '#e11d48', isos: ['524','064'] },
    MOL: { name: 'Moldova', flag: '🇲🇩', color: '#2563eb', isos: ['498'] },
    KOS: { name: 'Kosova', flag: '🇽🇰', color: '#0ea5e9', isos: ['383'] },
    PAL: { name: 'Filistin', flag: '🇵🇸', color: '#16a34a', isos: ['275'] }
  };

  const NATION_FLAG_ISO2 = {
    ITA:'it', ENG:'gb', FRA:'fr', TUR:'tr', USA:'us', JAP:'jp', CHI:'tw', POL:'pl', ROM:'ro', YUG:'rs', GRE:'gr', BUL:'bg', HUN:'hu', SPA:'es', POR:'pt', SWE:'se', NOR:'no', FIN:'fi', BEL:'be', HOL:'nl', SWI:'ch', DEN:'dk', BAL:'lt', IRN:'ir', AFG:'af', SAU:'sa', THA:'th', BRA:'br', ARG:'ar', MEX:'mx', COL:'co', CEN:'cr', ETH:'et', LIB:'lr', IRL:'ie', NEP:'np', MOL:'md', KOS:'xk', PAL:'ps'
  };
  // Başkent koordinatları [boylam, enlem] — bayrak bu noktaya konur
  const CAPITALS = {
    GER:[13.40,52.52], SOV:[37.62,55.75], ITA:[12.50,41.90], ENG:[-0.13,51.51], FRA:[2.35,48.86], TUR:[32.86,39.93],
    USA:[-77.04,38.91], JAP:[139.69,35.69], CHI:[118.80,32.06], POL:[21.01,52.23], ROM:[26.10,44.43], YUG:[20.46,44.79],
    GRE:[23.73,37.98], BUL:[23.32,42.70], HUN:[19.04,47.50], SPA:[-3.70,40.42], POR:[-9.14,38.72], SWE:[18.07,59.33],
    NOR:[10.75,59.91], FIN:[24.94,60.17], BEL:[4.35,50.85], HOL:[4.90,52.37], SWI:[7.45,46.95], DEN:[12.57,55.68],
    BAL:[24.11,56.95], IRN:[51.39,35.69], AFG:[69.18,34.53], SAU:[46.68,24.71], THA:[100.50,13.75], BRA:[-43.17,-22.91],
    ARG:[-58.38,-34.60], MEX:[-99.13,19.43], COL:[-74.07,4.71], CEN:[-90.51,14.63], ETH:[38.74,9.03], LIB:[-10.80,6.30],
    IRL:[-6.26,53.35], NEP:[85.32,27.72], MOL:[28.86,47.01], KOS:[21.17,42.66], PAL:[35.22,31.77]
  };
  const NATION_POPULATION_M = { GER:79, SOV:170, ITA:44, ENG:47, FRA:42, TUR:17, USA:131, JAP:71, CHI:500, POL:35, ROM:20, YUG:15, GRE:7, BUL:6, HUN:9, SPA:25, POR:7, SWE:6, NOR:3, FIN:4, BEL:8, HOL:8, SWI:4, DEN:4, BAL:5, IRN:15, AFG:10, SAU:3, THA:15, BRA:41, ARG:14, MEX:19, COL:9, CEN:12, ETH:17, LIB:1, IRL:3, NEP:6, MOL:2, KOS:1, PAL:1 };

  const game = {
    roomCode: '',
    isHost: false,
    started: false,
    speed: 0,
    date: new Date(1939, 8, 1),
    mapMode: 'political',
    nations: {},
    regions: [],
    armies: [],
    wars: [],
    relations: {},
    allies: {},
    access: {},
    vassals: {},
    players: {},
    selectedRegionId: null,
    selectedArmyIds: [],
    armyMoveMode: false,
    armyMoveDays: 3,
    peaceModalTarget: null,
    peaceSelectedRegions: new Set(),
    snapshotTimer: null,
    presenceTimer: null,
    bank: {}, factories: {}, truce: {}, pacts: {}, guarantees: {}, hostSeen: 0, aggr: 50, moon: { owner: null, garrison: 0 },
    peaceOffers: {}, // key: 'A_B', value: { offered: true, accepted: false, forceAt70: false }
  };

  let mqttClient = null;
  let tickTimer = null;

  const relKey = (a, b) => [a, b].sort().join('_');
  const getRelation = (a, b) => game.relations[relKey(a, b)] || 0;
  const setRelation = (a, b, val) => { game.relations[relKey(a, b)] = Math.max(-100, Math.min(100, val)); };
  const areAllies = (a, b) => !!game.allies[relKey(a, b)];
  const hasAccess = (a, b) => !!game.access[`${a}->${b}`];
  const isLocked = a => game.armies.some(b => b.id !== a.id && b.regionId === a.regionId && areAtWar(a.nationId, b.nationId));
  const areAtWar = (a, b) => game.wars.some(w => (w.attacker === a && w.defender === b) || (w.attacker === b && w.defender === a));
  const isVassalOf = (vassalId, overlordId) => {
    const set = game.vassals[overlordId];
    return set && set.has(vassalId);
  };
  const getOverlord = (nationId) => {
    for (const [over, set] of Object.entries(game.vassals)) {
      if (set && set.has(nationId)) return over;
    }
    return null;
  };
  function lightenHex(hex, amount = 0.42) {
    if (!hex || typeof hex !== 'string') return '#94a3b8';
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (h.length !== 6) return hex;
    const num = parseInt(h, 16);
    let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
    r = Math.min(255, Math.round(r + (255 - r) * amount));
    g = Math.min(255, Math.round(g + (255 - g) * amount));
    b = Math.min(255, Math.round(b + (255 - b) * amount));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  const paletteEl = document.getElementById('color-palette');
  NAME_COLORS.forEach(c => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-6 h-6 rounded-full border-2 border-slate-700 transition transform hover:scale-110';
    btn.style.backgroundColor = c;
    btn.onclick = () => {
      profile.color = c;
      document.querySelectorAll('#color-palette button').forEach(b => b.style.borderColor = '#334155');
      btn.style.borderColor = '#ffffff';
    };
    paletteEl.appendChild(btn);
  });
  document.getElementById('lobby-avatar-preview').src = profile.avatar;
  const PKEY = 'msz_profile';
  function saveProfile() {
    try { localStorage.setItem(PKEY, JSON.stringify({ name: document.getElementById('player-name-input').value.trim().slice(0, 18) || profile.name, color: profile.color, avatar: profile.avatar })); } catch (_) {}
  }
  try {
    const sv = JSON.parse(localStorage.getItem(PKEY) || 'null');
    if (sv) {
      if (sv.name) { profile.name = String(sv.name).slice(0, 18); document.getElementById('player-name-input').value = profile.name; }
      if (/^#[0-9a-f]{6}$/i.test(sv.color || '')) profile.color = sv.color;
      if (typeof sv.avatar === 'string' && sv.avatar.startsWith('data:image/')) profile.avatar = sv.avatar;
      document.getElementById('lobby-avatar-preview').src = profile.avatar;
      document.getElementById('hud-avatar').src = profile.avatar;
      [...paletteEl.children].forEach((b, i) => { if (NAME_COLORS[i] === profile.color) b.style.borderColor = '#ffffff'; });
    }
  } catch (_) {}
  document.getElementById('player-name-input').addEventListener('input', saveProfile);
  paletteEl.addEventListener('click', () => setTimeout(saveProfile, 0));

  document.getElementById('avatar-upload-input').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 64; canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 64, 64);
        profile.avatar = canvas.toDataURL('image/jpeg', 0.72);
        document.getElementById('lobby-avatar-preview').src = profile.avatar;
        document.getElementById('hud-avatar').src = profile.avatar;
        saveProfile();
        broadcastPresence();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  // ===== v3.0: yükleme ekranı + Worker ile arka plan eyalet bölme =====
  function showLoader(title) {
    const el = document.getElementById('scn-loader'); if (!el) return;
    document.getElementById('scn-loader-title').textContent = (title || 'Senaryo') + ' yükleniyor…';
    document.getElementById('scn-loader-sub').textContent = 'Eyaletler hesaplanıyor ';
    setLoaderPct(0);
    el.classList.remove('hidden');
  }
  function setLoaderPct(p, sub) {
    const pct = Math.round(Math.max(0, Math.min(1, Number(p) || 0)) * 100);
    const bar = document.getElementById('scn-loader-bar'); if (bar) bar.style.width = pct + '%';
    const t = document.getElementById('scn-loader-pct'); if (t) t.textContent = pct + '%';
    if (sub) { const s = document.getElementById('scn-loader-sub'); if (s) s.textContent = sub; }
  }
  function hideLoader() { const el = document.getElementById('scn-loader'); if (el) el.classList.add('hidden'); }

  // Saf fonksiyon: Worker içinde de çalışır. Dışarıdan sadece d3 ve topojson kullanır.
  function runSplit(topo, jobs, report) {
    const countries = topojson.feature(topo, topo.objects.countries).features;
    const seeded = (seed) => { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
    const DIRS = ['Doğu','Kuzeydoğu','Kuzey','Kuzeybatı','Batı','Güneybatı','Güney','Güneydoğu'];
    const calcStars = feature => {
      try { const area = Math.abs(d3.geoArea(feature) || 0); if (area > 0.04) return 3; if (area > 0.008) return 2; return 1; }
      catch (_) { return 2; }
    };
    function clipRing(ring, a, b, c) {
      const out = [];
      for (let i = 0; i < ring.length; i++) {
        const p = ring[i], q = ring[(i + 1) % ring.length];
        const fp = a * p[0] + b * p[1] + c, fq = a * q[0] + b * q[1] + c;
        if (fp <= 0) out.push(p);
        if ((fp <= 0) !== (fq <= 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      }
      return out;
    }
    function splitCountry(f, cname, ci) {
      let area = 0, cen = [0, 0];
      try { area = d3.geoArea(f); cen = d3.geoCentroid(f); } catch (_) {}
      const n = area > 0.00025 ? Math.max(2, Math.min(56, Math.round(Math.sqrt(area / 0.00045) * 2))) : 1;
      const whole = [{ name: cname, feature: f, centroid: cen }];
      if (n === 1 || !f.geometry) return whole;
      let bb; try { bb = d3.geoBounds(f); } catch (_) { return whole; }
      const wrap = bb[1][0] < bb[0][0];
      const x0 = bb[0][0], x1 = wrap ? bb[1][0] + 360 : bb[1][0], y0 = bb[0][1], y1 = bb[1][1];
      const U = lon => (wrap && lon < 0) ? lon + 360 : lon;
      const W = u => u > 180 ? u - 360 : u;
      const kx = Math.max(0.3, Math.cos(cen[1] * Math.PI / 180));
      const rnd = seeded(ci * 7919 + 13);
      const pts = [];
      for (let t = 0; t < 12000 && pts.length < 1200; t++) {
        const u = x0 + rnd() * (x1 - x0), la = y0 + rnd() * (y1 - y0);
        let ok = false; try { ok = d3.geoContains(f, [W(u), la]); } catch (_) {}
        if (ok) pts.push([u, la]);
      }
      if (pts.length < n * 3) return whole;
      const dist = (p, q) => { const dx = (p[0] - q[0]) * kx, dy = p[1] - q[1]; return dx * dx + dy * dy; };
      const cu = U(cen[0]), cc = [cu, cen[1]];
      let seeds = [pts.reduce((best, p) => dist(p, cc) < dist(best, cc) ? p : best, pts[0])];
      while (seeds.length < n) {
        let far = null, fd = -1;
        pts.forEach(p => { const d = Math.min(...seeds.map(s => dist(p, s))); if (d > fd) { fd = d; far = p; } });
        seeds.push(far);
      }
      for (let it = 0; it < 6; it++) {
        const sum = seeds.map(() => [0, 0, 0]);
        pts.forEach(p => { let bi = 0, bd = Infinity; seeds.forEach((s, i) => { const d = dist(p, s); if (d < bd) { bd = d; bi = i; } }); sum[bi][0] += p[0]; sum[bi][1] += p[1]; sum[bi][2]++; });
        seeds = seeds.map((s, i) => sum[i][2] ? [sum[i][0] / sum[i][2], sum[i][1] / sum[i][2]] : s);
      }
      seeds.sort((p, q) => dist(p, cc) - dist(q, cc));
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      const out = [], used = {};
      seeds.forEach((s, i) => {
        const cellPolys = [];
        polys.forEach(poly => {
          const rings = [];
          poly.forEach((ring, ri) => {
            if (ri > 0 && !rings.length) return;
            let r = ring.slice(0, -1).map(p => [U(p[0]), p[1]]);
            seeds.forEach((o, j) => {
              if (j === i || r.length < 3) return;
              const oX = o[0] * kx, sX = s[0] * kx;
              r = clipRing(r, kx * (oX - sX), o[1] - s[1], -((oX * oX + o[1] * o[1]) - (sX * sX + s[1] * s[1])) / 2);
            });
            if (r.length >= 3) { const cl = r.map(p => [W(p[0]), p[1]]); cl.push(cl[0].slice()); rings.push(cl); }
          });
          if (rings.length) cellPolys.push(rings);
        });
        if (!cellPolys.length) return;
        const feature = { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: cellPolys } };
        let c; try { c = d3.geoCentroid(feature); } catch (_) {}
        if (!c || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) c = [W(s[0]), s[1]];
        let dir = 'Merkez';
        if (i > 0) dir = DIRS[(Math.round(Math.atan2(s[1] - cen[1], (s[0] - cu) * kx) / (Math.PI / 4)) + 8) % 8];
        used[dir] = (used[dir] || 0) + 1;
        out.push({ name: `${cname} (${dir}${used[dir] > 1 ? ' ' + used[dir] : ''})`, feature, centroid: c });
      });
      return out.length ? out : whole;
    }

    const res = new Array(jobs.length);
    jobs.forEach((job, idx) => {
      if (job.skip) res[idx] = [];
      else {
        const parts = splitCountry(countries[job.ci], job.cname, job.ci);
        res[idx] = parts.map(p => ({ name: p.name, feature: p.feature, centroid: p.centroid, stars: calcStars(p.feature) }));
      }
      if (report && idx % 4 === 0) report((idx + 1) / jobs.length);
    });
    return res;
  }

  // Worker'ı Blob URL ile kur (file:// ve CDN'de çalışır)
  function runSplitInWorker(topo, jobs, onProgress) {
    return new Promise((resolve, reject) => {
      const src = 'importScripts("https://d3js.org/d3.v7.min.js","https://unpkg.com/topojson-client@3");' +
        'self.onmessage=function(e){var r=(' + runSplit.toString() + ')(e.data.topo,e.data.jobs,function(p){self.postMessage({progress:p});});self.postMessage({result:r});};';
      let w;
      try { w = new Worker(URL.createObjectURL(new Blob([src], { type: 'application/javascript' }))); }
      catch (err) { reject(err); return; }
      w.onmessage = e => {
        if (e.data.progress !== undefined) onProgress(e.data.progress);
        else { w.terminate(); resolve(e.data.result); }
      };
      w.onerror = err => { w.terminate(); reject(err); };
      w.postMessage({ topo, jobs });
    });
  }

  async function initGameData(worldTopo) {
    const isoToNation = {};
    Object.entries(game.natDef).forEach(([nid, data]) => {
      game.nations[nid] = {
        id: nid, name: data.name, flag: data.flag, flagSvg: data.flagSvg || (NATION_FLAG_ISO2[nid] ? `https://flagcdn.com/${NATION_FLAG_ISO2[nid]}.svg` : ''), color: data.color,
        population: data.pop || NATION_POPULATION_M[nid] || 1, tech: 20, gold: 250, sci: 0, dp: 50, mp: 100,
        tax: 'med', wage: 'med', happiness: 55, taxLocked: false
      };
      data.isos.forEach(iso => isoToNation[iso] = nid);
      { const st = (game.stats || {})[nid] || {}; game.nations[nid].tech = Number(st.tech) || 20; game.nations[nid].extraIncome = Number(st.income) || 0; game.nations[nid].extraResearch = Number(st.research) || 0; }
    });

    // Deniz eyaletleri (hafif; ana thread)
    let si = 0;
    for (let la = -60; la < 80; la += 20) for (let lo = -180; lo < 180; lo += 30) {
      const sf = { type: 'Feature', properties: {}, geometry: d3.geoGraticule().extent([[lo, la], [lo + 30, la + 20]]).outline() };
      game.regions.push({ id: 'SEA_' + (si++), name: `🌊 Açık Deniz (${la >= 0 ? la + '°K' : -la + '°G'} ${lo < 0 ? -lo + '°B' : lo + '°D'})`, owner: 'SEA', coreOwner: 'SEA', initOwner: 'SEA', iso: 'SEA', isCenter: false, sea: true, feature: sf, centroid: [lo + 15, la + 10], ecoLvl: 0, sciLvl: 0, stars: 0, occupyProgress: 0, occupyBy: null, fortLvl: 0 });
    }

    // Ülke işleri (ucuz) — ağır bölme Worker'a gider
    const countries = topojson.feature(worldTopo, worldTopo.objects.countries).features;
    const jobs = [], meta = [];
    countries.forEach((f, ci) => {
      const iso = f.id != null ? String(f.id).padStart(3, '0') : 'X' + ci;
      if (iso === '010') { jobs.push({ ci, skip: true, cname: '' }); meta.push(null); return; }
      const nid = game.emptyAll ? 'EMPTY' : (isoToNation[iso] || ('UNK_' + iso));
      if (!game.nations[nid] && !game.emptyAll) game.nations[nid] = {
        id: nid, name: (iso === '376' ? 'Filistin' : ((f.properties && f.properties.name) || ('Ülke ' + iso))),
        flag: (iso === '376' ? '🇵🇸' : '🏳️'), flagSvg: '',
        color: '#' + (((parseInt(iso, 10) || 7) * 2654435761) >>> 0 & 0xffffff).toString(16).padStart(6, '0'),
        population: 1, tech: 20, gold: 100, sci: 0, dp: 50, mp: 50, tax: 'med', wage: 'med', happiness: 55, taxLocked: false
      };
      const cname = iso === '376' ? 'Filistin' : ((f.properties && f.properties.name) || (game.nations[nid] || {}).name || 'Bölge');
      jobs.push({ ci, skip: false, cname });
      meta.push({ iso, nid });
    });

    setLoaderPct(0, 'Eyaletler hesaplanıyor…');
    let parts;
    try {
      parts = await runSplitInWorker(worldTopo, jobs, p => setLoaderPct(p));
    } catch (err) {
      console.warn('Worker kurulamadı, ana thread kullanılıyor:', err);
      parts = runSplit(worldTopo, jobs, p => setLoaderPct(p));
    }
    setLoaderPct(1, 'Eyaletler yerleştiriliyor…');

    jobs.forEach((job, i) => {
      const m = meta[i]; if (!m) return;
      (parts[i] || []).forEach((p, k) => {
        game.regions.push({
          id: `P_${m.iso}_${job.ci}_${k}`, name: p.name, owner: m.nid, coreOwner: m.nid, initOwner: m.nid, iso: m.iso, isCenter: k === 0,
          feature: p.feature, centroid: p.centroid, ecoLvl: 1, sciLvl: 1, stars: p.stars,
          isCountryFallback: false, occupyProgress: 0, occupyBy: null, fortLvl: 0
        });
      });
    });

    applyScOps();
    applyCapitals(); applyDiplo();
    Object.keys(game.nations).forEach(nid => {
      const myRegs = game.regions.filter(r => r.owner === nid);
      if (!myRegs.length) return;
      const primary = game.natDef[nid] && game.natDef[nid].isos[0];
      const start = myRegs.find(r => r.isCenter && r.iso === primary) || myRegs.find(r => r.isCenter) || myRegs[0];
      spawnArmy(nid, start.id, 3, 'A_init_' + nid);
    });
    hideLoader();
  }

  function spawnArmy(nationId, regionId, count = 3, forcedId = null) {
    const reg = game.regions.find(r => r.id === regionId);
    if (!reg) return null;
    const center = Array.isArray(reg.centroid) && Number.isFinite(reg.centroid[0]) ? reg.centroid.slice() : [0, 0];
    const army = {
      id: forcedId || ('A_' + Math.random().toString(36).slice(2, 9)),
      nationId,
      regionId,
      position: center,
      targetPosition: null,
      targetRegionId: null,
      progress: 0,
      moveDays: 3,
      count: Math.max(1, count),
      morale: 100,
      inBattle: false
    };
    game.armies.push(army);
    return army;
  }

  const svg = d3.select('#world-svg');
  const mapLayer = svg.append('g').attr('id', 'map-layer');
  const regionsLayer = mapLayer.append('g').attr('id', 'regions-layer');
  const overlaysLayer = mapLayer.append('g').attr('id', 'overlays-layer'); // kale + işgal yazıları
  const battlesLayer = mapLayer.append('g').attr('id', 'battles-layer');
  const armiesLayer = mapLayer.append('g').attr('id', 'armies-layer');
  const labelsLayer = mapLayer.append('g').attr('id', 'labels-layer').attr('pointer-events', 'none');
  // küre görünümü: arka plan + atmosfer halesi (haritanın altında), gölgelendirme (üstünde)
  const globeBack = mapLayer.insert('g', '#regions-layer').attr('id', 'globe-back').style('display', 'none');
  const globeFront = mapLayer.insert('g', '#overlays-layer').attr('id', 'globe-front').attr('pointer-events', 'none').style('display', 'none');
  svg.select('defs').remove();
  svg.append('defs').html(`
    <radialGradient id="moonGrad" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#f8fafc"/><stop offset=".6" stop-color="#cbd5e1"/><stop offset="1" stop-color="#64748b"/></radialGradient>
    <radialGradient id="globeOcean" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#020617"/></radialGradient>
    <radialGradient id="globeShade" cx=".36" cy=".32" r=".9"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset=".55" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".6"/></radialGradient>
    <filter id="globeGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);

  // v2.8: harita ölçeği büyütüldü (220 → 320)
  const flatProjection = d3.geoNaturalEarth1().scale(320).translate([window.innerWidth / 2, window.innerHeight / 2]);
  const globeProjection = d3.geoOrthographic().scale(320).translate([window.innerWidth / 2, window.innerHeight / 2]).rotate([-10, -20, 0]).clipAngle(90);
  let projection = flatProjection;
  let pathGen = d3.geoPath().projection(projection);
  function setProjectionMode(globe) {
    const want = globe ? globeProjection : flatProjection;
    if (projection === want) return;
    projection = want;
    pathGen = d3.geoPath().projection(projection);
    renderMap();
  }

  const zoom = d3.zoom().scaleExtent([0.1, 42]).filter(e => !(settings.globe && (e.type === 'mousedown' || e.type === 'touchstart') && !e.ctrlKey && (e.type === 'touchstart' || e.button === 0)) && (!e.ctrlKey || e.type === 'wheel') && !e.button).on('zoom', (e) => { game._zk = e.transform.k; try { updateScaleBadge(e.transform.k); } catch (_) {} setProjectionMode(!!settings.globe); if (!game._zRaf) game._zRaf = requestAnimationFrame(() => { game._zRaf = 0; renderArmiesAndBattles(); });
    mapLayer.attr('transform', e.transform);
  });
  svg.call(zoom);
  // küre modunda sol tuşla sürükleyince dünya döner
  svg.call(d3.drag().filter(e => settings.globe && !e.button).on('drag', e => {
    if (projection !== globeProjection) return;
    const r = globeProjection.rotate();
    globeProjection.rotate([r[0] + e.dx * 0.4, Math.max(-85, Math.min(85, r[1] - e.dy * 0.4)), r[2]]);
    renderMap();
  }));

  let EDGE_CACHE = null;
  function buildEdges() {
    const m = new Map(), edges = [];
    game.regions.forEach(r => {
      if (r.sea || !r.feature || !r.feature.geometry) return;
      const g = r.feature.geometry;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
      polys.forEach(poly => poly.forEach(ring => {
        for (let i = 0; i < ring.length - 1; i++) {
          const p = ring[i], q = ring[i + 1];
          const ka = p[0].toFixed(4) + ',' + p[1].toFixed(4), kb = q[0].toFixed(4) + ',' + q[1].toFixed(4);
          const key = ka < kb ? ka + '|' + kb : kb + '|' + ka;
          let e = m.get(key);
          if (!e) { e = { p, q, ids: [] }; m.set(key, e); edges.push(e); }
          e.ids.push(r.id);
        }
      }));
    });
    return edges;
  }
  // ===================== v3.0: Yol bulma ve transit geçiş =====================
  // Komşuluk yalnızca geometriye bağlı: sahiplik değişince yenilemek gerekmez
  let ADJ_CACHE = null;
  function buildAdjacency() {
    if (!EDGE_CACHE) EDGE_CACHE = buildEdges();
    if (ADJ_CACHE && ADJ_CACHE.src === EDGE_CACHE && ADJ_CACHE.n === game.regions.length) return ADJ_CACHE;
    const byId = new Map(game.regions.map(r => [r.id, r])), adj = new Map(), seaPos = new Map(), coast = new Set();
    const link = (a, b) => { if (a === b) return; [[a, b], [b, a]].forEach(([x, y]) => { if (!adj.has(x)) adj.set(x, new Set()); adj.get(x).add(y); }); };
    const boxes = game.regions.filter(r => !r.sea && r.feature).map(r => ({ r, b: d3.geoBounds(r.feature) }));
    const onLand = p => boxes.some(({ r, b: [[w, s], [e, n]] }) => p[1] >= s && p[1] <= n && (w <= e ? p[0] >= w && p[0] <= e : p[0] >= w || p[0] <= e) && d3.geoContains(r.feature, p));
    const seaAt = p => 'SEA_' + (Math.max(0, Math.min(6, Math.floor((p[1] + 60) / 20))) * 12 + Math.max(0, Math.min(11, Math.floor((p[0] + 180) / 30))));
    EDGE_CACHE.forEach(e => {
      if (e.ids.length > 1) { e.ids.forEach(a => e.ids.forEach(b => link(a, b))); return; }
      // Tek sahipli kenar: bir yanı gerçekten su ise kıyıdır (bölme kaynaklı sahte kıyıları eler)
      const id = e.ids[0], dx = e.q[0] - e.p[0], dy = e.q[1] - e.p[1], len = Math.hypot(dx, dy);
      if (!len || coast.has(id + seaAt(e.p))) return;
      for (const k of [0.08, -0.08]) {
        const w = [(e.p[0] + e.q[0]) / 2 - dy / len * k, (e.p[1] + e.q[1]) / 2 + dx / len * k];
        const sid = seaAt(w);
        if (!byId.has(sid) || onLand(w)) continue;
        coast.add(id + sid); link(id, sid);
        if (!seaPos.has(sid)) seaPos.set(sid, w);
        break;
      }
    });
    // Deniz eyaletleri: içinde su olanlar komşularıyla bağlanır (doğu-batı sarmalı)
    game.regions.filter(r => r.sea).forEach(r => {
      if (!onLand(r.centroid)) { seaPos.set(r.id, r.centroid); return; }
      if (seaPos.has(r.id)) return;
      for (const ox of [-10, 0, 10]) for (const oy of [-6, 6]) {
        const p = [r.centroid[0] + ox, r.centroid[1] + oy];
        if (!seaPos.has(r.id) && !onLand(p)) seaPos.set(r.id, p);
      }
    });
    seaPos.forEach((_, sid) => {
      const i = Number(sid.slice(4)), row = Math.floor(i / 12), col = i % 12;
      [[row, (col + 1) % 12], [row + 1, col]].forEach(([y, x]) => { const o = 'SEA_' + (y * 12 + x); if (seaPos.has(o)) link(sid, o); });
    });
    ADJ_CACHE = { src: EDGE_CACHE, n: game.regions.length, adj, byId, seaPos };
    return ADJ_CACHE;
  }
  const friendlyLand = (owner, nid) => owner === nid || areAllies(nid, owner) || isVassalOf(owner, nid) || isVassalOf(nid, owner);
  function isTransitAllowed(region, nid) {
    if (region.sea) return true;
    if (region.owner === 'BARREN') return false;
    return region.owner === 'EMPTY' || friendlyLand(region.owner, nid) || hasAccess(nid, region.owner) || areAtWar(nid, region.owner);
  }
  const isFortBlocking = (r, nid) => !r.sea && r.fortLvl > 0 && !friendlyLand(r.owner, nid);
  const waypointPos = r => (r.sea && buildAdjacency().seaPos.get(r.id)) || r.centroid;

  // Dijkstra (ikili yığın). Dönüş: [başlangıç, ..., hedef] ya da null
  function findPath(startId, targetId, nid, opt = {}) {
    const { adj, byId } = buildAdjacency(), start = byId.get(startId);
    if (!start || !byId.has(targetId)) return null;
    const dist = new Map([[startId, 0]]), prev = new Map(), heap = [[0, startId]];
    const push = x => { let i = heap.push(x) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= x[0]) break; heap[i] = heap[p]; i = p; } heap[i] = x; };
    const pop = () => {
      const top = heap[0], x = heap.pop();
      if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= x[0]) break; heap[i] = heap[c]; i = c; } heap[i] = x; }
      return top;
    };
    while (heap.length) {
      const [d, id] = pop();
      if (id === targetId) { const path = [id]; while (prev.has(path[0])) path.unshift(prev.get(path[0])); return path; }
      if (d > dist.get(id)) continue;
      const from = byId.get(id);
      (adj.get(id) || []).forEach(nx => {
        const r = byId.get(nx); if (!r) return;
        // Ordu halen bulunduğu ülkenin topraklarından her zaman çıkabilir
        if (!opt.anyOwner && !(r.owner === start.owner && !r.sea) && !isTransitAllowed(r, nid)) return;
        if (r.owner === 'BARREN') return;
        if (!opt.anyFort && nx !== targetId && isFortBlocking(r, nid)) return;
        const nd = d + d3.geoDistance(waypointPos(from), waypointPos(r)) * (r.sea ? 1.5 : 1);
        if (!dist.has(nx) || nd < dist.get(nx)) { dist.set(nx, nd); prev.set(nx, id); push([nd, nx]); }
      });
    }
    return null;
  }
  function pathFailReason(startId, targetId, nid) {
    if (findPath(startId, targetId, nid, { anyFort: true })) return '🏰 Kale yolu kesiyor: önce kaleyi al.';
    const open = findPath(startId, targetId, nid, { anyFort: true, anyOwner: true });
    const bad = open && open.slice(1).map(id => ADJ_CACHE.byId.get(id)).find(r => !isTransitAllowed(r, nid));
    return bad ? `🚫 Bu hedefe ulaşan bir yol yok: ${game.nations[bad.owner]?.name || bad.owner} topraklarından geçemezsin.` : '🚫 Bu hedefe ulaşan bir yol yok.';
  }

  // Sıradaki ara noktaya giden etabı kur (etap süresi mesafeyle orantılı)
  function setLeg(a) {
    const r = buildAdjacency().byId.get(a.path[a.pathIndex]);
    const last = a.pathIndex === a.path.length - 1;
    a.targetRegionId = r.id;
    a.targetPosition = (last ? a.destPos : waypointPos(r)).slice();
    a.moveDays = Math.max(0.05, a.totalDays * d3.geoDistance(a.position, a.targetPosition) / Math.max(1e-6, a.totalDist));
    a.progress = 0; a._pt = Date.now();
  }
  function applyPath(a, path, destPos, days) {
    const { byId } = buildAdjacency();
    a.position = (Array.isArray(a.position) ? a.position : byId.get(a.regionId).centroid).slice();
    a.path = path.slice(); a.pathIndex = path.length > 1 ? 1 : 0;
    a.destPos = [Number(destPos[0]), Number(destPos[1])]; a.totalDays = days;
    const pts = [a.position, ...path.slice(1, -1).map(id => waypointPos(byId.get(id))), a.destPos];
    a.totalDist = pts.reduce((t, p, i) => i ? t + d3.geoDistance(pts[i - 1], p) : 0, 0);
    setLeg(a);
  }
  // Başarılıysa null, değilse kullanıcıya gösterilecek neden döner
  function startMove(a, targetReg, destPos, days, broadcast) {
    const path = findPath(a.regionId, targetReg.id, a.nationId);
    if (!path) return pathFailReason(a.regionId, targetReg.id, a.nationId);
    applyPath(a, path, destPos, days);
    if (broadcast) broadcastAction({ type: 'MOVE_ARMIES', armyIds: [a.id], targetRegionId: targetReg.id, targetPosition: a.destPos, moveDays: days, path });
    return null;
  }
  // Günlük ilerleme: bir günde birden çok kısa etap geçilebilir; düşman ya da savaş bölgesinde o gün durur
  function advanceArmy(a) {
    let budget = 1;
    const { byId } = buildAdjacency();
    while (budget > 1e-6 && Array.isArray(a.targetPosition)) {
      const legDays = Math.max(0.05, Number(a.moveDays || 3)), p = Number(a.progress) || 0, need = (1 - p) * legDays;
      a._pt = Date.now();
      if (budget < need - 1e-6) { a.progress = p + budget / legDays; return; }
      budget -= need;
      const reg = byId.get(a.targetRegionId);
      const onPath = a.path && a.path[a.pathIndex] === a.targetRegionId;
      a.position = a.targetPosition.slice(); a.targetPosition = null; a.targetRegionId = null; a.progress = 0;
      if (reg) a.regionId = reg.id;
      if (!reg || !onPath || a.pathIndex >= a.path.length - 1 || isFortBlocking(reg, a.nationId)) { a.path = null; return; }
      const next = byId.get(a.path[a.pathIndex + 1]);
      if (!next || !isTransitAllowed(next, a.nationId)) {
        a.path = null;
        if (a.nationId === profile.nationId) showDiplomaticToast('🚫 Ordun durdu: önündeki topraklardan geçiş izni yok.');
        return;
      }
      a.pathIndex++; setLeg(a);
      if (areAtWar(a.nationId, reg.owner) || game.armies.some(x => x.regionId === reg.id && areAtWar(a.nationId, x.nationId))) return;
    }
  }

  function diploBorderCoords() {
    if (!EDGE_CACHE) EDGE_CACHE = buildEdges();
    const owner = new Map(game.regions.map(r => [r.id, r.owner]));
    const out = [];
    EDGE_CACHE.forEach(e => {
      if (e.ids.length < 2 || owner.get(e.ids[0]) !== owner.get(e.ids[1])) out.push([e.p, e.q]);
    });
    return out;
  }

  // İşgal edilmiş eyalet: işgalci ülkenin renginin açığı ile gösterilir
  function isOccupiedRegion(r) {
    return !r.sea && r.coreOwner && r.owner && r.coreOwner !== r.owner && r.owner !== 'BARREN' && game.nations[r.coreOwner] && game.nations[r.owner];
  }
  function occPattern(coreId, ownerId) {
    const id = 'occ_' + coreId + '_' + ownerId;
    const defs = svg.select('defs');
    const base = game.nations[coreId].color || '#64748b', stripe = game.nations[ownerId].color || '#ffffff';
    let p = defs.select('#' + id);
    if (p.empty()) p = defs.append('pattern').attr('id', id).attr('patternUnits', 'userSpaceOnUse').attr('width', 4).attr('height', 4).attr('patternTransform', 'rotate(45)');
    p.selectAll('*').remove();
    p.append('rect').attr('width', 4).attr('height', 4).attr('fill', base);
    p.append('rect').attr('width', 1.6).attr('height', 4).attr('fill', stripe);
    return 'url(#' + id + ')';
  }

  function renderMap() {
    regionsLayer.selectAll('path.region-poly')
      .data(game.regions, d => d.id)
      .join('path')
      .attr('class', d => {
        let cls = 'region-poly';
        if (d.sea) cls += ' region-sea';
        if (game.selectedRegionId === d.id) cls += ' region-selected';
        if (game.peaceSelectedRegions.has(d.id)) cls += ' region-peace-brush';
        if (d.occupyProgress > 0 && d.occupyBy) cls += ' region-occupying';
        return cls;
      })
      .attr('d', d => pathGen(d.feature))
      .attr('fill', d => {
        // İnşaat modu: boş kendi toprak yeşil, yapısı olan mavi, diğerleri kırmızı
        if (game.buildType === 'factory' && !d.sea) return facEligible(d, profile.nationId) ? '#16a34a' : (hasFactoryAt(d) ? '#2563eb' : '#dc2626');
        if (game.buildType && !d.sea) { if (d.owner !== profile.nationId) return '#dc2626'; return (d.fortLvl || d.academies || d.nukePlant) ? '#2563eb' : '#16a34a'; }
        if (game.mapMode !== 'diplomacy' && isOccupiedRegion(d)) return lightenHex(game.nations[d.owner].color || '#64748b', 0.25); // işgal edilen eyalet: işgalcinin renginin açığı
        // İşgal sırasında hafif turuncu karışımı
        if (d.occupyProgress > 0 && d.occupyBy && game.nations[d.occupyBy]) {
          const base = getRegionColor(d);
          // progress 0→3 arası yavaşça invader rengine kay
          return d3.interpolateRgb(base, game.nations[d.occupyBy].color)(Math.min(0.55, d.occupyProgress / 5));
        }
        return getRegionColor(d);
      })
      .on('click', (e, d) => {
        e.stopPropagation();
        if (game._ptr === 'touch' && game.selectedArmyIds.length && !game.peaceModalTarget) { moveToEvent(e); return; }
        handleRegionClick(d);
      })
      .on('contextmenu', (e) => { e.preventDefault(); })
      .on('mousedown', (e, d) => {
        if (game.editor && game.brush && e.button === 0) { e.stopPropagation(); edPaint(d); }
      })
      .on('mouseenter', (e, d) => {
        if (game.peaceModalTarget && e.buttons === 1) {
          togglePeaceBrushRegion(d);
        } else if (game.editor && game.brush && e.buttons === 1) {
          edPaint(d);
        }
      });

    // İşgal progress yazısı + kale ikonu
    const overlayData = game.regions.filter(r => (r.occupyProgress > 0 && r.occupyBy) || (r.fortLvl > 0) || (r.academies > 0) || hasFactoryAt(r));
    const overlays = overlaysLayer.selectAll('g.region-overlay')
      .data(overlayData, d => d.id)
      .join(
        enter => {
          const g = enter.append('g').attr('class', 'region-overlay');
          g.append('text').attr('class', 'occupy-label').attr('text-anchor', 'middle').attr('dy', '2.6em');
          g.append('text').attr('class', 'fort-icon').attr('text-anchor', 'middle').attr('font-size', '1.7px').attr('dy', '0.35em');
          g.append('text').attr('class', 'fac-icon').attr('text-anchor', 'middle').attr('font-size', '1.6px').attr('dy', '-0.7em').text('🏭');
          return g;
        },
        update => update,
        exit => exit.remove()
      );

    overlays.attr('transform', d => {
      const pt = projection(d.centroid || [0, 0]);
      return pt ? `translate(${pt[0]}, ${pt[1]})` : 'translate(0,0)';
    });

    overlays.select('.occupy-label')
      .style('display', d => (d.occupyProgress > 0 && d.occupyBy) ? 'block' : 'none')
      .text(d => {
        const need = ((d.fortLvl || 0) > 0 ? 6 : 3);
        return `⚔ ${d.occupyProgress}/${need}`;
      })
      .attr('fill', '#fdba74');

    overlays.select('.fac-icon').style('display', d => hasFactoryAt(d) ? 'block' : 'none');
    overlays.select('.fort-icon')
      .text(d => `${d.fortLvl > 0 ? '🏰' : ''}${d.academies > 0 ? '🏢' : ''}`)
      .style('display', d => (d.fortLvl > 0 || d.academies > 0) ? 'block' : 'none')
      .attr('opacity', d => 0.7 + (d.fortLvl || 0) * 0.1);

    renderRankBadges();
    const diplo = game.mapMode === 'diplomacy';
    regionsLayer.selectAll('path.region-poly').style('stroke', diplo ? 'none' : null);
    const dipPath = regionsLayer.selectAll('path.diplo-border').data(diplo ? [1] : []).join('path')
      .attr('class', 'diplo-border').attr('fill', 'none').attr('stroke', 'rgba(15,23,42,0.95)').attr('stroke-width', 0.35).attr('stroke-linejoin', 'round').attr('pointer-events', 'none');
    if (diplo) dipPath.attr('d', pathGen({ type: 'MultiLineString', coordinates: diploBorderCoords() }));
    regionsLayer.selectAll('path.diplo-border').raise();

    renderArmiesAndBattles();
    renderMoon();
    renderGlobe();
    updateDiploLegend();
  }

  function renderGlobe() {
    const on = projection === globeProjection;
    globeBack.style('display', on ? null : 'none');
    globeFront.style('display', on ? null : 'none');
    if (!on) return;
    const [cx, cy] = globeProjection.translate(), R = globeProjection.scale();
    globeBack.selectAll('circle.atmo').data([1]).join('circle').attr('class', 'atmo')
      .attr('cx', cx).attr('cy', cy).attr('r', R * 1.035).attr('fill', 'none')
      .attr('stroke', '#38bdf8').attr('stroke-width', R * 0.02).attr('opacity', 0.85).attr('filter', 'url(#globeGlow)');
    globeBack.selectAll('circle.ocean').data([1]).join('circle').attr('class', 'ocean')
      .attr('cx', cx).attr('cy', cy).attr('r', R).attr('fill', 'url(#globeOcean)');
    globeFront.selectAll('circle.shade').data([1]).join('circle').attr('class', 'shade')
      .attr('cx', cx).attr('cy', cy).attr('r', R).attr('fill', 'url(#globeShade)');
  }

  function getRegionColor(reg) {
    if (reg.sea) return game.colors.sea;
    if (reg.owner === 'BARREN') return game.colors.barren;
    if (reg.owner === 'EMPTY') return game.colors.empty;
    if (game.peaceModalTarget && (reg.owner === game.peaceModalTarget || reg.coreOwner === game.peaceModalTarget)) {
      return game.peaceSelectedRegions.has(reg.id) ? '#10b981' : '#f59e0b';
    }
    // Vasal ülkeler lordunun renginin açığıyla görünsün (her harita modunda)
    const overlordId = getOverlord(reg.owner);
    if (overlordId && game.nations[overlordId] && game.mapMode !== 'diplomacy') {
      return lightenHex(game.nations[overlordId].color, 0.48);
    }
    if (game.mapMode === 'diplomacy' && (game.selectedRegionId || profile.nationId)) {
      const selReg = game.selectedRegionId ? game.regions.find(r => r.id === game.selectedRegionId) : null;
      const refNat = selReg ? selReg.owner : profile.nationId;
      if (!refNat) return game.nations[reg.owner]?.color || '#64748b';
      if (reg.owner === refNat) return '#fbbf24';
      if (areAtWar(refNat, reg.owner)) return '#dc2626';
      if (isVassalOf(reg.owner, refNat)) return '#e879f9';
      if (isVassalOf(refNat, reg.owner)) return '#7c3aed';
      if (areAllies(refNat, reg.owner)) return '#2563eb';
      if (game.guarantees[refNat + '>' + reg.owner] && game.guarantees[reg.owner + '>' + refNat]) return '#14b8a6';
      if ((game.nonAgg || {})[relKey(refNat, reg.owner)]) return '#f472b6';
      if (truceActive(refNat, reg.owner)) return '#a3e635';
      if (hasAccess(refNat, reg.owner)) return '#0ea5e9';
      const rel = getRelation(refNat, reg.owner);
      if (rel >= 25) return '#16a34a';
      if (rel <= -25) return '#ea580c';
      return '#475569';
    }
    return game.nations[reg.owner]?.color || '#64748b';
  }

  function renderArmiesAndBattles() {
    renderMoveLines();
    // v2.3: savaştaki ordular aynı eyalette tek rozette birleşir: [bayrak sayı] ⚔️ [sayı bayrak]
    const hideArmies = (game._zk || 1) < settings.armyHideK;
    const battleInfos = hideArmies ? [] : [...new Set(game.armies.filter(a => a.inBattle && canSeeArmy(a)).map(a => a.regionId))].map(rid => {
      const sums = {};
      game.armies.filter(a => a.regionId === rid && a.inBattle && canSeeArmy(a)).forEach(a => { sums[a.nationId] = (sums[a.nationId] || 0) + (Number(a.count) || 0); });
      return { regionId: rid, sides: Object.keys(sums).slice(0, 2).map(id => ({ id, sum: sums[id] })) };
    }).filter(b => b.sides.length);
    const nationOf = id => (id && game.nations[id]) || {};
    const battleGroups = battlesLayer.selectAll('g.battle-badge')
      .data(battleInfos, d => d.regionId)
      .join(enter => {
        const g = enter.append('g').attr('class', 'battle-badge').attr('pointer-events', 'none');
        g.append('rect').attr('x', -4.6).attr('y', -1.4).attr('width', 9.2).attr('height', 2.8).attr('rx', 0.4).attr('fill', '#0f172a').attr('stroke', '#fbbf24').attr('stroke-width', 0.15).attr('opacity', 0.95);
        g.append('image').attr('class', 'bb-flag-a').attr('x', -4.2).attr('y', -1.0).attr('width', 1.6).attr('height', 2.0).attr('preserveAspectRatio', 'xMidYMid meet');
        g.append('text').attr('class', 'bb-emoji-a').attr('x', -3.4).attr('y', 0.5).attr('text-anchor', 'middle').attr('font-size', '1.6px');
        g.append('text').attr('class', 'bb-pct-a').attr('x', -1.5).attr('y', 0.5).attr('text-anchor', 'middle').attr('font-size', '1.2px').attr('font-weight', 'bold');
        g.append('text').attr('class', 'bb-sword').attr('x', 0).attr('y', 0.5).attr('text-anchor', 'middle').attr('font-size', '1.6px').text('⚔️');
        g.append('text').attr('class', 'bb-pct-b').attr('x', 1.5).attr('y', 0.5).attr('text-anchor', 'middle').attr('font-size', '1.2px').attr('font-weight', 'bold');
        g.append('image').attr('class', 'bb-flag-b').attr('x', 3.0).attr('y', -1.0).attr('width', 1.6).attr('height', 2.0).attr('preserveAspectRatio', 'xMidYMid meet');
        g.append('text').attr('class', 'bb-emoji-b').attr('x', 3.8).attr('y', 0.5).attr('text-anchor', 'middle').attr('font-size', '1.6px');
        return g;
      });
    battleGroups.attr('transform', d => {
      const reg = game.regions.find(r => r.id === d.regionId);
      const pt = projection(reg?.centroid || [0, 0]) || [0, 0];
      return `translate(${pt[0]}, ${pt[1] - 4}) scale(${battleScale()})`;
    });
    const sA = d => nationOf(d.sides[0] && d.sides[0].id), sB = d => nationOf(d.sides[1] && d.sides[1].id);
    battleGroups.select('image.bb-flag-a').attr('href', d => sA(d).flagSvg || '').style('display', d => sA(d).flagSvg ? 'block' : 'none');
    battleGroups.select('text.bb-emoji-a').text(d => sA(d).flag || '🏳️').style('display', d => sA(d).flagSvg ? 'none' : 'block');
    battleGroups.select('text.bb-pct-a').text(d => d.sides[0].sum.toFixed(1)).attr('fill', d => sA(d).color || '#fff');
    battleGroups.select('image.bb-flag-b').attr('href', d => sB(d).flagSvg || '').style('display', d => sB(d).flagSvg ? 'block' : 'none');
    battleGroups.select('text.bb-emoji-b').text(d => sB(d).flag || '🏳️').style('display', d => sB(d).flagSvg ? 'none' : 'block');
    battleGroups.select('text.bb-pct-b').text(d => d.sides[1] ? d.sides[1].sum.toFixed(1) : '—').attr('fill', d => sB(d).color || '#fff');

    const armyGroups = armiesLayer.selectAll('g.army-badge')
      .data(hideArmies ? [] : game.armies.filter(a => canSeeArmy(a) && !a.inBattle), d => d.id)
      .join(enter => {
        const g = enter.append('g').attr('class', 'army-badge');
        g.append('rect').attr('class', 'hit').attr('x', -2.6).attr('y', -1.7).attr('width', 5.2).attr('height', 3.4).attr('fill', 'transparent');
        g.append('rect').attr('class', 'badge-bg').attr('x', -1.7).attr('y', -0.85).attr('width', 3.4).attr('height', 1.7).attr('rx', 0.3).attr('stroke', '#0f172a').attr('stroke-width', 0.18);
        g.append('rect').attr('class', 'morale-bar').attr('x', -1.6).attr('y', 0.7).attr('height', 0.28);
        g.append('image').attr('class','army-flag-svg').attr('x',-1.25).attr('y',-0.62).attr('width',1.4).attr('height',0.95).attr('preserveAspectRatio','xMidYMid meet');
        g.append('text').attr('class', 'army-flag').attr('x', -0.55).attr('y', 0.35).attr('text-anchor', 'middle').attr('font-size', '1.15px');
        g.append('text').attr('class', 'army-alarm').attr('x', 0).attr('y', -1.5).attr('text-anchor', 'middle').attr('font-size', '1.6px'); g.append('text').attr('class', 'army-label').attr('x', 0.7).attr('y', 0.38).attr('text-anchor', 'middle').attr('font-size', '1.05px').attr('font-weight', 'bold').attr('fill', '#ffffff');
        return g;
      });

    armyGroups
      .attr('class', d => 'army-badge' + (game.selectedArmyIds.includes(d.id) ? ' army-selected' : ''))
      .attr('transform', armyTransform)
      .on('click', (e, d) => {
        e.stopPropagation();
        if (game._swallowClick) return;
        if (ownsArmy(d)) {
          if (e.shiftKey || e.ctrlKey || game.multiSel) {
            if (game.selectedArmyIds.includes(d.id)) {
              game.selectedArmyIds = game.selectedArmyIds.filter(id => id !== d.id);
            } else {
              game.selectedArmyIds.push(d.id);
            }
          } else {
            game.selectedArmyIds = [d.id];
          }
          updateInspector();
          renderArmiesAndBattles();
        }
      });

    armyGroups
      .on('pointerdown', (e, d) => {
        if (!ownsArmy(d)) return;
        clearTimeout(game._lp); game._lpFired = false;
        game._lp = setTimeout(() => {
          game._lpFired = true; game.multiSel = true;
          if (!game.selectedArmyIds.includes(d.id)) game.selectedArmyIds.push(d.id);
          if (navigator.vibrate) navigator.vibrate(30);
          showDiplomaticToast('☑️ Çoklu seçim açık: diğer ordulara dokun, sonra 🔗 Birleştir');
          updateInspector(); renderArmiesAndBattles();
        }, 450);
      })
      .on('pointerup', () => { clearTimeout(game._lp); if (game._lpFired) { game._lpFired = false; game._swallowClick = true; setTimeout(() => { game._swallowClick = false; }, 350); } })
      .on('pointercancel', () => clearTimeout(game._lp))
      .on('pointerleave', () => clearTimeout(game._lp));

    armyGroups.select('rect.badge-bg').attr('fill', d => game.nations[d.nationId]?.color || '#334155');
    armyGroups.select('rect.morale-bar')
      .attr('width', d => Math.max(0.15, (d.morale / 100) * 3.2))
      .attr('fill', d => d.deep ? '#ef4444' : d.morale > 50 ? '#22c55e' : (d.morale > 25 ? '#eab308' : '#ef4444'));
    armyGroups.select('image.army-flag-svg').attr('href',d=>game.nations[d.nationId]?.flagSvg||'').style('display',d=>game.nations[d.nationId]?.flagSvg?'block':'none');
    armyGroups.select('text.army-flag').text(d => game.nations[d.nationId]?.flag || '🏳️').style('display',d=>game.nations[d.nationId]?.flagSvg?'none':'block');
    armyGroups.select('text.army-label').text(d => d.count);
    armyGroups.select('text.army-alarm').text('‼️').style('display', d => d.deep ? 'block' : 'none');
  }

  const selBox = document.getElementById('selection-box');
  let boxStart = null;
  const mapEl = document.getElementById('map-container');

  mapEl.addEventListener('pointerdown', e => { game._ptr = e.pointerType; }, true);
  mapEl.addEventListener('contextmenu', (e) => { e.preventDefault(); if (game._ptr !== 'touch') moveToEvent(e); });
  function moveToEvent(e) {
    if (!game.started || !game.selectedArmyIds.length || !profile.nationId) return;
    const svgNode = document.getElementById('world-svg');
    const [sx, sy] = d3.pointer(e, svgNode);
    const transform = d3.zoomTransform(svgNode);
    const [mx, my] = transform.invert([sx, sy]);
    const geo = projection.invert([mx, my]);
    if (!geo || !Number.isFinite(geo[0]) || !Number.isFinite(geo[1])) return;
    const inR = r => { try { return d3.geoContains(r.feature, geo); } catch (_) { return false; } };
    const targetReg = game.regions.find(r => !r.sea && inR(r)) || game.regions.find(r => r.sea && inR(r));
    if (!targetReg) {
      showDiplomaticToast('Harita üzerinde geçerli bir eyalet seç.');
      return;
    }
    if (targetReg.owner === 'BARREN') { showDiplomaticToast('🏜️ Çorak arazi: kimse giremez.'); return; }
    const allowed = targetReg.sea || targetReg.owner === 'EMPTY' || targetReg.owner === profile.nationId ||
      areAtWar(profile.nationId, targetReg.owner) ||
      areAllies(profile.nationId, targetReg.owner) ||
      hasAccess(profile.nationId, targetReg.owner) ||
      isVassalOf(targetReg.owner, profile.nationId) ||
      isVassalOf(profile.nationId, targetReg.owner);
    if (!allowed) {
      showDiplomaticToast('Bu eyalete girmek için savaş, ittifak, vasallık veya askeri erişim gerekir.');
      return;
    }
    issueMoveOrderToPoint(targetReg, geo);
  }

  mapEl.addEventListener('mousedown', (e) => {
    if (e.button === 1) {
      e.preventDefault();
      boxStart = { x: e.clientX, y: e.clientY };
      selBox.style.left = boxStart.x + 'px';
      selBox.style.top = boxStart.y + 'px';
      selBox.style.width = '0px';
      selBox.style.height = '0px';
      selBox.style.display = 'block';
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!boxStart) return;
    const x = Math.min(boxStart.x, e.clientX);
    const y = Math.min(boxStart.y, e.clientY);
    const w = Math.abs(e.clientX - boxStart.x);
    const h = Math.abs(e.clientY - boxStart.y);
    selBox.style.left = x + 'px';
    selBox.style.top = y + 'px';
    selBox.style.width = w + 'px';
    selBox.style.height = h + 'px';
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 1 && boxStart) {
      const x1 = Math.min(boxStart.x, e.clientX);
      const y1 = Math.min(boxStart.y, e.clientY);
      const x2 = Math.max(boxStart.x, e.clientX);
      const y2 = Math.max(boxStart.y, e.clientY);
      selBox.style.display = 'none';
      boxStart = null;

      const t = d3.zoomTransform(svg.node());
      if (game.editor && game.brush && game.edDef) {
        edEnsureNation(game.brush);
        const picks = [];
        game.regions.forEach(r => {
          if (r.sea || !r.centroid || r.owner === game.brush) return;
          const pt = projection(r.centroid); if (!pt) return;
          const sx = pt[0] * t.k + t.x, sy = pt[1] * t.k + t.y;
          if (sx >= x1 && sx <= x2 && sy >= y1 && sy <= y2) picks.push({ r, k: (sx - x1) + (sy - y1) });
        });
        picks.sort((a, b) => a.k - b.k); // sol-üstten sağ-alta doğru dalga gibi boyanır
        edBatchPaint(picks.map(o => o.r), game.brush); return;
      }
      const picked = game.armies.filter(a => {
        if (!ownsArmy(a)) return false;
        const reg = game.regions.find(r => r.id === a.regionId);
        if (!reg) return false;
        const pt = projection(a.position || reg.centroid);
        if (!pt) return false;
        const sx = pt[0] * t.k + t.x;
        const sy = pt[1] * t.k + t.y;
        return sx >= x1 && sx <= x2 && sy >= y1 && sy <= y2;
      }).map(a => a.id);

      if (picked.length) {
        game.selectedArmyIds = picked;
        updateInspector();
        renderArmiesAndBattles();
      }
    }
  });

  function issueMoveOrderToPoint(targetReg, targetGeo) {
    if (!game.started) { showDiplomaticToast('Oyun başlamadan ordu hareket ettiremezsin.'); return false; }
    if (!game.selectedArmyIds.length || !profile.nationId || !targetReg || !Array.isArray(targetGeo)) return false;
    const ids = []; let lockedN = 0, passiveN = 0, reason = null;
    game.selectedArmyIds.forEach(aid => {
      const army = game.armies.find(a => a.id === aid && ownsArmy(a));
      if (army && isLocked(army)) { lockedN++; return; }
      if (army && !army.inBattle) {
        if ((Number(army.morale) || 0) < 25 && !targetReg.sea && targetReg.owner !== army.nationId && areAtWar(army.nationId, targetReg.owner)) { passiveN++; return; }
        const err = startMove(army, targetReg, targetGeo, Number(game.armyMoveDays || 3), true);
        if (err) reason = err; else ids.push(army.id);
      }
    });
    if (ids.length) {
      showDiplomaticToast(reason || `🚶 ${ids.length} ordu ${targetReg.name} eyaletine ilerliyor.`);
      renderArmiesAndBattles();
      return true;
    }
    showDiplomaticToast(passiveN ? '😞 Moral çok düşük (%25 altı): ordu saldırıya geçmiyor, önce toparlansın.' : reason || (lockedN ? '⚔️ Savaşta olan ordular savaş bitene kadar ayrılamaz.' : 'Hareket edebilecek seçili ordun yok.'));
    return false;
  }

  function handleRegionClick(reg) {
    if (game.editor) return editorSelect(reg);
    game.multiSel = false;
    if (game.peaceModalTarget) {
      togglePeaceBrushRegion(reg);
      return;
    }
    game.selectedRegionId = reg.id;
    if (game.buildType && !reg.sea) buildHere(reg, game.buildType);
    updateInspector();
    renderMap();
  }

  function updateInspector() {
    syncMobileBar();
    renderMoonPanel();
    const panel = document.getElementById('side-inspector');
    const reg = game.regions.find(r => r.id === game.selectedRegionId);
    if (!reg && !game.selectedArmyIds.length) {
      panel.classList.add('hidden');
      panel.classList.remove('diplomacy-inspector');
      return;
    }
    panel.classList.remove('hidden');
    panel.classList.toggle('diplomacy-inspector', game.mapMode === 'diplomacy');

    if (reg && reg.sea) {
      ['insp-own-controls', 'insp-foreign-controls', 'insp-claim-box', 'insp-diplomacy-stats'].forEach(i => document.getElementById(i).classList.add('hidden'));
      document.getElementById('insp-flag').textContent = '🌊';
      document.getElementById('insp-nation-name').textContent = 'Uluslararası Sular';
      document.getElementById('insp-region-name').textContent = reg.name + ' • herkes girebilir';
    }
    if (reg && !reg.sea) {
      const nat = game.nations[reg.owner] || { id: reg.owner, name: reg.owner, flag: '🏳️', flagSvg: '', population: 1, tech: 20, gold: 100 };
      document.getElementById('insp-flag').innerHTML = nat.flagSvg ? `<img src="${nat.flagSvg}" alt="${nat.name} bayrağı" style="width:30px;height:20px;object-fit:contain;display:inline-block;vertical-align:middle">` : nat.flag;
      document.getElementById('insp-nation-name').textContent = nat.name + (nat.leader ? ' • ' + nat.leader : '') + (nat.ideology ? ' (' + nat.ideology + ')' : '');
      let regExtra = `${reg.stars || 2} ⭐`;
      if (reg.fortLvl > 0) regExtra += ` • 🏰${reg.fortLvl}`;
      if (reg.occupyProgress > 0 && reg.occupyBy) {
        const need = ((reg.fortLvl || 0) > 0 ? 6 : 3);
        regExtra += ` • ⚔ İşgal ${reg.occupyProgress}/${need}`;
      }
      document.getElementById('insp-region-name').textContent = `Eyalet: ${reg.name} (${regExtra})`;
      const dipStats = document.getElementById('insp-diplomacy-stats');
      dipStats.classList.toggle('hidden', game.mapMode !== 'diplomacy');
      if (game.mapMode === 'diplomacy') {
        const economy = game.regions.filter(r => r.owner === nat.id).reduce((sum, r) => sum + r.ecoLvl * 45, 50);
        document.getElementById('insp-country-economy').textContent = kfmt(nat.gold || economy) + ' 💰';
        document.getElementById('insp-country-population').textContent = (nat.population || 1) + ' Mn';
        { const hh = document.getElementById('insp-country-happiness'); if (hh) { const hv = Math.round(Number(nat.happiness) || 55); hh.textContent = hv + '%'; hh.className = hv < 10 ? 'text-rose-400' : (hv < 35 ? 'text-orange-300' : 'text-pink-300'); } }
        document.getElementById('insp-country-tech').textContent = `${Math.round(nat.tech || 20)} / 1000`;
      }

      const claimBox = document.getElementById('insp-claim-box');
      const takenByOther = Object.values(game.players).some(p => p.nationId === nat.id && p.id !== profile.id);
      if (!profile.nationId && !takenByOther && (!game.started || game.speed === 0)) {
        claimBox.classList.remove('hidden');
      } else {
        claimBox.classList.add('hidden');
      }

      if (profile.nationId && reg.owner === profile.nationId) {
        document.getElementById('insp-own-controls').classList.remove('hidden');
        document.getElementById('insp-foreign-controls').classList.add('hidden');
        document.getElementById('insp-eco-lvl').textContent = reg.ecoLvl;
        document.getElementById('insp-sci-lvl').textContent = reg.academies || 0;
        { const b = document.getElementById('btn-invest-eco'); const iv = reg.invest; const pct = iv ? Math.round(iv.progress * 100) : 0;
          if (b) b.innerHTML = investBtnHtml(reg); }
        document.getElementById('insp-fort-lvl').textContent = reg.fortLvl || 0;
        { const nb = document.getElementById('btn-make-nuke'); if (nb) { nb.classList.toggle('hidden', !reg.nukePlant); nb.textContent = `☢️ Atom Üret (100k💰) • stok: ${(myNat() && myNat().nukes) || 0}`; } }
        refreshGiftTargets();
        const fortBtn = document.getElementById('btn-build-fort');
        if (fortBtn) {
          fortBtn.disabled = (reg.fortLvl || 0) >= 3;
          fortBtn.textContent = (reg.fortLvl || 0) >= 3 ? '🏰 Maksimum Kale (Sv.3)' : `🏯 Kale İnşa / Yükselt (${fortCost(nat)}💰) → Sv.${(reg.fortLvl||0)+1}`;
        }
      } else if (profile.nationId && reg.owner !== profile.nationId) {
        document.getElementById('insp-own-controls').classList.add('hidden');
        document.getElementById('insp-foreign-controls').classList.remove('hidden');
        const rel = getRelation(profile.nationId, reg.owner);
        document.getElementById('insp-relation-val').textContent = (rel > 0 ? '+' : '') + rel;
        document.getElementById('btn-annex-vassal').classList.toggle('hidden', !isVassalOf(reg.owner, profile.nationId));
        { const nb = document.getElementById('btn-nuke-strike'); const me = myNat(); if (nb) { nb.classList.toggle('hidden', !(me && areAtWar(me.id, reg.owner) && (Number(me.nukes) || 0) > 0)); nb.textContent = `☢️ Atom At (stok ${(me && me.nukes) || 0})`; } }
      } else {
        document.getElementById('insp-own-controls').classList.add('hidden');
        document.getElementById('insp-foreign-controls').classList.add('hidden');
      }
    }

    const armyBox = document.getElementById('insp-army-controls');
    if (game.selectedArmyIds.length > 0) {
      armyBox.classList.remove('hidden');
      const selected = game.armies.filter(a => game.selectedArmyIds.includes(a.id));
      const totalStr = selected.reduce((s, a) => s + a.count, 0);
      const avgMorale = selected.length ? Math.round(selected.reduce((s, a) => s + a.morale, 0) / selected.length) : 100;
      document.getElementById('insp-army-count').textContent = selected.length;
      document.getElementById('insp-army-morale').textContent = avgMorale + '%' + (selected.some(a => a.deep) ? ' ‼️ ikmal kesik' : '') + (selected.some(a => (a.lowDays || 0) >= 30) ? ' ⚠️ isyana yakın' : '');
      document.getElementById('insp-army-strength').textContent = Math.round(totalStr * 10) / 10;
    } else {
      armyBox.classList.add('hidden');
      game.armyMoveMode = false;
    }
  }

  function feedPush(el, ttl) {
    const box = document.getElementById('diplo-alert-container');
    box.appendChild(el);
    const kids = [...box.children];
    let extra = kids.length - 6;
    for (const k of kids) { if (extra <= 0) break; if (!k.querySelector('button') && k.tagName !== 'BUTTON') { k.remove(); extra--; } }
    if (ttl) setTimeout(() => { if (!el.isConnected) return; el.classList.add('toast-out'); setTimeout(() => el.remove(), 320); }, ttl);
  }
  function showDiplomaticToast(text) {
    const el = document.createElement('div');
    el.className = 'diplomatic-toast glass px-3 py-2 rounded-xl border border-amber-400/70 text-xs font-bold text-amber-200 shadow-xl';
    el.textContent = text;
    feedPush(el, 4800);
  }
  function showEventItem(text) {
    if (!text) return;
    const el = document.createElement('div');
    el.className = 'diplomatic-toast glass px-3 py-2 rounded-xl border border-sky-400/60 border-l-4 text-xs font-semibold text-slate-100 shadow-xl';
    el.textContent = String(text).slice(0, 220);
    feedPush(el, 9000);
  }

  function hasPlayer(nid) { return Object.values(game.players).some(p => p && p.nationId === nid); }
  function propose(kind, to, extra = {}) {
    const me = profile.nationId;
    if (!me || !to) return false;
    if (!hasPlayer(to)) { botRespond(kind, me, to, extra); return true; }
    game.pending = game.pending || {};
    const key = kind + '>' + to;
    if (game.pending[key] && Date.now() - game.pending[key] < 90000) { showDiplomaticToast('⏳ Bu teklife hâlâ cevap bekleniyor.'); return false; }
    game.pending[key] = Date.now();
    broadcastAction({ type: 'PROPOSAL', pid: 'pr_' + Date.now().toString(36), kind, from: me, to, ...extra });
    showDiplomaticToast(`📨 Teklif gönderildi: ${game.nations[to]?.name || to} cevap verecek…`);
    return true;
  }
  function applyTrade(a, b) {
    const n = game.nations[a];
    if (n && n.gold >= 1600) { n.gold -= 1600; n.sci = (n.sci || 0) + 60; }
    setRelation(a, b, getRelation(a, b) + 8);
    updateTopHUD();
  }
  function respondProposal(msg, ok) {
    if (msg.kind === 'pactinvite' || msg.kind === 'ultimatum') return respondV17(msg, ok);
    const a = msg.from, b = msg.to;
    if (ok) {
      if (msg.kind === 'ally') { game.allies[relKey(a, b)] = true; broadcastAction({ type: 'ALLY', a, b }); }
      else if (msg.kind === 'access') { game.access[`${a}->${b}`] = true; broadcastAction({ type: 'ACCESS', from: a, to: b }); }
      else if (msg.kind === 'trade') { applyTrade(a, b); broadcastAction({ type: 'TRADE_DONE', from: a, to: b }); }
      else if (msg.kind === 'invite') { setRelation(a, b, getRelation(a, b) + 10); broadcastAction({ type: 'RELATION', a, b, value: getRelation(a, b) }); }
      else if (msg.kind === 'peace') { endWarBetween(a, b); broadcastAction({ type: 'PEACE_END', a, b }); }
      renderMap(); updateInspector(); updateTopHUD(); updateActiveWarsHUD();
    }
    broadcastAction({ type: 'PROPOSAL_REPLY', kind: msg.kind, from: a, to: b, accepted: !!ok });
    if (!game._botResp) showDiplomaticToast(ok ? '✅ Teklifi kabul ettin.' : '❌ Teklifi reddettin.');
  }
  function showProposal(text, cb) {
    const box = document.getElementById('diplo-alert-container');
    const el = document.createElement('div');
    el.className = 'diplomatic-toast glass px-3 py-2.5 rounded-xl border border-indigo-400 text-xs text-indigo-50 shadow-xl pointer-events-auto max-w-[92vw]';
    const p = document.createElement('div'); p.className = 'font-bold mb-2'; p.textContent = text;
    const row = document.createElement('div'); row.className = 'flex gap-2';
    const mk = (label, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'flex-1 py-1.5 rounded-lg font-bold text-white ' + cls; b.textContent = label; return b; };
    const yes = mk('✅ Kabul', 'bg-emerald-600 hover:bg-emerald-500'), no = mk('❌ Reddet', 'bg-rose-700 hover:bg-rose-600');
    const done = v => { if (!el.isConnected) return; el.remove(); cb(v); };
    yes.onclick = () => done(true); no.onclick = () => done(false);
    row.append(yes, no); el.append(p, row); feedPush(el);
    setTimeout(() => done(false), 90000);
  }

  function announce(text) {
    if (!game.isHost || !mqttClient || !mqttClient.connected) return;
    mqttClient.publish(`msz_world_rp_1939/${game.roomCode}/event`, JSON.stringify({ text, t: Date.now() }));
  }

  function showInviteNotification(fromNat) {
    if (!fromNat) return;
    const box = document.getElementById('diplo-alert-container');
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'diplomatic-toast glass px-4 py-3 rounded-xl border border-indigo-400 text-xs font-bold text-indigo-100 shadow-xl pointer-events-auto cursor-pointer hover:bg-indigo-900/90';
    el.textContent = `🏛️ ${fromNat.flag} ${fromNat.name} sizi başkentine davet etti • Görmek için tıkla`;
    el.onclick = () => { el.remove(); showDiplomaticToast(`${fromNat.name} heyeti başkentine davet etti.`); };
    box.appendChild(el);
  }

  document.getElementById('btn-claim-nation').onclick = () => {
    if (game.started && game.speed > 0) return showDiplomaticToast('Oyun devam ederken ülke seçilemez; oda sahibi oyunu durdurmalı.');
    const reg = game.regions.find(r => r.id === game.selectedRegionId);
    if (!reg) return;
    const takenBy = Object.values(game.players).find(p => p && p.id !== profile.id && p.nationId === reg.owner);
    if (takenBy) return showDiplomaticToast(`❌ ${game.nations[reg.owner]?.name || reg.owner} zaten ${takenBy.name} tarafından oynanıyor.`);
    if (profile.nationId !== reg.owner && profile.ready) {
      profile.ready = false;
      const rb = document.getElementById('btn-toggle-ready');
      rb.textContent = '✓ Hazır Ver';
      rb.className = 'w-full py-1.5 rounded-lg text-white font-bold transition bg-emerald-600 hover:bg-emerald-500';
    }
    profile.nationId = reg.owner;
    const nat = game.nations[profile.nationId];
    document.getElementById('hud-nation-badge').textContent = `${nat.flag} ${nat.name}`;
    document.getElementById('hud-resources').classList.remove('hidden');
    updateTopHUD();
    updateInspector();
    updateActiveWarsHUD();
    broadcastPresence();
  };

  document.getElementById('btn-invest-eco').onclick = () => {
    if (!game.started) return showDiplomaticToast('Yatırım için oyunun başlamasını bekle.');
    const reg = game.regions.find(r => r.id === game.selectedRegionId);
    const nat = game.nations[profile.nationId];
    if (!reg || !nat || reg.owner !== nat.id) return;
    if (nat.gold < 1000) return showDiplomaticToast('Yetersiz altın (1000💰 gerekli).');
    nat.gold -= 1000;
    startOrQueueInvest(nat, reg);
    updateTopHUD(); updateInspector();
    broadcastAction({ type: 'INVEST', regId: reg.id, nationId: nat.id });
  };

  document.getElementById('btn-recruit-army').onclick = () => {
    if (!game.started) return showDiplomaticToast('Asker basmak için oyunun başlamasını bekle.');
    const reg = game.regions.find(r => r.id === game.selectedRegionId);
    const nat = game.nations[profile.nationId];
    if (!reg || !nat || nat.gold < 5000 || nat.mp < 160) return showDiplomaticToast('Asker basmak için 5000💰 ve 160👥 gerekli.');
    nat.gold -= 5000; nat.mp -= 160;
    const armyId = 'A_' + profile.id.slice(0,6) + '_' + Date.now().toString(36);
    spawnArmy(nat.id, reg.id, 3, armyId);
    if (armyUnits(nat.id) > armyCapUnits(nat.id)) showDiplomaticToast(`⚠️ Nüfus sınırı (${armyCapUnits(nat.id)} birim) aşıldı! Ordu maaşı fırlar, hazine artıya geçemez.`);
    updateTopHUD(); renderArmiesAndBattles();
    broadcastAction({ type: 'RECRUIT', regId: reg.id, nationId: nat.id, count: 3, armyId });
  };

  document.getElementById('btn-build-fort').onclick = () => {
    buildHere(game.regions.find(r => r.id === game.selectedRegionId), 'fort');
  };

  document.getElementById('btn-army-move-mode').onclick = () => {
    if (!game.selectedArmyIds.length) return showDiplomaticToast('Önce kendi ordunu seç.');
    game.armyMoveMode = !game.armyMoveMode;
    const b = document.getElementById('btn-army-move-mode');
    b.textContent = game.armyMoveMode ? '📍 Hareket Et: AÇIK — hedefe sağ tıkla / dokun' : '📍 Hareket Et: Kapalı';
    b.classList.toggle('bg-emerald-600', game.armyMoveMode);
    b.classList.toggle('bg-amber-600', !game.armyMoveMode);
    showDiplomaticToast(game.armyMoveMode ? 'Hareket modu açık. Hedef eyalete sağ tıkla (mobilde dokun).' : 'Hareket modu kapatıldı.');
  };
  document.getElementById('army-move-speed').onchange = e => { game.armyMoveDays = Number(e.target.value) || 3; };

  document.getElementById('btn-partial-disband-army').onclick = () => {
    if (!game.started) return showDiplomaticToast('Oyun başlamadan ordu yönetilemez.');
    const selected = game.armies.filter(a => game.selectedArmyIds.includes(a.id) && ownsArmy(a));
    if (!selected.length) return;
    const total = selected.reduce((sum,a)=>sum+a.count,0);
    if (selected.some(isLocked)) return showDiplomaticToast('Savaştaki ordular terhis edilemez.');
    const raw = prompt(`Kaç birlik terhis edilsin? Seçili orduların toplamı: ${total}`);
    if (raw === null) return;
    const amount = Math.floor(Number(raw));
    if (!Number.isFinite(amount) || amount < 1 || amount >= total) return showDiplomaticToast(`1 ile ${Math.max(1,total-1)} arasında sayı gir.`);
    let left = amount;
    const changed = [];
    for (const army of selected) {
      if (left <= 0) break;
      const take = Math.min(left, Math.max(0, army.count - 1));
      if (take > 0) { army.count -= take; left -= take; changed.push({id:army.id,count:army.count}); }
    }
    const removed = amount - left;
    broadcastAction({type:'PARTIAL_DISBAND', changes:changed});
    updateInspector(); renderArmiesAndBattles(); updateTopHUD();
    showDiplomaticToast(`${removed} birlik terhis edildi.`);
  };

  document.getElementById('btn-disband-army').onclick = () => {
    if (!game.started) return showDiplomaticToast('Oyun başlamadan ordu yönetilemez.');
    if (!game.selectedArmyIds.length) return;
    if (game.selectedArmyIds.some(id => { const x = game.armies.find(y => y.id === id); return x && isLocked(x); })) return showDiplomaticToast('Savaştaki ordular terhis edilemez.');
    game.armies = game.armies.filter(a => !game.selectedArmyIds.includes(a.id));
    broadcastAction({ type: 'DISBAND', armyIds: game.selectedArmyIds });
    game.selectedArmyIds = [];
    updateInspector(); renderArmiesAndBattles();
  };

  document.getElementById('btn-merge-army').onclick = () => {
    if (!game.started) return showDiplomaticToast('Oyun başlamadan ordu yönetilemez.');
    if (game.selectedArmyIds.length < 2) {
      showDiplomaticToast('Birleştirmek için en az 2 ordu seçmelisin.');
      return;
    }
    const selected = game.armies.filter(a => game.selectedArmyIds.includes(a.id) && ownsArmy(a));
    if (selected.length < 2) return;
    const regionId = selected[0].regionId;
    if (!selected.every(a => a.regionId === regionId && !a.inBattle && !isLocked(a))) {
      showDiplomaticToast('Sadece aynı eyaletteki ve savaşta olmayan ordular birleştirilebilir.');
      return;
    }
    const total = selected.reduce((s, a) => s + a.count, 0);
    const avgMorale = Math.round(selected.reduce((s, a) => s + a.morale, 0) / selected.length);
    const keeper = selected[0];
    keeper.count = total;
    keeper.morale = avgMorale;
    const removeIds = selected.slice(1).map(a => a.id);
    game.armies = game.armies.filter(a => !removeIds.includes(a.id));
    game.selectedArmyIds = [keeper.id];
    broadcastAction({ type: 'MERGE_ARMIES', keepId: keeper.id, removeIds, total, morale: avgMorale });
    updateInspector();
    renderArmiesAndBattles();
    showDiplomaticToast(`🔗 ${selected.length} ordu birleştirildi → ${total} güç`);
  };

  document.getElementById('btn-split-army').onclick = () => {
    if (!game.started) return showDiplomaticToast('Oyun başlamadan ordu yönetilemez.');
    if (game.selectedArmyIds.length !== 1) {
      showDiplomaticToast('Bölmek için tek bir ordu seç.');
      return;
    }
    const army = game.armies.find(a => a.id === game.selectedArmyIds[0]);
    if (!army || army.count < 2 || army.inBattle || isLocked(army)) {
      showDiplomaticToast('En az 2 gücü olan ve savaşta olmayan ordu bölünebilir.');
      return;
    }
    const half = Math.floor(army.count / 2);
    army.count -= half;
    const newArmy = spawnArmy(army.nationId, army.regionId, half);
    if (newArmy) {
      newArmy.morale = army.morale;
      newArmy.position = army.position.slice();
      game.selectedArmyIds = [army.id, newArmy.id];
      broadcastAction({ type: 'SPLIT_ARMY', originalId: army.id, newCount: half, newId: newArmy.id });
      updateInspector();
      renderArmiesAndBattles();
      showDiplomaticToast(`✂️ Ordu bölündü: ${army.count} + ${half}`);
    }
  };

  function getTargetForeignNation() {
    const reg = game.regions.find(r => r.id === game.selectedRegionId);
    return reg ? reg.owner : null;
  }

  document.getElementById('btn-diplo-improve').onclick = () => {
    const target = getTargetForeignNation();
    const me = game.nations[profile.nationId];
    if (!target || !me || me.dp < 5) return;
    me.dp -= 5;
    setRelation(me.id, target, getRelation(me.id, target) + 15);
    updateTopHUD(); updateInspector(); renderMap();
    broadcastAction({type:'RELATION',a:me.id,b:target,value:getRelation(me.id,target)});
  };

  document.getElementById('btn-diplo-insult').onclick = () => {
    const target = getTargetForeignNation();
    const me = game.nations[profile.nationId];
    if (!target || !me || me.dp < 5) return;
    me.dp -= 5;
    setRelation(me.id, target, getRelation(me.id, target) - 25);
    updateTopHUD(); updateInspector(); renderMap();
    broadcastAction({type:'RELATION',a:me.id,b:target,value:getRelation(me.id,target)});
  };

  document.getElementById('btn-diplo-invite').onclick = () => {
    const target = getTargetForeignNation();
    const me = game.nations[profile.nationId];
    if (!target || !me) return;
    propose('invite', target); return;
    setRelation(me.id, target, getRelation(me.id, target) + 10);
    broadcastAction({type:'RELATION',a:me.id,b:target,value:getRelation(me.id,target)});
    showDiplomaticToast(`🏛️ ${me.flag} ${me.name}, ${game.nations[target]?.name || target} heyetini başkentine davet etti!`);
    broadcastAction({ type: 'CAPITAL_INVITE', from: me.id, to: target });
    updateInspector();
  };

  document.getElementById('btn-diplo-ally').onclick = () => {
    const target = getTargetForeignNation();
    const me = game.nations[profile.nationId];
    if (!target || !me || getRelation(me.id, target) < 30) return toast('İttifak için en az +30 ilişki gerekir!');
    if (areAllies(me.id, target)) return showDiplomaticToast('Zaten müttefiksiniz.');
    propose('ally', target); return;
    game.allies[relKey(me.id, target)] = true;
    broadcastAction({type:'ALLY',a:me.id,b:target});
    renderMap();
  };

  document.getElementById('btn-diplo-access').onclick = () => {
    const target = getTargetForeignNation();
    const me = game.nations[profile.nationId];
    if (!target || !me || getRelation(me.id, target) < 10) return toast('Askeri erişim için en az +10 ilişki gerekir!');
    if (hasAccess(me.id, target)) return showDiplomaticToast('Zaten askeri erişimin var.');
    propose('access', target); return;
    game.access[`${me.id}->${target}`] = true;
    broadcastAction({type:'ACCESS',from:me.id,to:target});
    showDiplomaticToast(`🥾 ${game.nations[target]?.name || target} ordularınıza askeri geçiş izni verdi.`);
    renderMap();
  };

  document.getElementById('btn-diplo-trade').onclick = () => {
    const target = getTargetForeignNation();
    const me = game.nations[profile.nationId];
    if (!target || !me || me.gold < 1600) return;
    propose('trade', target); return;
    me.gold -= 1600;
    me.sci += 60;
    setRelation(me.id, target, getRelation(me.id, target) + 8);
    updateTopHUD();
    showDiplomaticToast(`🔬 ${game.nations[target]?.name || target} ile teknoloji takası yapıldı (+60 Araştırma).`);
  };

  document.getElementById('btn-diplo-break').onclick = () => {
    const t = getTargetForeignNation(), me = game.nations[profile.nationId];
    if (!t || !me) return;
    if (!areAllies(me.id, t)) return showDiplomaticToast('Bu ülkeyle müttefik değilsin.');
    delete game.allies[relKey(me.id, t)];
    setRelation(me.id, t, getRelation(me.id, t) - 20);
    broadcastAction({ type: 'ALLY_BREAK', a: me.id, b: t });
    showDiplomaticToast('💔 İttifak bozuldu.');
    updateInspector(); renderMap();
  };
  document.getElementById('btn-diplo-revoke').onclick = () => {
    const t = getTargetForeignNation(), me = game.nations[profile.nationId];
    if (!t || !me) return;
    if (!hasAccess(t, me.id)) return showDiplomaticToast('Bu ülkenin senin topraklarında erişimi yok.');
    delete game.access[`${t}->${me.id}`];
    broadcastAction({ type: 'ACCESS_REVOKE', from: t, to: me.id });
    showDiplomaticToast('🚫 Erişim kaldırıldı.');
    updateInspector(); renderMap();
  };
  document.getElementById('btn-peace-offer').onclick = () => {
    const enemy = game.peaceModalTarget;
    if (!enemy) return;
    
    propose('peace', enemy);
  };

  function sendBotArmiesToBattle(attackerId, defenderId) {
    if (!game.isHost || !game.started || !attackerId || !defenderId) return;
    const defenderHasPlayer = Object.values(game.players).some(p => p && p.nationId === defenderId);
    if (defenderHasPlayer) return;
    const enemyArmies = game.armies.filter(a => a.nationId === attackerId && !a.inBattle);
    if (!enemyArmies.length) return;
    let botArmies = game.armies.filter(a => a.nationId === defenderId && !a.inBattle);
    if (!botArmies.length) {
      const home = game.regions.find(r => r.owner === defenderId);
      if (home) {
        const created = spawnArmy(defenderId, home.id, 3);
        if (created) botArmies = [created];
      }
    }
    botArmies.forEach((botArmy, index) => {
      const botPos = Array.isArray(botArmy.position) ? botArmy.position : (game.regions.find(r=>r.id===botArmy.regionId)?.centroid || [0,0]);
      const targetArmy = enemyArmies.slice().sort((a,b) => {
        const pa = Array.isArray(a.position) ? a.position : (game.regions.find(r=>r.id===a.regionId)?.centroid || [0,0]);
        const pb = Array.isArray(b.position) ? b.position : (game.regions.find(r=>r.id===b.regionId)?.centroid || [0,0]);
        return d3.geoDistance(botPos, pa) - d3.geoDistance(botPos, pb);
      })[0];
      if (!targetArmy) return;
      const targetRegion = game.regions.find(r => r.id === targetArmy.regionId);
      if (!targetRegion) return;
      const targetPos = Array.isArray(targetArmy.position) ? targetArmy.position.slice() : targetRegion.centroid.slice();
      startMove(botArmy, targetRegion, targetPos, 1.5 + Math.min(index, 2) * 0.25, false);
    });
    renderArmiesAndBattles();
    publishWorldSnapshot();
    showDiplomaticToast(`🤖 ${game.nations[defenderId]?.name || defenderId} ordularını sana karşı harekete geçirdi!`);
  }

  document.getElementById('btn-diplo-war').onclick = () => {
    const target = getTargetForeignNation();
    const me = game.nations[profile.nationId];
    if (!target || !me) return;
    if (truceActive(me.id, target)) return showDiplomaticToast('⏳ Barıştan sonra 30 gün saldıramazsın.');
    if ((game.nonAgg || {})[relKey(me.id, target)]) return showDiplomaticToast('🤝 Saldırmazlık paktınız var: savaş ilan edilemez.');
    if (getRelation(me.id, target) > -30) {
      return toast('Savaş ilan etmek için ilişkinin -30 veya altında olması gerekiyor! Önce hakaret et.');
    }
    if (!areAtWar(me.id, target)) {
      delete game.allies[relKey(me.id, target)]; delete game.access[`${me.id}->${target}`]; delete game.access[`${target}->${me.id}`];
      game.wars.push({ id: 'W_' + Date.now(), attacker: me.id, defender: target, score: 0 });
      showDiplomaticToast(`⚔️ SAVAŞ İLANI: ${me.flag} ${me.name} ➔ ${game.nations[target]?.flag || ''} ${game.nations[target]?.name || target}`);
      broadcastAction({ type: 'DECLARE_WAR', attacker: me.id, defender: target });
      applyGuarantees(me.id, target);
      if (game.isHost) { sendBotArmiesToBattle(me.id, target); announce(`⚔️ ${me.name}, ${game.nations[target]?.name || target} ülkesine savaş ilan etti!`); }
      updateActiveWarsHUD();
      renderMap();
    }
  };

  function updateActiveWarsHUD() {
    const container = document.getElementById('active-wars-hud');
    container.innerHTML = '';
    if (!profile.nationId) return;

    const myWars = game.wars.filter(w => w.attacker === profile.nationId || w.defender === profile.nationId);
    myWars.forEach(w => {
      const enemyId = w.attacker === profile.nationId ? w.defender : w.attacker;
      const enemy = game.nations[enemyId] || { flag: '🏳️', name: enemyId };
      const score = calcWarScore(profile.nationId, enemyId);

      const btn = document.createElement('button');
      btn.className = 'glass px-3 py-2 rounded-xl border border-rose-500/60 hover:border-amber-400 flex items-center gap-2.5 text-xs shadow-lg transition';
      btn.innerHTML = `
        <span class="text-lg">${enemy.flag}</span>
        <div class="text-left">
          <div class="font-bold text-white leading-tight">${enemy.name}</div>
          <div class="text-sm text-emerald-300 font-extrabold">⚔️ Savaş %${score} • Barış Masası</div>
        </div>
      `;
      btn.onclick = () => openPeaceModal(enemyId);
      container.appendChild(btn);
    });
  }

  function calcWarScore(meId, enemyId) {
    const enemyRegs = game.regions.filter(r => r.coreOwner === enemyId || r.owner === enemyId);
    if (!enemyRegs.length) return 50;
    // v3.1: başkent tek başına %10'luk skor; kalan eyaletler %90'ı paylaşır
    const isCap = r => r.isCenter && r.coreOwner === enemyId;
    const caps = enemyRegs.filter(isCap), rest = enemyRegs.filter(r => !isCap(r));
    const capShare = caps.length ? caps.filter(r => r.owner === meId).length / caps.length : 0;
    const restShare = rest.length ? rest.filter(r => r.owner === meId).length / rest.length : 0;
    if (!caps.length) return Math.min(100, Math.round(restShare * 100));
    if (!rest.length) return Math.min(100, Math.round(capShare * 100));
    return Math.min(100, Math.max(0, Math.round(restShare * 90 + capShare * 10)));
  }

  // Düşmanın toplam yıldızının en fazla %25'i (üstünlüğe göre ölçeklenir); her zaman en az 1 eyalet alınabilir
  function getPeaceStarBudget(score, enemyId = game.peaceModalTarget) {
    const regs = game.regions.filter(r => !r.sea && r.coreOwner === enemyId);
    if (!regs.length) return 1;
    const total = regs.reduce((t, r) => t + (r.stars || 2), 0);
    const minCost = Math.min(...regs.map(r => r.stars || 2));
    const cap = Math.floor(total * peaceFrac(profile.nationId, enemyId));
    const scaled = Math.floor(cap * Math.min(1, Math.max(0.3, score / 50)));
    return Math.max(minCost, scaled);
  }

  function refreshPeaceModalUI() {
    if (!game.peaceModalTarget) return;
    const enemy = game.nations[game.peaceModalTarget] || { flag: '🏳️', name: game.peaceModalTarget };
    const score = calcWarScore(profile.nationId, game.peaceModalTarget);
    const totalStars = getPeaceStarBudget(score);

    let usedStars = 0;
    const names = [];
    game.peaceSelectedRegions.forEach(rid => {
      const r = game.regions.find(x => x.id === rid);
      if (r) {
        usedStars += (r.stars || 2);
        names.push(`${r.name} (${r.stars || 2}⭐)`);
      }
    });

    document.getElementById('peace-enemy-flag').textContent = enemy.flag;
    document.getElementById('peace-enemy-name').textContent = enemy.name;
    document.getElementById('peace-war-score').textContent = `%${score}`;
    document.getElementById('peace-stars').textContent = `${Math.max(0, totalStars - usedStars)} ⭐`;
    document.getElementById('peace-selected-stars').textContent = `${usedStars} ⭐`;
    document.getElementById('peace-selected-count').textContent = game.peaceSelectedRegions.size;

    document.getElementById('peace-selected-list').textContent = names.length
      ? `Seçili Eyaletler: ${names.join(', ')}`
      : 'Seçili eyalet yok — haritadan düşman eyaletlerine tıkla veya sürükle.';

    const forceMode = score >= 70;
    document.getElementById('btn-white-peace').disabled = score < 10 && !forceMode;
    document.getElementById('btn-peace-gold').disabled = score < 25 && !forceMode;
    document.getElementById('btn-peace-vassal').disabled = (score < 50 && !forceMode) || !canVassal(profile.nationId, game.peaceModalTarget);
    document.getElementById('btn-peace-annex').disabled = game.peaceSelectedRegions.size === 0 && !forceMode;
    if (forceMode) {
      document.getElementById('btn-peace-annex').disabled = false; // 70+ istediğin anlaşmayı dayatabilirsin
    }
  }

  function openPeaceModal(enemyId) {
    game.peaceModalTarget = enemyId;
    game.peaceSelectedRegions.clear();
    refreshPeaceModalUI();
    document.getElementById('peace-modal').classList.remove('hidden');
    renderMap();
  }

  function togglePeaceBrushRegion(reg) {
    if (!game.peaceModalTarget || !reg) return;
    const isEnemyProvince = reg.owner === game.peaceModalTarget || reg.coreOwner === game.peaceModalTarget;
    if (!isEnemyProvince) {
      showDiplomaticToast('Sadece savaşta olduğun düşmanın eyaletlerini seçebilirsin.');
      return;
    }

    const score = calcWarScore(profile.nationId, game.peaceModalTarget);
    const maxStars = getPeaceStarBudget(score);
    const cost = reg.stars || 2;

    if (game.peaceSelectedRegions.has(reg.id)) {
      game.peaceSelectedRegions.delete(reg.id);
    } else {
      let used = 0;
      game.peaceSelectedRegions.forEach(rid => {
        const r = game.regions.find(x => x.id === rid);
        used += (r ? (r.stars || 2) : 2);
      });
      if (used + cost > maxStars) {
        showDiplomaticToast(`Yetersiz yıldız bütçesi! (${reg.name}: ${cost}⭐)`);
        return;
      }
      game.peaceSelectedRegions.add(reg.id);
    }

    refreshPeaceModalUI();
    renderMap();
  }

  function endWarBetween(a, b, annexedIds = []) {
    const annexedSet = new Set(annexedIds);
    if (game.wars.some(w => (w.attacker === a && w.defender === b) || (w.attacker === b && w.defender === a))) {
      game.truce = game.truce || {}; game.truce[relKey(a, b)] = game.date.getTime() + 30 * 86400000;
    }
    const hadWar = game.wars.some(w => (w.attacker === a && w.defender === b) || (w.attacker === b && w.defender === a));
    if (hadWar && game.isHost) announce(`🕊️ ${game.nations[a]?.name || a} ile ${game.nations[b]?.name || b} arasındaki savaş sona erdi.`);
    game.wars = game.wars.filter(w => !((w.attacker === a && w.defender === b) || (w.attacker === b && w.defender === a)));
    game.regions.forEach(r => {
      if (annexedSet.has(r.id)) return;
      if (r.coreOwner === b && r.owner === a) { r.owner = b; r.occupyProgress = 0; r.occupyBy = null; }
      else if (r.coreOwner === a && r.owner === b) { r.owner = a; r.occupyProgress = 0; r.occupyBy = null; }
    });
    if (game.peaceModalTarget === a || game.peaceModalTarget === b) {
      game.peaceModalTarget = null;
      game.peaceSelectedRegions.clear();
      document.getElementById('peace-modal').classList.add('hidden');
    }
    updateActiveWarsHUD();
    updateInspector();
    renderMap();
  }

  document.getElementById('btn-white-peace').onclick = () => {
    if (!game.peaceModalTarget) return;
    const enemyId = game.peaceModalTarget;
    endWarBetween(profile.nationId, enemyId);
    broadcastAction({ type: 'PEACE_END', a: profile.nationId, b: enemyId });
    showDiplomaticToast('🏳️ Beyaz Barış imzalandı, sınırlar korundu.');
  };

  document.getElementById('btn-peace-gold').onclick = () => {
    if (!game.peaceModalTarget) return;
    const me = game.nations[profile.nationId];
    const enemy = game.nations[game.peaceModalTarget];
    const payAmt = Math.min(1000, Math.max(0, enemy ? enemy.gold : 0));
    if (me) me.gold += payAmt;
    if (enemy) enemy.gold = Math.max(0, enemy.gold - payAmt);
    const enemyId = game.peaceModalTarget;
    endWarBetween(profile.nationId, enemyId);
    broadcastAction({ type: 'PEACE_GOLD', a: profile.nationId, b: enemyId, amount: payAmt });
    updateTopHUD();
    showDiplomaticToast(`💰 ${enemy?.name || enemyId} ${payAmt} Altın savaş tazminatı ödedi!`);
  };

  document.getElementById('btn-peace-vassal').onclick = () => {
    if (!canVassal(profile.nationId, game.peaceModalTarget)) return showDiplomaticToast('Bu ülke çok güçlü: nüfusu en az yarısı kadar olmayan ülke vasal yapılamaz.');
    if (!game.peaceModalTarget) return;
    const score = calcWarScore(profile.nationId, game.peaceModalTarget);
    if (score < 50) {
      showDiplomaticToast('Vasal yapmak için en az %50 üstünlük gerekir.');
      return;
    }
    const meId = profile.nationId;
    const vassalId = game.peaceModalTarget;
    if (!game.vassals[meId]) game.vassals[meId] = new Set();
    game.vassals[meId].add(vassalId);
    game.regions.forEach(r => {
      if (r.coreOwner === vassalId) r.owner = vassalId;
    });
    endWarBetween(meId, vassalId);
    setRelation(meId, vassalId, 40);
    broadcastAction({ type: 'VASSALIZE', overlord: meId, vassal: vassalId });
    showDiplomaticToast(`👑 ${game.nations[vassalId]?.flag || ''} ${game.nations[vassalId]?.name || vassalId} artık senin vasalın!`);
  };

  document.getElementById('btn-peace-annex').onclick = () => {
    if (!game.peaceModalTarget || game.peaceSelectedRegions.size === 0) return;
    const enemyId = game.peaceModalTarget;
    const winnerId = profile.nationId;
    const annexed = [...game.peaceSelectedRegions];
    annexed.forEach(rid => {
      const r = game.regions.find(x => x.id === rid);
      if (r) {
        r.owner = winnerId;
        r.coreOwner = winnerId;
      }
    });
    endWarBetween(winnerId, enemyId, annexed);
    broadcastAction({ type: 'PEACE_ANNEX', winner: winnerId, loser: enemyId, regionIds: annexed });
    updateTopHUD();
    showDiplomaticToast(`🏴 Barış Antlaşması imzalandı: ${annexed.length} eyalet ilhak edildi!`);
  };

  document.getElementById('btn-close-peace').onclick = () => {
    game.peaceModalTarget = null;
    game.peaceSelectedRegions.clear();
    document.getElementById('peace-modal').classList.add('hidden');
    renderMap();
  };

  document.getElementById('btn-gov-modal').onclick = () => document.getElementById('gov-modal').classList.remove('hidden');
  document.getElementById('btn-close-gov').onclick = () => document.getElementById('gov-modal').classList.add('hidden');

  document.querySelectorAll('.tax-btn').forEach(btn => {
    btn.onclick = () => {
      if (!profile.nationId) return;
      const nn = game.nations[profile.nationId];
      if (nn && nn.taxLocked) return showDiplomaticToast('İsyan sonrası vergi kilitli: her zaman 0 gelir.');
      nn.tax = btn.dataset.tax;
      syncGovUI();
      updateTopHUD();
      broadcastAction({type:'SET_TAX', nationId:profile.nationId, value:btn.dataset.tax});
    };
  });

  document.querySelectorAll('.wage-btn').forEach(btn => {
    btn.onclick = () => {
      if (!profile.nationId) return;
      game.nations[profile.nationId].wage = btn.dataset.wage;
      
      
      broadcastAction({type:'SET_WAGE', nationId:profile.nationId, value:btn.dataset.wage});
    };
  });

  function syncSpeedButtonsUI(spd) {
    document.querySelectorAll('.speed-btn').forEach(b => {
      const active = Number(b.dataset.speed) === spd;
      b.className = 'speed-btn px-2 py-1 ' + (active ? (spd === 0 ? 'bg-rose-600 text-white font-bold' : 'bg-amber-500 text-slate-950 font-bold') : 'hover:bg-slate-800');
    });
  }

  function setGameSpeed(spd) {
    if (!game.started && spd > 0) return;
    game.speed = spd;
    syncSpeedButtonsUI(spd);
    if (tickTimer) clearInterval(tickTimer);
    if (spd > 0 && game.started && game.isHost) {
      const interval = Math.max(180, 1100 - spd * 190);
      tickTimer = setInterval(gameTick, interval);
    }
    if (game.isHost && game.started) publishWorldSnapshot();
  }

  document.querySelectorAll('.speed-btn').forEach(b => {
    b.onclick = () => {
      if (!game.isHost) return showDiplomaticToast('Oyun hızını yalnızca oda sahibi değiştirebilir.');
      setGameSpeed(Number(b.dataset.speed));
    };
  });

  // ===== v2.3 yardımcılar =====
  function researchMonthly(nat) {
    const acad = game.regions.filter(r => r.owner === nat.id).reduce((s, r) => s + (r.academies || 0), 0);
    return 50 + acad * 100 + (Number(nat.extraResearch) || 0);
  }
  function investBtnHtml(reg) {
    const iv = reg && reg.invest;
    if (!iv) return '+ Yatırım (1000💰)';
    const pct = Math.round((Number(iv.progress) || 0) * 100);
    const left = Math.max(0, Math.ceil((1 - (Number(iv.progress) || 0)) * (iv.days || 30)));
    return `+ Yatırım (1000💰) <b>x${iv.clicks}</b> • %${pct} • ${left} gün kaldı<div class="h-1.5 mt-1 rounded bg-slate-900 overflow-hidden"><div class="h-full bg-amber-300" style="width:${pct}%"></div></div>`;
  }
  function fortCost(nat) { return 1600 * Math.pow(2, Number(nat.fortBuilds) || 0); }
  function invDays(nat) { return Math.max(3, 30 - Math.floor(Math.max(0, (Number(nat.tech) || 20) - 20) / 10) * 3); }
  // Teknoloji: tam sayı seviye (20'den başlar) + bar (0-100). Bar dolunca seviye +1, bar sıfırlanır.
  function techTick(nat) {
    if (nat.tech === undefined || nat.tech === null) nat.tech = 20;
    if (nat.tech >= 1000) { nat.tech = 1000; nat.techProgress = 0; return; }
    nat.techProgress = (Number(nat.techProgress) || 0) + researchMonthly(nat) / 840; // 4x yavaş
    while (nat.techProgress >= 100 && nat.tech < 1000) { nat.techProgress -= 100; nat.tech = Math.round(nat.tech) + 1; }
    if (nat.tech >= 1000) { nat.tech = 1000; nat.techProgress = 0; }
  }
  function startOrQueueInvest(nat, reg) {
    if (!reg.invest || reg.invest.owner !== nat.id) reg.invest = { owner: nat.id, progress: 0, days: invDays(nat), remaining: 1, clicks: 1 };
    else { reg.invest.remaining++; reg.invest.clicks++; }
  }
  function tickInvest(reg) {
    const inv = reg.invest; if (!inv) return;
    const nat = game.nations[inv.owner];
    if (!nat || reg.owner !== inv.owner) { reg.invest = null; return; }
    inv.progress = (Number(inv.progress) || 0) + 1 / Math.max(1, inv.days || 30);
    if (inv.progress >= 1) {
      reg.ecoLvl++; inv.remaining--;
      notifyNation(inv.owner, `💹 ${reg.name} ekonomisi +1 (yatırım tamamlandı).`);
      if (inv.remaining > 0) { inv.progress = 0; inv.days = invDays(nat); }
      else reg.invest = null;
    }
  }
  function wageMul(nid) { const w = game.nations[nid] && game.nations[nid].wage; return w === 'low' ? 1.25 : (w === 'high' ? 1.05 : 1.10); }
  function buildHere(reg, type) {
    const nat = game.nations[profile.nationId];
    if (!reg || reg.sea || !nat || reg.owner !== nat.id) return showDiplomaticToast('İnşaat için kendi eyaletini seç.');
    if (!game.started) return showDiplomaticToast('İnşaat için oyunun başlamasını bekle.');
    if (type === 'fort') {
      if ((reg.fortLvl || 0) >= 3) return showDiplomaticToast('Bu eyalette kale maksimum seviyede.');
      const cost = fortCost(nat);
      if (nat.gold < cost) return showDiplomaticToast(`Yetersiz altın (${cost}💰 gerekli).`);
      nat.gold -= cost; nat.fortBuilds = (Number(nat.fortBuilds) || 0) + 1; reg.fortLvl = (reg.fortLvl || 0) + 1;
      broadcastAction({ type: 'BUILD_FORT', regId: reg.id, nationId: nat.id, fortLvl: reg.fortLvl });
      showDiplomaticToast(`🏰 ${reg.name} kalesi Sv.${reg.fortLvl} oldu!`);
    } else if (type === 'academy') {
      if ((reg.academies || 0) >= 1) return showDiplomaticToast('Bu toprakta zaten bir bilim akademisi var.');
      if (nat.gold < 5000) return showDiplomaticToast('Yetersiz altın (5000💰 gerekli).');
      nat.gold -= 5000; reg.academies = (reg.academies || 0) + 1;
      broadcastAction({ type: 'BUILD_ACADEMY', regId: reg.id, nationId: nat.id });
      showDiplomaticToast(`🎓 ${reg.name} bilim akademisi kuruldu (+100 araştırma/ay).`);
    } else if (type === 'nukeplant') {
      if ((Number(nat.tech) || 0) < 90) return showDiplomaticToast("Nükleer santral için teknoloji en az 90 olmalı.");
      if (reg.nukePlant) return showDiplomaticToast('Bu eyalette zaten nükleer santral var.');
      if (nat.gold < 1000000) return showDiplomaticToast('Yetersiz altın (1m💰 gerekli).');
      nat.gold -= 1000000; reg.nukePlant = true;
      broadcastAction({ type: 'BUILD_NUKEPLANT', regId: reg.id, nationId: nat.id });
      showDiplomaticToast(`⚛️ ${reg.name} nükleer santrali kuruldu.`);
    } else if (type === 'factory') {
      openFacModal(reg); return;
    } else return;
    updateTopHUD(); updateInspector(); renderMap();
  }

  // ===== v2.3: Güç sıralaması (ekonomi + teknoloji + nüfus, eşit ağırlık) =====
  function techVal(n) { return (Number(n.tech) || 0) + (Number(n.techProgress) || 0) / 100; }
  function escHtml(t) { return String(t ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
  function computeRanking() {
    const nats = Object.values(game.nations).filter(n => n && n.id && n.id !== 'SEA' && game.regions.some(r => r.owner === n.id && !r.sea));
    const eco = {};
    nats.forEach(n => { eco[n.id] = game.regions.filter(r => r.owner === n.id && !r.sea).reduce((s, r) => s + (Number(r.ecoLvl) || 0), 0); });
    const maxEco = Math.max(1, ...nats.map(n => eco[n.id]));
    const maxTech = Math.max(1, ...nats.map(techVal));
    const maxPop = Math.max(1, ...nats.map(n => Number(n.population) || 0));
    const rows = nats.map(n => {
      const score = ((eco[n.id] / maxEco) + (techVal(n) / maxTech) + ((Number(n.population) || 0) / maxPop)) / 3 * 100;
      return { id: n.id, name: n.name, flag: n.flag, flagSvg: n.flagSvg, eco: eco[n.id], tech: techVal(n), pop: Number(n.population) || 0, score: Math.round(score * 10) / 10 };
    }).sort((a, b) => b.score - a.score);
    rows.forEach((r, i) => { r.rank = i + 1; });
    return rows;
  }
  const medalOf = k => (k === 1 ? '🥇' : k === 2 ? '🥈' : k === 3 ? '🥉' : '#' + k);
  function renderRankPanel() {
    const body = document.getElementById('rank-body');
    if (!body) return;
    body.innerHTML = computeRanking().map(r => `<tr class="border-t border-slate-800 ${r.id === profile.nationId ? 'text-amber-300 font-bold' : ''}">
      <td class="py-1 pr-2">${medalOf(r.rank)}</td>
      <td class="py-1 pr-2">${r.flagSvg ? `<img src="${escHtml(r.flagSvg)}" class="inline w-4 h-3 object-cover mr-1" alt="">` : escHtml(r.flag || '🏳️') + ' '}${escHtml(r.name)}</td>
      <td class="py-1 text-right">${r.eco}</td><td class="py-1 text-right">${Math.floor(r.tech)}</td>
      <td class="py-1 text-right">${Math.round(r.pop)}</td><td class="py-1 text-right font-bold">${r.score}</td></tr>`).join('');
  }
  function renderRankBadges() {
    let layer = mapLayer.select('#rank-layer');
    if (layer.empty()) layer = mapLayer.append('g').attr('id', 'rank-layer');
    // Sıralama tablosu ve butonu sadece diplomasi modunda
    const diplo = game.mapMode === 'diplomacy';
    const panel = document.getElementById('rank-panel');
    const menuBtn = document.getElementById('btn-rank-menu');
    if (menuBtn) menuBtn.classList.toggle('hidden', !diplo);
    const inspBtn = document.getElementById('btn-rank-insp'); if (inspBtn) inspBtn.classList.toggle('hidden', !diplo);
    if (game._rankMode !== game.mapMode) {
      game._rankMode = game.mapMode;
      if (panel) { panel.classList.toggle('hidden', !diplo); if (diplo) renderRankPanel(); }
    }
    // Bayraklar başkentlerde, her modda; tıklayınca ülkenin diplomasi ekranı (başkent paneli) açılır
    const data = computeRanking().map(r => {
      const own = game.regions.filter(x => x.owner === r.id && !x.sea);
      const cap = own.find(x => x.isCenter) || own.slice().sort((a, b) => (b.ecoLvl || 0) - (a.ecoLvl || 0))[0];
      return { ...r, cap };
    }).filter(d => d.cap && d.cap.centroid);
    const g = layer.selectAll('g.rank-badge').data(data, d => d.id).join(enter => {
      const e = enter.append('g').attr('class', 'rank-badge').attr('pointer-events', 'all').style('cursor', 'pointer');
      e.append('rect').attr('x', -0.9).attr('y', -0.7).attr('width', 1.8).attr('height', 1.1).attr('rx', 0.2).attr('fill', '#0f172a').attr('opacity', 0.85);
      e.append('image').attr('class', 'rk-flag').attr('x', -0.8).attr('y', -0.6).attr('width', 1.6).attr('height', 0.9).attr('preserveAspectRatio', 'xMidYMid meet');
      e.append('text').attr('class', 'rk-emoji').attr('x', 0).attr('y', 0.15).attr('text-anchor', 'middle').attr('font-size', '0.8px');
      return e;
    });
    g.attr('transform', d => { const pt = (!(game.capOverride || {})[d.id] && CAPITALS[d.id]) ? projection(CAPITALS[d.id]) : projection(d.cap.centroid); return pt ? `translate(${pt[0] + 1}, ${pt[1] - 1.5})` : 'translate(0,0)'; })
      .on('click', (e, d) => { e.stopPropagation(); if (game.peaceModalTarget) return; handleRegionClick(d.cap); });
    g.select('image.rk-flag').attr('href', d => d.flagSvg || '').style('display', d => d.flagSvg ? 'block' : 'none');
    g.select('text.rk-emoji').text(d => d.flag || '🏳️').style('display', d => d.flagSvg ? 'none' : 'block');
  }

  function gameTick() {
    if (game.speed === 0 || !game.started || !game.isHost) return;
    game.date.setDate(game.date.getDate() + 1);
    const elapsedGameDays = Math.floor((game.date.getTime() - game.startDate.getTime()) / 86400000);
    const isNewWeek = elapsedGameDays > 0 && elapsedGameDays % 7 === 0;
    // v2.3: teknoloji günlük araştırmayla dolar (aylık araştırma / 70 = gün başına %; 50 ile 7 günde %5)
    Object.values(game.nations).forEach(n => techTick(n));
    game.regions.forEach(r => tickInvest(r));

    game.armies.forEach(army => {
      if (Array.isArray(army.targetPosition) && !army.inBattle) advanceArmy(army);
    });

    // Yerel işgal: Ordu düşman eyaletinde + düşman ordusu yoksa her gün progress artar.
    // Kale seviyesi işgal süresini uzatır (3 + fortLvl*2 gün). Sadece o eyalet alınır.
    game.regions.forEach(reg => {
      if (!reg.owner) return;
      const armiesHere = game.armies.filter(a => a.regionId === reg.id && !a.inBattle);
      const defenders = armiesHere.filter(a => a.nationId === reg.owner);
      const isEmpty = reg.owner === 'EMPTY';
      const invaders = armiesHere.filter(a => a.nationId !== reg.owner && (isEmpty || areAtWar(a.nationId, reg.owner)));
      const daysNeeded = isEmpty ? 1 : ((Number(reg.fortLvl) || 0) > 0 ? 6 : 3);
      if (invaders.length > 0 && defenders.length === 0) {
        const invaderId = invaders[0].nationId;
        if (reg.occupyBy !== invaderId) {
          reg.occupyBy = invaderId;
          reg.occupyProgress = 0;
        }
        reg.occupyProgress = (Number(reg.occupyProgress) || 0) + 1;
        if (reg.occupyProgress >= daysNeeded) {
          reg.owner = invaderId; if (isEmpty) reg.coreOwner = invaderId;
          reg.occupyProgress = 0;
          reg.occupyBy = null;
          // Kale düşerse biraz zarar görür
          if (reg.fortLvl > 0) reg.fortLvl = Math.max(0, reg.fortLvl - 1);
          showDiplomaticToast(`🏴 ${game.nations[invaderId]?.flag || ''} ${reg.name} işgal edildi! (${daysNeeded} gün)`);
          announce(`🏴 ${game.nations[invaderId]?.name || invaderId}, ${reg.name} eyaletini işgal etti.`);
          updateActiveWarsHUD();
        }
      } else {
        if (reg.occupyProgress > 0 || reg.occupyBy) {
          reg.occupyProgress = 0;
          reg.occupyBy = null;
        }
      }
    });

    supplyTick(elapsedGameDays);
    const regionIds = [...new Set(game.armies.map(a => a.regionId))];
    regionIds.forEach(rid => {
      const here = game.armies.filter(a => a.regionId === rid);
      here.forEach(a => a.inBattle = false);
      if (here.length < 2) return;
      // v2.4: aynı eyaletteki savaştaki HER ordu savaşa katılır (ikili eşleşmeler)
      for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) {
        const sideA = here[i], sideB = here[j];
        if (!game.armies.includes(sideA) || !game.armies.includes(sideB)) continue;
        if (sideA.regionId !== rid || sideB.regionId !== rid) continue;
        if (sideA.count <= 0 || sideB.count <= 0) continue;
        if (!areAtWar(sideA.nationId, sideB.nationId)) continue;
        sideA.inBattle = true; sideB.inBattle = true;
        const techA = Math.max(20, Math.min(1000, game.nations[sideA.nationId]?.tech || 20));
        const techB = Math.max(20, Math.min(1000, game.nations[sideB.nationId]?.tech || 20));
        const tm = t => 0.8 + Math.min(t, 100) / 100 + Math.max(0, t - 100) / 1000;
        const effA = sideA.count * fightMul(sideA) * tm(techA);
        const effB = sideB.count * fightMul(sideB) * tm(techB);
        sideA.count = Math.max(0, +(sideA.count - (effB / Math.max(1, effA)) * 1.1).toFixed(1));
        sideB.count = Math.max(0, +(sideB.count - (effA / Math.max(1, effB)) * 1.1).toFixed(1));
        if (sideA.count <= 1 || sideB.count <= 1) {
          const loser = sideA.count <= sideB.count ? sideA : sideB;
          const winner = loser === sideA ? sideB : sideA;
          winner.inBattle = false;
          winner.count = Math.max(1, Math.round(winner.count));
          loser.inBattle = false;
          loser.morale = Math.max(0, loser.morale - 30 * wageMul(loser.nationId));
          loser.count = Math.max(1, Math.round(loser.count));
          const lreg = game.regions.find(r => r.id === rid), atSea = !!(lreg && lreg.sea);
          if (loser.morale < 20 && !atSea) {
            game.armies = game.armies.filter(a => a.id !== loser.id);
          } else {
            // en yakın kendi kara eyaletine çekil (denizde yenilen ordu yok olmaz, dünyanın öbür ucuna da ışınlanmaz)
            const from = Array.isArray(loser.position) ? loser.position : (lreg && lreg.centroid);
            let safeReg = null, bd = Infinity;
            if (from) game.regions.forEach(r => { if (r.sea || r.owner !== loser.nationId || r.id === rid) return; const dd = d3.geoDistance(from, r.centroid); if (dd < bd) { bd = dd; safeReg = r; } });
            if (safeReg) { loser.regionId = safeReg.id; loser.position = safeReg.centroid.slice(); loser.targetPosition = null; loser.targetRegionId = null; loser.progress = 0; }
            if (atSea) loser.morale = Math.max(loser.morale, 20);
          }
          const reg = game.regions.find(r => r.id === rid);
          if (reg && areAtWar(winner.nationId, reg.owner)) {
            reg.occupyBy = winner.nationId;
            const need = ((reg.fortLvl || 0) > 0 ? 6 : 3);
            reg.occupyProgress = Math.max(reg.occupyProgress || 0, Math.max(1, need - 1));
          }
          updateActiveWarsHUD();
        }
      }
    });

    if (isNewWeek) {
      Object.values(game.nations).forEach(nat => {
        if (nat.rebelOf || nat.id === 'SEA' || nat.id === 'BARREN' || nat.id === 'EMPTY') return;
        const myRegs = game.regions.filter(r => r.owner === nat.id && !r.sea);
        const ecoSum = myRegs.reduce((sum, r) => sum + r.ecoLvl * 45, 0);
        const sciSum = myRegs.reduce((sum, r) => sum + r.sciLvl * 8, 0);
        const pop = Math.max(1, Number(nat.population) || 1);
        // Ekonomi + nüfus ölçekli vergi: küçük ülke düşük taban, büyük ülke daha yüksek
        const sizeScale = Math.min(2.2, Math.max(0.55, Math.sqrt((ecoSum + 40) * pop) / 45));
        let taxMult = nat.taxLocked ? 0 : (nat.tax === 'high' ? 1.35 : (nat.tax === 'low' ? 0.8 : 1.0));
        taxMult *= sizeScale;
        const units = game.armies.filter(a => a.nationId === nat.id).reduce((s, a) => s + a.count, 0);
        const wageBase = nat.wage === 'high' ? 4.5 : (nat.wage === 'low' ? 1.2 : 2.5);
        const wageCost = Math.round(units * wageBase * (1 + Math.log10(units + 1) * 0.35));
        const upkeep = units * 2;
        const gross = Math.max(0, ecoSum * taxMult * (1 + 0.05 * Math.max(0, (Number(nat.tech) || 20) - 20))) + (Number(nat.extraIncome) || 0) / 4;
        const over = getOverlord(nat.id);
        const tribute = over && game.nations[over] ? Math.round(gross * 0.25) : 0;
        if (tribute) game.nations[over].gold = Number(game.nations[over].gold || 0) + tribute;
        const overX = overCapExtra(nat.id, gross, wageCost);
        if (overX > 0 && hasPlayer(nat.id) && !nat._overWarned) { nat._overWarned = true; announce(`⚠️ ${nat.name} nüfus sınırını (${armyCapUnits(nat.id)} birim) aştı: ordu maaşı fırladı, hazine artıya geçemez!`); } else if (overX === 0) nat._overWarned = false;
        nat.gold = Number(nat.gold || 0) + gross - tribute - wageCost - upkeep - overX;
        if (nat.gold < 0) { nat.debtWeeks = (nat.debtWeeks || 0) + 1; if (nat.debtWeeks === 1) announce(`💸 ${nat.name} hazinesi iflas etti: borç ${Math.round(-nat.gold)}💰, ordu morali düşüyor!`); } else nat.debtWeeks = 0;
        nat.sci = (nat.sci || 0) + sciSum;
        nat.dp = Math.min(100, (nat.dp || 0) + 4);
        if (game.moon && game.moon.owner === nat.id) { nat.gold += 400; nat.sci = (nat.sci || 0) + 60; }
        nat.mp = (nat.mp || 0) + myRegs.length * 25;
        // Mutluluk: vergi etkisi
        let h = Number(nat.happiness);
        if (!Number.isFinite(h)) h = 55;
        if (nat.taxLocked) h = Math.min(h, 8);
        else if (nat.tax === 'low') h += 15;
        else if (nat.tax === 'high') h -= 10;
        else h += 5;
        if (nat.gold < 0) h -= 4;
        if (nat.wage === 'high') h += 2;
        if (nat.wage === 'low') h -= 2;
        nat.happiness = Math.max(0, Math.min(100, h));
        if (nat.happiness < 10 && !nat.rebelSpawned && myRegs.length >= 2) {
          trySpawnRebellion(nat);
        }
      });
      game.armies.forEach(a => {
        if (a.inBattle || a.deep) return; // ikmal kesikken moral toparlanmaz
        const nat = game.nations[a.nationId];
        if (!nat) return;
        let delta = 1;
        if (nat.gold < 0) delta -= 6;
        if (nat.tax === 'high') delta -= 3;
        if (nat.tax === 'low') delta += 2;
        a.morale = Math.max(10, Math.min(100, a.morale + delta));
      });
    }

    marketTick();
    if (isNewWeek) botWeek(Math.floor(elapsedGameDays / 7));
    maybeDisasters(elapsedGameDays);
    // Savaş skoru 25+ ise beyaz barış teklifi, 70+ ise zorla anlaşma hakkı
    checkAndOfferPeace();

    updateTopHUD();
    renderMap();
    publishWorldSnapshot();
  }

  function checkAndOfferPeace() {
    if (!game.isHost || !game.started) return;
    game.wars.forEach(w => {
      const keyAB = relKey(w.attacker, w.defender);
      const scoreA = calcWarScore(w.attacker, w.defender);
      const scoreB = calcWarScore(w.defender, w.attacker);
      const winnerId = scoreA >= scoreB ? w.attacker : w.defender;
      const loserId = winnerId === w.attacker ? w.defender : w.attacker;
      const score = Math.max(scoreA, scoreB);

      // En az %30 ve (küçük ülkelerde bile) anlamlı işgal olunca teklif et
      const occupiedCount = game.regions.filter(r => (r.coreOwner === loserId || r.owner === loserId) && r.owner === winnerId).length;
      if (score >= 30 && occupiedCount >= 1 && !game.peaceOffers[keyAB]) {
        game.peaceOffers[keyAB] = { offered: true, winner: winnerId, loser: loserId, score };
        const loserHasPlayer = Object.values(game.players).some(p => p && p.nationId === loserId);
        const winnerHasPlayer = Object.values(game.players).some(p => p && p.nationId === winnerId);
        if (winnerHasPlayer) {
          announce(`🕊️ ${game.nations[winnerId]?.name || winnerId} barış masasını açabilir (%${score} üstünlük). Karar kazananın.`);
        } else if (!loserHasPlayer) {
          // Bot-bot savaşı: otomatik kabul et (ama çok erken değil)
          endWarBetween(winnerId, loserId);
          broadcastAction({ type: 'PEACE_END', a: winnerId, b: loserId, reason: 'auto_white' });
          showDiplomaticToast(`🏳️ %${score} üstünlük → Bot ${game.nations[loserId]?.name || loserId} beyaz barışı kabul etti.`);
          delete game.peaceOffers[keyAB];
        } else {
          broadcastAction({ type: 'PEACE_OFFER_WHITE', from: winnerId, to: loserId, score });
          showDiplomaticToast(`🕊️ %${score} üstünlük: ${game.nations[loserId]?.name || loserId} ülkesine beyaz barış teklif edildi.`);
        }
      }
      if (score >= 70) {
        game.peaceOffers[keyAB] = game.peaceOffers[keyAB] || {};
        game.peaceOffers[keyAB].forceAt70 = true;
      }
    });
  }

  function weeklyNet(nat) {
    const myRegs = game.regions.filter(r => r.owner === nat.id && !r.sea);
    const ecoSum = myRegs.reduce((s, r) => s + r.ecoLvl * 45, 0);
    const pop = Math.max(1, Number(nat.population) || 1);
    const sizeScale = Math.min(2.2, Math.max(0.55, Math.sqrt((ecoSum + 40) * pop) / 45));
    let taxMult = nat.taxLocked ? 0 : (nat.tax === 'high' ? 1.35 : (nat.tax === 'low' ? 0.8 : 1));
    taxMult *= sizeScale;
    const grossVal = ecoSum * taxMult * (1 + 0.05 * Math.max(0, (Number(nat.tech) || 20) - 20));
    const units = game.armies.filter(a => a.nationId === nat.id).reduce((s, a) => s + a.count, 0);
    const wageBase = nat.wage === 'high' ? 4.5 : (nat.wage === 'low' ? 1.2 : 2.5);
    const wage = Math.round(units * wageBase * (1 + Math.log10(units + 1) * 0.35));
    const upk = units * 2;
    let net = grossVal - wage - upk - overCapExtra(nat.id, grossVal, wage);
    if (getOverlord(nat.id)) net -= grossVal * 0.25;
    if (game.vassals[nat.id]) game.vassals[nat.id].forEach(v => {
      if (!game.nations[v]) return;
      const vr = game.regions.filter(r => r.owner === v && !r.sea);
      const ve = vr.reduce((s, r) => s + r.ecoLvl * 45, 0);
      net += ve * 0.25;
    });
    return Math.round(net);
  }
  function updateTopHUD() {
    const months = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
    document.getElementById('hud-date').textContent = `${game.date.getDate()} ${months[game.date.getMonth()]} ${game.date.getFullYear()}`;
    if (!profile.nationId) return;
    const nat = game.nations[profile.nationId];
    if (!nat) return;
    const myRegs = game.regions.filter(r => r.owner === nat.id);
    const taxMult = nat.tax === 'high' ? 1.35 : (nat.tax === 'low' ? 0.8 : 1.0);
    const ecoInc = Math.round(myRegs.reduce((s, r) => s + r.ecoLvl * 45, 0) * taxMult);
    const sciInc = myRegs.reduce((s, r) => s + r.sciLvl * 8, 0);

    document.getElementById('res-gold').textContent = kfmt(nat.gold);
    document.getElementById('res-gold').className = nat.gold < 0 ? 'text-rose-400' : 'text-amber-400';
    { const net = weeklyNet(nat); document.getElementById('res-gold-inc').textContent = `(${net >= 0 ? '+' : ''}${kfmt(net)}/7 gün)`; }
    const techLvl = Math.round(Number(nat.tech) || 20);
    const techPct = Math.max(0, Math.min(100, Number(nat.techProgress) || 0));
    document.getElementById('res-sci').textContent = `Sv.${techLvl} • %${techPct.toFixed(0)}`;
    document.getElementById('tech-bar-fill').style.width = techPct + '%';
    document.getElementById('res-sci-inc').textContent = `(+${researchMonthly(nat)}/ay)`;
    document.getElementById('res-dp').textContent = Math.round(nat.dp);
    document.getElementById('res-mp').textContent = kfmt(nat.mp);
    const rp = document.getElementById('rank-panel'); if (rp && !rp.classList.contains('hidden')) renderRankPanel();
  }

  document.querySelectorAll('.mapmode-btn').forEach(btn => {
    btn.onclick = () => {
      game.mapMode = btn.dataset.mapmode;
      document.querySelectorAll('.mapmode-btn').forEach(b => {
        b.className = 'mapmode-btn px-2.5 py-1 rounded ' + (b.dataset.mapmode === game.mapMode ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 hover:bg-slate-700 text-slate-200');
      });
      renderMap();
      if (game.selectedRegionId) updateInspector();
    };
  });

  function renderPlayersList() {
    const list = document.getElementById('players-list');
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    list.innerHTML = '';
    const allPlayers = Object.values(game.players);
    allPlayers.forEach(p => {
      const nat = p.nationId ? game.nations[p.nationId] : null;
      const row = document.createElement('div');
      row.className = 'flex items-center justify-between bg-slate-900/90 px-2 py-1.5 rounded-lg border border-slate-800';
      row.innerHTML = `
        <div class="flex items-center gap-1.5 truncate">
          <img src="${esc(p.avatar)}" class="w-5 h-5 rounded-full object-cover" />
          <span class="font-bold truncate" style="color:${/^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#cbd5e1'}">${esc(p.name)}</span>
          <span class="text-[10px] text-slate-400 truncate">${nat ? esc(nat.flag + ' ' + nat.name) : '❓ Ülke seçmedi'}</span>
        </div>
        <span class="text-[10px] font-bold ${p.ready ? 'text-emerald-400' : 'text-amber-400'}">${p.ready ? 'Hazır ✓' : 'Bekliyor'}</span>
      `;
      if (game.isHost && p.id !== profile.id) { const k = document.createElement('button'); k.type = 'button'; k.className = 'ml-1 px-1.5 py-0.5 rounded bg-rose-800 hover:bg-rose-700 text-white text-[10px] font-bold'; k.textContent = 'Kov'; k.onclick = () => kickPlayer(p.id); row.appendChild(k); }
      list.appendChild(row);
    });

    syncAggrUI();
    const everyoneReady = allPlayers.length > 0 && allPlayers.every(p => p.ready && p.nationId);
    const startBtn = document.getElementById('btn-start-match');
    if (game.isHost && !game.started) {
      startBtn.classList.remove('hidden');
      startBtn.disabled = !everyoneReady;
      startBtn.classList.toggle('opacity-40', !everyoneReady);
    } else {
      startBtn.classList.add('hidden');
    }
  }

  document.getElementById('btn-toggle-ready').onclick = () => {
    if (!profile.nationId) return toast('Hazır vermeden önce haritadan bir ülke seçmelisin!');
    profile.ready = !profile.ready;
    const btn = document.getElementById('btn-toggle-ready');
    btn.textContent = profile.ready ? '✕ Hazırı İptal Et' : '✓ Hazır Ver';
    btn.className = 'w-full py-1.5 rounded-lg text-white font-bold transition ' + (profile.ready ? 'bg-slate-700 hover:bg-slate-600' : 'bg-emerald-600 hover:bg-emerald-500');
    broadcastPresence();
  };

  document.getElementById('btn-start-match').onclick = () => {
    if (!game.isHost || game.started) return;
    const allPlayers = Object.values(game.players);
    if (!allPlayers.length || !allPlayers.every(p => p.ready === true && !!p.nationId)) {
      showDiplomaticToast('Oyun başlamadı: Her oyuncu ülke seçip hazır vermeli.');
      renderPlayersList();
      return;
    }
    game.started = true;
    document.getElementById('game-state-badge').textContent = 'Aktif';
    document.getElementById('lobby-controls').classList.add('hidden');
    setGameSpeed(2);
    broadcastAction({ type: 'START_MATCH' });
    if (!game.snapshotTimer) game.snapshotTimer = setInterval(publishWorldSnapshot, 1200);
    publishWorldSnapshot();
  };

  const BROKERS = [
    { name: 'EMQX', url: 'wss://broker.emqx.io:8084/mqtt' },
    { name: 'HiveMQ', url: 'wss://broker.hivemq.com:8884/mqtt' },
    { name: 'Mosquitto', url: 'wss://test.mosquitto.org:8081' }
  ];
  const BROKER_LETTERS = 'ABC';

  function testBroker(i) {
    return new Promise(res => {
      let done = false, c = null;
      const fin = ok => { if (done) return; done = true; try { c && c.end(true); } catch (_) {} res(ok); };
      try { c = mqtt.connect(BROKERS[i].url, { reconnectPeriod: 0, connectTimeout: 6000, clean: true }); }
      catch (_) { return fin(false); }
      c.on('connect', () => fin(true));
      c.on('error', () => fin(false));
      c.on('close', () => fin(false));
      setTimeout(() => fin(false), 7000);
    });
  }
  async function findBroker() {
    for (let i = 0; i < BROKERS.length; i++) { if (await testBroker(i)) return i; }
    return -1;
  }

  function connectMQTT(roomCode, isHost) {
    game.roomCode = roomCode;
    game.isHost = isHost;
    game.hostSeen = Date.now();
    profile.isHost = !!isHost;
    profile.name = document.getElementById('player-name-input').value.trim() || 'Komutan';

    document.getElementById('lobby-modal').classList.add('hidden');
    document.getElementById('top-hud').classList.remove('hidden');
    document.getElementById('cmd-dock').classList.remove('hidden');
    document.getElementById('lobby-players-panel').classList.remove('hidden');
    document.getElementById('chat-widget').classList.remove('hidden');

    document.getElementById('hud-avatar').src = profile.avatar;
    document.getElementById('hud-player-name').textContent = profile.name;
    document.getElementById('hud-player-name').style.color = profile.color;
    document.getElementById('hud-room-code').textContent = roomCode;
    if (!document.getElementById('btn-copy-room')) {
      const b = document.createElement('button');
      b.id = 'btn-copy-room';
      b.textContent = '📋';
      b.title = 'Oda kodunu kopyala';
      b.className = 'ml-1 px-1.5 py-0.5 rounded bg-sky-700 hover:bg-sky-600';
      document.getElementById('hud-room-code').parentElement.appendChild(b);
      b.onclick = async () => {
        try { await navigator.clipboard.writeText(game.roomCode); showDiplomaticToast('Oda kodu kopyalandı: ' + game.roomCode); }
        catch (e) { prompt('Oda kodunu kopyala', game.roomCode); }
      };
    }

    game.players[profile.id] = { ...profile };
    document.querySelectorAll('.speed-btn').forEach(b => {
      b.disabled = !isHost;
      b.title = isHost ? 'Oyun hızını yönet' : 'Oyun hızını oda sahibi yönetir';
    });
    renderPlayersList();

    if (mqttClient) {
      try { mqttClient.end(true); } catch (_) {}
    }

    const baseTopic = `msz_world_rp_1939/${roomCode}`;
    mqttClient = mqtt.connect(BROKERS[game.brokerIdx || 0].url, {
      reconnectPeriod: 2000,
      connectTimeout: 10000,
      clean: true,
      will: { topic: `${baseTopic}/leave`, payload: JSON.stringify({ id: profile.id }), qos: 0 }
    });
    if (!window._mszLeaveBound) {
      window._mszLeaveBound = true;
      window.addEventListener('beforeunload', () => {
        try { mqttClient && mqttClient.connected && mqttClient.publish(`msz_world_rp_1939/${game.roomCode}/leave`, JSON.stringify({ id: profile.id })); } catch (_) {}
      });
    }

    const onConnected = () => {
      const dot = document.getElementById('mqtt-dot');
      dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
      dot.title = 'Bağlı: ' + BROKERS[game.brokerIdx || 0].name;
      mqttClient.subscribe(`${baseTopic}/#`, { qos: 0 }, err => { if (err) showDiplomaticToast('⚠️ Odaya abone olunamadı: ' + err.message); });
      if (game.isHost && !game.started) mqttClient.publish(`${baseTopic}/snapshot`, '', { retain: true, qos: 1 });
      if (game.isHost && SCENARIOS[game.scenario] && SCENARIOS[game.scenario].custom) mqttClient.publish(`${baseTopic}/scenario`, JSON.stringify(SCENARIOS[game.scenario]), { retain: true, qos: 1 });
      broadcastPresence();
      if (!game.isHost) {
        broadcastAction({ type: 'REQUEST_SNAPSHOT' });
      } else if (game.started) {
        publishWorldSnapshot();
      }
      if (!game.presenceTimer) game.presenceTimer = setInterval(broadcastPresence, 3000);
      if (game.isHost && game.isPublic) { publishListing(); if (!game.lobbyTimer) game.lobbyTimer = setInterval(publishListing, 4000); }
    };

    mqttClient.on('connect', onConnected);
    mqttClient.on('error', e => {
      console.warn('MQTT hata', e);
      if (Date.now() - (game._lastErrT || 0) > 10000) { game._lastErrT = Date.now(); showDiplomaticToast('⚠️ MQTT hatası: ' + ((e && e.message) || e)); }
    });
    setTimeout(() => { if (mqttClient && !mqttClient.connected) showDiplomaticToast('⚠️ Sunucuya bağlanılamadı. İnterneti/VPN\'i kontrol et veya yeni oda kur.'); }, 10000);
    mqttClient.on('reconnect', () => {
      document.getElementById('mqtt-dot').className = 'w-2 h-2 rounded-full bg-amber-400';
    });
    mqttClient.on('offline', () => {
      document.getElementById('mqtt-dot').className = 'w-2 h-2 rounded-full bg-rose-500';
    });

    mqttClient.on('message', (topic, payload) => {
      try {
        const msg = JSON.parse(payload.toString());
        if (topic.endsWith('/presence')) {
          if (game.isHost && game.kickedIds && game.kickedIds[msg.id]) return;
          const isNew = !game.players[msg.id];
          if (msg.isHost && msg.scenario) requestWorld(msg.scenario); if (msg.isHost) { game.hostSeen = Date.now(); if (!game.isHost && typeof msg.aggr === 'number' && msg.aggr !== game.aggr) { game.aggr = msg.aggr; syncAggrUI(); } }
          game.players[msg.id] = { ...msg, seen: Date.now() };
          renderPlayersList();
          if (isNew && game.isHost && game.started) { if (game.speed > 0) { setGameSpeed(0); showDiplomaticToast('⏸ Yeni oyuncu katıldı: oyun durduruldu, ülkesini seçebilir.'); } publishWorldSnapshot(); }
        } else if (topic.endsWith('/leave')) {
          if (msg.id !== profile.id) { delete game.players[msg.id]; renderPlayersList(); }
        } else if (topic.endsWith('/chat')) {
          appendChatMessage(msg);
        } else if (topic.endsWith('/event')) {
          showEventItem(msg.text);
        } else if (topic.endsWith('/chat_del')) {
          const el = document.getElementById('msg_' + msg.msgId);
          if (el) el.remove();
        } else if (topic.endsWith('/action') && msg.senderId !== profile.id) {
          if (game.isHost) {
            handleRemoteAction(msg);
            publishWorldSnapshot();
          } else {
            handleRemoteAction(msg);
          }
        } else if (topic.endsWith('/scenario')) {
          if (msg && msg.id && !BUILTIN_SC_IDS.includes(msg.id) && !game.isHost) { SCENARIOS[msg.id] = { ...msg, custom: true, remote: true }; if (game.pendingScenario === msg.id) initWorld(msg.id); }
        } else if (topic.endsWith('/snapshot')) {
          applyWorldSnapshot(msg);
        }
      } catch (err) { console.warn('MQTT mesaj hatası', err); }
    });
  }

  function broadcastPresence() {
    const now = Date.now();
    Object.keys(game.players).forEach(id => { if (id !== profile.id && now - (game.players[id].seen || now) > 45000) delete game.players[id]; });
    profile.isHost = !!game.isHost; profile.aggr = game.isHost ? game.aggr : undefined; checkHostMigration();
    game.players[profile.id] = { ...profile };
    renderPlayersList();
    if (mqttClient && mqttClient.connected) {
      mqttClient.publish(`msz_world_rp_1939/${game.roomCode}/presence`, JSON.stringify({ ...profile, scenario: game.scenario, pub: !!game.isPublic }));
    }
  }

  function broadcastAction(data) {
    if (game.solo) return;
    if (mqttClient && mqttClient.connected) {
      mqttClient.publish(`msz_world_rp_1939/${game.roomCode}/action`, JSON.stringify({ ...data, senderId: profile.id }));
    } else {
      showDiplomaticToast('⚠️ Sunucu bağlantısı yok, işlem diğer oyunculara gitmedi.');
    }
  }

  function publishWorldSnapshot() {
    if (!game.isHost || !mqttClient?.connected || !game.started) return;
    const nowT = Date.now();
    if (nowT - (game._lastSnap || 0) < 250) { clearTimeout(game._snapT); game._snapT = setTimeout(publishWorldSnapshot, 280); return; }
    game._lastSnap = nowT;
    const snap = {
      rc: game.regions.length,
      started: game.started,
      date: game.date.toISOString(),
      speed: game.speed, hostId: profile.id, hostJoined: profile.joinedAt || 0, ts: Date.now(),
      nations: Object.fromEntries(Object.entries(game.nations).map(([id, n]) => [id, {
        gold: n.gold, sci: n.sci, dp: n.dp, mp: n.mp, tax: n.tax, wage: n.wage, tech: n.tech, techProgress: n.techProgress || 0, fortBuilds: n.fortBuilds || 0, nukes: n.nukes || 0, population: n.population,
        ...(n.rebelOf ? { rebelOf: n.rebelOf, mutineers: !!n.mutineers, name: n.name, flag: n.flag, color: n.color } : {}),
        ...(n.custom ? { custom: true, name: n.name, flag: n.flag, flagSvg: n.flagSvg, color: n.color, leader: n.leader, ideology: n.ideology } : {})
      }])),
      regions: game.regions.filter(r => r.owner !== r.initOwner || r.coreOwner !== r.initOwner || r.ecoLvl !== 1 || r.sciLvl !== 1 || r.occupyProgress || r.occupyBy || r.fortLvl || r.invest || r.academies || r.nukePlant).map(r => ({ id: r.id, owner: r.owner, coreOwner: r.coreOwner, ecoLvl: r.ecoLvl, sciLvl: r.sciLvl, occupyProgress: r.occupyProgress || 0, occupyBy: r.occupyBy || null, fortLvl: r.fortLvl || 0, academies: r.academies || 0, invest: r.invest || null, nukePlant: !!r.nukePlant })),
      armies: game.armies.map(a => ({ ...a })),
      wars: game.wars,
      relations: game.relations,
      allies: game.allies,
      access: game.access,
      vassals: Object.fromEntries(Object.entries(game.vassals).map(([k, v]) => [k, [...v]])),
      pacts: game.pacts, guarantees: game.guarantees, aggr: game.aggr, moon: game.moon, bank: game.bank, factories: game.factories, truce: game.truce, nonAgg: game.nonAgg
    };
    mqttClient.publish(`msz_world_rp_1939/${game.roomCode}/snapshot`, JSON.stringify(snap), { qos: 1, retain: true });
  }

  function applyWorldSnapshot(snap) {
    if (!worldInit) { game._pendingSnap = snap; return; }
    if (!snap) return;
    if (game.isHost) { maybeYieldToOlderHost(snap); return; }
    const ph = primaryHostId();
    if (snap.hostId && ph && snap.hostId !== ph) return; // ikinci/eski host'un snapshot'ını yoksay
    if (snap.hostId && snap.ts) { if (game._snapHost === snap.hostId && snap.ts <= (game._snapTs || 0)) return; game._snapHost = snap.hostId; game._snapTs = snap.ts; }
    game._snapAt = Date.now();
    if (snap.rc && snap.rc !== game.regions.length && !game._rcWarned) { game._rcWarned = true; showDiplomaticToast('⚠️ Harita senkron değil! Sayfayı yenileyip tekrar katıl.'); }
    if (snap.started && !game.started) {
      game.started = true;
      document.getElementById('game-state-badge').textContent = 'Aktif';
      document.getElementById('lobby-controls').classList.add('hidden');
    }
    if (typeof snap.speed === 'number' && snap.speed !== game.speed) {
      game.speed = snap.speed;
      syncSpeedButtonsUI(snap.speed);
    }
    if (snap.date) game.date = new Date(snap.date);
    if (snap.nations) {
      Object.entries(snap.nations).forEach(([id, v]) => {
        if (!game.nations[id] && v && v.rebelOf) game.nations[id] = { id, flagSvg: '', tech: 20, ...v };
        if (game.nations[id]) Object.assign(game.nations[id], v);
      });
    }
    if (snap.regions) {
      game.regions.forEach(r => { r.owner = r.initOwner; r.coreOwner = r.initOwner; r.ecoLvl = 1; r.sciLvl = 1; r.occupyProgress = 0; r.occupyBy = null; r.fortLvl = 0; r.academies = 0; r.invest = null; r.nukePlant = false; });
      snap.regions.forEach(v => {
        const r = game.regions.find(x => x.id === v.id);
        if (r) Object.assign(r, { owner: v.owner, coreOwner: v.coreOwner || r.coreOwner, ecoLvl: v.ecoLvl, sciLvl: v.sciLvl, occupyProgress: v.occupyProgress || 0, occupyBy: v.occupyBy || null, fortLvl: v.fortLvl || 0, academies: v.academies || 0, invest: v.invest || null, nukePlant: !!v.nukePlant });
      });
    }
    if (Array.isArray(snap.armies)) {
      game.armies = snap.armies; { const nowT = Date.now(); game.armies.forEach(a => { a._pt = nowT; }); }
      game.selectedArmyIds = game.selectedArmyIds.filter(aid => game.armies.some(a => a.id === aid));
    }
    if (Array.isArray(snap.wars)) game.wars = snap.wars;
    if (snap.relations) game.relations = snap.relations;
    if (snap.allies) game.allies = snap.allies;
    if (snap.access) game.access = snap.access;
    if (typeof snap.aggr === 'number') { game.aggr = snap.aggr; syncAggrUI(); }
    if (snap.moon) game.moon = snap.moon;
    if (snap.bank) game.bank = snap.bank;
    if (snap.factories) game.factories = cleanFactories(snap.factories);
    if (snap.truce) game.truce = snap.truce;
    if (snap.nonAgg) game.nonAgg = snap.nonAgg;
    if (snap.pacts) game.pacts = snap.pacts;
    if (snap.guarantees) game.guarantees = snap.guarantees;
    if (snap.vassals) {
      game.vassals = Object.fromEntries(Object.entries(snap.vassals).map(([k, v]) => [k, new Set(v)]));
    }
    updateTopHUD();
    renderMap();
    updateActiveWarsHUD();
    updateInspector();
    if (game.peaceModalTarget) refreshPeaceModalUI();
  }

  function handleRemoteAction(msg) {
    if (msg.type === 'PRIVATE_NOTE') { if (msg.to && msg.to === profile.nationId) showDiplomaticToast(String(msg.text || '').slice(0, 160)); return; }
    if (handleV17Action(msg)) return;
    if (msg.type === 'REQUEST_SNAPSHOT') {
      if (game.isHost && game.started) publishWorldSnapshot();
      return;
    }
    if (msg.type === 'START_MATCH') {
      game.started = true;
      document.getElementById('game-state-badge').textContent = 'Aktif';
      document.getElementById('lobby-controls').classList.add('hidden');
      syncSpeedButtonsUI(game.speed || 2);
      if (game.isHost) {
        setGameSpeed(2);
        if (!game.snapshotTimer) game.snapshotTimer = setInterval(publishWorldSnapshot, 1200);
        publishWorldSnapshot();
      }
    } else if (msg.type === 'CAPITAL_INVITE' && msg.to === profile.nationId) {
      const fromNat = game.nations[msg.from];
      showInviteNotification(fromNat);
    } else if (msg.type === 'DECLARE_WAR') {
      if (!areAtWar(msg.attacker, msg.defender)) {
        delete game.allies[relKey(msg.attacker, msg.defender)]; delete game.access[`${msg.attacker}->${msg.defender}`]; delete game.access[`${msg.defender}->${msg.attacker}`];
        if (msg.defender === profile.nationId) showDiplomaticToast(`⚔️ ${game.nations[msg.attacker]?.name || msg.attacker} sana savaş ilan etti!`);
        game.wars.push({ id: 'W_' + Date.now(), attacker: msg.attacker, defender: msg.defender, score: 0 });
        applyGuarantees(msg.attacker, msg.defender);
        if (game.isHost) { sendBotArmiesToBattle(msg.attacker, msg.defender); announce(`⚔️ ${game.nations[msg.attacker]?.name || msg.attacker}, ${game.nations[msg.defender]?.name || msg.defender} ülkesine savaş ilan etti!`); }
        updateActiveWarsHUD(); renderMap();
      }
    } else if (msg.type === 'RECRUIT') {
      if (!game.armies.some(a => a.id === msg.armyId)) {
        const n = game.nations[msg.nationId];
        if (n) { n.gold = Math.max(0, n.gold - 720); n.mp = Math.max(0, n.mp - 160); }
        spawnArmy(msg.nationId, msg.regId, msg.count || 3, msg.armyId);
      }
      updateTopHUD(); renderArmiesAndBattles();
    } else if (msg.type === 'MOVE_ARMIES') {
      (msg.armyIds || []).forEach(aid => {
        const a = game.armies.find(x => x.id === aid);
        if (a && Array.isArray(msg.path) && Array.isArray(msg.targetPosition)) applyPath(a, msg.path, msg.targetPosition, Number(msg.moveDays || 3));
        else if (a) {
          a.path = null;
          if (Array.isArray(msg.targetPosition)) a.targetPosition = [Number(msg.targetPosition[0]), Number(msg.targetPosition[1])];
          else {
            const target = game.regions.find(r => r.id === msg.targetRegionId);
            if (target) a.targetPosition = target.centroid.slice();
          }
          a.targetRegionId = msg.targetRegionId || null;
          a.position = Array.isArray(a.position) ? a.position : (game.regions.find(r => r.id === a.regionId)?.centroid || [0,0]).slice();
          a.progress = 0; a._pt = Date.now();
          a.moveDays = Number(msg.moveDays || 3);
        }
      });
      renderArmiesAndBattles();
    } else if (msg.type === 'DISBAND') {
      game.armies = game.armies.filter(a => !(msg.armyIds || []).includes(a.id));
      renderArmiesAndBattles();
    } else if (msg.type === 'PARTIAL_DISBAND') {
      (msg.changes || []).forEach(c => { const a = game.armies.find(x => x.id === c.id); if (a) a.count = c.count; });
      renderArmiesAndBattles();
    } else if (msg.type === 'MERGE_ARMIES') {
      const keeper = game.armies.find(a => a.id === msg.keepId);
      if (keeper) {
        keeper.count = msg.total;
        keeper.morale = msg.morale;
      }
      game.armies = game.armies.filter(a => !(msg.removeIds || []).includes(a.id));
      renderArmiesAndBattles();
    } else if (msg.type === 'SPLIT_ARMY') {
      const orig = game.armies.find(a => a.id === msg.originalId);
      if (orig) {
        orig.count = Math.max(1, orig.count - msg.newCount);
        const na = spawnArmy(orig.nationId, orig.regionId, msg.newCount, msg.newId);
        if (na) {
          na.morale = orig.morale;
          na.position = orig.position.slice();
        }
      }
      renderArmiesAndBattles();
    } else if (msg.type === 'INVEST') {
      const nat = game.nations[msg.nationId], reg = game.regions.find(r => r.id === msg.regId);
      if (nat && reg) { nat.gold = Math.max(0, nat.gold - 1000); startOrQueueInvest(nat, reg); updateTopHUD(); renderMap(); }
    } else if (msg.type === 'BUILD_ACADEMY') {
      const nat = game.nations[msg.nationId], reg = game.regions.find(r => r.id === msg.regId);
      if (nat && reg) { nat.gold = Math.max(0, nat.gold - 5000); reg.academies = (reg.academies || 0) + 1; updateTopHUD(); renderMap(); }
    } else if (msg.type === 'BUILD_FORT') {
      const nat = game.nations[msg.nationId], reg = game.regions.find(r => r.id === msg.regId);
      if (nat && reg) {
        nat.gold = Math.max(0, nat.gold - 1600);
        reg.fortLvl = Math.min(3, Number(msg.fortLvl) || (reg.fortLvl || 0) + 1);
        updateTopHUD(); renderMap();
      }
    } else if (msg.type === 'PROPOSAL') {
      if (msg.to !== profile.nationId) return;
      const fn = game.nations[msg.from] || { name: msg.from, flag: '' };
      const TX = {
        ally: `🛡️ ${fn.flag} ${fn.name} seninle ittifak kurmak istiyor.`,
        access: `🥾 ${fn.flag} ${fn.name}, ordularının topraklarından geçmesine izin vermeni istiyor.`,
        trade: `🔬 ${fn.flag} ${fn.name} teknoloji takası teklif ediyor (o 1600💰 öder, ilişkiler +8).`,
        invite: `🏛️ ${fn.flag} ${fn.name} seni başkentine davet ediyor (ilişkiler +10).`,
        peace: `🕊️ ${fn.flag} ${fn.name} beyaz barış teklif ediyor.`
      };
      if (msg.kind === 'invite') { showInviteOverlay(msg, fn); return; }
      showProposal(TX[msg.kind] || 'Yeni bir teklif var.', ok => respondProposal(msg, ok));
    } else if (msg.type === 'PROPOSAL_REPLY') {
      if (msg.from === profile.nationId) {
        if (game.pending) delete game.pending[msg.kind + '>' + msg.to];
        const nm = game.nations[msg.to]?.name || msg.to;
        const kn = { ally: 'ittifak', access: 'askeri erişim', trade: 'teknoloji takası', invite: 'davet', peace: 'barış' }[msg.kind] || 'teklif';
        showDiplomaticToast(msg.accepted ? `✅ ${nm} ${kn} teklifini kabul etti!` : `❌ ${nm} ${kn} teklifini reddetti.`);
        updateInspector(); updateTopHUD(); renderMap();
      }
    } else if (msg.type === 'TRADE_DONE') {
      applyTrade(msg.from, msg.to);
    } else if (msg.type === 'ALLY_BREAK') {
      delete game.allies[relKey(msg.a, msg.b)];
      setRelation(msg.a, msg.b, getRelation(msg.a, msg.b) - 20);
      if (msg.b === profile.nationId) showDiplomaticToast(`💔 ${game.nations[msg.a]?.name || msg.a} ittifakı bozdu.`);
      renderMap(); updateInspector();
    } else if (msg.type === 'ACCESS_REVOKE') {
      delete game.access[`${msg.from}->${msg.to}`];
      if (msg.from === profile.nationId) showDiplomaticToast(`🚫 ${game.nations[msg.to]?.name || msg.to} askeri erişimini kaldırdı.`);
      renderMap(); updateInspector();
    } else if (msg.type === 'ACCESS') {
      game.access[`${msg.from}->${msg.to}`] = true; renderMap();
    } else if (msg.type === 'SET_TAX' || msg.type === 'SET_WAGE') {
      const n = game.nations[msg.nationId]; if (n) n[msg.type === 'SET_TAX' ? 'tax' : 'wage'] = msg.value; updateTopHUD();
    } else if (msg.type === 'RELATION') {
      const oldRel = getRelation(msg.a, msg.b);
      setRelation(msg.a, msg.b, msg.value); renderMap();
      if (msg.b === profile.nationId && msg.value !== oldRel) showDiplomaticToast(msg.value > oldRel ? `🤝 ${game.nations[msg.a]?.name || msg.a} ilişkileri geliştirmek istiyor.` : `💢 ${game.nations[msg.a]?.name || msg.a} sana hakaret etti!`);
    } else if (msg.type === 'ALLY') {
      game.allies[relKey(msg.a, msg.b)] = true; renderMap();
    } else if (msg.type === 'PEACE_OFFER_WHITE') {
      if (msg.to === profile.nationId) {
        const fromName = game.nations[msg.from]?.name || msg.from;
        showProposal(`🕊️ ${fromName} beyaz barış teklif ediyor (üstünlük %${msg.score}).`, accept => {
          if (accept) {
            broadcastAction({ type: 'PEACE_ACCEPT_WHITE', a: msg.from, b: msg.to });
            endWarBetween(msg.from, msg.to);
            showDiplomaticToast('🏳️ Beyaz barış kabul edildi, savaş bitti.');
          } else {
            broadcastAction({ type: 'PEACE_REJECT_WHITE', a: msg.from, b: msg.to });
            showDiplomaticToast('💢 Beyaz barış reddedildi. Savaş devam ediyor.');
          }
        });
      }
    } else if (msg.type === 'PEACE_ACCEPT_WHITE') {
      endWarBetween(msg.a, msg.b);
      const key = relKey(msg.a, msg.b);
      delete game.peaceOffers[key];
      showDiplomaticToast('🏳️ Beyaz barış imzalandı.');
    } else if (msg.type === 'PEACE_REJECT_WHITE') {
      showDiplomaticToast(`💢 ${game.nations[msg.b]?.name || msg.b} beyaz barışı reddetti!`);
    } else if (msg.type === 'PEACE_END') {
      endWarBetween(msg.a, msg.b);
    } else if (msg.type === 'PEACE_GOLD') {
      const a = game.nations[msg.a], b = game.nations[msg.b];
      const v = Math.max(0, Number(msg.amount) || 0);
      if (a) a.gold += v;
      if (b) b.gold = Math.max(0, b.gold - v);
      endWarBetween(msg.a, msg.b);
      updateTopHUD();
    } else if (msg.type === 'PEACE_ANNEX') {
      const annexed = msg.regionIds || [];
      annexed.forEach(id => {
        const r = game.regions.find(x => x.id === id);
        if (r) { r.owner = msg.winner; r.coreOwner = msg.winner; }
      });
      endWarBetween(msg.winner, msg.loser, annexed);
      showDiplomaticToast(`🏴 ${game.nations[msg.winner]?.name || msg.winner}, ${annexed.length} eyalet ilhak etti.`);
    } else if (msg.type === 'VASSALIZE') {
      if (!game.vassals[msg.overlord]) game.vassals[msg.overlord] = new Set();
      game.vassals[msg.overlord].add(msg.vassal);
      game.regions.forEach(r => {
        if (r.coreOwner === msg.vassal) r.owner = msg.vassal;
      });
      setRelation(msg.overlord, msg.vassal, 40);
      endWarBetween(msg.overlord, msg.vassal);
      showDiplomaticToast(`👑 ${game.nations[msg.vassal]?.flag || ''} ${game.nations[msg.vassal]?.name || msg.vassal} vasal yapıldı!`);
    }
  }

  document.getElementById('chat-form').onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    let text = input.value.trim().slice(0, 300);
    if (!text) return;
    input.value = '';
    if (/^\/zar\b/i.test(text)) text = `🎲 ${profile.name} zar attı: ${1 + Math.floor(Math.random() * 100)}/100`;
    else if (/^\/me\s+/i.test(text)) text = `* ${profile.name} ${text.replace(/^\/me\s+/i, '')}`;

    let pactId = null;
    const pm = text.match(/^\/p\s+([\s\S]+)/i);
    if (pm) { const pc = myPact(); if (!pc) return showDiplomaticToast('Pakt sohbeti için bir pakta üye olmalısın.'); pactId = pc.id; text = pm[1]; }
    const payload = {
      msgId: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      senderId: profile.id,
      name: profile.name,
      color: profile.color,
      avatar: profile.avatar,
      nationFlag: profile.nationId ? (game.nations[profile.nationId]?.flag || '🏳️') : '🏳️',
      text, pactId
    };
    if (mqttClient && mqttClient.connected) {
      mqttClient.publish(`msz_world_rp_1939/${game.roomCode}/chat`, JSON.stringify(payload));
    } else {
      appendChatMessage(payload);
    }
  };

  function appendChatMessage(msg) {
    if (msg.pactId && !(myPact() && myPact().id === msg.pactId)) return;
    const box = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.id = 'msg_' + msg.msgId;
    div.className = 'flex items-start gap-2 bg-slate-900/75 p-2 rounded-lg border border-slate-800/80 group';
    const img = document.createElement('img'); img.src = String(msg.avatar || ''); img.className = 'w-6 h-6 rounded-full object-cover shrink-0 mt-0.5';
    const content = document.createElement('div'); content.className = 'flex-1 min-w-0';
    const head = document.createElement('div'); head.className = 'flex items-center justify-between gap-1';
    const name = document.createElement('span'); name.className = 'font-bold truncate'; name.style.color = /^#[0-9a-f]{6}$/i.test(msg.color || '') ? msg.color : '#cbd5e1'; name.textContent = String(msg.nationFlag || '🏳️') + ' ' + String(msg.name || 'Oyuncu'); if (msg.pactId) { const pc = game.pacts[msg.pactId]; name.textContent = '🤝[' + (pc ? pc.name : 'Pakt') + '] ' + name.textContent; }
    head.appendChild(name);
    if (msg.senderId === profile.id) { const b = document.createElement('button'); b.className = 'del-msg-btn text-[10px] text-slate-500 hover:text-rose-400'; b.title = 'Mesajı Sil'; b.textContent = '🗑️'; head.appendChild(b); }
    const para = document.createElement('p'); para.className = 'text-slate-200 break-words leading-snug mt-0.5'; para.textContent = String(msg.text || '');
    content.append(head, para); div.append(img, content);
    if (msg.pactId) div.style.borderColor = '#6366f1';
    const delBtn = div.querySelector('.del-msg-btn');
    if (delBtn) {
      delBtn.onclick = () => {
        div.remove();
        if (mqttClient && mqttClient.connected) {
          mqttClient.publish(`msz_world_rp_1939/${game.roomCode}/chat_del`, JSON.stringify({ msgId: msg.msgId }));
        }
      };
    }
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  document.getElementById('btn-create-room').onclick = async () => {
    if (typeof mqtt === 'undefined') return toast('MQTT kütüphanesi yüklenemedi. Sayfayı yenile / internetini kontrol et.');
    const btn = document.getElementById('btn-create-room');
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sunucu aranıyor…';
    const idx = await findBroker();
    btn.disabled = false; btn.textContent = label;
    if (idx < 0) return toast('Hiçbir MQTT sunucusuna bağlanılamadı (EMQX, HiveMQ, Mosquitto). İnterneti, VPN\'i veya güvenlik duvarını kontrol et.');
    game.brokerIdx = idx;
    const code = BROKER_LETTERS[idx] + Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
    game.isPublic = document.getElementById('room-public').value === 'public';
    game.pendingScenario = document.getElementById('room-scenario').value;
    requestWorld(game.pendingScenario);
    connectMQTT(code, true);
  };

  document.getElementById('btn-join-room').onclick = () => {
    if (typeof mqtt === 'undefined') return toast('MQTT kütüphanesi yüklenemedi. Sayfayı yenile / internetini kontrol et.');
    const code = document.getElementById('join-room-input').value.trim().toUpperCase();
    if (!code) return toast('Lütfen oda kodunu girin!');
    const idx = code.length >= 5 ? BROKER_LETTERS.indexOf(code[0]) : 0;
    game.brokerIdx = idx >= 0 ? idx : 0;
    connectMQTT(code, false);
  };

  document.getElementById('btn-open-profile').onclick = () => {
    document.getElementById('lobby-modal').classList.remove('hidden');
  };

  document.getElementById('btn-close-insp').onclick = () => {
    game.selectedRegionId = null;
    game.selectedArmyIds = [];
    updateInspector();
    renderMap();
  };

  // ===== v1.6: HUD yüksekliği, mobil ordu çubuğu, sohbet daraltma =====
  (() => {
    const hud = document.getElementById('top-hud');
    if (window.ResizeObserver) new ResizeObserver(() => { if (hud.offsetHeight) document.documentElement.style.setProperty('--hud-h', hud.offsetHeight + 'px'); }).observe(hud);
    const cw = document.getElementById('chat-widget');
    cw.querySelector(':scope > div').onclick = () => cw.classList.toggle('collapsed');
    if (window.innerWidth <= 768) cw.classList.add('collapsed');
    const $ = id => document.getElementById(id);
    $('mab-multi').onclick = () => { game.multiSel = !game.multiSel; showDiplomaticToast(game.multiSel ? '☑️ Çoklu seçim açık: ordulara dokun' : 'Çoklu seçim kapalı'); syncMobileBar(); };
    $('mab-merge').onclick = () => $('btn-merge-army').click();
    $('mab-split').onclick = () => $('btn-split-army').click();
    $('mab-move').onclick = () => { $('btn-army-move-mode').click(); syncMobileBar(); };
    $('mab-clear').onclick = () => {
      game.selectedArmyIds = []; game.multiSel = false;
      if (game.armyMoveMode) $('btn-army-move-mode').click();
      updateInspector(); renderArmiesAndBattles();
    };
  })();
  function syncMobileBar() {
    const bar = document.getElementById('mobile-army-bar');
    if (!bar) return;
    const mine = game.armies.filter(a => game.selectedArmyIds.includes(a.id) && ownsArmy(a));
    bar.classList.toggle('hidden', !mine.length);
    document.body.classList.toggle('army-bar-on', mine.length > 0);
    document.getElementById('mab-count').textContent = `${mine.length} ordu • ${Math.round(mine.reduce((t, a) => t + a.count, 0))}⚔`;
    document.getElementById('mab-multi').classList.toggle('bg-emerald-600', !!game.multiSel);
    document.getElementById('mab-multi').classList.toggle('bg-slate-700', !game.multiSel);
    document.getElementById('mab-move').classList.toggle('bg-emerald-500', !!game.armyMoveMode);
    document.getElementById('mab-move').classList.toggle('bg-amber-600', !game.armyMoveMode);
  }

  // ===== v1.6: REHBER AI =====
  const KB = [
    [['basla','oda kur','katil','hazir','ulke sec','ilk adim','baslangic','nasil baslarim'],
     `🚀 Başlangıç:\n1) Profilini ayarla (isim, renk, foto).\n2) "Yeni Oda Kur" ile host ol ya da arkadaşının 5 harfli kodunu girip "Katıl"a bas.\n3) Haritadan ülkene tıkla → "🚩 Bu Ülkeyi Yönet".\n4) "✓ Hazır Ver". Host herkes hazırken "▶ Oyunu Başlat"a basar.\nOyun 1 Eylül 1939'da başlar. Bir ülkeyi aynı anda tek oyuncu yönetebilir; oyuncusu olmayan ülkeler bot.`],
    [['kontrol','tus','sag tik','sol tik','orta tus','shift','zoom','kaydir','fare'],
     `🖱️ Bilgisayar: Sol tık = eyalet/ordu seç • Sağ tık = (Hareket modu açıkken) orduyu hedefe gönder • Orta tuşla sürükle = kutuyla çoklu ordu seç • Shift/Ctrl+tık = orduyu seçime ekle • Tekerlek = zoom, sürükle = harita kaydır.`],
    [['mobil','telefon','dokun','basili','coklu sec','parmak','dokunmatik'],
     `📱 Mobil: Dokun = seç • Bir ordu rozetine basılı tut = çoklu seçim açılır, sonra diğer ordulara dokun • Altta çıkan çubukta ☑️ Çoklu, 🔗 Birleştir, ✂️ Böl, 📍 Hareket, ✖ Temizle var • Hareket modunu açıp hedef eyalete dokunursan ordu gider • İki parmakla yakınlaştır, tek parmakla kaydır. Sohbet kutusu üstte küçük; başlığına dokunup aç/kapa.`],
    [['eyalet','bolge','yildiz','harita','sinir'],
     `🗺️ Her ülke alanına göre 2–14 eyalete bölünür (çok küçükler tek parça). Eyalet adı ülke + yön (Kuzey, Merkez…) şeklindedir. ⭐ yıldız eyaletin büyüklüğüdür (1–3): barış masasında ilhak bütçesi yıldızla ölçülür. Her eyaletin ekonomi seviyesi, araştırma seviyesi ve kale seviyesi vardır. Bir eyaleti işgal etmek tüm ülkeyi vermez.`],
    [['ekonomi','altin','gelir','vergi','maas','para','yatirim','hafta'],
     `💰 Ekonomi (hafta = 7 oyun günü): Haftalık gelir = (eyaletlerin ekonomi seviyeleri toplamı × 45) × vergi çarpanı − ordu maaşı. Vergi: Düşük ×0.8, Orta ×1, Yüksek ×1.35. Maaş gideri: Düşük 10, Orta 30, Yüksek 60. Kendi eyaletinde "+ Yatırım" 1000💰 ile ekonomi veya araştırma seviyesini +1 yapar. Ayarlar: üstte 🏛️ Yönetim.`],
    [['arastirma','teknoloji','bilim','tech'],
     `🔬 Araştırma puanı haftada (eyaletlerin araştırma seviyesi toplamı × 8) artar ve teknolojini (20–100) yükseltir. Teknoloji savaş gücünü çarpar. Diplomasi panelinde "Teknoloji Al" 1600💰 karşılığı +60 araştırma verir.`],
    [['ordu','tumen','birlik','asker','birlestir','bol','terhis','hareket','insan gucu'],
     `🪖 Ordu: Kendi eyaletini seç → "+ Tümen Bas" (720💰 + 160👥) 3 birlikli ordu verir. Haftada her eyalet başına +25👥 gelir. Orduyu seç → 📍 Hareket Et modunu aç → hedefe sağ tık (mobilde dokun). Hız: Yavaş 6 / Normal 3 / Hızlı 1 gün. 🔗 Birleştir: aynı eyaletteki, savaşta olmayan ordular. ✂️ Böl: ikiye ayırır. Terhis: kısmi veya tam. Girebileceğin yerler: kendi, savaştığın, müttefik, vasal ve askeri erişim aldığın ülkeler.`],
    [['savas','ilan','dovus','muharebe','savasmak','saldir'],
     `⚔️ Savaş ilanı için karşı ülkeyle ilişkin −30 veya altında olmalı (💢 Hakaret −25 ilişki, 5 DP; iki hakaret yeter). Düşman ülkeyi seç → "Savaş İlan Et". Savaşan iki ordu aynı eyaletteyse çarpışır: güç = birlik × moral × teknoloji; her gün kayıp verirler. Yenilen ordunun morali −30 düşer ve geri çekilir (moral 20 altına inerse yok olur). Karşı taraf bot ise ordularını sana yollar.`],
    [['isgal','kusat','ele gecir','kale','sur','fort'],
     `🏴 İşgal: Düşman eyaletinde savunma ordusu yokken ordun durursa her gün işgal ilerler. Gereken süre = 3 + kale seviyesi × 2 gün. Sadece o eyalet alınır. 🏰 Kale: 1600💰, en fazla Sv.3, her seviye işgali +2 gün uzatır; kale düşünce seviyesi 1 azalır. Savaşı kazanan ordu işgali hızlandırır.`],
    [['diplomasi','iliski','ittifak','erisim','davet','dp','mudahale'],
     `🤝 Diplomasi (yabancı eyalete tıkla): İlişki Geliştir +15 (5 DP) • Hakaret −25 (5 DP) • Başkent Daveti +10 • İttifak: ilişki ≥ +30 • Askeri Erişim: ilişki ≥ +10 (ordun onun topraklarında gezebilir) • Teknoloji Al: 1600💰 → +60 araştırma, +8 ilişki. DP (diplomatik puan) haftada +4 artar. ÖNEMLİ: karşı ülkeyi bir OYUNCU yönetiyorsa İttifak, Askeri Erişim, Başkent Daveti, Teknoloji Takası ve Barış teklifleri onun Kabul/Reddet demesine bağlıdır (üstte teklif kartı çıkar, 90 sn cevap verilmezse reddedilir). Bot ülkeler teklifi hemen kabul eder. 💔 İttifakı Boz (−20 ilişki) ve 🚫 Erişimini Kaldır tek taraflı yapılabilir; savaş ilan edince ittifak/erişim otomatik biter. İlişki Geliştir/Hakaret karşı oyuncuya bildirim düşer. Üstteki "Diplomasi" harita modu renkleri: sarı=sen, mavi=müttefik, kırmızı=savaş, açık mavi=erişim, yeşil/turuncu=ilişki.`],
    [['baris','anlasma','tazminat','beyaz','ilhak','vasal','yuzde','ustunluk'],
     `🕊️ Barış: Üstte ortadaki savaş rozetine (⚔️ Savaş %…) tıkla → Barış Masası. Üstünlük %, düşman eyaletlerinin ne kadarını işgal ettiğindir. Seçenekler: Beyaz Barış (≥%10) • Tazminat +1000💰 (≥%25) • Vasal Yap (≥%50) • Eyalet Al: düşman eyaletlerini tek tek seç; yıldız bütçen düşmanın toplam yıldızının en fazla %25'idir (üstünlüğe göre ölçeklenir, her zaman en az 1 eyalet), her eyaletin yıldız maliyeti var — yani bir ülkeyi tamamen işgal etsen bile toprağının sadece 1/4'ünü alabilirsin. %70+ ise istediğini dayatırsın. Seçmediğin işgal toprakları sahibine döner. Karşılıklı barış için masadaki "Karşılıklı Barış Teklif Et" butonu karşı oyuncuya sorar. Tazminat, karşı tarafın elindeki altından fazla çekilemez. Kazanan oyuncuysa barışı kendisi imzalar; sadece bot-bot savaşları otomatik biter.`],
    [['moral'],
     `🎖️ Moral haftalık değişir: Maaş Yüksek +8, Orta +1, Düşük −7; Vergi Yüksek −3, Düşük +2. Düşük moral savaş gücünü düşürür.`],
    [['multi','coklu oyuncu','mqtt','baglan','sunucu','host','oda kodu','arkadas','senkron'],
     `🌐 Multiplayer: Host oyunu hesaplar, diğerleri onu izler; host çıkarsa oyun durur. Oyun hızını yalnızca host değiştirir. Oda kodunun ilk harfi sunucuyu belirtir (A=EMQX, B=HiveMQ, C=Mosquitto), herkes aynı kodla aynı sunucuya bağlanır. Bağlanamıyorsan VPN/güvenlik duvarını kapat, yeni oda kur. Yeşil nokta bağlıyız demek; üstüne gelince sunucu adı görünür.`],
    [['sohbet','zar','chat','haber','/me','rp'],
     `💬 Sohbet: /zar → 1–100 zar atar • /me eylem → "* Adın eylem" yazar • Haber Ajansı savaş ilanı, işgal ve barışı otomatik duyurur • Kendi mesajını 🗑️ ile silebilirsin.`],
    [['hiz','durdur','1x','5x','zaman','tarih'],
     `⏱️ Üstteki ⏸ ve 1x–5x düğmeleri oyun hızını belirler (yalnızca host). Her tik bir oyun günüdür; haftalık gelir 7 günde bir işler.`],
    [['strateji','taktik','ipucu','tavsiye','nasil kazan','kazanma','ne yapmaliyim'],
     `🧠 İpuçları: 1) Önce ekonomi yatırımı, sonra ordu. 2) Kale sınır eyaletlerine. 3) Orduları dağıtma, birleştirip saldır. 4) Savaşmadan önce müttefik kur, askeri erişim al. 5) Küçük komşudan başla; eyaletleri tek tek al. 6) Vasal kökenli ülkeler ek gelir getirir. Resmi bir kazanma koşulu yok; hedefi RP ile siz belirlersiniz.`],
    [['sen kimsin','kimsin','yapay zeka','claude','api'],
     `🤖 Ben oyunun yerleşik rehberiyim: oyun kurallarını bilen, anahtar kelimelerle çalışan bir yardımcıyım. ⚙️ Claude'dan Anthropic API anahtarını girersen aynı bilgilerle gerçek Claude ile sohbet edersin.`]
  ];
  const AI_CHIPS = ['Nasıl başlarım?', 'Ordu nasıl birleştirilir?', 'Barış nasıl yapılır?', 'Savaş nasıl ilan edilir?', 'Ekonomi nasıl işler?', 'Mobilde nasıl oynarım?'];
  const AI_MODEL_DEFAULT = 'claude-sonnet-5-5', AI_MODEL_FALLBACK = 'claude-sonnet-4-20250514';
  let AI_MODEL = AI_MODEL_DEFAULT;
  try { AI_MODEL = localStorage.getItem('msz_ai_model') || AI_MODEL_DEFAULT; } catch (_) {}
  const aiState = { hist: [], busy: false, key: '' };
  try { aiState.key = localStorage.getItem('msz_ai_key') || ''; } catch (_) {}
  const nrm = t => String(t || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function aiLocal(q) {
    const n = nrm(q);
    if (/^(selam|merhaba|hey|slm|naber)/.test(n)) return 'Selam komutan! Oyunla ilgili her şeyi sorabilirsin: başlangıç, ordu, savaş, barış, ekonomi, diplomasi, mobil kontroller…';
    if (/(hepsi|her sey|ozet|rehber|ogret)/.test(n)) return KB.slice(0, 4).map(k => k[1]).join('\n\n') + '\n\nDevamı için konu sor: ordu, savaş, işgal, barış, ekonomi, diplomasi, multiplayer…';
    let best = null, bs = 0;
    KB.forEach(([keys, ans]) => { let sc = 0; keys.forEach(k => { if (n.includes(k)) sc += k.length; }); if (sc > bs) { bs = sc; best = ans; } });
    return best || 'Bunu tam anlayamadım. Şunları sorabilirsin: başlangıç, kontroller, mobil, eyalet, ekonomi, araştırma, ordu, savaş, işgal/kale, diplomasi, barış/vasal, moral, multiplayer, sohbet komutları, strateji.';
  }
  function aiAdd(role, text) {
    const box = document.getElementById('ai-messages');
    const d = document.createElement('div');
    d.className = 'max-w-[92%] px-2.5 py-2 rounded-xl whitespace-pre-wrap leading-snug ' + (role === 'user' ? 'ml-auto bg-violet-600 text-white' : 'bg-slate-800 text-slate-100 border border-slate-700');
    d.textContent = text;
    box.appendChild(d); box.scrollTop = box.scrollHeight;
    return d;
  }
  async function aiClaude(q) {
    const sys = 'Sen "MSZ World RP 1939" adlı tarayıcı strateji oyununun Türkçe rehberisin. Kısa, net ve arkadaşça cevap ver. Aşağıdaki oyun kurallarına dayan; bilmediğini uydurma, "bu oyunda yok" de.\n\n' + KB.map(k => k[1]).join('\n\n');
    const doFetch = (model) => fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': aiState.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model, max_tokens: 700, system: sys, messages: aiState.hist.slice(-10) })
    });
    let res = await doFetch(AI_MODEL); let data = await res.json();
    // model adı 404 verirse güvenilir yedek modele otomatik geç
    if ((res.status === 404 || (data && data.error && data.error.type === 'not_found_error')) && AI_MODEL !== AI_MODEL_FALLBACK) {
      res = await doFetch(AI_MODEL_FALLBACK); data = await res.json();
      if (res.ok) { AI_MODEL = AI_MODEL_FALLBACK; try { localStorage.setItem('msz_ai_model', AI_MODEL); } catch (_) {} aiRefreshMode(); }
    }
    if (!res.ok) throw new Error((data && data.error && data.error.message) || ('HTTP ' + res.status));
    return (data.content || []).map(c => c.text || '').join('').trim() || '…';
  }
  async function aiAsk(q) {
    if (aiState.busy || !q.trim()) return;
    aiAdd('user', q); aiState.hist.push({ role: 'user', content: q });
    const wait = aiAdd('ai', '…');
    aiState.busy = true;
    let ans;
    if (aiState.key) {
      try { ans = await aiClaude(q); }
      catch (e) { ans = '⚠️ Claude API hatası: ' + e.message + '\n\nYerleşik rehber cevabı:\n' + aiLocal(q); }
    } else ans = aiLocal(q);
    wait.textContent = ans; aiState.hist.push({ role: 'assistant', content: ans });
    aiState.busy = false;
    document.getElementById('ai-messages').scrollTop = 1e6;
  }
  function aiRefreshMode() {
    document.getElementById('ai-mode').textContent = aiState.key ? `Claude modu (${AI_MODEL})` : 'Yerleşik rehber modu (kural tabanlı) • ⚙️ ile Claude bağla';
  }
  (() => {
    const $ = id => document.getElementById(id);
    const open = () => {
      $('ai-modal').classList.remove('hidden');
      if (!$('ai-messages').children.length) aiAdd('ai', 'Selam! Ben Rehber AI 🤖 Oyunu baştan sona öğretebilirim: başlangıç, kontroller, ordu, savaş, işgal, barış, ekonomi, diplomasi, multiplayer, mobil… Aşağıdan bir soru seç ya da yaz.\n\nNot: Şu an yerleşik, kural tabanlı rehber modundayım. ⚙️ Claude ile API anahtarı girersen gerçek Claude ile sohbet edersin.');
      aiRefreshMode(); $('ai-input').focus();
    };
    $('btn-open-ai').onclick = open; $('btn-open-ai-hud').onclick = open;
    $('btn-ai-close').onclick = () => $('ai-modal').classList.add('hidden');
    $('btn-ai-settings').onclick = () => { $('ai-settings').classList.toggle('hidden'); $('ai-key-input').value = aiState.key; };
    $('btn-ai-key-save').onclick = () => { aiState.key = $('ai-key-input').value.trim(); try { localStorage.setItem('msz_ai_key', aiState.key); } catch (_) {} aiRefreshMode(); showDiplomaticToast(aiState.key ? '🤖 Claude modu açıldı' : 'Yerleşik rehber modu'); };
    $('btn-ai-key-clear').onclick = () => { aiState.key = ''; $('ai-key-input').value = ''; try { localStorage.removeItem('msz_ai_key'); } catch (_) {} aiRefreshMode(); };
    AI_CHIPS.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.className = 'px-2 py-1 rounded-full bg-slate-800 border border-slate-600 text-[11px] text-violet-200 shrink-0'; b.textContent = c; b.onclick = () => aiAsk(c); $('ai-chips').appendChild(b); });
    $('ai-form').onsubmit = e => { e.preventDefault(); const v = $('ai-input').value; $('ai-input').value = ''; aiAsk(v); };
  })();

  // ===================== v1.7 =====================
  const $id = id => document.getElementById(id);
  const toast = t => showDiplomaticToast(t);
  const esc17 = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const myNat = () => game.nations[profile.nationId];
  const natName = id => (game.nations[id] && game.nations[id].name) || id;
  const natFlag = id => (game.nations[id] && game.nations[id].flag) || '🏳️';
  const landNations = () => [...new Set(game.regions.filter(r => !r.sea).map(r => r.owner))].filter(id => game.nations[id]).sort((a, b) => natName(a).localeCompare(natName(b), 'tr'));
  const myPact = () => Object.values(game.pacts).find(p => p.members.includes(profile.nationId)) || null;
  const IDEOS = ['Demokratik Cumhuriyet', 'Monarşi', 'Faşist', 'Komünist', 'Otoriter', 'Askeri Cunta', 'Teokrasi'];
  const IDEO_COLOR = { 'Demokratik Cumhuriyet': '#2563eb', 'Monarşi': '#a16207', 'Faşist': '#7f1d1d', 'Komünist': '#dc2626', 'Otoriter': '#4b5563', 'Askeri Cunta': '#166534', 'Teokrasi': '#7c3aed' };
  function setRegionOwner(regId, to) { const r = game.regions.find(x => x.id === regId); if (r) { r.owner = to; r.coreOwner = to; r.occupyProgress = 0; r.occupyBy = null; } }

  // ---- UI enjeksiyonu ----
  document.body.insertAdjacentHTML('beforeend', `
  <div id="headline-layer"></div>
  <div id="news-modal" class="hidden fixed inset-0 z-[56] flex items-center justify-center bg-black/70 p-4"><div class="glass w-full max-w-md rounded-2xl p-4 text-xs border border-slate-700">
    <div class="flex justify-between mb-2"><b class="text-sm text-white">📰 Dünya Basınına Bildiri</b><button id="news-close" class="text-slate-400">✕</button></div>
    <textarea id="news-text" maxlength="140" rows="3" class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" placeholder="Ankara Hükümeti Boğazlar'da Seferberlik İlan Etti!"></textarea>
    <div class="grid grid-cols-2 gap-2 mt-2"><button id="news-normal" class="py-2 rounded-lg bg-amber-600 text-white font-bold">Yayınla (400💰)</button><button id="news-flash" class="py-2 rounded-lg bg-rose-700 text-white font-bold">🚨 Flaş Manşet (600💰)</button></div>
  </div></div>
  <div id="pact-modal" class="hidden fixed inset-0 z-[56] flex items-center justify-center bg-black/70 p-4"><div id="pact-body" class="glass w-full max-w-md rounded-2xl p-4 text-xs border border-slate-700 max-h-[85vh] overflow-y-auto"></div></div>`);

  $id('btn-open-ai-hud').insertAdjacentHTML('beforebegin', `<button id="btn-news" class="px-2.5 py-1 rounded bg-rose-700 hover:bg-rose-600 text-white font-semibold" title="Dünya Basınına Bildiri">📰</button><button id="btn-pacts" class="px-2.5 py-1 rounded bg-sky-700 hover:bg-sky-600 text-white font-semibold">🤝 Pakt</button>`);
  $id('chat-input').placeholder = 'RP mesajı • /p mesaj = pakt sohbeti';

  $id('gov-modal').querySelector('.space-y-4').insertAdjacentHTML('beforeend', `
    <div class="border-t border-slate-700 pt-3 space-y-2"><label class="block font-bold text-slate-300">🎭 Devlet Kimliği (ihtilal / darbe / rejim değişikliği)</label>
      <input id="gov-name" maxlength="28" placeholder="Devlet adı" class="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white">
      <input id="gov-leader" maxlength="28" placeholder="Lider adı" class="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white">
      <div class="grid grid-cols-3 gap-2"><select id="gov-ideo" class="col-span-2 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white">${IDEOS.map(i => `<option>${i}</option>`).join('')}</select><input id="gov-flag" maxlength="4" placeholder="🏴 bayrak" class="bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white text-center"></div>
      <div class="flex items-center gap-2"><span class="text-slate-400">Harita rengi</span><input id="gov-color" type="color" class="h-7 w-12 bg-transparent"><button id="gov-apply" class="flex-1 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold">Uygula</button></div>
      <button id="gov-indep" class="hidden w-full py-1.5 rounded bg-rose-800 hover:bg-rose-700 text-white font-bold">🗽 Bağımsızlık İlan Et (vasallıktan çık)</button>
    </div>`);

  $id('btn-build-fort').parentElement.insertAdjacentHTML('afterend', `<div class="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800"><div class="font-bold text-slate-200 mb-1.5">🎁 Eyalet Hediye Et</div><div class="flex gap-1.5"><select id="gift-target" class="flex-1 min-w-0 bg-slate-800 border border-slate-600 rounded px-1.5 py-1 text-white"></select><button id="btn-gift-region" class="px-2 rounded bg-teal-700 hover:bg-teal-600 text-white font-bold">Devret</button></div></div>`);

  $id('btn-diplo-war').insertAdjacentHTML('beforebegin', `<button id="btn-send-gold" class="py-1.5 px-2 rounded bg-amber-700 hover:bg-amber-600 text-white font-semibold">💸 Altın Gönder</button><button id="btn-send-mp" class="py-1.5 px-2 rounded bg-emerald-800 hover:bg-emerald-700 text-white font-semibold">👥 İnsan Gücü Gönder</button><button id="btn-ultimatum" class="py-1.5 px-2 rounded bg-orange-800 hover:bg-orange-700 text-white font-semibold">📜 Ultimatom (bu eyalet)</button><button id="btn-guarantee" class="py-1.5 px-2 rounded bg-cyan-800 hover:bg-cyan-700 text-white font-semibold">🛡️ Garanti Ver / Kaldır</button>`);

  function refreshGiftTargets() {
    const sel = $id('gift-target'); if (!sel) return;
    const ids = landNations().filter(id => id !== profile.nationId), key = ids.join(',');
    if (sel.dataset.k === key) return;
    const keep = sel.value; sel.dataset.k = key;
    sel.innerHTML = ids.map(id => `<option value="${esc17(id)}">${esc17(natFlag(id) + ' ' + natName(id))}</option>`).join('');
    if (ids.includes(keep)) sel.value = keep;
  }

  // ---- Ülke kimliği ----
  function applyNationMeta(id, m, flagEmoji) {
    const n = game.nations[id]; if (!n) return;
    Object.assign(n, m, { custom: true });
    if (flagEmoji) n.flagSvg = '';
    if (id === profile.nationId) $id('hud-nation-badge').textContent = `${n.flag} ${n.name}`;
  }
  $id('btn-gov-modal').addEventListener('click', () => {
    const n = myNat(); if (!n) return;
    $id('gov-name').value = n.name; $id('gov-leader').value = n.leader || ''; $id('gov-ideo').value = n.ideology || IDEOS[0];
    $id('gov-flag').value = ''; $id('gov-color').value = /^#[0-9a-f]{6}$/i.test(n.color) ? n.color : '#64748b';
    $id('gov-indep').classList.toggle('hidden', !getOverlord(n.id));
  });
  $id('gov-apply').onclick = () => {
    const n = myNat(); if (!n) return toast('Önce bir ülke seç.');
    const flag = $id('gov-flag').value.trim().slice(0, 4), color = $id('gov-color').value;
    const meta = { name: $id('gov-name').value.trim().slice(0, 28) || n.name, leader: $id('gov-leader').value.trim().slice(0, 28), ideology: $id('gov-ideo').value, flag: flag || n.flag, color: /^#[0-9a-f]{6}$/i.test(color) ? color : n.color };
    const old = n.name; const oldIdeo = n.ideology || IDEOS[0];
    if (meta.ideology !== oldIdeo) { meta.color = IDEO_COLOR[meta.ideology] || meta.color; }
    applyNationMeta(n.id, meta, !!flag);
    if (meta.ideology !== oldIdeo) { const hl = `🗳️ ${meta.name}: rejim ${oldIdeo} → ${meta.ideology}`; showHeadline(n.id, hl, true); broadcastAction({ type: 'HEADLINE', nationId: n.id, text: hl, flash: true, cost: 0 }); }
    broadcastAction({ type: 'NATION_META', nationId: n.id, meta, flagEmoji: !!flag });
    if (game.isHost) announce(`📛 ${old} artık "${meta.name}" adıyla anılıyor • Lider: ${meta.leader || '—'} • Rejim: ${meta.ideology}`);
    renderMap(); updateInspector(); renderPlayersList(); toast('🎭 Devlet kimliği güncellendi.');
  };
  function doIndependence(id) {
    const ov = getOverlord(id); if (!ov) return;
    game.vassals[ov].delete(id); delete game.allies[relKey(id, ov)];
    setRelation(id, ov, -60);
    game.wars.push({ id: 'W_' + Date.now(), attacker: id, defender: ov, score: 0 });
    if (game.isHost) { announce(`🗽 ${natName(id)}, ${natName(ov)} egemenliğine başkaldırdı ve bağımsızlığını ilan etti!`); sendBotArmiesToBattle(id, ov); }
    updateActiveWarsHUD(); renderMap(); updateInspector();
  }
  $id('gov-indep').onclick = () => {
    const n = myNat(); if (!n || !getOverlord(n.id)) return;
    if (!confirm('Bağımsızlık ilan edersen lordunla savaşa girersin. Devam?')) return;
    doIndependence(n.id); broadcastAction({ type: 'INDEPENDENCE', nationId: n.id });
    $id('gov-modal').classList.add('hidden'); toast('🗽 Bağımsızlık ilan edildi!');
  };

  // ---- Kaynak transferi / eyalet hediyesi ----
  function applyTransfer(f, t, kind, amt) {
    const a = game.nations[f], b = game.nations[t], k = kind === 'gold' ? 'gold' : 'mp';
    if (!a || !b) return;
    a[k] = (a[k] || 0) - amt; b[k] = (b[k] || 0) + amt;
    setRelation(f, t, getRelation(f, t) + 3); updateTopHUD();
  }
  function sendTransfer(kind) {
    const t = getTargetForeignNation(), me = myNat();
    if (!t || !me) return;
    if (!game.started) return toast('Oyun başlamadan kaynak gönderilemez.');
    const lab = kind === 'gold' ? 'altın' : 'insan gücü', have = Math.floor(kind === 'gold' ? me.gold : me.mp);
    const raw = prompt(`${natName(t)} ülkesine kaç ${lab} gönderilsin? (Elindeki: ${have})`);
    if (raw === null) return;
    const amt = Math.floor(Number(raw));
    if (!(amt >= 1) || amt > have) return toast('Geçersiz miktar.');
    applyTransfer(me.id, t, kind, amt);
    broadcastAction({ type: 'TRANSFER', from: me.id, to: t, kind, amount: amt });
    if (game.isHost) announce(`📦 ${me.name}, ${natName(t)} ülkesine ${amt} ${kind === 'gold' ? '💰 altın' : '👥 insan gücü'} yardımı gönderdi.`);
    toast(`📦 ${amt} ${lab} gönderildi.`); updateInspector();
  }
  $id('btn-send-gold').onclick = () => sendTransfer('gold');
  $id('btn-send-mp').onclick = () => sendTransfer('mp');
  $id('btn-gift-region').onclick = () => {
    const reg = game.regions.find(r => r.id === game.selectedRegionId), to = $id('gift-target').value;
    if (!game.started) return toast('Oyun başlamadan eyalet devredilemez.');
    if (!reg || reg.owner !== profile.nationId || !to) return;
    if (reg.occupyBy) return toast('İşgal altındaki eyalet devredilemez.');
    if (game.regions.filter(r => !r.sea && r.owner === profile.nationId).length <= 1) return toast('Son eyaletini devredemezsin.');
    if (!confirm(`${reg.name} eyaleti ${natName(to)} ülkesine hediye edilsin mi? (kalıcı)`)) return;
    setRegionOwner(reg.id, to);
    broadcastAction({ type: 'GIFT_REGION', regId: reg.id, from: profile.nationId, to });
    if (game.isHost) announce(`🎁 ${natName(profile.nationId)}, ${reg.name} eyaletini ${natName(to)} ülkesine devretti.`);
    renderMap(); updateInspector(); updateTopHUD();
  };

  // ---- Garanti & Ultimatom ----
  $id('btn-guarantee').onclick = () => {
    const t = getTargetForeignNation(), me = myNat();
    if (!t || !me) return;
    const k = me.id + '>' + t;
    if (game.guarantees[k]) {
      delete game.guarantees[k]; broadcastAction({ type: 'GUARANTEE', from: me.id, to: t, on: false }); return toast('🛡️ Garanti kaldırıldı.');
    }
    if (areAtWar(me.id, t) || getRelation(me.id, t) < 0) return toast('Savaştığın ya da ilişkisi negatif ülkeyi garanti edemezsin.');
    propose('guarantee', t); return;
  };
  function applyGuarantees(att, def) {
    const gs = new Set();
    Object.keys(game.guarantees).forEach(k => { const [g, d] = k.split('>'); if (d === def) gs.add(g); });
    Object.values(game.pacts).forEach(p => { if (p.members.includes(def) && !p.members.includes(att)) p.members.forEach(m => gs.add(m)); });
    gs.delete(att); gs.delete(def);
    gs.forEach(g => {
      if (!game.nations[g] || areAtWar(g, att)) return;
      delete game.allies[relKey(g, att)]; delete game.access[`${g}->${att}`]; delete game.access[`${att}->${g}`];
      game.wars.push({ id: 'W_' + Date.now() + '_' + g, attacker: att, defender: g, score: 0 });
      if (g === profile.nationId) toast(`🛡️ ${natName(def)} saldırıya uğradı: garanti/pakt gereği ${natName(att)} ile savaştasın!`);
      if (game.isHost) { announce(`🛡️ ${natName(g)}, ${natName(def)} için verdiği garanti/pakt gereği ${natName(att)} ile savaşa girdi!`); sendBotArmiesToBattle(att, g); }
    });
    updateActiveWarsHUD(); renderMap();
  }
  $id('btn-ultimatum').onclick = () => {
    const reg = game.regions.find(r => r.id === game.selectedRegionId), me = myNat();
    if (!reg || !me || reg.sea || reg.owner === me.id) return toast('Önce yabancı bir eyalet seç.');
    if (!game.started) return toast('Oyun başlamadan ultimatom verilemez.');
    const t = reg.owner;
    if (areAtWar(me.id, t)) return toast('Zaten savaştasınız.');
    if (hasPlayer(t)) { propose('ultimatum', t, { regionId: reg.id }); return; }
    const str = id => game.armies.filter(a => a.nationId === id).reduce((s, a) => s + a.count * (a.morale / 100), 0);
    if (str(me.id) > str(t) * 1.3) {
      setRegionOwner(reg.id, me.id); broadcastAction({ type: 'GIFT_REGION', regId: reg.id, from: t, to: me.id });
      if (game.isHost) announce(`📜 ${natName(t)}, ${me.name} ultimatomunu kabul etti ve ${reg.name} eyaletini devretti.`);
      toast(`📜 ${natName(t)} ultimatomu kabul etti: ${reg.name} sana geçti.`);
    } else {
      setRelation(me.id, t, Math.min(getRelation(me.id, t), -40));
      broadcastAction({ type: 'RELATION', a: me.id, b: t, value: getRelation(me.id, t) });
      toast('📜 Ultimatom reddedildi. İlişki −40: artık savaş ilan edebilirsin.');
    }
    renderMap(); updateInspector(); updateTopHUD();
  };
  function respondV17(m, ok) {
    const a = m.from, b = m.to;
    if (ok) {
      if (m.kind === 'pactinvite') { const p = game.pacts[m.pactId]; if (p && !p.members.includes(b)) { p.members = [...p.members, b]; setPact(p); broadcastAction({ type: 'PACT_SET', pact: p }); } }
      else if (m.kind === 'guarantee' || m.kind === 'defpact') {
        game.guarantees[a + '>' + b] = true; broadcastAction({ type: 'GUARANTEE', from: a, to: b, on: true });
        if (m.kind === 'defpact') { game.guarantees[b + '>' + a] = true; broadcastAction({ type: 'GUARANTEE', from: b, to: a, on: true }); }
        if (game.isHost) announce(`🛡️ ${natName(a)} ve ${natName(b)} ${m.kind === 'defpact' ? 'savunma paktı imzaladı' : 'garanti anlaşması yaptı'}.`);
      }
      else if (m.kind === 'warcall') { joinWar(b, m.enemy); }
      else if (m.kind === 'ultimatum') { setRegionOwner(m.regionId, a); broadcastAction({ type: 'GIFT_REGION', regId: m.regionId, from: b, to: a }); }
    } else if (m.kind === 'ultimatum') {
      setRelation(a, b, Math.min(getRelation(a, b), -40)); broadcastAction({ type: 'RELATION', a, b, value: getRelation(a, b) });
    }
    broadcastAction({ type: 'PROPOSAL_REPLY', kind: m.kind, from: a, to: b, accepted: !!ok });
    if (!game._botResp) toast(ok ? '✅ Teklifi kabul ettin.' : '❌ Teklifi reddettin.');
    renderMap(); updateInspector(); updateTopHUD(); refreshPacts();
  }

  // ---- Manşet sistemi ----
  function showHeadline(nid, text, flash) {
    const box = $id('diplo-alert-container'), el = document.createElement('div');
    el.className = 'headline' + (flash ? ' flash' : '');
    const h = document.createElement('div'); h.className = 'hl-src'; h.textContent = `${flash ? '🚨 FLAŞ HABER • ' : '📰 '}${natFlag(nid)} ${natName(nid)} Basın Bürosu`;
    const t = document.createElement('div'); t.className = 'hl-txt'; t.textContent = String(text || '').slice(0, 140);
    el.append(h, t); box.appendChild(el);
    setTimeout(() => { el.classList.add('toast-out'); setTimeout(() => el.remove(), 320); }, flash ? 14000 : 9000);
  }
  function publishNews(flash) {
    const me = myNat();
    if (!me) return toast('Önce bir ülke seç.');
    if (!game.started) return toast('Oyun başlamadan bildiri yayınlanamaz.');
    const text = $id('news-text').value.trim().slice(0, 140); if (!text) return;
    const cost = flash ? 600 : 400;
    if (me.gold < cost) return toast(`Yetersiz altın (${cost}💰 gerekli).`);
    me.gold -= cost; updateTopHUD();
    showHeadline(me.id, text, flash);
    broadcastAction({ type: 'HEADLINE', nationId: me.id, text, flash, cost });
    $id('news-text').value = ''; $id('news-modal').classList.add('hidden');
  }
  $id('btn-news').onclick = () => $id('news-modal').classList.remove('hidden');
  $id('news-close').onclick = () => $id('news-modal').classList.add('hidden');
  $id('news-normal').onclick = () => publishNews(false);
  $id('news-flash').onclick = () => publishNews(true);

  // ---- Çoklu pakt sistemi ----
  function setPact(p, del) {
    const old = game.pacts[p.id], oldM = old ? old.members : [], newM = del ? [] : p.members;
    if (del) delete game.pacts[p.id]; else game.pacts[p.id] = p;
    oldM.filter(x => !newM.includes(x)).forEach(a => oldM.forEach(b => { if (a !== b) delete game.allies[relKey(a, b)]; }));
    newM.forEach(a => newM.forEach(b => { if (a !== b) game.allies[relKey(a, b)] = true; }));
    renderMap();
  }
  function openPacts() { $id('pact-modal').classList.remove('hidden'); refreshPacts(); }
  function refreshPacts() {
    if ($id('pact-modal').classList.contains('hidden')) return;
    const box = $id('pact-body'), me = profile.nationId, mine = myPact();
    let h = `<div class="flex justify-between mb-3"><b class="text-sm text-white">🤝 Paktlar</b><button id="pact-close" class="text-slate-400">✕</button></div>`;
    const list = Object.values(game.pacts);
    h += list.length ? list.map(p => `<div class="mb-2 p-2 rounded-lg bg-slate-900/80 border border-slate-700"><b class="text-amber-300">${esc17(p.name)}</b> <span class="text-slate-400">• Lider: ${esc17(natFlag(p.leader) + ' ' + natName(p.leader))}</span><div class="text-slate-300 mt-1">${p.members.map(m => esc17(natFlag(m) + ' ' + natName(m))).join(', ')}</div></div>`).join('') : `<div class="text-slate-400 mb-2">Henüz kurulmuş pakt yok.</div>`;
    if (!me) h += `<div class="text-amber-300">Önce bir ülke seç.</div>`;
    else if (!mine) h += `<div class="mt-2 flex gap-1.5"><input id="pact-name" maxlength="24" placeholder="Pakt adı (Mihver, Komintern, Balkan Antantı…)" class="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white"><button id="pact-create" class="px-3 rounded bg-emerald-600 text-white font-bold">Kur</button></div>`;
    else {
      h += `<div class="mt-2 text-slate-300">Üyesin: <b>${esc17(mine.name)}</b> • Pakt sohbeti için sohbete <code>/p mesaj</code> yaz. Üyeler birbirine müttefiktir; üyeye saldırı paktı savaşa sokar.</div>`;
      if (mine.leader === me) {
        const cands = landNations().filter(id => !mine.members.includes(id));
        h += `<div class="mt-2 flex gap-1.5"><select id="pact-invite-sel" class="flex-1 min-w-0 bg-slate-800 border border-slate-600 rounded px-1.5 py-1 text-white">${cands.map(id => `<option value="${esc17(id)}">${esc17(natFlag(id) + ' ' + natName(id))}</option>`).join('')}</select><button id="pact-invite" class="px-3 rounded bg-sky-700 text-white font-bold">Davet Et</button></div><button id="pact-disband" class="mt-2 w-full py-1.5 rounded bg-rose-800 text-white font-bold">Paktı Dağıt</button>`;
      } else h += `<button id="pact-leave" class="mt-2 w-full py-1.5 rounded bg-rose-800 text-white font-bold">Pakttan Ayrıl</button>`;
    }
    box.innerHTML = h;
    const on = (id, fn) => { const e = box.querySelector('#' + id); if (e) e.onclick = fn; };
    on('pact-close', () => $id('pact-modal').classList.add('hidden'));
    on('pact-create', () => {
      const name = box.querySelector('#pact-name').value.trim().slice(0, 24); if (!name) return;
      const p = { id: 'PK_' + Date.now().toString(36), name, leader: me, members: [me] };
      setPact(p); broadcastAction({ type: 'PACT_SET', pact: p });
      if (game.isHost) announce(`🤝 ${natName(me)} "${name}" paktını kurdu!`);
      refreshPacts();
    });
    on('pact-invite', () => {
      const to = box.querySelector('#pact-invite-sel').value; if (!to) return;
      if (getRelation(me, to) < 0) return toast('Davet için ilişki en az 0 olmalı.');
      return void propose('pactinvite', to, { pactId: mine.id });
      mine.members = [...mine.members, to]; setPact(mine); broadcastAction({ type: 'PACT_SET', pact: mine });
      if (game.isHost) announce(`🤝 ${natName(to)}, "${mine.name}" paktına katıldı.`);
      toast(`🤝 ${natName(to)} pakta katıldı.`); refreshPacts();
    });
    on('pact-disband', () => { setPact(mine, true); broadcastAction({ type: 'PACT_SET', pact: mine, del: true }); if (game.isHost) announce(`💥 "${mine.name}" paktı dağıtıldı.`); refreshPacts(); });
    on('pact-leave', () => { const np = { ...mine, members: mine.members.filter(x => x !== me) }; setPact(np); broadcastAction({ type: 'PACT_SET', pact: np }); refreshPacts(); });
  }
  $id('btn-pacts').onclick = openPacts;

  // ---- Uzaktan gelen v1.7 eylemleri ----
  function handleV17Action(m) {
    switch (m.type) {
      case 'TRANSFER': applyTransfer(m.from, m.to, m.kind, Number(m.amount) || 0); if (m.to === profile.nationId) toast(`📦 ${natName(m.from)} sana ${m.amount} ${m.kind === 'gold' ? '💰 altın' : '👥 insan gücü'} gönderdi!`); return true;
      case 'GIFT_REGION': { const r = game.regions.find(x => x.id === m.regId); setRegionOwner(m.regId, m.to); if (m.to === profile.nationId) toast(`🎁 ${r ? r.name : 'Eyalet'} sana devredildi!`); renderMap(); updateInspector(); updateActiveWarsHUD(); return true; }
      case 'NATION_META': { const old = natName(m.nationId); applyNationMeta(m.nationId, m.meta, m.flagEmoji); if (game.isHost) announce(`📛 ${old} artık "${m.meta.name}" adıyla anılıyor • Lider: ${m.meta.leader || '—'} • Rejim: ${m.meta.ideology}`); renderMap(); updateInspector(); renderPlayersList(); return true; }
      case 'HEADLINE': { const n = game.nations[m.nationId]; if (n) n.gold -= Number(m.cost) || 0; showHeadline(m.nationId, m.text, m.flash); updateTopHUD(); return true; }
      case 'PACT_SET': setPact(m.pact, m.del); refreshPacts(); return true;
      case 'GUARANTEE': if (m.on) game.guarantees[m.from + '>' + m.to] = true; else delete game.guarantees[m.from + '>' + m.to]; return true;
      case 'DISASTER': { const r = game.regions.find(x => x.id === m.regId); if (r) { r.ecoLvl = m.ecoTo; r.sciLvl = m.sciTo; } showDisaster(m); updateTopHUD(); renderMap(); return true; }
      case 'MOON_SEND': moonLand(m.nationId, m.armyIds || []); return true;
      case 'ANNEX_VASSAL': applyAnnexVassal(m.overlord, m.vassal); return true;
      case 'KICK': if (m.id === profile.id) { toast('Oda sahibi seni odadan çıkardı.'); location.reload(); return true; } delete game.players[m.id]; renderPlayersList(); return true;
      case 'INDEPENDENCE': doIndependence(m.nationId); return true;
      case 'BANK_DEP': applyBankDeposit(m.nationId, m.dep); renderBank(); return true;
      case 'BUILD_NUKEPLANT': { const n = game.nations[m.nationId], r = game.regions.find(x => x.id === m.regId); if (n) n.gold -= 1000000; if (r) r.nukePlant = true; renderMap(); updateTopHUD(); return true; }
      case 'MAKE_NUKE': { const n = game.nations[m.nationId]; if (n) { n.gold -= 100000; n.nukes = (Number(n.nukes) || 0) + 1; } updateTopHUD(); return true; }
      case 'NUKE': applyNuke(m.regId, m.nationId); return true;
      case 'BANK_WD': applyBankWithdraw(m.nationId, m.depId, Number(m.value) || 0); renderBank(); return true;
      case 'FAC_BUILD': applyFacBuild(m.nationId, m.name, m.regId, m.pic); renderBank(); renderMap(); updateTopHUD(); return true;
      case 'FAC_INJECT': applyFacInject(m.nationId, m.fid, Number(m.amount) || 0); renderBank(); updateTopHUD(); return true;
      case 'FAC_DEVALUE': applyFacDevalue(m.nationId, m.fid, Number(m.pct) || 0); renderBank(); return true;
      case 'FAC_TRADE': applyFacTrade(m.nationId, m.fid, m.side, Number(m.amount) || 0); renderBank(); updateTopHUD(); return true;
      case 'FAC_BLOCK': applyFacBlock(m.nationId, m.fid, m.target, !!m.on); renderBank(); return true;
      case 'SET_AGGR': if (!game.isHost) { game.aggr = Math.max(0, Math.min(100, Number(m.value) || 0)); syncAggrUI(); } return true;
      case 'PROPOSAL':
        if (!['pactinvite', 'ultimatum', 'guarantee', 'defpact', 'warcall'].includes(m.kind)) return false;
        if (m.to !== profile.nationId) return true;
        if (m.kind === 'warcall') { showProposal('⚔️ ' + natFlag(m.from) + ' ' + natName(m.from) + ' seni ' + natName(m.enemy) + ' savaşına çağırıyor. Katılacak mısın?', ok => respondV17(m, ok)); return true; }
        if (m.kind === 'pactinvite') { const p = game.pacts[m.pactId]; if (!p) return true; showProposal(`🤝 ${natFlag(m.from)} ${natName(m.from)} seni "${p.name}" paktına davet ediyor.`, ok => respondV17(m, ok)); }
        else if (m.kind !== 'ultimatum') showProposal(`🛡️ ${natFlag(m.from)} ${natName(m.from)} ${m.kind === 'defpact' ? 'seninle karşılıklı savunma paktı kurmak istiyor.' : 'bağımsızlığını garanti etmek istiyor.'}`, ok => respondV17(m, ok));
        else { const r = game.regions.find(x => x.id === m.regionId); showProposal(`📜 ULTİMATOM: ${natFlag(m.from)} ${natName(m.from)}, ${r ? r.name : 'bir eyaletini'} istiyor. Reddedersen ilişkiler bozulur, savaş çıkabilir.`, ok => respondV17(m, ok)); }
        return true;
    }
    return false;
  }

  // ---- Host devri ----
  function becomeHost() {
    game.isHost = true; game.hostSeen = Date.now(); profile.isHost = true;
    document.querySelectorAll('.speed-btn').forEach(b => { b.disabled = false; b.title = 'Oyun hızını yönet'; });
    toast('👑 Oda sahibi düştü: host yetkisi sana devredildi!');
    if (game.started) {
      setGameSpeed(0); showDiplomaticToast('⏸ Yeni host oyunu duraklattı; hazır olunca ▶ ile devam ettir.');
      if (!game.snapshotTimer) game.snapshotTimer = setInterval(publishWorldSnapshot, 1200);
      publishWorldSnapshot();
    }
    announce(`👑 Oda sahibi düştü; ${profile.name} yeni host oldu, oyun duraklatıldı.`);
    renderPlayersList();
  }
  function checkHostMigration() {
    if (!mqttClient || !mqttClient.connected) return;
    const now = Date.now();
    if (game.isHost) {
      const other = Object.values(game.players).find(p => p.id !== profile.id && p.isHost && now - (p.seen || 0) < 8000);
      if (other && (other.joinedAt || 0) < (profile.joinedAt || 0)) {
        game.isHost = false; profile.isHost = false;
        if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
        if (game.snapshotTimer) { clearInterval(game.snapshotTimer); game.snapshotTimer = null; }
        document.querySelectorAll('.speed-btn').forEach(b => { b.disabled = true; });
        toast('Eski host geri döndü, host yetkisi ona geçti.'); renderPlayersList();
      }
      return;
    }
    if (now - game.hostSeen < 12000) return;
    const alive = Object.values(game.players).filter(p => p.id === profile.id || now - (p.seen || 0) < 12000);
    alive.sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0) || (a.id < b.id ? -1 : 1));
    if (alive[0] && alive[0].id === profile.id) becomeHost();
  }

  // ---- Rehber AI bilgisi ----
  KB.push([['v1.7', 'yenilik', 'pakt', 'ultimatom', 'garanti', 'manset', 'bildiri', 'hediye', 'gonder', 'deniz', 'borc', 'iflas', 'vasal gelir', 'ideoloji', 'host devri', 'lider', 'bagimsizlik'],
    `🆕 v1.7: • Deniz eyaletleri: açık sulara herkes girer; ordular bir seferde en fazla ~3800 km ilerler, okyanus aşmak için deniz eyaletleri üzerinden kademeli git. • Borç: ordu bakımı (birlik başı 2💰/hafta) geliri aşarsa hazine eksiye düşer, moral −6/hafta. • Vasal, gelirinin %25'ini lordun'a öder; vasal 🏛️ Yönetim'den bağımsızlık ilan edebilir. • Host düşerse en eski oyuncu host olur. • 🏛️ Yönetim: devlet adı, lider, ideoloji, bayrak, renk. • Yabancı ülke: 💸 altın / 👥 insan gücü gönder, 📜 ultimatom (seçili eyaleti ister), 🛡️ bağımsızlık garantisi (saldırı = garantörle savaş). Kendi eyaletin: 🎁 hediye et. • 📰 Manşet 100💰 / Flaş 150💰. • 🤝 Pakt: çoklu ittifak, sohbette /p mesaj.`]);

  // ===================== v1.8 =====================
  function canSeeArmy(a) {
    const me = profile.nationId; if (!me) return false;
    if (a.nationId === me || areAllies(me, a.nationId) || isVassalOf(a.nationId, me) || isVassalOf(me, a.nationId)) return true;
    const reg = game.regions.find(r => r.id === a.regionId);
    if (reg && reg.owner === me) return true; // kendi topraklarımızdaki düşman
    const now = Date.now();
    if (!game._vis || now - game._vis.t > 400) { // yakınlık için kendi eyalet ve ordu konumlarını önbelleğe al
      game._vis = { t: now, pts: game.regions.filter(r => !r.sea && r.owner === me).map(r => r.centroid).concat(game.armies.filter(x => x.nationId === me).map(x => Array.isArray(x.position) ? x.position : (game.regions.find(r => r.id === x.regionId) || {}).centroid).filter(Boolean)) };
    }
    const pos = Array.isArray(a.position) ? a.position : (reg && reg.centroid);
    return !!pos && game._vis.pts.some(p => d3.geoDistance(p, pos) < 0.09); // ≈ 570 km
  }
  const KN18 = { ally: 'ittifak', access: 'askeri erişim', trade: 'teknoloji takası', invite: 'davet', peace: 'barış', pactinvite: 'pakt daveti', guarantee: 'garanti', defpact: 'savunma paktı' };
  function botDecide(kind, from, to) {
    const r = getRelation(from, to);
    switch (kind) {
      case 'ally': return r >= 30;
      case 'access': return r >= 10;
      case 'trade': return r >= 0;
      case 'invite': return r > -20;
      case 'pactinvite': return r >= 20;
      case 'guarantee': return r >= 0;
      case 'defpact': return r >= 25;
      case 'peace': { const mine = calcWarScore(from, to), theirs = calcWarScore(to, from); return mine >= 10 && mine >= theirs; }
    }
    return false;
  }
  function botRespond(kind, from, to, extra) {
    const msg = { kind, from, to, ...extra }, ok = botDecide(kind, from, to);
    game._botResp = true;
    try { (['pactinvite', 'guarantee', 'defpact'].includes(kind) ? respondV17 : respondProposal)(msg, ok); } finally { game._botResp = false; }
    toast(`${ok ? '✅' : '❌'} ${natName(to)} ${KN18[kind] || 'teklif'} teklifini ${ok ? 'kabul etti' : 'reddetti'} (ilişki ${getRelation(from, to)}).`);
  }
  $id('btn-ultimatum').insertAdjacentHTML('afterend', `<button id="btn-defpact" class="py-1.5 px-2 rounded bg-cyan-900 hover:bg-cyan-800 text-white font-semibold">🛡️ Savunma Paktı</button>`);
  $id('btn-defpact').onclick = () => {
    const t = getTargetForeignNation(), me = myNat();
    if (!t || !me) return;
    if (areAtWar(me.id, t)) return toast('Savaştığın ülkeyle pakt kurulmaz.');
    propose('defpact', t);
  };

  // ---- Bot yapay zekası (yalnızca host, haftada bir) ----
  const strength18 = id => game.armies.filter(a => a.nationId === id).reduce((s, a) => s + a.count * (a.morale / 100), 0);
  function inReg(pt) { const f = r => { try { return d3.geoContains(r.feature, pt); } catch (_) { return false; } }; return game.regions.find(r => !r.sea && f(r)) || game.regions.find(r => r.sea && f(r)); }
  function botDeclare(att, def) {
    delete game.allies[relKey(att, def)]; delete game.access[`${att}->${def}`]; delete game.access[`${def}->${att}`];
    game.wars.push({ id: 'W_' + Date.now() + '_' + att, attacker: att, defender: def, score: 0 });
    setRelation(att, def, -60);
    broadcastAction({ type: 'DECLARE_WAR', attacker: att, defender: def });
    applyGuarantees(att, def);
    announce(`⚔️ ${natName(att)}, ${natName(def)} ülkesine savaş ilan etti!`);
    sendBotArmiesToBattle(att, def);
    if (def === profile.nationId) toast(`⚔️ ${natName(att)} sana savaş ilan etti!`);
    updateActiveWarsHUD(); renderMap();
  }
  function botWeek(week) {
    let newWars = 0;
    const A = Math.max(0, Math.min(1, (typeof game.aggr === 'number' ? game.aggr : 50) / 100));
    Object.keys(game.nations).forEach(id => {
      if (hasPlayer(id)) return;
      const n = game.nations[id], regs = game.regions.filter(r => r.owner === id && !r.sea);
      if (!regs.length) return;
      mergeBotArmies(id); const arm = game.armies.filter(a => a.nationId === id), pick = () => regs[Math.floor(Math.random() * regs.length)];
      if (n.gold >= 1600) { pick().ecoLvl++; n.gold -= 1000; }
      // v2.4: bot yapıları (kale / bilim akademisi)
      if (n.gold >= 5000 && Math.random() < 0.08) { const c = regs.find(r => !r.academies); if (c) { c.academies = 1; n.gold -= 5000; } }
      if (n.gold >= 1600 && Math.random() < 0.08) { const c = regs.filter(r => (r.fortLvl || 0) < 3).sort((x, y) => (x.fortLvl || 0) - (y.fortLvl || 0))[0]; const fc = fortCost(n); if (c && n.gold >= fc) { c.fortLvl = (c.fortLvl || 0) + 1; n.fortBuilds = (Number(n.fortBuilds) || 0) + 1; n.gold -= fc; } }
      let wars = game.wars.filter(w => w.attacker === id || w.defender === id);
      // v3.1: bot ordusu nüfus/100 sınırına zamanla yaklaşır (haftalık sınırlı basım; sınırı asla aşmaz)
      {
        const botUnits = arm.reduce((s, a) => s + (Number(a.count) || 0), 0), capU = armyCapUnits(id);
        const target = Math.max(3, Math.floor(capU * Math.min(1, 0.12 + week * 0.012) * (wars.length ? 1 : 0.85)));
        const maxMake = wars.length ? 3 : 1; let made = 0;
        while (made < maxMake && botUnits + (made + 1) * 3 <= Math.min(capU, target) && n.gold >= 1200 && n.mp >= 160 && weeklyNet(n) > -150) {
          n.gold -= 720; n.mp -= 160; made++;
          const hb = arm.find(a => !a.inBattle && !a.targetPosition); spawnArmy(id, hb ? hb.regionId : pick().id, 3);
        }
      }
      const h = id.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
      const startWeek = Math.round(17 - 16 * A), pWar = Math.min(0.9, 0.125 * Math.pow(A / 0.5, 2)), maxWars = A >= 0.9 ? 3 : (A > 0.7 ? 2 : 1), capNew = A >= 0.9 ? 12 : Math.max(1, Math.round(A * 4)), kStr = 3 * (1 - A), nd = 0.3 * (0.5 + A);
      if (A > 0 && week >= startWeek && wars.length < maxWars && arm.length >= (A >= 0.9 ? 1 : 2) && newWars < capNew && Math.random() < pWar) {
        const mine = strength18(id), near = {};
        game.regions.forEach(r => { if (r.sea || r.owner === id || near[r.owner]) return; if (regs.some(m => d3.geoDistance(m.centroid, r.centroid) < nd)) near[r.owner] = 1; });
        let best = null, bs = Infinity;
        Object.keys(near).forEach(t => {
          if (!game.nations[t] || (areAllies(id, t) && A < 0.95) || isVassalOf(t, id) || isVassalOf(id, t) || getOverlord(t) || areAtWar(id, t) || truceActive(id, t) || (game.nonAgg || {})[relKey(id, t)]) return;
          const ts = strength18(t); if (ts * kStr < mine && ts < bs) { bs = ts; best = t; }
        });
        if (best) { botDeclare(id, best); newWars++; wars = game.wars.filter(w => w.attacker === id || w.defender === id); }
      }
      const foes = wars.map(w => w.attacker === id ? w.defender : w.attacker);
      if (!foes.length) return;
      game.armies.filter(a => a.nationId === id).forEach(a => aiPickAndMove(a, foes, false));
    });
  }
  KB.push([['v1.8', 'bot', 'fiyat', 'pahali', 'gorus', 'gizli', 'sis', 'teklif', 'savunma pakti'],
    `🆕 v1.8: • Fiyatlar 4x: tümen 720💰+160👥, yatırım 1000💰, kale 1600💰, teknoloji 1600💰, manşet 400/600💰. • Düşman ordularını sadece topraklarında veya yakınında (~570 km) görürsün; müttefik/vasal ordularını her yerde görürsün. • Botlar ekonomi yatırımı yapar, ordu basar, komşularına savaş açar. • İttifak, erişim, davet, barış, garanti, savunma paktı, pakt daveti tekliflerini oyuncu da bot da kabul/reddeder (bot ilişkiye ve savaş durumuna bakar).`]);


  // ===================== v1.9 =====================
  function syncAggrUI() {
    const sl = document.getElementById('aggr-slider'); if (!sl) return;
    const v = Math.max(0, Math.min(100, Number(game.aggr) || 0));
    sl.value = v;
    document.getElementById('aggr-val').textContent = v;
    document.getElementById('aggr-label').textContent = v === 0 ? 'Tam pasif' : v < 30 ? 'Barışçıl' : v < 70 ? 'Dengeli' : v < 90 ? 'Saldırgan' : 'KAOS';
    sl.disabled = !game.isHost || !!game.started;
    document.getElementById('aggr-note').textContent = game.isHost ? 'Oyun başlayınca kilitlenir.' : 'Yalnızca oda sahibi ayarlar.';
  }
  document.getElementById('aggr-slider').oninput = e => {
    if (!game.isHost || game.started) { syncAggrUI(); return; }
    game.aggr = Number(e.target.value);
    syncAggrUI();
    broadcastAction({ type: 'SET_AGGR', value: game.aggr });
    broadcastPresence();
  };
  syncAggrUI();


  KB.push([['v1.9', 'space', 'bosluk', 'saldirganlik', 'agresiflik', 'bot ayar', 'olay', 'sol alt', 'kisayol', 'hiz tusu', 'yuzde 25', 'dortte bir'],
    `🆕 v1.9: • Olaylar (savaş ilanı, işgal, manşet, teklifler) ekranın sol altındaki akışta çıkar; sağ alttaki sohbet sadece oyuncu mesajlarıdır. • Bot saldırganlığı: oyun başlamadan önce host lobi panelinden %0–%100 ayarlar. %0 botlar hiç savaş açmaz, %50 ortalama, %100 kaos (herkes herkese saldırır). • Space = durdur/devam, M = hız döngüsü (1x→2x→3x→4x→5x→1x), yalnızca host. • Barış: bir savaşta düşmanın toplam yıldızının en fazla %25'ini ilhak edebilirsin; tamamen işgal etsen bile geri kalanı sahibine döner. • Akıcı animasyonlar ve geçişler eklendi.`]);


  // ===================== v2.0 =====================
  document.body.insertAdjacentHTML('beforeend', `
  <div id="settings-modal" class="hidden fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4"><div class="glass w-full max-w-sm rounded-2xl p-5 text-xs border border-slate-700">
    <div class="flex justify-between items-center border-b border-slate-700 pb-3 mb-4"><b class="text-base text-white">⚙️ Oyun Ayarları</b><button id="settings-close" class="text-slate-400 hover:text-white text-base">✕</button></div>
    <div class="space-y-4">
      <div>
        <div class="font-bold text-slate-200 mb-2">🖥️ Grafik Kalitesi</div>
        <div class="grid grid-cols-3 gap-1.5 mb-1">
          <button data-gfx="low" class="gfx-btn py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 font-bold text-white">Düşük</button>
          <button data-gfx="normal" class="gfx-btn py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 font-bold text-white">Normal</button>
          <button data-gfx="high" class="gfx-btn py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 font-bold text-white">Yüksek</button>
        </div>
        <div id="gfx-note" class="text-[10px] text-slate-500">Düşük: patates PC. Normal: dengeli. Yüksek: animasyon + blur + efektler.</div>
      </div>
      <div class="border-t border-slate-700 pt-3">
        <div class="flex justify-between items-center mb-2"><span class="font-bold text-slate-200">🎵 Müzik</span><button id="music-toggle" class="px-3 py-1 rounded-lg font-bold text-white bg-emerald-600">Açık</button></div>
        <div class="flex items-center gap-2"><span id="vol-icon">🔊</span><input id="music-vol" type="range" min="0" max="100" step="1" class="flex-1" style="accent-color:#f59e0b"><b id="vol-val" class="w-10 text-right text-amber-300">40%</b></div>
        <div id="music-note" class="text-[10px] text-slate-500 mt-1">Oyun dosyasıyla aynı klasördeki music.mp3 çalınır.</div>
        <div class="pt-2 space-y-1.5"><div class="text-slate-300 font-semibold">Müzik kaynağı</div><div class="grid grid-cols-2 gap-2"><button id="music-src-default" class="py-1.5 rounded-lg font-bold text-white bg-slate-700">Default</button><button id="music-src-link" class="py-1.5 rounded-lg font-bold text-white bg-slate-700">Link ekle</button></div><div id="music-link-box" class="hidden flex gap-1.5"><input id="music-link-input" type="text" placeholder="youtube.com/watch?v=..." class="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white"><button id="music-link-apply" class="px-3 rounded bg-emerald-600 text-white font-bold">Uygula</button></div></div>
      </div>
      <div class="border-t border-slate-700 pt-3"><div class="flex justify-between items-center mb-2"><span class="font-bold text-slate-200">🌍 Küre modu (açıkken dünya hep top gibi görünür, sürükleyerek döner)</span><button id="globe-toggle" class="px-3 py-1 rounded-lg font-bold text-white bg-slate-600">Kapalı</button></div></div>
      <div class="border-t border-slate-700 pt-3"><div class="flex justify-between items-center mb-1"><span class="font-bold text-slate-200">🤖 Yapay zeka ordu kontrolü</span><button id="auto-army-toggle" class="px-3 py-1 rounded-lg font-bold text-white bg-slate-600">Kapalı</button></div><div class="text-[10px] text-slate-500">Açıkken savaştaki ordularına sen karışmadan düşman topraklarına saldırır ve işgal eder. Morali %50 altındaki ordular pasif kalır.</div></div>
      <div class="border-t border-slate-700 pt-3"><div class="flex justify-between items-center mb-1"><span class="font-bold text-slate-200">🗺️ Ordu gizleme eşiği</span><b id="army-hide-val" class="text-amber-300">0.50</b></div><input id="army-hide-k" type="range" min="0" max="3" step="0.05" class="w-full" style="accent-color:#f59e0b"><div class="text-[10px] text-slate-500 mt-1">Bu eşiğin altında: ordular gizlenir, ülke isimleri görünür. Üstünde: ordular görünür, isimler kaybolur. 0 = isimler hep kapalı / ordular hep açık.</div></div>
      <div class="border-t border-slate-700 pt-3"><button id="profile-reset" class="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-semibold">🗑️ Kayıtlı profili sil</button></div>
    </div>
  </div></div>
  <div id="moon-panel" class="hidden fixed z-20 w-72 glass rounded-xl p-3.5 text-xs shadow-2xl" style="top:calc(var(--hud-h,48px) + 8px);right:21.5rem">
    <div class="flex justify-between items-center border-b border-slate-700/70 pb-2 mb-2"><b class="text-sm text-white">🌙 Ay Üssü</b><button id="moon-close" class="text-slate-400 hover:text-white">✕</button></div>
    <div id="moon-info" class="space-y-1 text-slate-300 mb-2"></div>
    <button id="moon-send" class="w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold disabled:opacity-40">🚀 Seçili Orduları Ay'a Gönder</button>
  </div>`);
  $id('btn-open-ai-hud').insertAdjacentHTML('afterend', `<button id="btn-settings" class="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white font-semibold" title="Ayarlar">⚙️</button>`);
  $id('btn-open-ai').insertAdjacentHTML('afterend', `<button id="btn-settings-lobby" class="w-full mt-2 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm transition">⚙️ Ayarlar</button>`);

  // ---- Ayarlar & müzik ----
    let linkBoxOpen = false;
  const MUSIC = { type: 'default', ytId: '', yt: null, ytReady: false, creating: false, waiting: [] };
  function ytIdFrom(url) {
    const m = String(url || '').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }
  function ensureYT(cb) {
    if (MUSIC.ytReady) return cb();
    MUSIC.waiting.push(cb);
    if (MUSIC.creating) return;
    MUSIC.creating = true;
    const make = () => {
      let host = document.getElementById('yt-host');
      if (!host) { host = document.createElement('div'); host.id = 'yt-host'; host.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;'; document.body.appendChild(host); }
      MUSIC.yt = new YT.Player(host, {
        height: '1', width: '1', videoId: MUSIC.ytId,
        playerVars: { playsinline: 1, loop: 1, playlist: MUSIC.ytId, controls: 0 },
        events: { onReady: () => { MUSIC.ytReady = true; MUSIC.waiting.splice(0).forEach(f => f()); } }
      });
    };
    if (window.YT && YT.Player) make();
    else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); make(); };
      if (!document.getElementById('yt-api')) { const s = document.createElement('script'); s.id = 'yt-api'; s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); }
    }
  }
  function applyMusic() {
    const vol = settings.vol;
    const on = settings.musicOn && vol > 0;
    if (MUSIC.type === 'link' && MUSIC.ytId) {
      music.pause();
      ensureYT(() => {
        const y = MUSIC.yt;
        try { y.setVolume(vol); if (on) { y.unMute(); y.playVideo(); } else y.pauseVideo(); } catch (_) {}
      });
    } else {
      if (MUSIC.yt && MUSIC.ytReady) { try { MUSIC.yt.pauseVideo(); } catch (_) {} }
      music.volume = vol / 100;
      if (on && !musicErr) { const pr = music.play(); if (pr && pr.catch) pr.catch(() => {}); }
      else music.pause();
    }
  }
  function setMusicSource(type, url, id) {
    settings.musicType = type; settings.musicUrl = url || ''; saveSettings();
    MUSIC.type = type; MUSIC.ytId = id || '';
    if (MUSIC.yt) { try { MUSIC.yt.destroy(); } catch (_) {} }
    MUSIC.yt = null; MUSIC.ytReady = false; MUSIC.creating = false; MUSIC.waiting = [];
    applyMusic(); syncSettingsUI();
  }
  function initMusicFromSettings() {
    const id = settings.musicType === 'link' ? ytIdFrom(settings.musicUrl) : null;
    MUSIC.type = id ? 'link' : 'default';
    MUSIC.ytId = id || '';
  }
  function syncMusicSrcUI() {
    const d = $id('music-src-default'), l = $id('music-src-link');
    if (!d || !l) return;
    d.className = 'py-1.5 rounded-lg font-bold text-white ' + (MUSIC.type === 'default' ? 'bg-amber-600' : 'bg-slate-700');
    l.className = 'py-1.5 rounded-lg font-bold text-white ' + (MUSIC.type === 'link' ? 'bg-amber-600' : 'bg-slate-700');
    $id('music-link-box').classList.toggle('hidden', !linkBoxOpen);
    if (settings.musicUrl && !$id('music-link-input').value) $id('music-link-input').value = settings.musicUrl;
  }
  const SKEY = 'msz_settings';
  const settings = { musicOn: true, vol: 40, gfx: 'normal', armyHideK: 0.5, globe: false, mapFlip: false, autoArmy: false };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(SKEY) || '{}')); } catch (_) {}
  settings.vol = Math.max(0, Math.min(100, Number(settings.vol) || 0)); settings.musicOn = !!settings.musicOn;
  if (!['low', 'normal', 'high'].includes(settings.gfx)) settings.gfx = 'normal';
  settings.globe = !!settings.globe;
  settings.autoArmy = !!settings.autoArmy;
  settings.mapFlip = !!settings.mapFlip;
  settings.armyHideK = Number.isFinite(Number(settings.armyHideK)) ? Math.max(0, Math.min(3, Number(settings.armyHideK))) : 0.5;
  const music = new Audio('music.mp3'); music.loop = true; let musicErr = false;
  music.addEventListener('error', () => { musicErr = true; syncSettingsUI(); });
  const saveSettings = () => { try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch (_) {} };
  function applyGfx() {
    const g = settings.gfx || 'normal';
    document.documentElement.classList.remove('gfx-low', 'gfx-normal', 'gfx-high');
    document.documentElement.classList.add('gfx-' + g);
    document.body.classList.remove('gfx-low', 'gfx-normal', 'gfx-high');
    document.body.classList.add('gfx-' + g);
  }
  function syncSettingsUI() {
    if ($id('globe-toggle')) { $id('globe-toggle').textContent = settings.globe ? 'Açık' : 'Kapalı'; $id('globe-toggle').className = 'px-3 py-1 rounded-lg font-bold text-white ' + (settings.globe ? 'bg-emerald-600' : 'bg-slate-600'); }
    if ($id('auto-army-toggle')) { $id('auto-army-toggle').textContent = settings.autoArmy ? 'Açık' : 'Kapalı'; $id('auto-army-toggle').className = 'px-3 py-1 rounded-lg font-bold text-white ' + (settings.autoArmy ? 'bg-emerald-600' : 'bg-slate-600'); }
    if ($id('army-hide-k')) { $id('army-hide-k').value = settings.armyHideK; $id('army-hide-val').textContent = Number(settings.armyHideK).toFixed(2); }
    const t = $id('music-toggle'); t.textContent = settings.musicOn ? 'Açık' : 'Kapalı';
    t.className = 'px-3 py-1 rounded-lg font-bold text-white ' + (settings.musicOn ? 'bg-emerald-600' : 'bg-slate-600');
    $id('music-vol').value = settings.vol; $id('vol-val').textContent = settings.vol + '%';
    $id('vol-icon').textContent = (!settings.musicOn || settings.vol === 0) ? '🔇' : settings.vol < 40 ? '🔉' : '🔊';
    $id('music-note').textContent = musicErr ? '⚠️ music.mp3 bulunamadı: dosyayı oyunla aynı klasöre koy.' : (MUSIC.type === 'link' ? 'Kaynak: YouTube linki.' : 'Kaynak: music.mp3 (aynı klasör).'); syncMusicSrcUI();
    document.querySelectorAll('.gfx-btn').forEach(b => {
      const on = b.dataset.gfx === settings.gfx;
      b.className = 'gfx-btn py-2 rounded-lg border font-bold text-white ' + (on ? 'border-amber-400 bg-amber-500/25 text-amber-200' : 'border-slate-700 bg-slate-800 hover:bg-slate-700');
    });
    const note = $id('gfx-note');
    if (note) note.textContent = settings.gfx === 'low' ? 'Düşük: animasyon/blur kapalı, ülke isimleri yok.' : (settings.gfx === 'high' ? 'Yüksek: animasyon + blur + gölgeler. İsimler normal ile aynı.' : 'Normal: dengeli; ülke isimleri açık.');
  }
  $id('music-toggle').onclick = () => { settings.musicOn = !settings.musicOn; saveSettings(); syncSettingsUI(); applyMusic(); };
  $id('music-vol').oninput = e => { settings.vol = Number(e.target.value); saveSettings(); syncSettingsUI(); applyMusic(); };
  $id('auto-army-toggle').onclick = () => { settings.autoArmy = !settings.autoArmy; saveSettings(); syncSettingsUI(); toast(settings.autoArmy ? '🤖 Yapay zeka ordu kontrolü açık: savaştaki ordular kendi kendine saldırır.' : '🤖 Yapay zeka ordu kontrolü kapalı.'); };
  $id('globe-toggle').onclick = () => { settings.globe = !settings.globe; saveSettings(); syncSettingsUI(); setProjectionMode(!!settings.globe); };
  $id('army-hide-k').oninput = e => { settings.armyHideK = Number(e.target.value); saveSettings(); syncSettingsUI(); renderArmiesAndBattles(); try { renderNationLabels(); } catch (_) {} };
  document.querySelectorAll('.gfx-btn').forEach(b => {
    b.onclick = () => { settings.gfx = b.dataset.gfx; saveSettings(); applyGfx(); syncSettingsUI(); try { renderNationLabels(); } catch (_) {} toast('🖥️ Grafik: ' + (settings.gfx === 'low' ? 'Düşük' : settings.gfx === 'high' ? 'Yüksek' : 'Normal')); };
  });
  const openSettings = () => { syncSettingsUI(); $id('settings-modal').classList.remove('hidden'); };
  $id('btn-settings').onclick = openSettings; $id('btn-settings-lobby').onclick = openSettings;
  $id('settings-close').onclick = () => $id('settings-modal').classList.add('hidden');
  $id('profile-reset').onclick = () => { try { localStorage.removeItem('msz_profile'); } catch (_) {} toast('🗑️ Kayıtlı profil silindi (bir sonraki girişte varsayılana döner).'); };
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, () => { if (music.paused && settings.musicOn && settings.vol > 0 && !musicErr) applyMusic(); }, true));
  initMusicFromSettings(); applyGfx(); syncSettingsUI(); applyMusic();

  // ---- Klavye: Space = durdur/devam, M = hız döngüsü ----
  (() => {
    let prev = 1;
    const typing = t => t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    const setSpd = n => {
      if (!game.started) return toast('Oyun başlamadan hız değiştirilemez.');
      if (!game.isHost) return toast('Oyun hızını yalnızca oda sahibi değiştirebilir.');
      setGameSpeed(n);
      toast(n ? `⏩ Hız: ${n}x` : '⏸ Oyun durduruldu');
    };
    window.addEventListener('keydown', e => {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Space') { e.preventDefault(); if (e.repeat) return; if (game.speed > 0) { prev = game.speed; setSpd(0); } else setSpd(prev || 1); }
      else if (e.code === 'KeyM') { if (e.repeat) return; setSpd((game.speed < 1 || game.speed >= 5) ? 1 : game.speed + 1); }
    });
    window.addEventListener('keyup', e => { if (e.code === 'Space' && !typing(e.target)) e.preventDefault(); });
  })();

  // ---- Doğal afetler (her ülkeye 5-10 yılda bir, host hesaplar) ----
  const DISASTERS = [{ k: 'Deprem', e: '🌋' }, { k: 'Sel felaketi', e: '🌊' }, { k: 'Kasırga', e: '🌀' }, { k: 'Orman yangını', e: '🔥' }, { k: 'Kuraklık', e: '🏜️' }, { k: 'Salgın hastalık', e: '☣️' }];
  function maybeDisasters(elapsed) {
    if (!game.isHost || !game.started) return;
    Object.keys(game.nations).forEach(id => {
      if (id.startsWith('UNK_')) return;
      const n = game.nations[id];
      if (n.nextDis == null) { n.nextDis = elapsed + 1825 + Math.floor(Math.random() * 1826); return; }
      if (elapsed < n.nextDis) return;
      n.nextDis = elapsed + 1825 + Math.floor(Math.random() * 1826);
      const regs = game.regions.filter(r => !r.sea && r.owner === id);
      if (!regs.length) return;
      let best = null;
      for (let i = 0; i < 3; i++) { const r = regs[Math.floor(Math.random() * regs.length)]; if (!best || r.ecoLvl + r.sciLvl > best.ecoLvl + best.sciLvl) best = r; }
      const ty = DISASTERS[Math.floor(Math.random() * DISASTERS.length)];
      const d = { nationId: id, regId: best.id, kind: ty.k, emoji: ty.e, ecoFrom: best.ecoLvl, sciFrom: best.sciLvl, ecoTo: Math.max(0, best.ecoLvl - 5), sciTo: Math.max(0, best.sciLvl - 5) };
      best.ecoLvl = d.ecoTo; best.sciLvl = d.sciTo;
      broadcastAction({ type: 'DISASTER', ...d });
      showDisaster(d); updateTopHUD();
    });
  }
  function showDisaster(d) {
    const reg = game.regions.find(r => r.id === d.regId), nm = natName(d.nationId), rn = reg ? reg.name : 'bir eyalet';
    const eco = `Ekonomi Sv. ${d.ecoFrom} → ${d.ecoTo} (−${d.ecoFrom - d.ecoTo})`, sci = `Teknoloji (araştırma) Sv. ${d.sciFrom} → ${d.sciTo} (−${d.sciFrom - d.sciTo})`;
    if (d.nationId !== profile.nationId) return showEventItem(`${d.emoji} ${d.kind}: ${nm} • ${rn} • ${eco}, ${sci}`);
    const el = document.createElement('div');
    el.className = 'diplomatic-toast glass px-3 py-2.5 rounded-xl border border-rose-500/70 text-xs text-slate-100 shadow-xl pointer-events-auto';
    const t = document.createElement('div'); t.className = 'font-extrabold text-rose-300 text-sm'; t.textContent = `${d.emoji} ${d.kind}!`;
    const p = document.createElement('div'); p.className = 'mt-1'; p.textContent = `${nm} topraklarında ${rn} eyaletini ${d.kind.toLowerCase()} vurdu. Hasar:`;
    const l = document.createElement('div'); l.className = 'mt-1 text-amber-200 font-semibold'; l.textContent = `• ${eco}\n• ${sci}`; l.style.whiteSpace = 'pre-line';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mt-2 w-full py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold'; b.textContent = 'Tamam';
    b.onclick = () => { el.classList.add('toast-out'); setTimeout(() => el.remove(), 320); };
    el.append(t, p, l, b); feedPush(el);
  }

  // ---- Ay ----
  const MOON = { x: window.innerWidth / 2 + 120, y: window.innerHeight / 2 - 1500, r: 140 };
  const moonLayer = mapLayer.insert('g', '#regions-layer').attr('id', 'moon-layer');
  svg.append('defs').html('<radialGradient id="moonGrad" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#f8fafc"/><stop offset=".6" stop-color="#cbd5e1"/><stop offset="1" stop-color="#64748b"/></radialGradient>');
  (() => {
    const gl = projection([-42, 72]), mx = MOON.x, my = MOON.y + MOON.r * 0.95;
    const dx = mx - gl[0], dy = my - gl[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    [{ amp: 46, ph: 0, w: 5 }, { amp: -36, ph: 1.7, w: 6 }, { amp: 26, ph: 3.1, w: 4 }].forEach(c => {
      const pts = [];
      for (let i = 0; i <= 70; i++) { const t = i / 70, off = Math.sin(t * Math.PI * c.w + c.ph) * c.amp * Math.sin(t * Math.PI); pts.push([gl[0] + dx * t + nx * off, gl[1] + dy * t + ny * off]); }
      moonLayer.append('path').attr('class', 'moon-link').attr('d', d3.line().curve(d3.curveBasis)(pts));
    });
    const g = moonLayer.append('g').attr('class', 'moon-body').on('click', e => { e.stopPropagation(); $id('moon-panel').classList.remove('hidden'); renderMoonPanel(); });
    g.append('circle').attr('class', 'moon-disc').attr('cx', MOON.x).attr('cy', MOON.y).attr('r', MOON.r).attr('fill', 'url(#moonGrad)').attr('stroke', '#94a3b8').attr('stroke-width', 8);
    [[-45, -30, 28], [40, 20, 36], [-20, 55, 18], [50, -50, 16], [0, -10, 12]].forEach(([ox, oy, r]) => g.append('circle').attr('cx', MOON.x + ox).attr('cy', MOON.y + oy).attr('r', r).attr('fill', 'rgba(71,85,105,.35)'));
    moonLayer.append('text').attr('class', 'moon-label').attr('x', MOON.x).attr('y', MOON.y - MOON.r - 26).attr('text-anchor', 'middle').attr('font-size', 64).text('🌙 AY');
    moonLayer.append('text').attr('class', 'moon-label moon-owner').attr('x', MOON.x).attr('y', MOON.y + MOON.r + 70).attr('text-anchor', 'middle').attr('font-size', 44).text('Sahipsiz');
  })();
  function renderMoon() {
    const m = game.moon || {}, nat = m.owner && game.nations[m.owner];
    moonLayer.select('circle.moon-disc').attr('stroke', nat ? nat.color : '#94a3b8');
    moonLayer.select('text.moon-owner').text(nat ? `${nat.flag} ${nat.name} • ${Math.round(m.garrison)}⚔` : 'Sahipsiz');
  }
  function moonCheck() {
    const me = myNat(), ids = game.armies.filter(a => game.selectedArmyIds.includes(a.id) && ownsArmy(a) && !a.inBattle).map(a => a.id);
    const no = why => ({ ok: false, why, ids });
    if (!me) return no('Önce bir ülke seç.');
    if (!game.started) return no('Oyun başlamadan sefer yapılamaz.');
    if ((me.tech || 0) < 90) return no(`Teknolojin yetersiz: ${(me.tech || 0).toFixed(1)} / 90`);
    if (!ids.length) return no('Önce kendi ordularından en az birini seç.');
    const o = game.moon.owner;
    if (o && o !== me.id && !areAtWar(me.id, o)) return no(`${natName(o)} Ay\'ı elinde tutuyor; sefer için onunla savaşta olmalısın.`);
    return { ok: true, ids };
  }
  function renderMoonPanel() {
    const box = document.getElementById('moon-panel'); if (!box || box.classList.contains('hidden')) return;
    const m = game.moon, me = myNat(), c = moonCheck();
    document.getElementById('moon-info').innerHTML =
      `<div>Sahip: <b class="text-amber-300">${m.owner ? esc17(natFlag(m.owner) + ' ' + natName(m.owner)) : 'Kimse'}</b> • Garnizon: <b>${Math.round(m.garrison)}⚔</b></div>` +
      `<div>Gereken teknoloji: <b>90</b> • Seninki: <b class="${me && me.tech >= 90 ? 'text-emerald-300' : 'text-rose-300'}">${me ? me.tech.toFixed(1) : '-'}</b></div>` +
      `<div>Seçili ordu: <b>${c.ids.length}</b></div><div class="text-slate-400">Ay sahibine haftalık +400💰 +60🔬 ve savaşta ordularına +%25 moral. Savaşta olduğun ülkeden Ay'ı alabilirsin (daha büyük güç kazanır).</div>` +
      (c.ok ? '' : `<div class="text-amber-300">${esc17(c.why)}</div>`);
    document.getElementById('moon-send').disabled = !c.ok;
  }
  function moonLand(nid, armyIds) {
    const armies = game.armies.filter(a => armyIds.includes(a.id) && a.nationId === nid && !a.inBattle);
    if (!armies.length) return false;
    const total = armies.reduce((t, a) => t + a.count, 0), m = game.moon, prev = m.owner;
    game.armies = game.armies.filter(a => !armies.includes(a));
    game.selectedArmyIds = game.selectedArmyIds.filter(id => !armyIds.includes(id));
    let msg;
    if (!m.owner || m.owner === nid) { m.owner = nid; m.garrison = Math.round(((m.garrison || 0) + total) * 10) / 10; msg = prev === nid ? `🚀 ${natName(nid)} Ay üssünü ${total} birlikle takviye etti.` : `🌙 ${natName(nid)} Ay'a ayak bastı ve Ay'ı ele geçirdi!`; }
    else if (total > m.garrison) { m.owner = nid; m.garrison = Math.round((total - m.garrison) * 10) / 10; msg = `🌙 ${natName(nid)}, ${natName(prev)} ülkesinden Ay üssünü ele geçirdi!`; }
    else { m.garrison = Math.round((m.garrison - total) * 10) / 10; msg = `🌙 ${natName(nid)} Ay çıkarmasında yenildi; ${natName(prev)} üssünü savundu.`; }
    if (game.isHost) announce(msg);
    if (nid === profile.nationId) toast(msg);
    renderMap(); updateInspector(); updateTopHUD(); renderMoonPanel();
    return true;
  }
  $id('moon-close').onclick = () => $id('moon-panel').classList.add('hidden');
  $id('moon-send').onclick = () => {
    const c = moonCheck(); if (!c.ok) return toast(c.why);
    moonLand(profile.nationId, c.ids);
    broadcastAction({ type: 'MOON_SEND', nationId: profile.nationId, armyIds: c.ids });
  };

  // ---- Hareket çizgileri (beyaz kesik) ----
  const movesLayer = mapLayer.insert('g', '#armies-layer').attr('id', 'moves-layer');
  function renderMoveLines() {
    const data = (game._zk || 1) < settings.armyHideK ? [] : game.armies.filter(a => Array.isArray(a.targetPosition) && canSeeArmy(a));
    const byId = data.length ? buildAdjacency().byId : null, dots = [];
    movesLayer.selectAll('path.move-line').data(data, d => d.id).join('path').attr('class', 'move-line').style('fill', 'none')
      .attr('d', d => {
        const cur = d.position || byId.get(d.regionId)?.centroid;
        const p0 = cur && projection(cur), p1 = projection(d.targetPosition);
        if (!p0 || !p1) return null;
        const pr = d.progress || 0, pts = [[p0[0] + (p1[0] - p0[0]) * pr, p0[1] + (p1[1] - p0[1]) * pr], p1];
        if (d.path && d.path[d.pathIndex] === d.targetRegionId) d.path.slice(d.pathIndex + 1).forEach((id, i, rest) => {
          const r = byId.get(id), p = r && projection(i === rest.length - 1 ? d.destPos : waypointPos(r));
          if (p) pts.push(p);
        });
        if (game.selectedArmyIds.includes(d.id)) dots.push(...pts.slice(1));
        return 'M' + pts.join('L');
      });
    movesLayer.selectAll('circle.way-dot').data(dots).join('circle').attr('class', 'way-dot').attr('fill', '#fff')
      .attr('cx', p => p[0]).attr('cy', p => p[1]).attr('r', 2 / Math.sqrt(game._zk || 1));
  }

  KB.push([['v2.0', 'ay', 'moon', 'uzay', 'muzik', 'ses', 'ayar', 'afet', 'deprem', 'profil', 'kayit', 'localstorage', 'cizgi'],
    `🆕 v2.0: • Profil (isim, renk, foto) tarayıcıya kaydedilir, her girişte tekrar ayarlamazsın. • ⚙️ Ayarlar: müzik aç/kapa ve %0–%100 ses (oyunla aynı klasördeki music.mp3). • Space = durdur/devam, M = hız döngüsü 1x→5x→1x (host). • Doğal afetler: her ülkeye 5–10 yılda bir; bir eyaletin ekonomi ve araştırma seviyesi −5 (en düşük 0) hasar alır, kartta Tamam diyerek geçersin. • 🌙 Ay: haritayı iyice uzaklaştırınca üstte görünür, Grönland'dan kırmızı kesik çizgilerle bağlıdır. Teknolojin ≥90 ise ordu seçip Ay paneline tıkla → "Ay'a Gönder"; sahibine haftalık +400💰 +60🔬. • Hareket eden ordulardan hedefe beyaz kesik çizgi çekilir.`]);

  // ===================== v2.1 =====================
  const LOBBY_TOPIC = 'msz_world_lobby_1939';
  const NATIONS_WW1 = {
    GER: { name: 'Alman İmparatorluğu', flag: '🇩🇪', color: '#4b5563', pop: 67, isos: ['276'] },
    AVU: { name: 'Avusturya-Macaristan', flag: '🇦🇹', color: '#b45309', pop: 52, isos: ['040','348','203','703','705','191','070'] },
    RUS: { name: 'Rus İmparatorluğu', flag: '🇷🇺', color: '#991b1b', pop: 175, isos: ['643','804','112','398','860','795','762','417','268','051','031','616','246','428','440','233'] },
    FRA: { name: 'Fransa', flag: '🇫🇷', color: '#1d4ed8', pop: 39, isos: ['250','012','504','788','466','562','148','478','686','384','854','204','120','266','178','140','450','422','704','418','116','254'] },
    ENG: { name: 'Britanya İmparatorluğu', flag: '🇬🇧', color: '#b91c1c', pop: 46, isos: ['826','356','586','050','036','554','124','710','818','729','566','288','404','834','800','894','716','072','516','368','400','458','104','144','275'] },
    ITA: { name: 'İtalya Krallığı', flag: '🇮🇹', color: '#15803d', pop: 36, isos: ['380','008','434','232','706'] },
    TUR: { name: 'Osmanlı İmparatorluğu', flag: '🇹🇷', color: '#dc2626', pop: 21, isos: ['792','760','682','887','512','784'] },
    USA: { name: 'ABD', flag: '🇺🇸', color: '#2563eb', pop: 98, isos: ['840','608'] },
    JAP: { name: 'Japon İmparatorluğu', flag: '🇯🇵', color: '#e11d48', pop: 55, isos: ['392','410','408','158'] },
    CHI: { name: 'Çin', flag: '🇨🇳', color: '#ca8a04', pop: 400, isos: ['156','496'] },
    SRB: { name: 'Sırbistan', flag: '🇷🇸', color: '#4f46e5', pop: 4.5, isos: ['688','499','383','807'] },
    ROM: { name: 'Romanya', flag: '🇷🇴', color: '#d97706', pop: 7.5, isos: ['642','498'] },
    BUL: { name: 'Bulgaristan', flag: '🇧🇬', color: '#059669', pop: 5, isos: ['100'] },
    GRE: { name: 'Yunanistan', flag: '🇬🇷', color: '#0284c7', pop: 4.8, isos: ['300'] },
    SPA: { name: 'İspanya', flag: '🇪🇸', color: '#eab308', pop: 20, isos: ['724'] },
    POR: { name: 'Portekiz', flag: '🇵🇹', color: '#16a34a', pop: 6, isos: ['620'] },
    SWE: { name: 'İsveç', flag: '🇸🇪', color: '#0ea5e9', pop: 5.5, isos: ['752'] },
    NOR: { name: 'Norveç', flag: '🇳🇴', color: '#ef4444', pop: 2.5, isos: ['578'] },
    DEN: { name: 'Danimarka', flag: '🇩🇰', color: '#be123c', pop: 3, isos: ['208'] },
    HOL: { name: 'Hollanda', flag: '🇳🇱', color: '#ea580c', pop: 6, isos: ['528','360','740'] },
    BEL: { name: 'Belçika', flag: '🇧🇪', color: '#f59e0b', pop: 7.5, isos: ['056','180'] },
    SWI: { name: 'İsviçre', flag: '🇨🇭', color: '#f43f5e', pop: 3.8, isos: ['756'] },
    BRA: { name: 'Brezilya', flag: '🇧🇷', color: '#22c55e', pop: 25, isos: ['076'] },
    ARG: { name: 'Arjantin', flag: '🇦🇷', color: '#60a5fa', pop: 8.5, isos: ['032'] },
    MEX: { name: 'Meksika', flag: '🇲🇽', color: '#15803d', pop: 15, isos: ['484'] },
    IRN: { name: 'İran', flag: '🇮🇷', color: '#10b981', pop: 10, isos: ['364'] },
    AFG: { name: 'Afganistan', flag: '🇦🇫', color: '#475569', pop: 5, isos: ['004'] },
    ETH: { name: 'Habeşistan', flag: '🇪🇹', color: '#84cc16', pop: 11, isos: ['231'] },
    LIB: { name: 'Liberya', flag: '🇱🇷', color: '#64748b', pop: 1.5, isos: ['430'] }
  };
  const NATIONS_MODERN = {
    USA: { name: 'ABD', flag: '🇺🇸', color: '#2563eb', pop: 340, isos: ['840'] },
    CHN: { name: 'Çin Halk Cumhuriyeti', flag: '🇨🇳', color: '#dc2626', pop: 1410, isos: ['156','446','344'] },
    TWN: { name: 'Tayvan', flag: '🇹🇼', color: '#0ea5e9', pop: 24, isos: ['158'] },
    RUS: { name: 'Rusya', flag: '🇷🇺', color: '#991b1b', pop: 144, isos: ['643'] },
    UKR: { name: 'Ukrayna', flag: '🇺🇦', color: '#facc15', pop: 37, isos: ['804'] },
    BLR: { name: 'Belarus', flag: '🇧🇾', color: '#16a34a', pop: 9, isos: ['112'] },
    GER: { name: 'Almanya', flag: '🇩🇪', color: '#4b5563', pop: 84, isos: ['276'] },
    FRA: { name: 'Fransa', flag: '🇫🇷', color: '#1d4ed8', pop: 68, isos: ['250','254'] },
    ENG: { name: 'Birleşik Krallık', flag: '🇬🇧', color: '#b91c1c', pop: 69, isos: ['826'] },
    ITA: { name: 'İtalya', flag: '🇮🇹', color: '#15803d', pop: 59, isos: ['380'] },
    SPA: { name: 'İspanya', flag: '🇪🇸', color: '#eab308', pop: 48, isos: ['724'] },
    POL: { name: 'Polonya', flag: '🇵🇱', color: '#db2777', pop: 37, isos: ['616'] },
    TUR: { name: 'Türkiye', flag: '🇹🇷', color: '#f87171', pop: 86, isos: ['792'] },
    IRN: { name: 'İran', flag: '🇮🇷', color: '#10b981', pop: 90, isos: ['364'] },
    PAL: { name: 'Filistin', flag: '🇵🇸', color: '#16a34a', pop: 5.5, isos: ['275','376'] },
    SAU: { name: 'Suudi Arabistan', flag: '🇸🇦', color: '#047857', pop: 36, isos: ['682'] },
    EGY: { name: 'Mısır', flag: '🇪🇬', color: '#ca8a04', pop: 115, isos: ['818'] },
    IND: { name: 'Hindistan', flag: '🇮🇳', color: '#f97316', pop: 1450, isos: ['356'] },
    PAK: { name: 'Pakistan', flag: '🇵🇰', color: '#166534', pop: 250, isos: ['586'] },
    JPN: { name: 'Japonya', flag: '🇯🇵', color: '#e11d48', pop: 124, isos: ['392'] },
    KOR: { name: 'Güney Kore', flag: '🇰🇷', color: '#3b82f6', pop: 52, isos: ['410'] },
    PRK: { name: 'Kuzey Kore', flag: '🇰🇵', color: '#7f1d1d', pop: 26, isos: ['408'] },
    BRA: { name: 'Brezilya', flag: '🇧🇷', color: '#22c55e', pop: 216, isos: ['076'] },
    ARG: { name: 'Arjantin', flag: '🇦🇷', color: '#60a5fa', pop: 46, isos: ['032'] },
    MEX: { name: 'Meksika', flag: '🇲🇽', color: '#15803d', pop: 130, isos: ['484'] },
    CAN: { name: 'Kanada', flag: '🇨🇦', color: '#ef4444', pop: 41, isos: ['124'] },
    AUS: { name: 'Avustralya', flag: '🇦🇺', color: '#1e3a8a', pop: 27, isos: ['036'] },
    ZAF: { name: 'Güney Afrika', flag: '🇿🇦', color: '#14b8a6', pop: 63, isos: ['710'] },
    NGA: { name: 'Nijerya', flag: '🇳🇬', color: '#16a34a', pop: 230, isos: ['566'] },
    ETH: { name: 'Etiyopya', flag: '🇪🇹', color: '#84cc16', pop: 130, isos: ['231'] },
    COL: { name: 'Kolombiya', flag: '🇨🇴', color: '#facc15', pop: 52, isos: ['170'] },
    IDN: { name: 'Endonezya', flag: '🇮🇩', color: '#dc2626', pop: 280, isos: ['360'] },
    KAZ: { name: 'Kazakistan', flag: '🇰🇿', color: '#0d9488', pop: 20, isos: ['398'] },
    NLD: { name: 'Hollanda', flag: '🇳🇱', color: '#ea580c', pop: 18, isos: ['528'] },
    BEL: { name: 'Belçika', flag: '🇧🇪', color: '#f59e0b', pop: 12, isos: ['056'] },
    SWE: { name: 'İsveç', flag: '🇸🇪', color: '#0ea5e9', pop: 10.5, isos: ['752'] },
    NOR: { name: 'Norveç', flag: '🇳🇴', color: '#ef4444', pop: 5.5, isos: ['578'] },
    FIN: { name: 'Finlandiya', flag: '🇫🇮', color: '#38bdf8', pop: 5.6, isos: ['246'] },
    DEN: { name: 'Danimarka', flag: '🇩🇰', color: '#be123c', pop: 6, isos: ['208'] },
    GRE: { name: 'Yunanistan', flag: '🇬🇷', color: '#0284c7', pop: 10, isos: ['300'] },
    ROU: { name: 'Romanya', flag: '🇷🇴', color: '#d97706', pop: 19, isos: ['642'] },
    HUN: { name: 'Macaristan', flag: '🇭🇺', color: '#65a30d', pop: 9.5, isos: ['348'] },
    CZE: { name: 'Çekya', flag: '🇨🇿', color: '#1e40af', pop: 10.8, isos: ['203'] },
    SVK: { name: 'Slovakya', flag: '🇸🇰', color: '#7c3aed', pop: 5.4, isos: ['703'] },
    AUT: { name: 'Avusturya', flag: '🇦🇹', color: '#b45309', pop: 9, isos: ['040'] },
    SWI: { name: 'İsviçre', flag: '🇨🇭', color: '#f43f5e', pop: 9, isos: ['756'] },
    PRT: { name: 'Portekiz', flag: '🇵🇹', color: '#16a34a', pop: 10.5, isos: ['620'] },
    SRB: { name: 'Sırbistan', flag: '🇷🇸', color: '#4f46e5', pop: 6.6, isos: ['688'] },
    BUL: { name: 'Bulgaristan', flag: '🇧🇬', color: '#059669', pop: 6.5, isos: ['100'] }
  };
  Object.assign(NATION_FLAG_ISO2, { AVU:'at', RUS:'ru', SRB:'rs', CHN:'cn', TWN:'tw', UKR:'ua', BLR:'by', ISR:'il', EGY:'eg', IND:'in', PAK:'pk', KOR:'kr', PRK:'kp', CAN:'ca', AUS:'au', ZAF:'za', NGA:'ng', IDN:'id', KAZ:'kz', NLD:'nl', FIN:'fi', ROU:'ro', HUN:'hu', CZE:'cz', SVK:'sk', AUT:'at', JPN:'jp', PRT:'pt', BUL:'bg', GRE:'gr', SWE:'se', NOR:'no', DEN:'dk', SWI:'ch', BEL:'be', COL:'co', ETH:'et', MEX:'mx', BRA:'br', ARG:'ar', IRN:'ir', AFG:'af', LIB:'lr', FRA:'fr', GER:'de', ENG:'gb', ITA:'it', SPA:'es', POL:'pl', TUR:'tr', SAU:'sa', PAL:'ps', USA:'us' });
  const SCENARIOS = {
    ww2: { id: 'ww2', label: 'II. Dünya Savaşı (1939)', start: [1939, 8, 1], nations: NATIONS_1939 },
    ww1: { id: 'ww1', label: 'I. Dünya Savaşı (1914)', start: [1914, 6, 28], nations: NATIONS_WW1 },
    modern: { id: 'modern', label: 'Modern Dünya (2026)', start: [2026, 0, 1], nations: NATIONS_MODERN }
  };
  let WORLD_TOPO = null, worldInit = false;
  function initWorld(scId) {
    EDGE_CACHE = null;
    if (worldInit || !WORLD_TOPO) return;
    worldInit = true;
    const sc = SCENARIOS[scId]; if (!sc) { worldInit = false; return; }
    game.scenario = sc.id; game.natDef = sc.nations; game.scOps = sc.ops || {};
    game.emptyAll = !!sc.emptyAll; game.diplo = sc.diplo || []; game.capitals = sc.capitals || {};
    game.capOverride = {}; game.stats = sc.stats || {}; game.nonAgg = {};
    game.colors = Object.assign({ sea: '#1b2f48', barren: '#6b5b3e', empty: '#475569' }, sc.colors || {});
    game.startDate = new Date(sc.start[0], sc.start[1], sc.start[2]);
    game.date = new Date(sc.start[0], sc.start[1], sc.start[2]);
    document.title = 'MSZ World RP • ' + sc.label;
    showLoader(sc.label);
    initGameData(WORLD_TOPO).then(() => {
      renderMap(); updateTopHUD();
      if (game._pendingSnap) { const s = game._pendingSnap; game._pendingSnap = null; applyWorldSnapshot(s); }
      if (!game.isHost && mqttClient && mqttClient.connected) broadcastAction({ type: 'REQUEST_SNAPSHOT' });
    });
  }
  function requestWorld(scId) {
    if (!game.pendingScenario) game.pendingScenario = scId;
    initWorld(game.pendingScenario);
  }
  function mergeBotArmies(id) {
    const groups = {};
    game.armies.forEach(a => {
      if (a.nationId !== id || a.inBattle || a.targetPosition || isLocked(a)) return;
      (groups[a.regionId] = groups[a.regionId] || []).push(a);
    });
    Object.values(groups).forEach(list => {
      if (list.length < 2) return;
      const keep = list[0];
      keep.count = list.reduce((s, a) => s + a.count, 0);
      keep.morale = Math.round(list.reduce((s, a) => s + a.morale, 0) / list.length);
      const rm = new Set(list.slice(1).map(a => a.id));
      game.armies = game.armies.filter(a => !rm.has(a.id));
    });
  }
  const serverMap = {};
  let lobbyStarted = false;
  function startLobbyBrowser() {
    if (lobbyStarted || typeof mqtt === 'undefined') return;
    lobbyStarted = true;
    BROKERS.forEach(b => {
      const c = mqtt.connect(b.url, { reconnectPeriod: 4000, connectTimeout: 8000, clean: true });
      c.on('connect', () => c.subscribe(LOBBY_TOPIC + '/#', { qos: 0 }));
      c.on('message', (t, p) => {
        try { const m = JSON.parse(p.toString()); if (m && m.code) serverMap[m.code] = { ...m, seen: Date.now() }; } catch (_) {}
      });
      c.on('error', () => {});
    });
    setInterval(renderServerList, 3000);
  }
  function renderServerList() {
    const box = $id('server-list'); if (!box) return;
    const now = Date.now();
    const rows = Object.values(serverMap).filter(s => now - s.seen < 12000).sort((a, b) => String(a.code).localeCompare(String(b.code)));
    box.innerHTML = '';
    if (!rows.length) { box.innerHTML = '<div class="text-slate-500 text-center py-2">Şu an açık sunucu yok.</div>'; return; }
    rows.forEach(s => {
      const row = document.createElement('div');
      row.className = 'flex items-center justify-between gap-2 bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-2';
      const info = document.createElement('div'); info.className = 'min-w-0';
      const t1 = document.createElement('div'); t1.className = 'font-bold text-slate-100 truncate'; t1.textContent = s.name || 'Oda';
      const t2 = document.createElement('div'); t2.className = 'text-[10px] text-slate-400';
      t2.textContent = `${s.scenario || '?'} • ${s.players} oyuncu • ${s.started ? 'Oynanıyor' : 'Lobi'} • Kod ${s.code}`;
      info.append(t1, t2);
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold shrink-0'; b.textContent = 'Katıl';
      b.onclick = () => { $id('join-room-input').value = s.code; $id('btn-join-room').click(); };
      row.append(info, b); box.appendChild(row);
    });
  }
  function publishListing() {
    if (!game.isHost || !game.isPublic || game.solo || !mqttClient || !mqttClient.connected) return;
    mqttClient.publish(LOBBY_TOPIC + '/' + game.roomCode, JSON.stringify({
      code: game.roomCode, name: profile.name + ' odası', scenario: (SCENARIOS[game.scenario] || {}).label || '?',
      players: Object.keys(game.players).length, started: !!game.started, t: Date.now()
    }));
  }
  function showShell() {
    ['top-hud', 'cmd-dock', 'lobby-players-panel'].forEach(i => $id(i).classList.remove('hidden'));
    $id('hud-avatar').src = profile.avatar;
    $id('hud-player-name').textContent = profile.name;
    $id('hud-player-name').style.color = profile.color;
    $id('hud-room-code').textContent = game.solo ? 'TEK' : game.roomCode;
    $id('chat-widget').classList.toggle('hidden', !!game.solo);
    document.querySelectorAll('.speed-btn').forEach(b => { b.disabled = !game.isHost; });
    renderPlayersList();
  }
  function startSolo(scId) {
    profile.name = (document.getElementById('player-name-input').value.trim() || 'Komutan').slice(0, 18);
    game.solo = true; game.isHost = true; game.isPublic = false; game.roomCode = 'TEK';
    profile.isHost = true;
    game.players[profile.id] = { ...profile };
    game.pendingScenario = scId;
    $id('lobby-modal').classList.add('hidden');
    showShell();
    requestWorld(scId);
  }
  const tabCls = on => 'py-2 rounded-xl font-bold text-sm transition ' + (on ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 hover:bg-slate-700 text-slate-200');
  function setLobbyTab(tab) {
    $id('single-panel').classList.toggle('hidden', tab !== 'single');
    $id('multi-panel').classList.toggle('hidden', tab !== 'multi');
    $id('tab-single').className = tabCls(tab === 'single');
    $id('tab-multi').className = tabCls(tab === 'multi');
    if (tab === 'multi') { startLobbyBrowser(); renderServerList(); }
  }
  $id('tab-single').onclick = () => setLobbyTab('single');
  $id('tab-multi').onclick = () => setLobbyTab('multi');
  document.querySelectorAll('[data-scenario]').forEach(b => { b.onclick = () => startSolo(b.dataset.scenario); });
  setLobbyTab('single');
  $id('btn-gov-modal').insertAdjacentHTML('beforebegin', '<button id="btn-home" class="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white font-semibold" title="Ana menü">🏠</button>');
  $id('btn-home').onclick = () => { if (confirm('Ana menüye dönmek için sayfa yenilenecek. Devam?')) location.reload(); };
  KB.push([['v2.1', 'senaryo', 'tek oyuncu', 'tek basina', 'multi', 'sunucu listesi', 'gizli', 'acik', 'ww1', 'modern', 'kilit', 'ana menu', '1914', '2026'],
    `🆕 v2.1: • Başlangıçta Tek Oyuncu (I. Dünya Savaşı, II. Dünya Savaşı veya Modern Dünya; bot ülkelere karşı) ya da Çok Oyunculu seçilir. • Çok oyuncuda oda açık (sunucu listesinde görünür) ya da gizli (sadece kodla) kurulur. • Savaşta yan yana gelen düşman ordular savaş sürdükçe ayrılamaz. • Botlar orduları eyalet bazında birleştirir. • 🏠 ile ana menüye (sayfa yenilenerek) dönülür.`]);


  const moraleOf = a => Math.min(100, a.morale * (game.moon && game.moon.owner === a.nationId ? 1.25 : 1));
  // ===================== v2.2 =====================
  function kickPlayer(id) {
    const p = game.players[id]; if (!p || id === profile.id) return;
    if (!confirm(p.name + ' odadan çıkarılsın mı?')) return;
    game.kickedIds = game.kickedIds || {}; game.kickedIds[id] = true;
    broadcastAction({ type: 'KICK', id });
    delete game.players[id]; renderPlayersList();
    showDiplomaticToast(p.name + ' odadan çıkarıldı.');
  }
  $id('music-src-default').onclick = () => { linkBoxOpen = false; setMusicSource('default', '', null); };
  $id('music-src-link').onclick = () => { linkBoxOpen = true; syncMusicSrcUI(); $id('music-link-input').focus(); };
  $id('music-link-apply').onclick = () => {
    const raw = $id('music-link-input').value.trim();
    const id = ytIdFrom(raw);
    if (!id) return showDiplomaticToast('Geçerli bir YouTube linki gir.');
    setMusicSource('link', raw, id);
  };
  KB.push([['v2.2', 'kov', 'at', 'cikar', 'durdur', 'yeni oyuncu', 'muzik', 'youtube', 'link', 'default', 'ay buff', 'moral'],
    `🆕 v2.2: • Oda sahibi listedeki oyuncuya "Kov" ile odadan çıkarabilir. • Oyun devam ederken yeni biri gelirse host oyunu otomatik durdurur; yeni oyuncu ülkesini ancak oyun durunca seçebilir. • Hızı yalnızca host ayarlar. • Ayarlar → Müzik kaynağı: Default (music.mp3) ya da YouTube linki; seçim tarayıcıda saklanır. • 🌙 Ayı ele geçiren ülkenin orduları savaşta +%25 moral kazanır.`]);

  // ===================== v2.3 =====================
  function ownsArmy(a) { return a.nationId === profile.nationId || isVassalOf(a.nationId, profile.nationId); }
  function fightMul(a) { return Math.max(0.1, moraleOf(a) / 100); }
  function popOf(id) { return (game.nations[id] && game.nations[id].population) || 1; }
  function peaceFrac(w, l) { return Math.max(0.25, Math.min(0.75, 0.25 + 0.25 * (popOf(w) / popOf(l)))); }
  function canVassal(w, l) { return popOf(w) >= 2 * popOf(l); }
  function isCoastal(reg) {
    if (!reg) return false;
    if (reg.sea) return true;
    if (reg._coast !== undefined) return reg._coast;
    const c = reg.centroid || [0, 0], ring = [];
    for (let i = 0; i < 12; i++) { const ang = i * Math.PI / 6; ring.push([c[0] + Math.cos(ang) * 1.2, c[1] + Math.sin(ang) * 1.2]); }
    const onLand = pt => game.regions.some(r => { if (r.sea) return false; try { return d3.geoContains(r.feature, pt); } catch (_) { return false; } });
    reg._coast = ring.some(pt => !onLand(pt));
    return reg._coast;
  }
  function isDeep(a) {
    const reg = game.regions.find(r => r.id === a.regionId);
    if (!reg || reg.sea || reg.owner === a.nationId) return false;
    return areAtWar(a.nationId, reg.owner) && !isCoastal(reg);
  }
  function syncGovUI() {
    const n = myNat();
    document.querySelectorAll('.tax-btn').forEach(b => { b.classList.remove('border-amber-400', 'bg-amber-500/20'); b.classList.toggle('gov-sel', !!n && b.dataset.tax === (n.tax || 'med')); });
    document.querySelectorAll('.wage-btn').forEach(b => { b.classList.remove('border-amber-400', 'bg-amber-500/20'); b.classList.toggle('gov-sel', !!n && b.dataset.wage === (n.wage || 'med')); });
  }
  function applyAnnexVassal(me, vid) {
    game.regions.forEach(r => { if (r.coreOwner === vid || r.owner === vid) { r.owner = me; r.coreOwner = me; r.occupyProgress = 0; r.occupyBy = null; } });
    game.armies.forEach(a => { if (a.nationId === vid) a.nationId = me; });
    if (game.vassals[me]) game.vassals[me].delete(vid);
    renderMap(); updateInspector(); updateTopHUD(); updateActiveWarsHUD();
  }
  function annexVassal(vid) {
    const me = profile.nationId;
    if (!me || !isVassalOf(vid, me)) return showDiplomaticToast('Bu ülke senin vasalın değil.');
    if (!confirm(natName(vid) + ' ilhak edilsin mi? Tüm toprakları ve ordusu sana geçer.')) return;
    applyAnnexVassal(me, vid);
    broadcastAction({ type: 'ANNEX_VASSAL', overlord: me, vassal: vid });
    if (game.isHost) announce('🏴 ' + natName(me) + ', vasalı ' + natName(vid) + ' ülkesini ilhak etti!');
    showDiplomaticToast('🏴 ' + natName(vid) + ' ilhak edildi.');
  }
  function joinWar(id, enemy) {
    if (!game.nations[id] || !game.nations[enemy] || id === enemy || areAtWar(id, enemy)) return;
    delete game.allies[relKey(id, enemy)]; delete game.access[id + '->' + enemy]; delete game.access[enemy + '->' + id];
    game.wars.push({ id: 'W_' + Date.now() + '_' + id, attacker: id, defender: enemy, score: 0 });
    broadcastAction({ type: 'DECLARE_WAR', attacker: id, defender: enemy });
    if (game.isHost) announce('📣 ' + natName(id) + ', ' + natName(enemy) + ' ile savaşa katıldı!');
    updateActiveWarsHUD(); renderMap();
  }
  function callAllies(enemy) {
    const me = profile.nationId;
    if (!me || !enemy || !areAtWar(me, enemy)) return showDiplomaticToast('Bu ülkeyle savaşta değilsin.');
    const list = landNations().filter(id => id !== me && id !== enemy && (areAllies(me, id) || isVassalOf(id, me)) && !areAtWar(id, enemy));
    let bots = 0, asked = 0;
    list.forEach(id => { if (hasPlayer(id)) { propose('warcall', id, { enemy }); asked++; } else { joinWar(id, enemy); bots++; } });
    showDiplomaticToast('📣 ' + bots + ' bot müttefik savaşa girdi' + (asked ? ', ' + asked + ' oyuncuya çağrı gönderildi.' : '.'));
  }
  document.querySelectorAll('.tax-btn, .wage-btn').forEach(b => b.addEventListener('click', () => setTimeout(syncGovUI, 0)));
  syncGovUI();
  $id('btn-gov-modal').addEventListener('click', syncGovUI);
  $id('btn-diplo-war').insertAdjacentHTML('beforebegin', '<button id="btn-annex-vassal" class="hidden py-1.5 px-2 rounded bg-purple-800 hover:bg-purple-700 text-white font-bold">🏴 Vasalı İlhak Et</button>');
  $id('btn-annex-vassal').onclick = () => { const t = getTargetForeignNation(); if (t) annexVassal(t); };
  $id('btn-peace-offer').insertAdjacentHTML('afterend', '<button id="btn-call-allies" class="w-full mb-2 py-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white font-bold">📣 Müttefik & Vasallarımı Savaşa Çağır</button>');
  $id('btn-call-allies').onclick = () => callAllies(game.peaceModalTarget);
  ['btn-army-move-mode', 'mab-move'].forEach(i => $id(i).classList.add('hidden'));
  KB.push([['v2.3', 'kale', 'sur', 'moral', 'maas', 'vasal', 'ilhak', 'cagir', 'savasa', 'kiyi', 'deniz', 'iç bolge', 'barış', 'yuzde'],
    `🆕 v2.3: • Moral savaş gücünü belirler; yüksek moralli ordu daha çok vurur. Maaş artık moral değil gider. • Düşman iç bölgesinde moral her gün düşer (kırmızı çubuk + ‼️); ordular yalnızca kendi topraklarında ya da kıyı eyaletlerinde durabilir. • 🏰 kale eyaletin ortasında durur; kaleli eyalet 6 günde alınır ve üstünden geçilemez. • Barış: büyük ülke küçüğü yenince yıldızların %75'ine kadar alabilir, küçük ülke büyüğü yenince ~%25. • Nüfusu yarısından az olan ülke vasal yapamaz. • Vasal ilhak edilebilir. • Vasal ordularını da sen yönetirsin. • Hareket Et kapatıldı: seçili ordu her zaman sağ tık / dokunmayla hareket eder. • Savaştayken 📣 ile müttefik ve vasallarını savaşa çağırabilirsin (botlar direkt girer, oyuncular onaylar).`]);

    // ===== v2.4: Banka (vadeli hesap, yıllık %20 bileşik) =====
  const BANK_RATE = 0.30;
  const fmtG = v => kfmt(v);
  function bankVal(d) { const y = Math.max(0, (game.date.getTime() - d.start) / (365 * 86400000)); return d.amount * Math.pow(1 + BANK_RATE, Math.min(y, d.years)) * (d.crash || 1); }
  function bankMatured(d) { return (game.date.getTime() - d.start) / (365 * 86400000) >= d.years; }
  function applyBankDeposit(nid, d) {
    const n = game.nations[nid]; if (!n) return;
    n.gold = (Number(n.gold) || 0) - d.amount;
    (game.bank[nid] = game.bank[nid] || []).push(d);
  }
  function applyBankWithdraw(nid, depId, v) {
    const n = game.nations[nid];
    if (n) n.gold = (Number(n.gold) || 0) + v;
    game.bank[nid] = (game.bank[nid] || []).filter(x => x.id !== depId);
  }
  function renderBank() {
    const list = $id('bank-list'); if (!list) return;
    const nat = myNat();
    if (!nat) { $id('bank-gold').textContent = '-'; list.innerHTML = '<div class="text-amber-300">Banka için önce bir ülke seç.</div>'; return; }
    $id('bank-gold').textContent = fmtG(nat.gold);
    const deps = game.bank[nat.id] || [];
    list.innerHTML = deps.length ? deps.map(d => {
      const y = Math.max(0, (game.date.getTime() - d.start) / (365 * 86400000));
      const done = y >= d.years;
      return `<div class="bg-slate-900/90 border border-slate-700 rounded-lg p-2"><div class="flex justify-between"><span>Yatırılan: <b>${fmtG(d.amount)}</b></span><span>Vade: ${d.years} yıl</span></div><div class="flex justify-between items-center mt-1"><span class="text-emerald-300 font-bold">Değer: ${fmtG(bankVal(d))}${(d.crash || 1) < 1 ? ' 📉' : ''}</span><button data-bank="${d.id}" class="px-2 py-1 rounded text-white font-bold ${done ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-700 hover:bg-rose-600'}">${done ? 'Çek' : 'Erken çek −%25 (' + Math.max(0, d.years - y).toFixed(1) + ' yıl kaldı)'}</button></div></div>`;
    }).join('') : '<div class="text-slate-400">Vadeli hesap yok.</div>';
    try { renderFactories(); } catch (_) {}
  }
  function bankDeposit(amt, years) {
    const nat = myNat();
    if (!game.started) return toast('Oyun başlamadan bankaya para yatırılamaz.');
    if (!nat) return toast('Önce bir ülke seç.');
    if (!(amt >= 1) || amt > nat.gold) return toast('Geçersiz miktar veya yetersiz altın.');
    if (!(years >= 1) || years > 50) return toast('Vade 1–50 yıl olmalı.');
    const d = { id: 'B' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), amount: Math.floor(amt), years: Math.floor(years), start: game.date.getTime() };
    applyBankDeposit(nat.id, d);
    broadcastAction({ type: 'BANK_DEP', nationId: nat.id, dep: d });
    toast(`🏦 ${fmtG(d.amount)} 💰 ${d.years} yıllığına yatırıldı.`);
    renderBank(); updateTopHUD();
  }
  function bankWithdraw(id) {
    const nat = myNat(); if (!nat) return;
    const d = (game.bank[nat.id] || []).find(x => x.id === id); if (!d) return;
    const matured = bankMatured(d);
    if (!matured && !confirm('Vade dolmadan çekersen paranın %25\'i kesilir. Devam edilsin mi?')) return;
    const v = Math.round(bankVal(d) * (matured ? 1 : 0.75));
    applyBankWithdraw(nat.id, id, v);
    broadcastAction({ type: 'BANK_WD', nationId: nat.id, depId: id, value: v });
    toast(`🏦 ${fmtG(v)} 💰 hesabından çekildi.`);
    renderBank(); updateTopHUD();
  }
  $id('btn-gov-modal').insertAdjacentHTML('beforebegin', '<button id="btn-bank" class="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold" title="Banka">🏦</button>');
  document.body.insertAdjacentHTML('beforeend', `<div id="bank-modal" class="hidden fixed inset-0 z-[57] flex items-center justify-center bg-black/70 p-4"><div class="glass w-full max-w-md rounded-2xl p-4 text-xs border border-slate-700 max-h-[92vh] overflow-y-auto">
    <div class="flex justify-between items-center border-b border-slate-700 pb-2 mb-3"><b class="text-sm text-white">🏦 Banka</b><button id="bank-close" class="text-slate-400 hover:text-white">✕</button></div>
    <div class="mb-2 text-slate-300">Kasa: <b id="bank-gold" class="text-amber-300">0</b> 💰 • Yıllık getiri: <b class="text-emerald-300">%30 bileşik</b> • erken çekim −%25 • yıllık %5 çöküş riski</div>
    <div class="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 mb-2"><label class="block text-slate-300 mb-1">Para yatır (💰)</label><input id="bank-amt" type="number" min="1" placeholder="Örn: 100000" class="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white"></div>
    <div class="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 mb-3"><label class="block text-slate-300 mb-1">Vade süresi (yıl)</label><div class="flex gap-1.5"><input id="bank-years" type="number" min="1" max="50" placeholder="Örn: 10" class="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white"><button id="bank-send" class="px-4 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold">Gönder</button></div></div>
    <div class="text-slate-300 font-bold mb-1">Vadeli hesaplar</div>
    <div id="bank-list" class="space-y-1.5 max-h-56 overflow-y-auto"></div>
    <div id="fac-box" class="mt-3 border-t border-slate-700 pt-2"></div>
  </div></div>`);
  $id('btn-bank').onclick = () => { if (!game.started) return toast('Banka oyun başlayınca açılır.'); $id('bank-modal').classList.remove('hidden'); renderBank(); };
  $id('bank-close').onclick = () => $id('bank-modal').classList.add('hidden');
  $id('bank-send').onclick = () => bankDeposit(Number($id('bank-amt').value), Number($id('bank-years').value));
  $id('bank-list').addEventListener('click', e => { const b = e.target.closest('[data-bank]'); if (b && !b.disabled) bankWithdraw(b.dataset.bank); });
  setInterval(() => { if (!$id('bank-modal').classList.contains('hidden')) renderBank(); }, 1000);
  KB.push([['v2.4', 'banka', 'bank', 'faiz', 'vade', 'bilesik', 'yatir'],
    `🆕 v2.4: • 🏦 Banka: kasadan para yatır, vade (yıl) seç, Gönder. Her yıl %20 bileşik büyür (100k → 120k → 144k…). Vade dolunca "Çek" ile kasaya geri alınır. • Bot ordu basımı azaldı; botlar kale ve bilim akademisi kurar. • Teknoloji 3 kat yavaş. • Rejim değişince ülke rengi değişir ve dünyaya manşet düşer.`]);

    // ===== v2.4 (Part 2-3): başkent daveti overlay, atom, ateşkes =====
  function playChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = playChime._ac || (playChime._ac = new AC());
      [660, 880, 990].forEach((f, i) => {
        const t = ac.currentTime + i * 0.22;
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.start(t); o.stop(t + 0.55);
      });
    } catch (_) {}
  }
  function showInviteOverlay(msg, fn) {
    playChime();
    const wrap = document.createElement('div');
    wrap.className = 'fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4';
    wrap.innerHTML = `<div class="glass max-w-md w-full rounded-2xl border-2 border-indigo-400 p-6 text-center shadow-2xl">
      <div class="text-5xl mb-2">🏛️</div>
      <div class="text-xl font-extrabold text-white">${esc17(fn.flag || '')} ${esc17(fn.name || msg.from)} ülkesi</div>
      <div class="text-lg text-indigo-200 mt-1">sizi başkentine bekliyor</div>
      <div class="grid grid-cols-2 gap-2 mt-5"><button data-a="1" class="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold">✅ Kabul</button><button data-a="0" class="py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold">❌ Reddet</button></div>
    </div>`;
    const iv = setInterval(playChime, 3500);
    wrap.querySelectorAll('button').forEach(b => b.onclick = () => { clearInterval(iv); wrap.remove(); respondProposal(msg, b.dataset.a === '1'); });
    document.body.appendChild(wrap);
  }
  function truceActive(a, b) { const t = game.truce && game.truce[relKey(a, b)]; return !!t && game.date.getTime() < t; }
  function showBlast(reg) {
    const pt = projection(reg.centroid || [0, 0]); if (!pt) return;
    for (let k = 0; k < 2; k++) {
      overlaysLayer.append('circle').attr('cx', pt[0]).attr('cy', pt[1]).attr('r', 0.5)
        .attr('fill', k ? '#fde047' : '#fb923c').attr('opacity', 0.9).attr('pointer-events', 'none')
        .transition().delay(k * 250).duration(1600).attr('r', k ? 9 : 14).attr('opacity', 0).remove();
    }
  }
  function applyNuke(regId, byNid) {
    const reg = game.regions.find(r => r.id === regId); if (!reg || reg.sea) return;
    const att = game.nations[byNid]; if (att) att.nukes = Math.max(0, (Number(att.nukes) || 0) - 1);
    const victim = reg.owner, capital = !!reg.isCenter;
    reg.ecoLvl = capital ? Math.max(1, Math.round((reg.ecoLvl || 1) * 0.5)) : 1;
    reg.fortLvl = capital ? Math.max(0, (reg.fortLvl || 0) - 1) : 0;
    reg.academies = 0; reg.occupyProgress = 0; reg.occupyBy = null; reg.invest = null;
    const keep = capital ? 0.75 : 0.5; // başkent: %50 daha az hasar
    game.armies.forEach(a => { if (a.regionId === regId && a.nationId === victim) a.count = Math.round(a.count * keep * 10) / 10; });
    game.armies = game.armies.filter(a => !(a.count < 1 && a.regionId === regId));
    if (att && victim) setRelation(byNid, victim, -100);
    showBlast(reg);
    showHeadline(byNid, `☢️ ${natName(victim)}, ${reg.name} eyaletinde atom bombasıyla vuruldu!`, true);
    if (victim === profile.nationId) toast(`☢️ ${reg.name} atom bombasıyla vuruldu!`);
    renderMap(); updateInspector(); updateTopHUD(); updateActiveWarsHUD();
  }
  document.getElementById('insp-own-controls').insertAdjacentHTML('beforeend', '<button id="btn-make-nuke" class="hidden w-full py-1.5 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-slate-950 font-bold">☢️ Atom Üret (100k💰)</button>');
  document.getElementById('insp-foreign-controls').insertAdjacentHTML('beforeend', '<button id="btn-nuke-strike" class="hidden w-full py-1.5 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-extrabold">☢️ Atom At</button>');
  document.getElementById('btn-make-nuke').onclick = () => {
    const reg = game.regions.find(r => r.id === game.selectedRegionId), me = myNat();
    if (!game.started) return toast('Oyun başlamadan atom üretilemez.');
    if (!reg || !me || reg.owner !== me.id || !reg.nukePlant) return toast('Kendi eyaletinde nükleer santral olmalı.');
    if (me.gold < 100000) return toast('Yetersiz altın (100k💰 gerekli).');
    me.gold -= 100000; me.nukes = (Number(me.nukes) || 0) + 1;
    broadcastAction({ type: 'MAKE_NUKE', nationId: me.id });
    toast('☢️ Bir atom bombası üretildi.'); updateTopHUD(); updateInspector();
  };
  document.getElementById('btn-nuke-strike').onclick = () => {
    const reg = game.regions.find(r => r.id === game.selectedRegionId), me = myNat();
    if (!reg || !me || reg.sea || reg.owner === me.id) return;
    if (!areAtWar(me.id, reg.owner)) return toast('Atom için o ülkeyle savaşta olmalısın.');
    if (!((Number(me.nukes) || 0) > 0)) return toast('Atom stoğun yok.');
    if (!confirm(`${reg.name} eyaletine atom bombası atılsın mı? Geri dönüşü yok.`)) return;
    applyNuke(reg.id, me.id);
    broadcastAction({ type: 'NUKE', regId: reg.id, nationId: me.id });
    if (game.isHost) announce(`☢️ ${natName(me.id)}, ${natName(reg.owner)} ülkesinin ${reg.name} eyaletine atom bombası attı!`);
  };
  KB.push([['v2.4', 'nukleer', 'atom', 'nukes', 'santral', 'ates', 'teknoloji 1000', 'kac', 'daveti', 'cagri'],
    `🆕 v2.4: • Teknoloji 1000'e kadar; 100 üstü ülkeler nükleer açar. • 🏗️ İnşaat → ☢️ Nükleer Santral (1m, tek. ≥90). Santral olan eyaletten "Atom Üret" (100k). • Savaştaki ülkenin eyaletine "Atom At": eyalet ekonomisi 1'e düşer, ordunun %50'si yok olur, kale ve akademi yıkılır. Başkente atılırsa hasar %50 daha az. • Barıştan sonra 30 oyun günü aynı ülkeye savaş ilan edilemez. • Başkent daveti tıklanana kadar ekranda kalır ve ses çalar.`]);

    // ===== v2.4 (Part 4): editör, özel senaryolar, medeniyet kataloğu, zoom ölçeği =====
  const LS_CIV = 'msz_civs', LS_SCN = 'msz_scenarios';
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (_) { return {}; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const BUILTIN_SC_IDS = ['ww1', 'ww2', 'modern'];
  const CIVS = lsGet(LS_CIV); // özel medeniyetler (eklenebilir, silinemez)
  Object.entries(lsGet(LS_SCN)).forEach(([k, v]) => { SCENARIOS[k] = { ...v, id: k, custom: true }; });
  const saveScn = def => { const all = lsGet(LS_SCN); all[def.id] = { ...def, custom: true }; lsSet(LS_SCN, all); SCENARIOS[def.id] = all[def.id]; };
  const civFlag = c => c.flagSvg ? `<img src="${esc17(c.flagSvg)}" alt="" class="w-7 h-5 object-contain inline-block align-middle">` : esc17(c.flag || '🏳️');

  // ölçeğe göre rozet boyutu: ekranda ~5–18px (yakında küçük, uzakta büyük ama devasa değil)
  function armyScale() { const k = game._zk || 1; return 7 * Math.min(18, Math.max(5, 8 * Math.pow(k, -0.3))) / (3.4 * k); }
  function battleScale() { const k = game._zk || 1; return Math.min(30, Math.max(9, 16 * Math.pow(k, -0.3))) / (9.2 * k); }

  // yumuşak eyalet sınırları

  function applyScOps() {
    Object.entries(game.scOps || {}).forEach(([rid, nid]) => {
      const r = game.regions.find(x => x.id === rid);
      if (r && !r.sea) { r.owner = nid; r.coreOwner = nid; }
    });
  }

  function civCatalog() {
    const out = [], seen = new Set();
    [NATIONS_1939, NATIONS_WW1, NATIONS_MODERN].forEach(dict => Object.entries(dict).forEach(([k, v]) => {
      if (seen.has(k)) return; seen.add(k);
      out.push({ key: k, name: v.name, flag: v.flag, flagSvg: v.flagSvg || (NATION_FLAG_ISO2[k] ? `https://flagcdn.com/${NATION_FLAG_ISO2[k]}.svg` : ''), color: v.color, pop: NATION_POPULATION_M[k] || v.pop || 1, builtin: true });
    }));
    Object.entries(CIVS).forEach(([k, v]) => { if (!seen.has(k)) { seen.add(k); out.push({ ...v, key: k, builtin: false }); } });
    return out;
  }

  // ---- Senaryo listesi (tek oyuncu + çok oyunculu) ----
  function refreshScenarioLists() {
    const custom = Object.values(SCENARIOS).filter(s => s.custom && !s.remote);
    const sp = $id('single-panel');
    sp.querySelectorAll('[data-custom-sc]').forEach(b => b.remove());
    custom.forEach(s => {
      const b = document.createElement('button');
      b.dataset.customSc = s.id;
      b.className = 'w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left';
      b.innerHTML = `<b class="text-emerald-300">${esc17(s.label)}</b> <span class="text-slate-400 text-xs">• özel senaryo</span>`;
      b.onclick = () => startSolo(s.id);
      sp.appendChild(b);
    });
    const rs = $id('room-scenario');
    rs.innerHTML = ['ww2', 'ww1', 'modern'].map(id => `<option value="${id}">${esc17(SCENARIOS[id].label)}</option>`).join('')
      + custom.map(s => `<option value="${esc17(s.id)}">${esc17(s.label)}</option>`).join('');
  }

  // ---- Lobi sekmesi: Editör (v3.0: sekme HTML'de; sadece panel) ----
  if (!$id('editor-lobby')) {
    $id('multi-panel').insertAdjacentHTML('afterend', `<div id="editor-lobby" class="hidden space-y-2 mb-4">
    <div class="text-xs text-slate-400">Senaryo düzenle veya kopyala. Yerleşik senaryolar doğrudan düzenlenemez; kopyasını düzenlersin.</div>
    <div id="ed-scenario-list" class="space-y-2 max-h-64 overflow-y-auto"></div>
    <div class="grid grid-cols-2 gap-2"><button id="ed-new-blank" class="py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm">＋ Yeni Senaryo</button><button id="ed-open-civs" class="py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-sm">🏛️ Medeniyetler</button></div>
  </div>`);
  }
  if ($id('lobby-tabs')) $id('lobby-tabs').className = 'grid grid-cols-4 gap-1.5 mb-3';

  function renderEditorList() {
    const box = $id('ed-scenario-list'); if (!box) return;
    box.innerHTML = Object.values(SCENARIOS).filter(s => !s.remote).map(s => {
      const builtin = BUILTIN_SC_IDS.includes(s.id);
      return `<div class="bg-slate-900/80 border border-slate-700 rounded-lg p-2.5 flex items-center justify-between gap-2"><div class="min-w-0"><div class="font-bold text-amber-300 truncate">${esc17(s.label)}</div><div class="text-[10px] text-slate-400">${builtin ? 'Yerleşik • kopyalanır' : 'Özel senaryo'}</div></div><div class="flex gap-1 shrink-0">${builtin ? '' : `<button data-ed="edit" data-id="${esc17(s.id)}" class="px-2 py-1 rounded bg-amber-600 text-white font-bold">Düzenle</button><button data-ed="del" data-id="${esc17(s.id)}" class="px-2 py-1 rounded bg-rose-800 text-white font-bold">Sil</button>`}<button data-ed="copy" data-id="${esc17(s.id)}" class="px-2 py-1 rounded bg-sky-700 text-white font-bold">Kopyala</button></div></div>`;
    }).join('');
  }
  $id('ed-scenario-list').addEventListener('click', e => {
    const b = e.target.closest('[data-ed]'); if (!b) return;
    const id = b.dataset.id;
    if (b.dataset.ed === 'edit') startEditor(id, false);
    else if (b.dataset.ed === 'copy') startEditor(id, true);
    else if (b.dataset.ed === 'del') {
      if (!confirm('Senaryo silinsin mi?')) return;
      const all = lsGet(LS_SCN); delete all[id]; lsSet(LS_SCN, all); delete SCENARIOS[id];
      renderEditorList(); refreshScenarioLists();
    }
  });
  $id('ed-new-blank').onclick = () => startEditor('ww2', true, true);
  $id('ed-open-civs').onclick = () => civOpen();

  // ---- Editör ----
  document.body.insertAdjacentHTML('beforeend', `
  <div id="editor-panel" class="hidden fixed top-14 right-3 w-80 glass rounded-xl p-3 z-30 text-xs shadow-2xl max-h-[80vh] overflow-y-auto">
    <div class="flex justify-between items-center mb-2 pb-2 border-b border-slate-700"><b class="text-amber-300">🛠️ Editör</b><button id="ed-close" class="text-slate-400 hover:text-white">✕</button></div>
    <input id="ed-search" type="search" placeholder="🔍 Medeniyet ara..." class="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1.5 text-white mb-1.5">
    <div class="mb-2"><div class="text-[10px] text-slate-400 mb-0.5">Senaryo adı</div><input id="ed-label" maxlength="40" placeholder="Senaryo adı" class="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-white"></div>
    <div id="ed-region" class="mb-2 text-slate-300">Bir eyalet seç veya ara.</div>
    <div class="border-t border-slate-700 pt-2 mb-2">
      <div class="flex justify-between items-center mb-1"><b class="text-slate-200">🖌️ Fırça</b><button id="ed-brush-off" class="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-white">Kapat</button></div>
      <div id="ed-brush-status" class="text-slate-400 mb-1">Fırça kapalı</div>
      <div id="ed-brush-list" class="flex flex-col gap-1 max-h-64 overflow-y-auto pr-1"></div>
    </div>
    <div class="grid grid-cols-2 gap-1.5 mb-2">
      <button id="ed-barren" class="py-1.5 rounded bg-stone-700 hover:bg-stone-600 text-white font-semibold">🏜️ Çorak</button>
      <button id="ed-free" class="py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white font-semibold">↩️ Başlangıç</button>
    </div>
    <div class="border-t border-slate-700 pt-2 mb-2">
      <b class="text-slate-200">Senaryodaki ülkeler</b>
      <div id="ed-nations" class="mt-1 max-h-36 overflow-y-auto"></div>
    </div>
    <div class="border-t border-slate-700 pt-2 mb-2"><b class="text-slate-200">🎨 Renkler</b>
      <div class="grid grid-cols-3 gap-1 mt-1 text-[10px] text-slate-300"><label>Deniz <input id="ed-col-sea" type="color" class="w-full h-6"></label><label>Çorak <input id="ed-col-barren" type="color" class="w-full h-6"></label><label>Boş <input id="ed-col-empty" type="color" class="w-full h-6"></label></div></div>
    <div class="border-t border-slate-700 pt-2 mb-2"><b class="text-slate-200">🏛️ Medeniyet ayarları</b>
      <select id="ed-nat-sel" class="w-full mt-1 bg-slate-800 border border-slate-600 rounded px-1.5 py-1 text-white"></select>
      <div class="grid grid-cols-2 gap-1 mt-1 text-[10px] text-slate-300">
        <label>Renk <input id="ed-nat-color" type="color" class="w-full h-6"></label>
        <label>Teknoloji (20–1000) <input id="ed-st-tech" type="number" min="20" max="1000" class="w-full"></label>
        <label>Ek gelir 💰/ay <input id="ed-st-income" type="number" class="w-full"></label>
        <label>Ek araştırma 🔬/ay <input id="ed-st-research" type="number" class="w-full"></label>
      </div>
      <button id="ed-cap-btn" class="w-full mt-1.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white font-semibold">🏛️ Başkent seç</button>
      <div class="text-[9px] text-slate-500">Başkent yalnızca o medeniyetin kendi eyaleti olabilir.</div></div>
    <div class="border-t border-slate-700 pt-2 mb-2"><b class="text-slate-200">🤝 Diplomasi</b>
      <div class="grid grid-cols-2 gap-1 mt-1">
        <select id="ed-dp-a" class="bg-slate-800 border border-slate-600 rounded px-1 py-1 text-white"></select>
        <select id="ed-dp-b" class="bg-slate-800 border border-slate-600 rounded px-1 py-1 text-white"></select>
        <select id="ed-dp-type" class="bg-slate-800 border border-slate-600 rounded px-1 py-1 text-white col-span-2">
          <option value="rel">İlişki değeri</option><option value="ally">Müttefik</option><option value="access">Askeri erişim</option><option value="vassal">Vasal (A → B)</option><option value="defpact">Savunma paktı</option><option value="nonagg">Saldırmazlık paktı</option><option value="peace">Barış (30 gün)</option><option value="war">Savaş</option>
        </select>
        <input id="ed-dp-v" type="number" min="-100" max="100" placeholder="İlişki (-100..100)" class="col-span-2 bg-slate-800 border border-slate-600 rounded px-1 py-1 text-white">
      </div>
      <button id="ed-dp-add" class="w-full mt-1.5 py-1 rounded bg-sky-700 hover:bg-sky-600 text-white font-semibold">Ekle</button>
      <div id="ed-dp-list" class="mt-1.5 max-h-32 overflow-y-auto text-[10px]"></div>
      <div class="text-[9px] text-slate-500">Diplomasi kayıtları bir sonraki oyun başlatıldığında uygulanır.</div></div>
    <div class="border-t border-slate-700 pt-2 space-y-1.5">
      <div class="grid grid-cols-2 gap-1.5"><button id="ed-save" class="py-1.5 rounded bg-amber-600 text-white font-bold">💾 Kaydet</button><button id="ed-civs" class="py-1.5 rounded bg-indigo-700 text-white font-bold">🏛️ Medeniyetler</button></div>
    </div>
  </div>
  <div id="civ-modal" class="hidden fixed inset-0 z-[58] flex items-center justify-center bg-black/70 p-4"><div class="glass w-full max-w-lg rounded-2xl p-4 text-xs border border-slate-700 max-h-[88vh] overflow-y-auto">
    <div class="flex justify-between items-center border-b border-slate-700 pb-2 mb-3"><b class="text-sm text-white">🏛️ Medeniyetler</b><button id="civ-close" class="text-slate-400 hover:text-white">✕</button></div>
    <div class="text-[10px] text-slate-400 mb-2">Yerleşik medeniyetler silinemez. Özel medeniyetler de kataloğa kalıcı eklenir; senaryoya eklenince diğer oyuncular da görür.</div>
    <div id="civ-list" class="grid grid-cols-2 gap-2 mb-3"></div>
    <div id="civ-detail" class="hidden mb-3 p-2.5 rounded-lg bg-slate-900/80 border border-slate-700"></div>
    <div class="border-t border-slate-700 pt-3 space-y-2">
      <div class="font-bold text-slate-200">Yeni Medeniyet</div>
      <input id="civ-name" maxlength="28" placeholder="Devlet adı" class="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white">
      <input id="civ-flag" maxlength="300" placeholder="Bayrak görseli URL (https://…)" class="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white">
      <div class="flex gap-2"><input id="civ-color" type="color" value="#64748b" class="h-8 w-14 bg-transparent"><input id="civ-pop" type="number" min="1" placeholder="Nüfus (milyon)" class="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white"></div>
      <button id="civ-create" class="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold">Oluştur</button>
    </div>
  </div></div>`);

  function civOpen() { $id('civ-modal').classList.remove('hidden'); civRender(); }
  function civRender() {
    const list = $id('civ-list'); if (!list) return;
    list.innerHTML = civCatalog().map(c => `<button data-civ="${esc17(c.key)}" class="text-left bg-slate-900/80 hover:bg-slate-800 border border-slate-700 rounded-lg p-2"><div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full shrink-0" style="background:${/^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#64748b'}"></span>${civFlag(c)} <b class="truncate text-slate-100">${esc17(c.name)}</b></div><div class="text-[10px] text-slate-400 mt-0.5">${c.builtin ? 'Yerleşik' : 'Özel'} • ${esc17(c.pop)} mn</div></button>`).join('');
  }
  $id('civ-list').addEventListener('click', e => {
    const b = e.target.closest('[data-civ]'); if (!b) return;
    const c = civCatalog().find(x => x.key === b.dataset.civ); if (!c) return;
    const d = $id('civ-detail'); d.classList.remove('hidden');
    d.innerHTML = `<div class="flex items-center gap-2 text-sm">${civFlag(c)} <b class="text-white">${esc17(c.name)}</b></div><div class="mt-1 text-slate-300">Renk: <span class="font-mono">${esc17(c.color)}</span> • Nüfus: ${esc17(c.pop)} mn • ${c.builtin ? 'Yerleşik' : 'Özel'} (silinemez)</div>`;
  });
  $id('civ-close').onclick = () => $id('civ-modal').classList.add('hidden');
  $id('civ-create').onclick = () => {
    const name = $id('civ-name').value.trim().slice(0, 28); if (!name) return toast('Devlet adı gir.');
    const flag = $id('civ-flag').value.trim();
    if (flag && !/^https?:\/\//i.test(flag)) return toast('Bayrak bir http(s) adresi olmalı.');
    const key = 'X_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    CIVS[key] = { name, flag: '🏳️', flagSvg: flag, color: $id('civ-color').value, pop: Math.max(1, Number($id('civ-pop').value) || 1) };
    lsSet(LS_CIV, CIVS); civRender(); toast('🏛️ Medeniyet kataloğa eklendi.');
  };
  $id('editor-lobby') && $id('ed-open-civs');

  function startEditor(scId, copy, blank) {
    const base = SCENARIOS[scId]; if (!base) return;
    const def = JSON.parse(JSON.stringify(base));
    if (copy || !base.custom) { def.id = 'S_' + Date.now().toString(36); def.label = base.label + ' (kopya)'; def.custom = true; }
    if (blank) { def.id = 'S_' + Date.now().toString(36); def.label = 'Yeni senaryo'; def.custom = true; def.nations = {}; def.capitals = {}; def.diplo = []; def.stats = {}; def.colors = { sea: '#1b2f48', barren: '#6b5b3e', empty: '#475569' }; def.emptyAll = true; def.start = [1939, 8, 1]; def.ops = {}; }
    def.ops = def.ops || {};
    if (def.id !== scId || !SCENARIOS[def.id]) saveScn(def);
    if (worldInit) { try { sessionStorage.setItem('msz_open_editor', def.id); } catch (_) {} location.reload(); return; }
    game.edDef = SCENARIOS[def.id]; game.editor = true; game.brush = null;
    game.solo = true; game.isHost = true; game.isPublic = false; game.roomCode = 'EDIT';
    profile.isHost = true; game.players[profile.id] = { ...profile };
    game.pendingScenario = def.id;
    $id('lobby-modal').classList.add('hidden');
    showShell();
    $id('editor-panel').classList.remove('hidden');
    requestWorld(def.id);
    edRefresh();
  }
  (function resumeEditor() {
    let req = null;
    try { req = sessionStorage.getItem('msz_open_editor'); sessionStorage.removeItem('msz_open_editor'); } catch (_) {}
    if (!req) return;
    const iv = setInterval(() => { if (WORLD_TOPO && SCENARIOS[req]) { clearInterval(iv); startEditor(req, false); } }, 200);
  })();

  refreshScenarioLists();

  function editorSelect(reg) {
    if (!reg || reg.sea) return;
    game.selectedRegionId = reg.id;
    if (game.capPick) { edSetCapital(reg, game.capPick); return; }
    if (game.brush) { edEnsureNation(game.brush); edSetOwner(reg, game.brush); return; }
    edRefresh(); renderMap();
  }
  function edSetOwner(reg, nid) {
    if (!reg || reg.sea || !game.edDef) return;
    if (reg.owner !== nid && reg.isCenter) {
      reg.isCenter = false;
      if (game.edDef.capitals && game.edDef.capitals[reg.owner] === reg.id) delete game.edDef.capitals[reg.owner];
    }
    reg.owner = nid; reg.coreOwner = nid;
    if (nid === reg.initOwner) delete game.edDef.ops[reg.id]; else game.edDef.ops[reg.id] = nid;
    saveScn(game.edDef); renderMap(); edRefresh();
  }
  function edAddNation(civ) {
    const d = game.edDef; if (!d) return;
    let key = civ.key; if (d.nations[key] || game.nations[key]) key = 'C_' + Math.random().toString(36).slice(2, 7);
    const nd = { name: civ.name, flag: civ.flag || '🏳️', flagSvg: civ.flagSvg || '', color: civ.color || '#64748b', pop: civ.pop || 1, isos: [] };
    d.nations[key] = nd; game.natDef[key] = nd;
    game.nations[key] = { id: key, ...nd, population: nd.pop, tech: 20, gold: 250, sci: 0, dp: 50, mp: 100, tax: 'med', wage: 'med' };
    saveScn(d); renderMap(); edRefresh();
  }
  function edRemoveNation(nid) {
    const d = game.edDef; if (!d || !d.nations[nid]) return;
    if (!confirm(`${natName(nid)} senaryodan kaldırılsın mı? Toprakları çorak olur.`)) return;
    game.regions.forEach(r => { if (!r.sea && r.owner === nid) edSetOwner(r, 'EMPTY'); });
    game.armies = game.armies.filter(a => a.nationId !== nid);
    delete d.nations[nid]; delete game.natDef[nid]; delete game.nations[nid];
    saveScn(d); renderMap(); edRefresh();
  }
  function flagHtml(o) {
    return o && o.flagSvg
      ? `<img src="${esc17(o.flagSvg)}" alt="" onerror="this.style.display='none'" class="w-6 h-4 object-cover rounded-sm shrink-0 inline-block border border-slate-600">`
      : `<span class="shrink-0">${esc17((o && o.flag) || '🏳️')}</span>`;
  }
  function edEnsureNation(nid) {
    const d = game.edDef; if (!d) return;
    if (d.nations[nid] && game.nations[nid]) return;
    const c = civCatalog().find(x => x.key === nid); if (c) edAddNation(c);
  }
  function edFocusRegion(reg) {
    if (!reg) return;
    game.selectedRegionId = reg.id;
    const node = regionsLayer.selectAll('path.region-poly').filter(d => d && d.id === reg.id).node();
    if (node) {
      try {
        const bb = node.getBBox(); const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
        const W = svg.node().clientWidth, H = svg.node().clientHeight; const k = Math.max(game._zk || 1, 3);
        svg.transition().duration(700).call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(k).translate(-cx, -cy));
      } catch (_) {}
    }
    edRefresh(); renderMap();
  }
  function edSearch() {
    const box = $id('ed-brush-list'); if (!box) return;
    const q = ($id('ed-search').value || '').trim().toLowerCase();
    const bk = game.brush;
    const list = civCatalog().filter(c => !q || String(c.name || '').toLowerCase().includes(q));
    box.innerHTML = list.map(c => {
      const col = /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#64748b';
      return `<button data-brush="${esc17(c.key)}" class="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg border ${bk === c.key ? 'border-amber-400 bg-slate-700' : 'border-slate-700 bg-slate-800 hover:bg-slate-700'} text-left min-w-0"><span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${col}"></span>${flagHtml(c)}<span class="truncate text-slate-100">${esc17(c.name)}</span></button>`;
    }).join('') || '<div class="text-slate-500 px-1">Medeniyet bulunamadı.</div>';
  }
  function edRefresh() {
    const d = game.edDef; if (!d || !game.editor) return;
    const reg = game.regions.find(r => r.id === game.selectedRegionId);
    const ownerHtml = reg && reg.owner === 'BARREN' ? '🏜️ Çorak arazi'
      : (game.nations[reg && reg.owner] ? `${flagHtml(game.nations[reg.owner])} ${esc17(natName(reg.owner))}` : esc17(reg ? reg.owner : ''));
    $id('ed-region').innerHTML = reg && !reg.sea
      ? `<b class="text-white">${esc17(reg.name)}</b><br>Sahip: <span class="inline-flex items-center gap-1 text-amber-300 font-bold">${ownerHtml}</span>`
      : 'Bir eyalet seç veya ara.';
    const bk = game.brush;
    $id('ed-brush-status').innerHTML = bk && game.nations[bk]
      ? `Fırça: <span class="inline-flex items-center gap-1 text-amber-300 font-bold">${flagHtml(game.nations[bk])} ${esc17(natName(bk))}</span> — eyaletlere tıkla`
      : 'Fırça kapalı. Bir medeniyet seçince eyaletleri boyayabilirsin.';
    const nat = Object.keys(d.nations).filter(id => game.nations[id]);
    $id('ed-nations').innerHTML = nat.map(id => {
      const n = game.nations[id];
      return `<div class="flex items-center justify-between gap-1 py-0.5"><span class="flex items-center gap-1.5 min-w-0">${flagHtml(n)}<span class="truncate">${esc17(n.name)}</span></span><button data-nrem="${esc17(id)}" class="px-1.5 py-0.5 rounded bg-rose-800 hover:bg-rose-700 text-white">Kaldır</button></div>`;
    }).join('') || '<div class="text-slate-500">Ülke yok.</div>';
    if (document.activeElement !== $id('ed-label')) $id('ed-label').value = d.label || '';
    edSearch(); edFillSelects(); edColorsSync(); edDiploRender();
    $id('ed-cap-btn').textContent = game.capPick ? '🏛️ Başkent seçimi açık (kapat)' : '🏛️ Başkent seç';
  }
  const selReg = () => game.regions.find(r => r.id === game.selectedRegionId);
  $id('ed-close').onclick = () => $id('editor-panel').classList.add('hidden');
  $id('ed-search').addEventListener('input', edSearch);
  $id('ed-brush-list').onclick = e => {
    const b = e.target.closest('[data-brush]'); if (!b) return;
    const k = b.dataset.brush;
    game.brush = game.brush === k ? null : k;
    if (game.brush) edEnsureNation(k);
    edRefresh();
  };
  $id('ed-brush-off').onclick = () => { game.brush = null; edRefresh(); };
  $id('ed-nations').onclick = e => { const b = e.target.closest('[data-nrem]'); if (b) edRemoveNation(b.dataset.nrem); };
  $id('ed-barren').onclick = () => { const reg = selReg(); if (reg) edSetOwner(reg, 'BARREN'); };
  $id('ed-free').onclick = () => { const reg = selReg(); if (reg) edSetOwner(reg, reg.initOwner); };
  $id('ed-label').addEventListener('change', () => {
    const d = game.edDef; if (!d) return;
    d.label = $id('ed-label').value.trim().slice(0, 40) || d.label;
    $id('ed-label').value = d.label;
    saveScn(d); refreshScenarioLists(); renderEditorList();
  });
  $id('ed-save').onclick = () => {
    const d = game.edDef; if (!d) return;
    d.label = $id('ed-label').value.trim().slice(0, 40) || d.label;
    saveScn(d); refreshScenarioLists(); toast('💾 Senaryo kaydedildi.');
  };
  $id('ed-civs').onclick = () => civOpen();

  KB.push([['v2.4', 'editor', 'editör', 'senaryo', 'medeniyet', 'civ', 'bayrak', 'corak', 'çorak', 'kopya', 'zoom', 'yakinlas'],
    `🆕 v2.4: • 🛠️ Editör (lobi): yerleşik senaryoları kopyala, özel senaryoları düzenle/sil. Editörde eyalete tıkla → ver, çorak yap, başlangıca döndür; ülke ekle/kaldır. • 🏛️ Medeniyetler: katalog; özel medeniyet için isim, bayrak URL ve renk. Yerleşikler silinemez. • Özel senaryo multiplayer'da oda sahibinden diğer oyunculara otomatik iletilir. • Her teknoloji seviyesi (20 üstü) gelirine %5 ekler. • Zoom 2 kat daha yakın; birlik rozetleri yakınlaşınca küçülür, uzaklaşınca büyür.`]);

  $id('btn-gov-modal').insertAdjacentHTML('beforebegin', '<button id="btn-world-back" class="px-2.5 py-1 rounded bg-sky-800 hover:bg-sky-700 text-white font-semibold" title="Dünya haritasına dön">🌍 Dünya</button>');
  $id('btn-world-back').onclick = () => { svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity); };
  function hideBoot() {
    try { const b = document.getElementById('boot-overlay'); if (!b) return; b.style.opacity = '0'; setTimeout(() => b.remove(), 450); } catch (_) {}
  }
  setTimeout(hideBoot, 15000);
  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
    .then(res => { if (!res.ok) throw new Error('Harita verisi yüklenemedi'); return res.json(); })
    .then(topo => {
      WORLD_TOPO = topo;
      if (game.pendingScenario) initWorld(game.pendingScenario);
      hideBoot();
    })
    .catch(err => { console.error(err); hideBoot(); toast('Harita yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.'); });

  // ===== v2.3: İnşaat paneli + sürüklenebilir paneller =====
  (function setupBuildAndDrag() {
    document.getElementById('btn-gov-modal').insertAdjacentHTML('beforebegin', '<button id="btn-build-menu" class="px-2.5 py-1 rounded bg-stone-600 hover:bg-stone-500 text-white font-semibold">🏗️ İnşaat</button><button id="btn-rank-menu" class="px-2.5 py-1 rounded bg-amber-700 hover:bg-amber-600 text-white font-semibold">🏆 Sıralama</button>');
    document.body.insertAdjacentHTML('beforeend', `<div id="rank-panel" class="hidden fixed top-14 right-3 w-[22rem] max-w-[94vw] glass rounded-xl p-3 z-30 text-xs shadow-2xl">
      <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-700/70"><span class="font-bold text-amber-300">🏆 Güç Sıralaması</span><button id="btn-rank-close" class="text-slate-400 hover:text-white">✕</button></div>
      <div class="text-[10px] text-slate-400 mb-1.5">Ekonomi + teknoloji + nüfus (eşit ağırlık). Zamanla değişir.</div>
      <div class="max-h-[60vh] overflow-y-auto"><table class="w-full text-[11px]"><thead class="text-slate-400 text-[10px]"><tr><th class="text-left pb-1">#</th><th class="text-left pb-1">Ülke</th><th class="text-right pb-1">Eko</th><th class="text-right pb-1">Tek</th><th class="text-right pb-1">Nüfus</th><th class="text-right pb-1">Puan</th></tr></thead><tbody id="rank-body"></tbody></table></div>
    </div>`);
    document.getElementById('btn-rank-menu').onclick = () => { const p = document.getElementById('rank-panel'); p.classList.toggle('hidden'); renderRankPanel(); };
    document.getElementById('btn-rank-close').onclick = () => document.getElementById('rank-panel').classList.add('hidden');
    const closeInsp = document.getElementById('btn-close-insp');
    closeInsp.insertAdjacentHTML('beforebegin', '<button id="btn-rank-insp" class="hidden text-[11px] px-2 py-0.5 mr-1 rounded bg-amber-700 hover:bg-amber-600 text-white font-semibold">🏆 Sıralama</button>');
    document.getElementById('btn-rank-insp').onclick = () => { const p = document.getElementById('rank-panel'); p.classList.toggle('hidden'); renderRankPanel(); };
    document.body.insertAdjacentHTML('beforeend', `<div id="build-panel" class="hidden fixed top-14 left-3 w-60 glass rounded-xl p-3 z-30 text-xs shadow-2xl">
      <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-700/70"><span class="font-bold text-amber-300">🏗️ İnşaat</span><button id="btn-build-close" class="text-slate-400 hover:text-white">✕</button></div>
      <button data-build="fort" class="build-opt w-full mb-1.5 py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-left">🏰 Kale / Sur <span class="text-slate-400" id="build-fort-cost">• 1600💰</span></button>
      <button data-build="academy" class="build-opt w-full py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-left">🎓 Bilim Akademisi <span class="text-slate-400">• 5000💰 • +100 araştırma/ay</span></button>
      <button data-build="nukeplant" class="build-opt w-full mt-1.5 py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-left">☢️ Nükleer Santral <span class="text-slate-400">• 1m💰 • Tek. ≥90</span></button>
      <button data-build="factory" class="build-opt w-full mt-1.5 py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-left">🏭 Fabrika <span class="text-slate-400">• 300k💰 • sadece başkent (işgal ettiğin dahil)</span></button>
      <div id="build-hint" class="text-[10px] text-slate-400 mt-2 leading-tight">Bir yapı seç, sonra kendi eyaletlerine tıkla. Para yetmezse inşa edilmez.</div>
    </div>`);
    const panel = document.getElementById('build-panel');
    const hint = document.getElementById('build-hint');
    const syncBuild = () => {
      renderMap();
      panel.querySelectorAll('.build-opt').forEach(b => b.classList.toggle('gov-sel', b.dataset.build === game.buildType));
      const nat = game.nations[profile.nationId];
      if (nat) document.getElementById('build-fort-cost').textContent = `• ${fortCost(nat)}💰 (sonraki)`;
    };
    panel.addEventListener('click', e => {
      const b = e.target.closest('.build-opt'); if (!b) return;
      game.buildType = game.buildType === b.dataset.build ? null : b.dataset.build;
      syncBuild();
      hint.textContent = game.buildType ? 'İnşaat modu açık: kendi eyaletine tıkla. Aynı yapıya tekrar basarak kapat.' : 'Bir yapı seç, sonra kendi eyaletlerine tıkla. Para yetmezse inşa edilmez.';
    });
    document.getElementById('btn-build-menu').onclick = () => { panel.classList.toggle('hidden'); syncBuild(); };
    document.getElementById('btn-build-close').onclick = () => { panel.classList.add('hidden'); game.buildType = null; syncBuild(); };
    // Eski kale butonu (sağ panel) artık İnşaat menüsünde; sağ paneldeki kutuyu gizle
    document.getElementById('btn-build-fort').parentElement.classList.add('hidden');

    function makeDraggable(el, handle) {
      if (!el || !handle) return;
      const key = 'msz-pos-' + el.id;
      try {
        const p = JSON.parse(localStorage.getItem(key) || 'null');
        if (p) { el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; }
      } catch (_) {}
      handle.style.cursor = 'move';
      handle.addEventListener('pointerdown', e => {
        if (e.button !== 0 || e.target.closest('button,input,select,textarea,a')) return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - r.left, dy = e.clientY - r.top;
        el.style.right = 'auto'; el.style.bottom = 'auto';
        const move = ev => {
          const x = Math.max(0, Math.min(window.innerWidth - 60, ev.clientX - dx));
          const y = Math.max(0, Math.min(window.innerHeight - 40, ev.clientY - dy));
          el.style.left = x + 'px'; el.style.top = y + 'px';
        };
        const up = () => {
          window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
          try { localStorage.setItem(key, JSON.stringify({ x: parseInt(el.style.left, 10) || 0, y: parseInt(el.style.top, 10) || 0 })); } catch (_) {}
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        e.preventDefault();
      });
    }
    setInterval(() => {
      const reg = game.regions.find(r => r.id === game.selectedRegionId);
      const b = document.getElementById('btn-invest-eco');
      if (reg && reg.invest && b && !document.getElementById('side-inspector').classList.contains('hidden')) {
        if (reg.owner === profile.nationId) b.innerHTML = investBtnHtml(reg);
      }
    }, 300);
    [['lobby-players-panel'], ['side-inspector'], ['chat-widget'], ['build-panel'], ['rank-panel']].forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) makeDraggable(el, el.firstElementChild);
    });
  })();

  // ===================== v2.8: editör genişletmeleri =====================
  const EDTYPES = { rel: 'İlişki', ally: 'Müttefik', access: 'Askeri erişim', vassal: 'Vasal', defpact: 'Savunma paktı', nonagg: 'Saldırmazlık paktı', peace: 'Barış', war: 'Savaş' };
  function applyCapitals() {
    game.capOverride = game.capOverride || {};
    if (game.emptyAll) game.regions.forEach(x => { if (!x.sea) x.isCenter = false; });
    Object.entries(game.capitals || {}).forEach(([nid, rid]) => {
      const r = game.regions.find(x => x.id === rid);
      if (!r || r.sea || r.owner !== nid) return;
      game.regions.forEach(x => { if (x.owner === nid && !x.sea) x.isCenter = false; });
      r.isCenter = true; game.capOverride[nid] = true;
    });
  }
  function applyDiplo() {
    (game.diplo || []).forEach(d => {
      const a = d.a, b = d.b;
      if (!a || !b || a === b || !game.nations[a] || !game.nations[b]) return;
      if (d.t === 'rel') setRelation(a, b, Number(d.v) || 0);
      else if (d.t === 'ally') game.allies[relKey(a, b)] = true;
      else if (d.t === 'access') game.access[a + '->' + b] = true;
      else if (d.t === 'vassal') { game.vassals[a] = game.vassals[a] || new Set(); game.vassals[a].add(b); }
      else if (d.t === 'defpact') { game.guarantees[a + '>' + b] = true; game.guarantees[b + '>' + a] = true; }
      else if (d.t === 'nonagg') game.nonAgg[relKey(a, b)] = true;
      else if (d.t === 'peace') game.truce[relKey(a, b)] = game.startDate.getTime() + 30 * 86400000;
      else if (d.t === 'war') game.wars.push({ id: 'W_' + a + '_' + b, attacker: a, defender: b, score: 0 });
    });
  }
  function edSetCapital(reg, nid) {
    if (reg.owner !== nid) { showDiplomaticToast('Başkent yalnızca ' + natName(nid) + ' sahibi olduğu bir eyalet olabilir.'); return; }
    const d = game.edDef; d.capitals = d.capitals || {}; d.capitals[nid] = reg.id;
    game.regions.forEach(x => { if (x.owner === nid && !x.sea) x.isCenter = false; });
    reg.isCenter = true; game.capOverride = game.capOverride || {}; game.capOverride[nid] = true; game.capPick = null;
    saveScn(d); renderMap(); edRefresh();
    showDiplomaticToast('🏛️ ' + natName(nid) + ' başkenti: ' + reg.name);
  }
  function edFillSelects() {
    const d = game.edDef; if (!d) return;
    const ids = Object.keys(d.nations || {}).filter(id => game.nations[id]);
    const opts = ids.map(id => `<option value="${esc17(id)}">${esc17(natFlag(id) + ' ' + natName(id))}</option>`).join('') || '<option value="">(medeniyet yok)</option>';
    ['ed-nat-sel', 'ed-dp-a', 'ed-dp-b'].forEach(i => { const s = $id(i); const keep = s.value; s.innerHTML = opts; if (ids.includes(keep)) s.value = keep; });
    edNatDetail();
  }
  function edNatDetail() {
    const id = $id('ed-nat-sel').value, n = game.nations[id]; if (!n || !game.edDef) return;
    $id('ed-nat-color').value = /^#[0-9a-f]{6}$/i.test(n.color) ? n.color : '#64748b';
    const st = (game.edDef.stats || {})[id] || {};
    $id('ed-st-tech').value = Math.round(n.tech || 20);
    $id('ed-st-income').value = st.income || 0;
    $id('ed-st-research').value = st.research || 0;
  }
  function edNatSave() {
    const d = game.edDef; if (!d) return;
    const id = $id('ed-nat-sel').value, n = game.nations[id]; if (!n) return;
    const col = $id('ed-nat-color').value;
    if (/^#[0-9a-f]{6}$/i.test(col)) { n.color = col; if (d.nations[id]) d.nations[id].color = col; if (game.natDef[id]) game.natDef[id].color = col; }
    const tech = Math.max(20, Math.min(1000, Number($id('ed-st-tech').value) || 20));
    n.tech = tech;
    d.stats = d.stats || {};
    d.stats[id] = { tech, income: Number($id('ed-st-income').value) || 0, research: Number($id('ed-st-research').value) || 0 };
    n.extraIncome = d.stats[id].income; n.extraResearch = d.stats[id].research;
    saveScn(d); renderMap(); updateTopHUD(); edRefresh();
  }
  function edColorsSync() {
    const c = game.colors; if (!c || !$id('ed-col-sea')) return;
    $id('ed-col-sea').value = c.sea; $id('ed-col-barren').value = c.barren; $id('ed-col-empty').value = c.empty;
  }
  function edDiploRender() {
    const d = game.edDef, box = $id('ed-dp-list'); if (!d || !box) return;
    const list = d.diplo = d.diplo || [];
    box.innerHTML = list.map((x, i) => `<div class="flex items-center justify-between gap-1 py-0.5"><span class="truncate">${esc17(EDTYPES[x.t] || x.t)}${x.t === 'rel' ? ' (' + x.v + ')' : ''}: ${esc17(natName(x.a))}${x.t === 'vassal' ? ' → ' : ' ↔ '}${esc17(natName(x.b))}</span><button data-dpdel="${i}" class="px-1.5 py-0.5 rounded bg-rose-800 text-white">Sil</button></div>`).join('') || '<div class="text-slate-500">Diplomasi kaydı yok.</div>';
  }
  (function setupV28Editor() {
    ['sea', 'barren', 'empty'].forEach(k => $id('ed-col-' + k).addEventListener('input', e => {
      const d = game.edDef; if (!d) return;
      game.colors[k] = e.target.value; d.colors = Object.assign({}, d.colors || {}, { [k]: e.target.value });
      saveScn(d); renderMap();
    }));
    $id('ed-nat-sel').addEventListener('change', edNatDetail);
    ['ed-nat-color', 'ed-st-tech', 'ed-st-income', 'ed-st-research'].forEach(i => $id(i).addEventListener('change', edNatSave));
    $id('ed-cap-btn').onclick = () => {
      const id = $id('ed-nat-sel').value; if (!id) return;
      game.capPick = game.capPick === id ? null : id;
      edRefresh();
      showDiplomaticToast(game.capPick ? 'Başkent modu: ' + natName(id) + ' eyaletine tıkla.' : 'Başkent modu kapalı.');
    };
    $id('ed-dp-add').onclick = () => {
      const d = game.edDef; if (!d) return;
      const a = $id('ed-dp-a').value, b = $id('ed-dp-b').value, t = $id('ed-dp-type').value;
      const v = Math.max(-100, Math.min(100, Number($id('ed-dp-v').value) || 0));
      if (!a || !b || a === b) return showDiplomaticToast('İki farklı medeniyet seç.');
      d.diplo = d.diplo || [];
      if (t === 'rel') d.diplo = d.diplo.filter(x => !(x.t === 'rel' && ((x.a === a && x.b === b) || (x.a === b && x.b === a))));
      d.diplo.push({ t, a, b, v });
      saveScn(d); edDiploRender();
      showDiplomaticToast('🤝 Diplomasi kaydı eklendi.');
    };
    $id('ed-dp-list').onclick = e => {
      const b = e.target.closest('[data-dpdel]'); if (!b || !game.edDef) return;
      game.edDef.diplo.splice(Number(b.dataset.dpdel), 1); saveScn(game.edDef); edDiploRender();
    };
  })();
  KB.push([['v2.8', 'bos toprak', 'boş', 'editor', 'editör', 'renk', 'baskent', 'başkent', 'saldirmazlik', 'saldırmazlık', 'nonagg', 'vasal', 'diplomasi'],
    `🆕 v2.8: • 🛠️ Editör → "＋ Yeni Senaryo": bütün topraklar boştur. Boş eyalete ordu girip bekleyince (1 gün) o eyalet alınır. • Çorak arazi kimse tarafından alınamaz. • Editörde medeniyet seçip 🏛️ Başkent seç, sonra kendi eyaletine tıkla. • Medeniyet ayarları: renk, teknoloji, ek gelir (💰/ay) ve ek araştırma (🔬/ay). • 🎨 Renkler: deniz, çorak, boş toprak. • 🤝 Diplomasi: ilişki, müttefik, erişim, vasal, savunma paktı, saldırmazlık paktı (savaş ilanı yasak), barış (30 gün) ve savaş kayıtları.`]);


  function edPaint(reg) {
    if (!reg || reg.sea || !game.brush || !game.edDef || reg.owner === game.brush) return;
    edEnsureNation(game.brush); edSetOwner(reg, game.brush);
  }
  // ===================== v2.8b: diplomasi lejantı =====================
  (function setupDiploLegend() {
    document.body.insertAdjacentHTML('beforeend', `<div id="diplo-legend" class="hidden fixed left-3 bottom-28 z-20 glass rounded-xl p-2.5 text-[10px] text-slate-200 shadow-xl">
      <div class="font-bold text-amber-300 mb-1">🤝 Diplomasi renkleri</div>
      ${[['#fbbf24','Sen'],['#2563eb','Müttefik'],['#14b8a6','Savunma paktı'],['#f472b6','Saldırmazlık paktı'],['#a3e635','Barış'],['#e879f9','Vasal'],['#7c3aed','Lord'],['#0ea5e9','Askeri erişim'],['#dc2626','Savaş'],['#16a34a','İyi ilişki'],['#ea580c','Kötü ilişki'],['#475569','Tarafsız']].map(([c,l]) => `<div class="flex items-center gap-1.5 py-0.5"><span class="w-3 h-3 rounded-sm" style="background:${c}"></span>${l}</div>`).join('')}
    </div>`);
  })();

  // ===================== v2.8c: diplomasi lejantı görünürlüğü + harita yapıcı =====================
  function updateDiploLegend() {
    const el = $id('diplo-legend'); if (!el) return;
    el.classList.toggle('hidden', game.mapMode !== 'diplomacy' || !!game.editor);
  }
  const MM = { drawing: false, pts: [], regions: [], n: 0, zoomK: 1 };
  (function setupMapMaker() {
    document.body.insertAdjacentHTML('beforeend', `
    <div id="mm-root" class="hidden fixed inset-0 z-[70] bg-slate-950">
      <svg id="mm-svg" width="100%" height="100%" style="cursor:crosshair"><g id="mm-g"></g></svg>
      <button id="mm-exit" class="fixed top-3 left-3 z-10 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs">← Çık</button>
      <div class="fixed top-3 right-3 z-10 glass rounded-xl p-3 w-64 text-xs space-y-2">
        <div class="font-bold text-amber-300">🗺️ Harita Yapıcı</div>
        <button id="mm-toggle" class="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold">▶ Başlat</button>
        <input id="mm-name" maxlength="40" placeholder="Sonraki eyalet adı (boş = Eyalet N)" class="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-white">
        <div id="mm-info" class="text-slate-400"></div>
        <div class="grid grid-cols-2 gap-1.5">
          <button id="mm-undo" class="py-1.5 rounded bg-rose-800 hover:bg-rose-700 text-white font-semibold">Son eyaleti sil</button>
          <button id="mm-dl" class="py-1.5 rounded bg-sky-700 hover:bg-sky-600 text-white font-bold">⬇ İndir (JSON)</button>
        </div>
        <div class="text-[10px] text-slate-500">Başlat → sol tıkla köşeleri koy. İlk köşeye tıklayınca eyalet kapanır. Sağ tık veya Esc = mevcut şekli iptal. Sol veya orta tuşla sürükle / tekerlek = gezin.</div>
      </div>
    </div>`);
    $id('ed-open-civs').parentElement.insertAdjacentHTML('afterend', '<button id="ed-open-mapmaker" class="mt-2 w-full py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white font-bold text-sm">🗺️ Harita Yapıcı (serbest çizim)</button>');

    const mmSvg = d3.select('#mm-svg'), mmG = d3.select('#mm-g');
    const mmZoom = d3.zoom().scaleExtent([0.2, 30])
      .filter(e => !e.ctrlKey && (e.type === 'wheel' || e.button === 0 || e.button === 1 || e.type === 'touchstart' || e.type === 'touchmove'))
      .on('zoom', e => { mmG.attr('transform', e.transform); MM.zoomK = e.transform.k; redrawMM(); });
    mmSvg.call(mmZoom).on('dblclick.zoom', null);
    mmSvg.on('click', e => {
      if (!MM.drawing) return;
      const [x, y] = d3.pointer(e, mmG.node());
      if (MM.pts.length >= 3 && Math.hypot(x - MM.pts[0][0], y - MM.pts[0][1]) < 10 / MM.zoomK) { mmClose(); return; }
      MM.pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]); redrawMM();
    });
    mmSvg.on('contextmenu', e => { e.preventDefault(); MM.pts = []; redrawMM(); });
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$id('mm-root').classList.contains('hidden')) { MM.pts = []; redrawMM(); }
    });

    $id('mm-toggle').onclick = () => { MM.drawing = !MM.drawing; if (!MM.drawing) MM.pts = []; redrawMM(); };
    $id('mm-undo').onclick = () => { MM.regions.pop(); redrawMM(); };
    $id('mm-exit').onclick = () => { MM.drawing = false; MM.pts = []; $id('mm-root').classList.add('hidden'); };
    $id('ed-open-mapmaker').onclick = () => { $id('mm-root').classList.remove('hidden'); redrawMM(); };
    $id('mm-dl').onclick = () => {
      const data = { format: 'msz-map', version: 1, regions: MM.regions.map(r => ({ id: r.id, name: r.name, points: r.points })) };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      a.download = 'harita.json'; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };
  })();
  // Eyaletsiz dünya haritası: harita yapıcının arka planı (ülke sınırları, bölünmemiş)
  let MM_BG = null;
  function mmBg() {
    if (!WORLD_TOPO || typeof topojson === 'undefined') return '';
    if (MM_BG === null) {
      const proj = d3.geoNaturalEarth1().scale(320).translate([window.innerWidth / 2, window.innerHeight / 2]);
      const gp = d3.geoPath().projection(proj);
      MM_BG = topojson.feature(WORLD_TOPO, WORLD_TOPO.objects.countries).features
        .map(f => { const d = gp(f); return d ? `<path d="${d}" fill="#1e293b" stroke="#475569" stroke-width="${0.6 / (MM.zoomK || 1)}"/>` : ''; }).join('');
    }
    return MM_BG;
  }
  function mmClose() {
    if (MM.pts.length < 3) return;
    MM.n++;
    const name = $id('mm-name').value.trim().slice(0, 40) || ('Eyalet ' + MM.n);
    MM.regions.push({ id: 'R' + MM.n, name, points: MM.pts.slice() });
    MM.pts = []; $id('mm-name').value = ''; redrawMM();
  }
  function redrawMM() {
    const g = d3.select('#mm-g'); if (g.empty() || !$id('mm-g')) return;
    const k = MM.zoomK || 1;
    const path = (pts, closed) => 'M' + pts.map(p => p[0] + ',' + p[1]).join('L') + (closed ? 'Z' : '');
    const shapes = MM.regions.map((r, i) => {
      const c = [0, 1].map(j => r.points.reduce((s, p) => s + p[j], 0) / r.points.length);
      return `<path d="${path(r.points, true)}" fill="hsla(${(i * 67) % 360},70%,55%,.45)" stroke="#e2e8f0" stroke-width="${1.2 / k}"/>`
        + `<text x="${c[0]}" y="${c[1]}" text-anchor="middle" font-size="${12 / k}" fill="#f8fafc" style="paint-order:stroke;stroke:#0b1120;stroke-width:${3 / k}px;pointer-events:none">${esc17(r.name)}</text>`;
    }).join('');
    const cur = MM.pts.length
      ? `<path d="${path(MM.pts, false)}" fill="none" stroke="#fbbf24" stroke-width="${1.5 / k}" stroke-dasharray="${4 / k} ${3 / k}"/>`
        + MM.pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${(i === 0 ? 5 : 3) / k}" fill="${i === 0 ? '#22c55e' : '#fbbf24'}"/>`).join('')
      : '';
    g.html(mmBg() + shapes + cur);
    const t = $id('mm-toggle');
    t.textContent = MM.drawing ? '■ Durdur' : '▶ Başlat';
    t.className = 'w-full py-2 rounded-lg font-bold text-white ' + (MM.drawing ? 'bg-rose-700 hover:bg-rose-600' : 'bg-emerald-600 hover:bg-emerald-500');
    $id('mm-info').textContent = `${MM.regions.length} eyalet • ` + (MM.drawing ? `çizim açık, ${MM.pts.length} köşe` : 'çizim kapalı');
  }

  // ===================== v3.0: mutluluk / isyan / etiket / topluluk =====================
  function trySpawnRebellion(nat) {
    if (!nat || nat.rebelSpawned || nat.rebelOf) return;
    const regs = game.regions.filter(r => r.owner === nat.id && !r.sea);
    if (regs.length < 2) return;
    nat.rebelSpawned = true;
    const rid = 'REB_' + nat.id;
    const half = Math.max(1, Math.floor(regs.length / 2));
    // deterministik yarı: centroid boylama göre
    const sorted = regs.slice().sort((a, b) => (a.centroid?.[0] || 0) - (b.centroid?.[0] || 0));
    const take = sorted.slice(0, half);
    const name = (nat.name || 'Ülke') + ' Halk İsyanı';
    game.nations[rid] = {
      id: rid, name, flag: '✊', flagSvg: '', color: '#7f1d1d',
      population: Math.max(1, Math.round((nat.population || 1) * 0.45)),
      tech: Math.max(15, (nat.tech || 20) - 5), gold: Math.round((nat.gold || 0) * 0.2),
      sci: 0, dp: 20, mp: 80, tax: 'low', wage: 'med', happiness: 40,
      rebelOf: nat.id, taxLocked: false
    };
    take.forEach(r => { r.owner = rid; r.coreOwner = rid; });
    // isyancı ordular
    const centers = take.filter(r => r.isCenter);
    const bases = centers.length ? centers : take.slice(0, 2);
    bases.forEach((r, i) => spawnArmy(rid, r.id, 4, 'A_reb_' + nat.id + '_' + i));
    if (!areAtWar(rid, nat.id)) game.wars.push({ id: 'W_' + rid + '_' + nat.id, attacker: rid, defender: nat.id, score: 0 });
    setRelation(rid, nat.id, -80);
    announce(`🔥 ${nat.name} içinde isyan! "${name}" toprakların yarısını aldı ve savaş açtı.`);
    showHeadline(nat.id, `🔥 ${nat.name}: halk isyanı patladı!`, true);
    renderMap(); updateActiveWarsHUD();
  }
  function checkRebelVictory() {
    Object.values(game.nations).forEach(reb => {
      if (!reb.rebelOf || reb.mutineers) return;
      const parent = game.nations[reb.rebelOf];
      if (!parent) return;
      const parentRegs = game.regions.filter(r => r.owner === parent.id && !r.sea);
      if (parentRegs.length === 0 && !parent.taxLocked) {
        parent.taxLocked = true;
        parent.tax = 'low';
        parent.happiness = Math.min(parent.happiness || 0, 5);
        announce(`✊ İsyan zaferi: ${parent.name} yönetiminde vergi kilitlendi (gelir 0).`);
        showHeadline(parent.id, `✊ ${parent.name}: isyancılar kazandı, vergi toplama engellendi.`, true);
      }
    });
  }
  // savaş/işgal sonrası isyan zafer kontrolü — gameTick sonuna bağla
  const _origGameTickEnd = typeof gameTick === 'function' ? null : null;

  function renderNationLabels() {
    if (!labelsLayer) return;
    const k = game._zk || 1;
    const gfx = settings.gfx || 'normal';
    // Düşük grafik / harita ters: isim yok. Ordu eşiği ile senkron.
    const show = !settings.mapFlip && gfx !== 'low' && k < (Number(settings.armyHideK) || 0.5);
    if (!show) {
      labelsLayer.selectAll('g.nat-label').remove();
      return;
    }
    const byOwner = new Map();
    game.regions.forEach(r => {
      if (r.sea || !r.owner || r.owner === 'SEA' || r.owner === 'BARREN' || r.owner === 'EMPTY') return;
      if (!game.nations[r.owner]) return;
      if (!byOwner.has(r.owner)) byOwner.set(r.owner, []);
      byOwner.get(r.owner).push(r);
    });
    const data = [];
    byOwner.forEach((regs, nid) => {
      const nat = game.nations[nid];
      if (!nat || nat.rebelOf) return;
      let area = 0;
      regs.forEach(r => { try { area += Math.abs(d3.geoArea(r.feature) || 0); } catch (_) {} });
      // Başkent (isCenter) — yoksa CAPITALS, yoksa ilk eyalet
      let cap = regs.find(r => r.isCenter);
      if (!cap && typeof CAPITALS !== 'undefined' && CAPITALS[nid]) {
        const [clng, clat] = CAPITALS[nid];
        let best = null, bd = Infinity;
        regs.forEach(r => {
          if (!Array.isArray(r.centroid)) return;
          const d = (r.centroid[0] - clng) ** 2 + (r.centroid[1] - clat) ** 2;
          if (d < bd) { bd = d; best = r; }
        });
        cap = best;
      }
      if (!cap) cap = regs[0];
      let cen = Array.isArray(cap.centroid) ? cap.centroid.slice() : null;
      if ((!cen || !Number.isFinite(cen[0])) && typeof CAPITALS !== 'undefined' && CAPITALS[nid]) cen = CAPITALS[nid].slice();
      if (!cen || !Number.isFinite(cen[0])) return;
      if (area < 0.00015 && regs.length < 2) return;
      data.push({ id: nid, name: nat.name, centroid: cen, area: area || 0.001 });
    });
    data.sort((a, b) => b.area - a.area);

    const invK = 1 / Math.max(0.25, k);
    const g = labelsLayer.selectAll('g.nat-label').data(data, d => d.id);
    g.exit().remove();
    const ent = g.enter().append('g').attr('class', 'nat-label');
    ent.append('text').attr('class', 'nat-label-txt').attr('text-anchor', 'middle').attr('dominant-baseline', 'auto');

    // Başkentin biraz üstünde (ekran koordinatında yukarı)
    const yOff = 8 * invK * 0.35;
    labelsLayer.selectAll('g.nat-label').each(function(d) {
      const pt = projection(d.centroid);
      if (!pt || !Number.isFinite(pt[0])) { d3.select(this).attr('display', 'none'); return; }
      d3.select(this).attr('display', null).attr('transform', `translate(${pt[0]},${pt[1] - yOff})`);
      const base = 6 + Math.sqrt(Math.max(d.area, 0.0003)) * 50;
      const fs = Math.max(5.5, Math.min(11, base * invK * 0.5));
      d3.select(this).select('text.nat-label-txt')
        .text(d.name)
        .attr('font-size', fs + 'px')
        .attr('font-weight', 700)
        .attr('fill', '#f8fafc')
        .attr('stroke', 'rgba(15,23,42,0.88)')
        .attr('stroke-width', 2.4 * invK * 0.35)
        .attr('paint-order', 'stroke')
        .attr('opacity', 0.95);
    });
  }

  // map flip — isimler ters modda kapalı (renderNationLabels)
  function applyMapFlip() {
    try {
      const el = document.getElementById('map-container');
      if (!el) return;
      el.style.transform = settings.mapFlip ? 'scaleY(-1)' : '';
      if (labelsLayer) labelsLayer.attr('transform', null);
      renderNationLabels();
    } catch (_) {}
  }

  // net status
  function updateNetStatus() {
    const el = document.getElementById('net-status-badge');
    if (!el) return;
    const on = typeof navigator !== 'undefined' && navigator.onLine;
    el.textContent = on ? 'Çevrimiçi' : 'Çevrimdışı';
    el.className = 'shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border ' +
      (on ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border-rose-500/30');
  }
  window.addEventListener('online', updateNetStatus);
  window.addEventListener('offline', updateNetStatus);
  updateNetStatus();

  // playtime + community
  const COMM_KEY = 'msz_community_v1';
  const DM_KEY = 'msz_dms_v1';
  function loadComm() {
    try { return JSON.parse(localStorage.getItem(COMM_KEY) || '{}'); } catch (_) { return {}; }
  }
  function saveComm(db) { try { localStorage.setItem(COMM_KEY, JSON.stringify(db)); } catch (_) {} }
  function loadDMs() {
    try { return JSON.parse(localStorage.getItem(DM_KEY) || '{}'); } catch (_) { return {}; }
  }
  function saveDMs(db) { try { localStorage.setItem(DM_KEY, JSON.stringify(db)); } catch (_) {} }
  // Aynı isimli kayıtları tek kişide birleştir (süreler toplanır, DM'ler yeni kimliğe taşınır)
  function dedupeCommunity() {
    const db = loadComm(), groups = {};
    Object.values(db).forEach(r => { if (!r || !r.id) return; const k = String(r.name || '').trim().toLowerCase() || r.id; (groups[k] = groups[k] || []).push(r); });
    const out = {}, idMap = {}; let changed = false;
    Object.values(groups).forEach(rows => {
      if (rows.length === 1) { out[rows[0].id] = rows[0]; return; }
      changed = true;
      rows.sort((a, b) => (b.last || 0) - (a.last || 0));
      const keep = rows.find(r => r.id === profile.id) || rows[0];
      out[keep.id] = { ...rows[0], id: keep.id, hours: rows.reduce((sum, r) => sum + (Number(r.hours) || 0), 0), last: rows[0].last };
      rows.forEach(r => { if (r.id !== keep.id) idMap[r.id] = keep.id; });
    });
    if (!changed) return;
    saveComm(out);
    const dms = loadDMs(), nd = {};
    Object.entries(dms).forEach(([k, arr]) => {
      const [a, b] = k.split('__'); const na = idMap[a] || a, nb = idMap[b] || b;
      (arr || []).forEach(m => { m.from = idMap[m.from] || m.from; m.to = idMap[m.to] || m.to; });
      if (na === nb) return;
      const nk = [na, nb].sort().join('__'); nd[nk] = (nd[nk] || []).concat(arr || []).sort((x, y) => (x.t || 0) - (y.t || 0));
    });
    saveDMs(nd);
    if (dmTargetId && idMap[dmTargetId]) dmTargetId = idMap[dmTargetId];
  }
  function trackPlaytime() {
    const db = loadComm();
    const id = profile.id;
    const row = db[id] || { id, name: profile.name, color: profile.color, avatar: profile.avatar, hours: 0, last: 0 };
    row.name = profile.name; row.color = profile.color; row.avatar = profile.avatar;
    row.hours = (Number(row.hours) || 0) + (1 / 60); // her dakika +1 dk
    row.last = Date.now();
    db[id] = row;
    // odadaki diğer oyuncuları da kaydet
    Object.values(game.players || {}).forEach(p => {
      if (!p || !p.id) return;
      const r = db[p.id] || { id: p.id, name: p.name, color: p.color, avatar: p.avatar, hours: 0, last: 0 };
      r.name = p.name || r.name; r.color = p.color || r.color; r.avatar = p.avatar || r.avatar;
      r.last = Date.now();
      db[p.id] = r;
    });
    saveComm(db);
    try { dedupeCommunity(); } catch (_) {}
  }
  setInterval(trackPlaytime, 60000);
  setTimeout(trackPlaytime, 2000);

  let dmTargetId = null;
  function fmtHours(h) {
    const n = Number(h) || 0;
    if (n < 1) return Math.round(n * 60) + ' dk';
    return n.toFixed(n >= 10 ? 0 : 1) + ' sa';
  }
  function renderCommunityList() {
    const box = document.getElementById('community-list');
    if (!box) return;
    try { dedupeCommunity(); } catch (_) {}
    const db = loadComm();
    const list = Object.values(db).sort((a, b) => (Number(b.hours) || 0) - (Number(a.hours) || 0));
    if (!list.length) {
      box.innerHTML = '<div class="text-slate-500 px-1 py-2">Henüz kayıt yok. Oynadıkça burada görüneceksin.</div>';
      return;
    }
    box.innerHTML = list.map((p, i) => {
      const av = (p.avatar && String(p.avatar).startsWith('data:image/')) ? p.avatar : defaultAvatar;
      const me = p.id === profile.id ? ' (sen)' : '';
      return `<button data-comm="${esc17(p.id)}" class="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-left">
        <span class="text-slate-500 w-5 text-right shrink-0">${i + 1}</span>
        <img src="${av}" class="w-7 h-7 rounded-full object-cover border border-slate-600 shrink-0" />
        <span class="flex-1 min-w-0"><span class="font-bold truncate block" style="color:${/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:'#e2e8f0'}">${esc17(p.name || 'Oyuncu')}${me}</span>
        <span class="text-[10px] text-slate-400">${fmtHours(p.hours)}</span></span>
        <span class="text-[10px] text-sky-400 shrink-0">DM</span>
      </button>`;
    }).join('');
  }
  function openDm(targetId) {
    dmTargetId = targetId;
    const db = loadComm();
    const t = db[targetId];
    document.getElementById('comm-tab-dm').click();
    document.getElementById('dm-with').textContent = t ? ('💬 ' + (t.name || 'Oyuncu')) : '💬 Mesaj';
    renderDmMessages();
    renderDmThreads();
  }
  function dmThreadKey(a, b) { return [a, b].sort().join('__'); }
  function renderDmThreads() {
    const box = document.getElementById('dm-thread-list');
    if (!box) return;
    const dms = loadDMs();
    const threads = Object.keys(dms).filter(k => k.includes(profile.id));
    const db = loadComm();
    box.innerHTML = threads.map(k => {
      const other = k.split('__').find(x => x !== profile.id) || k;
      const name = (db[other] && db[other].name) || other.slice(0, 8);
      const msgs = dms[k] || [];
      const last = msgs[msgs.length - 1];
      return `<button data-thread="${esc17(other)}" class="w-full text-left px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700"><b class="text-slate-200">${esc17(name)}</b> <span class="text-[10px] text-slate-500">${last ? esc17(String(last.text || '').slice(0, 40)) : ''}</span></button>`;
    }).join('') || '<div class="text-slate-500 text-[11px]">Henüz mesaj yok.</div>';
  }
  function renderDmMessages() {
    const box = document.getElementById('dm-messages');
    if (!box || !dmTargetId) { if (box) box.innerHTML = ''; return; }
    const key = dmThreadKey(profile.id, dmTargetId);
    const msgs = (loadDMs()[key] || []).slice(-40);
    box.innerHTML = msgs.map(m => {
      const mine = m.from === profile.id;
      return `<div class="${mine ? 'text-right' : 'text-left'}"><span class="inline-block px-2 py-1 rounded-lg ${mine ? 'bg-sky-800 text-sky-50' : 'bg-slate-700 text-slate-100'}">${esc17(m.text || '')}</span></div>`;
    }).join('') || '<div class="text-slate-500">Mesaj yok — ilk mesajı sen yaz.</div>';
    box.scrollTop = box.scrollHeight;
  }
  function sendDm(text) {
    text = String(text || '').trim().slice(0, 280);
    if (!text || !dmTargetId) return;
    const key = dmThreadKey(profile.id, dmTargetId);
    const dms = loadDMs();
    dms[key] = dms[key] || [];
    dms[key].push({ from: profile.id, to: dmTargetId, text, t: Date.now() });
    saveDMs(dms);
    // MQTT varsa genel lobby kanalına da dene
    try {
      if (mqttClient && mqttClient.connected) {
        mqttClient.publish('msz_world_lobby_1939/dm', JSON.stringify({ from: profile.id, to: dmTargetId, text, t: Date.now(), name: profile.name }));
      }
    } catch (_) {}
    renderDmMessages();
    renderDmThreads();
  }

  // lobby tabs fix for editor + community
  (function setupV29Lobby() {
    const tabCls = on => 'py-2 rounded-xl font-bold text-[11px] sm:text-sm leading-tight transition ' + (on ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 hover:bg-slate-700 text-slate-200');
    function hideAllLobbyPanels() {
      ['single-panel', 'multi-panel', 'editor-lobby', 'community-panel'].forEach(id => {
        const el = document.getElementById(id); if (el) el.classList.add('hidden');
      });
      ['tab-single', 'tab-multi', 'tab-editor', 'tab-community'].forEach(id => {
        const el = document.getElementById(id); if (el) el.className = tabCls(false);
      });
    }
    function setTab(tab) {
      hideAllLobbyPanels();
      if (tab === 'single') { $id('single-panel').classList.remove('hidden'); $id('tab-single').className = tabCls(true); }
      if (tab === 'multi') { $id('multi-panel').classList.remove('hidden'); $id('tab-multi').className = tabCls(true); startLobbyBrowser(); renderServerList(); }
      if (tab === 'editor') { const e = $id('editor-lobby'); if (e) e.classList.remove('hidden'); if ($id('tab-editor')) $id('tab-editor').className = tabCls(true); if (typeof renderEditorList === 'function') renderEditorList(); }
      if (tab === 'community') { $id('community-panel').classList.remove('hidden'); $id('tab-community').className = tabCls(true); renderCommunityList(); renderDmThreads(); }
    }
    // override previous handlers
    if ($id('tab-single')) $id('tab-single').onclick = () => setTab('single');
    if ($id('tab-multi')) $id('tab-multi').onclick = () => setTab('multi');
    if ($id('tab-editor')) $id('tab-editor').onclick = () => setTab('editor');
    if ($id('tab-community')) $id('tab-community').onclick = () => setTab('community');
    // remove duplicate tab-editor injection effect if grid was forced to 3
    const tabs = $id('lobby-tabs');
    if (tabs) tabs.className = 'grid grid-cols-4 gap-1.5 mb-3';
    // avoid double editor buttons from older injection
    const eds = document.querySelectorAll('#tab-editor');
    if (eds.length > 1) { for (let i = 1; i < eds.length; i++) eds[i].remove(); }

    $id('comm-tab-players') && ($id('comm-tab-players').onclick = () => {
      $id('comm-players-view').classList.remove('hidden');
      $id('comm-dm-view').classList.add('hidden');
      $id('comm-tab-players').className = 'flex-1 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-200 border border-amber-500/40';
      $id('comm-tab-dm').className = 'flex-1 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700';
      renderCommunityList();
    });
    $id('comm-tab-dm') && ($id('comm-tab-dm').onclick = () => {
      $id('comm-players-view').classList.add('hidden');
      $id('comm-dm-view').classList.remove('hidden');
      $id('comm-tab-dm').className = 'flex-1 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-200 border border-amber-500/40';
      $id('comm-tab-players').className = 'flex-1 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700';
      renderDmThreads(); renderDmMessages();
    });
    $id('community-list') && $id('community-list').addEventListener('click', e => {
      const b = e.target.closest('[data-comm]'); if (!b) return;
      openDm(b.dataset.comm);
    });
    $id('dm-thread-list') && $id('dm-thread-list').addEventListener('click', e => {
      const b = e.target.closest('[data-thread]'); if (!b) return;
      openDm(b.dataset.thread);
    });
    $id('dm-form') && ($id('dm-form').onsubmit = e => {
      e.preventDefault();
      const inp = $id('dm-input');
      sendDm(inp.value);
      inp.value = '';
    });
  })();

  // settings: map flip toggle UI
  (function setupMapFlipSetting() {
    const host = $id('globe-toggle') && $id('globe-toggle').parentElement;
    if (host && !$id('mapflip-toggle')) {
      const row = document.createElement('div');
      row.className = 'border-t border-slate-700 pt-3 mt-2';
      row.innerHTML = `<div class="flex justify-between items-center mb-2"><span class="font-bold text-slate-200">🔃 Haritayı ters çevir</span><button id="mapflip-toggle" class="px-3 py-1 rounded-lg font-bold text-white bg-slate-600">Kapalı</button></div>`;
      host.parentElement.appendChild(row);
      $id('mapflip-toggle').onclick = () => {
        settings.mapFlip = !settings.mapFlip;
        saveSettings();
        applyMapFlip();
        syncSettingsUI();
      };
    }
    const prevSync = syncSettingsUI;
    syncSettingsUI = function() {
      prevSync();
      if ($id('mapflip-toggle')) {
        $id('mapflip-toggle').textContent = settings.mapFlip ? 'Açık' : 'Kapalı';
        $id('mapflip-toggle').className = 'px-3 py-1 rounded-lg font-bold text-white ' + (settings.mapFlip ? 'bg-emerald-600' : 'bg-slate-600');
      }
    };
    applyMapFlip();
  })();

  // hook renderMap to draw labels
  const _renderMap = renderMap;
  renderMap = function() {
    _renderMap();
    try { renderNationLabels(); } catch (_) {}
  };
  // zoom already calls renderArmies; also refresh labels on zoom
  const _zoomOn = zoom.on('zoom');
  // safer: periodic light refresh when zoom changes
  let _lastZk = 1;
  setInterval(() => {
    if (Math.abs((game._zk || 1) - _lastZk) > 0.02) {
      _lastZk = game._zk || 1;
      try { renderNationLabels(); } catch (_) {}
    }
  }, 200);

  // check rebel victory weekly via monkey-patch after income loop — call in interval
  setInterval(() => { try { if (game.started) checkRebelVictory(); } catch (_) {} }, 4000);


  // ===================== v3.1: moral isyanı, nüfus sınırı, ikmal, yapay zeka ordu =====================
  // 1 birim (ordu sayısı) = 10 bin asker. Sınır: nüfusun %1'i → nüfus (milyon) kadar birim (en az 3).
  const UNIT_SOLDIERS = 10000;
  function armyCapUnits(nid) { const n = game.nations[nid]; const popM = Math.max(0, Number(n && n.population) || 1); return Math.max(3, Math.floor(popM * 1e6 / 100 / UNIT_SOLDIERS)); }
  function armyUnits(nid) { return game.armies.filter(a => a.nationId === nid).reduce((s, a) => s + (Number(a.count) || 0), 0); }
  // Sınırı aşan ülkede maaş fırlar; ek yük brüt gelirden büyük olduğu için hazine haftalık hep eksiye gider
  function overCapExtra(nid, gross, wage) {
    const cap = armyCapUnits(nid), u = armyUnits(nid);
    if (u <= cap) return 0;
    return Math.round(gross * 1.25 + 500 + wage * (u / cap - 1) * 12);
  }

  // Kara komşuluğu (ikmal hattı için)
  let ADJ = null, ADJ_SRC = null;
  function regionAdj() {
    if (!EDGE_CACHE) EDGE_CACHE = buildEdges();
    if (ADJ && ADJ_SRC === EDGE_CACHE) return ADJ;
    ADJ = new Map(); ADJ_SRC = EDGE_CACHE;
    EDGE_CACHE.forEach(e => {
      if (e.ids.length < 2) return;
      for (let i = 0; i < e.ids.length; i++) for (let j = 0; j < e.ids.length; j++) {
        if (i === j || e.ids[i] === e.ids[j]) continue;
        if (!ADJ.has(e.ids[i])) ADJ.set(e.ids[i], new Set());
        ADJ.get(e.ids[i]).add(e.ids[j]);
      }
    });
    return ADJ;
  }
  // Ordunun bulunduğu eyaletten kendi/müttefik/vasal/erişimli topraklara kaç eyalet uzaklıkta olduğu (0 = ikmal tam)
  function supplyDepth(a, reg, byId) {
    const friendly = r => r.owner === a.nationId || areAllies(a.nationId, r.owner) || isVassalOf(r.owner, a.nationId) || isVassalOf(a.nationId, r.owner) || hasAccess(a.nationId, r.owner);
    if (friendly(reg)) return 0;
    const adj = regionAdj(); const seen = new Set([reg.id]); let frontier = [reg.id], depth = 1, found = 6;
    outer: while (frontier.length && depth <= 5) {
      const next = [];
      for (const id of frontier) for (const nb of (adj.get(id) || [])) {
        if (seen.has(nb)) continue; seen.add(nb);
        const r = byId.get(nb); if (!r || r.sea) continue;
        if (friendly(r)) { found = depth; break outer; }
        next.push(nb);
      }
      frontier = next; depth++;
    }
    if (isCoastal(reg)) found = Math.min(found, 2); // kıyıdan deniz ikmali
    return found;
  }

  function mutinyArmy(a) {
    const parent = game.nations[a.nationId]; if (!parent || parent.rebelOf) return;
    const mid = 'MUT_' + parent.id;
    if (!game.nations[mid]) game.nations[mid] = { id: mid, name: `${parent.name} İsyancı Ordular`, flag: '✊', flagSvg: '', color: '#7f1d1d', population: 1, tech: Math.max(15, Number(parent.tech) || 20), gold: 0, sci: 0, dp: 0, mp: 0, tax: 'low', wage: 'low', happiness: 40, rebelOf: parent.id, mutineers: true };
    a.nationId = mid; a.morale = 60; a.lowDays = 0; a.targetPosition = null; a.targetRegionId = null; a.progress = 0; a.inBattle = false;
    if (!areAtWar(mid, parent.id)) game.wars.push({ id: 'W_' + mid + '_' + parent.id + '_' + Date.now(), attacker: mid, defender: parent.id, score: 0 });
    setRelation(mid, parent.id, -100);
    announce(`🔥 ${parent.name} ordusu aylardır morali dibinde kaldığı için isyan etti ve ülkeye saldırıyor!`);
    showHeadline(parent.id, `🔥 ${parent.name}: ordu isyan etti!`, true);
    updateActiveWarsHUD();
  }
  // İsyancılar ülkenin tamamını işgal ederse: barış, ülkedeki tüm ordular silinir, hazine -100k
  function mutinyVictoryCheck() {
    Object.values(game.nations).forEach(m => {
      if (!m || !m.mutineers) return;
      const parent = game.nations[m.rebelOf]; if (!parent) return;
      if (!areAtWar(m.id, parent.id)) return;
      const owns = game.regions.some(r => !r.sea && r.owner === parent.id);
      const heldByRebels = game.regions.some(r => !r.sea && r.coreOwner === parent.id && r.owner === m.id);
      if (owns || !heldByRebels) return;
      endWarBetween(m.id, parent.id);
      game.armies = game.armies.filter(a => a.nationId !== parent.id && a.nationId !== m.id);
      game.selectedArmyIds = game.selectedArmyIds.filter(id => game.armies.some(a => a.id === id));
      parent.gold = -100000;
      announce(`🕊️ ${parent.name} isyancılarla barış imzaladı: tüm ordular dağıtıldı, hazine -100k💰.`);
      showHeadline(parent.id, `🕊️ ${parent.name}: isyan bitti, ordular dağıldı, hazine boş.`, true);
      renderArmiesAndBattles(); updateTopHUD();
    });
  }
  // Günlük: ikmal + moral + isyan sayacı
  function supplyTick() {
    const byId = new Map(game.regions.map(r => [r.id, r]));
    game.armies.slice().forEach(a => {
      const nat = game.nations[a.nationId];
      a.deep = false; a.supply = 0;
      if (!nat) return;
      if (nat.mutineers) { const f = [nat.rebelOf]; aiPickAndMove(a, f, false); return; }
      const reg = byId.get(a.regionId);
      if (reg && !reg.sea && reg.owner !== a.nationId && areAtWar(a.nationId, reg.owner)) {
        const d = supplyDepth(a, reg, byId); a.supply = d;
        if (d >= 3) { a.deep = true; a.morale = Math.max(5, a.morale - (d >= 5 ? 5 : d === 4 ? 3.5 : 2) * wageMul(a.nationId)); }
      }
      if (nat.rebelOf) return;
      if ((Number(a.morale) || 0) < 25) a.lowDays = (a.lowDays || 0) + 1; else a.lowDays = Math.max(0, (a.lowDays || 0) - 2);
      if (a.lowDays === 45 && hasPlayer(a.nationId)) announce(`⚠️ ${nat.name}: morali çok düşük bir ordu isyana yaklaşıyor! (moral %25 üstüne çıkarılmalı)`);
      if (a.lowDays >= 75) mutinyArmy(a);
    });
    mutinyVictoryCheck();
  }

  // Bot / isyancı / yapay zeka ordu: hedef seç ve ilerle. Moral < %50 ise pasif, < %35 ve düşman topraklarındaysa geri çekilir.
  function aiPickAndMove(a, foes, doBroadcast) {
    if (!a || a.inBattle || a.targetPosition || !foes || !foes.length || isLocked(a)) return false;
    const cur = game.regions.find(r => r.id === a.regionId);
    const pos = Array.isArray(a.position) ? a.position : (cur ? cur.centroid : null); if (!pos) return false;
    const days = Number(game.armyMoveDays || 3);
    const go = (pt, reg) => !!reg && !startMove(a, reg, pt, days, doBroadcast);
    const hop = tr => go(tr.centroid.slice(), tr);
    const m = Number(a.morale) || 0;
    if (m < 50) {
      if (m < 35 && cur && foes.includes(cur.owner)) {
        let own = null, bd = Infinity;
        game.regions.forEach(r => { if (r.sea || r.owner !== a.nationId) return; const d = d3.geoDistance(pos, r.centroid); if (d < bd) { bd = d; own = r; } });
        if (own) return hop(own);
      }
      return false;
    }
    if (cur && foes.includes(cur.owner)) return false; // işgale devam
    const cand = [];
    game.regions.forEach(r => { if (r.sea || !foes.includes(r.owner)) return; cand.push({ r, d: d3.geoDistance(pos, r.centroid) * (r.isCenter ? 0.7 : 1) }); });
    cand.sort((x, y) => x.d - y.d);
    const mine = (Number(a.count) || 0) * Math.max(0.1, m / 100);
    for (let i = 0; i < Math.min(cand.length, 12); i++) {
      const r = cand[i].r;
      const enemy = game.armies.filter(x => x.regionId === r.id && foes.includes(x.nationId)).reduce((sum, x) => sum + x.count * Math.max(0.1, (Number(x.morale) || 0) / 100), 0);
      if (enemy > mine * 1.4) continue;
      if (hop(r)) return true;
    }
    return false;
  }
  // Yapay zeka ordu kontrolü (ayarlardan aç/kapa): savaştaki ordularımız kendi kendine saldırır
  function autoArmyTick() {
    if (!settings.autoArmy || !game.started || game.speed === 0 || !profile.nationId) return;
    const me = profile.nationId;
    const foes = game.wars.filter(w => w.attacker === me || w.defender === me).map(w => w.attacker === me ? w.defender : w.attacker);
    if (!foes.length) return;
    game.armies.filter(a => a.nationId === me && !a.targetPosition && !a.inBattle).forEach(a => aiPickAndMove(a, foes, true));
    renderArmiesAndBattles();
  }
  setInterval(() => { try { autoArmyTick(); } catch (_) {} }, 3000);

  KB.push([['v3.1', 'isyan', 'moral', 'ikmal', 'nufus', 'nüfus', 'ordu siniri', 'yapay zeka', 'otomatik', 'baskent', 'başkent', 'nukleer santral', 'santral'],
    `🆕 v3.1: • Moral %25 altında ~75 gün (2,5 ay) kalan ordu isyan eder, ülkeye saldırır; isyancılar tüm ülkeyi işgal ederse barış imzalanır, ülkedeki tüm ordular silinir, hazine -100k olur. • Ordu sınırı = nüfusun %1'i (1 birim = 10 bin asker, Almanya ≈ 79 birim); aşarsan maaş fırlar ve hazine hep eksi kalır. Botlar sınıra zamanla yaklaşır. • Başkent savaş skorunun %10'udur. • İkmal: düşman topraklarında kendi/müttefik toprağına 3+ eyalet uzaklaşırsan moral hızla düşer (kıyı ikmali hariç); moral %50 altı ordu pasif kalır, %35 altı geri çekilir. • ⚙️ Ayarlar → 🤖 Yapay zeka ordu kontrolü: savaştaki ordular kendi kendine saldırıp işgal eder. • ☢️ Nükleer santral 1m💰, teknoloji ≥90.`]);


  // ===================== v3.2: banka çöküşleri + 🏭 fabrika borsası =====================
  // Fabrikalar başkent eyaletinin id'siyle tutulur (her başkente en fazla 1). Sahibi = kuran devlet.
  const BANK_CRASH_P = 0.05;                       // her yıl Ocak'ta çöküş ihtimali
  const FAC_COST = 300000, FAC_R0 = 300000, FAC_S0 = 3000; // başlangıç fiyatı 100💰/hisse
  const FAC_FEE = 0.02, FAC_GROWTH = 0.025, FAC_CRISIS_P = 0.025, FAC_DEV_YEARS = 5;
  function hasFactoryAt(r) { return !!r && !!(game.factories || {})[r.id]; }
  const facPrice = f => f.R / f.S;
  const facSellValue = (f, sh) => sh > 0 ? (f.R - (f.R * f.S) / (f.S + sh)) * (1 - FAC_FEE) : 0; // satışta eline geçecek (kayma + işlem payı dahil)
  const FAC_PIC_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
  const safeFacPic = p => (typeof p === 'string' && p.length < 40000 && FAC_PIC_RE.test(p)) ? p : '';
  function cleanFactories(obj) {
    const out = {};
    Object.entries(obj || {}).forEach(([id, f]) => { if (f && typeof f === 'object' && Number(f.R) > 0 && Number(f.S) > 0) out[id] = { ...f, name: String(f.name || 'Fabrika').slice(0, 24), pic: safeFacPic(f.pic), holders: f.holders || {}, cost: f.cost || {}, blocked: f.blocked || {} }; });
    return out;
  }
  const facFlag = n => n ? (n.flagSvg ? `<img src="${esc17(n.flagSvg)}" class="inline-block h-3 rounded-sm align-[-2px]">` : esc17(n.flag || '🏳️')) : '';
  const facPicHtml = (f, sz) => f.pic ? `<img src="${f.pic}" class="${sz} rounded-lg object-cover border border-slate-600 shrink-0">` : `<div class="${sz} rounded-lg bg-slate-800 border border-slate-600 flex items-center justify-center shrink-0">🏭</div>`;
  // Sadece başkent eyaletleri (kendi başkentin ya da işgal ettiğin başkent), eyalet senin elindeyse ve orada fabrika yoksa
  function facEligible(r, nid) { return !!r && !r.sea && !!r.isCenter && r.owner === nid && !(game.factories || {})[r.id]; }

  function applyFacBuild(nid, name, regId, pic) {
    const n = game.nations[nid], reg = game.regions.find(r => r.id === regId);
    if (!n || !reg || game.factories[regId]) return;
    n.gold = (Number(n.gold) || 0) - FAC_COST;
    const nm = String(name || 'Fabrika').slice(0, 24);
    game.factories[regId] = { id: regId, nid, regId, name: nm, pic: safeFacPic(pic), R: FAC_R0, S: FAC_S0, holders: {}, cost: {}, blocked: {}, inj: 0, lastDev: null, prev: 100 };
  }
  function applyFacInject(nid, fid, amt) {
    const n = game.nations[nid], f = game.factories[fid]; if (!n || !f || f.nid !== nid || !(amt > 0)) return;
    n.gold = (Number(n.gold) || 0) - amt; f.R += amt; f.inj = (f.inj || 0) + amt; // para fabrikada kalır, hisse fiyatını yükseltir
  }
  function applyFacDevalue(nid, fid, pct) {
    const f = game.factories[fid]; if (!f || f.nid !== nid) return;
    pct = Math.max(0.1, Math.min(0.8, pct));
    f.R *= 1 - pct; f.lastDev = game.date.getTime();
    if (profile.nationId === f.nid) showDiplomaticToast(`📉 🏭 ${f.name} değeri %${Math.round(pct * 100)} düşürüldü (sadece sen görüyorsun).`);
  }
  function applyFacTrade(inv, fid, side, amount) {
    const f = game.factories[fid], n = game.nations[inv]; if (!f || !n || inv === f.nid) return;
    f.cost = f.cost || {}; f.blocked = f.blocked || {};
    const k = f.R * f.S;
    if (side === 'buy') {
      if (f.blocked[inv]) return; // sahibi bu ülkeyi engellemiş
      const g = Math.floor(amount); if (!(g > 0)) return;
      n.gold = (Number(n.gold) || 0) - g;
      const out = f.S - k / (f.R + g * (1 - FAC_FEE));
      f.cost[inv] = (f.cost[inv] != null ? f.cost[inv] : (f.holders[inv] || 0) * facPrice(f)) + g;
      f.R += g; f.S -= out; f.holders[inv] = (f.holders[inv] || 0) + out;
    } else {
      const have = f.holders[inv] || 0, sh = Math.min(amount, have); if (!(sh > 0)) return;
      const net = (f.R - k / (f.S + sh)) * (1 - FAC_FEE);
      const c0 = f.cost[inv] != null ? f.cost[inv] : have * facPrice(f);
      f.cost[inv] = Math.max(0, c0 * (1 - sh / have)); // satılan payın maliyeti düşer
      f.R -= net; f.S += sh; f.holders[inv] -= sh;
      if (f.holders[inv] < 1e-6) { delete f.holders[inv]; delete f.cost[inv]; }
      n.gold = (Number(n.gold) || 0) + net;
    }
  }
  // Host: her ay fabrikalar büyür/kriz yaşar; her yıl Ocak'ta %5 ihtimalle banka çöküşü
  function marketTick() {
    if (!game.isHost || !game.started) return;
    const dt = game.date, key = dt.getFullYear() + '-' + dt.getMonth();
    if (dt.getDate() !== 1 || game._mktKey === key) return;
    game._mktKey = key;
    if (dt.getMonth() === 0 && Math.random() < BANK_CRASH_P) {
      const sev = 0.25 + Math.random() * 0.4; let any = false;
      Object.values(game.bank || {}).forEach(list => (list || []).forEach(d => { d.crash = (d.crash || 1) * (1 - sev); any = true; }));
      if (any) announce(`📉 BANKA ÇÖKÜŞÜ! ${dt.getFullYear()} yılında vadeli hesaplar yaklaşık %${Math.round(sev * 100)} değer kaybetti.`);
    }
    Object.values(game.factories || {}).forEach(f => {
      f.prev = facPrice(f);
      f.R *= 1 + FAC_GROWTH;
      if (Math.random() < FAC_CRISIS_P) {
        const drop = 0.15 + Math.random() * 0.3; f.R *= 1 - drop;
        notifyNation(f.nid, `📉 🏭 ${f.name} kötü günler geçiriyor: değeri %${Math.round(drop * 100)} düştü (sadece sen görüyorsun).`);
      }
    });
    publishWorldSnapshot();
  }

  // ---- Fabrika kurma penceresi (İnşaat menüsünden başkente tıklayınca açılır): isim + cihazdan fotoğraf
  function facResizePic(file) {
    return new Promise((res, rej) => {
      if (!file || !/^image\//.test(file.type)) return rej(new Error('type'));
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const S = 72, c = document.createElement('canvas'); c.width = c.height = S;
          const m = Math.min(img.width, img.height) || 1;
          c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S, S);
          res(c.toDataURL('image/jpeg', 0.75));
        };
        img.onerror = () => rej(new Error('img')); img.src = fr.result;
      };
      fr.onerror = () => rej(new Error('read')); fr.readAsDataURL(file);
    });
  }
  document.body.insertAdjacentHTML('beforeend', `<div id="fac-modal" class="hidden fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"><div class="glass w-full max-w-sm rounded-2xl p-4 text-xs border border-slate-700">
    <div class="flex justify-between items-center border-b border-slate-700 pb-2 mb-3"><b class="text-sm text-white">🏭 Fabrika Kur</b><button id="fac-modal-close" class="text-slate-400 hover:text-white">✕</button></div>
    <div id="fac-modal-where" class="text-slate-300 mb-2"></div>
    <label class="block text-slate-300 mb-1">Fabrika adı</label>
    <input id="fac-name" maxlength="24" placeholder="Örn: Krupp Çelik" class="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white mb-2">
    <label class="block text-slate-300 mb-1">Fotoğraf (cihazından, isteğe bağlı)</label>
    <div class="flex items-center gap-2 mb-2"><div id="fac-pic-prev" class="w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">🏭</div><input id="fac-pic-file" type="file" accept="image/*" class="text-[11px] text-slate-300 flex-1 min-w-0"></div>
    <div class="text-[10px] text-slate-500 mb-2">Maliyet ${FAC_COST / 1000}k💰. Çok oyunculuda fabrika bankada sergilenir; hangi ülke kurduysa küçük yazıyla görünür.</div>
    <button id="fac-modal-ok" class="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold">🏭 Kur</button>
  </div></div>`);
  function openFacModal(reg) {
    const me = myNat(); if (!me || !reg) return;
    if (!reg.isCenter) return showDiplomaticToast('🏭 Fabrika sadece başkentlere kurulur.');
    if ((game.factories || {})[reg.id]) return showDiplomaticToast('Bu başkentte zaten bir fabrika var.');
    if (me.gold < FAC_COST) return showDiplomaticToast(`Yetersiz altın (${FAC_COST / 1000}k💰 gerekli).`);
    game._facPending = reg.id; game._facPic = '';
    $id('fac-name').value = ''; $id('fac-pic-file').value = ''; $id('fac-pic-prev').textContent = '🏭';
    $id('fac-modal-where').textContent = `Başkent: ${reg.name}${reg.coreOwner && reg.coreOwner !== me.id ? ' (işgal ettiğin başkent)' : ''}`;
    $id('fac-modal').classList.remove('hidden');
  }
  $id('fac-modal-close').onclick = () => $id('fac-modal').classList.add('hidden');
  $id('fac-pic-file').onchange = async e => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    try { game._facPic = await facResizePic(file); $id('fac-pic-prev').innerHTML = `<img src="${game._facPic}" class="w-full h-full object-cover">`; }
    catch (_) { game._facPic = ''; e.target.value = ''; toast('Geçerli bir resim dosyası seç.'); }
  };
  $id('fac-modal-ok').onclick = () => {
    const me = myNat(), reg = game.regions.find(r => r.id === game._facPending); if (!me || !reg) return;
    const name = ($id('fac-name').value || '').trim().slice(0, 24);
    if (!game.started) return toast('Oyun başlamadan inşaat yapılamaz.');
    if (name.length < 2) return toast('Fabrikaya bir isim yaz.');
    if (!facEligible(reg, me.id)) return toast('Fabrika sadece kendi elindeki, fabrikası olmayan başkentlere kurulur.');
    if (me.gold < FAC_COST) return toast(`Yetersiz altın (${FAC_COST / 1000}k💰 gerekli).`);
    const pic = safeFacPic(game._facPic);
    applyFacBuild(me.id, name, reg.id, pic);
    broadcastAction({ type: 'FAC_BUILD', nationId: me.id, name, regId: reg.id, pic });
    $id('fac-modal').classList.add('hidden');
    toast(`🏭 ${name} fabrikası ${reg.name} başkentinde kuruldu.`);
    renderMap(); renderBank(); updateTopHUD(); updateInspector();
  };

  // ---- Bankadaki fabrika bölümü
  function renderFactories() {
    const box = $id('fac-box'); if (!box) return;
    if (box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; // yazarken yenileme
    const me = myNat(); if (!me) { box.innerHTML = ''; return; }
    const inp = 'bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white';
    const all = Object.values(game.factories || {});
    const mine = all.filter(f => f.nid === me.id), others = all.filter(f => f.nid !== me.id);
    const regName = f => { const r = game.regions.find(x => x.id === f.regId); return r ? r.name : ''; };
    let h = '<div class="text-slate-300 font-bold mb-1">🏭 Fabrikalarım</div>';
    h += mine.length ? mine.map(f => {
      const price = facPrice(f), cd = f.lastDev ? (game.date.getTime() - f.lastDev) / (365 * 86400000) : 99, canDev = cd >= FAC_DEV_YEARS;
      const holdersTotal = facSellValue(f, Object.values(f.holders || {}).reduce((a, b) => a + b, 0));
      return `<div class="bg-slate-900/80 p-2.5 rounded-lg border border-amber-700/60 mb-2"><div class="flex gap-2">${facPicHtml(f, 'w-10 h-10')}<div class="flex-1 min-w-0"><div class="flex justify-between gap-2"><button data-fac="detail" data-fid="${esc17(f.id)}" class="text-amber-300 font-bold truncate text-left hover:underline">${esc17(f.name)}</button><span class="shrink-0">Hisse: <b>${price.toFixed(2)}</b>💰</span></div><div class="text-[10px] text-slate-500">Kuran: ${facFlag(game.nations[f.nid])} ${esc17(natName(f.nid))} • ${esc17(regName(f))}</div></div></div>
        <div class="text-slate-400 mt-1">Değer ${fmtG(f.R)} • yatırımcı payı ${fmtG(holdersTotal)} • senin yatırımın ${fmtG(f.inj || 0)}. Buradan para çekemezsin; yatırdığın para fabrikada kalır.</div>
        <div class="flex gap-1.5 mt-1.5"><input data-inj="${esc17(f.id)}" type="number" min="1" placeholder="Fabrikaya yatır 💰" class="flex-1 min-w-0 ${inp}"><button data-fac="inject" data-fid="${esc17(f.id)}" class="px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold">Yatır</button></div>
        <div class="flex gap-1.5 mt-1.5"><input data-dev="${esc17(f.id)}" type="number" min="10" max="80" placeholder="Değer düşür % (10–80)" class="flex-1 min-w-0 ${inp}"><button data-fac="devalue" data-fid="${esc17(f.id)}" ${canDev ? '' : 'disabled'} class="px-3 rounded text-white font-bold ${canDev ? 'bg-rose-700 hover:bg-rose-600' : 'bg-slate-700 text-slate-400'}">${canDev ? 'Düşür' : (FAC_DEV_YEARS - cd).toFixed(1) + ' yıl'}</button></div></div>`;
    }).join('') : '<div class="text-slate-400 mb-2">Fabrikan yok. 🏗️ İnşaat → 🏭 Fabrika seç, sonra kendi başkentine (ya da işgal ettiğin bir başkente) tıkla.</div>';
    if (game.solo) h += '<div class="text-slate-400">Tek kişilik oyunda fabrika bankada sergilenmez; piyasa yalnızca çok oyunculu modda açılır.</div>';
    else {
      h += '<div class="text-slate-300 font-bold mb-1 mt-2">📈 Fabrika piyasası</div>';
      h += others.length ? others.map(f => {
        const price = facPrice(f), mineSh = (f.holders || {})[me.id] || 0, chg = f.prev ? (price / f.prev - 1) * 100 : 0, fid = esc17(f.id);
        return `<div class="bg-slate-900/90 border border-slate-700 rounded-lg p-2 mb-1.5"><div class="flex gap-2">${facPicHtml(f, 'w-9 h-9')}<div class="flex-1 min-w-0"><div class="flex justify-between gap-2"><button data-fac="detail" data-fid="${fid}" class="font-bold truncate text-left hover:underline">${esc17(f.name)}</button><span class="shrink-0"><b>${price.toFixed(2)}</b>💰 <span class="${chg >= 0 ? 'text-emerald-300' : 'text-rose-400'}">${chg >= 0 ? '▲' : '▼'}${Math.abs(chg).toFixed(1)}%</span></span></div><div class="text-[10px] text-slate-500">Kuran: ${facFlag(game.nations[f.nid])} ${esc17(natName(f.nid))}</div></div></div>
          <div class="text-slate-400 mt-1">Değer ${fmtG(f.R)} • sende ${mineSh.toFixed(1)} hisse (satışta ≈${fmtG(facSellValue(f, mineSh))})</div>
          <div class="flex gap-1.5 mt-1.5"><input data-fi="${fid}" type="number" min="1" placeholder="Yatır 💰" class="flex-1 min-w-0 ${inp}"><button data-fac="buy" data-fid="${fid}" class="px-2.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold">Al</button><button data-fac="sell" data-frac="0.5" data-fid="${fid}" ${mineSh > 0 ? '' : 'disabled'} class="px-2 rounded text-white font-bold ${mineSh > 0 ? 'bg-slate-600 hover:bg-slate-500' : 'bg-slate-800 text-slate-500'}">½ Sat</button><button data-fac="sell" data-frac="1" data-fid="${fid}" ${mineSh > 0 ? '' : 'disabled'} class="px-2 rounded text-white font-bold ${mineSh > 0 ? 'bg-rose-700 hover:bg-rose-600' : 'bg-slate-800 text-slate-500'}">Hepsini Sat</button></div></div>`;
      }).join('') : '<div class="text-slate-400">Henüz başka devletin fabrikası yok.</div>';
      h += '<div class="text-[10px] text-slate-500">Alım/satımda fiyat arz-talebe göre oynar (%2 işlem payı). Fabrika zamanla büyür ama kötü günler yaşayabilir; sahibi değeri bilerek de düşürebilir.</div>';
    }
    if (box._h !== h) { box.innerHTML = h; box._h = h; } // aynıysa yeniden çizme (tıklamalar kaybolmasın)
  }
  function facAction(kind, fid, btn) {
    const me = myNat(); if (!me) return;
    if (!game.started) return toast('Oyun başlamadan işlem yapılamaz.');
    const f = game.factories[fid]; if (!f) return;
    if (kind === 'detail') return openFacDetail(fid);
    const q = attr => document.querySelector(`[${attr}="${CSS.escape(fid)}"]`);
    if (kind === 'inject') {
      const amt = Math.floor(Number(q('data-inj') && q('data-inj').value));
      if (f.nid !== me.id) return;
      if (!(amt >= 1) || amt > me.gold) return toast('Geçersiz miktar veya yetersiz altın.');
      applyFacInject(me.id, fid, amt); broadcastAction({ type: 'FAC_INJECT', nationId: me.id, fid, amount: amt });
      toast(`🏭 Fabrikaya ${fmtG(amt)}💰 yatırıldı: hisse fiyatı yükseldi.`);
    } else if (kind === 'devalue') {
      if (f.nid !== me.id) return;
      const pct = Math.floor(Number(q('data-dev') && q('data-dev').value)) / 100;
      if (!(pct >= 0.1 && pct <= 0.8)) return toast('Değer düşürme oranı %10–%80 olmalı.');
      if (f.lastDev && (game.date.getTime() - f.lastDev) / (365 * 86400000) < FAC_DEV_YEARS) return toast('Değeri 5 yılda bir düşürebilirsin.');
      if (!confirm(`Fabrikanın değeri %${Math.round(pct * 100)} düşecek; yatırımcıların parası da erir. Devam edilsin mi?`)) return;
      applyFacDevalue(me.id, fid, pct); broadcastAction({ type: 'FAC_DEVALUE', nationId: me.id, fid, pct });
    } else if (kind === 'buy') {
      if (game.solo) return toast('Fabrika piyasası yalnızca çok oyunculu modda.');
      if (f.nid === me.id) return;
      if ((f.blocked || {})[me.id]) return toast('🚫 Bu fabrikanın sahibi senin ülkenin yatırım yapmasını engelledi.');
      const amt = Math.floor(Number(q('data-fi') && q('data-fi').value));
      if (!(amt >= 1) || amt > me.gold) return toast('Geçersiz miktar veya yetersiz altın.');
      applyFacTrade(me.id, fid, 'buy', amt); broadcastAction({ type: 'FAC_TRADE', nationId: me.id, fid, side: 'buy', amount: amt });
      toast(`📈 ${f.name} fabrikasına ${fmtG(amt)}💰 yatırıldı.`);
    } else if (kind === 'sell') {
      const have = (f.holders || {})[me.id] || 0, shares = have * Number(btn && btn.dataset.frac || 1);
      if (!(shares > 0)) return;
      applyFacTrade(me.id, fid, 'sell', shares); broadcastAction({ type: 'FAC_TRADE', nationId: me.id, fid, side: 'sell', amount: shares });
      toast(`📉 ${f.name} hisseleri satıldı.`);
    }
    renderBank(); updateTopHUD();
  }
  $id('fac-box').addEventListener('click', e => { const b = e.target.closest('[data-fac]'); if (b && !b.disabled) facAction(b.dataset.fac, b.dataset.fid, b); });

  KB.push([['v3.2', 'banka', 'cokus', 'çöküş', 'fabrika', 'hisse', 'borsa', 'erken cekim', 'faiz', 'insaat', 'baskent'],
    `🆕 v3.2: • 🏦 Banka getirisi yıllık %30 bileşik; vade dolmadan çekersen %25 kesilir; her yıl %5 ihtimalle çöküş olur ve hesaplar %25–65 değer kaybeder. • 🏭 Fabrika: 🏗️ İnşaat → Fabrika seç, kendi başkentine ya da işgal ettiğin başkente tıkla (300k💰). İsim yaz, istersen cihazından fotoğraf ekle. Çok oyunculuda bankada sergilenir, hangi ülke kurduysa küçük yazıyla görünür; diğer oyuncular hisse alıp satar (fiyat arz-talebe göre oynar). Sahibi para çekemez ama fabrikaya yatırım yapıp hisse fiyatını artırabilir. Fabrika aylık büyür, ara sıra kötü günler yaşar; sahibi 5 yılda bir değeri bilerek düşürebilir.`]);


  // ===================== v3.3: ölçek, uzay arka planı, akıcı senkron, host güvenliği =====================
  // ---- 1) Harita ölçeği (sol alt): yakınlaşınca 0.5x, uzaklaşınca 10x
  document.body.insertAdjacentHTML('beforeend', '<div id="scale-badge" class="fixed left-3 bottom-3 z-20 glass rounded-lg px-2.5 py-1 text-[11px] font-bold text-slate-200 pointer-events-none" style="display:none">🔍 1x</div>');
  function updateScaleBadge(k) {
    const el = $id('scale-badge'); if (!el) return;
    k = Number(k) || game._zk || 1;
    const v = 1 / k, txt = v >= 10 ? v.toFixed(0) : (v >= 1 ? v.toFixed(1) : v.toFixed(2));
    el.textContent = '🔍 ' + txt.replace(/\.0+$/, '').replace(/(\.\d)0$/, '$1') + 'x';
    el.style.display = (game.started || game.editor) ? 'block' : 'none';
  }
  setInterval(() => { try { updateScaleBadge(game._zk || 1); } catch (_) {} }, 1000);

  // ---- 2) Yüksek grafikte dünyanın dışı uzay: yıldızlar, güneş, gezegenler
  (function setupSpaceBg() {
    const st = document.createElement('style');
    st.textContent = '#space-bg{position:absolute;left:0;top:0;width:100%;height:100%;display:none;pointer-events:none;z-index:0}html.gfx-high #space-bg{display:block}html.gfx-high #map-container{background:#01030a !important}#world-svg{position:relative;z-index:1}';
    document.head.appendChild(st);
    const mc = $id('map-container'); if (!mc) return;
    const cv = document.createElement('canvas'); cv.id = 'space-bg'; mc.insertBefore(cv, mc.firstChild);
    const ctx = cv.getContext('2d');
    let seed = 20261222; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const stars = Array.from({ length: 520 }, () => ({ x: rnd(), y: rnd(), r: 0.3 + rnd() * 1.3, a: 0.25 + rnd() * 0.75, d: 0.2 + rnd() * 0.8, tw: rnd() * 6.28, c: rnd() < 0.12 ? '#bcd4ff' : (rnd() < 0.1 ? '#ffe2b8' : '#ffffff') }));
    const planets = [
      { rx: 0.17, name: 'Merkür', r: 3, c1: '#d9d2c5', c2: '#7d776c', sp: 0.045, a0: 0.8 },
      { rx: 0.25, name: 'Venüs', r: 5, c1: '#f3dca0', c2: '#b88a43', sp: 0.032, a0: 2.4 },
      { rx: 0.40, name: 'Mars', r: 4.2, c1: '#f08a5d', c2: '#8d3b1d', sp: 0.022, a0: 4.6 },
      { rx: 0.58, name: 'Jüpiter', r: 15, c1: '#e8c9a0', c2: '#a8754a', sp: 0.012, a0: 1.3, bands: true },
      { rx: 0.78, name: 'Satürn', r: 12, c1: '#efdca6', c2: '#b08f56', sp: 0.009, a0: 3.6, ring: true },
      { rx: 0.97, name: 'Uranüs', r: 7, c1: '#b9f0f2', c2: '#4aa6b0', sp: 0.006, a0: 5.4 },
      { rx: 1.15, name: 'Neptün', r: 7, c1: '#7ea6ff', c2: '#2c47b3', sp: 0.004, a0: 0.2 }
    ];
    let W = 0, H = 0, running = false;
    function size() { const dpr = Math.min(1.5, window.devicePixelRatio || 1); W = mc.clientWidth; H = mc.clientHeight; cv.width = Math.max(1, Math.floor(W * dpr)); cv.height = Math.max(1, Math.floor(H * dpr)); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function ball(x, y, r, c1, c2) { const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
    function draw(ts) {
      if (!document.documentElement.classList.contains('gfx-high')) { running = false; return; }
      if (cv.width < 2 || mc.clientWidth !== W || mc.clientHeight !== H) size();
      const t = (ts || 0) / 1000, tr = d3.zoomTransform(svg.node()), px = (tr.x - W / 2), py = (tr.y - H / 2), U = Math.min(W, H) / 800;
      ctx.clearRect(0, 0, W, H);
      const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#02040d'); bg.addColorStop(0.55, '#04071a'); bg.addColorStop(1, '#010208'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // yıldızlar (paralaks + titreme)
      stars.forEach(s2 => {
        const x = (((s2.x * W + px * 0.03 * s2.d) % W) + W) % W, y = (((s2.y * H + py * 0.03 * s2.d) % H) + H) % H;
        ctx.globalAlpha = s2.a * (0.75 + 0.25 * Math.sin(t * 1.3 + s2.tw)); ctx.fillStyle = s2.c; ctx.beginPath(); ctx.arc(x, y, s2.r, 0, 6.2832); ctx.fill();
      });
      ctx.globalAlpha = 1;
      // güneş sistemi (sol üstte güneş; yörüngeler eğik elipsler)
      const sx = W * 0.10 + px * 0.05, sy = H * 0.16 + py * 0.05, sr = 46 * U + 18;
      const glow = ctx.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 5); glow.addColorStop(0, 'rgba(255,200,80,0.55)'); glow.addColorStop(0.25, 'rgba(255,140,30,0.18)'); glow.addColorStop(1, 'rgba(255,120,0,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, sr * 5, 0, 6.2832); ctx.fill();
      const rot = -0.2, cr = Math.cos(rot), sr2 = Math.sin(rot);
      planets.forEach(p2 => {
        const rx = p2.rx * W * 0.95, ry = rx * 0.28;
        ctx.strokeStyle = 'rgba(160,190,255,0.10)'; ctx.lineWidth = 1; ctx.beginPath();
        for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, ex = rx * Math.cos(a), ey = ry * Math.sin(a); const x = sx + ex * cr - ey * sr2, y = sy + ex * sr2 + ey * cr; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      });
      ball(sx, sy, sr, '#fff6c8', '#ff9d1c');
      const pl = planets.map(p2 => { const a = p2.a0 + t * p2.sp, rx = p2.rx * W * 0.95, ry = rx * 0.28, ex = rx * Math.cos(a), ey = ry * Math.sin(a); return { p: p2, x: sx + ex * cr - ey * sr2 + px * 0.04, y: sy + ex * sr2 + ey * cr + py * 0.04, back: Math.sin(a) < 0 }; });
      pl.sort((a, b) => (a.back ? 0 : 1) - (b.back ? 0 : 1)).forEach(o => {
        const r = o.p.r * U + 1.5;
        if (o.p.ring) { ctx.strokeStyle = 'rgba(230,210,160,0.65)'; ctx.lineWidth = Math.max(1.5, r * 0.22); ctx.beginPath(); ctx.ellipse(o.x, o.y, r * 1.9, r * 0.55, -0.35, 0, 6.2832); ctx.stroke(); }
        ball(o.x, o.y, r, o.p.c1, o.p.c2);
        if (o.p.bands) { ctx.save(); ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 6.2832); ctx.clip(); ctx.fillStyle = 'rgba(120,70,40,0.35)'; [-0.45, -0.05, 0.38].forEach(f => ctx.fillRect(o.x - r, o.y + f * r - r * 0.09, r * 2, r * 0.18)); ctx.restore(); }
        if (o.p.ring) { ctx.strokeStyle = 'rgba(230,210,160,0.65)'; ctx.lineWidth = Math.max(1.5, r * 0.22); ctx.beginPath(); ctx.ellipse(o.x, o.y, r * 1.9, r * 0.55, -0.35, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); }
      });
      // uzak bir gaz devi / ay hissi için soluk nebula
      const nb = ctx.createRadialGradient(W * 0.82 + px * 0.02, H * 0.78 + py * 0.02, 10, W * 0.82, H * 0.78, W * 0.35); nb.addColorStop(0, 'rgba(90,60,160,0.16)'); nb.addColorStop(1, 'rgba(90,60,160,0)'); ctx.fillStyle = nb; ctx.fillRect(0, 0, W, H);
      requestAnimationFrame(loop);
    }
    let last = 0;
    function loop(ts) { if (!document.documentElement.classList.contains('gfx-high')) { running = false; return; } if (document.hidden || ts - last < 66) { requestAnimationFrame(loop); return; } last = ts; draw(ts); }
    function start() { if (!running && document.documentElement.classList.contains('gfx-high')) { running = true; size(); requestAnimationFrame(loop); } }
    window.addEventListener('resize', () => { if (running) size(); });
    setInterval(start, 700); start();
  })();

  // ---- 3) Editör: orta tuşla seçilen toprakları tek tek boyanıyormuş gibi animasyonla boya (donma yok)
  function edBatchPaint(list, nid) {
    const d = game.edDef; if (!d || !list.length) return;
    if (game._edAnim) { cancelAnimationFrame(game._edAnim); game._edAnim = 0; if (game._edFlush) game._edFlush(); }
    const total = list.length, frames = Math.min(total, 28), per = Math.ceil(total / frames); let i = 0;
    const apply = r => {
      if (r.owner !== nid && r.isCenter) { r.isCenter = false; if (d.capitals && d.capitals[r.owner] === r.id) delete d.capitals[r.owner]; }
      r.owner = nid; r.coreOwner = nid;
      if (nid === r.initOwner) delete d.ops[r.id]; else d.ops[r.id] = nid;
    };
    const finish = () => { game._edAnim = 0; game._edFlush = null; saveScn(d); renderMap(); edRefresh(); };
    game._edFlush = () => { while (i < total) apply(list[i++]); finish(); };
    const step = () => {
      const end = Math.min(total, i + per); while (i < end) apply(list[i++]);
      if (i >= total) return finish();
      renderMap(); game._edAnim = requestAnimationFrame(step);
    };
    game._edAnim = requestAnimationFrame(step);
  }

  // ---- 5/6) Akıcı ordu hareketi: host tick'i arası ve snapshot arası tahmini ilerleme. Oyun duraklatılınca (speed 0) hiç ilerleme yok.
  const tickMsFor = spd => Math.max(180, 1100 - (spd || 0) * 190);
  function visProg(d) {
    const p = Number(d.progress) || 0;
    if (!game.started || !(game.speed > 0) || d.inBattle || !Array.isArray(d.targetPosition)) return p;
    const tm = tickMsFor(game.speed), md = Math.max(0.05, Number(d.moveDays || 3));
    const lead = game.isHost ? tm * 1.2 : Math.max(tm * 1.5, 1500);
    const dt = Math.max(0, Math.min(Date.now() - (d._pt || game._snapAt || Date.now()), lead));
    return Math.min(0.999, p + dt / (tm * md));
  }
  function armyTransform(d) {
    const reg = game.regions.find(r => r.id === d.regionId);
    if (!reg) return 'translate(0,0)';
    const currentGeo = Array.isArray(d.position) ? d.position : reg.centroid;
    const pCur = projection(currentGeo) || [0, 0];
    let [x, y] = pCur;
    if (Array.isArray(d.targetPosition)) {
      const pTgt = projection(d.targetPosition) || pCur, pr = visProg(d);
      x = x + (pTgt[0] - x) * pr; y = y + (pTgt[1] - y) * pr;
    }
    if (d.inBattle) x += (d.nationId === reg.owner ? -2.2 : 2.2);
    const stackIdx = game.armies.filter(a => a.regionId === d.regionId && a.id <= d.id).length - 1;
    y += stackIdx * 1.4;
    return `translate(${x}, ${y}) scale(${armyScale()})`;
  }
  setInterval(() => {
    if (document.hidden || !game.started || !(game.speed > 0)) return;
    if (!game.armies.some(a => Array.isArray(a.targetPosition) && !a.inBattle)) return;
    armiesLayer.selectAll('g.army-badge').attr('transform', armyTransform);
  }, 100);

  // ---- Host güvenliği: aynı anda iki host varsa daha eski olan kalır, diğeri bırakır (çift tick = çift gelir olmasın)
  function primaryHostId() {
    const now = Date.now(); let best = null;
    Object.values(game.players || {}).forEach(p => {
      if (!p || !p.isHost) return;
      if (p.id !== profile.id && now - (p.seen || 0) > 20000) return;
      if (!best || (p.joinedAt || 0) < (best.joinedAt || 0) || ((p.joinedAt || 0) === (best.joinedAt || 0) && p.id < best.id)) best = p;
    });
    return best ? best.id : null;
  }
  function demoteHost() {
    game.isHost = false; profile.isHost = false;
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    if (game.snapshotTimer) { clearInterval(game.snapshotTimer); game.snapshotTimer = null; }
    document.querySelectorAll('.speed-btn').forEach(b => { b.disabled = true; });
    toast('Daha eski bir host algılandı: host yetkisi ona geçti.'); renderPlayersList();
  }
  function maybeYieldToOlderHost(snap) {
    if (!snap || !snap.hostId || snap.hostId === profile.id) return;
    if (Date.now() - (snap.ts || 0) > 15000) return; // bayat/retained snapshot
    const p = game.players[snap.hostId];
    if (!p || !p.isHost || Date.now() - (p.seen || 0) > 10000) return;
    if ((snap.hostJoined || Infinity) < (profile.joinedAt || 0)) demoteHost();
  }

  KB.push([['v3.3', 'olcek', 'ölçek', 'uzay', 'gezegen', 'editor', 'editör', 'senkron', 'host', 'duraklat', 'topluluk', 'profil'],
    `🆕 v3.3: • Sol altta harita ölçeği (yaklaşınca 0.5x, uzaklaşınca 10x). • Grafik Yüksek: dünyanın dışı uzay (yıldızlar, güneş, gezegenler). • Editörde orta tuşla toplu boyama animasyonlu ve donmaz. • Deniz savaşında yenilen ordu artık yok olmaz/ışınlanmaz, en yakın kendi toprağına çekilir. • Çok oyunculu: ordu hareketi akıcı senkronize; oyun duraklatılınca ordular ve gelir durur; iki host çakışırsa eski olan kalır, yeni host oyunu duraklatılmış başlatır. • Profilin F5'te aynı kalır; topluluktaki aynı isimli kayıtlar birleşir.`]);


  // ===================== v3.4: özel bildirim, fabrika detayı, ülke fabrikaları, yatırım engeli =====================
  // Sadece ilgili oyuncuya bildirim (herkese duyurulmaz)
  function notifyNation(nid, text) {
    if (!nid) return;
    if (profile.nationId === nid) showDiplomaticToast(text);
    if (game.isHost && !game.solo) broadcastAction({ type: 'PRIVATE_NOTE', to: nid, text: String(text).slice(0, 160) });
  }
  function applyFacBlock(nid, fid, target, on) {
    const f = game.factories[fid]; if (!f || f.nid !== nid || !target || target === nid) return;
    f.blocked = f.blocked || {};
    if (on) f.blocked[target] = true; else delete f.blocked[target];
  }
  const facCostOf = (f, nid) => { const sh = (f.holders || {})[nid] || 0; if (!(sh > 0)) return 0; return (f.cost && f.cost[nid] != null) ? f.cost[nid] : sh * facPrice(f); };
  function facInvestors(f) {
    const rows = Object.entries(f.holders || {}).filter(([, sh]) => sh > 0).map(([nid, sh]) => {
      const cost = facCostOf(f, nid), val = facSellValue(f, sh);
      return { nid, sh, cost, val, pl: cost > 0 ? (val / cost - 1) * 100 : 0 };
    }).sort((a, b) => b.cost - a.cost);
    const total = rows.reduce((sum, r) => sum + r.cost, 0);
    rows.forEach(r => { r.pct = total > 0 ? r.cost / total * 100 : 0; });
    return { rows, total };
  }
  const plHtml = v => `<span class="${v >= 0 ? 'text-emerald-300' : 'text-rose-400'}">${v >= 0 ? '+' : ''}${v.toFixed(1)}%</span>`;
  const natTag = nid => `${facFlag(game.nations[nid])} ${esc17(natName(nid))}`;

  document.body.insertAdjacentHTML('beforeend', `<div id="fac-detail" class="hidden fixed inset-0 z-[61] flex items-center justify-center bg-black/70 p-4"><div class="glass w-full max-w-md rounded-2xl p-4 text-xs border border-slate-700 max-h-[90vh] overflow-y-auto">
    <div class="flex justify-between items-center border-b border-slate-700 pb-2 mb-2"><b class="text-sm text-white">🏭 Fabrika Detayı</b><button id="fac-detail-close" class="text-slate-400 hover:text-white">✕</button></div><div id="fac-detail-body"></div></div></div>
    <div id="fac-country" class="hidden fixed inset-0 z-[61] flex items-center justify-center bg-black/70 p-4"><div class="glass w-full max-w-md rounded-2xl p-4 text-xs border border-slate-700 max-h-[90vh] overflow-y-auto">
    <div class="flex justify-between items-center border-b border-slate-700 pb-2 mb-2"><b id="fac-country-title" class="text-sm text-white">🏭 Fabrikalar</b><button id="fac-country-close" class="text-slate-400 hover:text-white">✕</button></div><div id="fac-country-body"></div></div></div>`);
  $id('fac-detail-close').onclick = () => $id('fac-detail').classList.add('hidden');
  $id('fac-country-close').onclick = () => $id('fac-country').classList.add('hidden');
  $id('fac-detail').addEventListener('click', e => { if (e.target.id === 'fac-detail') e.currentTarget.classList.add('hidden'); });
  $id('fac-country').addEventListener('click', e => { if (e.target.id === 'fac-country') e.currentTarget.classList.add('hidden'); });

  function openFacDetail(fid) { game._facDetail = fid; $id('fac-detail').classList.remove('hidden'); renderFacDetail(); }
  function renderFacDetail() {
    const box = $id('fac-detail-body'), f = game.factories[game._facDetail], me = myNat();
    if (!f) { box.innerHTML = '<div class="text-slate-400">Fabrika bulunamadı.</div>'; return; }
    const price = facPrice(f), { rows, total } = facInvestors(f), isOwner = !!me && f.nid === me.id, capital = FAC_R0 + (f.inj || 0);
    const reg = game.regions.find(r => r.id === f.regId);
    let h = `<div class="flex gap-2.5 mb-2">${facPicHtml(f, 'w-14 h-14')}<div class="min-w-0"><div class="text-base font-bold text-amber-300 truncate">${esc17(f.name)}</div><div class="text-[10px] text-slate-500">Kuran: ${natTag(f.nid)}${reg ? ' • ' + esc17(reg.name) : ''}</div><div class="mt-0.5">Hisse: <b>${price.toFixed(2)}</b>💰 • Değer: <b>${fmtG(f.R)}</b></div></div></div>
      <div class="text-slate-400 mb-2">Sahibin sermayesi ≈ ${fmtG(capital)} • yatırımcıların toplam yatırımı ${fmtG(total)}</div>
      <div class="font-bold text-slate-300 mb-1">Yatırımcılar</div>`;
    h += rows.length ? `<div class="grid grid-cols-[1.4fr_1fr_.7fr_.9fr] gap-x-2 gap-y-1 items-center text-[11px]"><div class="text-slate-500">Ülke</div><div class="text-slate-500 text-right">Yatırım</div><div class="text-slate-500 text-right">Pay</div><div class="text-slate-500 text-right">Kâr/Zarar</div>${rows.map(r => `<div class="truncate ${me && r.nid === me.id ? 'text-amber-300 font-bold' : ''}">${natTag(r.nid)}</div><div class="text-right">${fmtG(r.cost)}</div><div class="text-right">%${r.pct.toFixed(1)}</div><div class="text-right">${plHtml(r.pl)}</div>`).join('')}</div><div class="text-[10px] text-slate-500 mt-1">Pay = toplam yatırım içindeki oran. Kâr/zarar = satış değerinin (%2 pay dahil) yatırılana göre farkı.</div>` : '<div class="text-slate-400">Henüz kimse yatırım yapmamış.</div>';
    if (isOwner) {
      const bl = Object.keys(f.blocked || {});
      h += `<div class="font-bold text-slate-300 mt-3 mb-1">🚫 Yatırım engeli (sadece sen görürsün)</div>` + (bl.length ? `<div class="flex flex-wrap gap-1.5">${bl.map(id => `<button data-fd="unblock" data-fid="${esc17(f.id)}" data-nid="${esc17(id)}" class="px-2 py-1 rounded bg-slate-800 border border-slate-600 hover:bg-slate-700">${natTag(id)} ✕</button>`).join('')}</div>` : '<div class="text-slate-400">Engellenen ülke yok. Bir ülkeye tıklayıp 🏭 Fabrikalar bölümünden engelleyebilirsin.</div>');
    } else if (me && (f.blocked || {})[me.id]) h += '<div class="mt-3 text-rose-300">🚫 Bu fabrikanın sahibi senin ülkenin yatırım yapmasını engelledi.</div>';
    if (box._h !== h) { box.innerHTML = h; box._h = h; }
  }
  $id('fac-detail-body').addEventListener('click', e => {
    const b = e.target.closest('[data-fd="unblock"]'); if (b) facSetBlock(b.dataset.fid, b.dataset.nid, false);
  });
  setInterval(() => { if (!$id('fac-detail').classList.contains('hidden')) renderFacDetail(); if (!$id('fac-country').classList.contains('hidden')) renderFacCountry(); }, 1000);

  function facSetBlock(fid, tid, on) {
    const me = myNat(), f = game.factories[fid]; if (!me || !f || f.nid !== me.id || !tid || tid === me.id) return;
    if (!!(f.blocked || {})[tid] === !!on) return;
    applyFacBlock(me.id, fid, tid, on); broadcastAction({ type: 'FAC_BLOCK', nationId: me.id, fid, target: tid, on: !!on });
    toast(on ? `🚫 ${natName(tid)}, "${f.name}" fabrikana yatırım yapamayacak.` : `✅ ${natName(tid)} için engel kaldırıldı.`);
    renderFacDetail(); renderFacCountry(); renderBank();
  }

  // ---- Ülkeye tıkla → 🏭 Fabrikalar: onun fabrikaları, karşılıklı yatırımlar, kendi fabrikalarından engelleme
  function openFacCountry(tid) { game._facCountry = tid; $id('fac-country').classList.remove('hidden'); renderFacCountry(); }
  function renderFacCountry() {
    const tid = game._facCountry, me = myNat(), box = $id('fac-country-body'), T = game.nations[tid];
    if (!me || !T) { box.innerHTML = '<div class="text-slate-400">Ülke bulunamadı.</div>'; return; }
    $id('fac-country-title').innerHTML = `🏭 ${natTag(tid)} — Fabrikalar`;
    const all = Object.values(game.factories || {}), theirs = all.filter(f => f.nid === tid), mine = all.filter(f => f.nid === me.id);
    const myInTheirs = theirs.reduce((sum, f) => sum + facCostOf(f, me.id), 0), theirInMine = mine.reduce((sum, f) => sum + facCostOf(f, tid), 0);
    let h = `<div class="grid grid-cols-2 gap-2 mb-3"><div class="bg-slate-900/80 border border-slate-700 rounded-lg p-2"><div class="text-slate-400">Senin onda yatırımın</div><div class="text-sm font-bold text-emerald-300">${fmtG(myInTheirs)}💰</div></div><div class="bg-slate-900/80 border border-slate-700 rounded-lg p-2"><div class="text-slate-400">Onun sende yatırımı</div><div class="text-sm font-bold text-sky-300">${fmtG(theirInMine)}💰</div></div></div>`;
    h += `<div class="font-bold text-slate-300 mb-1">${natTag(tid)} fabrikaları</div>`;
    h += theirs.length ? theirs.map(f => {
      const mineSh = (f.holders || {})[me.id] || 0, c = facCostOf(f, me.id), pl = c > 0 ? (facSellValue(f, mineSh) / c - 1) * 100 : 0;
      return `<button data-fc="detail" data-fid="${esc17(f.id)}" class="w-full flex gap-2 items-center bg-slate-900/90 border border-slate-700 hover:bg-slate-800 rounded-lg p-2 mb-1.5 text-left">${facPicHtml(f, 'w-9 h-9')}<span class="flex-1 min-w-0"><b class="block truncate">${esc17(f.name)}</b><span class="text-slate-400">Hisse ${facPrice(f).toFixed(2)}💰${mineSh > 0 ? ` • yatırımın ${fmtG(c)} ${plHtml(pl)}` : ''}${(f.blocked || {})[me.id] ? ' • <span class="text-rose-300">seni engelledi</span>' : ''}</span></span></button>`;
    }).join('') : '<div class="text-slate-400 mb-2">Bu ülkenin fabrikası yok.</div>';
    h += `<div class="font-bold text-slate-300 mt-3 mb-1">🚫 Fabrikalarımdan engelle</div>`;
    if (!mine.length) h += '<div class="text-slate-400">Fabrikan yok.</div>';
    else {
      h += mine.map(f => { const on = !!(f.blocked || {})[tid], inv = facCostOf(f, tid); return `<div class="flex items-center gap-2 bg-slate-900/90 border border-slate-700 rounded-lg p-2 mb-1.5">${facPicHtml(f, 'w-8 h-8')}<span class="flex-1 min-w-0"><b class="block truncate">${esc17(f.name)}</b><span class="text-slate-400">${natName(tid)} yatırımı: ${fmtG(inv)}💰</span></span><button data-fc="${on ? 'unblock' : 'block'}" data-fid="${esc17(f.id)}" class="px-2.5 py-1 rounded font-bold text-white ${on ? 'bg-emerald-700 hover:bg-emerald-600' : 'bg-rose-700 hover:bg-rose-600'}">${on ? 'Engeli kaldır' : 'Engelle'}</button></div>`; }).join('');
      h += `<div class="flex gap-1.5"><button data-fc="blockall" class="flex-1 py-1.5 rounded bg-rose-900 hover:bg-rose-800 text-white font-bold">Hepsinden engelle</button><button data-fc="unblockall" class="flex-1 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">Hepsinde engeli kaldır</button></div><div class="text-[10px] text-slate-500 mt-1">Engel yeni yatırımı durdurur; zaten sahip olduğu hisseleri satabilir.</div>`;
    }
    if (box._h !== h) { box.innerHTML = h; box._h = h; }
  }
  $id('fac-country-body').addEventListener('click', e => {
    const b = e.target.closest('[data-fc]'); if (!b) return;
    const tid = game._facCountry, me = myNat(); if (!me) return;
    const k = b.dataset.fc;
    if (k === 'detail') return openFacDetail(b.dataset.fid);
    if (k === 'block' || k === 'unblock') return facSetBlock(b.dataset.fid, tid, k === 'block');
    if (k === 'blockall' || k === 'unblockall') Object.values(game.factories).filter(f => f.nid === me.id).forEach(f => facSetBlock(f.id, tid, k === 'blockall'));
  });
  $id('insp-foreign-controls').insertAdjacentHTML('afterbegin', '<button id="btn-fac-country" class="w-full py-2 rounded-lg bg-amber-700 hover:bg-amber-600 text-white font-bold">🏭 Fabrikalar</button>');
  $id('btn-fac-country').onclick = () => {
    const reg = game.regions.find(r => r.id === game.selectedRegionId);
    if (!reg || !game.nations[reg.owner] || reg.owner === profile.nationId) return toast('Fabrikalarını görmek için başka bir ülkenin eyaletini seç.');
    openFacCountry(reg.owner);
  };

  KB.push([['v3.4', 'fabrika', 'yatirim', 'yatırım', 'engel', 'detay', 'bildirim', 'ulke', 'ülke'],
    `🆕 v3.4: • Yatırım/inşaat artık herkese duyurulmaz, sadece yapan oyuncuya bildirim gelir. • Bankada fabrika adına tıkla: kim ne kadar yatırmış, toplam yatırımdaki payı ve yatırdığından beri kâr/zarar %'si. • Fabrikanın kötü günleri ve sahibinin bilerek düşürmesi sadece sahibine görünür. • Bir ülkenin eyaletine tıkla → 🏭 Fabrikalar: onun fabrikaları, karşılıklı yatırımlar ve kendi fabrikalarından o ülkeyi engelleme.`]);

  KB.push([['v3.0', 'mutluluk', 'isyan', 'vergi', 'maas', 'maaş', 'ters', 'etiket', 'ülke ismi', 'topluluk', 'dm', 'mesaj'],
    `🆕 v3.0: • Vergi mutluluğu etkiler (düşük +15, orta +5, yüksek -10). Mutluluk %10 altına inince halk isyanı çıkar, yarım toprak alır ve savaşır; kazanırsa vergi kilitlenir (0). • Vergi ekonomisi nüfus+ekonomi ölçekli; ordu maaşı birlik sayısına göre. • Ayarlar: haritayı ters çevir. • Uzaklaşınca ülke isimleri. • Lobi: Çevrimiçi/Çevrimdışı + Topluluk (süre sıralı oyuncular, DM).`]);



  // ===================== DEMO SÜRÜMÜ =====================
  // Küre modu, haritayı ters çevirme ve yapay zeka ordu kontrolü demoda kapalıdır.
  // Butonlar görünür ama ayarlanamaz; tıklanınca tam sürüm uyarısı çıkar.
  function demoNotice(text) {
    let n = document.getElementById('demo-notice');
    if (!n) {
      n = document.createElement('div');
      n.id = 'demo-notice';
      document.body.appendChild(n);
    }
    n.textContent = text;
    n.classList.remove('show');
    void n.offsetWidth;
    n.classList.add('show');
    clearTimeout(n._t);
    n._t = setTimeout(() => n.classList.remove('show'), 2800);
  }
  settings.globe = false; settings.autoArmy = false; settings.mapFlip = false; saveSettings();
  [['globe-toggle', 'Küre modu'], ['auto-army-toggle', 'Yapay zeka ordu kontrolü'], ['mapflip-toggle', 'Haritayı ters çevirme']].forEach(([id, name]) => {
    const b = $id(id);
    if (b) b.onclick = () => demoNotice(`🔒 ${name} tam sürümde. Ayarlamak için önce tam versiyonu satın al.`);
  });
  try { applyMapFlip(); } catch (_) {}

})();
