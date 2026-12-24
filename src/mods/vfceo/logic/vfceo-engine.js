(function () {
  'use strict';

  const STORAGE_KEY = 'vfceo_mod_state_v4';
  const CREDITS_OVERRIDE_KEY = 'vfceo_credits_override_v1';
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const MESES_C = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function uid(prefix) { return prefix + '_' + Math.random().toString(36).slice(2, 8) + '_' + Date.now().toString(36).slice(-4); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function daysInYear(y) { return ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 366 : 365; }
  function dayToDate(y, d) { return new Date(Date.UTC(y, 0, 1 + d)); }
  function dateToDay(y, m, dd) { return Math.round((Date.UTC(y, m, dd) - Date.UTC(y, 0, 1)) / 86400000); }
  function fmtDay(y, d) { const t = dayToDate(y, d); return t.getUTCDate() + ' ' + MESES_C[t.getUTCMonth()]; }
  function monthOf(y, d) { return dayToDate(y, d).getUTCMonth(); }

  function getCore() { return window.__FMS_CORE__ || null; }
  function getFmsState() { const core = getCore(); return (core && core.state) || window.state || null; }
  function getBaseData() {
    if (!window.VFCEO_DATA || !window.VFCEO_DATA.venezuela) throw new Error('VFCEO_DATA no está cargado.');
    return window.VFCEO_DATA;
  }

  function getCreditsData() {
    const base = clone((window.VFCEO_DATA && window.VFCEO_DATA.credits) || {});
    try {
      const saved = JSON.parse(localStorage.getItem(CREDITS_OVERRIDE_KEY) || 'null');
      if (saved && base.originalCreator) {
        if (saved.handle) base.originalCreator.handle = saved.handle;
        if (saved.xUrl) base.originalCreator.xUrl = saved.xUrl;
        if (saved.officialUrl) base.originalCreator.officialUrl = saved.officialUrl;
      }
    } catch (e) {}
    return base;
  }

  function buildMcAvatarDataUri(mc) {
    const look = mc.look || {};
    const bg = look.bg || '#6D071A';
    const accent = look.accent || '#FCD116';
    const skin = look.skin || '#C68642';
    const acc = look.accessory || 'cap';
    const initials = (mc.name || 'VE').split(/[\s(/]+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
    const styleShort = (mc.style || 'STREET').slice(0, 9).toUpperCase();

    let accessorySvg = '';
    if (acc === 'crown') accessorySvg = `<path d="M52 38 L58 22 L70 32 L80 18 L90 32 L102 22 L108 38 Z" fill="#FCD116" stroke="#3B030E" stroke-width="2"/>`;
    else if (acc === 'cap') accessorySvg = `<path d="M48 48 C50 28 110 28 112 48 Z" fill="#181218" stroke="${accent}" stroke-width="2.5"/><rect x="44" y="45" width="76" height="8" rx="4" fill="${accent}"/>`;
    else if (acc === 'shades') accessorySvg = `<rect x="54" y="61" width="22" height="11" rx="3" fill="#111" stroke="${accent}" stroke-width="2"/><rect x="84" y="61" width="22" height="11" rx="3" fill="#111" stroke="${accent}" stroke-width="2"/><line x1="76" y1="66" x2="84" y2="66" stroke="${accent}" stroke-width="2"/>`;
    else if (acc === 'hoodie') accessorySvg = `<path d="M32 140 C34 86 44 30 80 28 C116 30 126 86 128 140" fill="none" stroke="${accent}" stroke-width="6" opacity="0.85"/>`;
    else if (acc === 'bandana') accessorySvg = `<rect x="51" y="42" width="58" height="11" rx="4" fill="${accent}"/><path d="M107 47 L122 54 L117 61 L105 53 Z" fill="${accent}"/>`;
    else if (acc === 'tribute') accessorySvg = `<ellipse cx="80" cy="24" rx="26" ry="6" fill="none" stroke="#FCD116" stroke-width="3.5"/><circle cx="126" cy="34" r="4" fill="#FCD116" opacity="0.9"/>`;
    else accessorySvg = `<circle cx="118" cy="96" r="9" fill="#222" stroke="${accent}" stroke-width="2.5"/><rect x="115" y="105" width="6" height="22" rx="2" fill="#888"/>`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="#141114"/></linearGradient></defs>
      <rect width="160" height="160" fill="url(#g)"/>
      <circle cx="80" cy="80" r="74" fill="none" stroke="${accent}" stroke-width="2" opacity="0.35"/>
      <path d="M26 156 C30 116 52 104 80 104 C108 104 130 116 134 156 Z" fill="#1C1418" stroke="${accent}" stroke-width="2.5"/>
      <rect x="69" y="88" width="22" height="20" rx="8" fill="${skin}"/>
      <ellipse cx="80" cy="67" rx="27" ry="31" fill="${skin}"/>
      <path d="M53 60 C55 38 105 38 107 60 C102 48 58 48 53 60 Z" fill="#1B1518"/>
      <circle cx="69" cy="67" r="2.8" fill="#141114"/><circle cx="91" cy="67" r="2.8" fill="#141114"/>
      <path d="M72 81 Q80 86 88 81" fill="none" stroke="#3B1D14" stroke-width="2.5" stroke-linecap="round"/>
      ${accessorySvg}
      <rect x="14" y="128" width="132" height="22" rx="6" fill="rgba(20,17,20,0.88)" stroke="${accent}" stroke-width="1.5"/>
      <text x="80" y="143" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-size="11" font-weight="700" fill="${accent}">${styleShort} · ${initials}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // Formato corto oficial de FMS CEO (4 rondas, escala 1–10 en medios puntos)
  const LFV_FMS_ROUNDS = [
    { n: 'Random Mode', t: 'random', max: 10, min: 1 },
    { n: 'Primer minuto libre', t: 'min', max: 10, min: 1 },
    { n: 'Segundo minuto libre', t: 'min', max: 10, min: 1 },
    { n: 'Deluxe', t: 'deluxe', max: 10, min: 1 }
  ];

  const GAME_SCOPES = [
    { id: 'solo_lfv', title: 'Solo VFL', name: 'Solo VFL', desc: 'Gestionas solo la Venezuela Freestyle League (VFL); los demás circuitos se auto-simulan en segundo plano.' },
    { id: 'lfv_mainstreams', title: 'VFL + Mainstreams', name: 'VFL + Mainstreams', desc: 'Controlas la VFL, La Nocaut (K.O.) y Rap Sin Groserías (RSG); plazas locales y el resto se simulan automáticamente.' },
    { id: 'todas', title: 'Todas las competencias', name: 'Todas las competencias', desc: 'Control total sobre VFL, RSG, La Nocaut, RDP, CRV, Batalla de Perros y Final Nacional / NSAP.' },
    { id: 'observador', title: 'Simular todo (Observador)', name: 'Simular todo (Observador)', desc: 'Todo el ecosistema se simula automáticamente para seguir noticias, resultados, récords y palmarés.' }
  ];

  function buildRoundRobin9(ids) {
    const arr = ids.slice(0, 10);
    const n = arr.length;
    const rounds = [];
    const list = arr.slice();
    for (let r = 0; r < n - 1; r++) {
      const pairs = [];
      for (let i = 0; i < n / 2; i++) {
        const a = list[i], b = list[n - 1 - i];
        pairs.push(r % 2 === 0 ? { a, b, result: null, d: null, views: 0 } : { a: b, b: a, result: null, d: null, views: 0 });
      }
      rounds.push(pairs);
      list.splice(1, 0, list.pop());
    }
    return rounds;
  }

  function buildVfSeasonSchedule(year, seasonNum, eraLeague, opts) {
    const o = opts || {};
    const isNsap32 = typeof o.forceNsap32 === 'boolean' ? o.forceNsap32 : (Math.random() < 0.14);
    const natName = isNsap32 ? 'No Se Aceptan Pollos · Edición 32' : eraLeague.name;
    const natShort = isNsap32 ? 'NSAP 32' : eraLeague.shortName;
    const natSize = isNsap32 ? 32 : 16;

    const lfvDates = [
      [1, 8], [2, 15], [3, 12], [4, 3], [5, 7], [6, 12], [7, 16], [8, 27], [9, 25]
    ];
    const events = [
      { id: 've_crv', key: 've_crv', name: 'Cultura Rap Valencia (CRV)', short: 'CRV', day: dateToDay(year, 1, 22), color: '#0038A8', isPlaza: true, size: 16, played: false, championId: null, championName: null, bracket: null },
      { id: 've_rdp', key: 've_rdp', name: 'El Rey de las Plazas (RDP)', short: 'RDP', day: dateToDay(year, 5, 21), color: '#8A5A00', isPlaza: true, size: 8, played: false, championId: null, championName: null, bracket: null },
      { id: 've_nocaut', key: 've_nocaut', name: 'La Nocaut (K.O.)', short: 'K.O.', day: dateToDay(year, 6, 26), color: '#9B122C', isPlaza: false, size: 16, played: false, championId: null, championName: null, bracket: null },
      { id: 've_perros', key: 've_perros', name: 'Batalla de Perros', short: 'BDP', day: dateToDay(year, 8, 13), color: '#4A1525', isPlaza: false, size: 16, played: false, championId: null, championName: null, bracket: null },
      { id: 've_nacional', key: 've_nacional', name: natName, short: natShort, day: dateToDay(year, 10, 15), color: '#6D071A', isPlaza: false, size: natSize, isNsap32, played: false, championId: null, championName: null, bracket: null }
    ];

    lfvDates.forEach(([m, dd], idx) => {
      events.push({
        id: 've_lfv_j' + (idx + 1),
        key: 've_lfv_j' + (idx + 1),
        name: `VFL · Jornada ${idx + 1}`,
        short: `VFL J${idx + 1}`,
        day: dateToDay(year, m, dd),
        color: '#6D071A',
        isLfv: true,
        jornadaIdx: idx,
        isPlaza: false,
        size: 10,
        played: false,
        championId: null,
        championName: null,
        bracket: null
      });
    });

    // Red Bull Nacionales clasificatorias + Red Bull Internacional en el calendario anual (clon exacto de FMS CEO)
    const rbCalendarDates = [
      { code: 'usa', name: 'Red Bull EEUU', short: 'RB EEUU', m: 0, dd: 28 },
      { code: 'chi', name: 'Red Bull Chile', short: 'RB CHI', m: 2, dd: 5 },
      { code: 'per', name: 'Red Bull Perú', short: 'RB PER', m: 3, dd: 3 },
      { code: 'arg', name: 'Red Bull Argentina', short: 'RB ARG', m: 4, dd: 7 },
      { code: 'mex', name: 'Red Bull México', short: 'RB MEX', m: 4, dd: 28 },
      { code: 'col', name: 'Red Bull Colombia', short: 'RB COL', m: 9, dd: 5 },
      { code: 'esp', name: 'Red Bull España', short: 'RB ESP', m: 9, dd: 29 }
    ];
    rbCalendarDates.forEach(r => {
      events.push({
        id: 've_rb_nat_' + r.code,
        key: 've_rb_nat_' + r.code,
        name: r.name,
        short: r.short,
        rbCode: r.code,
        day: dateToDay(year, r.m, r.dd),
        color: '#c01828',
        isRb: true,
        isPlaza: false,
        size: 16,
        played: false,
        championId: null,
        championName: null,
        bracket: null
      });
    });
    events.push({
      id: 've_intl',
      key: 've_intl',
      name: 'Red Bull Batalla Internacional',
      short: 'RB INTL',
      day: dateToDay(year, 11, 5),
      color: '#c01828',
      isRb: true,
      isRbIntl: true,
      isPlaza: false,
      size: 16,
      played: false,
      championId: null,
      championName: null,
      bracket: null
    });
    events.push({
      id: 've_fms_intl',
      key: 've_fms_intl',
      name: 'FMS Internacional',
      short: 'FMS INTL',
      day: dateToDay(year, 11, 18),
      color: '#0038A8',
      isFmsIntl: true,
      isPlaza: false,
      size: 16,
      played: false,
      championId: null,
      championName: null,
      bracket: null
    });

    addRsgSeason(events, year);
    return events.sort((a, b) => a.day - b.day);
  }

  const RSG_REGIONALS = [['ara', 'Aragua', 2, 8], ['car', 'Carabobo', 4, 3], ['fal', 'Falcón', 6, 8], ['zul', 'Zulia', 8, 3], ['mir', 'Miranda', 9, 20]];

  function addRsgSeason(events, year) {
    const taken = new Set(events.map(e => e.day));
    const add = (key, name, short, wanted, size, extra) => {
      let day = wanted;
      // Dos eventos el mismo día dejarían el segundo sin jugar
      while (taken.has(day)) day += 1;
      taken.add(day);
      events.push(Object.assign({ id: key, key, name, short, day, color: '#8A1228', isPlaza: false, isCircuit: true, size, played: false, championId: null, championName: null, bracket: null }, extra));
    };
    for (let i = 0; i < 18; i++) add('ve_rsg_f' + (i + 1), `RSG · Fecha ${i + 1}`, `RSG F${i + 1}`, Math.round(9 + i * 19.4), 8);
    RSG_REGIONALS.forEach(([code, state, m, d]) => add('ve_rsg_reg_' + code, `RSG · Regional ${state}`, `RSG ${code.toUpperCase()}`, dateToDay(year, m, d), 8, { region: state }));
    add('ve_rsg', 'RSG · Final Nacional', 'RSG FN', dateToDay(year, 11, 12), 16);
    add('ve_rsg_intl', 'RSG · Final Internacional', 'RSG INT', dateToDay(year, 11, 27), 8);
  }

  const RSG_POINTS = [10, 6, 3, 1]; // campeón, finalista, semis, cuartos

  function awardRsgPoints(bracket) {
    const rank = modState.rsgRanking || (modState.rsgRanking = {});
    const add = (mc, pts) => { if (mc && !mc.isForeign) rank[mc.id] = (rank[mc.id] || 0) + pts; };
    add(bracket.champion, RSG_POINTS[0]);
    bracket.rounds.slice().reverse().forEach((stage, i) => stage.matches.forEach(m => add(m.loser, RSG_POINTS[i + 1] || 0)));
  }

  function getRsgRanking() {
    return Object.entries(modState.rsgRanking || {})
      .map(([id, pts]) => ({ mc: getMcById(id), pts }))
      .filter(r => r.mc)
      .sort((a, b) => b.pts - a.pts || b.mc.overall - a.mc.overall);
  }

  // Participantes de cada evento RSG: fechas abiertas, regionales, Final Nacional e Internacional
  function startRsgEvent(ev) {
    const jSet = getJudgeNamesSet();
    const open = () => getAvailableMCs().slice().sort(() => Math.random() - 0.5);
    const eligible = mc => mc && !isMcLocked(mc) && !mc.en_memoria && !mc.onlyManualNational && !mc.solo_eventos_especiales && !isJudgeInSet(mc, jSet);
    const fill = (first, size) => {
      const seen = new Set(first.map(m => m.id));
      return first.concat(open().filter(m => !seen.has(m.id))).slice(0, size);
    };
    let parts = fill([], ev.size);
    let venue = 'Coliseo Museo de los Niños · Caracas';
    if (ev.region) venue = `Regional ${ev.region}`;
    if (ev.key === 've_rsg') {
      const champs = modState.schedule.filter(e => e.region).map(e => getMcById(e.championId));
      const ranked = getRsgRanking().map(r => r.mc);
      const qualified = [...new Map(champs.concat(ranked).filter(eligible).map(m => [m.id, m])).values()];
      parts = fill(qualified.slice(0, ev.size), ev.size);
    }
    if (ev.key === 've_rsg_intl') {
      const nat = modState.schedule.find(e => e.key === 've_rsg');
      const b = nat && nat.bracket;
      const locals = (b ? [b.champion, b.runnerUp] : []).map(m => getMcById(m.id)).filter(eligible);
      const foreign = getForeignFmsPool().filter(f => f.name !== 'Jaloner' && !jSet.has(String(f.name).trim().toLowerCase()))
        .sort(() => Math.random() - 0.5);
      parts = fill(locals, 2).concat(foreign).slice(0, ev.size);
      venue = ev.venue;
    }
    return { show: createLiveBracket({ kind: ev.key, compId: ev.key, title: `${ev.name} ${modState.year}`, venue, size: ev.size, isPlaza: false, meta: ev.key === 've_rsg_intl' ? { hasForeign: true } : {}, participants: parts }) };
  }

  const INTL_HOST_OFFERS = [
    { id: 'rb_intl', name: 'Red Bull Batalla Internacional', cost: 24000, income: 62000, rep: 45, views: 2200000, desc: 'La organización ofrece a Venezuela ser la sede oficial de la Red Bull Batalla Internacional esta temporada.' },
    { id: 'fms_intl', name: 'FMS Internacional', cost: 22000, income: 55000, rep: 40, views: 1850000, desc: 'Se propone llevar la Gran Final de FMS Internacional a territorio venezolano este año.' },
    { id: 'fms_ws', name: 'FMS World Series', cost: 28000, income: 72000, rep: 52, views: 2500000, desc: 'Existe la oportunidad de traer la FMS World Series a Venezuela con las mayores figuras del circuito mundial.' },
    { id: 'fms_wc', name: 'FMS World Cup', cost: 26000, income: 68000, rep: 48, views: 2300000, desc: 'La directiva internacional consulta si Venezuela quiere asumir la sede oficial de la FMS World Cup.' }
  ];

  const DEFAULT_SHOWCASE_ARTISTS = [
    { id: 'art_reis', name: 'Reis Bélico', fame: 88, hype: 86, genre: 'Rap / Boom Bap', cost: 2200, photo: null },
    { id: 'art_gona', name: 'Gona', fame: 85, hype: 83, genre: 'Rap / Reggae', cost: 1900, photo: null },
    { id: 'art_lilsupa', name: 'Lil Supa', fame: 93, hype: 91, genre: 'Rap / Boom Bap', cost: 3200, photo: null },
    { id: 'art_neutro', name: 'Neutro Shorty', fame: 94, hype: 92, genre: 'Trap / Rap', cost: 3400, photo: 'src/mods/vfceo/assets/fotos/mc_neutro_shorty.jpg' },
    { id: 'art_akapellah', name: 'Akapellah', fame: 95, hype: 93, genre: 'Rap / Freestyle', cost: 3600, photo: 'src/mods/vfceo/assets/fotos/mc_akapellah.jpg' },
    { id: 'art_bigsoto', name: 'Big Soto', fame: 96, hype: 92, genre: 'Trap / Flow', cost: 3400, photo: 'src/mods/vfceo/assets/fotos/mc_big_soto.jpg' },
    { id: 'art_rekeson', name: 'Rekesón', fame: 90, hype: 82, genre: 'Rap / Street', cost: 2600, photo: 'src/mods/vfceo/assets/fotos/mc_rekeson.jpg' },
    { id: 'art_apache', name: 'Apache', fame: 94, hype: 89, genre: 'Rap Clásico', cost: 3000, photo: 'src/mods/vfceo/assets/fotos/mc_apache.jpg' },
    { id: 'art_micro', name: 'Micro TDH', fame: 91, hype: 89, genre: 'Urbano / Rap', cost: 2900, photo: null },
    { id: 'art_trainer', name: 'Trainer', fame: 84, hype: 82, genre: 'Trap / Rap', cost: 1800, photo: null },
    { id: 'art_noriega', name: 'Noriega', fame: 82, hype: 80, genre: 'Rap', cost: 1600, photo: null },
    { id: 'art_willie', name: 'Willie DeVille', fame: 86, hype: 84, genre: 'Rap / Jazz', cost: 2100, photo: null },
    { id: 'art_nk', name: 'Nk Profeta', fame: 83, hype: 79, genre: 'Rap Consciente', cost: 1700, photo: null }
  ];

  function normalizeArtistEntry(a, idx) {
    if (typeof a === 'string') {
      const def = DEFAULT_SHOWCASE_ARTISTS.find(x => x.name.toLowerCase() === a.toLowerCase());
      if (def) return clone(def);
      return { id: 'art_u_' + idx + '_' + a.replace(/\W+/g, '').toLowerCase(), name: a, fame: 78, hype: 76, genre: 'Urbano / Rap', cost: 1500, photo: null };
    }
    const fame = clamp(parseInt(a.fame, 10) || 80, 30, 99);
    const hype = clamp(parseInt(a.hype, 10) || 78, 30, 99);
    return {
      id: a.id || uid('art'),
      name: String(a.name || 'Artista').trim(),
      fame,
      hype,
      genre: a.genre || 'Rap / Urbano',
      cost: a.cost || Math.max(1000, Math.round((fame * 22 + hype * 14) / 100) * 100),
      photo: a.photo || null
    };
  }

  const FOREIGN_RB_COUNTRIES = [
    { code: 'esp', name: 'Red Bull España', short: 'ESP', country: 'España', countries: ['España'], flag: '🇪🇸', venue: 'Madrid' },
    { code: 'mex', name: 'Red Bull México', short: 'MEX', country: 'México', countries: ['México'], flag: '🇲🇽', venue: 'Ciudad de México' },
    { code: 'arg', name: 'Red Bull Argentina', short: 'ARG', country: 'Argentina', countries: ['Argentina'], flag: '🇦🇷', venue: 'Buenos Aires' },
    { code: 'col', name: 'Red Bull Colombia', short: 'COL', country: 'Colombia', countries: ['Colombia'], flag: '🇨🇴', venue: 'Bogotá' },
    { code: 'chi', name: 'Red Bull Chile', short: 'CHI', country: 'Chile', countries: ['Chile'], flag: '🇨🇱', venue: 'Santiago' },
    { code: 'per', name: 'Red Bull Perú', short: 'PER', country: 'Perú', countries: ['Perú'], flag: '🇵🇪', venue: 'Lima' },
    { code: 'usa', name: 'Red Bull EEUU', short: 'USA', country: 'EEUU', countries: ['EEUU', 'Canadá', 'Centroamérica', 'Caribe', 'Cuba', 'Puerto Rico', 'República Dominicana', 'Panamá', 'Costa Rica', 'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua'], flag: '🇺🇸', venue: 'Miami' }
  ];

  function buildInitialRbNationals() {
    const out = {};
    FOREIGN_RB_COUNTRIES.forEach(c => {
      out[c.code] = { code: c.code, name: c.name, short: c.short, country: c.country, countries: c.countries.slice(), flag: c.flag, venue: c.venue, played: false, champion: null, championMc: null, bracket: null };
    });
    return out;
  }

  function buildInitialFmsIntl() {
    return { eventName: 'FMS Internacional', venue: 'Sede Internacional', played: false, champion: null, bracket: null, veReps: [] };
  }

  const FALLBACK_FOREIGN_MCS = [
    { name: 'Aczino', country: 'México', overall: 95, reputation: 97, style: 'Punchline' },
    { name: 'Chuty', country: 'España', overall: 95, reputation: 96, style: 'Ingenio' },
    { name: 'Gazir', country: 'España', overall: 93, reputation: 94, style: 'Ingenio' },
    { name: 'Skone', country: 'España', overall: 89, reputation: 91, style: 'Punchline' },
    { name: 'Papo', country: 'Argentina', overall: 88, reputation: 92, style: 'Punchline' },
    { name: 'Larrix', country: 'Argentina', overall: 90, reputation: 89, style: 'Ingenio' },
    { name: 'Mecha', country: 'Argentina', overall: 89, reputation: 88, style: 'Punchline' },
    { name: 'Valles-T', country: 'Colombia', overall: 89, reputation: 90, style: 'Flow' },
    { name: 'Marithea', country: 'Colombia', overall: 87, reputation: 87, style: 'Punchline' },
    { name: 'Jaze', country: 'Perú', overall: 88, reputation: 89, style: 'Flow' },
    { name: 'Teorema', country: 'Chile', overall: 89, reputation: 90, style: 'Flow' },
    { name: 'El Menor', country: 'Chile', overall: 90, reputation: 88, style: 'Métrico' },
    { name: 'Rapder', country: 'México', overall: 87, reputation: 88, style: 'Punchline' },
    { name: 'Bnet', country: 'España', overall: 90, reputation: 93, style: 'Métrico' }
  ];

  const LFV_VE_VENUES = [
    'Caracas', 'Valencia', 'Maracaibo', 'Barquisimeto', 'Maracay',
    'Mérida', 'Puerto La Cruz', 'Ciudad Guayana', 'San Cristóbal',
    'Margarita', 'Cumaná', 'Maturín'
  ];

  function buildInitialLfvState(mcDatabase, judgeIds, prevCompetitors, extra) {
    const ex = extra || {};
    const jNames = new Set((judgeIds || []).map(id => {
      const m = (getBaseData().hostsJurados.jurados || []).find(x => x.id === id);
      return m ? m.name.toLowerCase() : '';
    }));
    let comps;
    if (Array.isArray(prevCompetitors)) {
      comps = prevCompetitors.slice(0, 10);
    } else {
      comps = mcDatabase
        .filter(m => !m.en_memoria && !m.inMemoriam && !m.solo_eventos_especiales && !m.retirado && !m.onlyManualNational && !jNames.has(m.name.toLowerCase()))
        .slice()
        .sort((a, b) => (b.overall + b.reputation * 0.25) - (a.overall + a.reputation * 0.25))
        .slice(0, 10)
        .map(m => m.id);
    }
    return {
      competitors: comps,
      prevRoster: Array.isArray(ex.prevRoster) ? ex.prevRoster.slice() : [],
      blocked: Array.isArray(ex.blocked) ? ex.blocked.slice() : [],
      ascUpIds: Array.isArray(ex.ascUpIds) ? ex.ascUpIds.slice() : [],
      venues: {},
      hype: 65,
      manual: ex.manual !== false,
      confirmed: {},
      lu: null,
      pv: {},
      lastSummary: ex.lastSummary || null,
      rounds: comps.length === 10 ? buildRoundRobin9(comps) : [],
      rosterConfirmed: comps.length === 10 && ex.rosterConfirmed !== false,
      customPaired: {},
      played: 0,
      finished: false,
      mvps: [],
      championId: null,
      championName: null,
      relegatedIds: [],
      promotedIds: Array.isArray(ex.ascUpIds) ? ex.ascUpIds.slice() : []
    };
  }

  function createDefaultModState(opts) {
    const o = opts || {};
    const data = getBaseData();
    const ve = clone(data.venezuela);
    const hj = clone(data.hostsJurados);
    const year = 2025;
    const eraLeague = ve.eras.initialNationalLeague;
    const defaultJudges = ['j_akapellah', 'j_biancucci', 'j_manuel_angel_redondo'];
    const lfvInit = buildInitialLfvState(ve.mcDatabase, defaultJudges, null);

    return ensureIntlVenues({
      setupDone: !!o.setupDone,
      gameScope: o.gameScope || 'todas',
      seasonNumber: 1,
      year,
      day: 0,
      calMonth: 0,
      phase: 'live',
      company: {
        reputation: 120,
        money: 45000,
        income: 0,
        expenses: 0
      },
      lastRandomEventDay: -30,
      lastExhibitionDay: -40,
      pendingExhibition2k: false,
      pendingExhibition2kPair: null,
      nocheInvitadosSeason: null,
      nocheInvitadosReady: false,
      nocheInvitadosCard: null,
      cypher2kSeason: null,
      forcedNationalBrand: null,
      eraNotifiedForSeason: null,
      vfceoTab: 'inicio',
      schedule: buildVfSeasonSchedule(year, 1, eraLeague),
      lfv: lfvInit,
      plazaRanking: {},
      regionalCities: ve.regionalCities,
      hostsPool: hj.hosts,
      djsPool: hj.djs_oficiales,
      quienSueltaElFon: hj.quien_suelta_el_fon,
      judgesPool: hj.jurados,
      selectedJudgeIds: defaultJudges,
      selectedHostIds: ['host_trebor', 'host_proser'],
      selectedDjIds: ['dj_adk', 'dj_rize_1200', 'dj_joey_hache'],
      selectedHostId: 'host_trebor',
      selectedDjId: 'dj_adk',
      nationalVenueCity: 'Caracas',
      mcDatabase: ve.mcDatabase,
      nationalParticipations: {},
      lockedAfterOneNational: {},
      summerState: {
        absenceEventUsed: false,
        currentlyAbsent: false,
        returnSeason: null,
        returnDay: null,
        durationLabel: null,
        returnBoostPending: false,
        lastCheckedMonth: -1,
        pendingRematchRival: null
      },
      lfvQualifiedIds: lfvInit.competitors.slice(),
      lfvAscensoPool: [],
      confirmedQualifiers: [],
      exhibitionsHistory: [],
      nocautGuests: [],
      hostedInternationals: [],
      hostOfferSeason: null,
      hostOfferCheckedMonth: -1,
      showcaseArtists: clone(DEFAULT_SHOWCASE_ARTISTS),
      lfvShowcases: [],
      palmares: {},
      records: {
        battlesByMc: {},
        winsByMc: {},
        viewsByMc: {},
        topBattles: []
      },
      seasonHistory: [],
      newsLog: [
        { day: 0, year, dateLabel: '1 Ene', type: 'info', text: `Arranca la temporada ${year} en VFCEO con el circuito completo de Venezuela.` }
      ],
      history: [],
      intlFinal: {
        venue: 'Sede Internacional',
        played: false,
        champion: null,
        bracket: null,
        veRepName: null
      },
      rbNationals: buildInitialRbNationals(),
      fmsIntl: buildInitialFmsIntl(),
      internationalNews: [
        { year, tag: 'FMS España', text: 'Arranca la temporada en España con Chuty y Gazir como favoritos.' },
        { year, tag: 'Red Bull México', text: 'Aczino encabeza la expectativa para la Nacional mexicana.' }
      ],
      pendingModal: null,
      viralQueue: [],
      viralSeen: {},
      pendingFee: 0
    });
  }

  function migrateHorusJudge(st) {
    if (!st || !Array.isArray(st.judgesPool)) return;
    st.judgesPool = st.judgesPool.map(j => {
      if (j.id === 'j_horus' || j.name === 'Horus' || j.id === 'horus_ve') {
        return Object.assign({}, j, {
          id: 'horus_ve',
          name: 'Horus Tierra',
          pais: 'Venezuela',
          country: 'Venezuela',
          photo: 'src/mods/vfceo/assets/fotos/j_horus_tierra.jpg'
        });
      }
      return j;
    });
    if (Array.isArray(st.selectedJudgeIds)) {
      st.selectedJudgeIds = st.selectedJudgeIds.map(id => (id === 'j_horus' ? 'horus_ve' : id));
    }
  }

  function dropRemovedMcs(state) {
    const known = new Set(state.mcDatabase.map(m => m.id));
    state.confirmedQualifiers = (state.confirmedQualifiers || []).filter(q => known.has(q.mcId));
    const lfv = state.lfv;
    (lfv.competitors || []).filter(id => !known.has(id)).forEach(gone => {
      if (state.phase === 'pre') {
        lfv.competitors = lfv.competitors.filter(id => id !== gone);
        return;
      }
      const sub = state.mcDatabase.find(m => !m.retirado && !m.onlyManualNational && !m.en_memoria && !m.solo_eventos_especiales && !lfv.competitors.includes(m.id));
      lfv.competitors[lfv.competitors.indexOf(gone)] = sub.id;
      (lfv.rounds || []).forEach(round => (round || []).forEach(m => {
        ['a', 'b', 'actualA', 'actualB'].forEach(k => { if (m[k] === gone) m[k] = sub.id; });
        if (m.result) ['winner', 'loser'].forEach(k => { if (m.result[k] === gone) m.result[k] = sub.id; });
      }));
    });
  }

  // ---------- Sedes internacionales ----------
  const INTL_CITIES = ['Madrid, España', 'Ciudad de México, México', 'Buenos Aires, Argentina', 'Santiago, Chile', 'Lima, Perú', 'Bogotá, Colombia', 'Miami, EEUU', 'Montevideo, Uruguay', 'San Juan, Puerto Rico', 'Santo Domingo, República Dominicana'];

  function ensureIntlVenues(state) {
    const pickCity = () => INTL_CITIES[Math.floor(Math.random() * INTL_CITIES.length)];
    const cityOf = obj => {
      if (!obj.venue || obj.venue === 'Sede Internacional') obj.venue = pickCity();
      return obj.venue.split(',')[0];
    };
    const places = {
      ve_intl: ['Red Bull Batalla Internacional', cityOf(state.intlFinal)],
      ve_fms_intl: [state.fmsIntl.eventName || 'FMS Internacional', cityOf(state.fmsIntl)]
    };
    FOREIGN_RB_COUNTRIES.forEach(c => { places['ve_rb_nat_' + c.code] = [c.name, c.venue]; });
    const rsg = state.schedule.find(e => e.key === 've_rsg_intl');
    if (rsg) places.ve_rsg_intl = ['RSG · Final Internacional', cityOf(rsg)];
    state.schedule.forEach(e => { if (places[e.key]) e.name = places[e.key].join(' · '); });
    return state;
  }

  function loadModState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(window.unpackSave ? window.unpackSave(raw) : raw);
        const def = createDefaultModState();
        const merged = Object.assign(def, parsed, {
          company: Object.assign(def.company, parsed.company || {}),
          records: Object.assign(def.records, parsed.records || {}),
          summerState: Object.assign(def.summerState, parsed.summerState || {}),
          intlFinal: Object.assign(def.intlFinal, parsed.intlFinal || {}),
          fmsIntl: Object.assign(def.fmsIntl, parsed.fmsIntl || {}),
          rbNationals: Object.assign(def.rbNationals, parsed.rbNationals || {})
        });
        delete merged.redBullCeo;
        // `merged` es el mismo objeto que `def`: los respaldos salen de otro estado limpio
        const base = createDefaultModState();
        if (!Array.isArray(merged.showcaseArtists) || !merged.showcaseArtists.length) merged.showcaseArtists = base.showcaseArtists;
        else {
          merged.showcaseArtists = merged.showcaseArtists.map((a, i) => normalizeArtistEntry(a, i));
          base.showcaseArtists.forEach(da => {
            const found = merged.showcaseArtists.find(x => x.name.toLowerCase() === da.name.toLowerCase());
            if (!found) merged.showcaseArtists.push(clone(da));
            else if (!found.photo && da.photo) found.photo = da.photo;
          });
        }
        if (!Array.isArray(merged.nocautGuests)) merged.nocautGuests = [];
        if (!Array.isArray(merged.hostedInternationals)) merged.hostedInternationals = [];
        if (!Array.isArray(merged.lfvShowcases)) merged.lfvShowcases = [];
        if (!Array.isArray(merged.seasonHistory)) merged.seasonHistory = [];
        if (!Array.isArray(merged.newsLog)) merged.newsLog = base.newsLog;
        if (!merged.palmares || typeof merged.palmares !== 'object') merged.palmares = {};

        // Sincronizar estrictamente con la Base de Datos Maestra (quita freestylers eliminados y actualiza fotos/pasivas)
        const baseData = getBaseData();
        const baseMcs = (baseData.venezuela && baseData.venezuela.mcDatabase) || [];
        const oldById = new Map((merged.mcDatabase || []).map(m => [m.id, m]));
        merged.mcDatabase = baseMcs.map(bm => {
          const fresh = clone(bm);
          const prev = oldById.get(bm.id);
          if (prev) {
            if (typeof prev.hype === 'number') fresh.hype = prev.hype;
            if (typeof prev.reputation === 'number') fresh.reputation = prev.reputation;
            if (prev.ascBonus) {
              fresh.ascBonus = prev.ascBonus;
              fresh.overall = Math.min(99, fresh.overall + prev.ascBonus);
            }
          }
          return fresh;
        });
        if (baseData.hostsJurados) {
          merged.hostsPool = clone(baseData.hostsJurados.hosts || []);
          merged.djsPool = clone(baseData.hostsJurados.djs_oficiales || []);
          merged.quienSueltaElFon = clone(baseData.hostsJurados.quien_suelta_el_fon || merged.quienSueltaElFon);
          const oldPassives = new Map((merged.judgesPool || []).filter(j => j.pasiva).map(j => [j.id, j.pasiva.activa]));
          merged.judgesPool = clone(baseData.hostsJurados.jurados || []);
          merged.judgesPool.forEach(j => {
            if (j.pasiva && oldPassives.has(j.id)) j.pasiva.activa = oldPassives.get(j.id);
          });
        }
        if (typeof parsed.setupDone !== 'boolean') merged.setupDone = true;
        if (!merged.gameScope) merged.gameScope = 'todas';
        if (!merged.plazaRanking || typeof merged.plazaRanking !== 'object') merged.plazaRanking = {};
        if (!merged.lfv || !Array.isArray(merged.lfv.competitors)) {
          merged.lfv = base.lfv;
        } else {
          if (!Array.isArray(merged.lfv.prevRoster)) merged.lfv.prevRoster = [];
          if (!Array.isArray(merged.lfv.blocked)) merged.lfv.blocked = [];
          if (!Array.isArray(merged.lfv.ascUpIds)) merged.lfv.ascUpIds = merged.lfv.promotedIds || [];
          if (!merged.lfv.venues || typeof merged.lfv.venues !== 'object') merged.lfv.venues = {};
          if (typeof merged.lfv.hype !== 'number') merged.lfv.hype = 65;
          if (typeof merged.lfv.manual !== 'boolean') merged.lfv.manual = true;
          if (!merged.lfv.confirmed || typeof merged.lfv.confirmed !== 'object') merged.lfv.confirmed = {};
          if (!merged.lfv.pv || typeof merged.lfv.pv !== 'object') merged.lfv.pv = {};
        }
        // VFL usa 2 hosts y 3 DJs en simultáneo
        if (!Array.isArray(merged.selectedHostIds) || !merged.selectedHostIds.length) {
          const validH = (merged.hostsPool || []).map(h => h.id);
          const defH = ['host_trebor', 'host_proser'].filter(id => validH.includes(id));
          merged.selectedHostIds = defH.length ? defH : (merged.selectedHostId ? [merged.selectedHostId] : validH.slice(0, 2));
        }
        merged.selectedHostIds = merged.selectedHostIds.slice(0, 2);
        merged.selectedHostId = merged.selectedHostIds[0] || 'host_trebor';
        if (!Array.isArray(merged.selectedDjIds) || !merged.selectedDjIds.length) {
          const validD = (merged.djsPool || []).map(d => d.id);
          const defD = ['dj_adk', 'dj_rize_1200', 'dj_joey_hache'].filter(id => validD.includes(id));
          merged.selectedDjIds = defD.length ? defD : (merged.selectedDjId ? [merged.selectedDjId] : validD.slice(0, 3));
        }
        merged.selectedDjIds = merged.selectedDjIds.slice(0, 3);
        merged.selectedDjId = merged.selectedDjIds[0] || 'dj_adk';

        if (!merged.schedule.some(e => e.isLfv)) {
          const lfvOnly = buildVfSeasonSchedule(merged.year, merged.seasonNumber, getBaseData().venezuela.eras.initialNationalLeague).filter(e => e.isLfv);
          merged.schedule = merged.schedule.concat(lfvOnly).sort((a, b) => a.day - b.day);
        }
        // Asegurar que las Red Bull Nacionales + Internacional + FMS Internacional estén en el calendario
        if (!merged.schedule.some(e => e.isRb)) {
          const rbOnly = buildVfSeasonSchedule(merged.year, merged.seasonNumber, getBaseData().venezuela.eras.initialNationalLeague).filter(e => e.isRb);
          rbOnly.forEach(re => {
            if (re.rbCode && merged.rbNationals && merged.rbNationals[re.rbCode] && merged.rbNationals[re.rbCode].played) {
              re.played = true;
              re.championName = merged.rbNationals[re.rbCode].champion;
              re.bracket = merged.rbNationals[re.rbCode].bracket;
            } else if (re.isRbIntl && merged.intlFinal && merged.intlFinal.played) {
              re.played = true;
              re.championName = merged.intlFinal.champion;
              re.bracket = merged.intlFinal.bracket;
            }
          });
          merged.schedule = merged.schedule.concat(rbOnly).sort((a, b) => a.day - b.day);
        }
        if (!merged.schedule.some(e => e.key === 've_fms_intl')) {
          const fiEv = buildVfSeasonSchedule(merged.year, merged.seasonNumber, getBaseData().venezuela.eras.initialNationalLeague).find(e => e.key === 've_fms_intl');
          if (fiEv) {
            if (merged.fmsIntl && merged.fmsIntl.played) {
              fiEv.played = true;
              fiEv.championName = merged.fmsIntl.champion;
              fiEv.bracket = merged.fmsIntl.bracket;
            }
            merged.schedule.push(fiEv);
            merged.schedule.sort((a, b) => a.day - b.day);
          }
        }
        FOREIGN_RB_COUNTRIES.forEach(c => {
          if (merged.rbNationals && merged.rbNationals[c.code]) {
            merged.rbNationals[c.code].name = c.name;
            merged.rbNationals[c.code].country = c.country;
            merged.rbNationals[c.code].countries = c.countries.slice();
          }
        });
        // Renombrar LFV -> VFL en eventos guardados y asegurar RSG con DJ oficial
        merged.schedule.forEach(ev => {
          if (ev.isLfv) {
            ev.name = `VFL · Jornada ${(ev.jornadaIdx != null ? ev.jornadaIdx : 0) + 1}`;
            ev.short = `VFL J${(ev.jornadaIdx != null ? ev.jornadaIdx : 0) + 1}`;
          }
          if (ev.key === 've_rsg' || ev.key === 've_rsg_p1' || ev.key === 've_rsg_p2') {
            ev.isPlaza = false;
            ev.isCircuit = true;
          }
        });
        migrateHorusJudge(merged);
        dropRemovedMcs(merged);
        ensureIntlVenues(merged);
        returnFee(merged);
        return merged;
      }
    } catch (e) {}
    return createDefaultModState();
  }

  let modState = loadModState();

  let saveWarned = false;

  // Las llaves copian la foto base64 de cada extranjero y llenan localStorage; getMcAvatarSrc la recupera de FACES por nombre
  function dropBundledPhoto(key, value) {
    if (key !== 'photo' || !this.isForeign || typeof value !== 'string' || !value.startsWith('data:')) return value;
    const faces = getCore()?.FACES;
    return faces && faces[this.name] === value ? undefined : value;
  }

  function storageReport() {
    const sizes = Object.keys(localStorage).map(k => [k, localStorage.getItem(k).length]).sort((a, b) => b[1] - a[1]);
    return 'Ocupado: ' + (sizes.slice(0, 5).map(([k, n]) => `${k} ${Math.round(n / 1000)}k`).join(', ') || 'nada');
  }

  function saveModState() {
    try {
      const json = JSON.stringify(modState, dropBundledPhoto);
      try { localStorage.setItem(STORAGE_KEY, json); }
      catch (full) { localStorage.setItem(STORAGE_KEY, window.packSave(json)); }
      saveWarned = false;
    } catch (e) {
      // Diferido para que el aviso de éxito de quien llama no lo tape; durante el espectáculo toast() no muestra nada.
      if (!saveWarned) setTimeout(() => {
        if (saveWarned || typeof window.toast !== 'function' || (typeof SHOW !== 'undefined' && SHOW)) return;
        saveWarned = true;
        window.toast(`⚠️ No se pudo guardar VFCEO: almacenamiento lleno. Lo último que hiciste se perderá al cerrar. ${storageReport()}`);
      }, 0);
    }
  }

  // ---------- Eras (Ediciones 1-4 RBVE -> Edición 5+ NSAP; códigos silenciosos rbve/nsap) ----------
  function getCurrentEraInfo() {
    const ve = getBaseData().venezuela;
    const season = modState.seasonNumber || 1;
    let isPost = season >= 5;
    if (modState.forcedNationalBrand === 'rbve') isPost = false;
    else if (modState.forcedNationalBrand === 'nsap') isPost = true;
    const league = isPost ? ve.eras.postTransitionNationalLeague : ve.eras.initialNationalLeague;
    return {
      season,
      transitionSeason: 5,
      isPostTransition: isPost,
      league,
      justTransitioned: !modState.forcedNationalBrand && season === 5 && modState.eraNotifiedForSeason !== 5
    };
  }

  function forceNationalBrand(code) {
    if (code !== 'rbve' && code !== 'nsap') return null;
    modState.forcedNationalBrand = code;
    const era = getCurrentEraInfo();
    const natEv = modState.schedule.find(e => e.key === 've_nacional');
    if (natEv && !natEv.played) {
      natEv.name = era.league.name;
      natEv.short = era.league.shortName;
    }
    saveModState();
    return era;
  }

  function markEraNotified() {
    modState.eraNotifiedForSeason = modState.seasonNumber;
    saveModState();
  }

  // ---------- Pool Global de Jurados (Venezuela + FMS CEO) y Regla: Jurados NO compiten ----------
  function resolveGlobalJudgeCountry(j) {
    if (j.pais) return j.pais;
    if (j.country) return j.country;
    if (typeof window.jdCountry === 'function') {
      try { return window.jdCountry(j); } catch (e) {}
    }
    const core = getCore();
    if (core && core.REAL_PRESET) {
      const low = String(j.name || '').toLowerCase();
      for (const [country, list] of Object.entries(core.REAL_PRESET)) {
        if (Array.isArray(list) && list.some(([n]) => String(n || '').toLowerCase() === low)) return country;
      }
    }
    return 'Internacional';
  }

  function getGlobalJudgesPool() {
    const out = [];
    const seen = new Set();

    // 1. Jurados venezolanos del mod (incluye horus_ve = Horus de la Tierra y pasiva de Manuel Ángel Redondo)
    (modState.judgesPool || []).forEach(j => {
      const low = String(j.name || '').trim().toLowerCase();
      if (!low || seen.has(low)) return;
      seen.add(low);
      out.push(Object.assign({}, j, { pais: j.pais || j.country || 'Venezuela', isGlobalFms: false }));
    });

    // 2. Todos los jurados globales de FMS CEO (window.JUDGES)
    if (Array.isArray(window.JUDGES)) {
      window.JUDGES.forEach(j => {
        const name = String(j && j.name ? j.name : '').trim();
        const low = name.toLowerCase();
        // Jamás mezclar un "Horus" ambiguo con horus_ve (Horus de la Tierra)
        if (!low || seen.has(low) || low === 'horus') return;
        seen.add(low);
        const pais = resolveGlobalJudgeCountry(j);
        out.push({
          id: 'fms_jd_' + low.replace(/[^a-z0-9]+/g, '_'),
          name,
          pais,
          country: pais,
          tier: (j.cost || 0) >= 2500 ? 'legend' : 'pro',
          cost: j.cost || 800,
          likes: Array.isArray(j.likes) ? j.likes : ['Flow', 'Punchline'],
          reverse: !!j.reverse,
          random: !!j.random,
          favStyle: j.favStyle || null,
          hateStyle: j.hateStyle || null,
          nota: j.txt || 'Jurado oficial del circuito FMS CEO',
          photo: j.photo || null,
          isGlobalFms: true,
          _rawFmsJudge: j
        });
      });
    }
    return out;
  }

  function getSelectedJudges(customIds) {
    const ids = Array.isArray(customIds) && customIds.length ? customIds : modState.selectedJudgeIds;
    const all = getGlobalJudgesPool();
    const selected = all.filter(j => ids.includes(j.id));
    return selected.length ? selected : all.slice(0, 3);
  }

  function getJudgeNamesSet(judgeIds) {
    return new Set(getSelectedJudges(judgeIds).map(j => String(j.name || '').trim().toLowerCase()));
  }

  function isJudgeInSet(mc, judgeNamesSet) {
    if (!mc || !judgeNamesSet || !judgeNamesSet.size) return false;
    const n = String(mc.name || '').trim().toLowerCase();
    const alias = mc.faceAlias ? String(mc.faceAlias).trim().toLowerCase() : '';
    return judgeNamesSet.has(n) || (alias && judgeNamesSet.has(alias));
  }

  function isMcLocked(mc) {
    if (!mc) return true;
    if (mc.retirado || modState.lockedAfterOneNational[mc.id]) return true;
    if (mc.name === 'Summer' && modState.summerState.currentlyAbsent) return true;
    return false;
  }

  // Excluye difuntos (en_memoria: true) y Apache (solo_eventos_especiales: true) del pool regular.
  // Ardilla y Canserbero (onlyManualNational) solo se muestran cuando allowManualNational === true (selector manual de Final Nacional).
  function getAvailableMCs(options) {
    const opts = options || {};
    const excludeJudges = opts.allowJudges === true ? null : getJudgeNamesSet(opts.judgeIds);
    return modState.mcDatabase.filter(mc => {
      if (!opts.includeLocked && isMcLocked(mc)) return false;
      if (mc.solo_eventos_especiales && !opts.allowSpecialEventsOnly) return false;
      if (mc.en_memoria || mc.inMemoriam || mc.onlyManualNational) {
        if (!(opts.allowManualNational && mc.onlyManualNational && !modState.lockedAfterOneNational[mc.id])) {
          return false;
        }
      }
      if (excludeJudges && isJudgeInSet(mc, excludeJudges)) return false;
      if (opts.minOverall && (mc.overall || 0) < opts.minOverall) return false;
      return true;
    });
  }

  function getInMemoriamMCs() { return modState.mcDatabase.filter(mc => mc.inMemoriam === true); }
  function getMcById(id) { return modState.mcDatabase.find(m => m.id === id) || null; }
  function getMcByName(name) {
    const low = String(name || '').toLowerCase();
    return modState.mcDatabase.find(m => m.name.toLowerCase() === low || (m.faceAlias && m.faceAlias.toLowerCase() === low)) || null;
  }

  function getMcAvatarSrc(mc) {
    if (!mc) return '';
    // Foto exclusiva del modo VFCEO (Akapellah, Chang, McKlopedia, Neutro Shorty) primero
    if (mc.vfceoPhoto) return mc.vfceoPhoto;
    if (mc.photo) return mc.photo;
    const core = getCore();
    if (core && core.FACES) {
      if (core.FACES[mc.name]) return core.FACES[mc.name];
      if (mc.faceAlias && core.FACES[mc.faceAlias]) return core.FACES[mc.faceAlias];
    }
    return buildMcAvatarDataUri(mc);
  }

  function getJudgeAvatarSrc(judge) {
    if (!judge) return '';
    if (judge.photo) return judge.photo;
    if (judge.id === 'horus_ve') return 'src/mods/vfceo/assets/fotos/j_horus_tierra.jpg';
    if (judge._rawFmsJudge && typeof window.jdImg === 'function') {
      try { const im = window.jdImg(judge._rawFmsJudge); if (im) return im; } catch (e) {}
    }
    const core = getCore();
    if (core && core.FACES && core.FACES[judge.name]) return core.FACES[judge.name];
    const mc = getMcByName(judge.name);
    if (mc) return getMcAvatarSrc(mc);
    return buildMcAvatarDataUri({ name: judge.name, style: 'JUEZ', look: { bg: '#3B030E', accent: '#FCD116', accessory: 'mic', skin: '#B57B4C' } });
  }

  function getArtistAvatarSrc(artist) {
    if (!artist) return '';
    if (artist.photo) return artist.photo;
    const core = getCore();
    if (core && core.FACES && core.FACES[artist.name]) return core.FACES[artist.name];
    const mc = getMcByName(artist.name);
    if (mc) return getMcAvatarSrc(mc);
    return buildMcAvatarDataUri({ name: artist.name, style: 'SHOWCASE', look: { bg: '#6D071A', accent: '#FCD116', accessory: 'mic', skin: '#B57B4C' } });
  }

  function purgeJudgesFromQualifiers() {
    const jSet = getJudgeNamesSet();
    modState.confirmedQualifiers = modState.confirmedQualifiers.filter(q => {
      const mc = getMcById(q.mcId);
      return mc && !isJudgeInSet(mc, jSet);
    });
    saveModState();
  }

  // ---------- Mecánica "¿Quién suelta el fon?" (solo plazas) ----------
  function pickQuienSueltaElFon(excludeIds) {
    const cfg = modState.quienSueltaElFon || { principal: { name: 'Sthonny', probabilidad_principal: 0.65 } };
    if (Math.random() < (cfg.principal.probabilidad_principal || 0.65)) {
      return { name: cfg.principal.name || 'Sthonny', role: 'Beatbox / Fon Oficial' };
    }
    const ex = new Set(excludeIds || []);
    const candidates = getAvailableMCs().filter(m => !ex.has(m.id));
    const chosen = candidates.length ? pick(candidates) : { name: 'Sthonny' };
    return { name: chosen.name, role: 'MC invitado soltando el fon' };
  }

  // ---------- Motor de Voto Directo (SIN PUNTOS: 3-0 / 2-1 / Réplica -> 4x4) ----------
  function evaluateJudgeVerdict(a, b, judges, context) {
    const ctx = context || {};
    const isPlaza = !!ctx.isPlaza;
    const streetRing = isPlaza || String(ctx.compId || '').startsWith('ve_rsg');
    const isTech = m => (m.style === 'Métrico' || m.style === 'Ingenio' || (m.styleFull || '').toLowerCase().includes('métrico'));

    const isRsg = String(ctx.compId || '').startsWith('ve_rsg');
    const fouls = [];
    const effPower = (mc, opp) => {
      let p = (mc.overall || 75) * 0.72 + (mc.hype || 60) * 0.16 + (mc.reputation || 60) * 0.12;
      if (mc.isStreet || mc.style === 'Street') {
        if (streetRing) p += 3.8;
        if (isTech(opp)) p += 2.6;
        // Pasiva Sthonny: +5 puntos de nivel a los competidores con estilo Street
        if (streetRing && ctx.fonName === 'Sthonny') p += 5 * 0.72;
      }
      // Pasiva Trebor: +3 puntos de nivel a un freestyler venezolano
      if (ctx.hostName === 'Trebor' && !mc.isForeign) p += 3 * 0.72;
      // Pasiva DJ ADK: +3 puntos de nivel al competidor con menos nivel en el cruce
      if (ctx.djName === 'DJ ADK' && (mc.overall || 75) < (opp.overall || 75)) p += 3 * 0.72;
      // Pasiva Reilly: Le adivina todas las rimas a Imigrante
      if (mc.name === 'Reilly' && opp && opp.name === 'Imigrante') p += 9;
      // CRV es calle sin filtro: pesa el punchline directo
      if (ctx.compId === 've_crv' && mc.style === 'Punchline') p += 1.2;
      if (isRsg) {
        if (['Ingenio', 'Punchline', 'Coherencia', 'Comedia'].includes(mc.style)) p += 1.2;
        if (Math.random() < 0.05) { p -= 8; fouls.push(mc.name); }
      }
      return p;
    };

    const rawDiff = (effPower(a, b) + (Math.random() * 11 - 5.5)) - (effPower(b, a) + (Math.random() * 11 - 5.5));
    const replicaThreshold = (ctx.hostName === 'Pandemonio' && ctx.compId === 've_nocaut') ? 2.15 : 1.6;
    const panel = (judges && judges.length ? judges : getSelectedJudges()).slice(0, 3);
    const votes = [];
    const independentVotes = [];

    panel.forEach(j => {
      const hasFollow = j.pasiva && j.pasiva.id === 'seguimiento' && j.pasiva.activa;
      if (hasFollow) return;
      if (j.random) {
        const v = pick(['A', 'B', 'R']);
        independentVotes.push(v);
        votes.push({ judge: j.name, vote: v, pasivaTriggered: 'Voto aleatorio' });
        return;
      }
      let bias = 0;
      const likes = j.likes || [];
      if (likes.includes(a.style)) bias += 1.6;
      if (likes.includes(b.style)) bias -= 1.6;
      if (j.favStyle && a.style === j.favStyle) bias += 2.2;
      if (j.favStyle && b.style === j.favStyle) bias -= 2.2;
      if (j.hateStyle && a.style === j.hateStyle) bias -= 2.0;
      if (j.hateStyle && b.style === j.hateStyle) bias += 2.0;
      let d = rawDiff + bias + (Math.random() * 4 - 2);
      if (j.reverse) d = -d;
      const v = Math.abs(d) < replicaThreshold ? 'R' : (d > 0 ? 'A' : 'B');
      independentVotes.push(v);
      votes.push({ judge: j.name, vote: v, pasivaTriggered: j.reverse ? 'Vota al revés' : null });
    });

    panel.forEach(j => {
      const hasFollow = j.pasiva && j.pasiva.id === 'seguimiento' && j.pasiva.activa;
      if (!hasFollow) return;
      if (independentVotes.length && Math.random() < (j.pasiva.probabilidad || 0.55)) {
        votes.push({ judge: j.name, vote: pick(independentVotes), pasivaTriggered: j.pasiva.nombre });
      } else {
        const d = rawDiff + (Math.random() * 4 - 2);
        const v = Math.abs(d) < replicaThreshold ? 'R' : (d > 0 ? 'A' : 'B');
        votes.push({ judge: j.name, vote: v, pasivaTriggered: null });
      }
    });

    const countA = votes.filter(x => x.vote === 'A').length;
    const countB = votes.filter(x => x.vote === 'B').length;
    let outcome = 'R', label = 'Réplica';
    if (countA >= 2 && countA > countB) { outcome = 'A'; label = countA === 3 ? '3-0' : '2-1'; }
    else if (countB >= 2 && countB > countA) { outcome = 'B'; label = countB === 3 ? '3-0' : '2-1'; }
    if (fouls.length) label += ` · penalizado por grosería: ${fouls.join(' y ')}`;
    return { votes, countA, countB, outcome, label };
  }

  // ---------- Modales (SIN encimamiento: máximo 1 modal pendiente a la vez) ----------
  function addVfNews(text, type) {
    modState.newsLog = modState.newsLog || [];
    modState.newsLog.unshift({
      day: modState.day,
      year: modState.year,
      dateLabel: fmtDay(modState.year, modState.day),
      type: type || 'info',
      text
    });
    modState.newsLog = modState.newsLog.slice(0, 40);
  }

  function setSingleModal(card) {
    if (modState.pendingModal) return false;
    card.dateLabel = fmtDay(modState.year, modState.day) + ' ' + modState.year;
    modState.pendingModal = card;
    if (card.title && card.kind !== 'decision_host') addVfNews(card.title, 'event');
    saveModState();
    return true;
  }

  function hasPendingModal() {
    return !!(modState.pendingModal || (modState.viralQueue || []).length);
  }

  function popPendingModal() {
    let m = modState.pendingModal;
    if (m) modState.pendingModal = null;
    else if ((modState.viralQueue || []).length) m = modState.viralQueue.shift();
    else if (modState.chinazoPending && !(liveShow && !liveShow.done)) { m = modState.chinazoPending; modState.chinazoPending = null; }
    saveModState();
    return m;
  }

  function applyMcStatDelta(mc, stat, delta) {
    if (!mc) return;
    if (stat === 'hype') mc.hype = clamp((mc.hype || 60) + delta, 1, 99);
    if (stat === 'fama') mc.reputation = clamp((mc.reputation || 60) + delta, 1, 99);
    syncVenezuelaMCsIntoFmsState();
  }

  function maybeTriggerPostBattleModal(a, b, winner, loser, compId) {
    if (modState.pendingModal) return; // Nunca encimar
    const heavyNames = new Set(['gavyria', 'imigrante', 'akapellah', 'summer', 'chang', 'mcklopedia (vendetta)', 'kechu', 'biancucci', 'neutro (neutro shorty)']);
    const namesLow = [a.name.toLowerCase(), b.name.toLowerCase()];

    // 1. Chang vs Angel en CRV (~15%)
    if (compId === 've_crv' && namesLow.includes('chang') && namesLow.some(n => n.includes('angel')) && Math.random() < 0.15) {
      applyMcStatDelta(a, 'hype', 11); applyMcStatDelta(b, 'hype', 11);
      setSingleModal({
        tag: 'EVENTO ESPECIAL · CULTURA RAP VALENCIA', icon: '⚡',
        title: 'CHANG VS ÁNGEL EN CRV SE VUELVE VIRAL',
        desc: 'Choque eléctrico en Cultura Rap Valencia: Chang y Angel (AngelMc) encendieron la plaza con un cruce inolvidable.',
        leftMc: a, rightMc: b,
        metrics: [{ text: '+11 Hype para ambos', positive: true }, { text: '+45% Vistas', positive: true }]
      });
      return;
    }

    // 2. Revancha pedida por fanaticada de Summer
    if (loser && loser.name === 'Summer' && winner) {
      const keyRivals = ['ant1', 'akapellah', 'kechu', 'choco'];
      const prob = keyRivals.includes(winner.name.toLowerCase()) ? 0.40 : 0.11;
      if (Math.random() < prob) {
        applyMcStatDelta(loser, 'hype', 9);
        modState.summerState.pendingRematchRival = winner.name;
        modState.pendingExhibition2k = true;
        modState.pendingExhibition2kPair = [loser.id, winner.id];
        setSingleModal({
          tag: 'CLAMOR DE LA FANATICADA', icon: '🗣️',
          title: 'LA FANATICADA PIDE REVANCHA PARA SUMMER',
          desc: `Tras caer ante ${winner.name}, la fanaticada exige revancha inmediata en plaza / Los Dos Caminos (2K).`,
          leftMc: loser, rightMc: winner,
          metrics: [{ text: '+9 Hype Summer', positive: true }, { text: 'Revancha habilitada en Los 2K', positive: true }]
        });
        return;
      }
    }

    // 3. Batalla Viral de Comedia (~35%): ESTRICTO solo si ambos tienen Comedia o uno tiene Comedia + cruce cómico permitido. Si ninguno tiene Comedia = 0%.
    const aCom = !!a.isComedy;
    const bCom = !!b.isComedy;
    const isValidComedyMatchup = (aCom && bCom) || (aCom && !!b.comedyPartnerAllowed) || (bCom && !!a.comedyPartnerAllowed);
    if (isValidComedyMatchup && Math.random() < 0.35) {
      applyMcStatDelta(a, 'hype', 8); applyMcStatDelta(b, 'hype', 8);
      setSingleModal({
        tag: 'BATALLA VIRAL · COMEDIA', icon: '😂',
        title: '4x4 pura comedia que se hizo viral',
        desc: `El cruce entre ${a.name} y ${b.name} explotó en redes con un 4x4 lleno de ingenio y comedia.`,
        leftMc: a, rightMc: b,
        metrics: [{ text: '+8 Hype para ambos', positive: true }, { text: '+35% Vistas', positive: true }]
      });
      return;
    }

    // 4. Rivalidad Histórica (~35%)
    if (heavyNames.has(a.name.toLowerCase()) && heavyNames.has(b.name.toLowerCase()) && Math.random() < 0.35) {
      applyMcStatDelta(a, 'hype', 12); applyMcStatDelta(b, 'hype', 12);
      applyMcStatDelta(a, 'fama', 4); applyMcStatDelta(b, 'fama', 4);
      setSingleModal({
        tag: 'RIVALIDAD HISTÓRICA', icon: '🔥',
        title: 'Una batalla más para la historia',
        desc: `${a.name} vs ${b.name} paralizó la escena venezolana. Las barras quedarán marcadas en la historia.`,
        leftMc: a, rightMc: b,
        metrics: [{ text: '+12 Hype para ambos', positive: true }, { text: '+4 Fama para ambos', positive: true }, { text: '+40% Vistas y Reputación', positive: true }]
      });
    }
  }

  // ---------- Batallas virales (video de YouTube) ----------
  const VIRAL_LIGA_COMP = { CRV: 've_crv', RDP: 've_rdp', LA_NOCAUT: 've_nocaut', LOS_2K: 've_exhibicion_2k', EXHIBICION: 've_exhibicion_2k' };

  // "Neutro (Neutro Shorty)" responde al nombre completo, a "neutro" y a "neutro shorty"
  function viralNameKeys(name) {
    const n = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const alias = n.match(/^(.*?)\s*\((.*)\)$/);
    return alias ? [n, alias[1], alias[2]] : [n];
  }

  function rollViralBattle(a, b, compId) {
    if (!a || !b) return null;
    const is = (mc, name) => viralNameKeys(name).some(k => viralNameKeys(mc.name).includes(k) || viralNameKeys(mc.faceAlias).includes(k));
    const seen = modState.viralSeen || (modState.viralSeen = {});
    for (const e of (window.VFCEO_DATA && window.VFCEO_DATA.batallasVirales) || []) {
      if (!((is(a, e.mc1) && is(b, e.mc2)) || (is(a, e.mc2) && is(b, e.mc1)))) continue;
      if (e.liga !== 'ANY' && VIRAL_LIGA_COMP[e.liga] !== compId) continue;
      if ((e.apariciones_actuales || 0) + (seen[e.id] || 0) >= e.max_apariciones) continue;
      if (Math.random() >= e.probabilidad) continue;
      seen[e.id] = (seen[e.id] || 0) + 1;
      return e;
    }
    return null;
  }

  // Cola aparte de pendingModal: un video no debe bloquear ni ser descartado por otro evento
  function announceViral(e, a, b) {
    if (!e) return;
    [a, b].forEach(mc => applyMcStatDelta(getMcById(mc.id) || mc, 'hype', e.bonus_hype));
    (modState.viralQueue || (modState.viralQueue = [])).push(Object.assign({}, e, { kind: 'viral' }));
    addVfNews(e.titulo, 'event');
    saveModState();
  }

  // ---------- Chinazo: reacción del público, sin tocar puntos ----------
  function chinazoLeague(compId) {
    const id = String(compId || '');
    if (id.startsWith('ve_rsg')) return 'RSG';
    if (id === 've_nacional') {
      const nat = modState.schedule.find(e => e.key === id);
      return nat && /Pollos/i.test(nat.name) ? 'NSAP' : null;
    }
    return { ve_lfv: 'LFV', ve_rdp: 'RDP', ve_crv: 'CRV', ve_nocaut: 'LA_NOCAUT', ve_perros: 'BATALLA_DE_PERROS' }[id] || null;
  }

  function rollChinazo(compId) {
    const c = window.VFCEO_DATA && window.VFCEO_DATA.chinazo;
    return !!c && !modState.chinazoPending && c.ligas.includes(chinazoLeague(compId)) && Math.random() < c.probabilidad_por_ronda;
  }

  function announceChinazo(a, b, where) {
    const c = window.VFCEO_DATA.chinazo;
    [a, b].forEach(mc => applyMcStatDelta(getMcById(mc.id) || mc, 'hype', c.bonus_hype));
    modState.chinazoPending = { kind: 'chinazo', battle: `${a.name} vs ${b.name}`, where };
    addVfNews(`🗣️ Chinazo en ${a.name} vs ${b.name} (${where}). ${c.personaje}: «${c.frase}»`, 'event');
  }

  // ---------- Limpieza y Reemplazo en VFL cuando Summer queda ausente ----------
  function purgeSummerFromPendingEvents(summer) {
    if (!summer) return;
    const sId = summer.id;
    // Quitar de clasificados a la Nacional
    if (Array.isArray(modState.confirmedQualifiers) && modState.confirmedQualifiers.some(q => q.mcId === sId)) {
      modState.confirmedQualifiers = modState.confirmedQualifiers.filter(q => q.mcId !== sId);
      rebuildAutoQualifiers();
    }
    // Cancelar exhibición 2K pendiente o revancha que involucre a Summer
    if (Array.isArray(modState.pendingExhibition2kPair) && modState.pendingExhibition2kPair.includes(sId)) {
      modState.pendingExhibition2kPair = null;
      modState.pendingExhibition2k = false;
    }
    if (modState.summerState) modState.summerState.pendingRematchRival = null;
    // Si aparecía en Noche de Invitados anunciada, sustituirlo por otro MC disponible
    if (Array.isArray(modState.nocheInvitadosCard)) {
      const repl = getAvailableMCs({ minOverall: 80 }).find(m => m.id !== sId);
      if (repl) {
        modState.nocheInvitadosCard.forEach(c => {
          if (c.a && c.a.id === sId) c.a = repl;
          if (c.b && c.b.id === sId) c.b = repl;
        });
      }
    }
  }

  function getPendingLfvReplacement() {
    const ss = modState.summerState;
    const lfv = modState.lfv;
    if (!lfv || lfv.finished || !Array.isArray(lfv.competitors)) return null;
    const out = lfv.competitors.map(getMcById).find(m => m && (m.retirado || m.onlyManualNational || (m.name === 'Summer' && ss && ss.currentlyAbsent)));
    return out ? { absentId: out.id, absentMc: out } : null;
  }

  function getLfvReplacementCandidates() {
    const lfv = modState.lfv || { competitors: [] };
    const inLeague = new Set(lfv.competitors || []);
    return getAvailableMCs().filter(m => !inLeague.has(m.id) && !isLfvBlocked(m.id));
  }

  function replaceLfvCompetitor(absentId, replacementId) {
    const lfv = modState.lfv;
    if (!lfv || lfv.finished) return { error: 'La VFL ya terminó esta temporada.' };
    const idx = (lfv.competitors || []).indexOf(absentId);
    if (idx < 0) return { error: 'Ese freestyler ya no está en la plantilla de la VFL.' };
    if (!replacementId || replacementId === absentId) return { error: 'Elige un freestyler válido como reemplazo.' };
    if (lfv.competitors.includes(replacementId)) return { error: 'Ese freestyler ya compite en la VFL.' };
    if (isLfvBlocked(replacementId)) return { error: 'Ese freestyler descendió la temporada pasada y no puede entrar este año.' };
    const jSet = getJudgeNamesSet();
    const replMc = getMcById(replacementId);
    const absMc = getMcById(absentId);
    if (!replMc || isMcLocked(replMc) || replMc.en_memoria || replMc.onlyManualNational || replMc.solo_eventos_especiales || isJudgeInSet(replMc, jSet)) {
      return { error: `${replMc ? replMc.name : 'Ese MC'} no está disponible para entrar como reemplazo.` };
    }

    // 1. Sustituir en la plantilla activa de la VFL
    if (lfv.contracts && lfv.contracts[absentId] != null) {
      const salary = vflSalary(replMc);
      addMoney(0, salary - lfv.contracts[absentId]);
      delete lfv.contracts[absentId];
      lfv.contracts[replacementId] = salary;
    }
    lfv.competitors[idx] = replacementId;
    lfv.ascUpIds = (lfv.ascUpIds || []).filter(id => id !== absentId);
    modState.lfvQualifiedIds = lfv.competitors.slice();

    // 2. Sustituir en todas las jornadas aún NO jugadas (respetando el historial ya jugado)
    const startJ = lfv.played || 0;
    for (let j = startJ; j < (lfv.rounds || []).length; j++) {
      (lfv.rounds[j] || []).forEach(m => {
        if (!m || m.result) return;
        if (m.a === absentId) m.a = replacementId;
        if (m.b === absentId) m.b = replacementId;
        if (m.actualA === absentId) m.actualA = replacementId;
        if (m.actualB === absentId) m.actualB = replacementId;
      });
      if (lfv.pv && lfv.pv[j] && Array.isArray(lfv.pv[j].items)) {
        lfv.pv[j].items.forEach(it => {
          if (it.a === absentId) { it.a = replacementId; it.aName = replMc.name; }
          if (it.b === absentId) { it.b = replacementId; it.bName = replMc.name; }
        });
      }
    }

    addVfNews(`🔄 Reemplazo oficial en la VFL ${modState.year}: ${replMc.name} ocupa el lugar de ${absMc ? absMc.name : 'Summer'} tras su ausencia.`, 'good');
    saveModState();
    return { ok: true, replacedName: absMc ? absMc.name : 'Summer', replacement: replMc };
  }

  function triggerSummerAbsence(force) {
    const ss = modState.summerState;
    const summer = getMcByName('Summer');
    if (!summer || !ss) return { error: 'Summer no encontrado.' };
    if (!force && (ss.absenceEventUsed || ss.currentlyAbsent)) return { skipped: true };
    const d = modState.day || 0;
    ss.absenceEventUsed = true;
    ss.currentlyAbsent = true;
    const rDur = Math.random();
    if (rDur < 0.45) {
      const addDays = 90 + Math.floor(Math.random() * 90);
      const maxD = daysInYear(modState.year) - 1;
      if (d + addDays <= maxD) {
        ss.returnSeason = modState.seasonNumber;
        ss.returnDay = d + addDays;
      } else {
        ss.returnSeason = modState.seasonNumber + 1;
        ss.returnDay = (d + addDays) - maxD;
      }
      ss.durationLabel = '3 a 6 meses';
    } else if (rDur < 0.80) {
      const addS = Math.random() < 0.5 ? 1 : 2;
      ss.returnSeason = modState.seasonNumber + addS;
      ss.returnDay = 40 + Math.floor(Math.random() * 160);
      ss.durationLabel = addS === 1 ? '1 temporada' : '2 temporadas';
    } else {
      ss.returnSeason = modState.seasonNumber + 3;
      ss.returnDay = 30 + Math.floor(Math.random() * 140);
      ss.durationLabel = '3 temporadas';
    }
    modState.lastRandomEventDay = d;
    purgeSummerFromPendingEvents(summer);
    const inVfl = !!(modState.lfv && !modState.lfv.finished && (modState.lfv.competitors || []).includes(summer.id));
    if (inVfl && modState.gameScope === 'observador') {
      const autoCand = getLfvReplacementCandidates()[0];
      if (autoCand) replaceLfvCompetitor(summer.id, autoCand.id);
    }
    if (force) modState.pendingModal = null;
    setSingleModal({
      tag: 'NOTICIA DE ÚLTIMA HORA · VENEZUELA', icon: '⚠️',
      title: 'SUMMER QUEDA AUSENTE TEMPORALMENTE DE LAS BATALLAS',
      desc: inVfl && modState.gameScope !== 'observador'
        ? 'Por motivos fuera de tarima, Summer queda ausente del circuito venezolano por tiempo indeterminado. Al ser competidor activo de la VFL, deberás elegir su reemplazo para continuar la liga.'
        : 'Por motivos fuera de tarima, Summer queda ausente del circuito venezolano por tiempo indeterminado.',
      leftMc: summer, rightMc: null,
      needsLfvReplacement: inVfl && modState.gameScope !== 'observador',
      metrics: inVfl && modState.gameScope !== 'observador'
        ? [{ text: 'Ausente temporalmente del circuito', positive: false }, { text: 'Requiere elegir reemplazo en la VFL', positive: false }]
        : [{ text: 'Ausente temporalmente del circuito', positive: false }]
    });
    saveModState();
    return { ok: true, inVfl };
  }

  // Eventos en semanas libres del calendario (cooldown 28 días, Summer 8%-12%/temporada, Apache solo eventos especiales)
  function evaluateFreeDayRandomEvent() {
    if (modState.pendingModal) return false;
    const d = modState.day;
    const curMonth = monthOf(modState.year, d);
    const ss = modState.summerState;
    const summer = getMcByName('Summer');

    // Regreso programado de Summer (soporta duración variable de hasta 3 temporadas)
    const summerDueReturn = summer && ss.currentlyAbsent && (
      (ss.returnSeason != null && modState.seasonNumber > ss.returnSeason) ||
      ((ss.returnSeason == null || modState.seasonNumber === ss.returnSeason) && ss.returnDay != null && d >= ss.returnDay)
    );
    if (summerDueReturn) {
      ss.currentlyAbsent = false;
      ss.returnDay = null;
      ss.returnSeason = null;
      ss.returnBoostPending = true;
      applyMcStatDelta(summer, 'hype', 22);
      applyMcStatDelta(summer, 'fama', 5);
      modState.lastRandomEventDay = d;
      setSingleModal({
        tag: 'NOTICIA DE ÚLTIMA HORA · VENEZUELA', icon: '🕊️',
        title: 'Summer está libre y vuelve a las batallas',
        desc: `¡Regreso explosivo tras su ausencia (${ss.durationLabel || 'temporal'})! Summer vuelve al circuito con bonus de Hype y visitas en su primera batalla.`,
        leftMc: summer, rightMc: null,
        metrics: [{ text: '+22 Hype (Pico de regreso)', positive: true }, { text: '+5 Fama', positive: true }, { text: '×1.8 Visitas en su batalla de regreso', positive: true }]
      });
      return true;
    }

    // Chequeo mensual (máx 1 vez por mes, meses 1..9) -> ~9.9% por temporada, solo 1 vez por partida
    // Duración variable: Corta 45% (3-6 meses), Media 35% (1-2 temporadas), Larga 20% (hasta 3 temporadas)
    if (summer && !ss.absenceEventUsed && curMonth >= 1 && curMonth <= 9 && ss.lastCheckedMonth !== curMonth) {
      ss.lastCheckedMonth = curMonth;
      if (Math.random() < 0.0115) {
        triggerSummerAbsence(false);
        return true;
      }
    }

    // 0. Oferta de sede internacional en Venezuela (baja probabilidad anual, máx 1 oferta por temporada)
    if (modState.hostOfferSeason !== modState.seasonNumber && curMonth >= 2 && curMonth <= 8 && modState.hostOfferCheckedMonth !== curMonth) {
      modState.hostOfferCheckedMonth = curMonth;
      if (Math.random() < 0.032) {
        const offer = pick(INTL_HOST_OFFERS);
        modState.hostOfferSeason = modState.seasonNumber;
        modState.lastRandomEventDay = d;
        setSingleModal({
          kind: 'decision_host',
          offer,
          tag: 'OFERTA DE SEDE INTERNACIONAL · VENEZUELA',
          icon: '🌎',
          title: `¿TRAER ${offer.name.toUpperCase()} A VENEZUELA?`,
          desc: offer.desc,
          leftMc: null,
          rightMc: null,
          metrics: [
            { text: `Inversión logística: −${offer.cost.toLocaleString('es-ES')} €`, positive: false },
            { text: `Ingresos estimados: +${offer.income.toLocaleString('es-ES')} €`, positive: true },
            { text: `+${offer.rep} Reputación · +${(offer.views / 1e6).toFixed(1)}M vistas`, positive: true }
          ]
        });
        return true;
      }
    }

    if (d - (modState.lastRandomEventDay || -30) < 28) return false;

    // 1. Cypher anual en Los Dos Caminos (2K) con Apache y/o Big Soto (fuera del pool regular)
    const apache = getMcByName('Apache');
    const bigSoto = getMcByName('Big Soto');
    if (modState.cypher2kSeason !== modState.seasonNumber && (apache || bigSoto) && Math.random() < 0.018) {
      modState.cypher2kSeason = modState.seasonNumber;
      modState.lastRandomEventDay = d;
      const viewsCypher = Math.round(750000 + Math.random() * 650000);
      modState.company.reputation = (modState.company.reputation || 120) + 12;
      const leftStar = apache || bigSoto;
      const rightStar = (apache && bigSoto && Math.random() < 0.65) ? bigSoto : pick(getAvailableMCs().slice(0, 20));
      if (leftStar) applyMcStatDelta(leftStar, 'fama', 3);
      if (rightStar) applyMcStatDelta(rightStar, 'hype', 8);
      setSingleModal({
        tag: 'CYPHER ESPECIAL · LOS DOS CAMINOS (2K)', icon: '🎤',
        title: `CYPHER VIRAL EN LOS DOS CAMINOS CON ${leftStar.name.toUpperCase()}${rightStar ? ' Y ' + rightStar.name.toUpperCase() : ''}`,
        desc: `Evento anual espontáneo en Los Dos Caminos (2K): ${leftStar.name}${rightStar ? ' y ' + rightStar.name : ''} encendieron el micrófono con la escena local (${viewsCypher.toLocaleString('es-ES')} vistas).`,
        leftMc: leftStar, rightMc: rightStar || null,
        metrics: [{ text: '+12 Reputación de escena', positive: true }, { text: `▶ ${viewsCypher.toLocaleString('es-ES')} vistas`, positive: true }, { text: '+8 Hype', positive: true }]
      });
      return true;
    }

    // 1b. Especial anual "Noche de Invitados" en Los Dos Caminos (2K) — cartelera triple fijada desde el anuncio
    if (modState.nocheInvitadosSeason !== modState.seasonNumber && curMonth >= 3 && curMonth <= 9 && Math.random() < 0.016) {
      const jSet = getJudgeNamesSet();
      const locals = getAvailableMCs({ minOverall: 80 });
      const streets = getAvailableMCs().filter(m => m.isStreet);
      const foreignPool = getForeignFmsPool().filter(f => !jSet.has(String(f.name || '').trim().toLowerCase()));
      const m1A = locals[0] || null;
      const m1B = foreignPool.length ? pick(foreignPool.slice(0, 8)) : null;
      const m2A = locals[1] || m1A;
      const m2B = locals[2] || locals[1] || m1A;
      const usedMain = new Set([m1A && m1A.id, m2A && m2A.id, m2B && m2B.id].filter(Boolean));
      const streetPool = streets.filter(m => !usedMain.has(m.id));
      const m3A = streetPool[0] || streets[0] || locals[3] || m1A;
      const m3B = streetPool[1] || streets[1] || locals[4] || m2A;

      if (m1A && m1B) {
        modState.nocheInvitadosSeason = modState.seasonNumber;
        modState.nocheInvitadosReady = true;
        modState.nocheInvitadosCard = [
          { label: 'Estelar Internacional', a: clone(m1A), b: clone(m1B) },
          { label: 'Revancha Clásica', a: clone(m2A), b: clone(m2B) },
          { label: 'Duelo Estilo Street', a: clone(m3A), b: clone(m3B) }
        ];
        modState.lastRandomEventDay = d;
        setSingleModal({
          tag: 'EVENTO ANUAL · LOS DOS CAMINOS (2K)', icon: '🌟',
          title: `NOCHE DE INVITADOS: ${m1A.name.toUpperCase()} VS ${m1B.name.toUpperCase()}`,
          desc: `Cartelera triple confirmada en Los Dos Caminos (2K): (1) ${m1A.name} vs ${m1B.name} (${m1B.country}), (2) ${m2A.name} vs ${m2B.name} y (3) duelo Street ${m3A.name} vs ${m3B.name}.`,
          leftMc: m1A,
          rightMc: m1B,
          metrics: [{ text: 'Cartelera Triple confirmada en Los 2K', positive: true }, { text: '+18 Reputación y ×2 Vistas', positive: true }]
        });
        return true;
      }
    }

    // 2. Podcast El Apartaco con K12
    if (Math.random() < 0.025) {
      const avail = getAvailableMCs();
      if (avail.length) {
        const mc = pick(avail.slice().sort((a, b) => b.overall - a.overall).slice(0, 30));
        applyMcStatDelta(mc, 'hype', 10);
        applyMcStatDelta(mc, 'fama', 2);
        modState.lastRandomEventDay = d;
        setSingleModal({
          tag: 'PODCAST · EL APARTACO CON K12', icon: '🎙️',
          logo: 'src/mods/vfceo/assets/apartaco-logo.png',
          title: `${mc.name.toUpperCase()} HA IDO A EL APARTACO CON K12`,
          desc: `${mc.name} pasó por el micrófono de El Apartaco con K12 dejando anécdotas de plaza y barras que ya son tendencia.`,
          leftMc: mc, rightMc: null,
          metrics: [{ text: '+10 Hype', positive: true }, { text: '+2 Fama', positive: true }]
        });
        return true;
      }
    }

    // 3. Exhibición espontánea en plaza / Los 2K (orgánica en semana libre — guarda la pareja exacta anunciada)
    if (d - (modState.lastExhibitionDay || -40) >= 40 && Math.random() < 0.014) {
      const elite = getAvailableMCs({ minOverall: 83 });
      if (elite.length >= 2) {
        const pair = elite.slice().sort(() => Math.random() - 0.5).slice(0, 2);
        modState.pendingExhibition2k = true;
        modState.pendingExhibition2kPair = [pair[0].id, pair[1].id];
        modState.lastRandomEventDay = d;
        setSingleModal({
          tag: 'EXHIBICIÓN EN PLAZA · LOS DOS CAMINOS (2K)', icon: '🔥',
          title: `SE CONVOCA EXHIBICIÓN EN LOS 2K: ${pair[0].name.toUpperCase()} VS ${pair[1].name.toUpperCase()}`,
          desc: `La calle pide tarima: ${pair[0].name} y ${pair[1].name} están listos para una exhibición en Los Dos Caminos (2K). Disponible en la pestaña Ligas / Circuitos.`,
          leftMc: pair[0], rightMc: pair[1],
          metrics: [{ text: 'Exhibición desbloqueada en Los 2K', positive: true }]
        });
        return true;
      }
    }

    // 4. Noticia internacional silenciosa periódica
    if (d > 20 && d % 38 === 0) {
      const samples = [
        { tag: 'Red Bull España', w: ['Chuty', 'Gazir', 'Mnak', 'Sweet Pain', 'Skone'] },
        { tag: 'Red Bull México', w: ['Aczino', 'Rapder', 'Lobo Estepario', 'Skiper'] },
        { tag: 'Red Bull Argentina', w: ['Larrix', 'Mecha', 'Stuart', 'Papo'] },
        { tag: 'FMS Colombia', w: ['Valles-T', 'Marithea', 'Carpediem', 'Lokillo'] },
        { tag: 'FMS Perú', w: ['Jaze', 'Nekroos', 'Stick', 'Vijay Kesh'] }
      ];
      const s = pick(samples);
      modState.internationalNews.unshift({
        year: modState.year,
        tag: s.tag,
        text: `${fmtDay(modState.year, d)}: ${pick(s.w)} brilló en la última fecha de ${s.tag}.`
      });
      modState.internationalNews = modState.internationalNews.slice(0, 16);
    }

    return false;
  }

  // ---------- Selector de Alcance de Partida (4 Modos) y Auto-simulación en segundo plano ----------
  function isEventUserControlled(key) {
    const scope = modState.gameScope || 'todas';
    if (scope === 'observador') return false;
    // Las Red Bull y FMS Internacional siempre muestran el show con "Simular todo" / "Ver la competencia" como en FMS CEO
    if (String(key || '').startsWith('ve_rb_nat_') || key === 've_intl' || key === 've_fms_intl') return true;
    if (scope === 'todas') return true;
    if (scope === 'solo_lfv') return String(key || '').startsWith('ve_lfv_j');
    if (scope === 'lfv_mainstreams') {
      return String(key || '').startsWith('ve_lfv_j') || key === 've_nocaut' || String(key || '').startsWith('ve_rsg');
    }
    return true;
  }

  function startNewVfGame(scope, customLfvIds, mode) {
    const valid = ['solo_lfv', 'lfv_mainstreams', 'todas', 'observador'].includes(scope) ? scope : 'todas';
    modState = createDefaultModState({ setupDone: true, gameScope: valid });
    const company = modState.company;
    company.mode = valid !== 'observador' && GAME_MODES.some(m => m.id === mode) ? mode : 'sandbox';
    company.money = company.mode === 'sandbox' ? 999999999999 : 250000;
    company.stars = company.mode === 'sandbox' ? 5 : 0;
    if (company.mode !== 'sandbox') company.reputation = 0;
    if (Array.isArray(customLfvIds) && customLfvIds.length === 10) {
      modState.phase = 'pre';
      setLfvRoster(customLfvIds);
      modState.phase = 'live';
    } else if (valid === 'observador') {
      modState.phase = 'live';
      if (modState.lfv) modState.lfv.rosterConfirmed = true;
    } else {
      // Pretemporada idéntica a FMS CEO: empiezas con 0/10 fichados para armar tu LFV y pulsar Iniciar temporada
      modState.phase = 'pre';
      modState.lfv = buildInitialLfvState(modState.mcDatabase, modState.selectedJudgeIds, [], { rosterConfirmed: false });
      modState.lfvQualifiedIds = [];
    }
    const natEv = modState.schedule.find(e => e.key === 've_nacional');
    if (natEv && natEv.isNsap32) {
      addVfNews(`🔥 ¡Edición histórica! No Se Aceptan Pollos ${modState.year} se expande a 32 participantes.`, 'good');
    }
    saveModState();
    syncIntoFmsCore();
    return modState;
  }

  // ---------- Sistema de Fichajes LFV (clon exacto de renderSigning / Pretemporada de FMS CEO) ----------
  function isLfvBlocked(mcId) {
    const lfv = modState.lfv;
    return !!(lfv && Array.isArray(lfv.blocked) && lfv.blocked.includes(mcId));
  }

  function isLfvPromotedFixed(mcId) {
    const lfv = modState.lfv;
    return !!(lfv && Array.isArray(lfv.ascUpIds) && lfv.ascUpIds.includes(mcId));
  }

  function toggleLfvSign(mcId) {
    const lfv = modState.lfv;
    if (!lfv) return { error: 'VFL no inicializada.' };
    if (modState.phase !== 'pre' && lfv.played > 0) {
      return { error: 'Los fichajes se hacen en Pretemporada antes de iniciar la temporada.' };
    }
    const idx = lfv.competitors.indexOf(mcId);
    if (idx >= 0) {
      if (isLfvPromotedFixed(mcId)) {
        return { error: 'Este MC ascendió por el Ranking de Ascenso y tiene plaza fija esta temporada.' };
      }
      lfv.competitors.splice(idx, 1);
      lfv.rosterConfirmed = false;
      saveModState();
      return { signed: false, count: lfv.competitors.length };
    }
    if (lfv.competitors.length >= 10) return { error: 'Ya tienes 10/10 fichados. Libera a uno para fichar a otro.' };
    if (isLfvBlocked(mcId)) return { error: `Descendió la temporada pasada · vuelve en ${modState.year + 1}.` };
    const mc = getMcById(mcId);
    const jSet = getJudgeNamesSet();
    if (mc && mc.retirado) return { error: `${mc.name} está retirado de las batallas y no acepta competir.` };
    if (!mc || isMcLocked(mc) || mc.en_memoria || mc.onlyManualNational || mc.solo_eventos_especiales || isJudgeInSet(mc, jSet)) {
      return { error: `${mc ? mc.name : 'Este MC'} no puede ficharse (jurado, ausente o evento especial).` };
    }
    lfv.competitors.push(mcId);
    if (lfv.competitors.length === 10 && modState.phase === 'live' && lfv.played === 0) {
      lfv.rounds = buildRoundRobin9(lfv.competitors);
      lfv.rosterConfirmed = true;
    }
    saveModState();
    return { signed: true, count: lfv.competitors.length };
  }

  function keepPrevLfvRoster() {
    const lfv = modState.lfv;
    if (!lfv || (modState.phase !== 'pre' && lfv.played > 0)) return { error: 'Solo disponible en Pretemporada.' };
    const fixed = (lfv.ascUpIds || []).filter(id => !isLfvBlocked(id));
    const list = fixed.slice();
    const set = new Set(list);
    const jSet = getJudgeNamesSet();
    (lfv.prevRoster || []).forEach(id => {
      if (list.length >= 10 || set.has(id) || isLfvBlocked(id)) return;
      const mc = getMcById(id);
      if (!mc || isMcLocked(mc) || mc.en_memoria || mc.solo_eventos_especiales || isJudgeInSet(mc, jSet)) return;
      list.push(id); set.add(id);
    });
    lfv.competitors = list;
    saveModState();
    return { competitors: list };
  }

  function releaseAllLfv() {
    const lfv = modState.lfv;
    if (!lfv || (modState.phase !== 'pre' && lfv.played > 0)) return { error: 'Solo disponible en Pretemporada.' };
    // Los ascendidos por Ranking de Ascenso mantienen su plaza fija (como ascUp en FMS CEO)
    lfv.competitors = (lfv.ascUpIds || []).slice();
    lfv.rosterConfirmed = false;
    saveModState();
    return { competitors: lfv.competitors };
  }

  function autofillLfvRoster() {
    const lfv = modState.lfv;
    if (!lfv || (modState.phase !== 'pre' && lfv.played > 0)) return { error: 'Solo disponible en Pretemporada.' };
    const list = lfv.competitors.slice();
    const set = new Set(list);
    const avail = getAvailableMCs();
    for (let i = 0; i < avail.length && list.length < 10; i++) {
      const m = avail[i];
      if (!set.has(m.id) && !isLfvBlocked(m.id)) { list.push(m.id); set.add(m.id); }
    }
    lfv.competitors = list;
    fitRosterToBudget();
    saveModState();
    return { competitors: lfv.competitors };
  }

  // Cambia al más caro por el mejor que quepa hasta que la plantilla se pueda pagar
  function fitRosterToBudget() {
    const lfv = modState.lfv;
    if (isSandbox()) return;
    const fixed = new Set(lfv.ascUpIds || []);
    for (let guard = 0; guard < 20; guard++) {
      const over = getVflPayroll().total - modState.company.money;
      if (over <= 0) return;
      const worst = lfv.competitors.map(getMcById).filter(m => m && !fixed.has(m.id)).sort((x, y) => vflSalary(y) - vflSalary(x))[0];
      if (!worst) return;
      const cheaper = getAvailableMCs().filter(m => !lfv.competitors.includes(m.id) && !isLfvBlocked(m.id) && vflSalary(m) < vflSalary(worst)).sort((x, y) => vflSalary(y) - vflSalary(x));
      const sub = cheaper.find(m => vflSalary(worst) - vflSalary(m) >= over) || cheaper[cheaper.length - 1];
      if (!sub) return;
      lfv.competitors[lfv.competitors.indexOf(worst.id)] = sub.id;
    }
  }

  function computeLfvStyleVariety(ids) {
    const counts = {};
    (ids || []).forEach(id => {
      const mc = getMcById(id);
      const st = (mc && mc.style) || 'Street';
      counts[st] = (counts[st] || 0) + 1;
    });
    const rep = Object.entries(counts).filter(([, v]) => v >= 4).map(([k]) => k);
    const n = Object.keys(counts).length;
    const bonus = rep.length ? 0 : (n >= 5 ? 10 : (n >= 4 ? 6 : 0));
    return { counts, rep, n, bonus };
  }

  // ---------- Staff múltiple VFL: 2 Hosts y 3 DJs en simultáneo ----------
  function getSelectedHosts() {
    const pool = modState.hostsPool || [];
    const ids = Array.isArray(modState.selectedHostIds) && modState.selectedHostIds.length
      ? modState.selectedHostIds
      : (modState.selectedHostId ? [modState.selectedHostId] : ['host_trebor', 'host_proser']);
    const list = ids.map(id => pool.find(h => h.id === id)).filter(Boolean).slice(0, 2);
    return list.length ? list : pool.slice(0, 2);
  }

  function getSelectedDjs() {
    const pool = modState.djsPool || [];
    const ids = Array.isArray(modState.selectedDjIds) && modState.selectedDjIds.length
      ? modState.selectedDjIds
      : (modState.selectedDjId ? [modState.selectedDjId] : ['dj_adk', 'dj_rize_1200', 'dj_joey_hache']);
    const list = ids.map(id => pool.find(d => d.id === id)).filter(Boolean).slice(0, 3);
    return list.length ? list : pool.slice(0, 3);
  }

  function toggleVfHost(id) {
    const pool = modState.hostsPool || [];
    if (!pool.some(h => h.id === id)) return { error: 'Host no encontrado.' };
    modState.selectedHostIds = Array.isArray(modState.selectedHostIds) ? modState.selectedHostIds.slice(0, 2) : [];
    const idx = modState.selectedHostIds.indexOf(id);
    if (idx >= 0) {
      modState.selectedHostIds.splice(idx, 1);
    } else {
      if (modState.selectedHostIds.length >= 2) return { error: 'Ya tienes los 2 hosts de la VFL. Toca uno para quitarlo primero.' };
      modState.selectedHostIds.push(id);
    }
    modState.selectedHostId = modState.selectedHostIds[0] || null;
    saveModState();
    return { selectedHostIds: modState.selectedHostIds.slice() };
  }

  function toggleVfDj(id) {
    const pool = modState.djsPool || [];
    if (!pool.some(d => d.id === id)) return { error: 'DJ no encontrado.' };
    modState.selectedDjIds = Array.isArray(modState.selectedDjIds) ? modState.selectedDjIds.slice(0, 3) : [];
    const idx = modState.selectedDjIds.indexOf(id);
    if (idx >= 0) {
      modState.selectedDjIds.splice(idx, 1);
    } else {
      if (modState.selectedDjIds.length >= 3) return { error: 'Ya tienes los 3 DJs de la VFL. Toca uno para quitarlo primero.' };
      modState.selectedDjIds.push(id);
    }
    modState.selectedDjId = modState.selectedDjIds[0] || null;
    saveModState();
    return { selectedDjIds: modState.selectedDjIds.slice() };
  }

  function getVfVenueMap() {
    // FMS_MAPS está declarado con const en index.html (global lexical scope, no window.FMS_MAPS)
    try { if (typeof FMS_MAPS !== 'undefined' && FMS_MAPS && FMS_MAPS.fms_venezuela) return FMS_MAPS.fms_venezuela; } catch (e) {}
    return (typeof window !== 'undefined' && window.FMS_MAPS && window.FMS_MAPS.fms_venezuela) || null;
  }

  function getVfVenueZone(idOrCity) {
    if (!idOrCity) return null;
    const M = getVfVenueMap();
    if (!M || !Array.isArray(M.r)) return null;
    const low = String(idOrCity).toLowerCase();
    return M.r.find(z => z.id === idOrCity) || M.r.find(z => String(z.c || '').toLowerCase() === low || String(z.n || '').toLowerCase() === low) || null;
  }

  function getLfvVenueName(jornadaIdx) {
    const lfv = modState.lfv;
    if (!lfv || !lfv.venues) return '';
    const v = lfv.venues[jornadaIdx];
    if (!v) return '';
    const z = getVfVenueZone(v);
    return z ? z.c : String(v);
  }

  function setLfvVenue(jornadaIdx, idOrCity) {
    const lfv = modState.lfv;
    if (!lfv || jornadaIdx < 0 || jornadaIdx > 8) return { error: 'Jornada inválida.' };
    if (modState.phase !== 'pre' && jornadaIdx < (lfv.played || 0)) return { error: 'Esa jornada ya se ha jugado.' };
    lfv.venues = lfv.venues || {};
    if (!idOrCity) { delete lfv.venues[jornadaIdx]; saveModState(); return { venues: lfv.venues }; }
    const z = getVfVenueZone(idOrCity);
    const val = z ? z.id : idOrCity;
    if (lfv.venues[jornadaIdx] === val) { delete lfv.venues[jornadaIdx]; saveModState(); return { venues: lfv.venues }; }
    const other = Object.entries(lfv.venues).find(([k, v]) => Number(k) !== jornadaIdx && v === val);
    if (other) return { error: `${z ? z.c : val} ya es la sede de la J${Number(other[0]) + 1}: cada zona solo una vez por temporada.` };
    lfv.venues[jornadaIdx] = val;
    saveModState();
    return { venues: lfv.venues, city: z ? z.c : val };
  }

  function randomLfvVenue(jornadaIdx) {
    const lfv = modState.lfv;
    if (!lfv) return null;
    lfv.venues = lfv.venues || {};
    const M = getVfVenueMap();
    const used = new Set(Object.entries(lfv.venues).filter(([k]) => Number(k) !== jornadaIdx).map(([, v]) => v));
    if (M && Array.isArray(M.r) && M.r.length) {
      const free = M.r.filter(z => !used.has(z.id));
      if (!free.length) return null;
      const top = ['Caracas', 'Maracaibo', 'Valencia', 'Barquisimeto', 'Maracay', 'Barcelona', 'Ciudad Bolívar', 'Mérida', 'Cumaná', 'San Cristóbal', 'Maturín', 'Porlamar'];
      const pref = top.map(c => free.find(z => z.c === c)).filter(Boolean);
      const chosen = pref.length ? pick(pref.slice(0, 5)) : pick(free);
      lfv.venues[jornadaIdx] = chosen.id;
      saveModState();
      return chosen.c;
    }
    const pool = LFV_VE_VENUES.filter(c => !used.has(c));
    if (!pool.length) return null;
    const chosen = pick(pool);
    lfv.venues[jornadaIdx] = chosen;
    saveModState();
    return chosen;
  }

  function randomAllLfvVenues() {
    const lfv = modState.lfv;
    if (!lfv) return {};
    const from = modState.phase === 'pre' ? 0 : (lfv.played || 0);
    lfv.venues = lfv.venues || {};
    for (let i = from; i < 9; i++) delete lfv.venues[i];
    for (let i = from; i < 9; i++) randomLfvVenue(i);
    saveModState();
    return lfv.venues;
  }

  function buildVfSocialTweets(kind, items, meta) {
    let rawTw = [];
    try { if (typeof TWITTEROS !== 'undefined' && Array.isArray(TWITTEROS)) rawTw = TWITTEROS; } catch (e) {}
    if (!rawTw.length && typeof window !== 'undefined' && Array.isArray(window.TWITTEROS)) rawTw = window.TWITTEROS;
    let exImg = null;
    try { if (typeof EXTRA_IMG !== 'undefined' && EXTRA_IMG) exImg = EXTRA_IMG; } catch (e) {}
    if (!exImg && typeof window !== 'undefined' && window.EXTRA_IMG) exImg = window.EXTRA_IMG;
    const veAccs = rawTw.filter(t => !t.special && (t.country === 'Venezuela' || t.country === 'Colombia' || t.country === 'España' || t.country === 'Argentina'));
    const fallbackAccs = [
      { handle: '2BravoCharlie', name: 'BravoCharlie 🇻🇪', country: 'Venezuela', verified: false },
      { handle: 'Mcflyxfree', name: 'Alfredo', country: 'Venezuela', verified: false },
      { handle: 'jxandi_vz', name: 'Jxandi', country: 'Venezuela', verified: false },
      { handle: 'VFL_Oficial', name: 'VFL Venezuela', country: 'Venezuela', verified: true },
      { handle: 'ZonaFreeVE', name: 'Zona Freestyle VE', country: 'Venezuela', verified: false },
      { handle: 'BarrioYMicro', name: 'Barrio & Micrófono', country: 'Venezuela', verified: false }
    ];
    const accPool = (veAccs.length ? veAccs : fallbackAccs).slice().sort(() => Math.random() - 0.5);
    const pickAcc = idx => {
      const a = accPool[idx % accPool.length] || fallbackAccs[0];
      const img = (exImg && a.img && exImg[a.img]) ? exImg[a.img] : null;
      return { h: a.handle, n: a.name, c: a.country || 'Venezuela', v: !!a.verified, img };
    };
    const tweets = [];
    if (kind === 'lineup') {
      const mcs = items.map(id => getMcById(id)).filter(Boolean);
      const templates = [
        m => `Con ${m.name} en la VFL ${modState.year} ya sé qué liga me voy a ver 🔥`,
        m => `${m.name} puede ser la revelación de esta VFL o pasar sin pena ni gloria`,
        m => `Solo por ${m.name} me engancho con VFL Venezuela este año 🇻🇪`,
        m => `Qué cartelazo están armando en la VFL, ver a ${m.name} fecha tras fecha va a ser cine`,
        m => `${m.name} en formato corto va a dar puro espectáculo`
      ];
      mcs.slice(0, 6).forEach((m, i) => {
        const a = pickAcc(i);
        tweets.push(Object.assign({}, a, {
          text: templates[i % templates.length](m),
          at: Math.min(items.length - 1, i * 2),
          likes: Math.round(120 + Math.random() * 2400),
          rts: Math.round(15 + Math.random() * 280),
          cm: Math.round(6 + Math.random() * 65)
        }));
      });
      if (mcs[0]) {
        tweets.push({
          h: mcs[0].name.toLowerCase().replace(/[^a-z0-9]/g, ''),
          n: mcs[0].name,
          c: 'Venezuela',
          v: true,
          img: getMcAvatarSrc(mcs[0]),
          text: `A demostrar por qué estoy aquí, pana. Nos vemos en la VFL ${modState.year} 🇻🇪🔥`,
          at: Math.min(items.length - 1, 5),
          likes: Math.round(900 + Math.random() * 3200),
          rts: Math.round(110 + Math.random() * 420),
          cm: Math.round(40 + Math.random() * 140)
        });
      }
      const sv = computeLfvStyleVariety(items);
      const avg = mcs.length ? mcs.reduce((s, m) => s + (m.overall || 75), 0) / mcs.length : 80;
      const delta = Math.max(-4, Math.min(12, Math.round((avg - 77) * 0.65) + (sv.rep.length ? -6 : Math.round(sv.bonus / 2))));
      return { order: items.slice(), tweets, delta, shown: false };
    }
    // kind === 'pairs'
    const jNum = (meta && meta.jNum) || 1;
    const city = (meta && meta.city) || 'Venezuela';
    const pairTpl = [
      (a, b) => `${a} contra ${b}, la batalla que justifica pagar la entrada en ${city} 🔥`,
      (a, b) => `Ojo con ${a} vs ${b} en la J${jNum} de VFL, puede ser la mejor de la fecha`,
      (a, b) => `¿Quién pidió un ${a} vs ${b}? Se vienen barras pesadas en #VFLJ${jNum}`,
      (a, b) => `Puro choque de estilos entre ${a} y ${b}, pinta a réplica segura`
    ];
    items.forEach((it, i) => {
      const a = pickAcc(i);
      const txt = it.ex
        ? `Showcase ${it.aName} vs ${it.bName} en la J${jNum}: puro espectáculo 🎵🔥`
        : pairTpl[i % pairTpl.length](it.aName, it.bName);
      tweets.push(Object.assign({}, a, {
        text: txt,
        at: i,
        likes: Math.round(90 + Math.random() * 1800),
        rts: Math.round(10 + Math.random() * 220),
        cm: Math.round(5 + Math.random() * 55)
      }));
    });
    const delta = Math.max(1, Math.min(8, Math.round(2 + Math.random() * 5)));
    return { items, tweets, delta, city, shown: false };
  }

  function setLfvManual(val) {
    const lfv = modState.lfv;
    if (!lfv) return;
    lfv.manual = !!val;
    saveModState();
  }

  function unconfirmLfvRound(jornadaIdx) {
    const lfv = modState.lfv;
    if (!lfv || jornadaIdx !== lfv.played) return { error: 'Solo puedes cambiar los cruces de la próxima jornada pendiente.' };
    lfv.confirmed = lfv.confirmed || {};
    delete lfv.confirmed[jornadaIdx];
    saveModState();
    return { ok: true };
  }

  function confirmStartVfSeason() {
    const lfv = modState.lfv;
    if (!lfv) return { error: 'VFL no inicializada.' };
    const hosts = getSelectedHosts();
    const djs = getSelectedDjs();
    if (hosts.length < 2) {
      return { error: `Te faltan ${2 - hosts.length} host${2 - hosts.length === 1 ? '' : 's'} para la VFL (2/2 obligatorio).` };
    }
    if (djs.length < 3) {
      return { error: `Te faltan ${3 - djs.length} DJ${3 - djs.length === 1 ? '' : 's'} para la VFL (3/3 obligatorio).` };
    }
    if (lfv.competitors.length !== 10) {
      return { error: `Te faltan ${10 - lfv.competitors.length} fichajes para completar los 10 competidores de la VFL.` };
    }
    const payroll = getVflPayroll();
    if (!isSandbox() && payroll.total > modState.company.money) {
      if (modState.company.money < minVflPayroll()) {
        modState.company.lost = modState.year;
        saveModState();
        return { bankrupt: true, error: 'No te llega ni para la plantilla más barata: bancarrota.' };
      }
      return { error: `No te llega: la plantilla y el equipo cuestan ${euros(payroll.total)} y tienes ${euros(modState.company.money)}.` };
    }
    addMoney(0, payroll.total);
    lfv.contracts = {};
    lfv.competitors.forEach(id => { lfv.contracts[id] = vflSalary(getMcById(id)); });
    // Completar sedes faltantes automáticamente al arrancar la temporada (igual que FMS CEO)
    lfv.venues = lfv.venues || {};
    for (let i = 0; i < 9; i++) {
      if (!lfv.venues[i]) randomLfvVenue(i);
    }
    lfv.rounds = buildRoundRobin9(lfv.competitors);
    lfv.customPaired = {};
    lfv.confirmed = {};
    lfv.pv = {};
    lfv.lu = buildVfSocialTweets('lineup', lfv.competitors, {});
    lfv.hype = clamp((lfv.hype || 65) + (lfv.lu.delta || 0), 10, 99);
    lfv.rosterConfirmed = true;
    modState.lfvQualifiedIds = lfv.competitors.slice();
    modState.phase = 'live';
    modState.day = 0;
    modState.calMonth = 0;
    addVfNews(`📣 Revelación del line up de VFL ${modState.year}: la comunidad reacciona (${lfv.lu.delta >= 0 ? '+' : ''}${lfv.lu.delta} de hype).`, lfv.lu.delta >= 0 ? 'good' : 'info');
    saveModState();
    return { ok: true, lu: lfv.lu };
  }

  // ---------- Economía: reglas de FMS CEO aplicadas a la VFL ----------
  const GAME_MODES = [
    { id: 'sandbox', title: 'Sandbox', desc: 'Dinero infinito y 5 estrellas. Sin bancarrota.' },
    { id: 'empresario', title: 'Empresario', desc: '250.000 € y sin estrellas. Si cierras en negativo, bancarrota.' },
    { id: 'pandemia', title: 'Pandemia', desc: 'Sin taquilla: solo visitas y patrocinadores. Las estrellas se ganan.' }
  ];
  const SPEAKER_COST = 1600, DJ_COST = 1800, JUDGE_COST = 1000, VFL_JORNADAS = 9;
  const euros = n => Math.round(n).toLocaleString('es-ES') + ' €';
  const round100 = n => Math.round(n / 100) * 100;
  // Las tablas de marcas, streamers y jurados viven en el juego base como globales de script
  const baseGlobal = read => { try { return read(); } catch (e) { return null; } };

  function ecoMode() { return modState.company.mode || 'sandbox'; }
  function isSandbox() { return ecoMode() === 'sandbox'; }
  function ecoStars() { return isSandbox() ? 5 : (modState.company.stars || 0); }
  function ecoK() { return ecoMode() === 'empresario' ? 0.9 : 1; }

  function addMoney(income, expense) {
    const c = modState.company;
    c.income = (c.income || 0) + income;
    c.expenses = (c.expenses || 0) + expense;
    if (!isSandbox()) c.money = (c.money || 0) + income - expense;
  }

  function sponsorBrands() { return baseGlobal(() => SPONSOR_BRANDS) || []; }
  function sponsorEffect(name) {
    const e = (baseGlobal(() => SPONSOR_FX) || {})[name];
    return e && (!e.only || e.only === 'fms_venezuela') ? e : null;
  }
  function sponsorSlotLimit() { return isSandbox() || (modState.seasonNumber || 1) > 1 ? 3 : 1; }
  function getSponsorState() {
    const c = modState.company;
    if (!c.sponsors) c.sponsors = [null, null, null];
    if (!c.sponsorPool) { c.sponsorPool = []; addSponsorOffers(3); }
    return { slots: c.sponsors, pool: c.sponsorPool, limit: sponsorSlotLimit() };
  }
  function addSponsorOffers(n) {
    const c = modState.company;
    const used = new Set(c.sponsorPool.concat(c.sponsors || []).filter(Boolean).map(x => x.name));
    const stars = ecoStars(), pand = ecoMode() === 'pandemia';
    const free = sponsorBrands().filter(([name]) => !used.has(name)
      && !(pand && ['ticket', 'weekday'].includes((sponsorEffect(name) || {}).fx))
      && !(name === 'Playz' && stars < 1 && !pand) && !(name === 'RQ' && stars < 1)).sort(() => Math.random() - 0.5);
    free.slice(0, n).forEach(([name, cat, bg, fg]) => {
      const mult = (sponsorEffect(name) || {}).mult || 1;
      const amount = name === 'Playz'
        ? round100(3900 * (1 + 0.35 * stars) * (pand ? 1.2 : 1) * ecoK())
        : round100((1000 + Math.random() * 1800) * (1 + 0.35 * stars) * mult * (pand ? 1.2 : 1) * ecoK());
      c.sponsorPool.push({ id: 'sp_' + name.replace(/\W+/g, ''), name, cat, bg, fg, amount });
    });
  }
  function getSponsorText(name) { return (sponsorEffect(name) || {}).txt || ''; }
  function spFxVal(fx) {
    const def = baseGlobal(() => FX_DEF) || {};
    return (modState.company.sponsors || []).slice(0, sponsorSlotLimit()).reduce((v, x) => {
      const e = x && sponsorEffect(x.name);
      return e && e.fx === fx ? Math.max(v, e.v != null ? e.v : def[fx] || 0) : v;
    }, 0);
  }
  function assignSponsor(slot, id) {
    const sp = getSponsorState();
    if (modState.phase !== 'pre') return { error: 'Los patrocinadores solo se colocan antes de empezar la temporada.' };
    if (slot >= sp.limit) return { error: 'En la primera temporada solo tienes 1 hueco de patrocinio.' };
    const idx = sp.pool.findIndex(x => x.id === id);
    if (id && idx < 0) return { error: 'Esa oferta ya no está.' };
    const offer = id ? sp.pool[idx] : null;
    const clash = offer && sp.slots.find((x, i) => x && i !== slot && x.cat === offer.cat);
    if (clash) return { error: `No es compatible con ${clash.name}: mismo sector.` };
    if (offer) sp.pool.splice(idx, 1);
    if (sp.slots[slot]) sp.pool.push(sp.slots[slot]);
    sp.slots[slot] = offer;
    saveModState();
    return { ok: true };
  }

  function vflSalary(mc) {
    const v = 0.6 * (mc.overall || 70) + 0.4 * (mc.reputation || 60);
    const base = round100(Math.min(70000, (600 + Math.pow(Math.max(0, v - 35) / 60, 2.3) * 32000) * (mc.isLegend ? 1.5 : 1) * 0.9));
    return round100(Math.min(70000, base * (1 + 0.15 * ecoStars())) * (1 - spFxVal('salary')));
  }
  function judgeCost(judge) {
    const known = (baseGlobal(() => JUDGES) || []).find(j => j.name === judge.name);
    return known && known.cost != null ? known.cost : JUDGE_COST;
  }
  function getVflPayroll() {
    const talent = (modState.lfv.competitors || []).map(getMcById).filter(Boolean).reduce((a, m) => a + vflSalary(m), 0);
    const staff = getSelectedHosts().reduce((a, h) => a + (h.cost || SPEAKER_COST), 0)
      + getSelectedDjs().reduce((a, d) => a + (d.cost || DJ_COST), 0)
      + getLfvFiveJudges().reduce((a, j) => a + judgeCost(j), 0);
    return { talent, staff, total: talent + staff };
  }

  // La plantilla más barata que se puede montar, contando a los ascendidos con plaza fija y el equipo
  function minVflPayroll() {
    const fixed = (modState.lfv.ascUpIds || []).map(getMcById).filter(Boolean);
    const fixedIds = new Set(fixed.map(m => m.id));
    const rest = getAvailableMCs().filter(m => !fixedIds.has(m.id) && !isLfvBlocked(m.id)).map(vflSalary).sort((a, b) => a - b).slice(0, 10 - fixed.length);
    return rest.concat(fixed.map(vflSalary)).reduce((a, b) => a + b, 0) + getVflPayroll().staff;
  }

  function isWeekend(year, day) { const d = new Date(year, 0, 1 + day).getDay(); return d === 0 || d === 5 || d === 6; }

  function settleVflJornada(round, ev, silent) {
    const lfv = modState.lfv, c = modState.company;
    const viewMult = (1 + spFxVal('views')) * (spFxVal('nivel') ? 1.03 : 1) * (spFxVal('playz') ? 0.7 : 1) * (spFxVal('rq') ? 0.9 : 1);
    round.forEach(m => { m.views = Math.round((m.views || 0) * viewMult); });
    const views = round.reduce((a, m) => a + m.views, 0);
    const squad = lfv.competitors.map(getMcById).filter(Boolean);
    const avgFame = squad.reduce((a, m) => a + (m.reputation || 60), 0) / Math.max(1, squad.length);
    const weekday = ev && !isWeekend(modState.year, ev.day) && !spFxVal('weekday') ? 0.7 : 1;
    const ticket = ecoMode() === 'pandemia' ? 0 : Math.round((5000 + avgFame * 110) * (0.35 + (lfv.hype || 65) / 70) * (1 + 0.06 * ecoStars()) * weekday * 1.8 * ecoK() * (1 + spFxVal('ticket')));
    const viewsMoney = Math.round(views * 0.006 * ecoK());
    const sponsors = (c.sponsors || []).slice(0, sponsorSlotLimit()).reduce((a, x) => a + (x ? x.amount : 0), 0);
    const production = Math.round((7600 + 1000 * ecoStars()) * (1 - spFxVal('prod')) * (ecoMode() === 'pandemia' ? 0.66 : 1));
    addMoney(ticket + viewsMoney + sponsors, production);
    c.reputation = (c.reputation || 0) + spFxVal('rep');
    squad.forEach(m => { if (spFxVal('hype')) applyMcStatDelta(m, 'hype', spFxVal('hype')); });
    const mvp = (lfv.mvps[lfv.played - 1] || {}).mcId;
    if (mvp && spFxVal('mvp')) { applyMcStatDelta(getMcById(mvp), 'fama', 2); applyMcStatDelta(getMcById(mvp), 'hype', 4); }
    lfv.finance = { jornada: lfv.played, ticket, viewsMoney, sponsors, production };
    addVfNews(`💶 VFL J${lfv.played}: taquilla ${euros(ticket)} · visitas ${euros(viewsMoney)} · patrocinio ${euros(sponsors)} · producción −${euros(production)}.`, 'info');
    streamerTalk(views, squad, silent);
  }

  // En la VFL opina cualquiera; Gavyria, además, opina del resto de competencias (que no dan dinero por visitas)
  function streamerTalk(views, squad, silent, event) {
    const streamers = baseGlobal(() => STREAMERS) || {};
    const who = event ? streamers.gavyria : pick(Object.values(streamers));
    if (!who) return;
    const label = event || `la J${modState.lfv.played}`;
    const good = Math.random() < Math.min(0.95, (who.pGood || 0.5) + spFxVal('stream'));
    const loss = spFxVal('shield') ? 0.05 : 0.1;
    squad.forEach(m => applyMcStatDelta(m, 'hype', good ? Math.round(Math.max((m.hype || 0) * 0.1, 2)) : -Math.round((m.hype || 0) * loss)));
    const extra = good && !event ? Math.round(views * 0.1 * 0.006 * ecoK()) : 0;
    if (extra) addMoney(extra, 0);
    const title = `📺 ${who.name} habló ${good ? 'bien' : 'mal'} de ${label}`;
    const whom = event ? 'a los participantes' : 'a toda la plantilla';
    const desc = good
      ? `${event ? '' : `+10% de visitas (+${euros(extra)}) y `}+10% de hype ${whom}.`
      : `−${Math.round(loss * 100)}% de hype ${whom}.`;
    addVfNews(`${title}: ${desc}`, good ? 'good' : 'bad');
    if (silent) return;
    const photo = baseGlobal(() => streamerPhoto(who));
    (modState.viralQueue || (modState.viralQueue = [])).push({ tag: 'Streamers', title, desc, leftMc: { name: who.name, photo: photo || null } });
  }

  // Devuelve true si la empresa quiebra al cerrar la temporada
  function closeSeasonEconomy() {
    const c = modState.company;
    if (isSandbox()) return false;
    if (c.money < 0 || c.money < minVflPayroll()) { c.lost = modState.year; return true; }
    const before = c.stars || 0;
    let next = before + 1;
    if (ecoMode() === 'pandemia') {
      const net = (c.income || 0) - (c.expenses || 0), spent = c.expenses || 0;
      if (net < -0.75 * spent) next = before - 1;
      else if (net < -0.4 * spent || (modState.lfv.hype || 0) < 70) next = before;
    }
    c.stars = clamp(next, 0, 5);
    if (c.stars > before) { getSponsorState(); addSponsorOffers(3 + c.stars); }
    return false;
  }

  function setVom(on) { modState.company.vom = !!on; saveModState(); }

  // El 8º de la tabla se juega la plaza contra el 3º del Ranking de Ascenso (los dos primeros ya suben)
  function playVidaOMuerte(standings, ascRank) {
    if (!modState.company.vom || standings.length < 10 || !ascRank[2]) return null;
    const holder = getMcById(standings[7].id), challenger = ascRank[2].mc;
    const match = { a: holder.id, b: challenger.id };
    simulateLfvMatch(match, getLfvFiveJudges());
    const won = match.result.winner === challenger.id;
    const winner = won ? challenger : holder, loser = won ? holder : challenger;
    const desc = `${winner.name} gana a ${loser.name} y ${won ? 'entra en la VFL' : 'se queda en la VFL'}.`;
    addVfNews(`⚔️ Vida o muerte: ${desc}`, 'good');
    (modState.viralQueue || (modState.viralQueue = [])).push({ tag: 'Vida o muerte', title: '⚔️ VIDA O MUERTE', desc, leftMc: holder, rightMc: challenger });
    return { outId: loser.id, inId: winner.id };
  }

  function simulateVfToYearEnd() {
    if (modState.phase !== 'live') return { error: 'Primero empieza la temporada.' };
    let played = 0;
    for (let guard = 0; guard < 80; guard++) {
      const ev = modState.schedule.find(e => !e.played);
      if (!ev) break;
      modState.day = Math.max(modState.day, ev.day);
      autoSimulateScheduledEvent(ev);
      if (!ev.played) return { error: `No se pudo simular ${ev.name}. Juégalo a mano.`, played };
      played++;
    }
    modState.phase = 'done';
    modState.pendingModal = null;
    modState.viralQueue = [];
    modState.chinazoPending = null;
    saveModState();
    return { played };
  }

  function buildVfChampionTweets(mcId, liga) {
    const mc = getMcById(mcId) || { name: mcId };
    const fan = baseGlobal(() => TWC.la.fan.concat(TWC.la.neu)) || [];
    const official = baseGlobal(() => TWC_OFF.la) || [];
    const accounts = (baseGlobal(() => TWITTEROS) || []).filter(t => !t.special).sort(() => Math.random() - 0.5);
    const vars = { n: mc.name, liga, cw: 'campeón', CW: 'CAMPEÓN', campeon: 'campeón', y: modState.year, t: 1, k: 1 };
    const fill = t => t.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    const texts = [pick(official)].concat(fan.slice().sort(() => Math.random() - 0.5).slice(0, 6)).filter(Boolean);
    return texts.map((t, i) => {
      const a = accounts[i] || { handle: 'VFL_Oficial', name: 'VFL Venezuela' };
      return { h: a.handle, n: a.name, v: !!a.verified, img: null, text: fill(t), likes: Math.round(120 + Math.random() * 4000), rts: Math.round(15 + Math.random() * 500), cm: Math.round(6 + Math.random() * 90) };
    });
  }

  // ---------- Ranking de Ascenso real (clonado de ascAdd / ascAwardKO / ascRanking de FMS CEO) ----------
  const ASC_TABLE_UNDER = [2500, 1750, 1500, 1000]; // Final, Semis, Cuartos, Octavos (desde el final)
  const ASC_TABLE_NAT = [3000, 2000, 1500, 1500];

  function awardAscensoFromBracket(bracket, kind) {
    if (!bracket || !Array.isArray(bracket.rounds)) return {};
    const lfvSet = new Set((modState.lfv && modState.lfv.competitors) || []);
    const blockedSet = new Set((modState.lfv && modState.lfv.blocked) || []);
    const jSet = getJudgeNamesSet();
    modState.plazaRanking = modState.plazaRanking || {};
    const gain = {};
    const add = (mc, pts) => {
      if (!mc || !mc.id || !pts || mc.isForeign) return;
      const real = getMcById(mc.id);
      if (!real || lfvSet.has(real.id) || blockedSet.has(real.id) || isMcLocked(real) || real.en_memoria || real.solo_eventos_especiales || isJudgeInSet(real, jSet)) return;
      modState.plazaRanking[real.id] = (modState.plazaRanking[real.id] || 0) + pts;
      gain[real.id] = (gain[real.id] || 0) + pts;
    };
    const table = kind === 've_nacional' ? ASC_TABLE_NAT : ASC_TABLE_UNDER;
    const n = bracket.rounds.length;
    if (kind === 've_nacional' && bracket.rounds[0]) {
      bracket.rounds[0].matches.forEach(m => { add(m.a, 500); add(m.b, 500); });
    }
    bracket.rounds.forEach((st, ri) => {
      const fromEnd = n - 1 - ri;
      const p = table[fromEnd] || 0;
      if (!p) return;
      (st.matches || []).forEach(m => { if (m && m.winner) add(m.winner, p); });
    });
    if (bracket.third) add(bracket.third, 500);
    return gain;
  }

  function getAscensoRanking() {
    const lfvSet = new Set((modState.lfv && modState.lfv.competitors) || []);
    const blockedSet = new Set((modState.lfv && modState.lfv.blocked) || []);
    const jSet = getJudgeNamesSet();
    const P = modState.plazaRanking || {};
    return Object.keys(P)
      .map(id => ({ id, mc: getMcById(id), pts: P[id] || 0 }))
      .filter(r => r.mc && r.pts > 0 && !lfvSet.has(r.id) && !blockedSet.has(r.id) && !isMcLocked(r.mc) && !r.mc.en_memoria && !r.mc.solo_eventos_especiales && !isJudgeInSet(r.mc, jSet))
      .sort((a, b) => (b.pts - a.pts) || ((b.mc.overall || 0) - (a.mc.overall || 0)));
  }

  // Fichajes propios de la LFV (10 competidores, editable antes de iniciar la Jornada 1 de cada temporada)
  function setLfvRoster(mcIds) {
    const lfv = modState.lfv;
    if (!lfv) return { error: 'VFL no inicializada.' };
    if (lfv.played > 0) return { error: 'La temporada de la VFL ya comenzó. Podrás fichar de nuevo en Pretemporada.' };
    const unique = Array.from(new Set(mcIds || []));
    if (unique.length !== 10) return { error: `Debes elegir exactamente 10 freestylers (llevas ${unique.length}).` };
    const jSet = getJudgeNamesSet();
    for (let i = 0; i < unique.length; i++) {
      const mc = getMcById(unique[i]);
      if (!mc || isMcLocked(mc) || isLfvBlocked(mc.id) || mc.en_memoria || mc.solo_eventos_especiales || isJudgeInSet(mc, jSet)) {
        return { error: `${mc ? mc.name : 'Un MC seleccionado'} no está disponible para fichar (descendido, jurado, ausente o evento especial).` };
      }
    }
    lfv.competitors = unique;
    lfv.rounds = buildRoundRobin9(unique);
    lfv.customPaired = {};
    lfv.rosterConfirmed = true;
    modState.lfvQualifiedIds = unique.slice();
    addVfNews(`📋 Plantel oficial de la VFL ${modState.year} cerrado con tus 10 fichajes.`, 'good');
    saveModState();
    return { competitors: unique, rounds: lfv.rounds };
  }

  function lfvPairKey(a, b) {
    return a < b ? (a + '|' + b) : (b + '|' + a);
  }

  function getLfvUsedPairs(beforeJornadaIdx) {
    const lfv = modState.lfv;
    const used = new Set();
    if (!lfv || !Array.isArray(lfv.rounds)) return used;
    for (let j = 0; j < beforeJornadaIdx && j < lfv.rounds.length; j++) {
      (lfv.rounds[j] || []).forEach(m => {
        if (m && m.a && m.b) used.add(lfvPairKey(m.a, m.b));
      });
    }
    return used;
  }

  // Cinco cruces que respetan `fixed` con `repeats` repetidos como mucho; con roundsAfter dejan sitio a las jornadas que quedan
  function findLfvRound(comps, used, roundsAfter, fixed, repeats = 0) {
    const cost = (a, b) => (used.has(lfvPairKey(a, b)) ? 1 : 0);
    let left = fixed.reduce((n, [a, b]) => n - cost(a, b), repeats);
    if (left < 0) return null;
    const pairs = fixed.slice();
    const taken = new Set(fixed.flat());
    const search = rem => {
      if (!rem.length) {
        if (roundsAfter == null) return true;
        const next = new Set(used);
        pairs.forEach(([a, b]) => next.add(lfvPairKey(a, b)));
        // Con 5 o más rivales libres por cabeza (10 MCs) el calendario siempre se puede terminar
        return roundsAfter <= 0 || roundsAfter >= 5 || !!findLfvRound(comps, next, roundsAfter - 1, []);
      }
      const first = rem[0];
      for (let i = 1; i < rem.length; i++) {
        const c = cost(first, rem[i]);
        if (c > left) continue;
        left -= c;
        pairs.push([first, rem[i]]);
        if (search(rem.slice(1, i).concat(rem.slice(i + 1)))) return true;
        pairs.pop();
        left += c;
      }
      return false;
    };
    return search(comps.filter(id => !taken.has(id))) ? pairs : null;
  }

  // Si la temporada ya no se puede cerrar sin repetir, se relaja primero el futuro y luego se repite lo mínimo
  function getLfvRoundRules(jornadaIdx) {
    const comps = (modState.lfv.competitors || []).slice(0, 10);
    const used = getLfvUsedPairs(jornadaIdx);
    let after = modState.lfv.rounds.length - jornadaIdx - 1;
    let repeats = 0;
    if (!findLfvRound(comps, used, after, [])) {
      after = null;
      while (repeats < 5 && !findLfvRound(comps, used, after, [], repeats)) repeats++;
    }
    return { comps, used, after, repeats };
  }

  function completeLfvRound(jornadaIdx, fixed) {
    const { comps, used, after, repeats } = getLfvRoundRules(jornadaIdx);
    return findLfvRound(comps.sort(() => Math.random() - 0.5), used, after, fixed || [], repeats);
  }

  function buildValidLfvRound(jornadaIdx) {
    return (completeLfvRound(jornadaIdx) || []).map(([a, b]) => ({ a, b, result: null, d: null, views: 0 }));
  }

  function setLfvRoundPairings(jornadaIdx, pairs) {
    const lfv = modState.lfv;
    if (!lfv) return { error: 'VFL no inicializada.' };
    if (lfv.finished || jornadaIdx !== lfv.played) {
      return { error: 'Solo puedes armar los cruces de la próxima jornada pendiente (sin adelantarte en el calendario).' };
    }
    if (!Array.isArray(pairs) || pairs.length !== 5) {
      return { error: 'Debes completar los 5 cruces de la jornada.' };
    }
    const compSet = new Set(lfv.competitors || []);
    const seenMcs = new Set();
    const rules = getLfvRoundRules(jornadaIdx);
    const clean = [];
    for (let i = 0; i < pairs.length; i++) {
      const p = pairs[i] || {};
      const a = p.a, b = p.b;
      if (!a || !b || a === b) return { error: `El cruce #${i + 1} debe tener dos freestylers distintos.` };
      if (!compSet.has(a) || !compSet.has(b)) return { error: 'Solo puedes cruzar freestylers fichados en la VFL.' };
      if (seenMcs.has(a) || seenMcs.has(b)) return { error: 'Un mismo freestyler no puede batallar dos veces en la misma jornada.' };
      if (!rules.repeats && rules.used.has(lfvPairKey(a, b))) {
        const mcA = getMcById(a), mcB = getMcById(b);
        return { error: `${mcA ? mcA.name : a} vs ${mcB ? mcB.name : b} ya se enfrentaron en una jornada anterior.` };
      }
      seenMcs.add(a); seenMcs.add(b);
      clean.push({ a, b, result: null, d: null, views: 0 });
    }
    if (!completeLfvRound(jornadaIdx, clean.map(m => [m.a, m.b]))) {
      return { error: 'Con estos cruces quedaría una jornada sin rivales posibles. Cambia alguno.' };
    }
    lfv.rounds[jornadaIdx] = clean;
    lfv.customPaired = lfv.customPaired || {};
    lfv.customPaired[jornadaIdx] = true;
    lfv.confirmed = lfv.confirmed || {};
    lfv.confirmed[jornadaIdx] = true;
    const pvItems = clean.map(m => {
      const mA = getMcById(m.a), mB = getMcById(m.b);
      return { a: m.a, b: m.b, aName: mA ? mA.name : '', bName: mB ? mB.name : '', ex: false };
    });
    const shw = (modState.lfvShowcases || []).find(s => s.year === modState.year && s.jornada === (jornadaIdx + 1));
    if (shw) pvItems.unshift({ a: null, b: null, aName: shw.artistA, bName: shw.artistB, ex: true });
    lfv.pv = lfv.pv || {};
    lfv.pv[jornadaIdx] = buildVfSocialTweets('pairs', pvItems, { jNum: jornadaIdx + 1, city: getLfvVenueName(jornadaIdx) });
    lfv.hype = clamp((lfv.hype || 65) + (lfv.pv[jornadaIdx].delta || 0), 10, 99);
    addVfNews(`📣 Oficiales los cruces de la J${jornadaIdx + 1} de VFL (${lfv.pv[jornadaIdx].delta >= 0 ? '+' : ''}${lfv.pv[jornadaIdx].delta} de hype).`, 'good');
    saveModState();
    return { jornadaIdx, round: clean, pv: lfv.pv[jornadaIdx] };
  }

  function autoFillLfvRoundPairings(jornadaIdx) {
    const lfv = modState.lfv;
    if (!lfv || lfv.finished || jornadaIdx !== lfv.played) {
      return { error: 'Solo puedes generar los cruces de la próxima jornada pendiente.' };
    }
    const round = buildValidLfvRound(jornadaIdx);
    lfv.rounds[jornadaIdx] = round;
    lfv.customPaired = lfv.customPaired || {};
    lfv.customPaired[jornadaIdx] = true;
    saveModState();
    return { jornadaIdx, round };
  }

  function hardResetAllProgress() {
    liveShow = null;
    // Sin company, el autoguardado de FMS al salir no vuelve a escribir la partida borrada
    const fms = getFmsState();
    if (fms) fms.company = null;
    try {
      if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
        localStorage.clear();
      }
    } catch (e) {}
    modState = createDefaultModState({ setupDone: false });
    return modState;
  }

  // ---------- Motor Nativo LFV (Formato Corto FMS: 4 rondas, escala 1–10 en medios puntos) ----------
  function computeLfvStandings() {
    const lfv = modState.lfv;
    if (!lfv) return [];
    const map = {};
    lfv.competitors.forEach(id => {
      map[id] = { id, pj: 0, v: 0, vr: 0, dr: 0, d: 0, ptb: 0, pts: 0 };
    });
    (lfv.rounds || []).forEach(rd => (rd || []).forEach(m => {
      if (!m || !m.result) return;
      const ra = map[m.a], rb = map[m.b];
      const pA = m.result.ptbA || 0, pB = m.result.ptbB || 0;
      if (ra) {
        ra.pj++; ra.ptb = Math.round((ra.ptb + pA) * 2) / 2;
        if (m.result.winner === m.a) { if (m.result.tiebreak) { ra.vr++; ra.pts += 2; } else { ra.v++; ra.pts += 3; } }
        else { if (m.result.tiebreak) { ra.dr++; ra.pts += 1; } else { ra.d++; } }
      }
      if (rb) {
        rb.pj++; rb.ptb = Math.round((rb.ptb + pB) * 2) / 2;
        if (m.result.winner === m.b) { if (m.result.tiebreak) { rb.vr++; rb.pts += 2; } else { rb.v++; rb.pts += 3; } }
        else { if (m.result.tiebreak) { rb.dr++; rb.pts += 1; } else { rb.d++; } }
      }
    }));
    return Object.values(map).sort((x, y) => y.pts - x.pts || y.ptb - x.ptb || y.v - x.v);
  }

  function getLfvFiveJudges() {
    const competitors = ((modState.lfv && modState.lfv.competitors) || []).map(getMcById);
    const competes = j => {
      const name = new Set([String(j.name || '').trim().toLowerCase()]);
      return competitors.some(mc => isJudgeInSet(mc, name));
    };
    const sel = getSelectedJudges().filter(j => !competes(j));
    const all = getGlobalJudgesPool();
    for (let i = 0; i < all.length && sel.length < 5; i++) {
      if (!sel.some(j => j.id === all[i].id) && !competes(all[i])) sel.push(all[i]);
    }
    return sel.slice(0, 5);
  }

  function pickEmergencySub(excludeIds, judges) {
    const ex = new Set(excludeIds || []);
    const judgeNames = new Set((judges || []).map(j => String(j.name || '').trim().toLowerCase()));
    const rankedPlaza = getAvailableMCs()
      .filter(m => !ex.has(m.id) && !isJudgeInSet(m, judgeNames))
      .sort((a, b) => ((modState.plazaRanking[b.id] || 0) * 2 + b.overall) - ((modState.plazaRanking[a.id] || 0) * 2 + a.overall));
    return rankedPlaza[0] || null;
  }

  function getSubCandidates(excludeIds, judges) {
    const ex = new Set(excludeIds || []);
    const judgeNames = new Set((judges || []).map(j => String(j.name || '').trim().toLowerCase()));
    return getAvailableMCs().filter(m => !ex.has(m.id) && !isJudgeInSet(m, judgeNames));
  }

  function getPendingSub() {
    const p = modState.pendingSub;
    if (!p) return null;
    const judges = p.key.startsWith('ve_lfv') ? getLfvFiveJudges() : [];
    return Object.assign({}, p, { absentMc: getMcById(p.absentId), candidates: getSubCandidates(p.excludeIds, judges) });
  }

  function chooseSub(subId) {
    const p = getPendingSub();
    if (!p || !p.candidates.some(m => m.id === subId)) return { error: 'Ese freestyler no puede entrar de suplente.' };
    modState.pendingSub.subId = subId;
    saveModState();
    return { key: p.key };
  }

  function simulateLfvMatch(match, judges) {
    const mcA = getMcById(match.actualA || match.a) || getAvailableMCs()[0];
    const mcB = getMcById(match.actualB || match.b) || getAvailableMCs()[1];
    const activeHosts = getSelectedHosts();
    const activeDjs = getSelectedDjs();
    const hasTrebor = activeHosts.some(h => h.name === 'Trebor');
    const hasProser = activeHosts.some(h => h.name === 'Proser');
    const hasAdk = activeDjs.some(d => d.name === 'DJ ADK');
    const hasRize = activeDjs.some(d => d.name === 'DJ Rize 1200');
    const hasJoey = activeDjs.some(d => d.name === 'DJ Joey Hache');
    const ptbMult = hasRize ? 1.08 : 1.0;

    const alfabetoVsChangA = mcA.name === 'Alfabeto' && mcB.name === 'Chang';
    const alfabetoVsChangB = mcB.name === 'Alfabeto' && mcA.name === 'Chang';
    const formA = (Math.random() - 0.5) * 1.1;
    const formB = (Math.random() - 0.5) * 1.1;
    const treborBoostA = hasTrebor && !mcA.isForeign ? 0.22 : 0;
    const treborBoostB = hasTrebor && !mcB.isForeign ? 0.22 : 0;
    const adkBoostA = hasAdk && (mcA.overall || 75) < (mcB.overall || 75) ? 0.27 : 0;
    const adkBoostB = hasAdk && (mcB.overall || 75) < (mcA.overall || 75) ? 0.27 : 0;

    const scores = LFV_FMS_ROUNDS.map((R, rIdx) => {
      const row = [];
      for (let j = 0; j < 5; j++) {
        const jd = judges[j] || { likes: [] };
        const likeA = (jd.likes || []).includes(mcA.style) ? 0.35 : 0;
        const likeB = (jd.likes || []).includes(mcB.style) ? 0.35 : 0;
        const baseA = 6.4 + (((mcA.overall || 75) - 78) / 11) + formA + treborBoostA + adkBoostA;
        const baseB = 6.4 + (((mcB.overall || 75) - 78) / 11) + formB + treborBoostB + adkBoostB;
        let sA = clamp((baseA + likeA + (Math.random() * 1.6 - 0.8)) * ptbMult, R.min || 1, R.max);
        let sB = clamp((baseB + likeB + (Math.random() * 1.6 - 0.8)) * ptbMult, R.min || 1, R.max);
        if (rIdx === 0 && alfabetoVsChangA) sA = Math.max(1, sA * 0.45);
        if (rIdx === 0 && alfabetoVsChangB) sB = Math.max(1, sB * 0.45);
        if (mcA.name === 'Reilly' && mcB.name === 'Imigrante') sA = Math.min(R.max, sA + 0.8);
        if (mcB.name === 'Reilly' && mcA.name === 'Imigrante') sB = Math.min(R.max, sB + 0.8);
        sA = Math.round(sA * 2) / 2;
        sB = Math.round(sB * 2) / 2;
        if (sA >= R.max && Math.random() < 0.90) sA = R.max - 0.5;
        if (sB >= R.max && Math.random() < 0.90) sB = R.max - 0.5;
        row.push([sA, sB]);
      }
      return row;
    });

    const totA = [0, 0, 0, 0, 0], totB = [0, 0, 0, 0, 0];
    scores.forEach(row => row.forEach(([a, b], j) => { totA[j] += a; totB[j] += b; }));

    const middle3 = arr => {
      const idx = arr.map((v, i) => ({ v, i })).sort((x, y) => x.v - y.v);
      return { sum: Math.round((idx[1].v + idx[2].v + idx[3].v) * 2) / 2, kept: [idx[1].i, idx[2].i, idx[3].i] };
    };
    const mA = middle3(totA), mB = middle3(totB);
    const diff = mA.sum - mB.sum;
    // Umbral exacto de formato corto FMS CEO: diferencia <= 1.5 por juez es réplica
    const votes = [0, 1, 2, 3, 4].map(j => {
      const d = totA[j] - totB[j];
      if (Math.abs(d) <= 1.5) return 'R';
      return d > 0 ? 'A' : 'B';
    });
    const vA = votes.filter(x => x === 'A').length;
    const vB = votes.filter(x => x === 'B').length;
    let tiebreak = false;
    let winnerSide = 'A';
    if (vA < 3 && vB < 3) {
      tiebreak = true;
      const repA = (mcA.overall || 75) + Math.random() * 14;
      const repB = (mcB.overall || 75) + Math.random() * 14;
      winnerSide = repA >= repB ? 'A' : 'B';
    } else {
      winnerSide = vA >= 3 ? 'A' : 'B';
    }

    const winnerId = winnerSide === 'A' ? match.a : match.b;
    const loserId = winnerSide === 'A' ? match.b : match.a;
    const winnerRealMc = winnerSide === 'A' ? mcA : mcB;

    let views = Math.round(((mcA.hype || 65) + (mcB.hype || 65) + (mcA.reputation || 65) + (mcB.reputation || 65)) * 1350 * (0.9 + Math.random() * 0.25));
    if (hasProser) views = Math.round(views * 1.04);
    if (hasJoey) views = Math.round(views * 1.05);
    if (modState.summerState.returnBoostPending && (mcA.name === 'Summer' || mcB.name === 'Summer')) {
      views = Math.round(views * 1.8);
      modState.summerState.returnBoostPending = false;
    }

    const viral = rollViralBattle(mcA, mcB, 've_lfv');
    if (viral) views = Math.round(views * viral.bonus_vistas);
    const chinazoRound = LFV_FMS_ROUNDS.findIndex(() => rollChinazo('ve_lfv'));
    delete match.chinazo;
    if (chinazoRound >= 0) {
      match.chinazo = chinazoRound;
      views = Math.round(views * window.VFCEO_DATA.chinazo.bonus_visitas_mult);
      announceChinazo(mcA, mcB, `VFL J${modState.lfv.rounds.findIndex(r => r.includes(match)) + 1} · ${LFV_FMS_ROUNDS[chinazoRound].n}`);
    }
    match.views = views;
    match.d = {
      rounds: LFV_FMS_ROUNDS,
      judges: judges.map(j => j.name),
      scores,
      totA, totB,
      keptA: mA.kept,
      keptB: mB.kept,
      votes,
      hand: tiebreak ? (winnerSide === 'A' ? [3, 2] : [2, 3]) : null
    };
    match.result = {
      winner: winnerId,
      loser: loserId,
      winnerName: winnerRealMc.name,
      ptbA: mA.sum,
      ptbB: mB.sum,
      diff: Math.abs(Math.round((mA.sum - mB.sum) * 2) / 2),
      tiebreak
    };

    const rec = modState.records || (modState.records = { battlesByMc: {}, winsByMc: {}, viewsByMc: {}, topBattles: [] });
    [mcA, mcB].forEach(mc => {
      rec.battlesByMc[mc.name] = (rec.battlesByMc[mc.name] || 0) + 1;
      rec.viewsByMc[mc.name] = (rec.viewsByMc[mc.name] || 0) + views;
    });
    rec.winsByMc[winnerRealMc.name] = (rec.winsByMc[winnerRealMc.name] || 0) + 1;
    rec.topBattles.push({
      compKey: 've_lfv',
      compName: `VFL ${modState.year}`,
      year: modState.year,
      aName: mcA.name,
      bName: mcB.name,
      winnerName: winnerRealMc.name,
      views,
      isForeign: false,
      isExhibition: false
    });
    rec.topBattles.sort((x, y) => y.views - x.views);
    rec.topBattles = rec.topBattles.slice(0, 20);

    if (match.subSide && ((match.subSide === 'A' && winnerSide === 'A') || (match.subSide === 'B' && winnerSide === 'B'))) {
      const subMc = match.subSide === 'A' ? mcA : mcB;
      applyMcStatDelta(subMc, 'fama', 12);
      applyMcStatDelta(subMc, 'hype', 16);
      addVfNews(`⚡ ¡Batacazo del suplente! ${subMc.name} debutó de emergencia en la VFL y ganó su batalla (+12 Fama · +16 Hype).`, 'good');
      setSingleModal({
        tag: 'BAJA DE ÚLTIMA HORA · DEBUT SOÑADO', icon: '⚡',
        title: `¡${subMc.name.toUpperCase()} ROMPE LA VFL COMO SUPLENTE!`,
        desc: `Entró de emergencia tras la baja por ${match.subReason || 'viaje'} de ${match.subReplacedName} y se llevó la victoria.`,
        leftMc: subMc, rightMc: match.subSide === 'A' ? mcB : mcA,
        metrics: [{ text: '+12 Fama', positive: true }, { text: '+16 Hype', positive: true }]
      });
    }
    announceViral(viral, mcA, mcB);
    return match;
  }

  function playLfvJornada(jornadaIdx, silent) {
    const lfv = modState.lfv;
    if (!lfv || jornadaIdx < 0 || jornadaIdx >= lfv.rounds.length) return { error: 'Jornada de VFL inválida.' };
    if (jornadaIdx !== lfv.played) {
      return { error: `No puedes jugar jornadas por adelantado. La siguiente en calendario es la Jornada ${lfv.played + 1}.` };
    }
    const evKey = 've_lfv_j' + (jornadaIdx + 1);
    const ev = modState.schedule.find(e => e.key === evKey);
    if (ev && ev.played) return { error: 'Esta jornada de la VFL ya se disputó.' };
    if (ev && modState.day < ev.day) {
      return { error: `No puedes adelantar la jornada: toca el ${fmtDay(modState.year, ev.day)} en el calendario.` };
    }
    const pendingRepl = getPendingLfvReplacement();
    if (pendingRepl) {
      if (silent || modState.gameScope === 'observador') {
        const autoCand = getLfvReplacementCandidates()[0];
        if (autoCand) replaceLfvCompetitor(pendingRepl.absentId, autoCand.id);
      } else {
        return { error: `${pendingRepl.absentMc.name} está ausente: elige primero su reemplazo en la VFL.` };
      }
    }

    if (lfv.competitors.length < 10) {
      if (!silent && modState.gameScope !== 'observador') {
        return { error: `Te faltan ${10 - lfv.competitors.length} fichajes para completar los 10 competidores de la VFL.` };
      }
      getLfvReplacementCandidates().filter(m => !lfv.competitors.includes(m.id))
        .slice(0, 10 - lfv.competitors.length).forEach(m => lfv.competitors.push(m.id));
    }

    const judges = getLfvFiveJudges();
    // Si el usuario editó jornadas anteriores manualmente, garantizar que esta jornada no repita cruces previos
    const usedPrev = getLfvUsedPairs(jornadaIdx);
    let round = lfv.rounds[jornadaIdx];
    const hasRepeat = !Array.isArray(round) || round.length !== 5 || round.some(m => !m || !m.a || !m.b || usedPrev.has(lfvPairKey(m.a, m.b)));
    const hasOutsider = Array.isArray(round) && round.some(m => m && (!lfv.competitors.includes(m.a) || !lfv.competitors.includes(m.b)));
    if (hasOutsider || (hasRepeat && !(lfv.customPaired && lfv.customPaired[jornadaIdx]))) {
      round = buildValidLfvRound(jornadaIdx);
      lfv.rounds[jornadaIdx] = round;
    }

    let absence = modState.pendingSub && modState.pendingSub.key === evKey ? modState.pendingSub : null;
    if (!absence && Math.random() < 0.12 && round.length) {
      const m = pick(round);
      absence = { key: evKey, absentId: Math.random() < 0.5 ? m.a : m.b, reason: pick(['viaje', 'trámite de visa', 'enfermedad']), excludeIds: lfv.competitors.concat(lfv.blocked || []) };
    }
    if (absence) {
      const asks = !silent && modState.gameScope !== 'observador';
      const mSub = round.find(m => m.a === absence.absentId || m.b === absence.absentId);
      const origMc = getMcById(absence.absentId);
      const subMc = asks ? getMcById(absence.subId) : pickEmergencySub(absence.excludeIds, judges);
      if (mSub && origMc) {
        if (asks && !subMc && getSubCandidates(absence.excludeIds, judges).length) {
          modState.pendingSub = absence;
          saveModState();
          return { needSub: true };
        }
        if (subMc) {
          mSub.subSide = mSub.a === absence.absentId ? 'A' : 'B';
          mSub.subReason = absence.reason;
          mSub.subReplacedName = origMc.name;
          if (mSub.subSide === 'A') mSub.actualA = subMc.id;
          else mSub.actualB = subMc.id;
          addVfNews(`✈️ Baja de última hora en VFL J${jornadaIdx + 1}: ${origMc.name} falta por ${mSub.subReason}; entra el suplente de plaza ${subMc.name}.`, 'info');
        }
      }
      modState.pendingSub = null;
    }

    let bestMvp = { mcId: null, mcName: '', pts: -1 };
    let totalViews = 0;
    round.forEach(m => {
      simulateLfvMatch(m, judges);
      totalViews += (m.views || 0);
      const idA = m.actualA || m.a, idB = m.actualB || m.b;
      if (m.result.ptbA > bestMvp.pts) bestMvp = { mcId: idA, mcName: (getMcById(idA) || {}).name || '', pts: m.result.ptbA };
      if (m.result.ptbB > bestMvp.pts) bestMvp = { mcId: idB, mcName: (getMcById(idB) || {}).name || '', pts: m.result.ptbB };
    });

    lfv.mvps[jornadaIdx] = bestMvp;
    lfv.played = Math.max(lfv.played, jornadaIdx + 1);
    if (ev) {
      ev.played = true;
      ev.championId = bestMvp.mcId;
      ev.championName = 'MVP ' + bestMvp.mcName;
    }

    modState.company.reputation = (modState.company.reputation || 0) + 7;
    settleVflJornada(round, ev, silent);
    totalViews = round.reduce((a, m) => a + (m.views || 0), 0);
    addVfNews(`🎤 VFL Jornada ${jornadaIdx + 1}: MVP ${bestMvp.mcName} (${bestMvp.pts} PTB · ${totalViews.toLocaleString('es-ES')} vistas).`, 'good');

    if (lfv.played >= lfv.rounds.length) {
      lfv.finished = true;
      const st = computeLfvStandings();
      if (st[0]) {
        const ch = getMcById(st[0].id);
        lfv.championId = st[0].id;
        lfv.championName = ch ? ch.name : '';
        modState.palmares = modState.palmares || {};
        modState.palmares.ve_lfv = modState.palmares.ve_lfv || [];
        modState.palmares.ve_lfv.push({ year: modState.year, mcId: lfv.championId, mcName: lfv.championName, compName: `VFL ${modState.year}` });
        addVfNews(`🏆 ¡${lfv.championName} se corona CAMPEÓN de la VFL ${modState.year}!`, 'good');
      }
      lfv.relegatedIds = st.slice(-2).map(x => x.id);
    }

    modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
    modState.calMonth = monthOf(modState.year, modState.day);
    if (modState.schedule.every(e => e.played)) modState.phase = 'done';
    saveModState();
    return { jornadaIdx, round, mvp: bestMvp, totalViews, standings: computeLfvStandings() };
  }

  function autoSimulateScheduledEvent(ev) {
    if (!ev || ev.played) return false;
    if (ev.isLfv) {
      playLfvJornada(ev.jornadaIdx, true);
      return true;
    }
    const res = startScheduledVfEvent(ev.key, true);
    if (res && res.show) {
      skipWholeTournament();
      liveShow = null;
      return true;
    }
    return false;
  }

  // ---------- Avance de Calendario VFCEO (Día a día / Próxima fecha — con soporte de 4 Modos) ----------
  function getTodayVfEvent() {
    return modState.schedule.find(e => !e.played && e.day === modState.day) || null;
  }

  function getNextPendingVfEvent() {
    return modState.schedule.find(e => !e.played && e.day >= modState.day) || null;
  }

  // Regla de 10 días antes para cruces manuales de la VFL (clon exacto de FMS CEO)
  function getPendingLfvPairingsLock(checkDay) {
    const d = checkDay != null ? checkDay : modState.day;
    const lfv = modState.lfv;
    if (!lfv || lfv.finished || !lfv.manual) return null;
    const jIdx = lfv.played || 0;
    if (lfv.confirmed && lfv.confirmed[jIdx]) return null;
    const ev = modState.schedule.find(e => e.key === 've_lfv_j' + (jIdx + 1) && !e.played);
    if (!ev || !isEventUserControlled(ev.key)) return null;
    const lockDay = Math.max(0, ev.day - 10);
    if (d >= lockDay) return { event: ev, jornadaIdx: jIdx, lockDay, daysLeft: Math.max(0, ev.day - d) };
    return null;
  }

  function getNextVfStopInfo() {
    if (modState.phase !== 'live') return null;
    const pendingRepl = modState.gameScope !== 'observador' ? getPendingLfvReplacement() : null;
    if (pendingRepl) return { day: modState.day, reason: 'need_replacement', absentMc: pendingRepl.absentMc };
    const lockNow = getPendingLfvPairingsLock(modState.day);
    if (lockNow) return { day: modState.day, reason: 'need_pairings', event: lockNow.event, jornadaIdx: lockNow.jornadaIdx, daysLeft: lockNow.daysLeft };
    const nextEv = getNextPendingVfEvent();
    const lfv = modState.lfv;
    let pairStop = null;
    if (lfv && !lfv.finished && lfv.manual && !(lfv.confirmed && lfv.confirmed[lfv.played])) {
      const jEv = modState.schedule.find(e => e.key === 've_lfv_j' + ((lfv.played || 0) + 1) && !e.played);
      if (jEv && isEventUserControlled(jEv.key)) {
        const ld = Math.max(modState.day, jEv.day - 10);
        pairStop = { day: ld, reason: 'need_pairings', event: jEv, jornadaIdx: lfv.played || 0, daysLeft: Math.max(0, jEv.day - ld) };
      }
    }
    if (pairStop && (!nextEv || pairStop.day <= nextEv.day)) return pairStop;
    if (nextEv) return { day: nextEv.day, reason: 'event', event: nextEv };
    return { day: daysInYear(modState.year) - 1, reason: 'season_end', event: null };
  }

  function advanceVfDay() {
    if (modState.phase === 'pre') return { status: 'preseason' };
    if (modState.phase === 'done') return { status: 'season_done' };
    const pendingRepl = modState.gameScope !== 'observador' ? getPendingLfvReplacement() : null;
    if (pendingRepl) {
      return { status: 'need_replacement', absentMc: pendingRepl.absentMc };
    }
    const lockNow = getPendingLfvPairingsLock(modState.day);
    if (lockNow) {
      return { status: 'need_pairings', event: lockNow.event, jornadaIdx: lockNow.jornadaIdx, daysLeft: lockNow.daysLeft };
    }
    const dueToday = getTodayVfEvent();
    if (dueToday) {
      if (!isEventUserControlled(dueToday.key)) {
        autoSimulateScheduledEvent(dueToday);
        return { status: modState.phase === 'done' ? 'season_done' : 'auto_simmed', event: dueToday };
      }
      return { status: 'event_due', event: dueToday };
    }

    const maxD = daysInYear(modState.year) - 1;
    if (modState.day >= maxD) {
      modState.phase = 'done';
      saveModState();
      return { status: 'season_done' };
    }

    modState.day += 1;
    modState.calMonth = monthOf(modState.year, modState.day);
    const lockAfter = getPendingLfvPairingsLock(modState.day);
    if (lockAfter) {
      saveModState();
      return { status: 'need_pairings', event: lockAfter.event, jornadaIdx: lockAfter.jornadaIdx, daysLeft: lockAfter.daysLeft };
    }
    const evNow = getTodayVfEvent();
    if (evNow) {
      if (!isEventUserControlled(evNow.key)) {
        autoSimulateScheduledEvent(evNow);
        saveModState();
        return { status: modState.phase === 'done' ? 'season_done' : 'auto_simmed', event: evNow };
      }
      saveModState();
      return { status: 'event_due', event: evNow };
    }

    const gotModal = evaluateFreeDayRandomEvent();
    if (modState.schedule.every(e => e.played) && modState.day >= dateToDay(modState.year, 11, 10)) {
      modState.phase = 'done';
    }
    saveModState();
    return { status: gotModal ? 'modal' : 'advanced' };
  }

  function advanceVfToNextEvent() {
    if (modState.phase === 'done') return { status: 'season_done' };
    let guard = 0;
    while (guard++ < 370) {
      const res = advanceVfDay();
      if (res.status === 'event_due' || res.status === 'need_pairings' || res.status === 'need_replacement' || res.status === 'modal' || res.status === 'season_done') {
        return res;
      }
    }
    return { status: 'advanced' };
  }

  function startNextVfSeason(opts) {
    if (modState.phase !== 'done' && !modState.schedule.every(e => e.played)) return null;
    if (modState.company.lost) return null;
    if (closeSeasonEconomy()) { saveModState(); return null; }
    const findChamp = key => { const e = modState.schedule.find(x => x.key === key); return (e && e.championName) || '—'; };
    const hosted = (modState.hostedInternationals || []).filter(h => h.year === modState.year).map(h => h.name);
    const rsgFinal = modState.schedule.find(x => x.key === 've_rsg_intl') && modState.schedule.find(x => x.key === 've_rsg');
    modState.rsgCupoId = (rsgFinal && rsgFinal.championId) || null;
    modState.seasonHistory = modState.seasonHistory || [];
    modState.seasonHistory.unshift({
      year: modState.year,
      season: modState.seasonNumber,
      lfvChamp: (modState.lfv && modState.lfv.championName) || '—',
      nationalChamp: findChamp('ve_nacional'),
      rsgChamp: findChamp('ve_rsg'),
      rdpChamp: findChamp('ve_rdp'),
      crvChamp: findChamp('ve_crv'),
      nocautChamp: findChamp('ve_nocaut'),
      perrosChamp: findChamp('ve_perros'),
      hostedIntl: hosted,
      income: modState.company.income || 0,
      expenses: modState.company.expenses || 0
    });

    const stLfv = computeLfvStandings();
    const keepIds = stLfv.slice(0, 8).map(x => x.id);
    const relegatedIds = stLfv.slice(-2).map(x => x.id);
    const excludeSet = new Set(keepIds.concat(relegatedIds));
    const jSet = getJudgeNamesSet();

    // 1. Tomar primero a los líderes del Ranking de Ascenso real (solo quienes NO estaban en LFV ni descendieron)
    const ascRank = getAscensoRanking().filter(r => !excludeSet.has(r.id));
    const promoted = ascRank.slice(0, 2).map(r => r.mc);
    if (promoted.length < 2) {
      const promSet = new Set(promoted.map(m => m.id));
      const fallback = getAvailableMCs()
        .filter(m => !excludeSet.has(m.id) && !promSet.has(m.id) && !isJudgeInSet(m, jSet))
        .sort((a, b) => (b.overall - a.overall));
      while (promoted.length < 2 && fallback.length) promoted.push(fallback.shift());
    }
    // Boost de ascenso igual a FMS CEO: +3 de nivel al ascendido con nivel < 82
    promoted.forEach(m => {
      if (m && (m.overall || 0) < 82) {
        const boosted = Math.min(99, (m.overall || 75) + 3);
        m.ascBonus = (m.ascBonus || 0) + boosted - (m.overall || 75);
        m.overall = boosted;
      }
    });

    const vom = playVidaOMuerte(stLfv, ascRank);
    if (vom && vom.inId !== stLfv[7].id) { keepIds[7] = vom.inId; }

    const promotedIds = promoted.map(m => m.id);
    const relegatedNames = relegatedIds.map(id => (getMcById(id) || {}).name).filter(Boolean);
    const promotedNames = promoted.map(m => m.name);
    const prevYear = modState.year;
    const prevLfvChamp = (modState.lfv && modState.lfv.championName) || (stLfv[0] && (getMcById(stLfv[0].id) || {}).name) || '—';

    if (relegatedNames.length) {
      addVfNews(`⬇️ Descenso de la VFL ${prevYear}: ${relegatedNames.join(' y ')} bajan y quedan bloqueados en ${prevYear + 1}.`, 'info');
    }
    if (promotedNames.length) {
      addVfNews(`⬆️ Ascenso oficial por Ranking de Ascenso a la VFL ${prevYear + 1}: ${promotedNames.join(' y ')} suben con plaza fija.`, 'good');
    }

    modState.seasonNumber += 1;
    modState.year += 1;
    modState.day = 0;
    modState.calMonth = 0;
    const isObs = modState.gameScope === 'observador';
    modState.phase = isObs ? 'live' : 'pre';
    modState.company.income = 0;
    modState.company.expenses = 0;
    modState.nocautGuests = [];
    modState.nocheInvitadosReady = false;
    modState.nocheInvitadosCard = null;
    modState.pendingExhibition2k = false;
    modState.pendingExhibition2kPair = null;
    modState.intlFinal = { venue: 'Sede Internacional', played: false, champion: null, bracket: null, veRepName: null };
    modState.rbNationals = buildInitialRbNationals();
    modState.fmsIntl = buildInitialFmsIntl();
    ensureIntlVenues(modState);
    modState.hostOfferCheckedMonth = -1;
    modState.lastRandomEventDay = -30;
    modState.lastExhibitionDay = -40;
    modState.summerState.lastCheckedMonth = -1;
    modState.confirmedQualifiers = [];
    modState.rsgRanking = {};

    const nextInitialComps = isObs ? keepIds.concat(promotedIds).slice(0, 10) : promotedIds.slice();
    modState.lfv = buildInitialLfvState(modState.mcDatabase, modState.selectedJudgeIds, nextInitialComps, {
      prevRoster: keepIds,
      blocked: relegatedIds,
      ascUpIds: promotedIds,
      rosterConfirmed: isObs,
      lastSummary: { year: prevYear, championName: prevLfvChamp, relegatedNames, promotedNames }
    });
    modState.lfvQualifiedIds = modState.lfv.competitors.slice();
    modState.plazaRanking = {};

    const era = getCurrentEraInfo();
    modState.schedule = buildVfSeasonSchedule(modState.year, modState.seasonNumber, era.league, opts);
    const natEv = modState.schedule.find(e => e.key === 've_nacional');
    addVfNews(`Comienza la temporada ${modState.year} (${natEv ? natEv.name : era.league.name}).`, 'info');
    if (natEv && natEv.isNsap32) {
      setSingleModal({
        tag: `EVENTO HISTÓRICO · TEMPORADA ${modState.year}`, icon: '🏆',
        title: 'NO SE ACEPTAN POLLOS SE EXPANDE A 32 PARTICIPANTES',
        desc: 'Edición histórica de 32 MCs inspirada en el formato clásico (16vos → 8vos → Cuartos → Semis → Final) con bonus extra de Hype, visitas y reputación.',
        leftMc: null, rightMc: null,
        metrics: [{ text: 'Cuadro especial de 32 MCs', positive: true }, { text: '×1.6 Visitas · +18 Reputación', positive: true }]
      });
    } else if (era.justTransitioned) {
      markEraNotified();
      setSingleModal({
        tag: `TEMPORADA ${modState.year} · EDICIÓN #5`, icon: '📢',
        title: 'NACE "NO SE ACEPTAN POLLOS" (NSAP)',
        desc: 'Tras 4 ediciones de Red Bull Batalla de los Gallos Venezuela, la Final Nacional evoluciona permanentemente a No Se Aceptan Pollos (NSAP), manteniendo su cupo fijo a la Red Bull Internacional.',
        leftMc: null, rightMc: null,
        metrics: [{ text: 'Nueva era nacional: NSAP', positive: true }]
      });
    }
    saveModState();
    return era;
  }

  // ---------- Red Bull Nacionales (7 países), Red Bull Internacional y FMS Internacional ----------
  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Clon exacto de koSpread de FMS CEO: sortea al azar evitando cruces del mismo país en Octavos
  // y separando compatriotas venezolanos en mitades opuestas del cuadro (izquierda vs derecha)
  function spreadInternationalBracket(list) {
    const o = shuffleArr(list.slice(0, 16));
    const countryOf = mc => String((mc && (mc.country || (!mc.isForeign ? 'Venezuela' : ''))) || '').toLowerCase();
    const isVe = mc => countryOf(mc) === 'venezuela';

    const veIdxs = o.map((m, i) => (isVe(m) ? i : -1)).filter(i => i >= 0);
    if (veIdxs.length === 2) {
      const bothLeft = veIdxs[0] < 8 && veIdxs[1] < 8;
      const bothRight = veIdxs[0] >= 8 && veIdxs[1] >= 8;
      if (bothLeft || bothRight) {
        const targetRange = bothLeft ? [8, 9, 10, 11, 12, 13, 14, 15] : [0, 1, 2, 3, 4, 5, 6, 7];
        const swapWith = targetRange.find(j => !isVe(o[j]));
        if (swapWith != null) {
          const tmp = o[veIdxs[1]]; o[veIdxs[1]] = o[swapWith]; o[swapWith] = tmp;
        }
      }
    }

    const bad = i => {
      const a = countryOf(o[i]), b = countryOf(o[i ^ 1]);
      return a && a === b;
    };
    for (let g = 0; g < 240; g++) {
      let i = -1;
      for (let x = 0; x < o.length; x += 2) { if (bad(x)) { i = x; break; } }
      if (i < 0) break;
      const candidates = shuffleArr(o.map((_, idx) => idx).filter(j => (j >> 1) !== (i >> 1)));
      const swapJ = candidates.find(j => {
        if (veIdxs.length === 2 && (isVe(o[i + 1]) || isVe(o[j])) && ((i + 1) < 8) !== (j < 8)) return false;
        const a = o[i + 1], b = o[j];
        o[i + 1] = b; o[j] = a;
        const ok = !bad(i) && !bad(j);
        o[i + 1] = a; o[j] = b;
        return ok;
      });
      if (swapJ == null) break;
      const t = o[i + 1]; o[i + 1] = o[swapJ]; o[swapJ] = t;
    }
    return o;
  }

  const VF_RB_DECLINE = {
    'Jaloner': 1, 'Walls': 0.9, 'Piezas': 0.9, 'Wos': 0.85, 'Trueno': 0.85, 'Duki': 0.85,
    'Lit Killah': 0.85, 'ChysteMC': 0.8, 'Dani Ribba': 0.8, 'Khan': 0.8,
    'Papo': 0.7, 'Bnet': 0.75, 'Acru': 0.75, 'TiagoPZK': 0.75, 'Arkano': 0.7, 'Aczino': 0.55, 'Chuty': 0.45
  };

  function getCountryForeignPool(codeOrCountry) {
    const all = getForeignFmsPool();
    const def = FOREIGN_RB_COUNTRIES.find(c => c.code === codeOrCountry || c.country === codeOrCountry);
    const allowed = new Set((def && Array.isArray(def.countries) ? def.countries : [codeOrCountry]).map(x => String(x || '').toLowerCase()));
    // Filtrar estrictamente por país y aplicar RB_DECLINE (las leyendas/retirados no se anotan siempre)
    const fullCountry = all.filter(m => allowed.has(String(m.country || '').toLowerCase()) && m.name !== 'Jaloner');
    let eligible = fullCountry.filter(m => {
      const dec = VF_RB_DECLINE[m.name] || 0;
      return !dec || Math.random() >= dec;
    });
    if (eligible.length < 16) eligible = fullCountry.slice();

    // Variedad real de toda la cantera del país: mezcla referentes (top), zona media y underground/promesas
    const n = eligible.length;
    let chosen = [];
    if (n <= 16) {
      chosen = eligible.slice();
    } else {
      const cut1 = Math.max(8, Math.floor(n * 0.30));
      const cut2 = Math.max(cut1 + 6, Math.floor(n * 0.70));
      const tierTop = shuffleArr(eligible.slice(0, cut1));
      const tierMid = shuffleArr(eligible.slice(cut1, cut2));
      const tierUnder = shuffleArr(eligible.slice(cut2));
      const seen = new Set();
      const take = (src, count) => {
        for (let i = 0; i < src.length && count > 0 && chosen.length < 16; i++) {
          if (!seen.has(src[i].id)) { seen.add(src[i].id); chosen.push(src[i]); count--; }
        }
      };
      take(tierTop, 6);
      take(tierMid, 6);
      take(tierUnder, 4);
      take(shuffleArr(eligible), 16 - chosen.length);
    }

    if (chosen.length < 16) {
      const seen = new Set(chosen.map(m => m.id));
      const fillers = shuffleArr(all.filter(m => !seen.has(m.id) && m.name !== 'Jaloner' && (m.reputation || 60) <= 82));
      while (chosen.length < 16 && fillers.length) chosen.push(fillers.shift());
    }
    return shuffleArr(chosen);
  }

  function startForeignRbNational(code) {
    modState.rbNationals = modState.rbNationals || buildInitialRbNationals();
    const nat = modState.rbNationals[code];
    if (!nat) return { error: 'Nacional internacional no encontrada.' };
    const ev = modState.schedule.find(e => e.key === 've_rb_nat_' + code);
    if (nat.played || (ev && ev.played)) {
      return { error: `${nat.name} ${modState.year} ya se disputó esta temporada.` };
    }
    if (ev && modState.day < ev.day) {
      return { error: `Aún no llega la fecha de ${nat.name} (${fmtDay(modState.year, ev.day)}). Avanza el calendario.` };
    }
    const parts = getCountryForeignPool(code);
    const size = parts.length >= 16 ? 16 : 8;
    return {
      show: createLiveBracket({
        kind: 've_rb_nat_' + code,
        compId: 've_rb_nat_' + code,
        meta: { hasForeign: true, rbNatCode: code },
        title: `${nat.name} ${modState.year}`,
        venue: `${nat.venue} · ${nat.country}`,
        host: 'Bekaesh / Queen Mary / Serko Fu',
        dj: 'Dj Verse / Dj Sonicko',
        size,
        isPlaza: false,
        participants: parts.slice(0, size)
      })
    };
  }

  function simulateAllForeignRbNationals() {
    modState.rbNationals = modState.rbNationals || buildInitialRbNationals();
    const results = [];
    FOREIGN_RB_COUNTRIES.forEach(c => {
      const nat = modState.rbNationals[c.code];
      if (!nat || nat.played) return;
      const res = startForeignRbNational(c.code);
      if (res && res.show) {
        skipWholeTournament();
        results.push({ code: c.code, name: nat.name, champion: res.show.champion ? res.show.champion.name : '' });
        liveShow = null;
      }
    });
    saveModState();
    return results;
  }

  function startVfIntlFinal() {
    modState.rbNationals = modState.rbNationals || buildInitialRbNationals();
    const ev = modState.schedule.find(e => e.key === 've_intl');
    if ((modState.intlFinal && modState.intlFinal.played) || (ev && ev.played)) {
      return { error: `Red Bull Batalla Internacional ${modState.year} ya se disputó esta temporada.` };
    }
    if (ev && modState.day < ev.day) {
      return { error: `Aún no llega la fecha de Red Bull Internacional (${fmtDay(modState.year, ev.day)}). Avanza el calendario.` };
    }
    const natEv = modState.schedule.find(e => e.key === 've_nacional');
    const veChamp = (natEv && natEv.championId && getMcById(natEv.championId)) || getAvailableMCs()[0];
    const participants = [];
    const seen = new Set();
    const pushUnique = mc => {
      if (!mc || seen.has(mc.id) || participants.length >= 16) return;
      seen.add(mc.id);
      participants.push(mc);
    };
    pushUnique(veChamp);
    FOREIGN_RB_COUNTRIES.forEach(c => {
      const nat = modState.rbNationals[c.code];
      if (nat && nat.championMc) pushUnique(nat.championMc);
    });
    // Completar hasta 16 con subcampeones de nacionales jugadas + comodines variados de toda la escena (con RB_DECLINE)
    const byC = {};
    participants.forEach(p => { const c = String(p.country || 'Venezuela').toLowerCase(); byC[c] = (byC[c] || 0) + 1; });
    FOREIGN_RB_COUNTRIES.forEach(c => {
      const nat = modState.rbNationals[c.code];
      const ru = nat && nat.bracket && nat.bracket.runnerUp;
      if (ru && participants.length < 16 && Math.random() < 0.55) {
        const cn = String(ru.country || '').toLowerCase();
        if ((byC[cn] || 0) < 3) { pushUnique(ru); byC[cn] = (byC[cn] || 0) + 1; }
      }
    });
    const wildPool = shuffleArr(getForeignFmsPool().filter(m => {
      if (m.name === 'Jaloner') return false;
      const dec = VF_RB_DECLINE[m.name] || 0;
      return !dec || Math.random() >= dec;
    }));
    wildPool.forEach(mc => {
      const c = String(mc.country || '').toLowerCase();
      if ((byC[c] || 0) < 2 && participants.length < 16) {
        pushUnique(mc);
        byC[c] = (byC[c] || 0) + 1;
      }
    });
    shuffleArr(getForeignFmsPool()).forEach(mc => pushUnique(mc));

    const drawn = spreadInternationalBracket(participants);
    const venue = (modState.intlFinal && modState.intlFinal.venue) || 'Sede Internacional';
    return {
      show: createLiveBracket({
        kind: 've_intl',
        compId: 've_intl',
        meta: { hasForeign: true },
        title: `Red Bull Batalla Internacional ${modState.year}`,
        venue,
        host: venue === 'Venezuela' ? 'Trebor / Bekaesh' : 'Bekaesh / Queen Mary',
        dj: venue === 'Venezuela' ? 'DJ ADK / Dj Verse' : 'Dj Verse / Dj Sonicko',
        size: 16,
        isPlaza: false,
        participants: drawn
      })
    };
  }

  function startVfFmsIntl() {
    modState.fmsIntl = modState.fmsIntl || buildInitialFmsIntl();
    const ev = modState.schedule.find(e => e.key === 've_fms_intl');
    if (modState.fmsIntl.played || (ev && ev.played)) {
      return { error: `FMS Internacional ${modState.year} ya se disputó esta temporada.` };
    }
    if (ev && modState.day < ev.day) {
      return { error: `Aún no llega la fecha de FMS Internacional (${fmtDay(modState.year, ev.day)}). Avanza el calendario.` };
    }
    if (modState.lfv && !modState.lfv.finished) {
      return { error: 'FMS Internacional solo puede disputarse cuando termine la VFL y estén definidos los Top 2 de Venezuela.' };
    }
    const lfvSt = computeLfvStandings();
    const veTop2 = lfvSt.slice(0, 2).map(r => getMcById(r.id)).filter(Boolean);
    const participants = [];
    const seen = new Set();
    const pushUnique = mc => {
      if (!mc || seen.has(mc.id) || participants.length >= 16) return;
      seen.add(mc.id);
      participants.push(mc);
    };
    veTop2.forEach(pushUnique);
    if (participants.length < 2) getAvailableMCs().slice(0, 2).forEach(pushUnique);
    const fmsCountries = ['España', 'Argentina', 'México', 'Chile', 'Perú', 'Colombia', 'Costa Rica', 'República Dominicana', 'Uruguay', 'Ecuador'];
    const allF = getForeignFmsPool();
    fmsCountries.forEach(cn => {
      const cList = shuffleArr(allF.filter(m => String(m.country || '').toLowerCase() === cn.toLowerCase()).slice(0, 10));
      cList.slice(0, 2).forEach(pushUnique);
    });
    shuffleArr(allF.slice(0, 40)).forEach(pushUnique);

    const drawn = spreadInternationalBracket(participants);
    const evName = modState.fmsIntl.eventName || 'FMS Internacional';
    const venue = modState.fmsIntl.venue || 'Sede Internacional';
    modState.fmsIntl.veReps = drawn.filter(p => !p.isForeign).map(p => p.name);
    return {
      show: createLiveBracket({
        kind: 've_fms_intl',
        compId: 've_fms_intl',
        meta: { hasForeign: true },
        title: `${evName} ${modState.year}`,
        venue,
        host: venue === 'Venezuela' ? 'Trebor / Misionero' : 'Misionero / Bekaesh',
        dj: venue === 'Venezuela' ? 'DJ Rize 1200 / DJ Verse' : 'DJ Verse / DJ Sonicko',
        size: 16,
        isPlaza: false,
        participants: drawn
      })
    };
  }

  // ---------- Motor de Llaves en Vivo (bloquea re-simulación del mismo evento en la temporada) ----------
  let liveShow = null;

  function createLiveBracket(config) {
    refundPendingFee();
    const targetSize = config.size || 16;
    const explicitPair = targetSize === 2 && Array.isArray(config.participants) && config.participants.length === 2 && config.participants[0] && config.participants[1];
    // En exhibiciones 1vs1 anunciadas, respetar SIEMPRE los 2 MCs exactos (ajustando el jurado si alguno coincide)
    const explicitNames = explicitPair
      ? new Set(config.participants.map(p => String(p.name || '').trim().toLowerCase()))
      : null;
    let judges = getSelectedJudges(config.judgeIds);
    if (explicitNames) {
      judges = judges.filter(j => !explicitNames.has(String(j.name || '').trim().toLowerCase()));
      if (!judges.length) {
        judges = getGlobalJudgesPool().filter(j => !explicitNames.has(String(j.name || '').trim().toLowerCase())).slice(0, 3);
      }
    }
    const judgeNames = new Set(judges.map(j => String(j.name || '').trim().toLowerCase()));
    const seenIds = new Set();
    const pool = [];
    (config.participants || []).forEach(p => {
      if (!p || (!explicitPair && isJudgeInSet(p, judgeNames)) || seenIds.has(p.id) || pool.length >= targetSize) return;
      seenIds.add(p.id);
      pool.push(p);
    });
    const avail = getAvailableMCs({ judgeIds: config.judgeIds });
    for (let i = 0; i < avail.length && pool.length < targetSize; i++) {
      if (!seenIds.has(avail[i].id)) { pool.push(avail[i]); seenIds.add(avail[i].id); }
    }

    const roundNames = { 32: '16vos', 16: 'Octavos', 8: 'Cuartos', 4: 'Semifinal', 2: 'Final' };
    const firstMatches = [];
    for (let i = 0; i < pool.length; i += 2) {
      const a = pool[i], b = pool[i + 1];
      if (!a || !b) continue;
      firstMatches.push({
        a, b,
        fon: config.isPlaza ? pickQuienSueltaElFon([a.id, b.id]) : null,
        verdicts: [], winner: null, loser: null, replica: false, done: false
      });
    }

    liveShow = {
      kind: config.kind,
      compId: config.compId || config.kind,
      meta: config.meta || {},
      title: config.title,
      venue: config.venue || 'Caracas',
      host: config.host || (modState.hostsPool.find(h => h.id === ((config.kind === 've_nacional' && modState.nationalHostId) || modState.selectedHostId)) || { name: 'Trebor' }).name,
      dj: config.dj || (modState.djsPool.find(d => d.id === ((config.kind === 've_nacional' && modState.nationalDjId) || modState.selectedDjId)) || { name: 'DJ ADK' }).name,
      isPlaza: !!config.isPlaza,
      size: targetSize,
      judges,
      stages: [{ name: roundNames[pool.length] || ('Ronda ' + pool.length), matches: firstMatches }],
      stageIdx: 0,
      matchIdx: 0,
      done: false,
      champion: null,
      runnerUp: null,
      third: null
    };
    return liveShow;
  }

  function registerOneNationalRule(participants) {
    (participants || []).forEach(mc => {
      if (!mc || !mc.max_participaciones) return;
      const count = (modState.nationalParticipations[mc.id] || 0) + 1;
      modState.nationalParticipations[mc.id] = count;
      if (count >= mc.max_participaciones) modState.lockedAfterOneNational[mc.id] = true;
    });
  }

  function recordBattleStats(match, show) {
    if (!match || !match.done || !show) return;
    const isForeignBattle = !!(match.a.isForeign || match.b.isForeign || (show.meta && show.meta.hasForeign));
    const base = ((match.a.hype || 65) + (match.b.hype || 65) + (match.a.reputation || 65) + (match.b.reputation || 65)) * 1150;
    const compMult = show.kind === 've_nacional' ? 1.5 : (show.kind === 've_nocaut' || show.kind === 've_perros' ? 1.25 : 1.0);
    const foreignMult = isForeignBattle ? 2.3 : 1.0;
    const nsap32Mult = (show.size === 32) ? 1.6 : 1.0;
    const dobleHMult = match.dobleH ? 1.45 : 1.0;
    const endlessMult = (match.verdicts && match.verdicts.length >= 4 && show.compId === 've_nocaut') ? 1.75 : 1.0;
    let summerReturnMult = 1.0;
    if (modState.summerState.returnBoostPending && (match.a.name === 'Summer' || match.b.name === 'Summer')) {
      summerReturnMult = 1.8;
      modState.summerState.returnBoostPending = false;
    }
    let staffMult = 1.0;
    if (show.host === 'Pandemonio') staffMult *= 1.03;
    if (show.dj === 'DJ Joey Hache') staffMult *= 1.05;
    if (show.dj === 'DJ Rize 1200' && Math.random() < 0.03) staffMult *= 1.25;
    let views = Math.round(base * compMult * foreignMult * nsap32Mult * dobleHMult * endlessMult * summerReturnMult * staffMult * (0.9 + Math.random() * 0.25));
    match.viral = rollViralBattle(match.a, match.b, show.compId);
    if (match.viral) views = Math.round(views * match.viral.bonus_vistas);
    if (match.chinazo != null) views = Math.round(views * window.VFCEO_DATA.chinazo.bonus_visitas_mult);
    match.views = views;

    if (show.kind === 'rb_country' || show.kind === 'rb_intl') return;
    const rec = modState.records || (modState.records = { battlesByMc: {}, winsByMc: {}, viewsByMc: {}, topBattles: [] });
    [match.a, match.b].forEach(mc => {
      if (!mc || !mc.name) return;
      rec.battlesByMc[mc.name] = (rec.battlesByMc[mc.name] || 0) + 1;
      rec.viewsByMc[mc.name] = (rec.viewsByMc[mc.name] || 0) + views;
    });
    if (match.winner && match.winner.name) {
      rec.winsByMc[match.winner.name] = (rec.winsByMc[match.winner.name] || 0) + 1;
    }
    rec.topBattles.push({
      compKey: show.kind,
      compName: show.title,
      year: modState.year,
      aName: match.a.name,
      bName: match.b.name,
      winnerName: match.winner ? match.winner.name : '',
      views,
      isForeign: isForeignBattle,
      isExhibition: show.kind === 've_2k'
    });
    rec.topBattles.sort((x, y) => y.views - x.views);
    rec.topBattles = rec.topBattles.slice(0, 20);
  }

  function finalizeLiveShow() {
    if (!liveShow || !liveShow.done) return;
    if (liveShow.meta && liveShow.meta.customExhibition) {
      modState.pendingFee = 0;
      const match = liveShow.stages[0].matches[0];
      [match.a, match.b].forEach(mc => { if (!mc.isForeign) applyMcStatDelta(getMcById(mc.id), 'hype', liveShow.meta.hasForeign ? 10 : 5); });
    }
    const bracket = { size: liveShow.size, rounds: liveShow.stages, champion: liveShow.champion, runnerUp: liveShow.runnerUp, third: liveShow.third };
    let totalViews = 0;
    let hasForeign = !!(liveShow.meta && liveShow.meta.hasForeign);
    liveShow.stages.forEach(st => st.matches.forEach(m => {
      totalViews += (m.views || 0);
      if ((m.a && m.a.isForeign) || (m.b && m.b.isForeign)) hasForeign = true;
    }));

    // Marcar evento del calendario VFCEO como jugado (imposible repetir en la misma temporada)
    const vfEv = modState.schedule.find(e => e.key === liveShow.kind);
    if (vfEv) {
      vfEv.played = true;
      vfEv.championId = bracket.champion.id;
      vfEv.championName = bracket.champion.name;
      vfEv.bracket = bracket;
    }
    const entrants = liveShow.stages[0].matches.flatMap(m => [m.a, m.b]).filter(m => m && !m.isForeign).map(m => getMcById(m.id)).filter(Boolean);
    const unattended = modState.gameScope === 'observador' || !!(vfEv && !isEventUserControlled(vfEv.key));
    streamerTalk(0, entrants, unattended, liveShow.title);

    const isIntlShow = liveShow.kind.startsWith('ve_rb_nat_') || liveShow.kind === 've_intl' || liveShow.kind === 've_fms_intl';
    const isVfEvent = liveShow.kind.startsWith('ve_') && !isIntlShow;
    if (isIntlShow) {
      liveShow.summary = { totalViews, income: 0, expense: 0, repGain: 0, hasForeign: true };
    }
    if (isVfEvent) {
      const repByKind = { ve_nacional: 22, ve_nocaut: 12, ve_perros: 10, ve_rsg: 8, ve_rdp: 7, ve_crv: 6, ve_rsg_p1: 4, ve_rsg_p2: 4, ve_rsg_intl: 9, ve_2k: hasForeign ? 11 : 5 };
      // Las batallas en Venezuela no generan ingresos directos; aportan visitas, hype y reputación.
      const expense = 0;
      const income = 0;
      const repGain = (repByKind[liveShow.kind] || (liveShow.kind.startsWith('ve_rsg_') ? 2 : 5)) + (hasForeign ? 8 : 0) + (liveShow.size === 32 ? 18 : 0);
      if (liveShow.size === 32) {
        applyMcStatDelta(bracket.champion, 'hype', 15);
        applyMcStatDelta(bracket.runnerUp, 'hype', 10);
      }

      modState.company.reputation = (modState.company.reputation || 120) + repGain;
      liveShow.summary = { totalViews, income, expense, repGain, hasForeign };

      const palKeys = new Set(['ve_nacional', 've_rsg', 've_rsg_intl', 've_rdp', 've_crv', 've_nocaut', 've_perros']);
      if (palKeys.has(liveShow.kind)) {
        modState.palmares = modState.palmares || {};
        modState.palmares[liveShow.kind] = modState.palmares[liveShow.kind] || [];
        modState.palmares[liveShow.kind].push({
          year: modState.year,
          mcId: bracket.champion.id,
          mcName: bracket.champion.name,
          compName: liveShow.title
        });
      }
      addVfNews(`🏆 ${bracket.champion.name} ganó ${liveShow.title} (${totalViews.toLocaleString('es-ES')} vistas · +${repGain} Rep).`, 'good');
    }

    if (liveShow.kind === 've_nacional') {
      const era = getCurrentEraInfo();
      const firstRoundMcs = [];
      liveShow.stages[0].matches.forEach(m => { firstRoundMcs.push(m.a, m.b); });
      registerOneNationalRule(firstRoundMcs);
      liveShow.ascGain = awardAscensoFromBracket(bracket, 've_nacional');

      modState.history.unshift({
        year: modState.year, season: era.season, leagueName: era.league.name, shortName: era.league.shortName,
        venue: liveShow.venue, champion: bracket.champion.name, runnerUp: bracket.runnerUp.name,
        host: liveShow.host, dj: liveShow.dj, judges: liveShow.judges.map(j => j.name)
      });
      modState.intlFinal = modState.intlFinal || { venue: 'Sede Internacional', played: false, champion: null, bracket: null, veRepName: null };
      modState.intlFinal.veRepName = bracket.champion.name;
      if (Math.random() < 0.30) modState.pendingExhibition2k = true;
      modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
      modState.calMonth = monthOf(modState.year, modState.day);
      if (modState.schedule.every(e => e.played)) modState.phase = 'done';
    } else if (liveShow.kind === 've_rsg_p1' || liveShow.kind === 've_rsg_p2') {
      liveShow.ascGain = awardAscensoFromBracket(bracket, liveShow.kind);
      const semis = liveShow.stages.length >= 2 ? liveShow.stages[liveShow.stages.length - 2].matches.map(m => m.loser) : [];
      const top4 = [bracket.champion, bracket.runnerUp].concat(semis).filter(Boolean).map(m => m.id);
      if (vfEv) vfEv.top4Ids = top4;
      modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
      modState.calMonth = monthOf(modState.year, modState.day);
    } else if (liveShow.kind.startsWith('ve_rsg_f') || liveShow.kind.startsWith('ve_rsg_reg_') || liveShow.kind === 've_rsg_intl') {
      if (liveShow.kind.startsWith('ve_rsg_f')) awardRsgPoints(bracket);
      liveShow.ascGain = awardAscensoFromBracket(bracket, liveShow.kind);
      modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
      modState.calMonth = monthOf(modState.year, modState.day);
      if (modState.schedule.every(e => e.played)) modState.phase = 'done';
    } else if (liveShow.kind === 've_rsg' || liveShow.kind === 've_rdp' || liveShow.kind === 've_crv') {
      liveShow.ascGain = awardAscensoFromBracket(bracket, liveShow.kind);
      if (!modState.lfvAscensoPool.includes(bracket.champion.id)) modState.lfvAscensoPool.push(bracket.champion.id);
      rebuildAutoQualifiers();
      modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
      modState.calMonth = monthOf(modState.year, modState.day);
      if (modState.schedule.every(e => e.played)) modState.phase = 'done';
    } else if (liveShow.kind === 've_nocaut' || liveShow.kind === 've_perros') {
      liveShow.ascGain = awardAscensoFromBracket(bracket, liveShow.kind);
      if (liveShow.kind === 've_nocaut') modState.nocautGuests = [];
      modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
      modState.calMonth = monthOf(modState.year, modState.day);
    } else if (liveShow.kind === 've_2k') {
      modState.lastExhibitionDay = modState.day;
      modState.pendingExhibition2k = false;
      modState.pendingExhibition2kPair = null;
      modState.calMonth = monthOf(modState.year, modState.day);
      modState.exhibitionsHistory.unshift({
        date: fmtDay(modState.year, modState.day) + ' ' + modState.year,
        venue: 'Los Dos Caminos (2K)',
        fon: liveShow.stages[0].matches[0].fon ? liveShow.stages[0].matches[0].fon.name : 'Sthonny',
        winner: bracket.champion.name,
        loser: bracket.runnerUp.name,
        isForeign: hasForeign,
        views: totalViews
      });
    } else if (liveShow.kind === 've_intl') {
      modState.intlFinal = modState.intlFinal || { venue: 'Sede Internacional', played: false, champion: null, bracket: null, veRepName: null };
      modState.intlFinal.played = true;
      modState.intlFinal.bracket = bracket;
      modState.intlFinal.champion = bracket.champion.name;
      if (vfEv && modState.day === vfEv.day) modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
      modState.calMonth = monthOf(modState.year, modState.day);
      modState.internationalNews.unshift({ year: modState.year, tag: 'Red Bull Internacional', text: `🏆 ${bracket.champion.name} se coronó campeón de Red Bull Batalla Internacional ${modState.year} (${modState.intlFinal.venue}).` });
      modState.internationalNews = modState.internationalNews.slice(0, 18);
      if (modState.schedule.every(e => e.played)) modState.phase = 'done';
    } else if (liveShow.kind === 've_fms_intl') {
      modState.fmsIntl = modState.fmsIntl || buildInitialFmsIntl();
      modState.fmsIntl.played = true;
      modState.fmsIntl.bracket = bracket;
      modState.fmsIntl.champion = bracket.champion.name;
      if (vfEv && modState.day === vfEv.day) modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
      modState.calMonth = monthOf(modState.year, modState.day);
      addVfNews(`🌎 ${bracket.champion.name} se corona campeón de ${modState.fmsIntl.eventName || 'FMS Internacional'} ${modState.year}.`, 'good');
      modState.internationalNews.unshift({ year: modState.year, tag: modState.fmsIntl.eventName || 'FMS Internacional', text: `🏆 ${bracket.champion.name} ganó ${modState.fmsIntl.eventName || 'FMS Internacional'} ${modState.year} (${modState.fmsIntl.venue}).` });
      modState.internationalNews = modState.internationalNews.slice(0, 18);
      if (modState.schedule.every(e => e.played)) modState.phase = 'done';
    } else if (liveShow.kind.startsWith('ve_rb_nat_')) {
      const code = liveShow.kind.replace('ve_rb_nat_', '');
      modState.rbNationals = modState.rbNationals || buildInitialRbNationals();
      if (modState.rbNationals[code]) {
        modState.rbNationals[code].played = true;
        modState.rbNationals[code].champion = bracket.champion.name;
        modState.rbNationals[code].championMc = clone(bracket.champion);
        modState.rbNationals[code].bracket = bracket;
        addVfNews(`🔴 ${bracket.champion.name} gana la ${modState.rbNationals[code].name} y va al Internacional.`, 'info');
        modState.internationalNews.unshift({ year: modState.year, tag: modState.rbNationals[code].name, text: `🏆 ${bracket.champion.name} ganó ${modState.rbNationals[code].name} ${modState.year} y clasifica a la Internacional.` });
        modState.internationalNews = modState.internationalNews.slice(0, 18);
      }
      if (vfEv && modState.day === vfEv.day) modState.day = Math.min(daysInYear(modState.year) - 1, modState.day + 1);
      modState.calMonth = monthOf(modState.year, modState.day);
      if (modState.schedule.every(e => e.played)) modState.phase = 'done';
    }

    saveModState();
  }

  function advanceLivePointer() {
    if (!liveShow || liveShow.done) return;
    const stage = liveShow.stages[liveShow.stageIdx];
    const nextIdx = stage.matches.findIndex(m => !m.done);
    if (nextIdx >= 0) { liveShow.matchIdx = nextIdx; return; }

    const winners = stage.matches.map(m => m.winner);
    if (winners.length === 1) {
      const finalM = stage.matches[0];
      liveShow.champion = finalM.winner;
      liveShow.runnerUp = finalM.loser;
      if (liveShow.stages.length >= 2) {
        const semis = liveShow.stages[liveShow.stages.length - 2].matches;
        if (semis.length === 2) {
          const v3 = evaluateJudgeVerdict(semis[0].loser, semis[1].loser, liveShow.judges, { isPlaza: liveShow.isPlaza, compId: liveShow.compId });
          liveShow.third = v3.outcome === 'B' ? semis[1].loser : semis[0].loser;
        }
      }
      liveShow.done = true;
      finalizeLiveShow();
      return;
    }

    const roundNames = { 32: '16vos', 16: 'Octavos', 8: 'Cuartos', 4: 'Semifinal', 2: 'Final' };
    const isPlazaSemisOrFinal = liveShow.isPlaza && (winners.length === 4 || winners.length === 2);
    const nextMatches = [];
    for (let i = 0; i < winners.length; i += 2) {
      const dobleH = isPlazaSemisOrFinal && Math.random() < 0.22;
      nextMatches.push({
        a: winners[i], b: winners[i + 1],
        fon: liveShow.isPlaza ? pickQuienSueltaElFon([winners[i].id, winners[i + 1].id]) : null,
        dobleH,
        verdicts: [], winner: null, loser: null, replica: false, done: false
      });
    }
    liveShow.stages.push({ name: roundNames[winners.length] || ('Ronda ' + winners.length), matches: nextMatches });
    liveShow.stageIdx = liveShow.stages.length - 1;
    liveShow.matchIdx = 0;
  }

  function playLiveStep() {
    if (!liveShow || liveShow.done) return liveShow;
    const stage = liveShow.stages[liveShow.stageIdx];
    const match = stage.matches[liveShow.matchIdx];
    if (!match || match.done) { advanceLivePointer(); return liveShow; }

    const isReplica = match.verdicts.length > 0;
    const v = evaluateJudgeVerdict(match.a, match.b, liveShow.judges, {
      isPlaza: liveShow.isPlaza,
      fonName: match.fon && match.fon.name,
      hostName: liveShow.host,
      djName: liveShow.dj,
      compId: liveShow.compId
    });
    match.verdicts.push({ roundName: isReplica ? (`Réplica #${match.verdicts.length} (4x4)`) : 'Batalla Principal', votes: v.votes, label: v.label, outcome: v.outcome });
    if (match.chinazo == null && rollChinazo(liveShow.compId)) {
      match.chinazo = match.verdicts.length - 1;
      announceChinazo(match.a, match.b, `${liveShow.title} · ${liveShow.stages[liveShow.stageIdx].name}`);
    }

    // Pandemonio en La Nocaut (K.O.) habilita réplicas ilimitadas (+5% prob. de réplica extra; tope de seguridad 5)
    const allowUnlimitedKO = liveShow.compId === 've_nocaut' && liveShow.host === 'Pandemonio';
    const maxReplicas = allowUnlimitedKO ? 5 : 1;
    const extraKoReplica = allowUnlimitedKO && match.verdicts.length < maxReplicas && Math.random() < 0.05;

    if ((v.outcome === 'R' || extraKoReplica) && match.verdicts.length <= maxReplicas) {
      match.replica = true;
    } else {
      const side = v.outcome === 'R' ? (v.votes[0] && v.votes[0].vote === 'B' ? 'B' : 'A') : v.outcome;
      match.winner = side === 'A' ? match.a : match.b;
      match.loser = side === 'A' ? match.b : match.a;
      match.done = true;
      recordBattleStats(match, liveShow);

      if (liveShow.compId === 've_nocaut' && liveShow.host === 'Pandemonio' && match.verdicts.length >= 4) {
        applyMcStatDelta(match.a, 'hype', 14);
        applyMcStatDelta(match.b, 'hype', 14);
        setSingleModal({
          tag: 'LA NOCAUT (K.O.) · PANDEMONIO', icon: '🥊',
          title: 'BATALLA INTERMINABLE EN EL RING',
          desc: `${match.a.name} y ${match.b.name} encadenaron ${match.verdicts.length - 1} réplicas seguidas con Pandemonio encendiendo el público.`,
          leftMc: match.a, rightMc: match.b,
          metrics: [{ text: '×1.75 Visitas', positive: true }, { text: '+14 Hype para ambos', positive: true }]
        });
      }

      if (liveShow.meta && liveShow.meta.emergencySubId && match.winner && match.winner.id === liveShow.meta.emergencySubId && liveShow.stageIdx === 0) {
        applyMcStatDelta(match.winner, 'fama', 12);
        applyMcStatDelta(match.winner, 'hype', 16);
        liveShow.meta.emergencySubId = null;
        addVfNews(`⚡ ¡Batacazo en La Nocaut! El suplente ${match.winner.name} ganó su batalla de debut (+12 Fama · +16 Hype).`, 'good');
      }

      maybeTriggerPostBattleModal(match.a, match.b, match.winner, match.loser, liveShow.compId);
      announceViral(match.viral, match.a, match.b);
      advanceLivePointer();
    }
    return liveShow;
  }

  function skipCurrentBattle() {
    if (!liveShow || liveShow.done) return liveShow;
    const match = liveShow.stages[liveShow.stageIdx].matches[liveShow.matchIdx];
    let g = 0; while (match && !match.done && g++ < 4) playLiveStep();
    return liveShow;
  }

  function skipCurrentStage() {
    if (!liveShow || liveShow.done) return liveShow;
    const s0 = liveShow.stageIdx;
    let g = 0; while (!liveShow.done && liveShow.stageIdx === s0 && g++ < 64) skipCurrentBattle();
    return liveShow;
  }

  function skipWholeTournament() {
    if (!liveShow || liveShow.done) return liveShow;
    let g = 0; while (!liveShow.done && g++ < 200) skipCurrentBattle();
    return liveShow;
  }

  // ---------- Lanzadores estrictos (solo si toca en calendario y NO fue jugado esta temporada) ----------
  function rebuildAutoQualifiers(discardManual) {
    const natEv = modState.schedule.find(e => e.key === 've_nacional');
    const targetSlots = (natEv && natEv.size) || 16;
    const list = [];
    const seen = new Set();
    const lfvSet = new Set(modState.lfvQualifiedIds || []);
    const judgeNames = getJudgeNamesSet();
    const pushUnique = (mcId, source) => {
      if (!mcId || seen.has(mcId)) return;
      const mc = getMcById(mcId);
      if (!mc || isMcLocked(mc) || isJudgeInSet(mc, judgeNames)) return;
      seen.add(mcId);
      list.push({ mcId, source });
    };

    const rsg = modState.schedule.find(e => e.key === 've_rsg');
    const rsgId = (rsg && rsg.championId) || modState.rsgCupoId;
    if (rsgId && !lfvSet.has(rsgId)) pushUnique(rsgId, 'Campeón RSG (Cupo Directo)');
    const rdp = modState.schedule.find(e => e.key === 've_rdp');
    if (rdp && rdp.championId && !lfvSet.has(rdp.championId)) pushUnique(rdp.championId, 'Campeón RDP (Cupo Directo)');

    const crv = modState.schedule.find(e => e.key === 've_crv');
    if (crv && crv.championId && !lfvSet.has(crv.championId)) pushUnique(crv.championId, 'Campeón CRV (Cupo Directo)');
    if (!discardManual) {
      (modState.confirmedQualifiers || []).forEach(q => { if (q.source === 'Elección Manual CEO') pushUnique(q.mcId, q.source); });
    }

    const ranked = getAvailableMCs().slice().sort((a, b) => (b.overall + b.hype * 0.2) - (a.overall + a.hype * 0.2));
    for (let i = 0; i < ranked.length && list.length < targetSlots; i++) pushUnique(ranked[i].id, 'Audición / Elección');

    modState.confirmedQualifiers = list.slice(0, targetSlots);
    saveModState();
    return modState.confirmedQualifiers;
  }

  const CRV_PLAZAS = ['Plaza Andrés Bello · Valencia', 'Parque Valencia · Valencia', 'Plaza de Los Guayos · Carabobo'];

  function startScheduledVfEvent(key, silent) {
    const ev = modState.schedule.find(e => e.key === key);
    if (!ev) return { error: 'Evento no encontrado.' };
    if (ev.played) return { error: 'Este torneo ya se disputó esta temporada. Avanza a la siguiente temporada.' };
    if (modState.day < ev.day) return { error: `Aún no llega la fecha (${fmtDay(modState.year, ev.day)}). Avanza el calendario.` };

    if (ev.isLfv) {
      return { lfvJornada: playLfvJornada(ev.jornadaIdx, !!silent) };
    }
    if (key.startsWith('ve_rb_nat_')) {
      return startForeignRbNational(key.replace('ve_rb_nat_', ''));
    }
    if (key === 've_intl') {
      return startVfIntlFinal();
    }
    if (key === 've_fms_intl') {
      return startVfFmsIntl();
    }

    if (key === 've_nacional') {
      const targetSize = ev.size || 16;
      if (modState.confirmedQualifiers.length < targetSize) rebuildAutoQualifiers();
      const parts = modState.confirmedQualifiers.map(q => getMcById(q.mcId)).filter(Boolean).slice(0, targetSize);
      return { show: createLiveBracket({ kind: 've_nacional', compId: 've_nacional', title: `${ev.name} ${modState.year}`, venue: modState.nationalVenueCity, size: targetSize, isPlaza: false, participants: parts }) };
    }
    if (ev.isCircuit && modState.schedule.some(e => e.key === 've_rsg_f1') && key.startsWith('ve_rsg')) return startRsgEvent(ev);
    let pool = getAvailableMCs().slice().sort(() => Math.random() - 0.5).slice(0, ev.size);
    if (key === 've_rsg') {
      const p1 = modState.schedule.find(e => e.key === 've_rsg_p1');
      const p2 = modState.schedule.find(e => e.key === 've_rsg_p2');
      const prevIds = [].concat((p1 && p1.top4Ids) || [], (p2 && p2.top4Ids) || []);
      const jSet = getJudgeNamesSet();
      const fromPrevias = prevIds
        .map(id => getMcById(id))
        .filter(mc => mc && !isMcLocked(mc) && !mc.en_memoria && !mc.solo_eventos_especiales && !isJudgeInSet(mc, jSet));
      if (fromPrevias.length) {
        const used = new Set(fromPrevias.map(m => m.id));
        pool = fromPrevias.concat(pool.filter(m => !used.has(m.id))).slice(0, ev.size);
      }
    }
    if (key === 've_crv' && Math.random() < 0.45) {
      const chang = getMcByName('Chang'), angel = getMcByName('Angel');
      const jSet = getJudgeNamesSet();
      if (chang && angel && !isMcLocked(chang) && !isMcLocked(angel) && !isJudgeInSet(chang, jSet) && !isJudgeInSet(angel, jSet)) {
        pool = [chang, angel].concat(pool.filter(m => m.id !== chang.id && m.id !== angel.id)).slice(0, ev.size);
      }
    }
    if (key === 've_nocaut') {
      const guests = Array.isArray(modState.nocautGuests) ? modState.nocautGuests.slice(0, 2) : [];
      if (guests.length) {
        const gIds = new Set(guests.map(g => g.id));
        pool = guests.concat(pool.filter(m => !gIds.has(m.id))).slice(0, ev.size);
      }
      let emergencySubId = null;
      let absence = modState.pendingSub && modState.pendingSub.key === key ? modState.pendingSub : null;
      if (!absence && Math.random() < 0.12 && pool.length >= 2) {
        const ids = pool.map(m => m.id);
        absence = { key, absentId: ids[ids.length - 1], poolIds: ids, excludeIds: ids };
      }
      if (absence) {
        // El cuadro se sortea en cada intento: sin guardarlo, el suplente elegido entraría en otro torneo
        pool = absence.poolIds.map(getMcById).filter(Boolean);
        const asks = !silent && modState.gameScope !== 'observador';
        const sub = asks ? getMcById(absence.subId) : pickEmergencySub(absence.excludeIds);
        if (asks && !sub && getSubCandidates(absence.excludeIds).length) {
          modState.pendingSub = absence;
          saveModState();
          return { needSub: true };
        }
        const outIdx = pool.findIndex(m => m.id === absence.absentId);
        if (sub && outIdx >= 0) {
          const outMc = pool[outIdx];
          pool[outIdx] = sub;
          emergencySubId = sub.id;
          addVfNews(`✈️ Baja de última hora en La Nocaut: ${outMc.name} no pudo asistir; entra el suplente de plaza ${sub.name}.`, 'info');
        }
        modState.pendingSub = null;
      }
      return {
        show: createLiveBracket({
          kind: key,
          compId: key,
          meta: Object.assign(guests.length ? { hasForeign: true, guests: guests.map(g => g.name) } : {}, emergencySubId ? { emergencySubId } : {}),
          title: `${ev.name} ${modState.year}`,
          venue: pick(['Caracas', 'Valencia', 'Maracay']),
          host: 'Pandemonio',
          size: ev.size,
          isPlaza: false,
          participants: pool
        })
      };
    }
    return { show: createLiveBracket({ kind: key, compId: key, title: `${ev.name} ${modState.year}`, venue: key === 've_crv' ? pick(CRV_PLAZAS) : (ev.isPlaza ? 'Plaza · Venezuela' : pick(['Caracas', 'Valencia', 'Maracay'])), size: ev.size, isPlaza: ev.isPlaza, participants: pool }) };
  }

  function startComedyShowmatch() {
    const comedyMcs = modState.mcDatabase.filter(m => m.isComedy && !isMcLocked(m) && !m.en_memoria);
    if (comedyMcs.length < 2) return { error: 'No hay suficientes MCs de Comedia disponibles.' };
    const pair = comedyMcs.slice().sort(() => Math.random() - 0.5).slice(0, 2);
    addVfNews(`😂 Showmatch de Comedia confirmado: ${pair[0].name} vs ${pair[1].name}.`, 'good');
    return {
      show: createLiveBracket({
        kind: 've_2k',
        compId: 've_showmatch_comedia',
        title: `Showmatch de Comedia · ${pair[0].name} vs ${pair[1].name}`,
        venue: 'Los Dos Caminos (2K) · Caracas',
        size: 2,
        isPlaza: true,
        participants: pair
      })
    };
  }

  function runNocheDeInvitados(playMainLive) {
    if (!modState.nocheInvitadosReady) return { error: 'La Noche de Invitados aún no se ha activado esta temporada.' };
    modState.nocheInvitadosReady = false;
    let cards = Array.isArray(modState.nocheInvitadosCard) && modState.nocheInvitadosCard.length === 3
      ? modState.nocheInvitadosCard
      : null;
    if (!cards) {
      const jSet = getJudgeNamesSet();
      const locals = getAvailableMCs({ minOverall: 80 });
      const streets = getAvailableMCs().filter(m => m.isStreet);
      const foreign = getForeignFmsPool().filter(f => !jSet.has(String(f.name || '').trim().toLowerCase()))[0];
      cards = [
        { label: 'Estelar Internacional', a: locals[0], b: foreign },
        { label: 'Revancha Clásica', a: locals[1] || locals[0], b: locals[2] || locals[1] },
        { label: 'Duelo Estilo Street', a: streets[0] || locals[3], b: streets[1] || locals[4] }
      ];
    }
    modState.nocheInvitadosCard = null;
    const m1A = cards[0].a, m1B = cards[0].b;
    const m2A = cards[1].a, m2B = cards[1].b;
    const m3A = cards[2].a, m3B = cards[2].b;

    const totalViews = Math.round(1400000 + Math.random() * 900000);
    modState.company.reputation = (modState.company.reputation || 120) + 18;
    [m1A, m2A, m2B, m3A, m3B].forEach(m => { if (m && !m.isForeign) applyMcStatDelta(getMcById(m.id) || m, 'hype', 10); });

    const judges = getSelectedJudges();
    // Con playMainLive el estelar solo se disputa en vivo
    const resolved = (playMainLive ? cards.slice(1) : cards).map(c => {
      const viral = rollViralBattle(c.a, c.b, 've_exhibicion_2k');
      announceViral(viral, c.a, c.b);
      const v = evaluateJudgeVerdict(c.a, c.b, judges, { isPlaza: true });
      const w = v.outcome === 'B' ? c.b : c.a;
      const l = v.outcome === 'B' ? c.a : c.b;
      modState.exhibitionsHistory.unshift({
        date: fmtDay(modState.year, modState.day) + ' ' + modState.year,
        venue: `Los Dos Caminos (2K) · ${c.label}`,
        fon: 'Sthonny',
        winner: w.name,
        loser: l.name,
        isForeign: !!(c.a.isForeign || c.b.isForeign),
        views: Math.round(totalViews / 3 * (viral ? viral.bonus_vistas : 1))
      });
      return { label: c.label, a: c.a, b: c.b, winner: w, loser: l, verdict: v.label };
    });

    addVfNews(`🌟 Noche de Invitados en Los 2K: ${m1A.name} vs ${m1B.name}, ${m2A.name} vs ${m2B.name} y duelo Street ${m3A.name} vs ${m3B.name} (▶ ${totalViews.toLocaleString('es-ES')} vistas · +18 Rep).`, 'good');
    saveModState();

    if (playMainLive && m1A && m1B) {
      return {
        cards: resolved,
        totalViews,
        repGain: 18,
        show: createLiveBracket({
          kind: 've_2k',
          compId: 've_exhibicion_2k',
          meta: { hasForeign: true, nocheInvitados: true },
          title: `Noche de Invitados (Estelar) · ${m1A.name} vs ${m1B.name}`,
          venue: 'Los Dos Caminos (2K) · Caracas',
          size: 2,
          isPlaza: true,
          participants: [m1A, m1B]
        })
      };
    }
    return { cards: resolved, totalViews, repGain: 18 };
  }

  // ---------- Invitar Extranjeros de FMS a Venezuela (Los 2K y La Nocaut) ----------
  function getForeignFmsPool() {
    const core = getCore();
    const out = [];
    const seen = new Set();
    if (core && core.REAL_PRESET) {
      Object.entries(core.REAL_PRESET).forEach(([country, list]) => {
        if (country.toLowerCase() === 'venezuela' || !Array.isArray(list)) return;
        list.forEach(([name, niv, fam]) => {
          const low = String(name || '').toLowerCase();
          if (!low || seen.has(low)) return;
          seen.add(low);
          out.push({
            id: 'ext_' + country.replace(/\W+/g, '') + '_' + name.replace(/\W+/g, ''),
            name,
            country,
            city: country,
            overall: niv || 78,
            reputation: fam || 75,
            hype: Math.min(99, fam || 75),
            style: (core.STYLE_PRESET && core.STYLE_PRESET[name]) || 'Punchline',
            isForeign: true,
            photo: (core.FACES && core.FACES[name]) || null
          });
        });
      });
    }
    if (!out.length) {
      FALLBACK_FOREIGN_MCS.forEach((f, i) => {
        out.push({
          id: 'ext_fb_' + i + '_' + f.name.replace(/\W+/g, ''),
          name: f.name,
          country: f.country,
          city: f.country,
          overall: f.overall,
          reputation: f.reputation,
          hype: f.reputation,
          style: f.style,
          isForeign: true,
          photo: null
        });
      });
    }
    return out.sort((a, b) => (b.reputation + b.overall) - (a.reputation + a.overall));
  }

  function foreignInviteCost(mc) {
    if (!mc) return 4000;
    return Math.max(2500, Math.round((((mc.overall || 80) * 45) + ((mc.reputation || 80) * 70)) / 100) * 100);
  }

  function exhibitionCost(mc) {
    if (!mc) return 1500;
    if (mc.isForeign) return foreignInviteCost(mc);
    return Math.max(800, Math.round((((mc.overall || 75) * 18) + ((mc.reputation || 70) * 22)) / 100) * 100);
  }

  // Pool unificado para selector visual de Exhibición (Venezolanos activos + Extranjeros FMS CEO, sin jurados asignados)
  function getAllExhibitionMCs() {
    const jSet = getJudgeNamesSet();
    const locals = getAvailableMCs().map(m => Object.assign({}, m, {
      country: 'Venezuela',
      isForeign: false,
      cost: exhibitionCost(m)
    }));
    const foreigns = getForeignFmsPool()
      .filter(f => !jSet.has(String(f.name || '').trim().toLowerCase()))
      .map(f => Object.assign({}, f, { cost: foreignInviteCost(f) }));
    return locals.concat(foreigns).sort((a, b) => (b.reputation + b.overall) - (a.reputation + a.overall));
  }

  // Permite cualquier cruce: VE vs Extranjero, VE vs VE, o Extranjero vs Extranjero en suelo venezolano
  function startCustomExhibition(idA, idB) {
    if (modState.phase !== 'live') return { error: 'La temporada ya cerró. Inicia la siguiente temporada.' };
    if (!idA || !idB || idA === idB) return { error: 'Elige dos freestylers distintos.' };
    const pool = getAllExhibitionMCs();
    const a = pool.find(x => x.id === idA);
    const b = pool.find(x => x.id === idB);
    if (!a || !b) return { error: 'Alguno de los freestylers no está disponible.' };

    const totalCost = (a.cost || exhibitionCost(a)) + (b.cost || exhibitionCost(b));
    if ((modState.company.money || 0) < totalCost) {
      return { error: `Presupuesto insuficiente (el cruce cuesta ${totalCost.toLocaleString('es-ES')} €).` };
    }
    const hasForeign = !!(a.isForeign || b.isForeign);
    modState.company.money -= totalCost;
    modState.company.expenses = (modState.company.expenses || 0) + totalCost;

    const tag = hasForeign ? 'Exhibición Internacional' : 'Exhibición Los Dos Caminos (2K)';
    addVfNews(`${hasForeign ? '✈️' : '🎤'} ${tag}: ${a.name} (${a.country}) vs ${b.name} (${b.country}) en Venezuela (caché ${totalCost.toLocaleString('es-ES')} €).`, 'good');
    saveModState();

    const booked = {
      show: createLiveBracket({
        kind: 've_2k',
        compId: 've_exhibicion_2k',
        meta: { hasForeign, customExhibition: true },
        title: `${tag} · ${a.name} vs ${b.name}`,
        venue: hasForeign ? 'Caracas · Sede Especial Venezuela' : 'Los Dos Caminos (2K) · Caracas',
        size: 2,
        isPlaza: !hasForeign,
        participants: [a, b]
      })
    };
    // El show no se guarda: si no llega a jugarse, el caché se devuelve
    modState.pendingFee = totalCost;
    saveModState();
    return booked;
  }

  function returnFee(state) {
    const fee = state.pendingFee;
    if (!fee) return false;
    state.pendingFee = 0;
    state.company.money += fee;
    state.company.expenses = Math.max(0, (state.company.expenses || 0) - fee);
    return true;
  }

  function refundPendingFee() {
    if (returnFee(modState)) saveModState();
  }

  function inviteForeignToExhibition(foreignId, localMcId) {
    const local = (localMcId && getMcById(localMcId)) || getAvailableMCs({ minOverall: 83 })[0] || getAvailableMCs()[0];
    return startCustomExhibition(local ? local.id : null, foreignId);
  }

  function inviteForeignToNocaut(foreignId) {
    const noc = modState.schedule.find(e => e.key === 've_nocaut');
    if (noc && noc.played) return { error: 'La Nocaut (K.O.) ya se disputó esta temporada.' };
    modState.nocautGuests = modState.nocautGuests || [];
    if (modState.nocautGuests.length >= 2) return { error: 'Máximo 2 invitados extranjeros por edición de La Nocaut.' };
    if (modState.nocautGuests.some(g => g.id === foreignId)) return { error: 'Ese MC extranjero ya está confirmado en La Nocaut.' };

    const foreign = getForeignFmsPool().find(x => x.id === foreignId);
    if (!foreign) return { error: 'MC extranjero no encontrado.' };
    const cost = foreignInviteCost(foreign);
    if ((modState.company.money || 0) < cost) return { error: `Presupuesto insuficiente (${foreign.name} pide ${cost.toLocaleString('es-ES')} €).` };

    modState.company.money -= cost;
    modState.company.expenses = (modState.company.expenses || 0) + cost;
    modState.nocautGuests.push(Object.assign({}, foreign, { cost }));
    addVfNews(`✈️ ${foreign.name} (${foreign.country}) confirmado como invitado especial en La Nocaut (K.O.) ${modState.year}.`, 'good');
    saveModState();
    return { guest: foreign, cost };
  }

  function removeNocautGuest(foreignId) {
    const noc = modState.schedule.find(e => e.key === 've_nocaut');
    if (noc && noc.played) return { error: 'La Nocaut ya se disputó.' };
    const idx = (modState.nocautGuests || []).findIndex(g => g.id === foreignId);
    if (idx < 0) return { error: 'Invitado no encontrado.' };
    const removed = modState.nocautGuests.splice(idx, 1)[0];
    modState.company.money += (removed.cost || 0);
    modState.company.expenses = Math.max(0, (modState.company.expenses || 0) - (removed.cost || 0));
    saveModState();
    return { removed };
  }

  // ---------- Decisión de Sede Internacional en Venezuela ----------
  function resolveHostDecision(accept, offer) {
    if (!offer) return { error: 'Oferta inválida.' };
    if (!accept) {
      addVfNews(`🌍 Venezuela rechazó albergar ${offer.name} ${modState.year}; la sede pasa a otro país.`, 'info');
      saveModState();
      return { accepted: false };
    }
    if ((modState.company.money || 0) < offer.cost) {
      return { error: `Presupuesto insuficiente: necesitas ${offer.cost.toLocaleString('es-ES')} € para la inversión logística.` };
    }
    modState.company.money = modState.company.money - offer.cost + offer.income;
    modState.company.expenses = (modState.company.expenses || 0) + offer.cost;
    modState.company.income = (modState.company.income || 0) + offer.income;
    modState.company.reputation = (modState.company.reputation || 120) + offer.rep;

    modState.hostedInternationals = modState.hostedInternationals || [];
    modState.hostedInternationals.unshift({
      year: modState.year,
      id: offer.id,
      name: offer.name,
      venue: 'Venezuela',
      cost: offer.cost,
      income: offer.income,
      rep: offer.rep,
      views: offer.views
    });
    if (offer.id === 'rb_intl') {
      modState.intlFinal = modState.intlFinal || { venue: 'Sede Internacional', played: false, champion: null, bracket: null, veRepName: null };
      modState.intlFinal.venue = 'Venezuela';
    } else {
      modState.fmsIntl = modState.fmsIntl || buildInitialFmsIntl();
      modState.fmsIntl.venue = 'Venezuela';
      modState.fmsIntl.eventName = offer.name;
    }

    const core = getCore();
    const curS = core && typeof core.cur === 'function' ? core.cur() : null;
    if (curS) {
      if (offer.id === 'rb_intl' && curS.rb && curS.rb.inter) curS.rb.inter.sede = 'Venezuela';
      if (offer.id !== 'rb_intl' && curS.intl) curS.intl.sede = 'Venezuela';
    }

    const msg = `🇻🇪 ¡Venezuela será sede oficial de ${offer.name} ${modState.year}! (+${offer.rep} Rep · +${offer.income.toLocaleString('es-ES')} €).`;
    addVfNews(msg, 'good');
    modState.internationalNews.unshift({ year: modState.year, tag: offer.name, text: `Sede oficial confirmada en Venezuela (${offer.year || modState.year}).` });
    modState.internationalNews = modState.internationalNews.slice(0, 16);
    saveModState();
    return { accepted: true, offer };
  }

  // ---------- Showcases / Versus de Cantantes en LFV (sin alterar tabla de puntos) ----------
  function findShowcaseArtist(idOrName) {
    const key = String(idOrName || '').trim().toLowerCase();
    return (modState.showcaseArtists || []).find(a => (a.id && a.id.toLowerCase() === key) || (a.name && a.name.toLowerCase() === key)) || null;
  }

  function addShowcaseArtist(payload) {
    const obj = typeof payload === 'string' ? { name: payload } : (payload || {});
    const clean = String(obj.name || '').trim();
    if (!clean) return { error: 'Ponle un nombre al cantante.' };
    modState.showcaseArtists = modState.showcaseArtists || clone(DEFAULT_SHOWCASE_ARTISTS);
    if (modState.showcaseArtists.some(a => a.name.toLowerCase() === clean.toLowerCase())) {
      return { error: 'Ese cantante ya está en la lista.' };
    }
    const artist = normalizeArtistEntry({
      id: uid('art'),
      name: clean,
      fame: obj.fame,
      hype: obj.hype,
      genre: obj.genre || 'Rap / Urbano',
      photo: obj.photo || null
    }, modState.showcaseArtists.length);
    modState.showcaseArtists.push(artist);
    saveModState();
    return { artist };
  }

  function scheduleLfvShowcase(idOrNameA, idOrNameB, jornadaNum) {
    const lfv = modState.lfv;
    if (!lfv || lfv.finished) return { error: 'La VFL ya terminó todas sus jornadas esta temporada.' };
    const curJNum = lfv.played + 1;
    const jNum = jornadaNum != null ? parseInt(jornadaNum, 10) : curJNum;
    if (jNum !== curJNum) {
      return { error: `No puedes programar un showcase por adelantado. Solo aplica para la jornada actual (J${curJNum}).` };
    }
    const already = (modState.lfvShowcases || []).some(s => s.year === modState.year && s.jornada === jNum);
    if (already) return { error: `Ya hay un showcase confirmado para la Jornada ${jNum}.` };
    const artA = findShowcaseArtist(idOrNameA);
    const artB = findShowcaseArtist(idOrNameB);
    if (!artA || !artB || artA.id === artB.id) return { error: 'Elige dos cantantes distintos para el Showcase / Versus.' };

    const cost = (artA.cost || 1800) + (artB.cost || 1800);
    if ((modState.company.money || 0) < cost) return { error: `Presupuesto insuficiente (el showcase cuesta ${cost.toLocaleString('es-ES')} €).` };

    const power = (artA.fame + artB.fame + artA.hype + artB.hype) / 4;
    const views = Math.round((320000 + power * 5200) * (0.9 + Math.random() * 0.25));
    const taquilla = Math.round(power * 95);
    const income = taquilla + Math.round(views * 0.0065);
    const hypeBoost = Math.round(7 + (power - 70) * 0.25);

    modState.company.money = modState.company.money - cost + income;
    modState.company.expenses = (modState.company.expenses || 0) + cost;
    modState.company.income = (modState.company.income || 0) + income;
    modState.company.reputation = (modState.company.reputation || 120) + 6;

    const item = {
      id: uid('shw'),
      year: modState.year,
      jornada: jNum,
      artistA: artA.name,
      artistB: artB.name,
      cost,
      views,
      taquilla,
      income,
      hypeBoost
    };
    modState.lfvShowcases = modState.lfvShowcases || [];
    modState.lfvShowcases.unshift(item);
    addVfNews(`🎵 Showcase VFL (Jornada ${jNum}): ${artA.name} vs ${artB.name} (+${hypeBoost} Hype · ${views.toLocaleString('es-ES')} vistas · +${income.toLocaleString('es-ES')} €).`, 'good');
    saveModState();
    return { showcase: item };
  }

  function applyFmsLfvShowcase(jornadaIdx, idOrNameA, idOrNameB) {
    const core = getCore();
    const fms = getFmsState();
    const s = core && typeof core.cur === 'function' ? core.cur() : null;
    if (!fms || !s || !s.leagues || !s.leagues.fms_venezuela) return { error: 'VFL no está activa en esta partida de FMS CEO.' };
    const L = s.leagues.fms_venezuela;
    L.vfShowcases = L.vfShowcases || {};
    if (L.vfShowcases[jornadaIdx]) return { error: 'Ya hay un showcase cerrado en esta jornada.' };
    const artA = findShowcaseArtist(idOrNameA);
    const artB = findShowcaseArtist(idOrNameB);
    if (!artA || !artB || artA.id === artB.id) return { error: 'Elige dos cantantes distintos.' };

    const cost = (artA.cost || 1800) + (artB.cost || 1800);
    if (!fms.company.infinite && fms.company.money < cost) return { error: `No te llega: el showcase cuesta ${cost.toLocaleString('es-ES')} €.` };

    const power = (artA.fame + artB.fame + artA.hype + artB.hype) / 4;
    const views = Math.round((340000 + power * 5400) * (0.92 + Math.random() * 0.22));
    const taquilla = Math.round(power * 98);
    const viewsMoney = Math.round(views * 0.0065);
    const income = taquilla + viewsMoney;
    const hypeBoost = Math.round(7 + (power - 70) * 0.25);

    fms.company.money = fms.company.money - cost + income;
    if (s.fin) {
      s.fin.production = (s.fin.production || 0) + cost;
      s.fin.income = (s.fin.income || 0) + income;
      s.fin.views = (s.fin.views || 0) + viewsMoney;
    }
    L.hype = clamp((L.hype || 60) + hypeBoost, 1, 99);
    L.income = (L.income || 0) + income;
    L.vfShowcases[jornadaIdx] = { artistA: artA.name, artistB: artB.name, cost, views, taquilla, income, hypeBoost };
    if (typeof window.addLog === 'function') {
      window.addLog(s, s.day || 0, `🎵 Showcase VFL (J${jornadaIdx + 1}): <b>${artA.name} vs ${artB.name}</b> · +${hypeBoost} hype · ▶ ${views.toLocaleString('es-ES')} vistas · Taquilla +${taquilla.toLocaleString('es-ES')} € (+${income.toLocaleString('es-ES')} € total).`, 'good');
    }
    if (core && typeof core.save === 'function') core.save();
    return { showcase: L.vfShowcases[jornadaIdx] };
  }

  function canRunExhibition2k() {
    if (modState.phase !== 'live') return false;
    if (modState.pendingExhibition2k || modState.summerState.pendingRematchRival) return true;
    return (modState.day - (modState.lastExhibitionDay || -40)) >= 30;
  }

  function startExhibition2k(customParticipants) {
    if (!canRunExhibition2k()) return { error: 'Debes avanzar al menos 30 días en el calendario antes de organizar otra exhibición en Los 2K.' };
    let parts = null;
    if (customParticipants && customParticipants.length === 2) {
      parts = customParticipants;
    } else if (Array.isArray(modState.pendingExhibition2kPair) && modState.pendingExhibition2kPair.length === 2) {
      const a = getMcById(modState.pendingExhibition2kPair[0]);
      const b = getMcById(modState.pendingExhibition2kPair[1]);
      if (a && b && a.id !== b.id) parts = [a, b];
    }
    if (!parts) {
      parts = getAvailableMCs({ minOverall: 83 }).slice().sort(() => Math.random() - 0.5).slice(0, 2);
    }
    const title = parts && parts.length === 2
      ? `Exhibición Los 2K · ${parts[0].name} vs ${parts[1].name}`
      : `Exhibición Los Dos Caminos (2K) · ${fmtDay(modState.year, modState.day)}`;
    return { show: createLiveBracket({ kind: 've_2k', compId: 've_exhibicion_2k', title, venue: 'Los Dos Caminos (2K) · Caracas', size: 2, isPlaza: true, participants: parts }) };
  }

  // ---------- Sincronización con FMS CEO (LFV + Street + Trebor/Proser + DJs + Horus de la Tierra + 112 MCs) ----------
  function syncIntoFmsCore() {
    const core = getCore();
    if (!core) return;

    if (core.LOGOS) {
      core.LOGOS.fms_venezuela = 'src/mods/vfceo/assets/lfv-logo.png';
    }

    if (Array.isArray(core.LEAGUES)) {
      const lfv = core.LEAGUES.find(l => l.key === 'fms_venezuela');
      if (lfv) {
        lfv.name = 'VFL (Venezuela Freestyle League)';
        lfv.short = 'VFL';
        lfv.badge = '#6D071A';
        delete lfv.sbx;
      }
    }

    if (core.STYLES && !core.STYLES.Street) {
      core.STYLES.Street = {
        v: 1.05, m: { deluxe: 3, easy: 3, min: 3, tema: -2 }, views: 1.12,
        txt: 'Freestyle de plaza, crudo, actitud y códigos locales. Destaca en plazas, 2K y cruces contra estilos ultra-técnicos.'
      };
    }

    if (Array.isArray(window.SPEAKERS)) {
      modState.hostsPool.forEach(h => {
        const ex = window.SPEAKERS.find(s => s.name.toLowerCase() === h.name.toLowerCase());
        const rec = { name: h.name, cost: h.cost || 1600, country: 'Venezuela', fx: h.fx || 'bhype', v: h.v || 4, vf: h.vf || 4, photo: h.photo || null, txt: h.pasiva || h.txt };
        if (ex) Object.assign(ex, rec);
        else window.SPEAKERS.push(rec);
        if (h.photo && typeof window.EXTRA_IMG === 'object' && window.EXTRA_IMG) {
          window.EXTRA_IMG['spk_' + h.name.toLowerCase().replace(/[^a-z]/g, '')] = h.photo;
        }
      });
    }

    if (Array.isArray(window.DJS)) {
      modState.djsPool.forEach(d => {
        const ex = window.DJS.find(x => x.name.toLowerCase() === d.name.toLowerCase());
        const rec = { name: d.name, cost: d.cost || 1800, country: 'Venezuela', fx: d.fx || 'locptb', v: d.v || 0.08, vf: d.vf || 0.04, photo: d.photo || null, txt: d.pasiva || d.txt };
        if (ex) Object.assign(ex, rec);
        else window.DJS.push(rec);
        if (d.photo && typeof window.EXTRA_IMG === 'object' && window.EXTRA_IMG) {
          window.EXTRA_IMG['dj_' + d.name.toLowerCase().replace(/[^a-z]/g, '')] = d.photo;
        }
      });
    }

    // Inyectar fotos reales del PDF maestro (respetando fotos exclusivas de VFCEO para Akapellah/Chang/McKlopedia)
    if (core.FACES) {
      core.FACES['Horus Tierra'] = 'src/mods/vfceo/assets/fotos/j_horus_tierra.jpg';
      core.FACES['Horus de la Tierra'] = 'src/mods/vfceo/assets/fotos/j_horus_tierra.jpg';
      modState.hostsPool.forEach(h => { if (h.photo) core.FACES[h.name] = h.photo; });
      modState.djsPool.forEach(d => { if (d.photo) core.FACES[d.name] = d.photo; });
      modState.judgesPool.forEach(j => { if (j.photo && !core.FACES[j.name]) core.FACES[j.name] = j.photo; });
      modState.mcDatabase.forEach(mc => {
        if (mc.photo) {
          core.FACES[mc.name] = mc.photo;
        } else if (!core.FACES[mc.name]) {
          core.FACES[mc.name] = (mc.faceAlias && core.FACES[mc.faceAlias])
            ? core.FACES[mc.faceAlias]
            : (mc.vfceoPhoto || buildMcAvatarDataUri(mc));
        }
      });
    }

    if (Array.isArray(window.JUDGES)) {
      // Limpiar registros antiguos ambiguos de Horus VE o jurados sustituidos
      for (let i = window.JUDGES.length - 1; i >= 0; i--) {
        if ((window.JUDGES[i].name === 'Horus' || window.JUDGES[i].name === 'Horus de la Tierra') && window.JUDGES[i].country === 'Venezuela') {
          window.JUDGES.splice(i, 1);
        }
      }
      modState.judgesPool.forEach(j => {
        const ex = window.JUDGES.find(x => x.name.toLowerCase() === j.name.toLowerCase());
        const rec = {
          name: j.name,
          country: j.pais || j.country || 'Venezuela',
          photo: j.photo || null,
          cost: j.tier === 'legend' ? 2500 : 1000,
          likes: j.likes || ['Flow', 'Street'],
          quiet: !!j.quiet,
          txt: (j.pasiva && j.pasiva.descripcion) || j.nota || 'Jurado oficial de Venezuela'
        };
        if (ex) Object.assign(ex, rec);
        else window.JUDGES.push(rec);
      });
    }

    if (Array.isArray(core.RB_NATS) && !core.RB_NATS.some(r => r.key === 'rb_ven')) {
      const rbVe = { key: 'rb_ven', name: 'Red Bull Venezuela / NSAP', short: 'VEN', countries: ['Venezuela'] };
      core.RB_NATS.push(rbVe);
      if (Array.isArray(core.RB_ALL) && !core.RB_ALL.some(r => r.key === 'rb_ven')) core.RB_ALL.push(rbVe);
    }

    const avail = getAvailableMCs({ includeLocked: false, allowJudges: true });
    if (core.STYLE_PRESET) {
      modState.mcDatabase.forEach(mc => { core.STYLE_PRESET[mc.name] = mc.style || 'Street'; });
    }
    if (core.REAL_PRESET) {
      // Reemplaza por completo la lista de Venezuela con el plantel actualizado (quita a los que ya no figuran)
      core.REAL_PRESET.Venezuela = avail.map(mc => [mc.name, mc.overall, mc.reputation]);
    }
    // FMS solo marca como leyenda a quien esté en esta lista al crear el freestyler.
    if (typeof PRESET_LEGENDS !== 'undefined') {
      avail.forEach(mc => { if (mc.isLegend && !PRESET_LEGENDS.includes(mc.name)) PRESET_LEGENDS.push(mc.name); });
    }
  }

  function syncVenezuelaMCsIntoFmsState() {
    syncIntoFmsCore();
    const core = getCore();
    const fms = getFmsState();
    if (!fms || !Array.isArray(fms.freestylers) || !fms.freestylers.length) return;
    const avail = getAvailableMCs({ includeLocked: false, allowJudges: true });
    // La partida de FMS CEO es del usuario: solo se añaden los MCs que faltan.
    avail.forEach(mc => {
      const names = [mc.name, mc.faceAlias || mc.name].map(n => n.toLowerCase());
      const exists = fms.freestylers.some(f => names.includes((f.name || '').toLowerCase()));
      if (!exists && core && typeof core.uid === 'function') {
        fms.freestylers.push({ id: core.uid('f'), name: mc.name, country: 'Venezuela', nivel: mc.overall, fama: mc.reputation, hype: mc.hype, style: mc.style || 'Street', legend: !!mc.isLegend, photo: mc.photo || null });
      }
    });
  }

  function installVflFmsStaffHooks() {
    // En FMS CEO original, la VFL (fms_venezuela) usa 2 Hosts y 3 DJs en simultáneo
    if (typeof window.spkSlots === 'function' && !window.spkSlots._vflWrapped) {
      const origSpkSlots = window.spkSlots;
      window.spkSlots = function (key) {
        if (key === 'fms_venezuela') return 2;
        return origSpkSlots.apply(this, arguments);
      };
      window.spkSlots._vflWrapped = true;
    }

    function vflDjList(L) {
      if (!L) return [];
      if (!Array.isArray(L.djs)) {
        L.djs = L.dj ? [L.dj] : [];
        L.djCosts = L.dj ? { [L.dj]: L.djCost || 0 } : {};
      }
      L.dj = L.djs[0] || null;
      return L.djs;
    }

    if (typeof window.djVal === 'function' && !window.djVal._vflWrapped) {
      const origDjVal = window.djVal;
      window.djVal = function (key, fx) {
        if (key === 'fms_venezuela' && typeof window.cur === 'function' && typeof window.djBy === 'function' && typeof window.djAmt === 'function') {
          const s = window.cur();
          const L = s && s.leagues && s.leagues[key];
          if (L) {
            let sum = 0;
            vflDjList(L).forEach(n => {
              const d = window.djBy(n);
              if (d && d.fx === fx) sum += window.djAmt(d, key);
            });
            return sum;
          }
        }
        return origDjVal.apply(this, arguments);
      };
      window.djVal._vflWrapped = true;
    }

    if (typeof window.djBusy === 'function' && !window.djBusy._vflWrapped) {
      const origDjBusy = window.djBusy;
      window.djBusy = function (s, key, d) {
        const res = origDjBusy.apply(this, arguments);
        if (res || (typeof window.isWS === 'function' && window.isWS(key))) return res;
        if (key !== 'fms_venezuela' && s && s.leagues && s.leagues.fms_venezuela) {
          if (vflDjList(s.leagues.fms_venezuela).includes(d.name)) return 'DJ de VFL';
        }
        return res;
      };
      window.djBusy._vflWrapped = true;
    }

    if (typeof window.djRefund === 'function' && !window.djRefund._vflWrapped) {
      const origDjRefund = window.djRefund;
      window.djRefund = function (s, L) {
        if (L && L.key === 'fms_venezuela' && Array.isArray(L.djs)) {
          const fms = getFmsState();
          L.djs.forEach(n => {
            const c = (L.djCosts && L.djCosts[n]) || 0;
            if (fms && fms.company) fms.company.money += c;
            if (s && s.fin) s.fin.salaries -= c;
          });
          L.djs = []; L.djCosts = {}; L.dj = null; L.djCost = 0;
          if (typeof window.djVerseOff === 'function') window.djVerseOff(s, L);
          return;
        }
        return origDjRefund.apply(this, arguments);
      };
      window.djRefund._vflWrapped = true;
    }

    if (typeof window.setDJ === 'function' && !window.setDJ._vflWrapped) {
      const origSetDJ = window.setDJ;
      window.setDJ = function (key, name) {
        if (key !== 'fms_venezuela') return origSetDJ.apply(this, arguments);
        const s = window.cur(); if (!s || s.phase !== 'pre') return;
        const L = s.leagues[key]; const fms = getFmsState();
        const list = vflDjList(L); if (!L.djCosts) L.djCosts = {};
        const idx = list.indexOf(name);
        if (idx >= 0) {
          const c = L.djCosts[name] || 0;
          if (fms && fms.company) fms.company.money += c;
          if (s.fin) s.fin.salaries -= c;
          list.splice(idx, 1); delete L.djCosts[name];
          L.dj = list[0] || null;
          if (typeof window.djVerseOff === 'function') window.djVerseOff(s, L);
          if (typeof window.spkRecontract === 'function') window.spkRecontract(s, key);
          if (typeof window.render === 'function') window.render();
          return;
        }
        const d = window.djBy(name); if (!d) return;
        const busy = window.djBusy(s, key, d);
        if (busy) { if (typeof window.toast === 'function') window.toast(`${name} ya es el DJ de otra liga nacional.`); return; }
        if (list.length >= 3) { if (typeof window.toast === 'function') window.toast('Ya tienes los 3 DJs de la VFL. Quita uno primero.'); return; }
        if (fms && fms.company && fms.company.money < d.cost) { if (typeof window.toast === 'function') window.toast(`No te llega: ${name} cobra ${window.money(d.cost)}.`); return; }
        list.push(name); L.djCosts[name] = d.cost; L.dj = list[0];
        if (fms && fms.company) fms.company.money -= d.cost;
        if (s.fin) s.fin.salaries += d.cost;
        if (typeof window.spkRecontract === 'function') window.spkRecontract(s, key);
        if (typeof window.render === 'function') window.render();
      };
      window.setDJ._vflWrapped = true;
    }

    if (typeof window.renderDJBox === 'function' && !window.renderDJBox._vflWrapped) {
      const origRenderDJ = window.renderDJBox;
      window.renderDJBox = function (s, key) {
        if (key !== 'fms_venezuela') return origRenderDJ.apply(this, arguments);
        const L = s.leagues[key]; const fms = getFmsState();
        const list = vflDjList(L);
        const curs = list.map(window.djBy).filter(Boolean);
        const open = (fms && fms.ui && fms.ui['djOpen_' + key]) || curs.length < 3;
        const escFn = window.esc || (x => String(x || ''));
        const card = (d, sel) => {
          const loc = window.djLocal(d, key);
          const busy = !sel && window.djBusy(s, key, d);
          const img = window.djImg(d);
          return `<button class="spk-card dj-card ${sel ? 'on' : ''} ${busy ? 'busy' : ''}" ${busy ? 'aria-disabled="true"' : ''} onclick="setDJ('${key}','${escFn(d.name)}')" title="${sel ? 'Quitar' : 'Elegir'}">
            <span class="spk-ph">${img ? `<img src="${img}" alt="">` : escFn(d.name[0])}</span>
            <span class="spk-body"><span class="spk-nm">${escFn(d.name)}</span>
              <span class="spk-meta">${escFn(d.country)} · <b>${window.moneyK(d.cost)}</b> · <span class="spk-loc ${loc ? 'l' : 'f'}">${loc ? 'Local' : 'Fuera'}</span></span>
              <span class="spk-fx">🎧 ${escFn(window.djTxt(d, key))}</span>
              ${busy ? `<span class="spk-busy">${escFn(busy)}</span>` : ''}${sel ? '<span class="spk-busy" style="color:var(--muted,#9a9aa6)">Toca para quitar</span>' : ''}</span></button>`;
        };
        const all = (window.DJS || []).slice().sort((a, b) => (window.djLocal(b, key) - window.djLocal(a, key)) || (b.cost - a.cost) || a.name.localeCompare(b.name));
        return `<div class="spk-box dj-box"><div class="spk-head"><h3>🎧 DJs <small class="step-note">${curs.length}/3</small></h3>${curs.length ? `<button class="btn small" onclick="state.ui['djOpen_${key}']=!state.ui['djOpen_${key}']; render()">${open ? 'Ocultar' : 'Cambiar'}</button>` : '<span class="tag-mini pend">Obligatorio · 3</span>'}</div>
          <p class="step-note" style="margin:-4px 0 8px">La VFL usa hasta 3 DJs en simultáneo. Un DJ local aplica su pasiva completa; uno de fuera, a la mitad.</p>
          ${curs.length ? `<div class="spk-grid sel">${curs.map(d => card(d, true)).join('')}</div>` : ''}
          ${open ? `<div class="spk-grid">${all.filter(d => !list.includes(d.name)).map(d => card(d, false)).join('')}</div>` : ''}</div>`;
      };
      window.renderDJBox._vflWrapped = true;
    }

    if (typeof window.renderLeague === 'function' && !window.renderLeague._vflWrapped) {
      const origRL = window.renderLeague;
      window.renderLeague = function (key) {
        let html = origRL.apply(this, arguments);
        if (key === 'fms_venezuela' && typeof window.cur === 'function') {
          const s = window.cur();
          const L = s && s.leagues && s.leagues[key];
          if (s && s.phase !== 'pre' && L && Array.isArray(L.djs) && L.djs.length > 1) {
            const escFn = window.esc || (x => String(x || ''));
            const extraRows = L.djs.slice(1).map(n => window.djBy(n)).filter(Boolean).map(dj => {
              const im = window.djImg(dj);
              return `<div class="spk-live">${im ? `<img src="${im}" alt="">` : ''}<span>🎧 DJ: <b>${escFn(dj.name)}</b> · ${escFn(window.djTxt(dj, key))}</span></div>`;
            }).join('');
            const marker = '<span>🎧 DJ:';
            const idx = html.indexOf(marker);
            if (idx >= 0) {
              const endDiv = html.indexOf('</div>', idx);
              if (endDiv >= 0) html = html.slice(0, endDiv + 6) + extraRows + html.slice(endDiv + 6);
            }
          }
        }
        return html;
      };
      window.renderLeague._vflWrapped = true;
    }
  }

  function installFmsHooks() {
    syncIntoFmsCore();
    syncVenezuelaMCsIntoFmsState();
    installVflFmsStaffHooks();
    if (typeof window.generatePool === 'function' && !window.generatePool._vfceoWrapped) {
      const orig = window.generatePool;
      window.generatePool = function () {
        syncIntoFmsCore();
        const res = orig.apply(this, arguments);
        try { syncVenezuelaMCsIntoFmsState(); } catch (e) {}
        return res;
      };
      window.generatePool._vfceoWrapped = true;
    }
    if (typeof window.syncRealPool === 'function' && !window.syncRealPool._vfceoWrapped) {
      const orig = window.syncRealPool;
      window.syncRealPool = function () {
        const core = getCore();
        const full = core && core.REAL_PRESET && core.REAL_PRESET.Venezuela;
        if (!full) return orig.apply(this, arguments);
        // El original compara solo por nombre: sin esto duplica a quien la partida ya tiene bajo su alias.
        const have = new Set(getFmsState().freestylers.filter(f => !f.custom).map(f => (f.name || '').toLowerCase()));
        core.REAL_PRESET.Venezuela = full.filter(([name]) => {
          const mc = getMcByName(name);
          return !(mc && mc.faceAlias && have.has(mc.faceAlias.toLowerCase()));
        });
        try { return orig.apply(this, arguments); } finally { core.REAL_PRESET.Venezuela = full; }
      };
      window.syncRealPool._vfceoWrapped = true;
    }
    if (typeof window.load === 'function' && !window.load._vfceoWrapped) {
      const orig = window.load;
      window.load = function () {
        const res = orig.apply(this, arguments);
        try { if (res) syncVenezuelaMCsIntoFmsState(); } catch (e) {}
        return res;
      };
      window.load._vfceoWrapped = true;
    }
    if (modState && modState.summerState && modState.summerState.currentlyAbsent) {
      purgeSummerFromPendingEvents(getMcByName('Summer'));
    }
  }

  window.VFCEO_ENGINE = {
    MESES, MESES_C, daysInYear, dayToDate, dateToDay, fmtDay, monthOf,
    get state() { return modState; },
    get liveShow() { return liveShow; },
    clearLiveShow() { liveShow = null; refundPendingFee(); },
    getCore, getFmsState, save: saveModState,
    reset() { modState = createDefaultModState(); saveModState(); syncIntoFmsCore(); return modState; },
    getBaseData, getCreditsData,
    getCurrentEraInfo, forceNationalBrand, markEraNotified,
    getSelectedJudges, getLfvFiveJudges, getSelectedHosts, getSelectedDjs, toggleVfHost, toggleVfDj, getGlobalJudgesPool, getJudgeNamesSet, isMcLocked, getAvailableMCs, getInMemoriamMCs,
    getMcById, getMcByName, getMcAvatarSrc, getJudgeAvatarSrc, getArtistAvatarSrc,
    purgeJudgesFromQualifiers,
    popPendingModal,
    getRsgRanking,
    hasPendingModal,
    rollViralBattle,
    LFV_FMS_ROUNDS, LFV_VE_VENUES, GAME_SCOPES,
    getLfvRoundRules, completeLfvRound, isEventUserControlled, startNewVfGame, setLfvRoster, isLfvBlocked, isLfvPromotedFixed, toggleLfvSign, keepPrevLfvRoster, releaseAllLfv, autofillLfvRoster, computeLfvStyleVariety, getVfVenueMap, getVfVenueZone, getLfvVenueName, setLfvVenue, randomLfvVenue, randomAllLfvVenues, setLfvManual, unconfirmLfvRound, confirmStartVfSeason, triggerSummerAbsence, getPendingLfvReplacement, getLfvReplacementCandidates, replaceLfvCompetitor, getAscensoRanking, getLfvUsedPairs, setLfvRoundPairings, autoFillLfvRoundPairings, hardResetAllProgress, computeLfvStandings, playLfvJornada,
    startComedyShowmatch, runNocheDeInvitados,
    getTodayVfEvent, getNextPendingVfEvent, getPendingLfvPairingsLock, getNextVfStopInfo, advanceVfDay, advanceVfToNextEvent, startNextVfSeason,
    GAME_MODES, ecoMode, ecoStars, getSponsorState, getSponsorText, assignSponsor, vflSalary, getVflPayroll, setVom, simulateVfToYearEnd, buildVfChampionTweets, startScheduledVfEvent, getPendingSub, chooseSub, FOREIGN_RB_COUNTRIES, startForeignRbNational, simulateAllForeignRbNationals, startVfIntlFinal, startVfFmsIntl, canRunExhibition2k, startExhibition2k, rebuildAutoQualifiers,
    INTL_HOST_OFFERS, DEFAULT_SHOWCASE_ARTISTS,
    getForeignFmsPool, getAllExhibitionMCs, foreignInviteCost, exhibitionCost,
    startCustomExhibition, inviteForeignToExhibition, inviteForeignToNocaut, removeNocautGuest,
    resolveHostDecision, findShowcaseArtist, addShowcaseArtist, scheduleLfvShowcase, applyFmsLfvShowcase, addVfNews,
    playLiveStep, skipCurrentBattle, skipCurrentStage, skipWholeTournament,
    syncIntoFmsCore, syncVenezuelaMCsIntoFmsState, installFmsHooks, uid
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installFmsHooks);
  else installFmsHooks();
})();
