(() => {
  // Arc geometry: 270° gauge, gap at bottom
  const R = 32, CX = 40, CY = 40;
  const CIRC = 2 * Math.PI * R;
  const ARC_LEN = CIRC * 0.75;
  const toRad = d => d * Math.PI / 180;
  const pt = a => [(CX + R * Math.cos(toRad(a))).toFixed(2), (CY + R * Math.sin(toRad(a))).toFixed(2)];
  const [sx, sy] = pt(135);
  const [ex, ey] = pt(45);
  const TRACK = `M ${sx} ${sy} A ${R} ${R} 0 1 1 ${ex} ${ey}`;

  const GOOD  = '#4caf50';
  const WARN  = '#ff9800';
  const BAD   = '#f44336';
  const MUTED = 'var(--secondary-text-color, #888)';

  function arcColor(v, lo, hi) {
    if (v === null) return MUTED;
    if (v < lo || v > hi) return BAD;
    const m = (hi - lo) * 0.15;
    if (v < lo + m || v > hi - m) return WARN;
    return GOOD;
  }

  function batteryIcon(pct) {
    if (pct === null) return 'mdi:battery-unknown';
    if (pct <=  5)   return 'mdi:battery-alert';
    if (pct <= 15)   return 'mdi:battery-10';
    if (pct <= 25)   return 'mdi:battery-20';
    if (pct <= 35)   return 'mdi:battery-30';
    if (pct <= 45)   return 'mdi:battery-40';
    if (pct <= 55)   return 'mdi:battery-50';
    if (pct <= 65)   return 'mdi:battery-60';
    if (pct <= 75)   return 'mdi:battery-70';
    if (pct <= 85)   return 'mdi:battery-80';
    if (pct <= 95)   return 'mdi:battery-90';
    return 'mdi:battery';
  }

  function batteryColor(pct) {
    if (pct === null) return MUTED;
    if (pct <= 15) return BAD;
    if (pct <= 30) return WARN;
    return MUTED;
  }

  function problemActive(state, entityId) {
    if (!state || state === 'unavailable' || state === 'unknown') return false;
    if (entityId?.startsWith('binary_sensor.')) return state === 'on';
    return !['ok', 'off', 'normal', 'clear', 'idle', 'good', 'none', 'false'].includes(state.toLowerCase());
  }

  const CSS = `
    :host { display: block; }
    * { box-sizing: border-box; }

    @keyframes drip {
      0%, 100% { transform: translateY(0); opacity: 1; }
      50%       { transform: translateY(3px); opacity: .6; }
    }

    .card {
      position: relative;
      background: var(--ha-card-background, var(--card-background-color, #fff));
      border-radius: var(--ha-card-border-radius, 16px);
      box-shadow: var(--ha-card-box-shadow, 0 2px 8px rgba(0,0,0,.12));
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
      display: flex;
      flex-direction: row;
      align-items: center;
      padding: 14px 16px;
      gap: 12px;
      transition: box-shadow .3s;
    }
    .card.needs-water {
      box-shadow: var(--ha-card-box-shadow, 0 2px 8px rgba(0,0,0,.12)),
                  inset 4px 0 0 #2196f3;
    }

    /* ── identity (left) ── */
    .identity {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      flex-shrink: 0;
      min-width: 58px;
    }
    .avatar {
      width: 52px; height: 52px;
      border-radius: 50%;
      object-fit: cover;
      border: 1.5px solid var(--divider-color, rgba(128,128,128,.2));
    }
    .avatar-icon {
      width: 52px; height: 52px;
      border-radius: 50%;
      background: var(--secondary-background-color, rgba(128,128,128,.1));
      display: flex; align-items: center; justify-content: center;
      font-size: 26px;
      user-select: none;
    }
    .name {
      font-size: .9em;
      font-weight: 600;
      color: var(--primary-text-color, #333);
      text-align: center;
      max-width: 64px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .battery {
      position: absolute;
      top: 8px;
      left: 10px;
      display: flex;
      align-items: center;
      gap: 1px;
      color: var(--bat-color);
      cursor: pointer;
    }
    .battery ha-icon { --mdc-icon-size: 13px; }
    .bat-pct { font-size: .68em; font-weight: 500; line-height: 1; }

    .problem-badge {
      display: flex;
      align-items: center;
      gap: 3px;
      color: #2196f3;
      font-size: .72em;
      font-weight: 600;
    }
    .problem-badge ha-icon {
      --mdc-icon-size: 13px;
      animation: drip 1.4s ease-in-out infinite;
    }

    /* ── divider ── */
    .vsep {
      width: 1px;
      align-self: stretch;
      background: var(--divider-color, rgba(128,128,128,.15));
      flex-shrink: 0;
      margin: 4px 0;
    }

    /* ── moisture gauge (center) ── */
    .moisture {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1px;
      flex: 1;
      cursor: pointer;
      border-radius: 10px;
      padding: 4px 6px;
      transition: background .2s;
    }
    .moisture:hover {
      background: var(--secondary-background-color, rgba(128,128,128,.07));
    }
    .gauge-svg { width: 100%; max-width: 88px; height: auto; overflow: visible; }
    .g-val { font-size: 14px; font-weight: 700; }
    .m-label {
      font-size: .72em;
      color: var(--secondary-text-color, #888);
      text-transform: uppercase;
      letter-spacing: .6px;
      font-weight: 500;
    }

    /* ── secondary stats (right) ── */
    .secondary {
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex-shrink: 0;
    }
    .stat {
      display: flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      border-radius: 6px;
      padding: 2px 5px;
      transition: background .2s;
    }
    .stat:hover {
      background: var(--secondary-background-color, rgba(128,128,128,.07));
    }
    .stat ha-icon { --mdc-icon-size: 16px; color: ${MUTED}; }
    .stat-val {
      font-size: .92em;
      font-weight: 600;
      min-width: 38px;
      color: var(--primary-text-color, #333);
    }
  `;

  class PlantCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    static getStubConfig() {
      return {
        name: 'Monstera',
        icon: '🌿',
        moisture_entity: 'sensor.plant_moisture',
        temperature_entity: 'sensor.plant_temperature',
        humidity_entity: 'sensor.plant_humidity',
      };
    }

    setConfig(config) {
      if (!config) throw new Error('plant-card: invalid config');
      this._config = config;
      this._render();
    }

    set hass(hass) {
      this._hass = hass;
      this._render();
    }

    static getConfigElement() {
      return document.createElement('plant-card-editor');
    }

    getCardSize() { return 2; }

    _val(id) {
      if (!id || !this._hass?.states[id]) return null;
      const v = parseFloat(this._hass.states[id].state);
      return isNaN(v) ? null : v;
    }

    _unit(id) {
      return this._hass?.states[id]?.attributes?.unit_of_measurement ?? '';
    }

    _state(id) {
      return this._hass?.states[id]?.state ?? null;
    }

    _render() {
      if (!this._config) return;
      const c = this._config;

      const moist = this._val(c.moisture_entity);
      const temp  = this._val(c.temperature_entity);
      const hum   = this._val(c.humidity_entity);

      const mLo = c.moisture_min ?? 20,  mHi = c.moisture_max ?? 80;
      const tUnit = this._unit(c.temperature_entity) || '°C';

      const mPct   = Math.min(1, Math.max(0, moist !== null ? moist / 100 : 0));

      const mColor = arcColor(moist, mLo, mHi);

      const mOffset = (ARC_LEN * (1 - mPct)).toFixed(2);
      const mDisplay = moist !== null ? `${Math.round(moist)}%` : '—';
      const tDisplay = temp  !== null ? `${Math.round(temp)}${tUnit}` : '—';
      const hDisplay = hum   !== null ? `${Math.round(hum)}%` : '—';

      // battery
      const batVal   = this._val(c.battery_entity);
      const batColor = batteryColor(batVal);

      // problem
      const showProblem = c.problem_test === true || problemActive(this._state(c.problem_entity), c.problem_entity);

      this.shadowRoot.innerHTML = `
        <style>${CSS}</style>
        <div class="card${showProblem ? ' needs-water' : ''}">

          <!-- battery: absolute top-left -->
          ${c.battery_entity ? `
            <div class="battery" style="--bat-color:${batColor}" data-entity="${c.battery_entity}">
              <ha-icon icon="${batteryIcon(batVal)}"></ha-icon>
              ${batVal !== null ? `<span class="bat-pct">${Math.round(batVal)}%</span>` : ''}
            </div>` : ''}

          <!-- identity -->
          <div class="identity">
            ${c.image
              ? `<img class="avatar" src="${c.image}" alt="${c.name}">`
              : `<div class="avatar-icon">${c.icon ?? '🌿'}</div>`}
            <span class="name">${c.name ?? 'My Plant'}</span>
            ${showProblem ? `<div class="problem-badge"><ha-icon icon="mdi:water"></ha-icon><span>${c.problem_label ?? 'Needs water'}</span></div>` : ''}
          </div>

          <div class="vsep"></div>

          <!-- moisture gauge -->
          <div class="moisture" data-entity="${c.moisture_entity || ''}">
            <svg class="gauge-svg" viewBox="0 0 80 80" aria-label="Moisture: ${mDisplay}">
              <path d="${TRACK}" fill="none"
                stroke="var(--divider-color, rgba(128,128,128,.2))"
                stroke-width="6" stroke-linecap="round"/>
              <path d="${TRACK}" fill="none"
                stroke="${mColor}" stroke-width="6" stroke-linecap="round"
                stroke-dasharray="${ARC_LEN.toFixed(2)} ${CIRC.toFixed(2)}"
                style="stroke-dashoffset:${mOffset};transition:stroke-dashoffset .7s cubic-bezier(.4,0,.2,1)"/>
              <text x="40" y="40" text-anchor="middle" dominant-baseline="middle"
                fill="${mColor}" class="g-val">${mDisplay}</text>
            </svg>
            <span class="m-label">Moisture</span>
          </div>

          <div class="vsep"></div>

          <!-- secondary stats -->
          <div class="secondary">
            <div class="stat" data-entity="${c.temperature_entity || ''}">
              <ha-icon icon="mdi:thermometer"></ha-icon>
              <span class="stat-val">${tDisplay}</span>
            </div>
            <div class="stat" data-entity="${c.humidity_entity || ''}">
              <ha-icon icon="mdi:water-percent"></ha-icon>
              <span class="stat-val">${hDisplay}</span>
            </div>
          </div>

        </div>`;

      this.shadowRoot.querySelectorAll('[data-entity]').forEach(el => {
        const id = el.dataset.entity;
        if (!id) return;
        el.addEventListener('click', () => {
          this.dispatchEvent(new CustomEvent('hass-more-info', {
            bubbles: true, composed: true, detail: { entityId: id },
          }));
        });
      });
    }
  }

  // ─── Visual editor ───────────────────────────────────────────────────────────
  // Uses ha-form + selector schema — the modern HA-recommended approach.
  // ha-form owns the hass binding and entity picker rendering internally.
  const EDITOR_SCHEMA = [
    { name: 'name',               label: 'Name',                     selector: { text: {} } },
    { name: 'icon',               label: 'Icon (emoji)',              selector: { text: {} } },
    { name: 'image',              label: 'Image URL (optional)',      selector: { text: {} } },
    { name: 'moisture_entity',    label: 'Moisture entity',           selector: { entity: {} } },
    { name: 'temperature_entity', label: 'Temperature entity',        selector: { entity: {} } },
    { name: 'humidity_entity',    label: 'Humidity entity',           selector: { entity: {} } },
    { name: 'battery_entity',     label: 'Battery entity (optional)', selector: { entity: {} } },
    { name: 'problem_entity',     label: 'Problem sensor (optional)', selector: { entity: {} } },
    { name: 'problem_label',      label: 'Alert label',               selector: { text: {} } },
  ];

  class PlantCardEditor extends HTMLElement {
    setConfig(config) {
      this._config = { ...config };
      this._sync();
    }

    set hass(hass) {
      this._hass = hass;
      this._sync();
    }

    _sync() {
      if (!this._config) return;

      if (!this._form) {
        this._form = document.createElement('ha-form');
        this._form.schema = EDITOR_SCHEMA;
        this._form.computeLabel = s => s.label ?? s.name;
        this._form.addEventListener('value-changed', e => {
          this.dispatchEvent(new CustomEvent('config-changed', {
            detail: { config: e.detail.value },
            bubbles: true,
            composed: true,
          }));
        });
        this.appendChild(this._form);
      }

      if (this._hass) this._form.hass = this._hass;
      this._form.data = this._config;
    }
  }

  customElements.define('plant-card-editor', PlantCardEditor);
  customElements.define('plant-card', PlantCard);
  window.customCards = window.customCards ?? [];
  window.customCards.push({
    type: 'plant-card',
    name: 'Plant Card',
    description: 'Compact single-row plant sensor card',
    preview: true,
  });
})();
