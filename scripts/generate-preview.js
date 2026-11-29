// Generates docs/preview.svg and docs/preview-light.svg from the real card renderer.
// Run: node scripts/generate-preview.js
const fs = require('fs');
const path = require('path');
global.HTMLElement = class {};
global.customElements = { get: () => true };
global.window = {};
console.info = () => {};
const { layout, buildSvg } = require('../dist/electrical-panel-card.js');

const cfg = {
  title: 'ELECTRICAL PANEL', columns: 5,
  rows: [
    { label: 'Main · Kitchen', modules: [
      { model: 'rcd2', name: 'Main RCD', amps: 40, sensitivity: 30, voltage: 230, voltage_sensor: 's', current_sensor: 's', temp_sensor: 's', leak_sensor: 's' },
      { model: 'mcb1', name: 'Kitchen sockets', curve: 'C', amps: 16, voltage: 230, voltage_sensor: 's', current_sensor: 's', leak_sensor: 's' },
      { model: 'mcb1', name: 'Kitchen lights', curve: 'B', amps: 10, voltage: 230 },
      { model: 'mcb1', name: 'Oven', curve: 'C', amps: 20, voltage: 230, temp_sensor: 's', fault_sensor: 's' } ] },
    { label: 'Living room', modules: [
      { model: 'mcb1', name: 'Sockets', curve: 'C', amps: 16, voltage: 230 },
      { model: 'mcb1', name: 'Lights', curve: 'B', amps: 10, voltage: 230 },
      { model: 'mcb1', name: 'TV & media', curve: 'C', amps: 10, voltage: 230 },
      { model: 'mcb2', name: 'Heat pump', curve: 'C', amps: 25, voltage: 230, voltage_sensor: 's', current_sensor: 's' } ] },
    { label: 'EV · Services', modules: [
      { model: 'rcd2', name: 'EV charger', amps: 40, sensitivity: 30, voltage: 230 },
      { model: 'mcb1', name: 'Garage', curve: 'B', amps: 10, voltage: 230 },
      { model: 'mcb1', name: 'Gate', curve: 'B', amps: 10, voltage: 230 } ] },
  ],
};
// sample live values by module name: { st, w, v, a, t, leak, fault }
const SAMPLE = {
  'Main RCD': { st: 'on', w: 1580, v: 231, a: 6.8, t: 38.5, leak: 4.2 },
  'Kitchen sockets': { st: 'on', w: 1150, v: 230, a: 5.0, leak: 1.1 },
  'Kitchen lights': { st: 'on', w: 62 },
  'Oven': { st: 'on', w: 3100, t: 71.0, fault: 'OVERLOAD' },
  'Sockets': { st: 'on', w: 240 }, 'Lights': { st: 'off', w: 0 }, 'TV & media': { st: 'on', w: 118 },
  'Heat pump': { st: 'on', w: 3340, v: 229, a: 14.6 },
  'EV charger': { st: 'on', w: 7400 }, 'Garage': { st: 'on', w: 14 }, 'Gate': { st: 'off', w: 0 },
};
const COL = { on: '#35e07a', off: '#ff4d4d', warn: '#ffc53d', bad: '#ff4d4d', fault: '#ff5a1f' };

function render(theme, file) {
  const L = layout(Object.assign({}, cfg, { theme }), 'en');
  let svg = buildSvg(L, 'p');
  const parts = svg.split('<g data-i="');
  const head = parts.shift();
  const out = parts.map((p) => {
    const idx = parseInt(p, 10);
    const m = L.mods[idx];
    const S = SAMPLE[m.name] || { st: 'on', w: 0 };
    const c = S.st === 'on' ? COL.on : COL.off;
    p = p.replace('translateY(14px)', `translateY(${S.st === 'on' ? 0 : 28}px)`);
    p = p.split('fill="#777777"').join(`fill="${c}"`);
    const pct = Math.min(1, S.w / m._max);
    let col = S.st === 'off' ? COL.off : (S.w >= m._red ? COL.bad : S.w >= m._yel ? COL.warn : COL.on);
    let txt = S.st === 'off' ? 'OFF' : (S.w >= 1000 ? (S.w / 1000).toFixed(2) + ' kW' : S.w + ' W');
    if (S.fault) { txt = S.fault; col = COL.fault; }
    p = p.replace(/(class="lcdt"[^>]*fill=")[^"]*(">)--/, `$1${col}$2${txt}`);
    p = p.replace(/(class="lcdb"[^>]*width=")0("[^>]*fill=")[^"]*("[^>]*data-maxw="([\d.]+)")/, (all, a1, a2, a3, mw) => `${a1}${(pct * parseFloat(mw)).toFixed(1)}${a2}${col}${a3}`);
    p = p.replace('<tspan class="lv"></tspan><tspan class="lc"></tspan>',
      `<tspan class="lv" fill="#7fd4ff">${S.v ? S.v + 'V' : ''}</tspan><tspan class="lc" fill="#8dffaa" dx="${S.v && S.a ? 8 : 0}">${S.a ? S.a + 'A' : ''}</tspan>`);
    const tTxt = S.t !== undefined ? S.t.toFixed(1) + '°C' : '';
    const tCol = S.t >= 80 ? COL.bad : S.t >= 60 ? COL.warn : '#ffb27f';
    const lTxt = S.leak !== undefined ? (S.leak < 10 ? S.leak.toFixed(1) : Math.round(S.leak)) + 'mA' : '';
    const lCol = S.leak >= m._lred ? COL.bad : S.leak >= m._lyel ? COL.warn : '#c9a0ff';
    p = p.replace('<tspan class="ltt" fill="#ffb27f"></tspan><tspan class="ll"></tspan>',
      `<tspan class="ltt" fill="${tCol}">${tTxt}</tspan><tspan class="ll" fill="${lCol}" dx="${tTxt && lTxt ? 8 : 0}">${lTxt}</tspan>`);
    if (S.fault) {
      p = p.replace(/(class="body"[^>]*fill="url\(#)mod(p\)")/, '$1fault$2');
      p = p.replace('<g class="flt" style="display:none">', '<g class="flt" style="">');
    }
    return '<g data-i="' + p;
  });
  svg = head + out.join('');
  svg = svg.replace('style="width:100%;height:auto;display:block;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent"', '');
  fs.writeFileSync(path.join(__dirname, '..', 'docs', file), svg);
  console.log('wrote docs/' + file);
}
render('dark', 'preview.svg');
render('light', 'preview-light.svg');
