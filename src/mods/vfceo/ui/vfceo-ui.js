(function () {
  'use strict';

  const LOGO_SRC = 'src/mods/vfceo/assets/vfceo-logo.png';
  const LFV_LOGO_SRC = 'src/mods/vfceo/assets/lfv-logo.png';
  const COMP_LOGOS = {
    ve_lfv: LFV_LOGO_SRC,
    ve_rsg: 'src/mods/vfceo/assets/rsg-logo.png',
    ve_rsg_p1: 'src/mods/vfceo/assets/rsg-logo.png',
    ve_rsg_p2: 'src/mods/vfceo/assets/rsg-logo.png',
    ve_crv: 'src/mods/vfceo/assets/crv-logo.png',
    ve_nocaut: 'src/mods/vfceo/assets/knockout-logo.png',
    ve_rdp: 'src/mods/vfceo/assets/rdp-logo.png',
    apartaco: 'src/mods/vfceo/assets/apartaco-logo.png'
  };
  function getRbLogoSrc() {
    try { if (typeof RB_LOGO !== 'undefined' && RB_LOGO) return RB_LOGO; } catch (e) {}
    return LOGO_SRC;
  }
  function getFmsIntlLogoSrc() {
    try { if (typeof LOGOS !== 'undefined' && LOGOS && LOGOS.fms_internacional) return LOGOS.fms_internacional; } catch (e) {}
    const core = E().getCore && E().getCore();
    if (core && core.LOGOS && core.LOGOS.fms_internacional) return core.LOGOS.fms_internacional;
    return LOGO_SRC;
  }
  function compLogoSrc(key) {
    if (key === 've_intl' || String(key || '').startsWith('ve_rb_nat_')) return getRbLogoSrc();
    if (key === 've_fms_intl') return getFmsIntlLogoSrc();
    if (String(key || '').startsWith('ve_rsg')) return COMP_LOGOS.ve_rsg;
    return COMP_LOGOS[key] || LOGO_SRC;
  }
  const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  // Coordenadas exactas del cuadrante simétrico de Red Bull en FMS CEO
  const SH = { CW: 128, CH: 36, GAP: 18, H: 470 };
  SH.W = 7 * SH.CW + 6 * SH.GAP;
  const SH_C = { champ: 96, finA: 196, finB: 242, thA: 352, thB: 398 };

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  // Etiqueta de estilo con el color exacto de FMS CEO (.st-punchline, .st-flow, .st-metrico, .st-ingenio, .st-coherencia, .st-street, etc.)
  function styleTagHtml(styleStr) {
    const raw = styleStr || 'Street';
    const cls = 'st-' + String(raw).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    return `<span class="style-tag ${cls}">${esc(raw)}</span>`;
  }

  function notify(msg) {
    if (typeof window.toast === 'function') window.toast(msg);
  }

  function E() { return window.VFCEO_ENGINE; }
  function fmsState() { return E().getFmsState(); }

  function isModalOpen() {
    const mr = document.getElementById('modalRoot');
    return !!(mr && mr.innerHTML && mr.innerHTML.trim().length > 0);
  }

  function showModal(html, wide) {
    if (typeof window.openModal === 'function') { window.openModal(html, !!wide); return; }
    let root = document.getElementById('modalRoot');
    if (!root) { root = document.createElement('div'); root.id = 'modalRoot'; document.body.appendChild(root); }
    root.innerHTML = `<div class="modal-bg enter" onclick="if(event.target===this)VFCEO_UI.closeModal()"><div class="modal ${wide ? 'wide' : ''}">${html}</div></div>`;
  }

  function hideModal() {
    if (typeof window.closeModal === 'function') window.closeModal();
    else { const r = document.getElementById('modalRoot'); if (r) r.innerHTML = ''; }
    if (_autoSimResume && E().liveShow && !E().liveShow.done) {
      _autoSimResume = false;
      setTimeout(startAutoSim, 180);
    }
  }

  // ---------- Casilla fija discreta de créditos (esquina inferior izquierda) ----------
  function ensureCreditsBadge() {
    let badge = document.getElementById('vfceo-credits-badge');
    const cr = E().getCreditsData();
    const creatorLabel = `${cr.originalCreator.name} (${cr.originalCreator.handle})`;
    if (!badge) {
      badge = document.createElement('button');
      badge.id = 'vfceo-credits-badge';
      badge.type = 'button';
      badge.addEventListener('click', openCreditsModal);
      document.body.appendChild(badge);
    }
    badge.innerHTML = `<span>${esc(cr.badgeTextPrefix || 'Créditos a:')} <b>${esc(creatorLabel)}</b> · FMS CEO</span>`;
  }

  function openCreditsModal() {
    const cr = E().getCreditsData();
    const mem = E().getInMemoriamMCs();
    showModal(`
      <div class="detail-head" style="margin-bottom:8px;"><h2>Créditos Oficiales &amp; En Memoria</h2></div>
      <div class="step" style="margin-bottom:10px;">
        <h3>Motor y Base Original — ${esc(cr.originalCreator.project)}</h3>
        <p class="step-note">${esc(cr.originalCreator.statement)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <a class="btn small primary" href="${esc(cr.originalCreator.xUrl)}" target="_blank" rel="noopener">${esc(cr.originalCreator.handle)} en X</a>
          <a class="btn small" href="${esc(cr.originalCreator.officialUrl)}" target="_blank" rel="noopener">Web Oficial FMS CEO</a>
        </div>
      </div>
      <div class="step" style="margin-bottom:10px;">
        <h3>${esc(cr.fmsTribute.title)}</h3>
        <p class="step-note">${esc(cr.fmsTribute.text)}</p>
      </div>
      <div class="step" style="margin-bottom:12px;">
        <h3>En Memoria — Venezuela</h3>
        <div class="fl-grid" style="margin-top:8px;">
          ${mem.map(mc => `
            <div class="fl-card vf-memorial-card">
              <div class="fl-avatar"><img src="${E().getMcAvatarSrc(mc)}" alt="${esc(mc.name)}"></div>
              <div style="min-width:0;flex:1;"><div class="fname">${esc(mc.name)} <small>Q.E.P.D.</small></div><div class="fcountry">${esc(mc.tributeNote || '')}</div></div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="modal-actions"><button class="btn primary" style="width:100%;" onclick="VFCEO_UI.closeModal()">SEGUIR</button></div>
    `, true);
  }

  function fmtEur(n) {
    return Math.round(n || 0).toLocaleString('es-ES') + ' €';
  }

  // ---------- Modal de evento estilo FMS CEO (1 solo a la vez, nunca encimado) ----------
  function maybeShowPendingModal() {
    if (isModalOpen()) return;
    const card = E().popPendingModal();
    if (!card) return;
    if (card.kind === 'viral') { showViralModal(card); return; }
    if (card.kind === 'chinazo') { showChinazo(card); return; }
    const leftImg = card.leftMc
      ? `<img class="vf-ev-photo" src="${E().getMcAvatarSrc(card.leftMc)}" alt="${esc(card.leftMc.name)}">`
      : `<img class="vf-ev-photo" src="${LOGO_SRC}" alt="VFCEO">`;
    const rightImg = card.rightMc
      ? `<img class="vf-ev-photo" src="${E().getMcAvatarSrc(card.rightMc)}" alt="${esc(card.rightMc.name)}">`
      : '';

    if (card.kind === 'decision_host' && card.offer) {
      window._vfPendingHostOffer = card.offer;
      const canPay = (E().state.company.money || 0) >= card.offer.cost;
      showModal(`
        <div class="vf-ev-modal">
          <div class="vf-ev-tag">${esc(card.tag)}${card.dateLabel ? ' · ' + esc(card.dateLabel) : ''}</div>
          <h2>${esc(card.title)}</h2>
          <div class="vf-ev-photos">${leftImg}</div>
          <p class="step-note" style="font-size:14px;color:var(--white);">${esc(card.desc)}</p>
          <div class="vf-ev-metrics">
            ${(card.metrics || []).map(m => `<span class="${m.positive ? 'vf-metric-pos' : 'vf-metric-neg'}">${esc(m.text)}</span>`).join('')}
          </div>
          <p class="step-note">Presupuesto actual: <b>${fmtEur(E().state.company.money)}</b>${!canPay ? ' (insuficiente para cubrir la inversión)' : ''}</p>
          <div style="display:flex;gap:10px;margin-top:4px;">
            <button class="btn" style="flex:1;padding:11px;" onclick="VFCEO_UI.decideHostOffer(false)">RECHAZAR</button>
            <button class="btn primary" style="flex:1;padding:11px;" ${canPay ? '' : 'disabled'} onclick="VFCEO_UI.decideHostOffer(true)">ACEPTAR</button>
          </div>
        </div>
      `, false);
      return;
    }

    showModal(`
      <div class="vf-ev-modal">
        <div class="vf-ev-tag">${esc(card.tag)}${card.dateLabel ? ' · ' + esc(card.dateLabel) : ''}</div>
        ${card.logo ? `<div style="display:flex;justify-content:center;margin:2px 0;"><img src="${esc(card.logo)}" alt="" style="max-height:46px;max-width:210px;object-fit:contain;"></div>` : ''}
        <h2>${esc(card.title)}</h2>
        <div class="vf-ev-photos">
          ${leftImg}
          ${card.rightMc ? '<div style="font-family:var(--font-display);font-size:26px;color:var(--gold);">VS</div>' : ''}
          ${rightImg}
        </div>
        <p class="step-note" style="font-size:14px;color:var(--white);">${esc(card.desc)}</p>
        <div class="vf-ev-metrics">
          ${(card.metrics || []).map(m => `<span class="${m.positive ? 'vf-metric-pos' : 'vf-metric-neg'}">${esc(m.text)}</span>`).join('')}
        </div>
        <button class="btn primary" style="width:100%;padding:11px;" onclick="${card.needsLfvReplacement ? 'VFCEO_UI.closeModal(); VFCEO_UI.openVfReplacementModal()' : 'VFCEO_UI.viralSeguir()'}">${card.needsLfvReplacement ? 'ELEGIR REEMPLAZO EN LA VFL' : 'SEGUIR'}</button>
      </div>
    `, false);
  }

  function showChinazo(card) {
    const c = window.VFCEO_DATA.chinazo;
    showModal(`
      <div class="vf-ev-modal">
        <div class="vf-ev-tag">${esc(card.where)}</div>
        <h2>${esc(c.titulo)}</h2>
        <div class="vf-ev-photos"><img class="vf-ev-photo" src="${esc(c.imagen)}" alt="${esc(c.personaje)}"></div>
        <p class="step-note" style="font-size:14px;color:var(--white);">En <b>${esc(card.battle)}</b>. <b>${esc(c.personaje)}:</b> <i>"${esc(c.frase)}"</i></p>
        <button class="btn primary" style="width:100%;padding:11px;" onclick="VFCEO_UI.viralSeguir()">SEGUIR</button>
      </div>
    `, false);
  }

  function showViralModal(card) {
    const params = new URLSearchParams({ autoplay: '1', rel: '0' });
    if (card.start_seg != null) params.set('start', card.start_seg);
    if (card.end_seg != null) params.set('end', card.end_seg);
    const src = `https://www.youtube.com/embed/${encodeURIComponent(card.youtube_id)}?${params}`;
    const html = `
      <div class="vf-ev-modal">
        <div class="vf-ev-tag">BATALLA VIRAL</div>
        <h2>${esc(card.titulo)}</h2>
        <iframe class="vf-viral-frame" src="${esc(src)}" title="${esc(card.titulo)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
        <p class="step-note" style="font-size:14px;color:var(--white);">${esc(card.descripcion)}</p>
        <div class="vf-ev-metrics">
          <span class="vf-metric-pos">+${Math.round((card.bonus_vistas - 1) * 100)}% Vistas</span>
          <span class="vf-metric-pos">+${Number(card.bonus_hype)} Hype para ambos</span>
        </div>
        <a class="vf-viral-link" href="${esc(card.url)}" target="_blank" rel="noopener">Ver en YouTube</a>
        <button class="btn primary" style="width:100%;padding:11px;" onclick="VFCEO_UI.viralSeguir()">SEGUIR</button>
      </div>
    `;
    // lock: un clic fuera no cierra el video
    if (typeof window.openModal === 'function') window.openModal(html, true, true);
    else showModal(html, true);
  }

  function renderVfReplacementBanner() {
    const pend = E().getPendingLfvReplacement ? E().getPendingLfvReplacement() : null;
    if (!pend || E().state.gameScope === 'observador') return '';
    return `<div class="banner" style="margin-bottom:14px;border-color:#ff6b6b;background:rgba(109,7,26,0.38);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
      <span>⚠️ <b>Baja en la VFL:</b> <b>${esc(pend.absentMc.name)}</b> quedó ausente de las batallas. Debes elegir un freestyler para ocupar su lugar en la liga antes de seguir avanzando.</span>
      <button class="btn small primary" onclick="VFCEO_UI.openVfReplacementModal()">🔄 Elegir reemplazo</button>
    </div>`;
  }

  function openVfReplacementModal() {
    const season = E().getPendingLfvReplacement ? E().getPendingLfvReplacement() : null;
    const night = season ? null : E().getPendingSub();
    const pend = season || night;
    if (!pend) { notify('No hay ninguna baja pendiente de reemplazo.'); return; }
    const where = pend.key && pend.key === 've_nocaut' ? 'La Nocaut' : 'VFL';
    const q = (window._vfReplQ || '').toLowerCase();
    const sort = window._vfReplSort || 'nivel';
    let list = (night ? night.candidates : E().getLfvReplacementCandidates()).slice();
    if (q) {
      list = list.filter(m =>
        m.name.toLowerCase().includes(q) ||
        (m.styleFull || '').toLowerCase().includes(q) ||
        (m.city || '').toLowerCase().includes(q)
      );
    }
    const sorters = {
      nivel: (a, b) => (b.overall || 0) - (a.overall || 0) || (b.reputation || 0) - (a.reputation || 0),
      fama: (a, b) => (b.reputation || 0) - (a.reputation || 0) || (b.overall || 0) - (a.overall || 0),
      hype: (a, b) => (b.hype || 0) - (a.hype || 0) || (b.overall || 0) - (a.overall || 0)
    };
    list.sort(sorters[sort] || sorters.nivel);

    showModal(`
      <div class="detail-head" style="margin-bottom:8px;">
        <img src="${LFV_LOGO_SRC}" alt="VFL" style="width:32px;height:32px;object-fit:contain;">
        <h2>🔄 Elegir ${night ? 'suplente' : 'reemplazo'} de ${esc(pend.absentMc.name)} · ${where} ${E().state.year}</h2>
      </div>
      <p class="step-note" style="margin-bottom:10px;">${night ? `<b>${esc(pend.absentMc.name)}</b> no puede asistir${pend.reason ? ' por ' + esc(pend.reason) : ''}. Toca el freestyler que entra de suplente solo por esta fecha.` : `<b>${esc(pend.absentMc.name)}</b> quedó ausente del circuito. Toca el freestyler que ocupará su plaza en la VFL para todas las jornadas restantes de la temporada.`}</p>
      <div class="selector-box" style="margin:0;">
        <div class="selector-top">
          <input id="vf_repl_q" class="searchbox" placeholder="Buscar freestyler disponible..." value="${esc(window._vfReplQ || '')}" oninput="window._vfReplQ=this.value; VFCEO_UI.refreshVfReplacementModal()">
          <select onchange="window._vfReplSort=this.value; VFCEO_UI.openVfReplacementModal()" aria-label="Ordenar">
            ${['nivel', 'fama', 'hype'].map(o => `<option value="${o}" ${sort === o ? 'selected' : ''}>Ordenar por ${o}</option>`).join('')}
          </select>
        </div>
        <div class="pick-grid" style="max-height:420px;overflow-y:auto;">
          ${list.map(mc => `<div class="pick-item" onclick="VFCEO_UI.confirmVfReplacement('${esc(mc.id)}')">
            <span class="mini-avatar" style="width:32px;height:32px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
            <div style="min-width:0;">
              <div class="pname">${esc(mc.name)}</div>
              ${styleTagHtml(mc.style || 'Street')}
              <div class="pcountry">${esc(mc.city || 'Venezuela')}</div>
            </div>
            <div class="pick-stats">Nivel <b>${mc.overall}</b><br>Fama <b>${mc.reputation}</b><br>Hype <b>${mc.hype}</b></div>
          </div>`).join('') || '<div class="step-note">Nadie coincide con la búsqueda.</div>'}
        </div>
      </div>
      <div class="modal-actions" style="margin-top:12px;">
        <button class="btn" onclick="VFCEO_UI.closeModal()">Cerrar</button>
      </div>
    `, true);
  }

  // ---------- Modos activos: FMS CEO (+ LFV) y VFCEO ----------
  function currentCustomMode() {
    const fs = fmsState();
    if (!fs) return null;
    if (fs.view.name === 'vfceo_mode' || (!fs.company && fs.ui.menuMode === 'vfceo_mode')) return 'vfceo';
    return null;
  }

  // Controladores de auto-avance suave (torneos ~1.05s/combate y calendario orgánico)
  let _autoSimTimer = null;
  let _autoSimX2 = false;
  let _autoSimResume = false;
  let _calAnimTimer = null;

  function stopAutoSim() {
    if (_autoSimTimer) { clearInterval(_autoSimTimer); _autoSimTimer = null; }
  }

  let _vfCalAnim = null;

  function stopCalAnim() {
    if (_calAnimTimer) { clearInterval(_calAnimTimer); _calAnimTimer = null; }
    _vfCalAnim = null;
    const root = document.getElementById('calAnim');
    if (root) root.innerHTML = '';
  }

  function startAutoSim() {
    stopAutoSim();
    _autoSimResume = false;
    const stepMs = _autoSimX2 ? 520 : 1050;
    const tick = () => {
      const show = E().liveShow;
      if (!show || show.done || isModalOpen() || E().hasPendingModal()) {
        stopAutoSim();
        if (show && !show.done && (isModalOpen() || E().hasPendingModal())) _autoSimResume = true;
        rerender();
        if (E().hasPendingModal()) setTimeout(maybeShowPendingModal, 100);
        return;
      }
      E().skipCurrentBattle();
      rerender();
      if (E().hasPendingModal()) {
        stopAutoSim();
        if (E().liveShow && !E().liveShow.done) _autoSimResume = true;
        setTimeout(maybeShowPendingModal, 120);
      } else if (E().liveShow && E().liveShow.done) {
        stopAutoSim();
        _autoSimResume = false;
        rerender();
      }
    };
    tick();
    if (E().liveShow && !E().liveShow.done && !E().hasPendingModal()) {
      _autoSimTimer = setInterval(tick, stepMs);
    }
  }

  function finishVfCalAnim(tok) {
    if (!_vfCalAnim || (tok && _vfCalAnim.tok !== tok)) return;
    _vfCalAnim = null;
    const root = document.getElementById('calAnim');
    if (root) root.innerHTML = '';

    const res = E().advanceVfToNextEvent();
    if (res.status === 'need_replacement' && res.absentMc) {
      E().state.vfceoTab = 'ligas';
      E().save();
      rerender();
      notify(`${res.absentMc.name} está ausente: elige su reemplazo en la VFL para continuar.`);
      setTimeout(openVfReplacementModal, 100);
      return;
    }
    if (res.status === 'need_pairings' && res.event) {
      const jn = (res.jornadaIdx != null ? res.jornadaIdx : 0) + 1;
      E().state.vfceoTab = 'ligas';
      window._vfLfvJ = res.jornadaIdx != null ? res.jornadaIdx : 0;
      E().save();
      rerender();
      notify(`Quedan ${res.daysLeft} días para la J${jn} de VFL: elige los enfrentamientos (hay que tenerlos 10 días antes).`);
      return;
    }
    if (res.status === 'event_due' && res.event) {
      rerender();
      if (res.event.isLfv) {
        const playRes = E().playLfvJornada(res.event.jornadaIdx);
        if (playRes && playRes.needSub) { openVfReplacementModal(); return; }
        if (playRes && !playRes.error) {
          openVfLfvShow(res.event.jornadaIdx, false);
          return;
        }
        if (playRes && playRes.error) { notify(playRes.error); return; }
      } else {
        const startRes = E().startScheduledVfEvent(res.event.key);
        if (startRes && startRes.needSub) { openVfReplacementModal(); return; }
        if (startRes && !startRes.error) {
          window._vfBattleModalOpen = false;
          if (E().liveShow && (E().liveShow.size === 8 || E().liveShow.size === 16)) {
            openVfKoShow();
          } else {
            rerender();
          }
          return;
        }
      }
      notify(`Hoy toca: ${res.event.name}`);
      return;
    }
    rerender();
    setTimeout(maybeShowPendingModal, 100);
    if (res.status === 'season_done') notify(`Temporada ${E().state.year} completada.`);
  }

  function startOrganicCalAdvance() {
    const st = E().state;
    if (st.phase !== 'live' || _vfCalAnim) return;
    const stopInfo = E().getNextVfStopInfo();
    if (!stopInfo || stopInfo.day <= st.day) {
      _vfCalAnim = { tok: 1 };
      finishVfCalAnim(1);
      return;
    }

    const y = st.year;
    const diy = E().daysInYear(y);
    const target = Math.min(diy - 1, stopInfo.day);
    const byDay = {};
    (st.schedule || []).forEach(ev => { byDay[ev.day] = ev; });

    let html = `<div class="ca" role="dialog" aria-label="Avanzando el calendario">
      <div class="ca-top">
        <div><div class="rbs-title">Calendario ${y}</div><div class="rbs-sub" id="caLbl">${E().fmtDay(y, st.day)}</div></div>
        <span class="top-spacer"></span>
        <button class="btn small ghost" onclick="VFCEO_UI.skipOrganicCal()">Saltar</button>
      </div>
      <div class="ca-grid">`;
    for (let m = 0; m < 12; m++) {
      const first = E().dateToDay(y, m, 1);
      const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      const lead = (E().dayToDate(y, first).getUTCDay() + 6) % 7;
      html += `<div class="ca-m"><div class="ca-mt">${E().MESES[m]}</div><div class="ca-days">${DOW.map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(lead)}`;
      for (let dd = 1; dd <= dim; dd++) {
        const d = first + dd - 1;
        const ev = byDay[d];
        const cls = ev ? ('ev ' + (ev.isLfv ? 'fms' : 'rb')) : '';
        html += `<span id="ca${d}" class="ca-d ${d < st.day ? 'past' : ''} ${cls} ${d === target ? 'target' : ''}" ${ev && ev.color ? `style="--ev:${ev.color}"` : ''} title="${ev ? esc(ev.name) : ''}">${dd}</span>`;
      }
      html += `</div></div>`;
    }
    const nextLabel = stopInfo.reason === 'need_pairings' && stopInfo.event
      ? `Elegir cruces · ${stopInfo.event.name}`
      : (stopInfo.event ? stopInfo.event.name : `Fin de temporada ${y}`);
    html += `</div><div class="ca-next">Próxima fecha: <b>${esc(nextLabel)}</b> · ${E().fmtDay(y, target)}</div></div>`;

    let root = document.getElementById('calAnim');
    if (!root) { root = document.createElement('div'); root.id = 'calAnim'; document.body.appendChild(root); }
    root.innerHTML = html;

    const span = Math.max(1, target - st.day);
    const step = Math.max(14, Math.min(110, 1750 / span));
    const tok = Date.now();
    _vfCalAnim = { tok, target };
    let d = st.day;
    const startEl = document.getElementById('ca' + d);
    if (startEl) startEl.classList.add('now');

    const tick = () => {
      if (!_vfCalAnim || _vfCalAnim.tok !== tok) return;
      const prev = document.getElementById('ca' + d);
      if (prev) { prev.classList.remove('now'); prev.classList.add('past'); }
      d++;
      const el = document.getElementById('ca' + d);
      if (el) { el.classList.add('now'); if (d % 7 === 0 || d === target) el.scrollIntoView({ block: 'nearest' }); }
      const lb = document.getElementById('caLbl');
      if (lb) lb.textContent = E().fmtDay(y, Math.min(d, diy - 1));
      if (d >= target) { setTimeout(() => finishVfCalAnim(tok), 380); return; }
      setTimeout(tick, step);
    };
    setTimeout(tick, 280);
  }

  function openVfceoMode(tab) {
    stopAutoSim(); stopCalAnim(); _autoSimResume = false;
    if (tab) { E().state.vfceoTab = tab; E().save(); }
    E().clearLiveShow();
    window._vfBattleModalOpen = false;
    const fs = fmsState();
    if (!fs) return;
    if (fs.company) window.goto('vfceo_mode');
    else { fs.ui.menuMode = 'vfceo_mode'; window.render(); }
  }

  function backToMainMenu() {
    stopAutoSim(); stopCalAnim(); _autoSimResume = false;
    E().clearLiveShow();
    window._vfBattleModalOpen = false;
    const fs = fmsState();
    if (!fs) return;
    if (fs.company) window.goto('dashboard');
    else { fs.ui.menuMode = null; window.render(); }
  }

  function rerender() {
    ensureCreditsBadge();
    if (typeof window.render === 'function') window.render();
  }

  // =========================================================================
  // 1. CALENDARIO MES ACTUAL + TIRA AÑO COMPLETO (CLON EXACTO DE FMS CEO)
  // =========================================================================
  function renderMonthPlusYearCalendar(year, curDay, curMonth, phase, events, onMonthChangeFn, onEventClickFn) {
    const m = Math.max(0, Math.min(11, curMonth != null ? curMonth : E().monthOf(year, curDay)));
    const byDay = {};
    events.forEach(ev => { byDay[ev.day] = ev; });

    const first = E().dateToDay(year, m, 1);
    const dim = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
    const lead = (E().dayToDate(year, first).getUTCDay() + 6) % 7;

    let h = `<div class="cal-toolbar">
      <button class="btn small" ${m === 0 ? 'disabled' : ''} onclick="${onMonthChangeFn}(${m - 1})" aria-label="Mes anterior">‹</button>
      <div class="cal-month-title">${E().MESES[m]}</div>
      <button class="btn small" ${m === 11 ? 'disabled' : ''} onclick="${onMonthChangeFn}(${m + 1})" aria-label="Mes siguiente">›</button>
      ${phase === 'live' ? `<button class="btn small ghost" onclick="${onMonthChangeFn}(${E().monthOf(year, curDay)})">Hoy</button>` : ''}
    </div>`;

    h += `<div class="cal-grid">${DOW.map(d => `<div class="cal-dow">${d}</div>`).join('')}`;
    for (let i = 0; i < lead; i++) h += `<div class="cal-cell out"></div>`;
    for (let dd = 1; dd <= dim; dd++) {
      const d = first + dd - 1;
      const ev = byDay[d];
      const wd = (lead + dd - 1) % 7;
      const cls = ['cal-cell'];
      if (wd >= 5) cls.push('weekend');
      if (phase === 'live' && d < curDay) cls.push('past');
      if (phase === 'live' && d === curDay) cls.push('today');
      let inner = `<span class="cal-dnum">${dd}</span>`;
      if (ev) {
        const bg = ev.color || '#6D071A';
        const sub = ev.played ? ('🏆 ' + esc(ev.championName || ev.champion || '')) : esc(ev.name);
        inner += `<div class="cal-ev ${ev.played ? 'played' : ''}" style="background:${bg};color:#F8F9FA;">${esc(ev.short || ev.code)}<small>${sub}</small></div>`;
      }
      const click = ev ? `onclick="${onEventClickFn}('${esc(ev.key || ev.code)}')"` : '';
      h += `<button class="${cls.join(' ')}" ${click}>${inner}</button>`;
    }
    h += `</div>`;

    // Tira de Año Completo (12 meses) idéntica a FMS CEO
    h += `<div class="section-title" style="margin-top:16px;"><h2>Año completo</h2></div>
    <div class="month-strip">${E().MESES_C.map((mm, i) => {
      const n = events.filter(e => E().monthOf(year, e.day) === i).length;
      return `<button class="ms-cell ${n ? '' : 'empty'} ${i === m ? 'cur' : ''}" onclick="${onMonthChangeFn}(${i})" title="${E().MESES[i]}">${mm}<span class="n">${n}</span></button>`;
    }).join('')}</div>`;

    return h;
  }

  function renderYearCalendar12Months(year, curDay, phase, events, onEventClickFn) {
    const byDay = {};
    events.forEach(ev => { byDay[ev.day] = ev; });
    const nextEv = events.find(e => !e.played && e.day >= curDay);

    let html = `<div class="vf-ycal"><div class="ca-grid">`;
    for (let m = 0; m < 12; m++) {
      const first = E().dateToDay(year, m, 1);
      const dim = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
      const lead = (E().dayToDate(year, first).getUTCDay() + 6) % 7;
      html += `<div class="ca-m"><div class="ca-mt">${E().MESES[m]}</div><div class="ca-days">${DOW.map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(lead)}`;
      for (let dd = 1; dd <= dim; dd++) {
        const d = first + dd - 1;
        const ev = byDay[d];
        const isPast = phase === 'live' && d < curDay;
        const isNow = phase === 'live' && d === curDay;
        const isTarget = nextEv && d === nextEv.day;
        let cls = 'ca-d';
        if (isPast) cls += ' past';
        if (ev) cls += ' ev' + (ev.code === 'INTL' ? ' rb int' : (ev.code ? ' rb' : ''));
        if (isTarget) cls += ' target';
        if (isNow) cls += ' now';
        const style = ev && ev.color ? `style="--ev:${ev.color}"` : '';
        const title = ev ? `${ev.name}${ev.played ? ' (Campeón: ' + (ev.championName || ev.champion || '') + ')' : ''}` : `${dd} ${E().MESES_C[m]}`;
        const click = ev ? `onclick="${onEventClickFn}('${esc(ev.key || ev.code)}')"` : '';
        html += `<span class="${cls}" ${style} title="${esc(title)}" ${click}>${dd}</span>`;
      }
      html += `</div></div>`;
    }
    html += `</div>`;
    html += `<div class="ca-next" style="margin-top:14px;">${phase === 'done'
      ? `Temporada ${year} cerrada.`
      : (nextEv ? `Próxima fecha: <b>${esc(nextEv.name)}</b> · ${E().fmtDay(year, nextEv.day)} ${year}` : `Calendario ${year} completado.`)}</div></div>`;
    return html;
  }

  // =========================================================================
  // 2. BRACKET SIMÉTRICO 8+8 (CLON EXACTO DE .rbs.ko / .sh-lines / .sh-chip)
  // =========================================================================
  function koColX(c, eight) { return (eight ? c - 1 : c) * (SH.CW + SH.GAP); }
  function koOctY(i) { return 56 + i * 44 + Math.floor(i / 2) * 12; }
  function koQY(j) { return (koOctY(2 * j) + koOctY(2 * j + 1)) / 2; }
  function koSY(k) { return (koQY(2 * k) + koQY(2 * k + 1)) / 2; }

  function koPos(slot, eight) {
    const [r, side, i] = slot.split(':');
    const L = side === 'L';
    const n = +i;
    if (r === 'o') return { x: koColX(L ? 0 : 6, eight), y: koOctY(n) };
    if (r === 'q') return { x: koColX(L ? 1 : 5, eight), y: koQY(n) };
    if (r === 's') return { x: koColX(L ? 2 : 4, eight), y: koSY(n) };
    const y = { fA: SH_C.finA, fB: SH_C.finB, tA: SH_C.thA, tB: SH_C.thB, c: SH_C.champ }[r];
    return { x: koColX(3, eight), y };
  }

  function koLinesSvg(eight) {
    const { CW, CH } = SH;
    const h = CH / 2;
    let d = '';
    const elbow = (x1, y1, x2, y2) => { const xm = (x1 + x2) / 2; d += `M${x1} ${y1 + h}H${xm}V${y2 + h}H${x2}`; };
    if (!eight) {
      for (let j = 0; j < 4; j++) {
        elbow(koColX(0, false) + CW, koOctY(2 * j), koColX(1, false), koQY(j));
        elbow(koColX(0, false) + CW, koOctY(2 * j + 1), koColX(1, false), koQY(j));
        elbow(koColX(6, false), koOctY(2 * j), koColX(5, false) + CW, koQY(j));
        elbow(koColX(6, false), koOctY(2 * j + 1), koColX(5, false) + CW, koQY(j));
      }
    }
    for (let k = 0; k < 2; k++) {
      elbow(koColX(1, eight) + CW, koQY(2 * k), koColX(2, eight), koSY(k));
      elbow(koColX(1, eight) + CW, koQY(2 * k + 1), koColX(2, eight), koSY(k));
      elbow(koColX(5, eight), koQY(2 * k), koColX(4, eight) + CW, koSY(k));
      elbow(koColX(5, eight), koQY(2 * k + 1), koColX(4, eight) + CW, koSY(k));
    }
    elbow(koColX(2, eight) + CW, koSY(0), koColX(3, eight), SH_C.finA);
    elbow(koColX(2, eight) + CW, koSY(1), koColX(3, eight), SH_C.finA);
    elbow(koColX(4, eight), koSY(0), koColX(3, eight) + CW, SH_C.finB);
    elbow(koColX(4, eight), koSY(1), koColX(3, eight) + CW, SH_C.finB);

    const W = eight ? 5 * SH.CW + 4 * SH.GAP : SH.W;
    const labels = ['Octavos', 'Cuartos', 'Semis', 'Final', 'Semis', 'Cuartos', 'Octavos']
      .map((t, c) => (eight && (c === 0 || c === 6)) ? '' : `<text x="${koColX(c, eight) + CW / 2}" y="24" text-anchor="middle">${t}</text>`).join('');
    return `<svg class="sh-lines" width="${W}" height="${SH.H}" viewBox="0 0 ${W} ${SH.H}" aria-hidden="true"><path d="${d}"/>${labels}
      <text x="${koColX(3, eight) + CW / 2}" y="${SH_C.champ - 8}" text-anchor="middle" class="gold">Campeón</text>
      <text x="${koColX(3, eight) + CW / 2}" y="${SH_C.thA - 8}" text-anchor="middle">3er puesto</text></svg>`;
  }

  function koChipHtml(mc, slot, eight, cls, rep) {
    if (!mc) return '';
    const p = koPos(slot, eight);
    return `<div class="sh-chip ${cls || ''}" style="left:${p.x}px;top:${p.y}px;">
      <span class="mini-avatar" style="width:24px;height:24px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
      <span class="sh-name">${esc(mc.name)}</span>
      ${rep ? '<span class="sh-rep">réplica</span>' : ''}
    </div>`;
  }

  // Coordenadas para Edición Histórica 32 MCs (NSAP 32: 9 columnas simétricas)
  const SH32 = { CW: 112, CH: 28, GAP: 14, H: 748 };
  SH32.W = 9 * SH32.CW + 8 * SH32.GAP;
  const SH32_C = { champ: 180, finA: 332, finB: 372, thA: 516, thB: 556 };
  function ko32ColX(c) { return c * (SH32.CW + SH32.GAP); }
  function ko32R16Y(i) { return 44 + i * 38 + Math.floor(i / 2) * 10; }
  function ko32OY(j) { return (ko32R16Y(2 * j) + ko32R16Y(2 * j + 1)) / 2; }
  function ko32QY(k) { return (ko32OY(2 * k) + ko32OY(2 * k + 1)) / 2; }
  function ko32SY(m) { return (ko32QY(2 * m) + ko32QY(2 * m + 1)) / 2; }
  function ko32Pos(slot) {
    const [r, side, i] = slot.split(':');
    const L = side === 'L';
    const n = +i;
    if (r === 'r16') return { x: ko32ColX(L ? 0 : 8), y: ko32R16Y(n) };
    if (r === 'o') return { x: ko32ColX(L ? 1 : 7), y: ko32OY(n) };
    if (r === 'q') return { x: ko32ColX(L ? 2 : 6), y: ko32QY(n) };
    if (r === 's') return { x: ko32ColX(L ? 3 : 5), y: ko32SY(n) };
    const y = { fA: SH32_C.finA, fB: SH32_C.finB, tA: SH32_C.thA, tB: SH32_C.thB, c: SH32_C.champ }[r];
    return { x: ko32ColX(4), y };
  }
  function ko32LinesSvg() {
    const { CW, CH, W, H } = SH32;
    const h = CH / 2;
    let d = '';
    const elbow = (x1, y1, x2, y2) => { const xm = (x1 + x2) / 2; d += `M${x1} ${y1 + h}H${xm}V${y2 + h}H${x2}`; };
    for (let j = 0; j < 8; j++) {
      elbow(ko32ColX(0) + CW, ko32R16Y(2 * j), ko32ColX(1), ko32OY(j));
      elbow(ko32ColX(0) + CW, ko32R16Y(2 * j + 1), ko32ColX(1), ko32OY(j));
      elbow(ko32ColX(8), ko32R16Y(2 * j), ko32ColX(7) + CW, ko32OY(j));
      elbow(ko32ColX(8), ko32R16Y(2 * j + 1), ko32ColX(7) + CW, ko32OY(j));
    }
    for (let k = 0; k < 4; k++) {
      elbow(ko32ColX(1) + CW, ko32OY(2 * k), ko32ColX(2), ko32QY(k));
      elbow(ko32ColX(1) + CW, ko32OY(2 * k + 1), ko32ColX(2), ko32QY(k));
      elbow(ko32ColX(7), ko32OY(2 * k), ko32ColX(6) + CW, ko32QY(k));
      elbow(ko32ColX(7), ko32OY(2 * k + 1), ko32ColX(6) + CW, ko32QY(k));
    }
    for (let m = 0; m < 2; m++) {
      elbow(ko32ColX(2) + CW, ko32QY(2 * m), ko32ColX(3), ko32SY(m));
      elbow(ko32ColX(2) + CW, ko32QY(2 * m + 1), ko32ColX(3), ko32SY(m));
      elbow(ko32ColX(6), ko32QY(2 * m), ko32ColX(5) + CW, ko32SY(m));
      elbow(ko32ColX(6), ko32QY(2 * m + 1), ko32ColX(5) + CW, ko32SY(m));
    }
    elbow(ko32ColX(3) + CW, ko32SY(0), ko32ColX(4), SH32_C.finA);
    elbow(ko32ColX(3) + CW, ko32SY(1), ko32ColX(4), SH32_C.finA);
    elbow(ko32ColX(5), ko32SY(0), ko32ColX(4) + CW, SH32_C.finB);
    elbow(ko32ColX(5), ko32SY(1), ko32ColX(4) + CW, SH32_C.finB);

    const labels = ['16vos', '8vos', 'Cuartos', 'Semis', 'Final', 'Semis', 'Cuartos', '8vos', '16vos']
      .map((t, c) => `<text x="${ko32ColX(c) + CW / 2}" y="22" text-anchor="middle">${t}</text>`).join('');
    return `<svg class="sh-lines" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d}"/>${labels}
      <text x="${ko32ColX(4) + CW / 2}" y="${SH32_C.champ - 8}" text-anchor="middle" class="gold">Campeón</text>
      <text x="${ko32ColX(4) + CW / 2}" y="${SH32_C.thA - 8}" text-anchor="middle">3er puesto</text></svg>`;
  }
  function ko32ChipHtml(mc, slot, cls, rep) {
    if (!mc) return '';
    const p = ko32Pos(slot);
    return `<div class="sh-chip ${cls || ''}" style="left:${p.x}px;top:${p.y}px;">
      <span class="mini-avatar" style="width:20px;height:20px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
      <span class="sh-name">${esc(mc.name)}</span>
      ${rep ? '<span class="sh-rep">R</span>' : ''}
    </div>`;
  }

  function buildSymmetricBracketHtml(stages, size, champion, third, activeStageIdx, activeMatchIdx) {
    const matchCls = (stIdx, mIdx, m, sideMc) => {
      if (m.done) return m.winner && m.winner.id === sideMc.id ? 'won' : 'lost';
      if (stIdx === activeStageIdx && mIdx === activeMatchIdx) return 'fight';
      return '';
    };

    if (size === 32) {
      let chips = '';
      const r0 = stages[0] ? stages[0].matches : [];
      const r1 = stages[1] ? stages[1].matches : [];
      const r2 = stages[2] ? stages[2].matches : [];
      const r3 = stages[3] ? stages[3].matches : [];
      const r4 = stages[4] ? stages[4].matches : [];
      r0.forEach((m, i) => {
        const side = i < 8 ? 'L' : 'R';
        const base = (i % 8) * 2;
        chips += ko32ChipHtml(m.a, `r16:${side}:${base}`, matchCls(0, i, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += ko32ChipHtml(m.b, `r16:${side}:${base + 1}`, matchCls(0, i, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      r1.forEach((m, oi) => {
        const side = oi < 4 ? 'L' : 'R';
        const base = (oi % 4) * 2;
        chips += ko32ChipHtml(m.a, `o:${side}:${base}`, matchCls(1, oi, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += ko32ChipHtml(m.b, `o:${side}:${base + 1}`, matchCls(1, oi, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      r2.forEach((m, qi) => {
        const side = qi < 2 ? 'L' : 'R';
        const base = (qi % 2) * 2;
        chips += ko32ChipHtml(m.a, `q:${side}:${base}`, matchCls(2, qi, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += ko32ChipHtml(m.b, `q:${side}:${base + 1}`, matchCls(2, qi, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      r3.forEach((m, si) => {
        const side = si === 0 ? 'L' : 'R';
        chips += ko32ChipHtml(m.a, `s:${side}:0`, matchCls(3, si, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += ko32ChipHtml(m.b, `s:${side}:1`, matchCls(3, si, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      if (r4[0]) {
        const fm = r4[0];
        chips += ko32ChipHtml(fm.a, 'fA', matchCls(4, 0, fm, fm.a), fm.done && fm.replica && fm.winner && fm.winner.id === fm.a.id);
        chips += ko32ChipHtml(fm.b, 'fB', matchCls(4, 0, fm, fm.b), fm.done && fm.replica && fm.winner && fm.winner.id === fm.b.id);
      }
      if (r3.length === 2 && r3[0].done && r3[1].done) {
        const l0 = r3[0].loser, l1 = r3[1].loser;
        chips += ko32ChipHtml(l0, 'tA', third && third.id === l0.id ? 'bronze' : (third ? 'lost' : ''));
        chips += ko32ChipHtml(l1, 'tB', third && third.id === l1.id ? 'bronze' : (third ? 'lost' : ''));
      }
      if (champion) chips += ko32ChipHtml(champion, 'c', 'champ');
      return `<div class="vf-ko-embed vf-ko-32" style="width:100%;overflow-x:auto;display:flex;justify-content:center;padding:8px 0;"><div class="rbs-stage" style="position:relative;left:auto !important;transform:none !important;margin:0 auto !important;width:${SH32.W}px;height:${SH32.H}px;flex-shrink:0;">${ko32LinesSvg()}${chips}</div></div>`;
    }

    const eight = size <= 8;
    const W = eight ? 5 * SH.CW + 4 * SH.GAP : SH.W;
    let chips = '';

    const r0 = stages[0] ? stages[0].matches : [];
    const r1 = stages[1] ? stages[1].matches : [];
    const r2 = stages[2] ? stages[2].matches : [];
    const r3 = stages[3] ? stages[3].matches : [];

    if (eight) {
      // Cuartos (4 cruces: 0..1 izq, 2..3 der)
      r0.forEach((m, qi) => {
        const side = qi < 2 ? 'L' : 'R';
        const base = (qi % 2) * 2;
        chips += koChipHtml(m.a, `q:${side}:${base}`, true, matchCls(0, qi, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += koChipHtml(m.b, `q:${side}:${base + 1}`, true, matchCls(0, qi, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      // Semis (2 cruces: 0 izq, 1 der)
      r1.forEach((m, si) => {
        const side = si === 0 ? 'L' : 'R';
        chips += koChipHtml(m.a, `s:${side}:0`, true, matchCls(1, si, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += koChipHtml(m.b, `s:${side}:1`, true, matchCls(1, si, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      // Final + 3er puesto
      if (r2[0]) {
        const fm = r2[0];
        chips += koChipHtml(fm.a, 'fA', true, matchCls(2, 0, fm, fm.a), fm.done && fm.replica && fm.winner && fm.winner.id === fm.a.id);
        chips += koChipHtml(fm.b, 'fB', true, matchCls(2, 0, fm, fm.b), fm.done && fm.replica && fm.winner && fm.winner.id === fm.b.id);
      }
      if (r1.length === 2 && r1[0].done && r1[1].done) {
        const l0 = r1[0].loser, l1 = r1[1].loser;
        chips += koChipHtml(l0, 'tA', true, third && third.id === l0.id ? 'bronze' : (third ? 'lost' : ''));
        chips += koChipHtml(l1, 'tB', true, third && third.id === l1.id ? 'bronze' : (third ? 'lost' : ''));
      }
    } else {
      // 16 MCs: Octavos (8 cruces: 0..3 izq, 4..7 der)
      r0.forEach((m, oi) => {
        const side = oi < 4 ? 'L' : 'R';
        const base = (oi % 4) * 2;
        chips += koChipHtml(m.a, `o:${side}:${base}`, false, matchCls(0, oi, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += koChipHtml(m.b, `o:${side}:${base + 1}`, false, matchCls(0, oi, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      // Cuartos (4 cruces: 0..1 izq, 2..3 der)
      r1.forEach((m, qi) => {
        const side = qi < 2 ? 'L' : 'R';
        const base = (qi % 2) * 2;
        chips += koChipHtml(m.a, `q:${side}:${base}`, false, matchCls(1, qi, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += koChipHtml(m.b, `q:${side}:${base + 1}`, false, matchCls(1, qi, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      // Semis (2 cruces: 0 izq, 1 der)
      r2.forEach((m, si) => {
        const side = si === 0 ? 'L' : 'R';
        chips += koChipHtml(m.a, `s:${side}:0`, false, matchCls(2, si, m, m.a), m.done && m.replica && m.winner && m.winner.id === m.a.id);
        chips += koChipHtml(m.b, `s:${side}:1`, false, matchCls(2, si, m, m.b), m.done && m.replica && m.winner && m.winner.id === m.b.id);
      });
      // Final + 3er puesto
      if (r3[0]) {
        const fm = r3[0];
        chips += koChipHtml(fm.a, 'fA', false, matchCls(3, 0, fm, fm.a), fm.done && fm.replica && fm.winner && fm.winner.id === fm.a.id);
        chips += koChipHtml(fm.b, 'fB', false, matchCls(3, 0, fm, fm.b), fm.done && fm.replica && fm.winner && fm.winner.id === fm.b.id);
      }
      if (r2.length === 2 && r2[0].done && r2[1].done) {
        const l0 = r2[0].loser, l1 = r2[1].loser;
        chips += koChipHtml(l0, 'tA', false, third && third.id === l0.id ? 'bronze' : (third ? 'lost' : ''));
        chips += koChipHtml(l1, 'tB', false, third && third.id === l1.id ? 'bronze' : (third ? 'lost' : ''));
      }
    }

    if (champion) chips += koChipHtml(champion, 'c', eight, 'champ');

    return `<div class="vf-ko-embed" style="width:100%;overflow-x:auto;display:flex;justify-content:center;padding:8px 0;"><div class="rbs-stage" style="position:relative;left:auto !important;transform:none !important;margin:0 auto !important;width:${W}px;height:${SH.H}px;flex-shrink:0;">${koLinesSvg(eight)}${chips}</div></div>`;
  }

  // =========================================================================
  // 3. PANTALLA DE BATALLA INDIVIDUAL Y RESULTADOS (CLON EXACTO DE .fm-battle)
  // =========================================================================
  function renderFmsBattleScreen(show, match) {
    const lastV = match.verdicts[match.verdicts.length - 1];
    const votes = lastV ? lastV.votes : [];
    const votesA = votes.filter(v => v.vote === 'A').length;
    const votesB = votes.filter(v => v.vote === 'B').length;
    const staffLabel = show.isPlaza
      ? `¿Quién suelta el fon?: <b>${esc((match.fon && match.fon.name) || 'Sthonny')}</b>`
      : `DJ: <b>${esc(show.dj)}</b>`;
    const viewsEst = Math.round(((match.a.hype || 70) + (match.b.hype || 70)) * 2850).toLocaleString('es-ES');

    return `<div style="max-width:860px;width:100%;margin:16px auto;display:flex;flex-direction:column;align-items:center;">
      <div class="rbs-top" style="width:100%;margin-bottom:14px;">
        <img class="rb-mark sm" src="${compLogoSrc(show.kind)}" alt="" style="object-fit:contain;">
        <div style="min-width:0;">
          <div class="rbs-title">${esc(show.title)}</div>
          <div class="rbs-sub">${esc(show.venue)} · Host: <b>${esc(show.host)}</b> · ${staffLabel}</div>
        </div>
        <span class="top-spacer"></span>
        ${show.size > 2 ? `<button class="btn small ghost" onclick="VFCEO_UI.toggleBattleScreen(false)">Ver cuadrante</button>` : ''}
      </div>

      <div class="fm-battle" style="margin:0 auto;">
        <div class="fm-side ${match.done && match.winner.id === match.a.id ? 'win' : ''}">
          <span class="fm-face lg"><img src="${E().getMcAvatarSrc(match.a)}" alt=""></span>
          <div class="fm-name">${esc(match.a.name)}</div>
          ${styleTagHtml(match.a.style)}
          <div class="fm-ptbrow"><div class="fm-ptb">${votesA}</div></div>
          <div class="fm-ptbl">VOTOS</div>
        </div>
        <div class="fm-mid">
          <div class="fm-bn">${esc(show.stages[show.stageIdx].name)}</div>
          ${match.dobleH ? `<div class="vf-dobleh-badge" style="margin-bottom:4px;">⚡ Doble H · Minuto a sangre</div>` : ''}
          <div class="fm-round">${match.done ? (lastV ? esc(lastV.label) : 'FINAL') : (match.verdicts.length ? 'RÉPLICA 4x4' : 'EN DIRECTO')}</div>
          <div class="fm-vs">VS</div>
        </div>
        <div class="fm-side ${match.done && match.winner.id === match.b.id ? 'win' : ''}">
          <span class="fm-face lg"><img src="${E().getMcAvatarSrc(match.b)}" alt=""></span>
          <div class="fm-name">${esc(match.b.name)}</div>
          ${styleTagHtml(match.b.style)}
          <div class="fm-ptbrow"><div class="fm-ptb">${votesB}</div></div>
          <div class="fm-ptbl">VOTOS</div>
        </div>
      </div>

      <div class="fm-table-wrap" style="width:100%;margin:14px auto 0;">
        <table class="fm-judges">
          <thead>
            <tr>
              <th>Instancia</th>
              ${show.judges.map(j => `<th><span class="jd-th">${esc(j.name)}</span></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${match.verdicts.length ? match.verdicts.map(v => `
              <tr>
                <td class="fm-rn">${esc(v.roundName)}</td>
                ${v.votes.map(jv => {
                  const txt = jv.vote === 'A' ? match.a.name : (jv.vote === 'B' ? match.b.name : 'Réplica');
                  return `<td><span class="${jv.vote !== 'R' ? 'hi' : ''}">${esc(txt)}</span>${jv.pasivaTriggered ? `<br><small>${esc(jv.pasivaTriggered)}</small>` : ''}</td>`;
                }).join('')}
              </tr>
            `).join('') : `<tr><td class="fm-rn">Veredicto</td>${show.judges.map(() => '<td>—</td>').join('')}</tr>`}
          </tbody>
        </table>
      </div>

      ${match.done ? `
        <div class="fm-verdict" style="width:100%;text-align:center;">
          Ganador: <b>${esc(match.winner.name)}</b> (${esc(lastV ? lastV.label : '')}) · MVP del cruce: <b>${esc(match.winner.name)}</b> · Visitas estimadas: <b>${viewsEst}</b>
        </div>
      ` : ''}

      <div class="rbs-bottom" style="justify-content:center;">
        ${!match.done
          ? `<button class="btn primary" onclick="VFCEO_UI.liveNextStep()">${match.verdicts.length ? 'Votar Réplica 4x4' : 'Simular veredicto'}</button>`
          : (show.size === 2
              ? `<button class="btn primary" onclick="VFCEO_UI.closeLiveShow()">Continuar</button>`
              : `<button class="btn primary" onclick="VFCEO_UI.toggleBattleScreen(false)">Volver al cuadrante</button>`)}
      </div>
    </div>`;
  }

  function renderLiveShowView() {
    const show = E().liveShow;
    if (!show) return '';
    // Exhibición 1vs1 (Los 2K) o inspección de combate individual -> pantalla .fm-battle exacta
    if (show.size === 2 || (window._vfBattleModalOpen && !show.done)) {
      const stage = show.stages[show.stageIdx];
      const match = stage.matches[show.matchIdx] || stage.matches[stage.matches.length - 1];
      return renderFmsBattleScreen(show, match);
    }

    const stage = show.stages[show.stageIdx];
    const curMatch = !show.done && stage ? stage.matches[show.matchIdx] : null;
    const staffTxt = show.isPlaza
      ? `¿Quién suelta el fon?: <b>${esc((curMatch && curMatch.fon && curMatch.fon.name) || 'Sthonny')}</b>`
      : `DJ: <b>${esc(show.dj)}</b>`;
    const viewsTotal = ((show.summary && show.summary.totalViews) || Math.round(show.size * 185000)).toLocaleString('es-ES');
    const incomeTxt = (show.summary && show.summary.income) ? ` · Ingresos: <b>+${fmtEur(show.summary.income)}</b>` : '';

    return `
      <div class="rbs-top" style="margin-bottom:10px;">
        <img class="rb-mark sm" src="${compLogoSrc(show.kind)}" alt="" style="object-fit:contain;">
        <div style="min-width:0;">
          <div class="rbs-title">${esc(show.title)}</div>
          <div class="rbs-sub">${esc(show.venue)} · Host: <b>${esc(show.host)}</b> · ${staffTxt}</div>
        </div>
        <span class="top-spacer"></span>
        ${!show.done ? `<button class="btn small ghost x2-btn ${_autoSimX2 ? 'on' : ''}" onclick="VFCEO_UI.toggleAutoX2()">X2</button>` : ''}
        ${!show.done && curMatch ? `<button class="btn small ghost" onclick="VFCEO_UI.toggleBattleScreen(true)">Ver combate</button>` : ''}
      </div>

      ${buildSymmetricBracketHtml(show.stages, show.size, show.champion, show.third, show.done ? -1 : show.stageIdx, show.done ? -1 : show.matchIdx)}

      <div class="rbs-status">
        ${show.done
          ? `Campeón: <b>${esc(show.champion.name)}</b> · MVP del torneo: <b>${esc(show.champion.name)}</b> · Visitas: <b>${viewsTotal}</b>${incomeTxt}`
          : `${esc(stage.name)} · Siguiente combate: <b>${esc(curMatch.a.name)}</b> vs <b>${esc(curMatch.b.name)}</b>${curMatch.dobleH ? ' <span class="vf-dobleh-badge">⚡ Doble H · Minuto a sangre</span>' : ''}`}
      </div>

      <div class="rbs-bottom">
        ${show.done ? `
          <button class="btn primary" onclick="VFCEO_UI.closeLiveShow()">CONTINUAR</button>
        ` : (_autoSimTimer ? `
          <button class="btn" onclick="VFCEO_UI.pauseAutoSim()">Pausar</button>
          <button class="btn ghost" onclick="VFCEO_UI.liveSkipInstant()">Saltar al final</button>
        ` : `
          <button class="btn" onclick="VFCEO_UI.liveSkipInstant()">SIMULAR TODO</button>
          <button class="btn primary" onclick="VFCEO_UI.liveSkipAll()">VER LA COMPETENCIA</button>
        `)}
      </div>
    `;
  }

  // =========================================================================
  // 3A. SHOW FULLSCREEN DE LLAVES 8 / 16 (CLON 1:1 DE openRBShow / shPlay DE FMS CEO)
  // =========================================================================
  let _vfKoShow = null;

  function vfKoSpeed() {
    const k = _autoSimX2 ? 0.45 : 1.0;
    return { reveal: Math.round(520 * k), k };
  }

  function vfKoFit() {
    const wrap = document.getElementById('vfKoWrap');
    const st = document.getElementById('vfKoStage');
    if (!wrap || !st || !_vfKoShow) return;
    const W = _vfKoShow.eight ? (5 * SH.CW + 4 * SH.GAP) : SH.W;
    const H = SH.H;
    const rbs = document.querySelector('#rbShow .rbs');
    const rect = wrap.getBoundingClientRect ? wrap.getBoundingClientRect() : { top: 80 };
    const top = (rect.top || 80) + (rbs ? (rbs.scrollTop || 0) : 0);
    const winH = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 720;
    const wClient = wrap.clientWidth || (typeof window !== 'undefined' ? window.innerWidth - 36 : 1200);
    const k = Math.min(wClient / W, Math.max(0.3, (winH - top - (winH < 520 ? 64 : 112)) / H), winH < 520 ? 1.15 : 1.3);
    // Clon exacto de shFit() de index.html: left:50% + translateX(-50%) scale(k) + altura explícita del wrapper
    st.style.transform = `translateX(-50%) scale(${k})`;
    st.style.transformOrigin = 'top center';
    wrap.style.height = Math.ceil(H * k) + 'px';
  }

  function vfKoIdxSlot(i, eight) {
    const HH = eight ? 4 : 8;
    const side = i < HH ? 'L' : 'R';
    const idx = i < HH ? i : (i - HH);
    return (eight ? 'q:' : 'o:') + side + ':' + idx;
  }

  function vfKoChipEl(mc, slot, cls) {
    const stage = document.getElementById('vfKoStage');
    if (!stage || !mc) return null;
    const p = koPos(slot, _vfKoShow.eight);
    const el = document.createElement('div');
    el.className = 'sh-chip ' + (cls || '');
    el.dataset.slot = slot;
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
    el.innerHTML = `<span class="mini-avatar" style="width:22px;height:22px;overflow:hidden;flex-shrink:0;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span><span>${esc(mc.name)}</span>`;
    stage.appendChild(el);
    return el;
  }

  function vfKoGetSlot(slot) {
    const stage = document.getElementById('vfKoStage');
    if (!stage) return null;
    const all = stage.querySelectorAll('.sh-chip');
    for (let i = all.length - 1; i >= 0; i--) {
      if (all[i].dataset.slot === slot) return all[i];
    }
    return null;
  }

  function vfKoStatus(html) { const e = document.getElementById('vfKoStatus'); if (e) e.innerHTML = html; }
  function vfKoBottom(html) { const e = document.getElementById('vfKoBottom'); if (e) e.innerHTML = html; }
  function vfKoClearChips() { const s = document.getElementById('vfKoStage'); if (s) s.querySelectorAll('.sh-chip').forEach(e => e.remove()); }

  function openVfKoShow() {
    const show = E().liveShow;
    if (!show || (show.size !== 8 && show.size !== 16)) { rerender(); return; }
    stopAutoSim();
    const eight = show.size === 8;
    const firstMatches = (show.stages && show.stages[0] && show.stages[0].matches) || [];
    const order = [];
    firstMatches.forEach(m => { if (m && m.a) order.push(m.a); if (m && m.b) order.push(m.b); });
    const W = eight ? (5 * SH.CW + 4 * SH.GAP) : SH.W;
    const isFmsIntl = show.kind === 've_fms_intl';
    const isRb = show.kind === 've_intl' || String(show.kind || '').startsWith('ve_rb_nat_') || show.kind === 've_nacional';

    _vfKoShow = { tok: Date.now(), phase: 'reveal', eight, order, show };

    let root = document.getElementById('rbShow');
    if (!root) { root = document.createElement('div'); root.id = 'rbShow'; document.body.appendChild(root); }
    const subTxt = isRb
      ? `${E().fmtDay(E().state.year, E().state.day)} · ${esc(show.venue || '')} · cruces por sorteo`
      : `${esc(show.venue || '')} · Host: ${esc(show.host || '')} · ${show.isPlaza ? '¿Quién suelta el fon?: Sthonny' : 'DJ: ' + esc(show.dj || '')}`;

    root.innerHTML = `<div class="rbs rbs-enter ko ${isFmsIntl ? 'fms' : ''}" role="dialog" aria-label="${esc(show.title)}">
      <div class="rbs-top">
        <img class="rb-mark sm ${isFmsIntl ? 'fm-logo' : ''}" src="${compLogoSrc(show.kind)}" alt="" style="object-fit:contain;">
        <div style="min-width:0;">
          <div class="rbs-title">${esc(show.title)}</div>
          <div class="rbs-sub">${subTxt}</div>
        </div>
        <span class="top-spacer"></span>
        <button class="btn small ghost x2-btn ${_autoSimX2 ? 'on' : ''}" id="vfKoX2" onclick="VFCEO_UI.vfKoToggleX2()">X2</button>
        <button class="btn small ghost" onclick="VFCEO_UI.vfKoSkip()">Saltar</button>
      </div>
      <div class="rbs-wrap" id="vfKoWrap"><div class="rbs-stage" id="vfKoStage" style="width:${W}px;height:${SH.H}px">${koLinesSvg(eight)}</div></div>
      <div class="rbs-status" id="vfKoStatus">Sorteo de cruces…</div>
      <div class="rbs-bottom" id="vfKoBottom"></div>
    </div>`;

    vfKoFit();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(vfKoFit);
    window.addEventListener('resize', vfKoFit);
    vfKoReveal(_vfKoShow.tok);
  }

  async function vfKoReveal(tok) {
    if (!_vfKoShow || _vfKoShow.tok !== tok) return;
    const NN = _vfKoShow.eight ? 8 : 16;
    const HH = NN / 2;
    for (let i = 0; i < NN && i < _vfKoShow.order.length; i++) {
      if (!_vfKoShow || _vfKoShow.tok !== tok) return;
      const sp = vfKoSpeed();
      const el = vfKoChipEl(_vfKoShow.order[i], vfKoIdxSlot(i, _vfKoShow.eight), 'rev' + (i >= HH ? ' r' : ''));
      if (el) {
        el.style.animationDuration = sp.reveal + 'ms';
        el.addEventListener('animationend', () => { el.classList.remove('rev', 'r'); el.style.animationDuration = ''; }, { once: true });
      }
      vfKoStatus(`Sorteo · ${i < HH ? 'lado izquierdo' : 'lado derecho'} · ${i + 1}/${NN}`);
      await vfWait(sp.reveal * 0.72);
    }
    if (!_vfKoShow || _vfKoShow.tok !== tok) return;
    await vfWait(220);
    vfKoChoose();
  }

  function vfKoChoose() {
    if (!_vfKoShow) return;
    _vfKoShow.phase = 'choose';
    vfKoStatus('Cuadrante listo.');
    vfKoBottom(`<button class="btn" onclick="VFCEO_UI.vfKoStart('sim')">Simular todo</button><button class="btn primary" onclick="VFCEO_UI.vfKoStart('ver')">Ver la competencia</button>`);
  }

  function vfKoStart(mode) {
    if (!_vfKoShow) return;
    const st = document.getElementById('vfKoStage');
    if (st) st.querySelectorAll('.sh-chip').forEach(e => { e.classList.remove('rev', 'r'); e.style.animationDuration = ''; });
    vfKoBottom('');
    // Resolver todas las rondas internamente en el motor para animar o pintar instantáneo (exacto a shStart de FMS CEO)
    if (E().liveShow && !E().liveShow.done) E().skipWholeTournament();
    _vfKoShow.show = E().liveShow || _vfKoShow.show;
    if (mode === 'sim') vfKoFinal();
    else { _vfKoShow.phase = 'play'; _vfKoShow.tok++; vfKoPlay(_vfKoShow.tok); }
  }

  async function vfKoMove(mc, fromSlot, toSlot, cls) {
    const c = vfKoChipEl(mc, fromSlot, 'moving ' + (cls || ''));
    if (!c) return null;
    c.dataset.slot = toSlot;
    c.getBoundingClientRect();
    const k = vfKoSpeed().k;
    c.style.transitionDuration = Math.round(680 * k) + 'ms';
    const p = koPos(toSlot, _vfKoShow.eight);
    c.style.left = p.x + 'px';
    c.style.top = p.y + 'px';
    await vfWait(720 * k);
    c.classList.remove('moving');
    return c;
  }

  async function vfKoPlay(tok) {
    const alive = () => _vfKoShow && _vfKoShow.tok === tok;
    const show = _vfKoShow && _vfKoShow.show;
    if (!show || !show.stages) { vfKoFinal(); return; }
    const R = show.stages;
    const matchAnim = async (m, aSlot, bSlot, label, winTo, loseTo, winCls) => {
      if (!alive() || !m) return false;
      vfKoStatus(label);
      const ea = vfKoGetSlot(aSlot), eb = vfKoGetSlot(bSlot);
      if (ea) ea.classList.add('fight');
      if (eb) eb.classList.add('fight');
      await vfWait(640 * vfKoSpeed().k);
      if (!alive()) return false;
      const wIsA = m.winner && m.a && m.winner.id === m.a.id;
      const wSlot = wIsA ? aSlot : bSlot;
      const lSlot = wIsA ? bSlot : aSlot;
      const ew = vfKoGetSlot(wSlot), el = vfKoGetSlot(lSlot);
      if (ea) ea.classList.remove('fight');
      if (eb) eb.classList.remove('fight');
      if (ew) ew.classList.add('won');
      if (el) el.classList.add('lost');
      if (m.replica && ew) {
        const tag = document.createElement('span');
        tag.className = 'sh-rep';
        tag.textContent = 'réplica';
        ew.appendChild(tag);
      }
      await vfWait(860 * vfKoSpeed().k);
      if (!alive()) return false;
      const moves = [];
      if (winTo && m.winner) moves.push(vfKoMove(m.winner, wSlot, winTo, winCls));
      if (loseTo && m.loser) moves.push(vfKoMove(m.loser, lSlot, loseTo));
      await Promise.all(moves);
      return alive();
    };

    if (_vfKoShow.eight) {
      for (let qi = 0; qi < 4; qi++) {
        const side = qi < 2 ? 'L' : 'R', j = qi % 2;
        if (!await matchAnim(R[0].matches[qi], `q:${side}:${2 * j}`, `q:${side}:${2 * j + 1}`, `Cuartos · combate ${qi + 1}/4`, `s:${side}:${j}`)) return;
      }
      for (let si = 0; si < 2; si++) {
        const side = si ? 'R' : 'L';
        if (!await matchAnim(R[1].matches[si], `s:${side}:0`, `s:${side}:1`, `Semifinal ${si + 1}/2`, si ? 'fB' : 'fA', si ? 'tB' : 'tA')) return;
      }
      if (show.third) {
        const tSlot = R[1].matches[0] && R[1].matches[0].loser && show.third.id === R[1].matches[0].loser.id ? 'tA' : 'tB';
        const te = vfKoGetSlot(tSlot); if (te) te.classList.add('bronze');
      }
      if (!await matchAnim(R[2].matches[0], 'fA', 'fB', '🔥 Gran final', 'c', null, 'champ')) return;
      vfKoDone();
      return;
    }

    for (let mi = 0; mi < 8; mi++) {
      const side = mi < 4 ? 'L' : 'R', j = mi % 4;
      if (!await matchAnim(R[0].matches[mi], `o:${side}:${2 * j}`, `o:${side}:${2 * j + 1}`, `Octavos · combate ${mi + 1}/8`, `q:${side}:${j}`)) return;
    }
    for (let qi = 0; qi < 4; qi++) {
      const side = qi < 2 ? 'L' : 'R', j = qi % 2;
      if (!await matchAnim(R[1].matches[qi], `q:${side}:${2 * j}`, `q:${side}:${2 * j + 1}`, `Cuartos · combate ${qi + 1}/4`, `s:${side}:${j}`)) return;
    }
    for (let si = 0; si < 2; si++) {
      const side = si ? 'R' : 'L';
      if (!await matchAnim(R[2].matches[si], `s:${side}:0`, `s:${side}:1`, `Semifinal ${si + 1}/2`, si ? 'fB' : 'fA', si ? 'tB' : 'tA')) return;
    }
    if (show.third) {
      const tSlot = R[2].matches[0] && R[2].matches[0].loser && show.third.id === R[2].matches[0].loser.id ? 'tA' : 'tB';
      const te = vfKoGetSlot(tSlot); if (te) te.classList.add('bronze');
    }
    if (!await matchAnim(R[3].matches[0], 'fA', 'fB', '🔥 Gran final', 'c', null, 'champ')) return;
    vfKoDone();
  }

  function vfKoFinal() {
    if (!_vfKoShow) return;
    const show = _vfKoShow.show;
    const R = show.stages || [];
    _vfKoShow.phase = 'done';
    vfKoClearChips();
    const eight = _vfKoShow.eight;
    const markRep = (el, rep) => { if (el && rep) { const t = document.createElement('span'); t.className = 'sh-rep'; t.textContent = 'réplica'; el.appendChild(t); } };
    if (eight) {
      (R[0].matches || []).forEach((m, qi) => {
        const side = qi < 2 ? 'L' : 'R', j = qi % 2;
        vfKoChipEl(m.a, `q:${side}:${2 * j}`, m.loser && m.loser.id === m.a.id ? 'lost' : '');
        vfKoChipEl(m.b, `q:${side}:${2 * j + 1}`, m.loser && m.loser.id === m.b.id ? 'lost' : '');
        const lostS = R[1] && R[1].matches[Math.floor(qi / 2)] && R[1].matches[Math.floor(qi / 2)].loser && R[1].matches[Math.floor(qi / 2)].loser.id === m.winner.id;
        markRep(vfKoChipEl(m.winner, `s:${side}:${j}`, lostS ? 'lost' : ''), m.replica);
      });
      (R[1].matches || []).forEach((m, si) => {
        const lostF = R[2] && R[2].matches[0] && R[2].matches[0].loser && R[2].matches[0].loser.id === m.winner.id;
        markRep(vfKoChipEl(m.winner, si ? 'fB' : 'fA', lostF ? 'lost' : ''), m.replica);
        vfKoChipEl(m.loser, si ? 'tB' : 'tA', show.third && show.third.id === m.loser.id ? 'bronze' : 'lost');
      });
      if (show.champion) markRep(vfKoChipEl(show.champion, 'c', 'champ'), R[2] && R[2].matches[0] && R[2].matches[0].replica);
      vfKoDone();
      return;
    }
    (R[0].matches || []).forEach((m, mi) => {
      const side = mi < 4 ? 'L' : 'R', j = mi % 4;
      vfKoChipEl(m.a, `o:${side}:${2 * j}`, m.loser && m.loser.id === m.a.id ? 'lost' : '');
      vfKoChipEl(m.b, `o:${side}:${2 * j + 1}`, m.loser && m.loser.id === m.b.id ? 'lost' : '');
      const lostQ = R[1] && R[1].matches[Math.floor(mi / 2)] && R[1].matches[Math.floor(mi / 2)].loser && R[1].matches[Math.floor(mi / 2)].loser.id === m.winner.id;
      markRep(vfKoChipEl(m.winner, `q:${side}:${j}`, lostQ ? 'lost' : ''), m.replica);
    });
    (R[1].matches || []).forEach((m, qi) => {
      const side = qi < 2 ? 'L' : 'R', j = qi % 2;
      const lostS = R[2] && R[2].matches[Math.floor(qi / 2)] && R[2].matches[Math.floor(qi / 2)].loser && R[2].matches[Math.floor(qi / 2)].loser.id === m.winner.id;
      markRep(vfKoChipEl(m.winner, `s:${side}:${j}`, lostS ? 'lost' : ''), m.replica);
    });
    (R[2].matches || []).forEach((m, si) => {
      const lostF = R[3] && R[3].matches[0] && R[3].matches[0].loser && R[3].matches[0].loser.id === m.winner.id;
      markRep(vfKoChipEl(m.winner, si ? 'fB' : 'fA', lostF ? 'lost' : ''), m.replica);
      vfKoChipEl(m.loser, si ? 'tB' : 'tA', show.third && show.third.id === m.loser.id ? 'bronze' : 'lost');
    });
    if (show.champion) markRep(vfKoChipEl(show.champion, 'c', 'champ'), R[3] && R[3].matches[0] && R[3].matches[0].replica);
    vfKoDone();
  }

  function vfKoDone() {
    if (!_vfKoShow) return;
    _vfKoShow.phase = 'done';
    const show = _vfKoShow.show;
    const isNat = String(show.kind || '').startsWith('ve_rb_nat_') || show.kind === 've_nacional';
    const champName = show.champion ? show.champion.name : '—';
    vfKoStatus(`🏆 <b>${esc(champName)}</b> gana ${esc(show.title)}${isNat ? ' y va al Internacional' : ''}.`);
    vfKoBottom(`<button class="btn primary" onclick="VFCEO_UI.closeVfKoShow()">Continuar</button>`);
  }

  function closeVfKoShow() {
    if (_vfKoShow) _vfKoShow.tok++;
    _vfKoShow = null;
    window.removeEventListener('resize', vfKoFit);
    const root = document.getElementById('rbShow');
    if (root) root.innerHTML = '';
    VFCEO_UI.closeLiveShow();
  }

  // =========================================================================
  // 3B. SHOW NATIVO DE JORNADA LFV (CLON EXACTO DE .rbs.fms / openFMSShow)
  // =========================================================================
  let _vfLfvShow = null;

  function fptVf(n) {
    return Number.isInteger(n)
      ? n.toLocaleString('es-ES')
      : n.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }

  function vfWait(ms) {
    return new Promise(res => setTimeout(res, Math.max(10, ms)));
  }

  function vfCountUp(el, from, to, ms, fmt) {
    if (!el) return;
    const t0 = performance.now();
    const fn = fmt || (x => Math.round(x).toLocaleString('es-ES'));
    const step = now => {
      const p = Math.min(1, (now - t0) / Math.max(16, ms));
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fn(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function vfLfvAlive(tok) { return _vfLfvShow && _vfLfvShow.tok === tok; }
  function vfLfvK() { return (_vfLfvShow && _vfLfvShow.x2) ? 0.5 : 1; }
  function vfLfvStageEl() { return document.getElementById('vfLfvStage') || document.createElement('div'); }
  function vfLfvBottom(html) { const b = document.getElementById('vfLfvBottom'); if (b) b.innerHTML = html || ''; }
  function vfLfvFaceHtml(mc, cls) {
    return `<span class="fm-face ${cls || ''}"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>`;
  }

  function openVfLfvShow(jIdx, replay) {
    const st = E().state;
    const lfv = st.lfv;
    if (!lfv || !lfv.rounds || !lfv.rounds[jIdx]) return;
    const round = lfv.rounds[jIdx];
    const ev = st.schedule.find(e => e.key === 've_lfv_j' + (jIdx + 1));
    const hostNames = (E().getSelectedHosts ? E().getSelectedHosts() : []).map(h => h.name).join(' & ') || 'Trebor & Proser';
    const djNames = (E().getSelectedDjs ? E().getSelectedDjs() : []).map(d => d.name).join(' · ') || 'DJ ADK';

    _vfLfvShow = {
      jIdx,
      replay: !!replay,
      tok: Date.now(),
      x2: _autoSimX2,
      bn: null,
      skipB: null,
      nextRes: null,
      revealed: new Set(),
      totalViews: round.reduce((a, m) => a + (m.views || 0), 0)
    };

    let root = document.getElementById('rbShow');
    if (!root) { root = document.createElement('div'); root.id = 'rbShow'; document.body.appendChild(root); }
    const venueName = E().getLfvVenueName ? E().getLfvVenueName(jIdx) : (lfv.venues && lfv.venues[jIdx] ? lfv.venues[jIdx] : '');
    root.innerHTML = `<div class="rbs rbs-enter fms" role="dialog" aria-label="VFL Jornada ${jIdx + 1}">
      <div class="rbs-top">
        <img class="rb-mark sm fm-logo" src="${LFV_LOGO_SRC}" alt="VFL" style="object-fit:contain;">
        <div style="min-width:0">
          <div class="rbs-title">VFL · Jornada ${jIdx + 1}${venueName ? ' · VFL ' + esc(venueName) : ''}</div>
          <div class="rbs-sub">${ev ? E().fmtDay(st.year, ev.day) : ''} ${st.year} · Hosts: <b>${esc(hostNames)}</b> · DJs: <b>${esc(djNames)}</b></div>
        </div>
        <span class="top-spacer"></span>
        <button class="btn small ghost x2-btn ${_vfLfvShow.x2 ? 'on' : ''}" id="vfLfvX2" onclick="VFCEO_UI.lfvShowToggleX2()">X2</button>
        <button class="btn small ghost" id="vfLfvSkipB" style="display:none" onclick="VFCEO_UI.lfvShowSkipBattle()">Saltar batalla</button>
        <button class="btn small ghost" id="vfLfvSkip" onclick="VFCEO_UI.lfvShowSkip()">Saltar jornada</button>
      </div>
      <div class="fm-stage" id="vfLfvStage"></div>
      <div class="rbs-bottom" id="vfLfvBottom"></div>
    </div>`;

    runVfLfvShow(_vfLfvShow.tok);
  }

  async function runVfLfvShow(tok) {
    const st = E().state;
    const round = st.lfv.rounds[_vfLfvShow.jIdx];
    const k = vfLfvK;

    // 1. Intro
    vfLfvStageEl().innerHTML = `<div class="fm-intro"><img src="${LFV_LOGO_SRC}" alt="VFL" style="object-fit:contain;"><div class="fm-intro-small">Empieza la</div><div class="fm-intro-big">Jornada ${_vfLfvShow.jIdx + 1}</div></div>`;
    await vfWait(1900 * k()); if (!vfLfvAlive(tok)) return;

    // 2. Cartel de la jornada
    vfLfvStageEl().innerHTML = `<div class="fm-lineup"><div class="fm-lineup-t">Cartel de la jornada ${_vfLfvShow.jIdx + 1} <small>VFL · Venezuela Freestyle League</small></div>${round.map((m, n) => {
      const mcA = E().getMcById(m.actualA || m.a), mcB = E().getMcById(m.actualB || m.b);
      const hs = Math.round(((mcA && mcA.hype) || 70) + ((mcB && mcB.hype) || 70));
      return `<div class="fm-card" id="vfLfvCard${n}">
        <span class="fm-n">${n + 1}</span>
        ${vfLfvFaceHtml(mcA)}<span class="fm-cn">${esc(mcA ? mcA.name : '')}${m.subSide === 'A' ? ' <span class="tag-mini ep">SUPLENTE</span>' : ''}</span>
        <span class="fm-cvs">VS</span>
        <span class="fm-cn r">${m.subSide === 'B' ? '<span class="tag-mini ep">SUPLENTE</span> ' : ''}${esc(mcB ? mcB.name : '')}</span>${vfLfvFaceHtml(mcB)}
        <span class="fm-hs">🔥 ${hs}</span>
      </div>`;
    }).join('')}</div>`;
    for (let n = 0; n < round.length; n++) {
      await vfWait(520 * k()); if (!vfLfvAlive(tok)) return;
      const card = document.getElementById('vfLfvCard' + n);
      if (card) card.classList.add('in');
    }
    await vfWait(1400 * k()); if (!vfLfvAlive(tok)) return;

    // 3. Batallas ronda por ronda (6 rondas FMS: Easy, Hard, Temáticas, Random, Minuto Libre, Deluxe/4x4)
    for (let n = 0; n < round.length; n++) {
      const ok = await runVfLfvBattle(tok, n);
      if (!ok) return;
    }
    renderVfLfvSummary();
  }

  async function runVfLfvBattle(tok, n) {
    const round = E().state.lfv.rounds[_vfLfvShow.jIdx];
    const m = round[n];
    const mcA = E().getMcById(m.actualA || m.a), mcB = E().getMcById(m.actualB || m.b);
    const sk = () => _vfLfvShow && _vfLfvShow.skipB === n;
    const k = () => sk() ? 0.0001 : vfLfvK();
    _vfLfvShow.bn = n;
    _vfLfvShow.skipB = null;

    const rail = round.map((mm, x) => {
      const wName = mm.result ? mm.result.winnerName : '';
      return `<span class="fm-pip ${x < n ? 'done' : (x === n ? 'now' : '')}">${x < n ? esc(wName) : (x + 1)}</span>`;
    }).join('');
    const d = m.d;
    const RS = d.rounds || E().LFV_FMS_ROUNDS;

    vfLfvStageEl().innerHTML = `<div class="fm-rail">${rail}</div>
      <div class="fm-battle">
        <div class="fm-side" id="vfFmSA">${vfLfvFaceHtml(mcA, 'lg')}<div class="fm-name">${esc(mcA.name)}</div>${styleTagHtml(mcA.style || 'Street')}${m.subSide === 'A' ? '<span class="tag-mini ep">SUPLENTE</span>' : ''}<div class="fm-ptbrow"><span class="fm-plus" id="vfFmXA"></span><div class="fm-ptb" id="vfFmPA">0</div></div><div class="fm-ptbl">PTB</div></div>
        <div class="fm-mid"><div class="fm-bn">Batalla ${n + 1}/${round.length}</div><div class="fm-round" id="vfFmRound">&nbsp;</div><div class="fm-vs">VS</div></div>
        <div class="fm-side" id="vfFmSB">${vfLfvFaceHtml(mcB, 'lg')}<div class="fm-name">${esc(mcB.name)}</div>${styleTagHtml(mcB.style || 'Street')}${m.subSide === 'B' ? '<span class="tag-mini ep">SUPLENTE</span>' : ''}<div class="fm-ptbrow"><div class="fm-ptb" id="vfFmPB">0</div><span class="fm-plus" id="vfFmXB"></span></div><div class="fm-ptbl">PTB</div></div>
      </div>
      <div class="fm-table-wrap"><table class="fm-judges"><thead><tr><th>Ronda</th>${d.judges.map(jn => `<th title="${esc(jn)}"><span class="jd-th">${esc(jn)}</span></th>`).join('')}</tr></thead><tbody>
        ${RS.map((R, r) => `<tr id="vfFmR${r}"><td class="fm-rn">${esc(R.n)}</td>${[0, 1, 2, 3, 4].map(j => `<td id="vfFmC${r}_${j}"></td>`).join('')}</tr>`).join('')}
        <tr class="fm-tot"><td class="fm-rn">Total</td>${[0, 1, 2, 3, 4].map(j => `<td id="vfFmT${j}"></td>`).join('')}</tr>
        <tr class="fm-votes"><td class="fm-rn">Voto</td>${[0, 1, 2, 3, 4].map(j => `<td id="vfFmV${j}"></td>`).join('')}</tr>
      </tbody></table></div>
      <div class="fm-verdict" id="vfFmVerdict"></div>`;

    const skipB = document.getElementById('vfLfvSkipB');
    if (skipB) skipB.style.display = '';

    await vfWait(800 * k()); if (!vfLfvAlive(tok)) return false;
    const tot = [0, 0];
    const keptA = new Set(d.keptA || [1, 2, 3]);
    const keptB = new Set(d.keptB || [1, 2, 3]);

    for (let r = 0; r < RS.length; r++) {
      const rd = document.getElementById('vfFmRound');
      if (rd) { rd.textContent = RS[r].n; rd.classList.remove('flash'); void rd.offsetWidth; rd.classList.add('flash'); }
      const rowEl = document.getElementById('vfFmR' + r);
      if (rowEl) rowEl.classList.add('now');
      await vfWait(650 * k()); if (!vfLfvAlive(tok)) return false;

      let ra = 0, rb = 0;
      for (let j = 0; j < 5; j++) {
        const pair = d.scores[r][j];
        const a = pair[0], b = pair[1];
        if (keptA.has(j)) ra += a;
        if (keptB.has(j)) rb += b;
        const c = document.getElementById(`vfFmC${r}_${j}`);
        if (c) { c.innerHTML = `<span class="${a > b ? 'hi' : ''}">${fptVf(a)}</span><i>-</i><span class="${b > a ? 'hi' : ''}">${fptVf(b)}</span>`; c.classList.add('pop'); }
        await vfWait(190 * k()); if (!vfLfvAlive(tok)) return false;
      }
      const xa = document.getElementById('vfFmXA'), xb = document.getElementById('vfFmXB');
      if (xa && xb) {
        xa.textContent = '+' + fptVf(ra);
        xb.textContent = '+' + fptVf(rb);
        [xa, xb].forEach(x => { x.classList.remove('show'); void x.offsetWidth; x.classList.add('show'); });
      }
      await vfWait(680 * k()); if (!vfLfvAlive(tok)) return false;
      vfCountUp(document.getElementById('vfFmPA'), tot[0], tot[0] + ra, 620 * k(), x => fptVf(Math.round(x * 2) / 2));
      vfCountUp(document.getElementById('vfFmPB'), tot[1], tot[1] + rb, 620 * k(), x => fptVf(Math.round(x * 2) / 2));
      await vfWait(640 * k()); if (!vfLfvAlive(tok)) return false;
      if (xa && xb) [xa, xb].forEach(x => x.classList.remove('show'));
      tot[0] += ra; tot[1] += rb;
      if (rowEl) rowEl.classList.remove('now');
      await vfWait(450 * k()); if (!vfLfvAlive(tok)) return false;
    }

    for (let j = 0; j < 5; j++) {
      const t = document.getElementById('vfFmT' + j);
      if (t) {
        t.innerHTML = `<span class="${d.totA[j] > d.totB[j] ? 'hi' : ''} ${keptA.has(j) ? '' : 'nc'}" ${keptA.has(j) ? '' : 'title="No cuenta para PTB (nota más alta o baja)"'}>${fptVf(d.totA[j])}</span><i>-</i><span class="${d.totB[j] > d.totA[j] ? 'hi' : ''} ${keptB.has(j) ? '' : 'nc'}" ${keptB.has(j) ? '' : 'title="No cuenta para PTB (nota más alta o baja)"'}>${fptVf(d.totB[j])}</span>`;
      }
    }
    await vfWait(650 * k()); if (!vfLfvAlive(tok)) return false;
    if (skipB) skipB.style.display = 'none';
    _vfLfvShow.skipB = null;

    for (let j = 0; j < 5; j++) {
      const v = d.votes[j];
      const el = document.getElementById('vfFmV' + j);
      if (el) {
        el.innerHTML = v === 'R' ? '<span class="fm-vr">Réplica</span>' : `<span class="fm-vw">${esc(v === 'A' ? mcA.name : mcB.name)}</span>`;
        el.classList.add('pop');
      }
      await vfWait(380 * k()); if (!vfLfvAlive(tok)) return false;
    }

    const V = document.getElementById('vfFmVerdict');
    const aWon = m.result.winner === m.a;
    if (V) {
      if (m.result.tiebreak && d.hand) {
        V.innerHTML = `<span class="fm-rep">¡Réplica!</span>`;
        await vfWait(1100 * k()); if (!vfLfvAlive(tok)) return false;
        V.innerHTML = `<span class="fm-rep sm">Réplica</span> A mano alzada: gana <b>${esc(m.result.winnerName)}</b> ${d.hand[0]}-${d.hand[1]}`;
      } else {
        const vA = d.votes.filter(x => x === 'A').length, vB = d.votes.filter(x => x === 'B').length;
        V.innerHTML = `Gana <b>${esc(m.result.winnerName)}</b> (${aWon ? vA + '-' + vB : vB + '-' + vA})`;
      }
    }
    const sA = document.getElementById('vfFmSA'), sB = document.getElementById('vfFmSB');
    if (sA && sB) {
      (aWon ? sA : sB).classList.add('won');
      (aWon ? sB : sA).classList.add('lost');
    }
    await vfWait(550 * k()); if (!vfLfvAlive(tok)) return false;

    await new Promise(res => {
      if (!_vfLfvShow) return res();
      _vfLfvShow.nextRes = res;
      vfLfvBottom(`<button class="btn primary" id="vfLfvNextBtn" onclick="VFCEO_UI.lfvShowNext()">${n + 1 < round.length ? 'Siguiente batalla' : 'Ver resultados y visitas'} ›</button>`);
    });
    return vfLfvAlive(tok);
  }

  function renderVfLfvSummary() {
    if (!_vfLfvShow) return;
    const lfv = E().state.lfv;
    const jIdx = _vfLfvShow.jIdx;
    const round = lfv.rounds[jIdx];
    const mv = lfv.mvps && lfv.mvps[jIdx];
    const sk = document.getElementById('vfLfvSkip'); if (sk) sk.style.display = 'none';
    const skB = document.getElementById('vfLfvSkipB'); if (skB) skB.style.display = 'none';

    vfLfvStageEl().classList.add('sum');
    vfLfvStageEl().innerHTML = `<div class="fm-sum">
      <div class="fm-lineup-t">Resultados de la Jornada ${jIdx + 1} · VFL</div>
      ${mv ? `<div class="fm-sum-mvp">⭐ MVP: <b>${esc(mv.mcName)}</b> · ${fptVf(mv.pts)} PTB</div>` : ''}
      ${round.map((m, n) => {
        const mcA = E().getMcById(m.actualA || m.a), mcB = E().getMcById(m.actualB || m.b);
        const wa = m.result.winner === m.a;
        return `<div class="fm-srow"><div class="fm-sb">
          <span class="${wa ? 'w' : 'l'}">${vfLfvFaceHtml(mcA)}${esc(mcA.name)}</span>
          <span class="fm-sres">${fptVf(m.result.ptbA)} – ${fptVf(m.result.ptbB)}<small>${m.result.tiebreak ? 'Réplica' : 'Directa'}</small></span>
          <span class="${wa ? 'l' : 'w'} r">${esc(mcB.name)}${vfLfvFaceHtml(mcB)}</span>
        </div>
        <div class="fm-views"><span class="fm-vn" id="vfVw${n}">—</span><button class="btn small" id="vfVb${n}" onclick="VFCEO_UI.lfvShowReveal(${n})">Revelar visitas</button></div></div>`;
      }).join('')}
      <div class="fm-sum-foot" id="vfLfvFoot"></div>
    </div>`;
    vfLfvBottom(`<button class="btn" onclick="VFCEO_UI.lfvShowRevealAll()">Revelar todas</button><button class="btn primary" onclick="VFCEO_UI.lfvShowMvp()">Continuar ›</button>`);
    _vfLfvShow.revealed = new Set();
  }

  function revealVfLfvViews(n) {
    if (!_vfLfvShow || _vfLfvShow.revealed.has(n)) return;
    const round = E().state.lfv.rounds[_vfLfvShow.jIdx];
    const m = round[n];
    _vfLfvShow.revealed.add(n);
    const b = document.getElementById('vfVb' + n); if (b) b.remove();
    const el = document.getElementById('vfVw' + n);
    if (el) {
      el.classList.add('on');
      vfCountUp(el, 0, m.views || 0, 1100, x => Math.round(x).toLocaleString('es-ES') + ' visitas');
    }
    if (_vfLfvShow.revealed.size === round.length) {
      setTimeout(() => {
        const f = document.getElementById('vfLfvFoot');
        if (f && _vfLfvShow) f.innerHTML = `Total: <b>${_vfLfvShow.totalViews.toLocaleString('es-ES')}</b> visitas · <small>0 € (las batallas en Venezuela no generan ingresos directos)</small>`;
      }, 1150);
    }
  }

  async function renderVfLfvMvp() {
    if (!_vfLfvShow) return;
    const tok = ++_vfLfvShow.tok;
    const lfv = E().state.lfv;
    const jIdx = _vfLfvShow.jIdx;
    const mv = lfv.mvps && lfv.mvps[jIdx];
    const mvMc = mv ? E().getMcById(mv.mcId) : null;
    const standings = E().computeLfvStandings();

    vfLfvBottom('');
    vfLfvStageEl().classList.remove('sum');
    vfLfvStageEl().innerHTML = `<div class="fm-mvpwrap" id="vfFmMW">
      <div class="fm-table-side">
        <div class="fm-lineup-t" style="font-size:22px;text-align:left;">Clasificación VFL · tras la J${jIdx + 1}</div>
        <table class="standings fm-st">
          <thead><tr><th>#</th><th>Freestyler</th><th class="num">PJ</th><th class="num">PTB</th><th class="num">PTS</th></tr></thead>
          <tbody>
            ${standings.map((r, i) => {
              const mc = E().getMcById(r.id);
              const isMvp = mv && r.id === mv.mcId;
              return `<tr class="${i === 0 ? 'q' : ''} ${i >= standings.length - 2 ? 'rel' : ''} ${isMvp ? 'mvp' : ''}" style="--i:${i}">
                <td class="pos">${i + 1}</td>
                <td><span style="display:inline-flex;align-items:center;gap:8px;"><span class="mini-avatar" style="width:22px;height:22px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span> ${esc(mc ? mc.name : '')}${isMvp ? ' <span class="mvp-tag">MVP</span>' : ''}</span></td>
                <td class="num">${r.pj}</td>
                <td class="num ptb">${fptVf(r.ptb)}</td>
                <td class="pts num">${r.pts}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      ${mvMc ? `<div class="fm-mvp"><div class="fm-intro-small">MVP de la jornada</div>${vfLfvFaceHtml(mvMc, 'xl')}<div class="fm-mvp-name">${esc(mvMc.name)}</div><div class="fm-mvp-pts"><b id="vfFmMvpPts">0</b> PTB</div></div>` : ''}
    </div>`;

    if (mv) vfCountUp(document.getElementById('vfFmMvpPts'), 0, mv.pts, 900 * vfLfvK(), x => fptVf(Math.round(x * 2) / 2));
    await vfWait(1600 * vfLfvK()); if (!vfLfvAlive(tok)) return;
    const mw = document.getElementById('vfFmMW');
    if (mw) mw.classList.add('split');
    await vfWait(500); if (!vfLfvAlive(tok)) return;
    vfLfvBottom(`<button class="btn primary" onclick="VFCEO_UI.closeLfvShow()">Continuar ›</button>`);
  }

  // Misma pantalla (y CSS #celeb) que openCelebration de FMS CEO, que solo sabe pintar freestylers de FMS
  let _vfChampThread = null;

  function openVfCelebration(o) {
    _vfChampThread = { mcId: o.mc.id, title: o.mc.name, liga: o.liga };
    let root = document.getElementById('celeb');
    if (!root) { root = document.createElement('div'); root.id = 'celeb'; document.body.appendChild(root); }
    document.documentElement.classList.add('cel-open');
    root.innerHTML = `<div class="cel cel-${o.theme}" style="--celc:${o.colors[0]}" role="dialog" aria-label="${esc(o.title)}">
      <div class="cel-rays" aria-hidden="true"></div>${window.confettiHtml(o.colors, 90)}
      <div class="cel-body">
        <img class="cel-logo" src="${o.logo}" alt="">
        <div class="cel-kicker">${esc(o.kicker)}</div>
        <div class="cel-face"><img src="${E().getMcAvatarSrc(o.mc)}" alt=""></div>
        <div class="cel-icon">${o.icon}</div>
        <div class="cel-name">${esc(o.mc.name)}</div>
        <div class="cel-title">${esc(o.title)}</div>
        <div class="cel-sub">${esc(o.sub)}</div>
        <button class="btn primary cel-btn" onclick="VFCEO_UI.closeVfCelebration()">Continuar</button>
      </div></div>`;
  }

  function celebrateLfvChampion() {
    const st = E().state, lfv = st.lfv;
    const mc = lfv && lfv.finished && !lfv.celebrated && E().getMcById(lfv.championId);
    if (!mc) return false;
    lfv.celebrated = true;
    const row = E().computeLfvStandings().find(r => r.id === mc.id) || {};
    const mvps = (lfv.mvps || []).filter(m => m && m.mcId === mc.id).length;
    openVfCelebration({ liga: 'la VFL', theme: 'fms', logo: LFV_LOGO_SRC, kicker: `VFL · Temporada ${st.year}`, icon: '💍', mc,
      title: 'Campeón de la VFL', sub: `${row.pts || 0} puntos · ${(row.v || 0) + (row.vr || 0)} victorias${mvps ? ` · ${mvps} MVP${mvps > 1 ? 's' : ''}` : ''}`,
      colors: ['#CF142B', '#FCD116', '#ffffff', '#00247D'] });
    return true;
  }

  function celebrateIntlChampion(show) {
    const st = E().state;
    if (!show || !show.done || !show.champion || (show.kind !== 've_intl' && show.kind !== 've_fms_intl')) return false;
    const fms = show.kind === 've_fms_intl';
    const venue = ((fms ? st.fmsIntl : st.intlFinal) || {}).venue;
    openVfCelebration({ liga: fms ? 'la FMS Internacional' : 'la Red Bull Internacional', theme: fms ? 'gold' : 'rb', logo: fms ? getFmsIntlLogoSrc() : getRbLogoSrc(), icon: '🏆', mc: show.champion,
      kicker: `${fms ? 'FMS Internacional' : 'Red Bull Batalla Internacional'} ${st.year}${venue ? ' · ' + venue : ''}`,
      title: fms ? 'Campeón Internacional' : 'Campeón del mundo de Red Bull Batalla',
      sub: show.runnerUp ? `Ganó la final a ${show.runnerUp.name}` : '',
      colors: fms ? ['#D4AF37', '#EFCB5E', '#fff3c4', '#8A6E1F'] : ['#DB0A40', '#1B2A6B', '#F5C400', '#ffffff'] });
    return true;
  }

  function closeVfLfvShow() {
    _vfLfvShow = null;
    const root = document.getElementById('rbShow');
    if (root) root.innerHTML = '';
    E().state.calMonth = E().monthOf(E().state.year, E().state.day);
    const celebrating = celebrateLfvChampion();
    E().save();
    rerender();
    if (!celebrating) setTimeout(maybeShowPendingModal, 120);
  }

  // ---------- Modal de Clasificados (16 o 32 en NSAP 32) para Final Nacional ----------
  function openNationalQualifiersModal() {
    const st = E().state;
    const era = E().getCurrentEraInfo();
    const natEv = st.schedule.find(e => e.key === 've_nacional');
    const targetSlots = (natEv && natEv.size) || 16;
    if (st.confirmedQualifiers.length < targetSlots) E().rebuildAutoQualifiers();
    const avail = E().getAvailableMCs({ allowManualNational: true });
    const canStartToday = natEv && !natEv.played && st.day >= natEv.day;

    showModal(`
      <div class="detail-head" style="margin-bottom:8px;"><h2>Clasificados (${targetSlots}) — ${esc((natEv && natEv.name) || era.league.name)} ${st.year}</h2></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:10px;">
        <div><label class="field-label">Host</label><select style="width:100%;" onchange="VFCEO_UI.setVfConfig('nationalHostId', this.value)">${st.hostsPool.map(h => `<option value="${esc(h.id)}" ${(st.nationalHostId || st.selectedHostId) === h.id ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}</select></div>
        <div><label class="field-label">DJ</label><select style="width:100%;" onchange="VFCEO_UI.setVfConfig('nationalDjId', this.value)">${st.djsPool.map(d => `<option value="${esc(d.id)}" ${(st.nationalDjId || st.selectedDjId) === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></div>
      </div>
      <div class="vf-slot-grid" style="max-height:280px;overflow-y:auto;">
        ${st.confirmedQualifiers.slice(0, targetSlots).map((q, idx) => {
          const mc = E().getMcById(q.mcId);
          if (!mc) return '';
          const usedOther = new Set(st.confirmedQualifiers.filter((_, i) => i !== idx).map(x => x.mcId));
          return `<div class="vf-slot-item">
            <div class="vf-slot-label" title="${esc(mc.name)}">#${idx + 1} ${esc(mc.name)}</div>
            <select onchange="VFCEO_UI.replaceNatQualifier(${idx}, this.value)">
              ${avail.filter(m => !usedOther.has(m.id)).map(m => `<option value="${esc(m.id)}" ${m.id === mc.id ? 'selected' : ''}>${esc(m.name)} (${m.overall})</option>`).join('')}
            </select>
          </div>`;
        }).join('')}
      </div>
      <div class="modal-actions" style="margin-top:12px;">
        <button class="btn small" onclick="VFCEO_UI.autofillNatQualifiers()">Autocompletar ${targetSlots}</button>
        <button class="btn" onclick="VFCEO_UI.closeModal()">Cerrar</button>
        ${canStartToday ? `<button class="btn primary" onclick="VFCEO_UI.playScheduledVf('ve_nacional', true)">Iniciar Final Nacional</button>` : `<span class="step-note">Fecha: ${natEv ? E().fmtDay(st.year, natEv.day) : ''}</span>`}
      </div>
    `, true);
  }

  // ---------- Modal de Ficha de Freestyler estilo FMS CEO ----------
  function openMcStatsModal(mcId) {
    const mc = E().getMcById(mcId);
    if (!mc) return;
    const rec = E().state.records || { battlesByMc: {}, winsByMc: {}, viewsByMc: {} };
    const wins = (rec.winsByMc && rec.winsByMc[mc.name]) || 0;
    const battles = (rec.battlesByMc && rec.battlesByMc[mc.name]) || 0;
    const views = (rec.viewsByMc && rec.viewsByMc[mc.name]) || 0;
    const pal = E().state.palmares || {};
    const titles = [];
    Object.entries(pal).forEach(([k, arr]) => {
      const years = (arr || []).filter(x => x.mcName === mc.name).map(x => x.year);
      if (years.length) titles.push({ key: k, name: (arr.find(x => x.mcName === mc.name) || {}).compName || k, years });
    });
    const statusLabel = mc.solo_eventos_especiales
      ? 'Solo eventos especiales'
      : (mc.en_memoria ? (mc.onlyManualNational ? 'En Memoria · 1 Nacional manual' : 'En Memoria (Q.E.P.D.)') : (E().isMcLocked(mc) ? 'Ausente / Bloqueado' : 'Activo en circuito'));

    showModal(`
      <div class="profile-top" style="margin-bottom:10px;">
        <div class="profile-avatar"><img src="${E().getMcAvatarSrc(mc)}" alt="${esc(mc.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;"></div>
        <div style="min-width:0;flex:1;">
          <h3 style="margin:0;">${esc(mc.name)} ${mc.isStreet ? '<span class="tag-mini clas-intl">Street</span>' : ''}</h3>
          <div class="pc">${esc(mc.city || 'Venezuela')} · ${esc(statusLabel)}</div>
        </div>
      </div>
      <div class="stat-bars">
        <div class="hype-row">Nivel <div class="hype"><i style="width:${mc.overall}%;background:var(--red-bright)"></i></div><b>${mc.overall}</b></div>
        <div class="hype-row">Fama <div class="hype"><i style="width:${mc.reputation}%;background:var(--gold)"></i></div><b>${mc.reputation}</b></div>
        <div class="hype-row">Hype <div class="hype"><i style="width:${mc.hype || 60}%;background:#b26bff"></i></div><b>${mc.hype || 60}</b></div>
      </div>
      <div class="style-box">${styleTagHtml(mc.style || 'Street')}<span>${esc(mc.styleFull || mc.style || 'Freestyle venezolano')}</span></div>
      ${mc.pasiva ? `<div class="banner" style="margin:8px 0;">⚡ <b>Pasiva / Regla:</b> ${esc(mc.pasiva)}</div>` : ''}
      <div class="sum-row"><span>Batallas / Victorias</span><b>${battles} · ${wins} V</b></div>
      <div class="sum-row"><span>Visitas acumuladas</span><b>${views.toLocaleString('es-ES')}</b></div>
      <div class="fs-pal" style="margin-top:10px;">
        <div class="fs-pal-h"><span>🏆 Palmarés VFCEO</span><b>${titles.reduce((a, x) => a + x.years.length, 0)} título(s)</b></div>
        ${titles.length ? titles.map(t => `<div class="sum-row"><span>${esc(t.name)}</span><b>×${t.years.length} (${t.years.join(', ')})</b></div>`).join('') : '<div class="step-note" style="margin-top:4px;">Todavía sin títulos en tu partida.</div>'}
      </div>
      <div class="modal-actions"><button class="btn primary" onclick="VFCEO_UI.closeModal()">Cerrar</button></div>
    `, false);
  }

  // =========================================================================
  // COMPONENTES CLONADOS DE FMS CEO (.ex-box / .ex-slots / .pick-grid)
  // =========================================================================
  function renderVfExhibitionSelectorBox() {
    const st = E().state;
    const pool = E().getAllExhibitionMCs();
    const idA = window._vfExA || '';
    const idB = window._vfExB || '';
    const q = (window._vfExQ || '').toLowerCase();
    const mcA = pool.find(x => x.id === idA) || null;
    const mcB = pool.find(x => x.id === idB) || null;
    const totalCost = (mcA ? mcA.cost : 0) + (mcB ? mcB.cost : 0);
    const filtered = pool.filter(m => !q || m.name.toLowerCase().includes(q) || (m.country || '').toLowerCase().includes(q) || (m.style || '').toLowerCase().includes(q)).slice(0, 60);
    const nocEv = st.schedule.find(e => e.key === 've_nocaut');
    const guests = st.nocautGuests || [];
    const foreignPicked = [mcA, mcB].find(m => m && m.isForeign) || null;

    const slotHtml = (mc, lbl) => mc
      ? `<button class="ex-slot on" onclick="VFCEO_UI.vfExPick('${esc(mc.id)}')" title="Quitar">
          <span class="mini-avatar" style="width:34px;height:34px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
          <span><b>${esc(mc.name)}</b><small>${esc(mc.country)} · fama ${mc.reputation} · ${fmtEur(mc.cost)}</small></span>
          <i>✕</i>
        </button>`
      : `<div class="ex-slot"><span class="sp-plus">+</span><span><b>${lbl}</b><small>Elige abajo</small></span></div>`;

    return `<div class="ex-box">
      <div class="ex-h">🎤 Exhibición (opcional) · Venezolanos y Extranjeros</div>
      <p class="step-note">Arma cualquier cruce en suelo venezolano: <b>venezolano vs. extranjero</b> (ej. Alfabeto vs. Aczino), <b>venezolano vs. venezolano</b> (Los 2K) o <b>extranjero vs. extranjero</b>. Los invitados extranjeros multiplican visitas (×2.3) y Hype (las batallas en Venezuela no generan ingresos directos).</p>
      ${st.summerState.pendingRematchRival ? `<div class="banner" style="margin:8px 0;">Revancha pedida por la fanaticada: <b>Summer vs ${esc(st.summerState.pendingRematchRival)}</b> <button class="btn small primary" style="margin-left:8px;" onclick="VFCEO_UI.launchSummerRematch()">Jugar revancha</button></div>` : ''}
      <div class="ex-slots">${slotHtml(mcA, 'Freestyler 1')}<span class="vs">VS</span>${slotHtml(mcB, 'Freestyler 2')}</div>
      <input id="vf_ex_q" class="ex-q" placeholder="Buscar por nombre o país" value="${esc(window._vfExQ || '')}" oninput="window._vfExQ=this.value; VFCEO_UI.rerenderKeepFocus('vf_ex_q')">
      <div class="pick-grid ex-grid">
        ${filtered.map(m => {
          const on = m.id === idA || m.id === idB;
          return `<div class="pick-item ${on ? 'checked' : ''}" onclick="VFCEO_UI.vfExPick('${esc(m.id)}')">
            <span class="mini-avatar" style="width:32px;height:32px;overflow:hidden;"><img src="${E().getMcAvatarSrc(m)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
            <div style="min-width:0;">
              <div class="pname">${esc(m.name)}</div>
              ${styleTagHtml(m.style || 'Street')}
              <div class="pcountry">${esc(m.country)}${m.isForeign ? ' <span class="tag-mini foreign">✈ extranjero</span>' : ''}</div>
            </div>
            <div class="pick-stats">Nivel <b>${m.overall}</b><br>Fama <b>${m.reputation}</b><br><span class="sal">${fmtEur(m.cost)}</span></div>
          </div>`;
        }).join('') || '<div class="step-note">Nadie coincide con la búsqueda.</div>'}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;">
        <button class="btn small primary" ${mcA && mcB && mcA.id !== mcB.id ? '' : 'disabled'} onclick="VFCEO_UI.launchCustomExhibition()">Organizar exhibición${totalCost ? ' · ' + fmtEur(totalCost) : ''}</button>
        <button class="btn small" onclick="VFCEO_UI.launchComedyShowmatch()">😂 Showmatch de Comedia (Anestesia / Dan Jackson / Rubén)</button>
        ${foreignPicked && !(nocEv && nocEv.played) && guests.length < 2
          ? `<button class="btn small" onclick="VFCEO_UI.inviteForeignNocaut('${esc(foreignPicked.id)}')">✈ Invitar a ${esc(foreignPicked.name)} a La Nocaut (${guests.length}/2) · ${fmtEur(foreignPicked.cost)}</button>`
          : ''}
      </div>
      ${guests.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">${guests.map(g => `<span class="tag-mini clas-intl" style="padding:4px 8px;">✈️ Invitado La Nocaut ${st.year}: ${esc(g.name)} (${esc(g.country)}) <button class="btn small ghost" style="padding:0 4px;margin-left:4px;" onclick="VFCEO_UI.removeNocautGuest('${esc(g.id)}')">✕</button></span>`).join('')}</div>` : ''}
    </div>`;
  }

  function renderLfvShowcasePickerBox(scope, jornadaIdx) {
    const st = E().state;
    const lfv = st.lfv;
    if (scope === 'vf' && (!lfv || lfv.finished)) return '';
    const curJNum = scope === 'fms' ? (jornadaIdx + 1) : ((lfv ? lfv.played : 0) + 1);
    const alreadyVf = scope === 'vf' && (st.lfvShowcases || []).find(s => s.year === st.year && s.jornada === curJNum);
    if (alreadyVf) {
      return `<div class="ex-box done">
        <div class="ex-h" style="display:flex;align-items:center;gap:8px;">
          <img src="${LFV_LOGO_SRC}" alt="VFL" style="width:20px;height:20px;object-fit:contain;">
          <span>🎵 Showcase confirmado · VFL (Jornada ${curJNum})</span>
        </div>
        <div class="ex-row"><b>${esc(alreadyVf.artistA)}</b> <span class="vs">vs</span> <b>${esc(alreadyVf.artistB)}</b></div>
        <div class="step-note">+${alreadyVf.hypeBoost} Hype · ▶ ${alreadyVf.views.toLocaleString('es-ES')} vistas · Taquilla +${fmtEur(alreadyVf.taquilla || 0)} · +${fmtEur(alreadyVf.income)}</div>
      </div>`;
    }

    const artists = st.showcaseArtists || E().DEFAULT_SHOWCASE_ARTISTS;
    const keyA = scope === 'fms' ? ('_fmsShwA_' + jornadaIdx) : '_vfShwA';
    const keyB = scope === 'fms' ? ('_fmsShwB_' + jornadaIdx) : '_vfShwB';
    const keyQ = scope === 'fms' ? ('_fmsShwQ_' + jornadaIdx) : '_vfShwQ';

    const idA = window[keyA] || '';
    const idB = window[keyB] || '';
    const q = (window[keyQ] || '').toLowerCase();
    const artA = idA ? (artists.find(x => x.id === idA || x.name === idA) || null) : null;
    const artB = idB ? (artists.find(x => x.id === idB || x.name === idB) || null) : null;
    const cost = (artA ? artA.cost : 0) + (artB ? artB.cost : 0);
    const filtered = artists.filter(a => !q || a.name.toLowerCase().includes(q) || (a.genre || '').toLowerCase().includes(q));
    const inputId = scope === 'fms' ? ('fms_shw_q_' + jornadaIdx) : 'vf_shw_q';

    const slotHtml = (a, lbl) => a
      ? `<button class="ex-slot on" onclick="VFCEO_UI.shwPick('${scope}',${jornadaIdx || 0},'${esc(a.id)}')" title="Quitar">
          <span class="mini-avatar" style="width:34px;height:34px;overflow:hidden;"><img src="${E().getArtistAvatarSrc(a)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
          <span><b>${esc(a.name)}</b><small>${esc(a.genre)} · fama ${a.fame} · ${fmtEur(a.cost)}</small></span>
          <i>✕</i>
        </button>`
      : `<div class="ex-slot"><span class="sp-plus">+</span><span><b>${lbl}</b><small>Sin asignar</small></span></div>`;

    return `<div class="ex-box">
      <div class="ex-h" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <img src="${LFV_LOGO_SRC}" alt="VFL" style="width:20px;height:20px;object-fit:contain;">
        <span>🎵 Showcase / Versus de Cantantes (opcional) · VFL Jornada ${curJNum}</span>
        <span class="top-spacer"></span>
        <button class="btn small" onclick="VFCEO_UI.openAddArtistModal()">+ Añadir cantante</button>
      </div>
      <p class="step-note">Sin showcase puesto por defecto. Si quieres agregar uno a la <b>Jornada ${curJNum}</b>, elige dos cantantes abajo (no altera los puntos ni la tabla; suma Hype, vistas y taquilla).</p>
      <div class="ex-slots">${slotHtml(artA, 'Cantante 1')}<span class="vs">VS</span>${slotHtml(artB, 'Cantante 2')}</div>
      <input id="${inputId}" class="ex-q" placeholder="Buscar cantante venezolano o género..." value="${esc(window[keyQ] || '')}" oninput="window['${keyQ}']=this.value; VFCEO_UI.rerenderKeepFocus('${inputId}')">
      <div class="pick-grid ex-grid">
        ${filtered.map(a => {
          const on = (artA && a.id === artA.id) || (artB && a.id === artB.id);
          return `<div class="pick-item ${on ? 'checked' : ''}" onclick="VFCEO_UI.shwPick('${scope}',${jornadaIdx || 0},'${esc(a.id)}')">
            <span class="mini-avatar" style="width:32px;height:32px;overflow:hidden;"><img src="${E().getArtistAvatarSrc(a)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
            <div style="min-width:0;">
              <div class="pname">${esc(a.name)}</div>
              <span class="style-tag">${esc(a.genre)}</span>
              <div class="pcountry">Venezuela</div>
            </div>
            <div class="pick-stats">Fama <b>${a.fame}</b><br>Hype <b>${a.hype}</b><br><span class="sal">${fmtEur(a.cost)}</span></div>
          </div>`;
        }).join('') || '<div class="step-note">Ningún cantante coincide con la búsqueda.</div>'}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;">
        <button class="btn small primary" ${artA && artB && artA.id !== artB.id ? '' : 'disabled'} onclick="${scope === 'fms' ? `VFCEO_UI.runFmsLfvShowcase(${jornadaIdx})` : 'VFCEO_UI.runVfLfvShowcase()'}">Confirmar Showcase J${curJNum}${cost ? ' · ' + fmtEur(cost) : ''}</button>
      </div>
    </div>`;
  }

  function openAddArtistModal() {
    window._vfNewArtPhoto = null;
    showModal(`
      <div class="detail-head" style="margin-bottom:8px;"><h2>Añadir Cantante Venezolano (VFL Showcase)</h2></div>
      <label class="field-label" for="na_name">Nombre artístico</label>
      <div class="formrow"><input id="na_name" maxlength="40" placeholder="Ej. Akapellah, Mcklopedia, Scrop..."></div>
      <label class="field-label" for="na_genre">Género / Estilo</label>
      <div class="formrow"><input id="na_genre" maxlength="32" value="Rap / Urbano"></div>
      <div class="formrow" style="gap:10px;">
        <label class="dev-field">Fama (30-99)<input id="na_fame" type="number" min="30" max="99" value="84"></label>
        <label class="dev-field">Hype (30-99)<input id="na_hype" type="number" min="30" max="99" value="82"></label>
      </div>
      <label class="field-label" for="na_photo">Foto (opcional)</label>
      <div class="formrow"><input id="na_photo" type="file" accept="image/*" onchange="VFCEO_UI.onNewArtistPhoto(this)"></div>
      <div class="modal-actions" style="margin-top:12px;">
        <button class="btn" onclick="VFCEO_UI.closeModal()">Cancelar</button>
        <button class="btn primary" onclick="VFCEO_UI.saveNewArtist()">Añadir cantante</button>
      </div>
    `, false);
  }

  // =========================================================================
  // MODO 2: VFCEO (CLON EXACTO DE NAVEGACIÓN Y VISTAS DE FMS CEO)
  // =========================================================================
  // CLON EXACTO DE FICHAJES (.selector-box) Y PRETEMPORADA DE FMS CEO
  // =========================================================================
  function renderVfSigningBox() {
    const st = E().state;
    const lfv = st.lfv || { competitors: [], prevRoster: [], blocked: [], ascUpIds: [] };
    const filter = (window._vfSignQ || '').toLowerCase();
    const sort = window._vfSignSort || 'nivel';
    const jSet = E().getJudgeNamesSet();

    // Mostrar todos los MCs venezolanos elegibles (incluyendo jurados y descendidos para marcarlos igual que FMS CEO)
    let pool = st.mcDatabase.filter(m => !m.en_memoria && !m.inMemoriam && !m.solo_eventos_especiales);
    if (filter) {
      pool = pool.filter(m =>
        m.name.toLowerCase().includes(filter) ||
        (m.styleFull || '').toLowerCase().includes(filter) ||
        (m.city || '').toLowerCase().includes(filter)
      );
    }
    const sorters = {
      nivel: (a, b) => (b.overall || 0) - (a.overall || 0) || (b.reputation || 0) - (a.reputation || 0),
      fama: (a, b) => (b.reputation || 0) - (a.reputation || 0) || (b.overall || 0) - (a.overall || 0),
      hype: (a, b) => (b.hype || 0) - (a.hype || 0) || (b.overall || 0) - (a.overall || 0)
    };
    pool.sort(sorters[sort] || sorters.nivel);

    const canKeep = Array.isArray(lfv.prevRoster) && lfv.prevRoster.length > 0;
    const sv = E().computeLfvStyleVariety(lfv.competitors);
    const svChips = Object.entries(sv.counts).sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${styleTagHtml(k)}<b class="sv-n ${v >= 4 ? 'bad' : ''}">×${v}</b>`).join(' ');

    return `<div class="selector-box">
      <div class="selector-top">
        <div class="counter"><span class="n">${lfv.competitors.length}</span>/10 fichados · Formato corto (4 rondas · 0 € ingresos por batalla)</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${canKeep ? `<button class="btn small" onclick="VFCEO_UI.keepPrevLfv()">Renovar plantilla anterior</button>` : ''}
          <button class="btn small" onclick="VFCEO_UI.autofillLfv()">Autocompletar</button>
          ${lfv.competitors.length ? `<button class="btn small danger" onclick="VFCEO_UI.releaseAllLfv()">Liberar todos</button>` : ''}
        </div>
      </div>
      ${lfv.competitors.length ? `<div class="picked-strip"><div class="picked-strip-label">Plantilla</div><div class="picked-chips">${lfv.competitors.map(id => {
        const mc = E().getMcById(id);
        if (!mc) return '';
        const isAsc = E().isLfvPromotedFixed(id);
        return `<span class="picked-chip" onclick="VFCEO_UI.toggleLfvSign('${esc(id)}')" title="${isAsc ? 'Ascendido por Ranking de Ascenso (plaza fija)' : 'Click para liberar'}">
          <span class="mini-avatar" style="width:22px;height:22px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
          ${esc(mc.name)}${isAsc ? ' <span class="tag-mini clas-intl">⬆️ Ascendido</span>' : '<span class="picked-chip-x">×</span>'}
        </span>`;
      }).join('')}</div></div>` : ''}
      <div class="selector-top">
        <input id="vf_sign_q" class="searchbox" placeholder="Buscar freestyler" value="${esc(window._vfSignQ || '')}" oninput="window._vfSignQ=this.value; VFCEO_UI.rerenderKeepFocus('vf_sign_q')">
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <select onchange="window._vfSignSort=this.value; VFCEO_UI.rerender()" aria-label="Ordenar">
            ${['nivel', 'fama', 'hype'].map(o => `<option value="${o}" ${sort === o ? 'selected' : ''}>Ordenar por ${o}</option>`).join('')}
          </select>
        </div>
      </div>
      ${lfv.competitors.length ? `<div class="sv-box ${sv.rep.length ? 'bad' : (sv.bonus > 0 ? 'good' : '')}">
        <div><b>Variedad de estilos</b> · ${sv.rep.length ? `⚠️ ${sv.rep.join(' y ')} repetido 4+ veces: menor hype inicial` : `${sv.n} estilos distintos: +${sv.bonus} de hype al arrancar`}</div>
        <div class="sv-chips">${svChips}</div>
      </div>` : ''}
      <div class="pick-grid">${pool.map(mc => {
        const checked = lfv.competitors.includes(mc.id);
        const isAsc = E().isLfvPromotedFixed(mc.id);
        const blocked = E().isLfvBlocked(mc.id);
        const isJd = !checked && jSet.has(String(mc.name || '').trim().toLowerCase());
        const locked = !checked && E().isMcLocked(mc);
        return `<div class="pick-item ${checked ? 'checked' : ''} ${isJd || locked ? 'disabled' : ''} ${isJd ? 'judge' : ''} ${blocked ? 'relegated' : ''}" onclick="VFCEO_UI.toggleLfvSign('${esc(mc.id)}')">
          <span class="mini-avatar" style="width:32px;height:32px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
          <div style="min-width:0;">
            <div class="pname">${esc(mc.name)}</div>
            ${isJd ? `<span class="tag-mini jd-tag">⚖️ Jurado</span>` : styleTagHtml(mc.style || 'Street')}
            ${isAsc ? `<span class="tag-mini clas-intl">⬆️ Ascendido (fijo)</span>` : ''}
            <div class="pcountry">${esc(mc.city || 'Venezuela')}</div>
            ${blocked ? `<div class="relegated-tag">Descendió · vuelve en ${st.year + 1}</div>` : ''}
          </div>
          <div class="pick-stats">Nivel <b>${mc.overall}</b><br>Fama <b>${mc.reputation}</b><br>Hype <b>${mc.hype}</b><br><span class="sal">${fmtEur(E().vflSalary(mc))}</span></div>
        </div>`;
      }).join('') || '<div class="step-note">Nadie coincide con la búsqueda.</div>'}</div>
    </div>`;
  }

  function renderVfSpeakerBox(st) {
    const hosts = st.hostsPool || [];
    const selIds = Array.isArray(st.selectedHostIds) && st.selectedHostIds.length ? st.selectedHostIds : [];
    const selList = selIds.map(id => hosts.find(h => h.id === id)).filter(Boolean).slice(0, 2);
    const open = !!window._vfSpkOpen || selList.length < 2;
    const card = (h, sel) => `<button type="button" class="spk-card ${sel ? 'on' : ''}" onclick="VFCEO_UI.pickVfHost('${esc(h.id)}')" title="${sel ? 'Toca para quitar' : 'Elegir'}">
      <span class="spk-ph">${h.photo ? `<img src="${esc(h.photo)}" alt="">` : esc(h.name[0])}</span>
      <span class="spk-body">
        <span class="spk-nm">${esc(h.name)}</span>
        <span class="spk-meta">Venezuela · <span class="spk-loc l">Local</span></span>
        <span class="spk-fx">🎙️ ${esc(h.pasiva || h.txt || 'Host oficial de Venezuela')}</span>
        ${sel ? '<span class="spk-busy" style="color:var(--muted,#9a9aa6)">Toca para quitar</span>' : ''}
      </span>
    </button>`;
    return `<div class="spk-box">
      <div class="spk-head">
        <h3>🎙️ Hosts / Speakers <small class="step-note">${selList.length}/2</small></h3>
        <span class="top-spacer"></span>
        ${selList.length >= 2 ? `<button class="btn small" onclick="window._vfSpkOpen=!window._vfSpkOpen; VFCEO_UI.rerender()">${open ? 'Ocultar' : 'Cambiar'}</button>` : '<span class="tag-mini pend">Obligatorio · 2</span>'}
      </div>
      <p class="step-note" style="margin:-4px 0 8px;">La VFL usa 2 hosts en simultáneo (aplican ambas pasivas en cada jornada).</p>
      ${selList.length ? `<div class="spk-grid sel">${selList.map(h => card(h, true)).join('')}</div>` : ''}
      ${open ? `<div class="spk-grid">${hosts.filter(h => !selIds.includes(h.id)).map(h => card(h, false)).join('')}</div>` : ''}
    </div>`;
  }

  function renderVfDjBox(st) {
    const djs = st.djsPool || [];
    const selIds = Array.isArray(st.selectedDjIds) && st.selectedDjIds.length ? st.selectedDjIds : [];
    const selList = selIds.map(id => djs.find(d => d.id === id)).filter(Boolean).slice(0, 3);
    const open = !!window._vfDjOpen || selList.length < 3;
    const card = (d, sel) => `<button type="button" class="spk-card dj-card ${sel ? 'on' : ''}" onclick="VFCEO_UI.pickVfDj('${esc(d.id)}')" title="${sel ? 'Toca para quitar' : 'Elegir'}">
      <span class="spk-ph">${d.photo ? `<img src="${esc(d.photo)}" alt="">` : esc(d.name[0])}</span>
      <span class="spk-body">
        <span class="spk-nm">${esc(d.name)}</span>
        <span class="spk-meta">Venezuela · <span class="spk-loc l">Local</span></span>
        <span class="spk-fx">🎧 ${esc(d.pasiva || d.txt || 'DJ oficial de Venezuela')}</span>
        ${sel ? '<span class="spk-busy" style="color:var(--muted,#9a9aa6)">Toca para quitar</span>' : ''}
      </span>
    </button>`;
    return `<div class="spk-box dj-box">
      <div class="spk-head">
        <h3>🎧 DJs <small class="step-note">${selList.length}/3</small></h3>
        <span class="top-spacer"></span>
        ${selList.length >= 3 ? `<button class="btn small" onclick="window._vfDjOpen=!window._vfDjOpen; VFCEO_UI.rerender()">${open ? 'Ocultar' : 'Cambiar'}</button>` : '<span class="tag-mini pend">Obligatorio · 3</span>'}
      </div>
      <p class="step-note" style="margin:-4px 0 8px;">La VFL usa 3 DJs en simultáneo (aplican sus 3 pasivas completas en la VFL, RSG, La Nocaut y la Final Nacional).</p>
      ${selList.length ? `<div class="spk-grid sel">${selList.map(d => card(d, true)).join('')}</div>` : ''}
      ${open ? `<div class="spk-grid">${djs.filter(d => !selIds.includes(d.id)).map(d => card(d, false)).join('')}</div>` : ''}
    </div>`;
  }

  function renderVfJudgeBox(st) {
    const all = E().getGlobalJudgesPool().slice().sort((a, b) => {
      const aVe = (a.pais || '').toLowerCase() === 'venezuela' ? 1 : 0;
      const bVe = (b.pais || '').toLowerCase() === 'venezuela' ? 1 : 0;
      return (bVe - aVe) || a.name.localeCompare(b.name, 'es');
    });
    const selIds = st.selectedJudgeIds || [];
    const selList = selIds.map(id => all.find(j => j.id === id)).filter(Boolean);
    const open = !!window._vfJdOpen || selList.length < 5;
    const card = (j, sel) => {
      const isVe = (j.pais || '').toLowerCase() === 'venezuela';
      const likes = Array.isArray(j.likes) && j.likes.length ? j.likes.join(' · ') : 'Equilibrado';
      const pasTxt = (j.pasiva && j.pasiva.descripcion) || j.nota || '';
      return `<button type="button" class="spk-card ${sel ? 'on' : ''}" onclick="VFCEO_UI.togglePreseasonJudge('${esc(j.id)}')" title="${sel ? 'Toca para quitar' : 'Elegir jurado'}">
        <span class="spk-ph"><img src="${E().getJudgeAvatarSrc(j)}" alt=""></span>
        <span class="spk-body">
          <span class="spk-nm">${esc(j.name)}</span>
          <span class="spk-meta">${esc(j.pais || 'Internacional')} · <span class="spk-loc ${isVe ? 'l' : 'f'}">${isVe ? 'Local' : 'Fuera'}</span></span>
          <span class="spk-fx">❤️ ${esc(likes)}</span>
          ${pasTxt ? `<span class="spk-fx" style="color:var(--gold);">⚡ ${esc(pasTxt)}</span>` : ''}
          ${sel ? '<span class="spk-busy" style="color:var(--muted,#9a9aa6)">Toca para quitar</span>' : ''}
        </span>
      </button>`;
    };
    return `<div class="spk-box jd-box">
      <div class="spk-head">
        <h3>⚖️ Jurado <small class="step-note">${selList.length}/5</small></h3>
        <span class="top-spacer"></span>
        ${selList.length >= 5 ? `<button class="btn small" onclick="window._vfJdOpen=!window._vfJdOpen; VFCEO_UI.rerender()">${open ? 'Ocultar' : 'Cambiar'}</button>` : '<span class="tag-mini pend">Recomendado · 5</span>'}
      </div>
      <p class="step-note" style="margin:-4px 0 8px;">Quien actúe como jurado no puede ser fichado ni competir en el mismo torneo.</p>
      ${selList.length ? `<div class="spk-grid sel">${selList.map(j => card(j, true)).join('')}</div>` : ''}
      ${open ? `<div class="spk-grid">${all.filter(j => !selIds.includes(j.id)).map(j => card(j, false)).join('')}</div>` : ''}
    </div>`;
  }

  // Mapa interactivo real de Venezuela (reutilizando FMS_MAPS.fms_venezuela y .ven-box/.ven-map de FMS CEO)
  function vfVenueSvgHtml(venues, curJ, M) {
    const usedBy = {};
    const usedAll = {};
    Object.entries(venues || {}).forEach(([jj, v]) => {
      const ji = Number(jj);
      if (ji >= 0 && ji < 9) {
        const z = E().getVfVenueZone(v);
        const zid = z ? z.id : v;
        if (usedBy[zid] == null || ji === curJ) usedBy[zid] = ji;
        (usedAll[zid] = usedAll[zid] || []).push(ji);
      }
    });
    const zones = M.r.map(z => {
      const u = usedBy[z.id];
      const cls = u === curJ ? 'sel' : (u != null ? 'used' : '');
      const lab = `${z.c}${z.c !== z.n ? ' (' + z.n + ')' : ''}${u != null ? ' · J' + (u + 1) : ''}`;
      const ev = `onclick="VFCEO_UI.pickVfVenueZone('${esc(z.id)}')" onmouseenter="VFCEO_UI.hoverVfVenue(${JSON.stringify(lab).replace(/"/g, '&quot;')})" onmouseleave="VFCEO_UI.hoverVfVenue('')"`;
      return `<path class="vz ${cls}" d="${z.d}" ${ev}><title>${esc(lab)}</title></path>${z.dot ? `<circle class="vz vdot ${cls}" cx="${z.x}" cy="${z.y}" r="${Math.max(5, Math.min(M.w, M.h) / 55)}" ${ev}><title>${esc(lab)}</title></circle>` : ''}`;
    }).join('');
    const labels = M.r.filter(z => usedBy[z.id] != null).map(z => {
      const all = (usedAll[z.id] || [usedBy[z.id]]).slice().sort((a, b) => a - b);
      return `<text class="vlab ${all.includes(curJ) ? 'sel' : ''}" x="${z.x}" y="${z.y}" text-anchor="middle" style="font-size:${Math.round(Math.max(13, Math.max(M.w, M.h) / 40))}px">${all.map(x => 'J' + (x + 1)).join('·')}</text>`;
    }).join('');
    return { svg: `<svg class="ven-map ${M.rot ? 'rot' : ''}" viewBox="0 0 ${M.w} ${M.h}" preserveAspectRatio="xMidYMid meet">${zones}${labels}</svg>`, usedBy };
  }

  function renderVfVenueBox(st) {
    const lfv = st.lfv || { venues: {}, played: 0 };
    const venues = lfv.venues || {};
    const from = st.phase === 'pre' ? 0 : (lfv.played || 0);
    let curJ = window._vfVenueJ != null ? window._vfVenueJ : from;
    if (curJ < from || curJ > 8) curJ = Math.min(8, from);
    window._vfVenueJ = curJ;
    const count = Object.keys(venues).filter(k => Number(k) >= 0 && Number(k) < 9).length;
    const M = E().getVfVenueMap ? E().getVfVenueMap() : null;
    const curCity = E().getLfvVenueName ? E().getLfvVenueName(curJ) : (venues[curJ] || '');

    const chips = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => {
      const cName = E().getLfvVenueName ? E().getLfvVenueName(i) : (venues[i] || '');
      const done = i < from;
      return `<button type="button" class="ven-chip ${curJ === i ? 'on' : ''} ${done ? 'done' : ''}" ${done ? 'disabled' : ''} onclick="window._vfVenueJ=${i}; VFCEO_UI.rerender()"><b>J${i + 1}</b><span>${cName ? esc(cName) : '—'}</span></button>`;
    }).join('');

    if (M && Array.isArray(M.r) && M.r.length) {
      const { svg, usedBy } = vfVenueSvgHtml(venues, curJ, M);
      const opts = M.r.slice().sort((a, b) => a.c.localeCompare(b.c, 'es')).map(z => {
        const u = usedBy[z.id];
        return `<option value="${esc(z.id)}" ${u === curJ ? 'selected' : ''} ${u != null && u !== curJ ? 'disabled' : ''}>${esc(z.c)}${z.c !== z.n ? ' (' + esc(z.n) + ')' : ''}${u != null ? ' · J' + (u + 1) : ''}</option>`;
      }).join('');
      return `<div class="spk-box ven-box">
        <div class="spk-head">
          <h3>📍 Sedes de las jornadas <small class="step-note">${count}/9</small></h3>
          <span class="top-spacer"></span>
          <button class="btn small" onclick="VFCEO_UI.randomVfVenue(${curJ})">🎲 Aleatorio</button>
          <button class="btn small" onclick="VFCEO_UI.randomAllVfVenues()">🎲 Aleatorio todas</button>
        </div>
        <div class="ven-chips">${chips}</div>
        <div class="ven-wrap">
          ${svg}
          <div class="ven-info">
            <div class="ven-cur">Jornada ${curJ + 1}: <b>${curCity ? 'VFL ' + esc(curCity) : 'sin sede'}</b></div>
            <select class="ven-sel" onchange="if(this.value) VFCEO_UI.pickVfVenueZone(this.value)">
              <option value="">Elegir ciudad para la J${curJ + 1}…</option>
              ${opts}
            </select>
            <button class="btn small ven-zoom" onclick="VFCEO_UI.openVfVenueZoom()">🔍 Ampliar mapa</button>
            <div class="ven-hov" id="vfVenHov"></div>
            <small class="step-note">Toca una zona del mapa (o elígela en la lista) para que sea la sede de la J${curJ + 1}. Cada zona solo puede ser sede una vez por temporada (en rojo las ya elegidas). Si no eliges, se sortea al jugarse.</small>
          </div>
        </div>
      </div>`;
    }

    const cities = E().LFV_VE_VENUES || ['Caracas', 'Valencia', 'Maracaibo', 'Barquisimeto', 'Maracay', 'Mérida', 'Puerto La Cruz', 'Ciudad Guayana', 'San Cristóbal'];
    return `<div class="spk-box ven-box">
      <div class="spk-head">
        <h3>📍 Sedes de las jornadas <small class="step-note">${count}/9</small></h3>
        <span class="top-spacer"></span>
        <button class="btn small" onclick="VFCEO_UI.randomVfVenue(${curJ})">🎲 Aleatorio</button>
        <button class="btn small" onclick="VFCEO_UI.randomAllVfVenues()">🎲 Aleatorio todas</button>
      </div>
      <div class="ven-chips">${chips}</div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px;">
        <span class="step-note"><b>Jornada ${curJ + 1}:</b> ${curCity ? `VFL ${esc(curCity)}` : 'sin sede'}</span>
        <select class="ven-sel" style="min-width:220px;" onchange="VFCEO_UI.setVfVenue(${curJ}, this.value)">
          <option value="">Elegir ciudad venezolana para la J${curJ + 1}...</option>
          ${cities.map(c => `<option value="${esc(c)}" ${curCity === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
      </div>
    </div>`;
  }

  function openVfVenueZoom() {
    const st = E().state;
    const M = E().getVfVenueMap ? E().getVfVenueMap() : null;
    if (!M) return;
    const lfv = st.lfv || { venues: {}, played: 0 };
    const from = st.phase === 'pre' ? 0 : (lfv.played || 0);
    const curJ = Math.max(from, Math.min(8, window._vfVenueJ != null ? window._vfVenueJ : from));
    const curCity = E().getLfvVenueName(curJ);
    const Z = window._vfVenZ || 2;
    const { svg } = vfVenueSvgHtml(lfv.venues || {}, curJ, M);
    const chips = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => {
      const cName = E().getLfvVenueName(i);
      const done = i < from;
      return `<button type="button" class="ven-chip ${curJ === i ? 'on' : ''} ${done ? 'done' : ''}" ${done ? 'disabled' : ''} onclick="window._vfVenueJ=${i}; VFCEO_UI.openVfVenueZoom()"><b>J${i + 1}</b><span>${cName ? esc(cName) : '—'}</span></button>`;
    }).join('');
    window._vfVenZoomOpen = true;
    if (typeof window.openModal === 'function') {
      window.openModal(`<div class="ven-zoomed"><div class="ven-zhead"><b>📍 J${curJ + 1}: <span>${curCity ? 'VFL ' + esc(curCity) : 'sin sede'}</span></b><span class="ven-hov" id="vfVenHov"></span><span class="top-spacer"></span>
        ${[1, 2, 3].map(z => `<button class="btn small ${z === Z ? 'primary' : ''}" onclick="window._vfVenZ=${z}; VFCEO_UI.openVfVenueZoom()">${z}×</button>`).join('')}<button class="btn small" onclick="window._vfVenZoomOpen=false; VFCEO_UI.closeModal()">✕</button></div>
        <div class="ven-chips ven-zchips">${chips}</div><div class="ven-zscroll"><div class="ven-zinner ${Z === 1 ? 'fit' : ''}" style="width:${Z * 100}%">${svg}</div></div></div>`, 'venfull');
    }
  }

  // ---------- Modales X / Tendencias: Line up (#VFLLineUp) y Enfrentamientos (#VFLJ#) ----------
  function vfTweetHtml(t) {
    if (typeof window.luTweetHtml === 'function') {
      try { return window.luTweetHtml(t); } catch (e) {}
    }
    const av = t.img ? `<img src="${esc(t.img)}" alt="">` : esc((t.n || t.h || 'V')[0].toUpperCase());
    return `<div class="tw"><div class="tw-av">${av}</div><div class="tw-body"><div class="tw-head"><b>${esc(t.n || '')}</b><span>@${esc(t.h || '')} · 5 min</span></div><div class="tw-txt">${esc(t.text || '')}</div><div class="tw-foot"><span>💬 ${t.cm || 12}</span><span>🔁 ${t.rts || 45}</span><span>❤️ ${(t.likes || 320).toLocaleString('es-ES')}</span></div></div></div>`;
  }

  let _vfLuAnim = null;
  function openVfLineupModal() {
    const st = E().state;
    const lfv = st.lfv;
    if (!lfv || !lfv.lu) return;
    const lu = lfv.lu;
    const replay = !!lu.shown;
    lu.shown = true;
    E().save();
    const tok = {};
    _vfLuAnim = tok;
    const cards = (lu.order || []).map((id, i) => {
      const mc = E().getMcById(id);
      if (!mc) return '';
      return `<div class="lu-card" id="vfLuc${i}">
        <div class="lu-ph"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></div>
        <div class="lu-nm">${esc(mc.name)}</div>
        <div class="lu-mt"><span>Venezuela</span>${styleTagHtml(mc.style || 'Street')}</div>
      </div>`;
    }).join('');
    const html = `<h3 class="lu-title"><img src="${LFV_LOGO_SRC}" alt="VFL" style="width:32px;height:32px;object-fit:contain;"> Line up · VFL ${st.year}</h3>
      <div class="lu-wrap">
        <div class="lu-grid">${cards}</div>
        <div class="lu-x"><div class="lu-xhead"><span class="lu-xlogo">𝕏</span> Tendencias · <b>#VFLLineUp</b></div><div class="lu-feed" id="vfLuFeed"></div></div>
      </div>
      <div class="lu-res" id="vfLuRes"></div>
      <div class="modal-actions">
        <button class="btn" id="vfLuSkip" onclick="VFCEO_UI.skipVfLineup()">Revelar todo</button>
        <button class="btn primary" onclick="VFCEO_UI.closeVfSocialModal()">Seguir</button>
      </div>`;
    if (typeof window.openModal === 'function') window.openModal(html, 'lineup');
    else showModal(html, true);

    const feed = document.getElementById('vfLuFeed');
    const showTw = i => { const t = lu.tweets[i]; if (t && feed) feed.insertAdjacentHTML('afterbegin', vfTweetHtml(t)); };
    const showRes = () => {
      const r = document.getElementById('vfLuRes');
      if (r) {
        const d = lu.delta || 0;
        r.innerHTML = `<span class="lu-verdict ${d > 0 ? 'pos' : (d < 0 ? 'neg' : '')}">${d >= 6 ? '🔥 La comunidad está encantada' : (d > 0 ? '👍 Buena acogida' : '🤷 Opiniones divididas')}</span> Hype de la liga <b>${d >= 0 ? '+' : ''}${d}</b>`;
      }
      const b = document.getElementById('vfLuSkip');
      if (b) b.disabled = true;
    };
    window._vfSkipLuFn = () => {
      _vfLuAnim = null;
      (lu.order || []).forEach((_, i) => { const c = document.getElementById('vfLuc' + i); if (c) c.classList.add('on'); });
      if (feed) { feed.innerHTML = ''; (lu.tweets || []).forEach((_, i) => showTw(i)); }
      showRes();
    };
    if (replay) { window._vfSkipLuFn(); return; }
    let ti = 0;
    const step = i => {
      if (_vfLuAnim !== tok) return;
      if (i < (lu.order || []).length) {
        const c = document.getElementById('vfLuc' + i); if (c) c.classList.add('on');
        let k = 0;
        while (ti < (lu.tweets || []).length && lu.tweets[ti].at <= i) {
          const idx = ti++; setTimeout(() => { if (_vfLuAnim === tok) showTw(idx); }, 280 + k * 340); k++;
        }
        setTimeout(() => step(i + 1), 480 + k * 340);
      } else {
        let k = 0;
        while (ti < (lu.tweets || []).length) { const idx = ti++; setTimeout(() => { if (_vfLuAnim === tok) showTw(idx); }, 240 + k * 320); k++; }
        setTimeout(() => { if (_vfLuAnim === tok) showRes(); }, 400 + k * 320);
      }
    };
    setTimeout(() => step(0), 260);
  }

  function openVfPairsModal(jIdx) {
    const st = E().state;
    const lfv = st.lfv;
    if (!lfv || !lfv.pv || !lfv.pv[jIdx]) return;
    const pv = lfv.pv[jIdx];
    const replay = !!pv.shown;
    pv.shown = true;
    E().save();
    const tok = {};
    _vfLuAnim = tok;
    const face = (id, name) => {
      const mc = id ? E().getMcById(id) : E().getMcByName(name);
      const src = mc ? E().getMcAvatarSrc(mc) : LOGO_SRC;
      return `<img class="fm-face" src="${src}" alt="" style="object-fit:cover;">`;
    };
    const cards = (pv.items || []).map((it, i) => `<div class="pv-card" id="vfPvc${i}">
      ${it.ex ? '<span class="pv-tag">Showcase</span>' : ''}
      <div class="pv-side">${face(it.a, it.aName)}<b>${esc(it.aName)}</b></div>
      <span class="pv-vs">VS</span>
      <div class="pv-side r"><b>${esc(it.bName)}</b>${face(it.b, it.bName)}</div>
    </div>`).join('');
    const html = `<h3 class="lu-title"><img src="${LFV_LOGO_SRC}" alt="VFL" style="width:32px;height:32px;object-fit:contain;"> Enfrentamientos · VFL J${jIdx + 1}${pv.city ? ' · VFL ' + esc(pv.city) : ''}</h3>
      <div class="lu-wrap">
        <div class="pv-list">${cards}</div>
        <div class="lu-x"><div class="lu-xhead"><span class="lu-xlogo">𝕏</span> Tendencias · <b>#VFLJ${jIdx + 1}</b></div><div class="lu-feed" id="vfLuFeed"></div></div>
      </div>
      <div class="lu-res" id="vfLuRes"></div>
      <div class="modal-actions">
        <button class="btn" id="vfLuSkip" onclick="VFCEO_UI.skipVfLineup()">Revelar todo</button>
        <button class="btn primary" onclick="VFCEO_UI.closeVfSocialModal()">Seguir</button>
      </div>`;
    if (typeof window.openModal === 'function') window.openModal(html, 'lineup');
    else showModal(html, true);

    const feed = document.getElementById('vfLuFeed');
    const showTw = i => { const t = pv.tweets[i]; if (t && feed) feed.insertAdjacentHTML('afterbegin', vfTweetHtml(t)); };
    const showRes = () => {
      const r = document.getElementById('vfLuRes');
      if (r) {
        const d = pv.delta || 0;
        r.innerHTML = `<span class="lu-verdict ${d > 0 ? 'pos' : ''}">${d >= 4 ? '🔥 Hay ganas de jornada' : '👍 Buenos cruces'}</span> Hype de la liga <b>+${d}</b>`;
      }
      const b = document.getElementById('vfLuSkip');
      if (b) b.disabled = true;
    };
    window._vfSkipLuFn = () => {
      _vfLuAnim = null;
      (pv.items || []).forEach((_, i) => { const c = document.getElementById('vfPvc' + i); if (c) c.classList.add('on'); });
      if (feed) { feed.innerHTML = ''; (pv.tweets || []).forEach((_, i) => showTw(i)); }
      showRes();
    };
    if (replay) { window._vfSkipLuFn(); return; }
    let ti = 0;
    const step = i => {
      if (_vfLuAnim !== tok) return;
      if (i < (pv.items || []).length) {
        const c = document.getElementById('vfPvc' + i); if (c) c.classList.add('on');
        let k = 0;
        while (ti < (pv.tweets || []).length && pv.tweets[ti].at <= i) {
          const idx = ti++; setTimeout(() => { if (_vfLuAnim === tok) showTw(idx); }, 260 + k * 320); k++;
        }
        setTimeout(() => step(i + 1), 540 + k * 320);
      } else {
        let k = 0;
        while (ti < (pv.tweets || []).length) { const idx = ti++; setTimeout(() => { if (_vfLuAnim === tok) showTw(idx); }, 240 + k * 300); k++; }
        setTimeout(() => { if (_vfLuAnim === tok) showRes(); }, 380 + k * 300);
      }
    };
    setTimeout(() => step(0), 260);
  }

  // ---------- Editor INLINE de Cruces de la Jornada (clon 1:1 de renderPairingEditor de FMS CEO) ----------
  function getVfPairDraft(jIdx) {
    if (!window._vfInlinePair || window._vfInlinePair.round !== jIdx) {
      window._vfInlinePair = { round: jIdx, pairs: [], sel: null };
    }
    return window._vfInlinePair;
  }

  function renderVfPairingEditor(st) {
    const lfv = st.lfv;
    if (!lfv || lfv.finished || !lfv.manual) return '';
    const jIdx = lfv.played || 0;
    const jn = jIdx + 1;
    const ev = st.schedule.find(e => e.key === 've_lfv_j' + jn);
    if (lfv.confirmed && lfv.confirmed[jIdx]) {
      return `<div class="banner" style="margin-top:14px;">Cruces de la J${jn} (${ev ? E().fmtDay(st.year, ev.day) : ''}) elegidos.&nbsp;<button class="btn small" onclick="VFCEO_UI.unconfirmVfPairs()">Cambiar</button></div>`;
    }
    const d = getVfPairDraft(jIdx);
    const { repeats } = E().getLfvRoundRules(jIdx);
    const paired = new Set(d.pairs.flat());
    const free = (lfv.competitors || []).filter(id => !paired.has(id));

    return `<div class="pair-editor">
      <div class="step-head" style="margin-bottom:6px;"><h3>Cruces de la jornada ${jn}</h3><span class="counter"><span class="n">${d.pairs.length}</span>/5</span></div>
      <p class="step-note" style="margin-bottom:10px;">${ev ? E().fmtDay(st.year, ev.day) : ''}. Toca dos freestylers para enfrentarlos. ${repeats ? `<b>Ya no hay forma de armar esta jornada sin repetir: se permite${repeats > 1 ? 'n' : ''} ${repeats} cruce${repeats > 1 ? 's' : ''} repetido${repeats > 1 ? 's' : ''}.</b>` : 'Se apagan los rivales ya enfrentados y los que dejarían a otro sin rival en esta jornada o en las siguientes.'}</p>
      <div class="pair-free">${free.map(id => {
        const mc = E().getMcById(id);
        if (!mc) return '';
        const isSel = d.sel === id;
        const blocked = d.sel && d.sel !== id && !E().completeLfvRound(jIdx, d.pairs.concat([[d.sel, id]]));
        return `<button type="button" class="pair-chip ${isSel ? 'sel' : ''} ${blocked ? 'blocked' : ''}" onclick="VFCEO_UI.tapVfPair('${esc(id)}')" ${blocked ? 'aria-disabled="true"' : ''}>
          <span class="mini-avatar" style="width:22px;height:22px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
          <span>${esc(mc.name)}</span><small>${mc.overall}</small>
        </button>`;
      }).join('') || '<span class="step-note">Todos emparejados.</span>'}</div>
      ${d.pairs.length ? `<div class="matches-grid" style="margin-top:12px;">${d.pairs.map((p, i) => {
        const mA = E().getMcById(p[0]), mB = E().getMcById(p[1]);
        return `<div class="match" style="min-height:0;"><div class="match-head">
          <div class="match-side left"><span class="mini-avatar" style="width:22px;height:22px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mA)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span><span class="side-name">${esc(mA ? mA.name : '')}</span></div>
          <div class="vs">vs</div>
          <div class="match-side right"><span class="side-name">${esc(mB ? mB.name : '')}</span><span class="mini-avatar" style="width:22px;height:22px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mB)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span></div>
        </div><div class="match-result"><span>${mA ? mA.overall : ''} · ${mB ? mB.overall : ''}</span><button class="btn small ghost" onclick="VFCEO_UI.removeVfPair(${i})">Deshacer</button></div></div>`;
      }).join('')}</div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
        <button class="btn small" onclick="VFCEO_UI.autoFillVfPairs()">${d.pairs.length ? 'Completar el resto al azar' : 'Sortear todos'}</button>
        ${d.pairs.length ? `<button class="btn small danger" onclick="VFCEO_UI.clearVfPairs()">Vaciar</button>` : ''}
        <span class="top-spacer"></span>
        <button class="btn small primary" ${d.pairs.length === 5 ? '' : 'disabled'} onclick="VFCEO_UI.confirmVfPairs()">Confirmar cruces</button>
      </div>
    </div>`;
  }

  const fmtMoney = n => (E().ecoMode() === 'sandbox' ? '∞' : fmtEur(n));

  function renderVfEconomyBox(st) {
    const sp = E().getSponsorState();
    const pay = E().getVflPayroll();
    const slots = Array.from({ length: 3 }, (_, i) => {
      if (i >= sp.limit) return `<div class="sp-slot locked"><span class="sp-plus">🔒</span><span><b>Bloqueado</b><small>Se abre la próxima temporada</small></span></div>`;
      const x = sp.slots[i];
      return `<button class="sp-slot ${x ? 'on' : ''}" onclick="VFCEO_UI.openVfSponsor(${i})">${x
        ? `<span><b>${esc(x.name)}</b><small>+${fmtEur(x.amount)} por jornada</small></span>`
        : `<span class="sp-plus">+</span><span><b>Hueco libre</b><small>${sp.pool.length ? 'Elige un patrocinador' : 'Sin ofertas'}</small></span>`}</button>`;
    }).join('');
    return `<div class="spk-box" style="margin-top:14px;">
      <div class="spk-head"><h3>💶 Empresa · ${esc(E().GAME_MODES.find(m => m.id === E().ecoMode()).title)}</h3><span class="top-spacer"></span><span class="season-pill">${'★'.repeat(E().ecoStars())}${'☆'.repeat(5 - E().ecoStars())}</span></div>
      <p class="step-note">Caja <b>${fmtMoney(st.company.money)}</b> · Sueldos ${fmtEur(pay.talent)} + equipo ${fmtEur(pay.staff)} = <b>${fmtEur(pay.total)}</b> (se pagan al iniciar la temporada)</p>
      <div class="sp-slots">${slots}</div>
      <label class="step-note" style="display:flex;gap:8px;align-items:center;margin-top:10px;"><input type="checkbox" ${st.company.vom ? 'checked' : ''} onchange="VFCEO_UI.setVfVom(this.checked)"> ⚔️ Vida o muerte: al cerrar la temporada, el 8º se juega la plaza contra el 3º del Ranking de Ascenso</label>
    </div>`;
  }

  function openVfSponsor(slot) {
    const sp = E().getSponsorState();
    const cur = sp.slots[slot];
    showModal(`
      <h3>Patrocinio · VFL</h3>
      ${cur ? `<div class="sp-row cur"><div><b>${esc(cur.name)}</b><small>Ahora en este hueco · +${fmtEur(cur.amount)} por jornada</small></div><button class="btn small danger" onclick="VFCEO_UI.assignVfSponsor(${slot}, '')">Quitar</button></div>` : ''}
      <div class="sp-list">${sp.pool.slice().sort((a, b) => b.amount - a.amount).map(x => `<button class="sp-row" onclick="VFCEO_UI.assignVfSponsor(${slot}, '${esc(x.id)}')"><div><b>${esc(x.name)}</b><small>${esc(E().getSponsorText(x.name))}</small></div><span class="sp-amt">+${fmtEur(x.amount)}<small>por jornada</small></span></button>`).join('') || '<p class="step-note">No tienes ofertas libres. Llegan al ganar una estrella.</p>'}</div>
      <div class="modal-actions"><button class="btn" onclick="VFCEO_UI.closeModal()">Cerrar</button></div>
    `, false);
  }

  function showVfBankruptcy() {
    const c = E().state.company;
    showModal(`
      <div class="vf-ev-modal">
        <div class="vf-ev-tag">Fin de la partida</div>
        <h2>📉 Bancarrota</h2>
        <p class="step-note" style="font-size:14px;color:var(--white);">Cierras la temporada ${c.lost} con <b>${fmtEur(c.money)}</b> en caja: no llega para montar la VFL.</p>
        <button class="btn primary" style="width:100%;padding:11px;" onclick="VFCEO_UI.closeModal(); VFCEO_UI.openNewGameScreen()">NUEVA PARTIDA</button>
      </div>
    `, false);
  }

  function renderVfPreseasonView(st) {
    const lfv = st.lfv || { competitors: [], lastSummary: null };
    const hostsOk = (E().getSelectedHosts ? E().getSelectedHosts().length : 0) >= 2;
    const djsOk = (E().getSelectedDjs ? E().getSelectedDjs().length : 0) >= 3;
    const rostersOk = lfv.competitors.length === 10;
    const allOk = hostsOk && djsOk && rostersOk;
    const missingTxt = !hostsOk
      ? 'Falta elegir los 2 Hosts de la VFL (2/2).'
      : (!djsOk ? 'Falta elegir los 3 DJs de la VFL (3/3).' : (!rostersOk ? `Falta fichar ${10 - lfv.competitors.length} freestyler${10 - lfv.competitors.length === 1 ? '' : 's'} para completar la VFL (10/10).` : 'Todo listo.'));
    const sum = lfv.lastSummary;
    const era = E().getCurrentEraInfo();

    return `
      <div class="detail-head" style="margin-bottom:10px;">
        <img src="${LFV_LOGO_SRC}" alt="VFL" style="width:42px;height:42px;object-fit:contain;">
        <h1>VFL · Venezuela Freestyle League ${st.year}</h1>
        <span class="top-spacer"></span>
        <span class="season-pill">Pretemporada · ${esc(era.league.shortName)}</span>
        <button class="btn small ghost" onclick="VFCEO_UI.openNewGameScreen()">Cambiar modo</button>
      </div>
      ${sum ? `<div class="banner" style="margin-bottom:14px;border-color:var(--gold);background:rgba(109,7,26,0.28);">
        <div>
          <b>Resumen Temporada ${sum.year}:</b> 🏆 Campeón VFL: <b>${esc(sum.championName)}</b><br>
          ⬇️ <b>Descendieron (bloqueados en ${st.year}):</b> ${esc((sum.relegatedNames || []).join(' y ') || '—')}<br>
          ⬆️ <b>Ascendieron por Ranking de Ascenso (plaza fija en VFL ${st.year}):</b> ${esc((sum.promotedNames || []).join(' y ') || '—')}
        </div>
      </div>` : ''}

      ${renderVfSpeakerBox(st)}
      ${renderVfDjBox(st)}
      ${renderVfJudgeBox(st)}
      ${renderVfSigningBox()}
      ${renderVfVenueBox(st)}
      ${renderVfEconomyBox(st)}

      <div style="display:flex;align-items:center;gap:14px;margin-top:18px;flex-wrap:wrap;">
        <div class="step-note" style="flex:1;">${missingTxt}</div>
        <button class="btn primary ${allOk ? '' : 'is-disabled'}" ${allOk ? '' : 'disabled'} onclick="VFCEO_UI.startVfSeason()">Iniciar temporada ${st.year}</button>
      </div>
    `;
  }

  function renderVfAscensoCard() {
    const rk = E().getAscensoRanking();
    const top1 = rk[0];
    const top2 = rk[1];
    const summary = top1
      ? `<b>1º ${esc(top1.mc.name)}</b> (${top1.pts.toLocaleString('es-ES')} pts)${top2 ? ` · <b>2º ${esc(top2.mc.name)}</b> (${top2.pts.toLocaleString('es-ES')} pts)` : ''}`
      : 'Sin puntos aún · Suman en RSG, RDP, CRV, La Nocaut, Perros y Final Nacional (solo fuera de VFL)';
    return `<div class="spk-box asc-box" style="margin-top:14px;">
      <div class="spk-head">
        <h3>⬆️ Ranking de ascenso · VFL ${E().state.year + 1}</h3>
        <span class="top-spacer"></span>
        <button class="btn small" onclick="VFCEO_UI.openAscensoModal()">Ver ranking</button>
      </div>
      <div class="asc-list">
        <div class="asc-row"><img src="${LFV_LOGO_SRC}" alt="VFL" style="width:18px;height:18px;object-fit:contain;"> <b>VFL</b> · ${summary}</div>
      </div>
    </div>`;
  }

  function openAscensoRankingModal() {
    const st = E().state;
    const rk = E().getAscensoRanking();
    const body = rk.length
      ? `<div class="pal-rank">${rk.slice(0, 30).map((r, i) => `
          <div class="pal-row ${i < 2 ? 'top' : ''}">
            <span class="pal-pos">${i + 1}</span>
            <span class="mini-avatar" style="width:30px;height:30px;overflow:hidden;"><img src="${E().getMcAvatarSrc(r.mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span>
            <span class="pal-who">
              <b>${esc(r.mc.name)}${i < 2 ? ' <span class="tag-mini clas-intl">⬆️ Ascenso directo</span>' : ''}</b>
              <small>${esc(r.mc.style || 'Street')} · nivel ${r.mc.overall}</small>
            </span>
            <span class="pal-n"><b>${r.pts.toLocaleString('es-ES')}</b> pts</span>
          </div>`).join('')}</div>`
      : `<p class="step-note">Todavía nadie ha sumado puntos esta temporada. Los MCs venezolanos que <b>no</b> compiten en la VFL suman puntos por cada ronda ganada en RSG, RDP, CRV, La Nocaut, Batalla de Perros y la Final Nacional. Al cerrar el año, los <b>2 primeros ascienden automáticamente</b> a la VFL.</p>`;

    showModal(`
      <h3>⬆️ Ranking de ascenso · VFL ${st.year}</h3>
      <p class="step-note" style="margin-bottom:10px;">Los 2 primeros al final de la temporada ascienden con plaza fija (y +3 de nivel si tienen menos de 82), reemplazando a los 2 últimos de la VFL.</p>
      ${body}
      <div class="modal-actions"><button class="btn primary" onclick="VFCEO_UI.closeModal()">Cerrar</button></div>
    `, false);
  }

  function openLfvDraftModal() {
    const lfv = E().state.lfv;
    if (!lfv) return;
    if (lfv.played > 0) { notify('La VFL ya arrancó esta temporada. Podrás fichar de nuevo en la Pretemporada del próximo año.'); return; }
    showModal(`
      <div class="detail-head" style="margin-bottom:8px;"><h2>📋 Fichajes VFL ${E().state.year}</h2></div>
      ${renderVfSigningBox()}
      <div class="modal-actions" style="margin-top:12px;">
        <button class="btn primary" onclick="VFCEO_UI.closeModal()">Listo</button>
      </div>
    `, true);
  }

  function openLfvPairingsModal() {
    const st = E().state;
    const lfv = st.lfv;
    if (!lfv || lfv.finished) { notify('Todas las jornadas de la LFV ya se disputaron esta temporada.'); return; }
    const jIdx = lfv.played;
    const ev = st.schedule.find(e => e.key === 've_lfv_j' + (jIdx + 1));
    const comps = (lfv.competitors || []).map(id => E().getMcById(id)).filter(Boolean);
    if (!Array.isArray(window._vfPairDraft) || window._vfPairDraftJ !== jIdx) {
      window._vfPairDraftJ = jIdx;
      const curR = lfv.rounds[jIdx] || [];
      window._vfPairDraft = [0, 1, 2, 3, 4].map(i => ({
        a: (curR[i] && curR[i].a) || '',
        b: (curR[i] && curR[i].b) || ''
      }));
    }
    const draft = window._vfPairDraft;
    const usedPrev = E().getLfvUsedPairs(jIdx);
    const pairKey = (x, y) => x < y ? (x + '|' + y) : (y + '|' + x);

    const assignedSet = (skipIdx, skipSide) => {
      const s = new Set();
      draft.forEach((p, idx) => {
        if (p.a && !(idx === skipIdx && skipSide === 'a')) s.add(p.a);
        if (p.b && !(idx === skipIdx && skipSide === 'b')) s.add(p.b);
      });
      return s;
    };

    const complete = draft.length === 5 && draft.every(p => p.a && p.b && p.a !== p.b && !usedPrev.has(pairKey(p.a, p.b))) && new Set(draft.flatMap(p => [p.a, p.b])).size === 10;

    showModal(`
      <div class="detail-head" style="margin-bottom:8px;"><h2>⚔️ Armar cruces · LFV Jornada ${jIdx + 1}</h2></div>
      <p class="step-note" style="margin-bottom:10px;">Fecha en calendario: <b>${ev ? E().fmtDay(st.year, ev.day) : ''} ${st.year}</b>. Elige manualmente los 5 combates sin repetir cruces de jornadas anteriores.</p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
        ${draft.map((p, idx) => {
          const usedA = assignedSet(idx, 'a');
          const usedB = assignedSet(idx, 'b');
          const optsA = comps.filter(m => !usedA.has(m.id) && (!p.b || !usedPrev.has(pairKey(m.id, p.b))));
          const optsB = comps.filter(m => !usedB.has(m.id) && (!p.a || !usedPrev.has(pairKey(p.a, m.id))));
          return `<div class="vf-slot-item" style="gap:8px;flex-wrap:wrap;">
            <span class="nd" style="min-width:26px;">#${idx + 1}</span>
            <select style="flex:1;min-width:140px;max-width:none;" onchange="VFCEO_UI.setPairDraft(${idx}, 'a', this.value)">
              <option value="">— Freestyler A —</option>
              ${optsA.map(m => `<option value="${esc(m.id)}" ${p.a === m.id ? 'selected' : ''}>${esc(m.name)} (${m.overall})</option>`).join('')}
            </select>
            <b style="color:var(--gold);font-family:var(--font-display);">VS</b>
            <select style="flex:1;min-width:140px;max-width:none;" onchange="VFCEO_UI.setPairDraft(${idx}, 'b', this.value)">
              <option value="">— Freestyler B —</option>
              ${optsB.map(m => `<option value="${esc(m.id)}" ${p.b === m.id ? 'selected' : ''}>${esc(m.name)} (${m.overall})</option>`).join('')}
            </select>
          </div>`;
        }).join('')}
      </div>
      <div class="modal-actions">
        <button class="btn small" onclick="VFCEO_UI.autofillPairDraft()">Autocompletar cruces</button>
        <button class="btn small ghost" onclick="VFCEO_UI.clearPairDraft()">Vaciar</button>
        <button class="btn" onclick="VFCEO_UI.closeModal()">Cancelar</button>
        <button class="btn primary" ${complete ? '' : 'disabled'} onclick="VFCEO_UI.savePairDraft()">Guardar cruces J${jIdx + 1}</button>
      </div>
    `, true);
  }

  function openHardResetModal() {
    showModal(`
      <div class="vf-ev-modal">
        <div class="vf-ev-tag">⚠️ REINICIO DE PARTIDA</div>
        <h2>¿Seguro que quieres reiniciar la partida?</h2>
        <p class="step-note" style="font-size:14px;color:var(--white);">Perderás todo el progreso, <b>incluidas tus partidas de FMS CEO</b>, sus logros, competidores creados y sandbox.</p>
        <div style="display:flex;gap:10px;margin-top:6px;">
          <button class="btn" style="flex:1;padding:11px;" onclick="VFCEO_UI.closeModal()">Cancelar</button>
          <button class="btn primary" style="flex:1;padding:11px;" onclick="VFCEO_UI.confirmHardReset()">Sí, reiniciar partida</button>
        </div>
      </div>
    `, false);
  }

  function renderNewGameSetupScreen(st) {
    const sel = window._vfSelectedScope || st.gameScope || 'todas';
    const scopes = E().GAME_SCOPES || [];
    const mode = window._vfSelectedMode || 'empresario';
    return `
      <div class="hero" style="display:block;max-width:860px;margin:12px auto;">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:8px;">
          <img src="${LOGO_SRC}" alt="VFCEO" style="width:52px;height:52px;object-fit:contain;">
          <div>
            <h1 style="margin:0;">Nueva Partida · VFCEO</h1>
            <p style="margin:2px 0 0;">Elige qué competencias venezolanas quieres gestionar manualmente. Luego pasarás a la Pretemporada para fichar tus 10 MCs, 2 Hosts y 3 DJs de la VFL igual que en FMS CEO.</p>
          </div>
        </div>
        <div class="vf-scope-grid">
          ${scopes.map(sc => `
            <button type="button" class="vf-scope-card ${sel === sc.id ? 'selected' : ''}" onclick="window._vfSelectedScope='${esc(sc.id)}'; VFCEO_UI.rerender()">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <b style="font-size:15px;">${esc(sc.title || sc.name)}</b>
                <span class="status ${sel === sc.id ? 'live' : 'pending'}">${sel === sc.id ? 'Elegido' : 'Modo'}</span>
              </div>
              <span class="step-note">${esc(sc.desc)}</span>
            </button>
          `).join('')}
        </div>
        ${sel === 'observador' ? '' : `<h3 style="margin:12px 0 6px;">Modo de juego</h3>
        <div class="vf-scope-grid">
          ${E().GAME_MODES.map(m => {
            const locked = m.id === 'sandbox' && typeof window.sandboxUnlocked === 'function' && !window.sandboxUnlocked();
            return `<button type="button" class="vf-scope-card ${mode === m.id ? 'selected' : ''}" ${locked ? 'disabled' : ''} onclick="window._vfSelectedMode='${m.id}'; VFCEO_UI.rerender()">
              <b style="font-size:15px;">${locked ? '🔒 ' : ''}${esc(m.title)}</b><span class="step-note">${esc(locked ? 'Se desbloquea igual que en FMS CEO.' : m.desc)}</span></button>`;
          }).join('')}
        </div>`}
        <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px;">
          ${st.setupDone ? `<button class="btn" onclick="VFCEO_UI.cancelNewGameScreen()">Cancelar</button>` : ''}
          <button class="btn primary" onclick="VFCEO_UI.confirmNewGame('${esc(sel)}', '${esc(mode)}')">${sel === 'observador' ? 'Comenzar Modo Observador ›' : 'Ir a Pretemporada y Fichajes ›'}</button>
        </div>
      </div>
    `;
  }

  function renderVfceoModeView() {
    if (E().liveShow) return renderLiveShowView();
    const st = E().state;
    if (!st.setupDone || window._vfShowNewGameScreen) return renderNewGameSetupScreen(st);
    const era = E().getCurrentEraInfo();
    const tab = st.vfceoTab || 'inicio';
    if (st.phase === 'pre' && (tab === 'inicio' || tab === 'ligas')) {
      return renderVfPreseasonView(st);
    }
    const todayEv = E().getTodayVfEvent();
    const nextEv = E().getNextPendingVfEvent();
    const co = st.company || { reputation: 120, money: 45000, income: 0, expenses: 0 };
    const scopeInfo = (E().GAME_SCOPES || []).find(x => x.id === st.gameScope) || { title: 'Todas las competencias' };

    // 2. CALENDARIO (Mes actual con tarjetas de color + Tira Año Completo + Cuadrícula 12 meses siempre sincronizada)
    if (tab === 'calendario') {
      return `
        <div class="detail-head"><h1>Calendario ${st.year}</h1><span class="top-spacer"></span><span class="season-pill">Edición #${era.season} · ${esc(era.league.shortName)}</span></div>
        ${renderMonthPlusYearCalendar(st.year, st.day, st.calMonth, st.phase, st.schedule, 'VFCEO_UI.setVfCalMonth', 'VFCEO_UI.clickVfCalEvent')}
        <div class="section-title" style="margin-top:18px;"><h2>Calendario anual (12 meses)</h2></div>
        ${renderYearCalendar12Months(st.year, st.day, st.phase, st.schedule, 'VFCEO_UI.clickVfCalEvent')}
      `;
    }

    // 3. LIGAS / CIRCUITOS (LFV nativa + RSG + RDP + CRV + La Nocaut + Batalla de Perros + Ranking Plazas + Noche de Invitados + Exhibición + Showcase)
    if (tab === 'ligas') {
      const viewEv = window._vfViewingBracketKey ? st.schedule.find(e => e.key === window._vfViewingBracketKey) : null;
      const lfv = st.lfv;
      const lfvStandings = E().computeLfvStandings();
      const maxVisibleLfvJ = lfv ? Math.min(8, lfv.finished ? 8 : lfv.played) : 0;
      const rawSelJ = window._vfLfvJ != null ? window._vfLfvJ : maxVisibleLfvJ;
      const selLfvJ = Math.max(0, Math.min(maxVisibleLfvJ, rawSelJ));
      const selLfvEv = st.schedule.find(e => e.key === 've_lfv_j' + (selLfvJ + 1));
      const selLfvRound = lfv && lfv.rounds ? lfv.rounds[selLfvJ] : [];
      const isCurrentPendingJ = lfv && !lfv.finished && selLfvJ === lfv.played;
      const canPlaySelJToday = isCurrentPendingJ && selLfvEv && !selLfvEv.played && st.day >= selLfvEv.day;
      const plazaRank = Object.entries(st.plazaRanking || {})
        .map(([id, pts]) => ({ mc: E().getMcById(id), pts }))
        .filter(x => x.mc)
        .sort((a, b) => b.pts - a.pts)
        .slice(0, 6);

      return `
        <div class="detail-head"><h1>Ligas y Circuitos ${st.year}</h1><span class="top-spacer"></span><span class="season-pill">${esc(scopeInfo.title)}</span></div>
        ${renderVfReplacementBanner()}

        ${st.nocheInvitadosReady ? (() => {
          const nc = Array.isArray(st.nocheInvitadosCard) && st.nocheInvitadosCard[0] ? st.nocheInvitadosCard[0] : null;
          const headTxt = nc ? `Estelar: <b>${esc(nc.a.name)} vs ${esc(nc.b.name)}</b>` : 'Cartelera triple lista (VE vs Extranjero FMS · Revancha Clásica · Duelo Street)';
          return `<div class="banner" style="margin-bottom:14px;border-color:var(--gold);background:rgba(109,7,26,0.28);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <span>🌟 <b>Noche de Invitados (Los 2K):</b> ${headTxt}.</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn small primary" onclick="VFCEO_UI.launchNocheInvitados(true)">▶ Jugar estelar en vivo</button>
              <button class="btn small" onclick="VFCEO_UI.launchNocheInvitados(false)">Ver resultados cartelera</button>
            </div>
          </div>`;
        })() : ''}

        <div class="step" style="margin-bottom:16px;">
          <div class="detail-head" style="margin-bottom:10px;">
            <img src="${LFV_LOGO_SRC}" alt="VFL" style="width:38px;height:38px;object-fit:contain;">
            <h2 style="margin:0;">VFL · Venezuela Freestyle League ${st.year}</h2>
            <span class="top-spacer"></span>
            <div class="mode-toggle" role="group" aria-label="Enfrentamientos">
              <span class="step-note">Enfrentamientos</span>
              <button type="button" class="seg ${!(lfv && lfv.manual) ? 'on' : ''}" onclick="VFCEO_UI.setVfManual(false)">Automáticos</button>
              <button type="button" class="seg ${lfv && lfv.manual ? 'on' : ''}" onclick="VFCEO_UI.setVfManual(true)">A mano</button>
            </div>
            ${canPlaySelJToday && (!(lfv && lfv.manual) || (lfv && lfv.confirmed && lfv.confirmed[selLfvJ])) ? `<button class="btn small primary" onclick="VFCEO_UI.playScheduledVf('${esc(selLfvEv.key)}')">Jugar Jornada ${selLfvJ + 1}</button>` : ''}
          </div>
          ${typeof window.hypeBar === 'function' ? window.hypeBar((lfv && lfv.hype) || 65) : ''}
          ${(() => {
            const curHosts = E().getSelectedHosts ? E().getSelectedHosts() : [];
            const curDjs = E().getSelectedDjs ? E().getSelectedDjs() : [];
            const curJds = E().getLfvFiveJudges();
            const curPv = lfv && lfv.pv && lfv.pv[selLfvJ];
            return `
              ${curHosts.map(h => `<div class="spk-live">${h.photo ? `<img src="${esc(h.photo)}" alt="">` : ''}<span>🎙️ Host: <b>${esc(h.name)}</b> · ${esc(h.pasiva || h.txt || '')}</span></div>`).join('')}
              ${curDjs.map(d => `<div class="spk-live">${d.photo ? `<img src="${esc(d.photo)}" alt="">` : ''}<span>🎧 DJ: <b>${esc(d.name)}</b> · ${esc(d.pasiva || d.txt || '')}</span></div>`).join('')}
              ${curJds.length ? `<div class="spk-live jd-live"><span>⚖️ Jurado: ${curJds.map(j => `<span class="jd-chip"><img src="${E().getJudgeAvatarSrc(j)}" alt="">${esc(j.name)}</span>`).join('')}</span></div>` : ''}
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 8px;">
                ${lfv && lfv.lu ? `<button class="btn small" onclick="VFCEO_UI.openVfLineup()">📣 Revelación del line up · reacción ${lfv.lu.delta >= 0 ? '+' : ''}${lfv.lu.delta} hype</button>` : ''}
                ${curPv ? `<button class="btn small" onclick="VFCEO_UI.openVfPairs(${selLfvJ})">📣 Enfrentamientos oficiales J${selLfvJ + 1} · +${curPv.delta} hype</button>` : ''}
              </div>
            `;
          })()}
          ${renderVfPairingEditor(st)}
          <div class="section-title" style="margin-top:10px;"><h2>Clasificación</h2><span class="tag">Top 2 a FMS Internacional</span></div>
          <div style="overflow-x:auto;">
            <table class="standings">
              <thead><tr><th>#</th><th>Freestyler</th><th class="num">PJ</th><th class="num">V</th><th class="num">VR</th><th class="num">DR</th><th class="num">D</th><th class="num">PTB</th><th class="num">PTS</th></tr></thead>
              <tbody>
                ${lfvStandings.map((r, i) => {
                  const mc = E().getMcById(r.id);
                  return `<tr class="${i < 2 ? 'q' : ''} ${i >= lfvStandings.length - 2 ? 'rel' : ''}">
                    <td class="pos">${i + 1}</td>
                    <td><span style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;" onclick="VFCEO_UI.openMcStats('${esc(r.id)}')"><span class="mini-avatar" style="width:24px;height:24px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mc)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span><b>${esc(mc ? mc.name : '')}</b>${i < 2 ? '<span class="qbadge">INTL</span>' : ''}${i >= lfvStandings.length - 2 ? ' <span class="tag-mini" style="background:#2a2a2e;color:var(--gray)">Descenso</span>' : ''}</span></td>
                    <td class="num">${r.pj}</td><td class="num">${r.v}</td><td class="num">${r.vr}</td><td class="num">${r.dr}</td><td class="num">${r.d}</td>
                    <td class="num ptb">${fptVf(r.ptb)}</td><td class="num pts">${r.pts}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
          <p class="step-note" style="margin-top:-10px;margin-bottom:10px;">Victoria 3 · Victoria en réplica 2 · Derrota en réplica 1 · Derrota 0 · Formato corto (Random Mode, 2 minutos libres y Deluxe)</p>

          <div class="section-title"><h2>Jornadas</h2></div>
          ${(() => {
            const vCity = E().getLfvVenueName ? E().getLfvVenueName(selLfvJ) : '';
            const isPlayed = !!(selLfvEv && selLfvEv.played);
            const isConfirmed = !!(lfv && lfv.confirmed && lfv.confirmed[selLfvJ]);
            const hidePairs = !isPlayed && !!(lfv && lfv.manual) && !isConfirmed;
            const qAv = '<span class="mini-avatar q-av" style="width:22px;height:22px">?</span>';
            return `
              <div class="jornada-nav">
                <button class="btn small" ${selLfvJ === 0 ? 'disabled' : ''} onclick="window._vfLfvJ=${selLfvJ - 1}; VFCEO_UI.rerender()">‹</button>
                <div class="jornada-nav-label">Jornada ${selLfvJ + 1}${vCity ? ' · VFL ' + esc(vCity) : ''} · ${selLfvEv ? E().fmtDay(st.year, selLfvEv.day) : ''} ${isPlayed ? '<span class="jdone">· jugada</span>' : (isConfirmed ? '<span class="jdone">· elegida</span>' : '<span class="jprov">· provisional</span>')}</div>
                <button class="btn small" ${selLfvJ >= maxVisibleLfvJ ? 'disabled' : ''} onclick="window._vfLfvJ=${selLfvJ + 1}; VFCEO_UI.rerender()">›</button>
              </div>
              ${hidePairs ? `<div class="matches-grid">${[0, 1, 2, 3, 4].map(() => `<div class="match q-match" style="min-height:0;"><div class="match-head"><div class="match-side left">${qAv}<span class="side-name">?</span></div><div class="vs">vs</div><div class="match-side right"><span class="side-name">?</span>${qAv}</div></div><div class="match-result"><span>Cruces sin decidir</span><span></span></div></div>`).join('')}</div>`
              : (selLfvRound.length ? `<div class="matches-grid">
                ${selLfvRound.map(m => {
                  const mcA = E().getMcById(m.actualA || m.a), mcB = E().getMcById(m.actualB || m.b);
                  const r = m.result;
                  const wa = r && r.winner === m.a, wb = r && r.winner === m.b;
                  return `<div class="match" style="min-height:0;">
                    <div class="match-head">
                      <div class="match-side left ${wa ? 'win' : ''}"><span class="mini-avatar" style="width:22px;height:22px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mcA)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span><span class="side-name">${esc(mcA ? mcA.name : '')}</span></div>
                      <div class="vs">vs</div>
                      <div class="match-side right ${wb ? 'win' : ''}"><span class="side-name">${esc(mcB ? mcB.name : '')}</span><span class="mini-avatar" style="width:22px;height:22px;overflow:hidden;"><img src="${E().getMcAvatarSrc(mcB)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span></div>
                    </div>
                    <div class="match-result">
                      <span>${r ? `Gana ${esc(r.winnerName)}${r.tiebreak ? ' <span class="rtag">réplica</span>' : ''}` : (canPlaySelJToday ? 'Lista para jugar hoy' : `Pendiente · ${selLfvEv ? E().fmtDay(st.year, selLfvEv.day) : ''}`)}</span>
                      <span>${r ? `PTB ${fptVf(r.ptbA)}–${fptVf(r.ptbB)}` : `${mcA ? mcA.overall : ''} · ${mcB ? mcB.overall : ''}`}</span>
                    </div>
                    ${r && m.views ? `<div class="match-result" style="margin-top:2px;"><span>${r.tiebreak ? 'Réplica' : 'Directa'}</span><span>▶ ${m.views.toLocaleString('es-ES')}</span></div>` : ''}
                  </div>`;
                }).join('')}
              </div>` : '')}
            `;
          })()}
          ${selLfvEv && selLfvEv.played && lfv && lfv.mvps && lfv.mvps[selLfvJ] ? `<div class="jornada-foot">
            <span>⭐ MVP: <b>${esc(lfv.mvps[selLfvJ].mcName)}</b> · ${fptVf(lfv.mvps[selLfvJ].pts)} pts</span>
            <button class="btn small" onclick="VFCEO_UI.openLfvShow(${selLfvJ}, true)">▶ Ver jornada</button>
          </div>` : ''}
          ${lfv && !lfv.finished ? `<div style="margin-top:14px;">${renderLfvShowcasePickerBox('vf', 0)}</div><div style="margin-top:12px;">${renderVfVenueBox(st)}</div>` : ''}
        </div>

        ${E().getRsgRanking().length ? `<div class="step" style="margin-bottom:14px;"><h3>Ranking Nacional RSG</h3>
          <p class="step-note">${E().getRsgRanking().slice(0, 11).map((r, i) => `${i + 1}. <b>${esc(r.mc.name)}</b> ${r.pts}`).join(' · ')}</p></div>` : ''}
        <div class="league-toggle-grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr));">
          ${st.schedule.filter(e => e.key !== 've_nacional' && !e.isLfv).map(ev => {
            const isToday = !ev.played && st.day >= ev.day;
            const cLogo = String(ev.key).startsWith('ve_rsg') ? COMP_LOGOS.ve_rsg : COMP_LOGOS[ev.key];
            return `<div class="step">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                ${cLogo ? `<img src="${cLogo}" alt="${esc(ev.short)}" style="width:32px;height:28px;object-fit:contain;flex-shrink:0;">` : ''}
                <b>${esc(ev.name)}</b>
                <span class="top-spacer"></span>
                <span class="status ${ev.played ? 'done' : (isToday ? 'live' : 'pending')}">${ev.played ? esc(ev.championName) : (isToday ? 'HOY' : E().fmtDay(st.year, ev.day))}</span>
              </div>
              <p class="step-note">${ev.isPlaza ? 'Plaza · ¿Quién suelta el fon?' : (ev.isCircuit ? 'Circuito con DJ oficial' : 'Eliminación directa · DJ oficial')} · Cuadro de ${ev.size}</p>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
                ${isToday ? `<button class="btn small primary" onclick="VFCEO_UI.playScheduledVf('${esc(ev.key)}')">Jugar ahora</button>` : ''}
                ${ev.played && ev.bracket ? `<button class="btn small" onclick="VFCEO_UI.viewVfBracket('${esc(ev.key)}')">Ver cuadrante</button>` : ''}
              </div>
            </div>`;
          }).join('')}
        </div>

        ${renderVfAscensoCard()}

        ${viewEv && viewEv.bracket ? `<div class="section-title" style="margin-top:16px;"><h2>${esc(viewEv.name)} ${st.year}</h2></div>${buildSymmetricBracketHtml(viewEv.bracket.rounds, viewEv.bracket.size, viewEv.bracket.champion, viewEv.bracket.third, -1, -1)}` : ''}

        <div id="vf-los-2k-section" class="step" style="margin-top:18px;border-color:var(--gold);">
          ${(() => {
            const pair = Array.isArray(st.pendingExhibition2kPair) && st.pendingExhibition2kPair.length === 2
              ? [E().getMcById(st.pendingExhibition2kPair[0]), E().getMcById(st.pendingExhibition2kPair[1])].filter(Boolean)
              : [];
            const hasPair = pair.length === 2;
            return `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
              <div>
                <h3 style="margin:0;">📍 Los Dos Caminos (2K) · Exhibiciones de Plaza</h3>
                <div class="step-note">Sede histórica en Caracas · ¿Quién suelta el fon?: <b>Sthonny</b> / MC local · Referentes Nivel ≥ 83 y cruces libres.${hasPair ? ` <b style="color:var(--gold);">¡Convocada: ${esc(pair[0].name)} vs ${esc(pair[1].name)}!</b>` : (st.pendingExhibition2k ? ' <b style="color:var(--gold);">¡Exhibición convocada lista!</b>' : '')}</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn small primary" ${E().canRunExhibition2k() ? '' : 'disabled'} onclick="VFCEO_UI.launchQuick2k()">🎤 ${hasPair ? `Jugar ${esc(pair[0].name)} vs ${esc(pair[1].name)}` : 'Exhibición rápida en Los 2K'}</button>
              </div>
            </div>`;
          })()}
          ${(st.exhibitionsHistory && st.exhibitionsHistory.length)
            ? `<div class="news">${st.exhibitionsHistory.slice(0, 8).map(ex => `<div class="news-item">
                <span class="nd">${esc(ex.date)}</span>
                <span>📍 <b>${esc(ex.winner)}</b> venció a <b>${esc(ex.loser)}</b> en ${esc(ex.venue || 'Los Dos Caminos (2K)')} · Fon: ${esc(ex.fon || 'Sthonny')}${ex.isForeign ? ' · ✈️ Internacional' : ''} · ▶ ${(ex.views || 0).toLocaleString('es-ES')} vistas</span>
              </div>`).join('')}</div>`
            : `<p class="step-note">Todavía no se han jugado exhibiciones en Los Dos Caminos (2K) esta partida. Usa el botón de arriba o arma un cruce personalizado abajo.</p>`}
        </div>

        <div style="margin-top:14px;">${renderVfExhibitionSelectorBox()}</div>
      `;
    }

    // 4. NACIONAL (Final Nacional RBVE/NSAP + 16/32 Clasificados + Pool Global de Jurados FMS CEO + Venezuela)
    if (tab === 'nacional') {
      const natEv = st.schedule.find(e => e.key === 've_nacional');
      const natSlots = (natEv && natEv.size) || 16;
      const isToday = natEv && !natEv.played && st.day >= natEv.day;
      const allJudges = E().getGlobalJudgesPool();
      const activeJudges = E().getSelectedJudges();
      const jFilter = window._vfJudgeFilter || 'all';
      const jQ = (window._vfJudgeQ || '').toLowerCase();
      const shownJudges = allJudges.filter(j => {
        if (jFilter === 've' && (j.pais || '').toLowerCase() !== 'venezuela') return false;
        if (jFilter === 'intl' && (j.pais || '').toLowerCase() === 'venezuela') return false;
        if (jQ && !j.name.toLowerCase().includes(jQ) && !(j.pais || '').toLowerCase().includes(jQ)) return false;
        return true;
      });

      return `
        <div class="detail-head"><h1>${esc((natEv && natEv.name) || era.league.name)} ${st.year}</h1><span class="top-spacer"></span>${natEv && natEv.isNsap32 ? `<span class="vf-dobleh-badge">🏆 Edición Histórica · 32 MCs</span>` : ''}<span class="season-pill">Edición #${era.season}</span></div>
        <div class="step" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <h3>Final Nacional ${st.year} (${natSlots} participantes)</h3>
              <p class="step-note">Fecha: <b>${natEv ? E().fmtDay(st.year, natEv.day) : '15 Nov'} ${st.year}</b> · Cupo fijo garantizado a la Final Internacional.${natEv && natEv.isNsap32 ? ' <b>Bonus histórico NSAP 32 activo (×1.6 vistas · +18 Rep).</b>' : ''}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn small" onclick="VFCEO_UI.openNationalQualifiersModal()">${natSlots} Clasificados / Staff</button>
              ${isToday ? `<button class="btn small primary" onclick="VFCEO_UI.playScheduledVf('ve_nacional')">Iniciar Final Nacional</button>` : ''}
            </div>
          </div>
        </div>
        ${natEv && natEv.bracket ? `<div class="section-title"><h2>Cuadrante ${esc(era.league.shortName)} ${st.year}</h2></div>${buildSymmetricBracketHtml(natEv.bracket.rounds, natEv.bracket.size, natEv.bracket.champion, natEv.bracket.third, -1, -1)}` : ''}

        <div class="section-title" style="margin-top:16px;"><h2>Hosts, DJs Oficiales y "¿Quién suelta el fon?"</h2></div>
        <div class="fl-grid" style="margin-bottom:14px;">
          ${(st.hostsPool || []).map(h => `<div class="fl-card">
            <div class="fl-avatar"><img src="${esc(h.photo || LOGO_SRC)}" alt="${esc(h.name)}"></div>
            <div style="min-width:0;flex:1;"><div class="fname">${esc(h.name)} <span class="tag-mini">Host</span></div><div class="fcountry">${esc(h.pasiva || h.txt || '')}</div></div>
          </div>`).join('')}
          ${(st.djsPool || []).map(d => `<div class="fl-card">
            <div class="fl-avatar"><img src="${esc(d.photo || LOGO_SRC)}" alt="${esc(d.name)}"></div>
            <div style="min-width:0;flex:1;"><div class="fname">${esc(d.name)} <span class="tag-mini">DJ</span></div><div class="fcountry">${esc(d.pasiva || d.txt || '')}</div></div>
          </div>`).join('')}
          ${st.quienSueltaElFon && st.quienSueltaElFon.principal ? `<div class="fl-card">
            <div class="fl-avatar"><img src="${esc(st.quienSueltaElFon.principal.photo || LOGO_SRC)}" alt="${esc(st.quienSueltaElFon.principal.name)}"></div>
            <div style="min-width:0;flex:1;"><div class="fname">${esc(st.quienSueltaElFon.principal.name)} <span class="tag-mini clas-intl">Fon</span></div><div class="fcountry">${esc(st.quienSueltaElFon.principal.pasiva || '')}</div></div>
          </div>` : ''}
        </div>

        <div class="section-title" style="margin-top:16px;"><h2>Jurado Global (${allJudges.length}) · Venezuela + FMS CEO</h2></div>
        <div class="banner">Panel activo (${activeJudges.length}): <b>${activeJudges.map(j => esc(j.name)).join(' · ')}</b> · Los jurados asignados jamás compiten en el mismo torneo.</div>
        <div class="hs-tabs" style="margin-bottom:10px;">
          <button class="hs-tab ${jFilter === 'all' ? 'on' : ''}" onclick="window._vfJudgeFilter='all'; VFCEO_UI.rerender()">Todos (${allJudges.length})</button>
          <button class="hs-tab ${jFilter === 've' ? 'on' : ''}" onclick="window._vfJudgeFilter='ve'; VFCEO_UI.rerender()">🇻🇪 Venezuela</button>
          <button class="hs-tab ${jFilter === 'intl' ? 'on' : ''}" onclick="window._vfJudgeFilter='intl'; VFCEO_UI.rerender()">🌍 Jurados FMS CEO</button>
        </div>
        <div class="db-tools" style="margin-bottom:12px;">
          <input id="vf_jd_q" class="ex-q" placeholder="Buscar jurado por nombre o país..." value="${esc(window._vfJudgeQ || '')}" oninput="window._vfJudgeQ=this.value; VFCEO_UI.rerenderKeepFocus('vf_jd_q')">
        </div>
        <div class="fl-grid">
          ${shownJudges.map(j => {
            const on = st.selectedJudgeIds.includes(j.id);
            const pas = j.pasiva;
            const likesTxt = Array.isArray(j.likes) && j.likes.length ? j.likes.join(' / ') : '';
            return `<div class="fl-card" style="${on ? 'border-color:var(--gold);' : ''}">
              <div class="fl-avatar"><img src="${E().getJudgeAvatarSrc(j)}" alt="${esc(j.name)}"></div>
              <div style="min-width:0;flex:1;">
                <div class="fname">${esc(j.name)}</div>
                <div class="fcountry">${esc(j.pais || 'Internacional')}${likesTxt ? ' · ' + esc(likesTxt) : ''}</div>
                ${pas ? `<div class="fcountry" style="color:var(--gold);">Pasiva: ${esc(pas.nombre)} (${pas.activa ? 'ON' : 'OFF'})</div>` : (j.nota ? `<div class="fcountry">${esc(j.nota)}</div>` : '')}
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;">
                <button class="btn small ${on ? 'primary' : ''}" onclick="VFCEO_UI.toggleJudge('${esc(j.id)}')">${on ? 'Activo' : 'Asignar'}</button>
                ${pas ? `<button class="btn small" onclick="VFCEO_UI.toggleJudgePassive('${esc(j.id)}')">Pasiva</button>` : ''}
              </div>
            </div>`;
          }).join('')}
        </div>
      `;
    }

    // 5. RED BULL & INTERNACIONAL (Clon 1:1 de renderRedBull + cuadrante horizontal + FMS Internacional)
    if (tab === 'internacional') {
      const hosted = st.hostedInternationals || [];
      const intl = st.intlFinal || { venue: 'Sede Internacional', played: false, champion: null, bracket: null, veRepName: null };
      const fmsIntl = st.fmsIntl || { eventName: 'FMS Internacional', venue: 'Sede Internacional', played: false, champion: null, bracket: null, veReps: [] };
      const rbNats = st.rbNationals || {};
      const natCountries = E().FOREIGN_RB_COUNTRIES || [];
      const natEv = st.schedule.find(e => e.key === 've_nacional');
      const intlEv = st.schedule.find(e => e.key === 've_intl');
      const veRep = (natEv && natEv.championName) || intl.veRepName;
      const lfvTop2 = E().computeLfvStandings().slice(0, 2).map(r => (E().getMcById(r.id) || {}).name).filter(Boolean);
      const rbLogo = getRbLogoSrc();

      const horizBracketHtml = (br, champ, runnerUp, third) => {
        if (!br || !Array.isArray(br.rounds)) return '';
        const rNames = br.rounds.length === 4 ? ['Octavos', 'Cuartos', 'Semifinal', 'Final'] : br.rounds.map(r => r.name || 'Ronda');
        const bmHtml = m => {
          if (!m || !m.a || !m.b) return '';
          const wA = m.winner && m.winner.id === m.a.id;
          const wB = m.winner && m.winner.id === m.b.id;
          return `<div class="bmatch">
            <div class="bside ${wA ? 'w' : 'l'}"><span class="mini-avatar" style="width:18px;height:18px;overflow:hidden;"><img src="${E().getMcAvatarSrc(m.a)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span><span>${esc(m.a.name)}</span></div>
            <div class="bside ${wB ? 'w' : 'l'}"><span class="mini-avatar" style="width:18px;height:18px;overflow:hidden;"><img src="${E().getMcAvatarSrc(m.b)}" alt="" style="width:100%;height:100%;object-fit:cover;"></span><span>${esc(m.b.name)}</span></div>
            ${m.replica ? '<span class="rtag" style="margin-top:2px;font-size:10px;">réplica</span>' : ''}
          </div>`;
        };
        return `<div class="bracket-scroll"><div class="bracket">
          ${br.rounds.map((r, ri) => `<div class="round"><div class="rlabel">${esc(rNames[ri] || r.name)}</div>${(r.matches || []).map(bmHtml).join('')}</div>`).join('')}
        </div></div>
        <div class="podium3">
          <div class="podium-card p1"><div class="medal">1º</div><div class="pname">${esc((champ && champ.name) || champ || '—')}</div><div class="plabel">Campeón</div></div>
          <div class="podium-card p2"><div class="medal">2º</div><div class="pname">${esc((runnerUp && runnerUp.name) || runnerUp || '—')}</div><div class="plabel">Subcampeón</div></div>
          <div class="podium-card p3"><div class="medal">3º</div><div class="pname">${esc((third && third.name) || third || '—')}</div><div class="plabel">Tercer puesto</div></div>
        </div>`;
      };

      const fmsIntlEv = st.schedule.find(e => e.key === 've_fms_intl');
      const canPlayFmsIntlToday = !!(fmsIntlEv && !fmsIntlEv.played && !fmsIntl.played && st.day >= fmsIntlEv.day && (!st.lfv || st.lfv.finished));
      const canPlayRbIntlToday = !!(intlEv && !intlEv.played && !intl.played && st.day >= intlEv.day);

      // Vista detalle de una Red Bull seleccionada (clon 1:1 de renderRBEvent / renderRBInter del video 04:26)
      if (window._vfRbDetail) {
        const dk = window._vfRbDetail;
        if (dk === 've_intl') {
          return `<div class="back-link" onclick="window._vfRbDetail=null; VFCEO_UI.rerender()">‹ Red Bull</div>
            <div class="detail-head"><img class="rb-mark" src="${rbLogo}" alt="Red Bull"><h1>Red Bull Batalla Internacional ${st.year}</h1><span class="top-spacer"></span>${canPlayRbIntlToday ? `<button class="btn primary small" onclick="VFCEO_UI.playVfIntlFinal()">▶ Jugar hoy</button>` : `<span class="status ${intl.played ? 'done' : 'pending'}">${intl.played ? 'Jugada' : (intlEv ? E().fmtDay(st.year, intlEv.day) : '5 Dic')}</span>`}</div>
            <div class="banner">📍 ${esc(intl.venue || 'Sede Internacional')} · ${intlEv ? E().fmtDay(st.year, intlEv.day) : '5 Dic'} · Representante Venezuela: <b>${esc(veRep || 'Por definir')}</b>.</div>
            ${intl.bracket ? horizBracketHtml(intl.bracket, intl.bracket.champion, intl.bracket.runnerUp, intl.bracket.third) : `<p class="step-note">Se disputará el <b>${intlEv ? E().fmtDay(st.year, intlEv.day) : '5 Dic'} ${st.year}</b> al avanzar el calendario con <b>Próxima fecha</b>.</p>`}`;
        }
        const cInfo = natCountries.find(c => c.code === dk);
        const nr = rbNats[dk];
        const schedEv = st.schedule.find(e => e.key === 've_rb_nat_' + dk);
        const canPlayNatToday = !!(schedEv && !schedEv.played && nr && !nr.played && st.day >= schedEv.day);
        if (cInfo && nr) {
          return `<div class="back-link" onclick="window._vfRbDetail=null; VFCEO_UI.rerender()">‹ Red Bull</div>
            <div class="detail-head"><img class="rb-mark" src="${rbLogo}" alt="Red Bull"><h1>${esc(cInfo.name)} ${st.year}</h1><span class="top-spacer"></span>${canPlayNatToday ? `<button class="btn primary small" onclick="VFCEO_UI.playForeignRbNat('${esc(dk)}')">▶ Jugar hoy</button>` : `<span class="status ${nr.played ? 'done' : 'pending'}">${nr.played ? 'Jugada' : (schedEv ? E().fmtDay(st.year, schedEv.day) : 'Programada')}</span>`}</div>
            <div class="banner">${schedEv ? E().fmtDay(st.year, schedEv.day) : ''} · 16 freestylers, eliminación directa · Sede: ${esc(cInfo.venue)}. El campeón va al Internacional.</div>
            ${nr.bracket ? horizBracketHtml(nr.bracket, nr.bracket.champion, nr.bracket.runnerUp, nr.bracket.third) : `<p class="step-note">Se disputará el <b>${schedEv ? E().fmtDay(st.year, schedEv.day) : 'próximamente'} ${st.year}</b> al avanzar el calendario con <b>Próxima fecha</b>.</p>`}`;
        }
      }

      const rbCards = natCountries.map(c => {
        const nr = rbNats[c.code] || { played: false, champion: null, bracket: null };
        const schedEv = st.schedule.find(e => e.key === 've_rb_nat_' + c.code);
        return { code: c.code, name: c.name, flag: c.flag, venue: c.venue, day: schedEv ? schedEv.day : 999, played: !!nr.played, champion: nr.champion };
      }).sort((a, b) => a.day - b.day);

      return `
        <div class="detail-head">
          <img class="rb-mark" src="${rbLogo}" alt="Red Bull Batalla">
          <h1>Red Bull Batalla ${st.year}</h1>
        </div>

        <div class="step rb-inter-card" style="cursor:pointer;" onclick="window._vfRbDetail='ve_intl'; VFCEO_UI.rerender()">
          <div style="display:flex;align-items:center;gap:10px;font-weight:700;">
            <img src="${rbLogo}" alt="" style="width:22px;height:22px;object-fit:contain;">
            <span>Red Bull Batalla Internacional</span>
            <span class="top-spacer"></span>
            <span class="status ${intl.played ? 'done' : 'pending'}">${intl.played ? 'Jugada' : (intlEv ? E().fmtDay(st.year, intlEv.day) : '5 Dic')}</span>
          </div>
          <div class="hype-row" style="justify-content:space-between;margin-top:6px;">
            <span>📍 Sede: <b style="text-align:left">${esc(intl.venue || 'Sede Internacional')}</b> · Rep. VE: <b>${esc(veRep || 'Por definir')}</b></span>
            <span>${intl.played ? '🏆 ' + esc(intl.champion) : '16 clasificados'}</span>
          </div>
        </div>

        <div class="section-title"><h2>Clasificatorios</h2></div>
        <div class="league-toggle-grid" style="grid-template-columns:repeat(auto-fill,minmax(250px,1fr));">
          <div class="step" style="cursor:pointer;border-color:var(--gold);" onclick="VFCEO_UI.setVfTab('nacional')">
            <div style="display:flex;align-items:center;gap:8px;font-weight:700;">
              <span>🇻🇪 ${esc(era.league.name)}</span>
              <span class="top-spacer"></span>
              <span class="status ${natEv && natEv.played ? 'done' : 'live'}">${natEv && natEv.played ? 'Jugada' : (natEv ? E().fmtDay(st.year, natEv.day) : '15 Nov')}</span>
            </div>
            <div class="hype-row" style="justify-content:space-between;margin-top:6px;">
              <span>${veRep ? 'Campeón: <b>' + esc(veRep) + '</b>' : `${(natEv && natEv.size) || 16} participantes · Cupo fijo`}</span>
            </div>
          </div>
          ${rbCards.map(r => `
            <div class="step" style="cursor:pointer;" onclick="window._vfRbDetail='${esc(r.code)}'; VFCEO_UI.rerender()">
              <div style="display:flex;align-items:center;gap:8px;font-weight:700;">
                <span>${r.flag} ${esc(r.name)}</span>
                <span class="top-spacer"></span>
                <span class="status ${r.played ? 'done' : 'pending'}">${r.played ? 'Jugada' : E().fmtDay(st.year, r.day)}</span>
              </div>
              <div class="hype-row" style="justify-content:space-between;margin-top:6px;">
                <span>${r.played ? 'Campeón: <b>' + esc(r.champion) + '</b>' : '📍 ' + esc(r.venue) + ' · 16 participantes'}</span>
              </div>
            </div>
          `).join('')}
        </div>
        <p class="step-note" style="margin-top:10px;">Cada Red Bull Nacional se dispara automáticamente en su fecha del calendario con sorteo animado, <b>Simular todo</b> y <b>Ver la competencia</b>. Toca cualquier tarjeta para ver su cuadrante completo.</p>

        <div class="section-title" style="margin-top:18px;"><h2>🎤 ${esc(fmsIntl.eventName || 'FMS Internacional')} ${st.year}</h2></div>
        <div class="step" style="margin-bottom:14px;${fmsIntl.venue === 'Venezuela' ? 'border-color:var(--gold);' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <h3 style="margin:0;">${esc(fmsIntl.eventName || 'FMS Internacional')} ${st.year} · Sede: ${esc(fmsIntl.venue || 'Sede Internacional')}${fmsIntl.venue === 'Venezuela' ? ' 🇻🇪 (Sede oficial)' : ''}</h3>
              <p class="step-note">Fecha en calendario: <b>${fmsIntlEv ? E().fmtDay(st.year, fmsIntlEv.day) : '18 Dic'} ${st.year}</b> · Representantes VFL Venezuela (Top 2): <b>${esc((fmsIntl.veReps && fmsIntl.veReps.length ? fmsIntl.veReps : lfvTop2).join(' · ') || 'Al terminar la VFL')}</b>${fmsIntl.champion ? ` · Campeón: <b>🏆 ${esc(fmsIntl.champion)}</b>` : ''}</p>
            </div>
            ${canPlayFmsIntlToday
              ? `<button class="btn primary small" onclick="VFCEO_UI.playVfFmsIntl()">▶ Jugar hoy</button>`
              : `<span class="status ${fmsIntl.played ? 'done' : 'pending'}">${fmsIntl.played ? 'Jugada' : (fmsIntlEv ? 'Programada · ' + E().fmtDay(st.year, fmsIntlEv.day) : 'Programada · 18 Dic')}</span>`}
          </div>
        </div>
        ${fmsIntl.bracket ? horizBracketHtml(fmsIntl.bracket, fmsIntl.bracket.champion, fmsIntl.bracket.runnerUp, fmsIntl.bracket.third) : ''}

        <div class="section-title" style="margin-top:16px;"><h2>Eventos Internacionales con sede en Venezuela</h2></div>
        ${hosted.length ? `<div class="league-toggle-grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr));">${hosted.map(h => `
          <div class="step" style="border-color:var(--gold);">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;"><b>${esc(h.name)}</b><span class="top-spacer"></span><span class="status done">${h.year}</span></div>
            <p class="step-note">Sede oficial: <b>Venezuela 🇻🇪</b> · +${h.rep} Rep · +${fmtEur(h.income)} · ▶ ${(h.views || 0).toLocaleString('es-ES')} vistas</p>
          </div>
        `).join('')}</div>` : `<div class="step"><p class="step-note">Cuando surja una oferta aleatoria de sede para <b>Red Bull Batalla Internacional</b>, <b>FMS Internacional</b>, <b>FMS World Series</b> o <b>FMS World Cup</b>, podrás aceptarla o rechazarla y quedará registrada aquí.</p></div>`}

        <div class="section-title" style="margin-top:16px;"><h2>Noticias de la Escena Internacional</h2></div>
        <div class="news">
          ${st.internationalNews.map(n => `<div class="news-item"><span class="nd">${esc(n.tag)} · ${n.year}</span><span>${esc(n.text)}</span></div>`).join('')}
        </div>
      `;
    }

    // 6. FREESTYLERS (Cuadrícula clicable con modal de stats + Sub-pestaña En Memoria)
    if (tab === 'freestylers') {
      const sub = window._vfFsSub === 'memoria' ? 'memoria' : 'todos';
      const q = (window._vfMcQ || '').toLowerCase();
      const onlyStreet = !!window._vfOnlyStreet;
      const list = sub === 'memoria'
        ? E().getInMemoriamMCs()
        : st.mcDatabase.filter(m => (!onlyStreet || m.isStreet) && (!q || m.name.toLowerCase().includes(q) || (m.styleFull || '').toLowerCase().includes(q)));
      return `
        <div class="detail-head"><h1>Freestylers Venezuela (${st.mcDatabase.length})</h1></div>
        <div class="hs-tabs" style="margin-bottom:12px;">
          <button class="hs-tab ${sub === 'todos' ? 'on' : ''}" onclick="window._vfFsSub='todos'; VFCEO_UI.rerender()">🎤 <span>Todos (${st.mcDatabase.length})</span></button>
          <button class="hs-tab ${sub === 'memoria' ? 'on' : ''}" onclick="window._vfFsSub='memoria'; VFCEO_UI.rerender()">🕯️ <span>En Memoria (${E().getInMemoriamMCs().length})</span></button>
        </div>
        ${sub === 'todos' ? `<div class="db-tools" style="margin-bottom:12px;">
          <input id="vf_mc_q" class="ex-q" placeholder="Buscar por nombre o estilo..." value="${esc(window._vfMcQ || '')}" oninput="window._vfMcQ=this.value; VFCEO_UI.rerenderKeepFocus('vf_mc_q')">
          <button class="btn ${onlyStreet ? 'primary' : ''}" onclick="window._vfOnlyStreet=!window._vfOnlyStreet; VFCEO_UI.rerender()">Solo Street</button>
        </div>` : ''}
        <div class="fl-grid">
          ${list.map(mc => {
            const locked = E().isMcLocked(mc) || mc.en_memoria || mc.solo_eventos_especiales;
            const statusTag = mc.solo_eventos_especiales
              ? 'Solo eventos especiales'
              : (mc.en_memoria ? (mc.onlyManualNational ? 'En Memoria (1 Nacional manual)' : 'En Memoria') : '');
            return `<div class="fl-card ${mc.en_memoria ? 'vf-memorial-card' : ''}" style="cursor:pointer;${locked && sub !== 'memoria' ? 'opacity:0.68;' : ''}" onclick="VFCEO_UI.openMcStats('${esc(mc.id)}')">
              <div class="fl-avatar"><img src="${E().getMcAvatarSrc(mc)}" alt="${esc(mc.name)}"></div>
              <div style="min-width:0;flex:1;">
                <div class="fname">${esc(mc.name)} ${mc.en_memoria ? '<small>Q.E.P.D.</small>' : ''}</div>
                <div style="margin:2px 0;">${styleTagHtml(mc.style || 'Street')}${statusTag ? ` <small class="fcountry">· ${esc(statusTag)}</small>` : ''}</div>
              </div>
              <div class="pick-stats">Nivel <b>${mc.overall}</b><br>Fama <b>${mc.reputation}</b><br>Hype <b>${mc.hype}</b></div>
            </div>`;
          }).join('')}
        </div>
      `;
    }

    // 7. PALMARÉS (Tarjetas por competición + Tabla ranking de títulos)
    if (tab === 'palmares') {
      const pal = st.palmares || {};
      const comps = [
        { key: 've_lfv', name: 'VFL (Venezuela Freestyle League)', short: 'VFL' },
        { key: 've_nacional', name: era.league.name, short: era.league.shortName },
        { key: 've_nocaut', name: 'La Nocaut (K.O.)', short: 'K.O.' },
        { key: 've_perros', name: 'Batalla de Perros', short: 'BDP' },
        { key: 've_rsg', name: 'Rap Sin Groserías', short: 'RSG' },
        { key: 've_rsg_intl', name: 'RSG Internacional', short: 'RSG INT' },
        { key: 've_rdp', name: 'El Rey de las Plazas', short: 'RDP' },
        { key: 've_crv', name: 'Cultura Rap Valencia', short: 'CRV' }
      ];
      const byMc = {};
      Object.values(pal).forEach(arr => (arr || []).forEach(x => {
        const r = byMc[x.mcName] || (byMc[x.mcName] = { name: x.mcName, id: x.mcId, count: 0, comps: [] });
        r.count += 1;
        r.comps.push(`${x.compName} (${x.year})`);
      }));
      const ranking = Object.values(byMc).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'));

      return `
        <div class="detail-head"><h1>Palmarés Venezuela</h1></div>
        <div class="pal-grid">
          ${comps.map(c => {
            const list = pal[c.key] || [];
            const last = list[list.length - 1];
            const cLogo = COMP_LOGOS[c.key];
            return `<div class="pal-card">
              <div class="pal-logo">${cLogo
                ? `<img src="${cLogo}" alt="${esc(c.short)}" style="width:68px;height:56px;object-fit:contain;">`
                : `<span class="pal-badge" style="width:56px;height:56px;background:var(--red);color:#fff;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;font-weight:900;">${esc(c.short)}</span>`}</div>
              <div class="pal-name">${esc(c.name)}</div>
              <div class="pal-last">${last ? `🏆 <b>${esc(last.mcName)}</b> <small>${last.year}</small>` : '<small>Aún sin campeón</small>'}</div>
              <div class="step-note">${list.length} edición${list.length === 1 ? '' : 'es'}</div>
            </div>`;
          }).join('')}
        </div>
        <div class="section-title" style="margin-top:18px;"><h2>Ranking histórico de títulos</h2></div>
        ${ranking.length ? `<div style="overflow-x:auto;"><table class="standings"><thead><tr><th>#</th><th>Freestyler</th><th class="num">Títulos</th><th>Detalle</th></tr></thead><tbody>
          ${ranking.map((r, i) => `<tr class="${i === 0 ? 'q' : ''}"><td class="pos">${i + 1}</td><td><b>${esc(r.name)}</b></td><td class="num pts">🏆 ${r.count}</td><td><small class="step-note">${esc(r.comps.slice(-3).join(' · '))}</small></td></tr>`).join('')}
        </tbody></table></div>` : `<div class="empty-state"><span class="big">Sin campeones aún</span>Juega las fechas del calendario para llenar el palmarés.</div>`}
      `;
    }

    // 8. RÉCORDS (Clon exacto de .rec-grid / .rec-card / .rec-bt)
    if (tab === 'records') {
      const rec = st.records || { battlesByMc: {}, winsByMc: {}, viewsByMc: {}, topBattles: [] };
      const toRank = obj => Object.entries(obj || {}).map(([name, v]) => ({ name, v })).sort((a, b) => b.v - a.v).slice(0, 10);
      const winsList = toRank(rec.winsByMc);
      const viewsList = toRank(rec.viewsByMc);
      const palCounts = {};
      Object.values(st.palmares || {}).forEach(arr => (arr || []).forEach(x => { palCounts[x.mcName] = (palCounts[x.mcName] || 0) + 1; }));
      const titlesList = toRank(palCounts);
      const nf = n => Number(n || 0).toLocaleString('es-ES');
      const rows = (list, empty) => list.length
        ? `<table class="standings rec-tab"><tbody>${list.map((r, i) => `<tr class="${i === 0 ? 'q' : ''}"><td class="pos">${i + 1}</td><td><b>${esc(r.name)}</b></td><td class="num pts">${nf(r.v)}</td></tr>`).join('')}</tbody></table>`
        : `<p class="step-note">${empty}</p>`;

      return `
        <div class="detail-head"><h1>Récords VFCEO</h1></div>
        <div class="rec-grid">
          <div class="rec-card"><h3>🏆 Más victorias</h3>${rows(winsList, 'Todavía no se han jugado batallas.')}</div>
          <div class="rec-card"><h3>👁️ Más visitas acumuladas</h3>${rows(viewsList, 'Todavía no hay visitas registradas.')}</div>
          <div class="rec-card"><h3>🥇 Más trofeos</h3>${rows(titlesList, 'Todavía no hay campeones.')}</div>
          <div class="rec-card"><h3>🔥 Batallas más vistas</h3>
            ${(rec.topBattles && rec.topBattles.length) ? `<div class="rec-top">${rec.topBattles.slice(0, 8).map(b => `
              <div class="rec-bt">
                <div class="rec-bt-m">
                  <b>${esc(b.compName)} ${b.isForeign ? '✈️' : ''}</b>
                  <span><span class="${b.winnerName === b.aName ? 'w' : ''}">${esc(b.aName)}</span> vs <span class="${b.winnerName === b.bName ? 'w' : ''}">${esc(b.bName)}</span></span>
                </div>
                <span class="rec-bt-v">${nf(b.views)}</span>
              </div>
            `).join('')}</div>` : '<p class="step-note">Todavía no hay batallas registradas.</p>'}
          </div>
        </div>
      `;
    }

    // 9. HISTORIAL (Año por año estilo FMS CEO)
    if (tab === 'historial') {
      const done = st.seasonHistory || [];
      return `
        <div class="detail-head"><h1>Historial por Temporada</h1></div>
        ${done.length ? `<div class="hist-list">${done.map(h => `
          <div class="hist-item">
            <div class="hn">${h.year}</div>
            <div class="hstat">
              VFL: <b>${esc(h.lfvChamp || '—')}</b> · Nacional: <b>${esc(h.nationalChamp)}</b> · K.O.: <b>${esc(h.nocautChamp)}</b> · Perros: <b>${esc(h.perrosChamp)}</b> · RSG: <b>${esc(h.rsgChamp)}</b> · RDP: <b>${esc(h.rdpChamp)}</b> · CRV: <b>${esc(h.crvChamp)}</b>
              ${h.hostedIntl && h.hostedIntl.length ? ` · Sede 🇻🇪: <b>${esc(h.hostedIntl.join(', '))}</b>` : ''}
            </div>
            <div style="font-family:var(--font-cond);font-weight:700;color:${(h.income - h.expenses) >= 0 ? '#4bd18f' : '#ff6b6b'};">${fmtEur(h.income - h.expenses)}</div>
          </div>
        `).join('')}</div>` : `<div class="empty-state"><span class="big">Sin temporadas cerradas</span>Al cerrar tu primera temporada verás aquí todos los campeones y el balance año por año.</div>`}
      `;
    }

    // 1. INICIO (Dashboard exacto al estilo FMS CEO — SIN calendario gigante al entrar)
    const upcoming = st.schedule.filter(e => !e.played).slice(0, 5);
    const feedNews = (st.newsLog || []).slice(0, 6);
    const intlFeed = (st.internationalNews || []).slice(0, 4);
    const natEvHome = st.schedule.find(e => e.key === 've_nacional');
    const natSlotsHome = (natEvHome && natEvHome.size) || 16;
    const lfvHome = st.lfv || { played: 0, championName: null };
    const circuits = [
      { name: 'VFL (Venezuela Freestyle League)', logo: LFV_LOGO_SRC, status: lfvHome.championName || `J${lfvHome.played}/9`, cls: lfvHome.finished ? 'done' : 'live', sub: 'Formato corto FMS (4 rondas) · 2 Hosts · 3 DJs · Showcases', click: "VFCEO_UI.setVfTab('ligas')" },
      { name: 'Rap Sin Groserías (RSG)', logo: COMP_LOGOS.ve_rsg, status: (st.schedule.find(e => e.key === 've_rsg') || {}).championName || 'En curso', cls: (st.schedule.find(e => e.key === 've_rsg') || {}).played ? 'done' : 'live', sub: '2 Previas + Final · DJ oficial · Cupo directo Nacional', click: "VFCEO_UI.setVfTab('ligas')" },
      { name: 'El Rey de las Plazas (RDP)', logo: COMP_LOGOS.ve_rdp, status: (st.schedule.find(e => e.key === 've_rdp') || {}).championName || 'Programado', cls: (st.schedule.find(e => e.key === 've_rdp') || {}).played ? 'done' : 'pending', sub: 'Circuito de plaza · Ascenso VFL', click: "VFCEO_UI.setVfTab('ligas')" },
      { name: 'Cultura Rap Valencia (CRV)', logo: COMP_LOGOS.ve_crv, status: (st.schedule.find(e => e.key === 've_crv') || {}).championName || 'Programado', cls: (st.schedule.find(e => e.key === 've_crv') || {}).played ? 'done' : 'pending', sub: 'Plaza Valencia · ¿Quién suelta el fon?', click: "VFCEO_UI.setVfTab('ligas')" },
      { name: 'La Nocaut (K.O.)', logo: COMP_LOGOS.ve_nocaut, status: (st.schedule.find(e => e.key === 've_nocaut') || {}).championName || 'Programado', cls: (st.schedule.find(e => e.key === 've_nocaut') || {}).played ? 'done' : 'pending', sub: `Llaves 16 MCs · Host: Pandemonio · DJ oficial${(st.nocautGuests && st.nocautGuests.length) ? ' · ✈️ ' + st.nocautGuests.length + ' ext.' : ''}`, click: "VFCEO_UI.setVfTab('ligas')" },
      { name: 'Batalla de Perros', status: (st.schedule.find(e => e.key === 've_perros') || {}).championName || 'Programado', cls: (st.schedule.find(e => e.key === 've_perros') || {}).played ? 'done' : 'pending', sub: 'Llaves 16 MCs · Eliminación directa', click: "VFCEO_UI.setVfTab('ligas')" },
      { name: 'Los Dos Caminos (2K)', status: st.pendingExhibition2k ? 'Convocada' : ((st.exhibitionsHistory && st.exhibitionsHistory.length) ? `${st.exhibitionsHistory.length} jugadas` : 'Disponible'), cls: st.pendingExhibition2k ? 'live' : 'pending', sub: 'Exhibiciones de plaza · Sthonny / Fon · Historial 2K', click: "VFCEO_UI.openLos2k()" }
    ];

    return `
      ${renderVfReplacementBanner()}
      <div class="hero" style="display:block;">
        <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <h1>VFCEO · Venezuela Freestyle CEO</h1>
            <p>Final Nacional: <b>${esc((natEvHome && natEvHome.name) || era.league.name)}</b> (Edición #${era.season}${natEvHome && natEvHome.isNsap32 ? ' · 32 MCs' : ''}) · Modo: <b>${esc(scopeInfo.title)}</b> · Hoy: <b>${E().fmtDay(st.year, st.day)} ${st.year}</b></p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button class="btn small ghost" onclick="VFCEO_UI.openNewGameScreen()">Nueva Partida</button>
            ${st.phase === 'done'
              ? `<button class="btn primary" onclick="VFCEO_UI.nextVfSeason()">Preparar temporada ${st.year + 1}</button>`
              : (todayEv && E().isEventUserControlled(todayEv.key)
                  ? `${todayEv.key === 've_nacional' ? `<button class="btn" onclick="VFCEO_UI.openNationalQualifiersModal()">${natSlotsHome} Clasificados</button>` : ''}<button class="btn primary" onclick="VFCEO_UI.playScheduledVf('${esc(todayEv.key)}')">Jugar ${esc(todayEv.short)} hoy</button>`
                  : `<button class="btn primary" onclick="VFCEO_UI.advanceVfToNext()">${st.gameScope === 'observador' ? 'Auto-simular temporada' : 'Próxima fecha'}</button>`)}
            ${st.phase === 'live' ? `<button class="btn" onclick="VFCEO_UI.confirmVfSimYear()">Simular hasta fin de año</button>` : ''}
          </div>
        </div>
        <div class="kpis">
          <div class="kpi"><div class="k-l">Temporada</div><div class="k-v">${st.year}</div></div>
          <div class="kpi"><div class="k-l">Reputación</div><div class="k-v">${Math.round(co.reputation || 120)}</div></div>
          <div class="kpi"><div class="k-l">Presupuesto</div><div class="k-v ${(co.money || 0) < 0 ? 'neg' : ''}">${fmtMoney(co.money)}</div></div>
          <div class="kpi"><div class="k-l">Estrellas</div><div class="k-v">${E().ecoStars()} ★</div></div>
          <div class="kpi"><div class="k-l">Ingresos temp.</div><div class="k-v">${fmtEur(co.income)}</div></div>
          <div class="kpi"><div class="k-l">Gastos temp.</div><div class="k-v neg">−${fmtEur(co.expenses)}</div></div>
        </div>
      </div>

      <div class="section-title" style="margin-top:16px;"><h2>Ligas y Circuitos activos</h2><button class="btn small ghost" onclick="VFCEO_UI.setVfTab('ligas')">Gestionar →</button></div>
      <div class="league-toggle-grid" style="grid-template-columns:repeat(auto-fill,minmax(250px,1fr));">
        ${circuits.map(c => `
          <div class="step" style="cursor:pointer;" onclick="${c.click}">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              ${c.logo ? `<img src="${c.logo}" alt="" style="width:26px;height:26px;object-fit:contain;flex-shrink:0;">` : ''}
              <b>${esc(c.name)}</b>
              <span class="top-spacer"></span>
              <span class="status ${c.cls}">${esc(c.status)}</span>
            </div>
            <div class="step-note">${esc(c.sub)}</div>
          </div>
        `).join('')}
      </div>

      ${renderVfAscensoCard()}

      <div class="section-title" style="margin-top:16px;"><h2>Próximas fechas</h2><button class="btn small ghost" onclick="VFCEO_UI.setVfTab('calendario')">Ver calendario →</button></div>
      <div class="news">
        ${upcoming.length ? upcoming.map(ev => `
          <div class="news-item" style="cursor:pointer;" onclick="VFCEO_UI.clickVfCalEvent('${esc(ev.key)}')">
            <span class="nd">${E().fmtDay(st.year, ev.day)}</span>
            <span><b>${esc(ev.name)}</b> · ${ev.isPlaza ? 'Plaza' : 'Cuadro ' + ev.size} ${ev.day === st.day ? '<span class="rtag">hoy</span>' : `<small class="step-note">(en ${Math.max(0, ev.day - st.day)}d)</small>`}</span>
          </div>
        `).join('') : `<div class="news-item"><span>No quedan eventos pendientes en ${st.year}.</span></div>`}
      </div>

      <div class="section-title" style="margin-top:16px;"><h2>Noticias</h2></div>
      <div class="news">
        ${feedNews.map(n => `<div class="news-item"><span class="nd">${esc(n.dateLabel || '')}</span><span>${esc(n.text)}</span></div>`).join('')}
        ${intlFeed.map(n => `<div class="news-item"><span class="nd">${esc(n.tag)}</span><span>${esc(n.text)}</span></div>`).join('')}
      </div>
    `;
  }

  // ---------- Header nativo exacto de FMS CEO (2 modos: FMS CEO + VFCEO) ----------
  function patchTopbarBrand() {
    const tb = document.getElementById('topbar');
    if (!tb) return;
    const mode = currentCustomMode();

    if (mode === 'vfceo') {
      const st = E().state;
      const tabs = [
        ['inicio', 'Inicio'],
        ['calendario', 'Calendario'],
        ['ligas', 'Ligas / Circuitos'],
        ['nacional', 'Nacional'],
        ['internacional', 'Red Bull'],
        ['freestylers', 'Freestylers'],
        ['palmares', 'Palmarés'],
        ['records', 'Récords'],
        ['historial', 'Historial']
      ];
      const inSetup = !st.setupDone || !!window._vfShowNewGameScreen;
      const dateTxt = st.phase === 'pre'
        ? `Pretemporada ${st.year}`
        : (st.phase === 'done' ? `Temporada ${st.year} cerrada` : `${E().fmtDay(st.year, st.day)} ${st.year}`);
      tb.innerHTML = `<div class="topbar">
        <div class="brand" style="cursor:pointer;" onclick="VFCEO_UI.backToMainMenu()"><img src="${LOGO_SRC}" alt="VFCEO" style="width:30px;height:30px;object-fit:contain;"><div class="name">VF<span>CEO</span></div></div>
        ${inSetup ? '' : `<div class="navtabs">${tabs.map(([k, l]) => `<button class="navtab ${st.vfceoTab === k ? 'active' : ''}" onclick="VFCEO_UI.setVfTab('${k}')">${l}</button>`).join('')}</div>`}
        <div class="top-spacer"></div>
        ${inSetup ? '' : `<div class="date-pill">${dateTxt}</div>`}
        ${!inSetup && st.phase === 'live' && !E().liveShow ? `<div class="time-controls"><button class="btn small primary" onclick="VFCEO_UI.advanceVfToNext()">Próxima fecha</button></div>` : ''}
        <button class="btn small ghost" onclick="VFCEO_UI.backToMainMenu()">Menú</button>
      </div>`;
      return;
    }

    const brand = tb.querySelector('.brand');
    if (brand) {
      brand.innerHTML = `<img src="${LOGO_SRC}" alt="VFCEO" style="width:30px;height:30px;object-fit:contain;"><div class="name">VF<span>CEO</span></div>`;
    }
  }

  function patchMainMenu() {
    const menu = document.querySelector('.main-menu.home');
    if (!menu) return;
    const title = menu.querySelector('.mm-title');
    if (title) title.innerHTML = 'VF<span>CEO</span>';
    const logo = menu.querySelector('.mm-logo');
    if (logo) logo.src = LOGO_SRC;

    const btns = menu.querySelector('.mm-btns');
    if (btns && !btns.querySelector('.vf-2modes-injected')) {
      const era = E().getCurrentEraInfo();
      const wrap = document.createElement('div');
      wrap.className = 'vf-2modes-injected';
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;width:100%;';
      wrap.innerHTML = `
        <button class="btn primary mm-btn" onclick="VFCEO_UI.openVfceoMode('inicio')">VFCEO · Circuito Venezuela<small>VFL · ${esc(era.league.shortName)} · La Nocaut · Perros · RSG · RDP · CRV</small></button>
      `;
      btns.insertBefore(wrap, btns.firstChild);
    }
  }

  let _patchingDom = false;
  function syncDomPatches() {
    if (_patchingDom) return;
    _patchingDom = true;
    try {
      patchTopbarBrand();
      patchMainMenu();
      ensureCreditsBadge();
    } catch (e) {
    } finally {
      _patchingDom = false;
    }
  }

  // Slot opcional de Showcase / Versus de cantantes dentro de LFV en el modo FMS CEO original (mismo diseño .ex-box)
  function renderFmsLfvShowcaseBox(s, L, j) {
    const done = L && L.vfShowcases && L.vfShowcases[j];
    if (done) {
      return `<div class="ex-box done"><div class="ex-h">🎵 Showcase / Versus de Cantantes (VFL · J${j + 1})</div>
        <div class="ex-row"><b>${esc(done.artistA)}</b> <span class="vs">vs</span> <b>${esc(done.artistB)}</b></div>
        <div class="step-note">Atracción musical (no afecta la tabla) · +${done.hypeBoost} Hype · ▶ ${done.views.toLocaleString('es-ES')} vistas · Taquilla +${fmtEur(done.taquilla || 0)} · +${fmtEur(done.income)}</div></div>`;
    }
    if (!s || s.phase !== 'live' || !L || L.finished || j !== L.played) return '';
    return renderLfvShowcasePickerBox('fms', j);
  }

  function installUiHooks() {
    if (typeof window.renderExhib === 'function' && !window.renderExhib._vfceoWrapped) {
      const origEx = window.renderExhib;
      window.renderExhib = function (s, L, key, j) {
        const baseHtml = origEx.apply(this, arguments);
        if (key === 'fms_venezuela') return baseHtml + renderFmsLfvShowcaseBox(s, L, j);
        return baseHtml;
      };
      window.renderExhib._vfceoWrapped = true;
    }
    if (typeof window.renderView === 'function' && !window.renderView._vfceoWrapped) {
      const orig = window.renderView;
      window.renderView = function () {
        const mode = currentCustomMode();
        if (mode === 'vfceo') return renderVfceoModeView();
        return orig.apply(this, arguments);
      };
      window.renderView._vfceoWrapped = true;
    }
    if (typeof window.renderTopbar === 'function' && !window.renderTopbar._vfceoWrapped) {
      const orig = window.renderTopbar;
      window.renderTopbar = function () {
        const res = orig.apply(this, arguments);
        syncDomPatches();
        return res;
      };
      window.renderTopbar._vfceoWrapped = true;
    }
    if (typeof window.render === 'function' && !window.render._vfceoWrapped) {
      const orig = window.render;
      window.render = function () {
        const res = orig.apply(this, arguments);
        // FIFO con el requestAnimationFrame interno de FMS CEO: siempre corre justo después de paint()
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(syncDomPatches);
        else setTimeout(syncDomPatches, 0);
        return res;
      };
      window.render._vfceoWrapped = true;
    }

    // Observa el primer pintado real de #app (que FMS CEO disparó antes de cargar este script)
    if (typeof MutationObserver === 'function' && !window._vfceoMenuObserver) {
      const appEl = document.getElementById('app');
      if (appEl) {
        window._vfceoMenuObserver = new MutationObserver(() => syncDomPatches());
        window._vfceoMenuObserver.observe(appEl, { childList: true });
      }
    }

    syncDomPatches();
    if (typeof window.render === 'function') window.render();
  }

  // Listener silencioso de teclado (sin textos ni botones en UI)
  function installSilentKeyListener() {
    if (window._vfceoSilentKeysInstalled) return;
    window._vfceoSilentKeysInstalled = true;
    let buf = '';
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = (e.key || '').toLowerCase();
      if (k.length !== 1) return;
      buf = (buf + k).slice(-14);
      if (buf.endsWith('rbve')) { buf = ''; E().forceNationalBrand('rbve'); rerender(); }
      else if (buf.endsWith('nsap')) { buf = ''; E().forceNationalBrand('nsap'); rerender(); }
      else if (buf.endsWith('decero')) { buf = ''; openHardResetModal(); }
      else if (buf.endsWith('presummer')) {
        buf = '';
        E().triggerSummerAbsence(true);
        rerender();
        setTimeout(maybeShowPendingModal, 60);
      }
      else if (buf.endsWith('tramoyero22')) {
        buf = '';
        try { localStorage.setItem('fms_ceo_sandbox_ok', '1'); } catch (err) {}
        const core = E().getCore();
        if (core && typeof core.unlockSandbox === 'function') core.unlockSandbox();
        const achs = (core && Array.isArray(core.ACHIEVEMENTS)) ? core.ACHIEVEMENTS : window.ACHIEVEMENTS;
        const uAch = (core && typeof core.unlockAch === 'function') ? core.unlockAch : window.unlockAch;
        if (Array.isArray(achs) && typeof uAch === 'function') achs.forEach(a => { try { uAch(a.id); } catch (err) {} });
        const fs = fmsState();
        if (fs && fs.ui && !fs.company) fs.ui.gameMode = 'sandbox';
        if (fs && fs.company) {
          fs.company.stars = 5; fs.company.reputation = Math.max(fs.company.reputation || 0, 1200);
          fs.company.money = 999999999999; fs.company.infinite = true; fs.company.sbxWon = true;
          if (core && typeof core.cur === 'function' && core.cur()) core.cur().intlEnabled = true;
          if (core && typeof core.saveNow === 'function') core.saveNow();
        }
        rerender();
      }
    });
  }

  window.VFCEO_UI = {
    openVfceoMode, backToMainMenu, openCreditsModal,
    closeModal: hideModal, rerender,
    toggleBattleScreen(on) { window._vfBattleModalOpen = !!on; rerender(); },
    rerenderKeepFocus(id) {
      rerender();
      setTimeout(() => { const el = document.getElementById(id); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 35);
    },
    setVfTab(t) { E().state.vfceoTab = t; E().save(); rerender(); },
    setVfCalMonth(m) { E().state.calMonth = Math.max(0, Math.min(11, m)); E().save(); rerender(); },
    setVfConfig(k, v) { E().state[k] = v; E().save(); },
    openNationalQualifiersModal,
    openMcStats: openMcStatsModal,
    openAddArtistModal,
    onNewArtistPhoto(input) {
      const file = input && input.files && input.files[0];
      if (!file || typeof FileReader === 'undefined') return;
      const r = new FileReader();
      window._vfNewArtPhoto = null;
      r.onload = () => {
        const img = new Image();
        // webp conserva la transparencia y pesa poco: la cuota de localStorage es pequeña.
        img.onload = () => { window._vfNewArtPhoto = window.resizeImage(img, 256, false, 'image/webp'); };
        img.onerror = () => notify('No se pudo leer esa imagen.');
        img.src = r.result;
      };
      r.readAsDataURL(file);
    },
    saveNewArtist() {
      const nameEl = document.getElementById('na_name');
      const genreEl = document.getElementById('na_genre');
      const fameEl = document.getElementById('na_fame');
      const hypeEl = document.getElementById('na_hype');
      const res = E().addShowcaseArtist({
        name: nameEl ? nameEl.value : '',
        genre: genreEl ? genreEl.value : 'Rap / Urbano',
        fame: fameEl ? fameEl.value : 82,
        hype: hypeEl ? hypeEl.value : 80,
        photo: window._vfNewArtPhoto || null
      });
      if (res.error) { notify(res.error); return; }
      window._vfNewArtPhoto = null;
      hideModal();
      notify(`🎵 Cantante añadido: ${res.artist.name}`);
      rerender();
    },
    vfExPick(id) {
      if (window._vfExA === id) window._vfExA = '';
      else if (window._vfExB === id) window._vfExB = '';
      else if (!window._vfExA) window._vfExA = id;
      else window._vfExB = id;
      rerender();
    },
    launchCustomExhibition() {
      const res = E().startCustomExhibition(window._vfExA, window._vfExB);
      if (res.error) { notify(res.error); return; }
      window._vfExA = ''; window._vfExB = '';
      window._vfBattleModalOpen = false;
      rerender();
    },
    shwPick(scope, jIdx, id) {
      const kA = scope === 'fms' ? ('_fmsShwA_' + jIdx) : '_vfShwA';
      const kB = scope === 'fms' ? ('_fmsShwB_' + jIdx) : '_vfShwB';
      if (window[kA] === id) window[kA] = '';
      else if (window[kB] === id) window[kB] = '';
      else if (!window[kA]) window[kA] = id;
      else window[kB] = id;
      rerender();
    },
    decideHostOffer(accept) {
      const offer = window._vfPendingHostOffer;
      window._vfPendingHostOffer = null;
      const res = E().resolveHostDecision(!!accept, offer);
      hideModal();
      if (res && res.error) notify(res.error);
      else if (accept && offer) notify(`🇻🇪 Venezuela confirmada como sede de ${offer.name}`);
      else notify('Oferta rechazada: la sede pasa a otro país.');
      rerender();
    },
    inviteForeignNocaut(foreignId) {
      const res = E().inviteForeignToNocaut(foreignId);
      if (res.error) { notify(res.error); return; }
      notify(`✈️ ${res.guest.name} confirmado en La Nocaut (K.O.)`);
      rerender();
    },
    removeNocautGuest(foreignId) {
      const res = E().removeNocautGuest(foreignId);
      if (res.error) { notify(res.error); return; }
      notify(`Invitación cancelada (caché devuelto).`);
      rerender();
    },
    runVfLfvShowcase() {
      const a = window._vfShwA || '';
      const b = window._vfShwB || '';
      const lfv = E().state.lfv;
      const j = (lfv ? lfv.played : 0) + 1;
      const res = E().scheduleLfvShowcase(a, b, j);
      if (res.error) { notify(res.error); return; }
      window._vfShwA = ''; window._vfShwB = '';
      notify(`🎵 Showcase VFL J${j}: ${res.showcase.artistA} vs ${res.showcase.artistB} (+${res.showcase.hypeBoost} Hype)`);
      rerender();
    },
    runFmsLfvShowcase(j) {
      const a = window['_fmsShwA_' + j] || '';
      const b = window['_fmsShwB_' + j] || '';
      const res = E().applyFmsLfvShowcase(j, a, b);
      if (res.error) { notify(res.error); return; }
      window['_fmsShwA_' + j] = ''; window['_fmsShwB_' + j] = '';
      notify(`🎵 Showcase VFL J${j + 1}: ${res.showcase.artistA} vs ${res.showcase.artistB} (+${res.showcase.hypeBoost} Hype)`);
      rerender();
    },
    openLfvPairings() {
      window._vfPairDraft = null;
      openLfvPairingsModal();
    },
    setPairDraft(idx, side, mcId) {
      if (!Array.isArray(window._vfPairDraft) || !window._vfPairDraft[idx]) return;
      window._vfPairDraft[idx][side] = mcId || '';
      openLfvPairingsModal();
    },
    autofillPairDraft() {
      const jIdx = E().state.lfv ? E().state.lfv.played : 0;
      const res = E().autoFillLfvRoundPairings(jIdx);
      if (res.error) { notify(res.error); return; }
      window._vfPairDraftJ = jIdx;
      window._vfPairDraft = res.round.map(m => ({ a: m.a, b: m.b }));
      openLfvPairingsModal();
    },
    clearPairDraft() {
      window._vfPairDraft = [0, 1, 2, 3, 4].map(() => ({ a: '', b: '' }));
      openLfvPairingsModal();
    },
    savePairDraft() {
      const jIdx = E().state.lfv ? E().state.lfv.played : 0;
      const res = E().setLfvRoundPairings(jIdx, window._vfPairDraft || []);
      if (res.error) { notify(res.error); return; }
      hideModal();
      notify(`⚔️ Cruces de la LFV Jornada ${jIdx + 1} guardados.`);
      rerender();
    },
    playForeignRbNat(code) {
      const res = E().startForeignRbNational(code);
      if (res.error) { notify(res.error); return; }
      window._vfViewingRbNat = code;
      window._vfRbDetail = code;
      window._vfBattleModalOpen = false;
      openVfKoShow();
    },
    viewForeignRbNat(code) {
      window._vfViewingRbNat = code;
      window._vfRbDetail = code;
      rerender();
    },
    simAllForeignRbNats() {
      const list = E().simulateAllForeignRbNationals();
      notify(list.length ? `⚡ ${list.length} Red Bull Nacionales simuladas.` : 'Todas las Red Bull Nacionales ya se disputaron.');
      rerender();
    },
    playVfIntlFinal() {
      const res = E().startVfIntlFinal();
      if (res.error) { notify(res.error); return; }
      window._vfRbDetail = 've_intl';
      window._vfBattleModalOpen = false;
      openVfKoShow();
    },
    playVfFmsIntl() {
      const res = E().startVfFmsIntl();
      if (res.error) { notify(res.error); return; }
      window._vfBattleModalOpen = false;
      openVfKoShow();
    },
    vfKoStart(mode) { vfKoStart(mode); },
    vfKoToggleX2() {
      _autoSimX2 = !_autoSimX2;
      const b = document.getElementById('vfKoX2');
      if (b) b.classList.toggle('on', _autoSimX2);
    },
    vfKoSkip() {
      if (!_vfKoShow) return;
      _vfKoShow.tok++;
      if (_vfKoShow.phase === 'reveal') {
        vfKoClearChips();
        _vfKoShow.order.forEach((mc, i) => vfKoChipEl(mc, vfKoIdxSlot(i, _vfKoShow.eight)));
        vfKoChoose();
      } else if (_vfKoShow.phase === 'play') {
        vfKoFinal();
      }
    },
    closeVfKoShow,
    openLos2k() {
      E().state.vfceoTab = 'ligas';
      E().save();
      rerender();
      setTimeout(() => { const el = document.getElementById('vf-los-2k-section'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
    },
    launchQuick2k() {
      const res = E().startExhibition2k();
      if (res.error) { notify(res.error); return; }
      window._vfBattleModalOpen = false;
      rerender();
    },
    replaceNatQualifier(idx, mcId) {
      if (!mcId) return;
      if (E().state.confirmedQualifiers.some((q, i) => i !== idx && q.mcId === mcId)) { notify('Ese MC ya está en otro puesto.'); openNationalQualifiersModal(); return; }
      E().state.confirmedQualifiers[idx] = { mcId, source: 'Elección Manual CEO' }; E().save(); openNationalQualifiersModal();
    },
    autofillNatQualifiers() { E().rebuildAutoQualifiers(true); openNationalQualifiersModal(); },
    openVfReplacementModal,
    refreshVfReplacementModal() {
      openVfReplacementModal();
      setTimeout(() => { const el = document.getElementById('vf_repl_q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 20);
    },
    confirmVfReplacement(replacementId) {
      const pend = E().getPendingLfvReplacement ? E().getPendingLfvReplacement() : null;
      if (!pend) {
        const chosen = E().chooseSub(replacementId);
        if (chosen.error) { notify(chosen.error); return; }
        window._vfReplQ = '';
        this.playScheduledVf(chosen.key, true);
        return;
      }
      const res = E().replaceLfvCompetitor(pend.absentId, replacementId);
      if (res && res.error) { notify(res.error); return; }
      window._vfReplQ = '';
      window._vfInlinePair = null;
      hideModal();
      notify(`🔄 ${res.replacement.name} reemplaza a ${res.replacedName} en la VFL ${E().state.year}.`);
      rerender();
    },
    advanceVfDay() {
      const res = E().advanceVfDay();
      rerender();
      if (res.status === 'need_replacement' && res.absentMc) {
        notify(`${res.absentMc.name} está ausente: elige su reemplazo en la VFL.`);
        setTimeout(openVfReplacementModal, 100);
      }
      setTimeout(maybeShowPendingModal, 100);
      if (res.status === 'auto_simmed' && res.event) notify(`Auto-simulado: ${res.event.name}${res.event.championName ? ' (' + res.event.championName + ')' : ''}`);
      else if (res.status === 'event_due' && res.event) notify(`Hoy toca: ${res.event.name}`);
    },
    advanceVfToNext() {
      startOrganicCalAdvance();
    },
    skipOrganicCal() {
      finishVfCalAnim();
    },
    openVfSponsor,
    assignVfSponsor(slot, id) {
      const res = E().assignSponsor(slot, id);
      if (res.error) { notify(res.error); return; }
      hideModal();
      rerender();
    },
    setVfVom(on) { E().setVom(on); rerender(); },
    confirmVfSimYear() {
      showModal(`<h3>Simular hasta fin de año</h3><p class="step-note">Se jugarán solas todas las fechas que quedan de la temporada ${E().state.year}.</p>
        <div class="modal-actions"><button class="btn" onclick="VFCEO_UI.closeModal()">Cancelar</button><button class="btn primary" onclick="VFCEO_UI.simVfYear()">Simular</button></div>`, false);
    },
    simVfYear() {
      hideModal();
      stopAutoSim(); stopCalAnim();
      const res = E().simulateVfToYearEnd();
      rerender();
      notify(res.error || `Temporada ${E().state.year} simulada: ${res.played} fechas.`);
    },
    nextVfSeason() {
      E().startNextVfSeason();
      if (E().state.company.lost) { showVfBankruptcy(); return; }
      E().state.vfceoTab = 'inicio';
      E().save();
      rerender();
      setTimeout(maybeShowPendingModal, 120);
    },
    openAscensoModal() { openAscensoRankingModal(); },
    pickVfHost(id) {
      const res = E().toggleVfHost(id);
      if (res && res.error) { notify(res.error); return; }
      if ((res.selectedHostIds || []).length >= 2) window._vfSpkOpen = false;
      rerender();
    },
    pickVfDj(id) {
      const res = E().toggleVfDj(id);
      if (res && res.error) { notify(res.error); return; }
      if ((res.selectedDjIds || []).length >= 3) window._vfDjOpen = false;
      rerender();
    },
    pickVfVenueZone(zoneId) {
      const st = E().state;
      const from = st.phase === 'pre' ? 0 : ((st.lfv && st.lfv.played) || 0);
      const curJ = Math.max(from, Math.min(8, window._vfVenueJ != null ? window._vfVenueJ : from));
      const res = E().setLfvVenue(curJ, zoneId);
      if (res && res.error) { notify(res.error); return; }
      const venues = (E().state.lfv && E().state.lfv.venues) || {};
      if (venues[curJ]) {
        let nx = curJ + 1;
        while (nx < 9 && venues[nx]) nx++;
        if (nx < 9) window._vfVenueJ = nx;
      }
      if (window._vfVenZoomOpen && document.querySelector('.ven-zoomed')) openVfVenueZoom();
      else rerender();
    },
    hoverVfVenue(txt) {
      const el = document.getElementById('vfVenHov');
      if (el) el.textContent = txt || '';
    },
    openVfVenueZoom,
    setVfManual(v) {
      E().setLfvManual(!!v);
      window._vfInlinePair = null;
      notify(v ? 'Antes de cada jornada de la VFL tendrás que elegir los cruces.' : 'Los cruces de la VFL se sortean solos.');
      rerender();
    },
    tapVfPair(mcId) {
      const lfv = E().state.lfv;
      if (!lfv || lfv.finished) return;
      const jIdx = lfv.played || 0;
      const d = getVfPairDraft(jIdx);
      if (d.sel == null) { d.sel = mcId; rerender(); return; }
      if (d.sel === mcId) { d.sel = null; rerender(); return; }
      const a = d.sel, b = mcId;
      if (!E().completeLfvRound(jIdx, d.pairs.concat([[a, b]]))) {
        const mA = E().getMcById(a), mB = E().getMcById(b);
        const pk = a < b ? (a + '|' + b) : (b + '|' + a);
        notify(E().getLfvRoundRules(jIdx).used.has(pk)
          ? `${mA ? mA.name : a} y ${mB ? mB.name : b} ya se enfrentaron esta temporada.`
          : 'Ese cruce dejaría a alguien sin rival posible. Elige otro.');
        return;
      }
      d.pairs.push([a, b]);
      d.sel = null;
      rerender();
    },
    removeVfPair(i) {
      const lfv = E().state.lfv;
      if (!lfv) return;
      const d = getVfPairDraft(lfv.played || 0);
      d.pairs.splice(i, 1);
      d.sel = null;
      rerender();
    },
    clearVfPairs() {
      const lfv = E().state.lfv;
      if (!lfv) return;
      window._vfInlinePair = { round: lfv.played || 0, pairs: [], sel: null };
      rerender();
    },
    autoFillVfPairs() {
      const lfv = E().state.lfv;
      if (!lfv || lfv.finished) return;
      const jIdx = lfv.played || 0;
      const d = getVfPairDraft(jIdx);
      const full = E().completeLfvRound(jIdx, d.pairs);
      if (!full) {
        notify('No hay forma de completar con esos cruces. Deshaz alguno.');
        return;
      }
      d.pairs = full;
      d.sel = null;
      rerender();
    },
    confirmVfPairs() {
      const lfv = E().state.lfv;
      if (!lfv || lfv.finished) return;
      const jIdx = lfv.played || 0;
      const d = getVfPairDraft(jIdx);
      if (d.pairs.length !== 5) return;
      const res = E().setLfvRoundPairings(jIdx, d.pairs.map(p => ({ a: p[0], b: p[1] })));
      if (res && res.error) { notify(res.error); return; }
      window._vfInlinePair = null;
      window._vfLfvJ = jIdx;
      notify(`Cruces de la J${jIdx + 1} confirmados. Ya puedes seguir avanzando.`);
      rerender();
      setTimeout(() => openVfPairsModal(jIdx), 120);
    },
    unconfirmVfPairs() {
      const lfv = E().state.lfv;
      if (!lfv || lfv.finished) return;
      const jIdx = lfv.played || 0;
      E().unconfirmLfvRound(jIdx);
      window._vfInlinePair = { round: jIdx, pairs: (lfv.rounds[jIdx] || []).map(m => [m.a, m.b]), sel: null };
      rerender();
    },
    openVfLineup() { openVfLineupModal(); },
    openVfPairs(jIdx) { openVfPairsModal(jIdx); },
    skipVfLineup() { if (typeof window._vfSkipLuFn === 'function') window._vfSkipLuFn(); },
    closeVfSocialModal() { _vfLuAnim = null; hideModal(); rerender(); },
    togglePreseasonJudge(id) {
      const ids = E().state.selectedJudgeIds;
      const i = ids.indexOf(id);
      if (i >= 0) {
        if (ids.length <= 1) { notify('Debe haber al menos 1 jurado activo.'); return; }
        ids.splice(i, 1);
      } else {
        if (ids.length >= 5) { notify('Ya tienes 5 jurados seleccionados. Quita uno para cambiarlo.'); return; }
        ids.push(id);
        E().purgeJudgesFromQualifiers();
        // Si ese MC estaba fichado en la LFV durante pretemporada, liberarlo automáticamente
        const jSet = E().getJudgeNamesSet();
        const lfv = E().state.lfv;
        if (lfv && E().state.phase === 'pre') {
          lfv.competitors = lfv.competitors.filter(cid => {
            const m = E().getMcById(cid);
            return !m || !jSet.has(String(m.name || '').trim().toLowerCase());
          });
        }
      }
      E().save();
      rerender();
    },
    setVfVenue(jIdx, city) { E().setLfvVenue(jIdx, city); rerender(); },
    randomVfVenue(jIdx) { E().randomLfvVenue(jIdx); rerender(); },
    randomAllVfVenues() { E().randomAllLfvVenues(); notify('📍 9 sedes venezolanas sorteadas.'); rerender(); },
    toggleLfvSign(mcId) {
      const res = E().toggleLfvSign(mcId);
      if (res && res.error) { notify(res.error); return; }
      if (isModalOpen()) openLfvDraftModal();
      else rerender();
    },
    keepPrevLfv() {
      const res = E().keepPrevLfvRoster();
      if (res && res.error) { notify(res.error); return; }
      notify('Plantilla anterior renovada (respetando ascendidos y descendidos).');
      if (isModalOpen()) openLfvDraftModal();
      else rerender();
    },
    releaseAllLfv() {
      const res = E().releaseAllLfv();
      if (res && res.error) { notify(res.error); return; }
      if (isModalOpen()) openLfvDraftModal();
      else rerender();
    },
    autofillLfv() {
      const res = E().autofillLfvRoster();
      if (res && res.error) { notify(res.error); return; }
      if (isModalOpen()) openLfvDraftModal();
      else rerender();
    },
    startVfSeason() {
      const res = E().confirmStartVfSeason();
      if (res && res.bankrupt) { showVfBankruptcy(); return; }
      if (res && res.error) { notify(res.error); return; }
      E().state.vfceoTab = 'inicio';
      E().save();
      notify(`🎬 ¡Comienza la Temporada ${E().state.year}!`);
      rerender();
      if (res.lu) setTimeout(openVfLineupModal, 140);
    },
    openNewGameScreen() { window._vfSelectedScope = E().state.gameScope || 'todas'; window._vfShowNewGameScreen = true; rerender(); },
    cancelNewGameScreen() { window._vfShowNewGameScreen = false; rerender(); },
    openLfvDraft() { openLfvDraftModal(); },
    confirmNewGame(scope, mode) {
      stopAutoSim(); stopCalAnim(); _autoSimResume = false;
      E().clearLiveShow();
      window._vfShowNewGameScreen = false;
      E().startNewVfGame(scope, null, mode);
      E().state.vfceoTab = 'inicio';
      E().save();
      notify(scope === 'observador' ? 'Modo Observador iniciado.' : 'Pretemporada lista: elige tus 2 Hosts, 3 DJs y 10 MCs de la VFL.');
      rerender();
    },
    openHardResetModal,
    confirmHardReset() {
      stopAutoSim(); stopCalAnim(); _autoSimResume = false;
      closeVfLfvShow();
      hideModal();
      E().hardResetAllProgress();
      if (typeof location !== 'undefined' && typeof location.reload === 'function') {
        location.reload();
      } else {
        rerender();
      }
    },
    openLfvShow(jIdx, replay) { openVfLfvShow(jIdx, replay); },
    lfvShowToggleX2() {
      if (!_vfLfvShow) return;
      _vfLfvShow.x2 = !_vfLfvShow.x2;
      _autoSimX2 = _vfLfvShow.x2;
      const b = document.getElementById('vfLfvX2');
      if (b) b.classList.toggle('on', _vfLfvShow.x2);
    },
    lfvShowSkipBattle() {
      if (!_vfLfvShow || _vfLfvShow.bn == null) return;
      _vfLfvShow.skipB = _vfLfvShow.bn;
      const b = document.getElementById('vfLfvSkipB'); if (b) b.style.display = 'none';
    },
    lfvShowSkip() {
      if (!_vfLfvShow) return;
      _vfLfvShow.tok++;
      _vfLfvShow.nextRes = null;
      renderVfLfvSummary();
    },
    lfvShowNext() {
      if (!_vfLfvShow) return;
      const r = _vfLfvShow.nextRes;
      _vfLfvShow.nextRes = null;
      vfLfvBottom('');
      if (r) r();
    },
    lfvShowReveal(n) { revealVfLfvViews(n); },
    lfvShowRevealAll() {
      if (!_vfLfvShow) return;
      const round = E().state.lfv.rounds[_vfLfvShow.jIdx] || [];
      round.forEach((_, n) => setTimeout(() => revealVfLfvViews(n), n * 160));
    },
    lfvShowMvp() { renderVfLfvMvp(); },
    closeLfvShow() { closeVfLfvShow(); },
    launchComedyShowmatch() {
      const res = E().startComedyShowmatch();
      if (res.error) { notify(res.error); return; }
      window._vfBattleModalOpen = false;
      rerender();
    },
    launchNocheInvitados(playLive) {
      const res = E().runNocheDeInvitados(!!playLive);
      if (res.error) { notify(res.error); return; }
      if (res.show) {
        window._vfBattleModalOpen = false;
        rerender();
        return;
      }
      showModal(`
        <div class="vf-ev-modal">
          <div class="vf-ev-tag">🌟 NOCHE DE INVITADOS · LOS DOS CAMINOS (2K)</div>
          <h2>Resultados Cartelera Triple</h2>
          <div class="news" style="text-align:left;">
            ${res.cards.map(c => `<div class="news-item"><span class="nd">${esc(c.label)}</span><span><b>${esc(c.a ? c.a.name : '')}</b> vs <b>${esc(c.b ? c.b.name : '')}</b>${c.winner ? ` · 🏆 Gana <b>${esc(c.winner.name)}</b> (${esc(c.verdict || '')})` : ''}</span></div>`).join('')}
          </div>
          <div class="vf-ev-metrics">
            <span class="vf-metric-pos">▶ ${res.totalViews.toLocaleString('es-ES')} vistas</span>
            <span class="vf-metric-pos">+${res.repGain} Reputación</span>
            <span class="vf-metric-pos">+10 Hype a participantes</span>
          </div>
          <button class="btn primary" style="width:100%;padding:11px;" onclick="VFCEO_UI.closeModal()">SEGUIR</button>
        </div>
      `, false);
      rerender();
    },
    clickVfCalEvent(key) {
      const ev = E().state.schedule.find(e => e.key === key);
      if (!ev) return;
      if (ev.isLfv && ev.played) { openVfLfvShow(ev.jornadaIdx, true); return; }
      if (ev.isRb && ev.played) { window._vfRbDetail = ev.rbCode || 've_intl'; E().state.vfceoTab = 'internacional'; rerender(); return; }
      if (ev.played) { window._vfViewingBracketKey = key; E().state.vfceoTab = key === 've_nacional' ? 'nacional' : 'ligas'; rerender(); return; }
      if (E().state.day >= ev.day) this.playScheduledVf(key);
      else notify(`${ev.name} — ${E().fmtDay(E().state.year, ev.day)}`);
    },
    viewVfBracket(key) { window._vfViewingBracketKey = key; rerender(); },
    playScheduledVf(key, closeM) {
      if (closeM) hideModal();
      const res = E().startScheduledVfEvent(key);
      if (res.error) { notify(res.error); return; }
      if (res.needSub || (res.lfvJornada && res.lfvJornada.needSub)) { openVfReplacementModal(); return; }
      if (res.lfvJornada) {
        if (res.lfvJornada.error) { notify(res.lfvJornada.error); return; }
        rerender();
        openVfLfvShow(res.lfvJornada.jornadaIdx, false);
        return;
      }
      window._vfBattleModalOpen = false;
      if (E().liveShow && (E().liveShow.size === 8 || E().liveShow.size === 16)) {
        openVfKoShow();
        return;
      }
      rerender();
    },
    launchSummerRematch() {
      const s = E().getMcByName('Summer'), r = E().getMcByName(E().state.summerState.pendingRematchRival);
      if (!s || !r) return;
      E().state.summerState.pendingRematchRival = null;
      const res = E().startExhibition2k([s, r]);
      if (res.error) { notify(res.error); return; }
      rerender();
    },
    toggleJudge(id) { this.togglePreseasonJudge(id); },
    toggleJudgePassive(id) {
      const j = E().state.judgesPool.find(x => x.id === id);
      if (j && j.pasiva) { j.pasiva.activa = !j.pasiva.activa; E().save(); rerender(); }
    },
    toggleAutoX2() { _autoSimX2 = !_autoSimX2; if (_autoSimTimer) startAutoSim(); else rerender(); },
    pauseAutoSim() { stopAutoSim(); _autoSimResume = false; rerender(); },
    viralSeguir() { hideModal(); setTimeout(maybeShowPendingModal, 150); },
    liveNextStep() { stopAutoSim(); _autoSimResume = false; E().playLiveStep(); rerender(); setTimeout(maybeShowPendingModal, 120); },
    liveSkipBattle() { stopAutoSim(); _autoSimResume = false; E().skipCurrentBattle(); rerender(); setTimeout(maybeShowPendingModal, 120); },
    liveSkipAll() { startAutoSim(); },
    liveSkipInstant() { stopAutoSim(); _autoSimResume = false; E().skipWholeTournament(); rerender(); setTimeout(maybeShowPendingModal, 120); },
    closeLiveShow() {
      stopAutoSim();
      _autoSimResume = false;
      const kind = E().liveShow ? String(E().liveShow.kind || '') : '';
      const wasIntl = kind === 've_intl' || kind === 've_fms_intl' || kind.startsWith('ve_rb_nat_');
      const was2k = kind === 've_2k';
      const celebrating = celebrateIntlChampion(E().liveShow);
      E().clearLiveShow();
      window._vfBattleModalOpen = false;
      // Mantener el calendario siempre sincronizado al regresar limpiamente a INICIO, LIGAS o INTERNACIONAL
      E().state.calMonth = E().monthOf(E().state.year, E().state.day);
      if (wasIntl) E().state.vfceoTab = 'internacional';
      else if (was2k) E().state.vfceoTab = 'ligas';
      else if (E().state.vfceoTab !== 'calendario') E().state.vfceoTab = 'inicio';
      E().save();
      rerender();
      if (!celebrating) setTimeout(maybeShowPendingModal, 120);
    },
    closeVfCelebration() {
      const root = document.getElementById('celeb');
      if (root) root.innerHTML = '';
      document.documentElement.classList.remove('cel-open');
      const c = _vfChampThread;
      _vfChampThread = null;
      if (!c) { setTimeout(maybeShowPendingModal, 120); return; }
      showModal(`<h3><span class="lu-xlogo">𝕏</span> Tendencias · ${esc(c.title)}</h3>
        <div class="lu-feed" style="max-height:60vh;overflow-y:auto;">${E().buildVfChampionTweets(c.mcId, c.liga).map(vfTweetHtml).join('')}</div>
        <div class="modal-actions"><button class="btn primary" onclick="VFCEO_UI.viralSeguir()">Seguir</button></div>`, false);
    }
  };

  // Bienvenida del juego base con los dos creadores; el juego la llama 350 ms después de cargar
  window.showCreator = function () {
    const medsterImg = (typeof EXTRA_IMG !== 'undefined' && EXTRA_IMG.creator) || '';
    showModal(`<div class="creator">
      ${medsterImg ? `<img class="creator-img" src="${medsterImg}" alt="Perfil de X de Medster">` : ''}
      <div class="vf-creator-card">
        <div class="vf-creator-banner"></div>
        <img class="vf-creator-avatar" src="src/mods/vfceo/assets/creador-yero.jpg" alt="Foto de perfil de yeromnipotente">
        <b>yeromnipotente</b>
        <span>@yeroomnipotente</span>
      </div>
      <h3 style="margin:14px 0 6px">VFCEO · un mod de FMS CEO</h3>
      <p><b>Medster</b> (<a href="https://x.com/MedsterRM" target="_blank" rel="noopener">@MedsterRM</a>) es el creador de FMS CEO, el juego original.</p>
      <p>Yo soy <b>yeromnipotente</b> (<a href="https://x.com/yeroomnipotente" target="_blank" rel="noopener">@yeroomnipotente</a>), el creador del mod VFCEO, hecho con el permiso de Medster.</p>
      <p>Por y para fans del freestyle, gratuito y sin ánimo de lucro.</p></div>
      <div class="modal-actions">
        <a class="btn" href="https://x.com/MedsterRM" target="_blank" rel="noopener">@MedsterRM</a>
        <a class="btn" href="https://x.com/yeroomnipotente" target="_blank" rel="noopener">@yeroomnipotente</a>
        <button class="btn primary" onclick="VFCEO_UI.closeModal()">Jugar</button>
      </div>`);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { installUiHooks(); installSilentKeyListener(); });
  } else {
    installUiHooks();
    installSilentKeyListener();
  }
})();
