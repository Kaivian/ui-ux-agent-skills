// Each study is a flat SVG. The projection is computed once during the site build.
const tau = Math.PI * 2;
const number = value => Number(value.toFixed(3));
const series = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

function plane(origin, horizontal, vertical) {
  return 'matrix(' + [...horizontal, ...vertical, ...origin].map(number).join(' ') + ')';
}

// The radial sheets turn through a half twist. Paint from back to front so the
// silhouette and the hole stay legible at both poster and thumbnail sizes.
function radialStudy() {
  const sheets = Array.from({ length: 96 }, (_, i) => {
    const angle = i * tau / 96;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const twist = angle / 2 + 0.2;
    const x = Math.cos(twist);
    const y = Math.sin(twist);
    const matrix = plane([118 * c, 84 * s], [c * x, 0.71 * s * x - 0.7 * y],
      [-c * y, -0.71 * s * y - 0.7 * x]);
    const light = Math.round(58 + 14 * Math.cos(angle + 1.7));
    return { depth: s, svg: `<use href="#leaf" transform="${matrix}" color="hsl(19 92% ${light}%)"/>` };
  });
  sheets.sort((a, b) => a.depth - b.depth);
  return `<defs><g id="leaf"><rect x="-45" y="-39" width="90" height="78" rx="11" fill="currentColor" stroke="#67311c" stroke-width="1.1"/>
      <rect x="-43" y="-37" width="86" height="74" rx="10" fill="none" stroke="#ffcb98" stroke-opacity=".6" stroke-width=".9"/></g></defs>
    <g transform="rotate(-22)"><path fill="#78371d" fill-rule="evenodd" d="M-146 0a146 105 0 1 0 292 0a146 105 0 1 0-292 0M-92 0a92 66 0 1 0 184 0a92 66 0 1 0-184 0"/>
      ${sheets.map(sheet => sheet.svg).join('')}</g>`;
}

function componentStudy() {
  const grid = series(5, i => `<path d="M${-64 + i * 30} -49v98"/>`);
  return `<defs><rect id="tile" x="-97" y="-66" width="194" height="132" rx="12"/></defs>
    ${series(4, i => `<g transform="${plane([0, 65 - i * 43], [1, 0.32], [-0.66, 0.52])}" stroke="#303b6e" stroke-width="2">
      <use href="#tile" y="9" fill="#555e9a"/><use href="#tile" fill="${['#8d91c4', '#a5abe0', '#b6bdf1', '#d2d8ff'][i]}"/>
      ${i === 3 ? '<rect x="-81" y="-49" width="57" height="98" rx="5" fill="#888ed3"/><rect x="-10" y="-48" width="85" height="13" rx="3" fill="#515b9d"/><path d="M-10 -17h83M-10 -3h62" fill="none"/><rect x="-10" y="22" width="54" height="23" rx="4" fill="#858bd0"/>' : grid}
    </g>`)}`;
}

function layoutStudy() {
  return `<g transform="matrix(1 .19 -.45 .77 13 0)" stroke="#315965" stroke-width="2">
    ${series(4, row => series(5, col => {
      const x = -117 + col * 48, y = -94 + row * 48;
      const lift = (col > 1 && row < 2) ? 16 : 4;
      return `<g transform="translate(${x} ${y})"><path d="M0 0h42v42H0z" fill="#6197a5"/><path d="m42 42 5 -${lift}V-${lift}l-5 ${lift}z" fill="#4e7884"/><path d="M0 0l5 -${lift}h42l-5 ${lift}z" fill="#e4f6f5"/><path d="M5 -${lift}h42v42H5z" fill="${lift > 4 ? '#94d7d9' : '#b6e1e3'}"/></g>`;
    }))}
  </g>`;
}

function dataTableStudy() {
  const rows = [108, 82, 57, 34].map((width, i) =>
    `<g transform="translate(0 ${-44 + i * 32})"><path d="M-104 22h208" stroke="#87a7b6"/>
      <rect x="-94" width="44" height="8" rx="2" fill="#486b7c"/>
      <rect x="-28" width="${width}" height="10" rx="2" fill="#497f9a"/></g>`).join('');
  return `<g transform="matrix(.99 .16 -.36 .90 0 0)">
    <rect x="-125" y="-101" width="250" height="206" rx="10" fill="#7096a9" stroke="#34576b" stroke-width="2"/>
    <rect x="-125" y="-108" width="250" height="206" rx="10" fill="#def0f7" stroke="#34576b" stroke-width="2"/>
    <path d="M-108 -67h216M-42 -85V82" fill="none" stroke="#7193a4" stroke-width="2"/>
    <path d="M-93 -84h37m28 0h58" stroke="#34576b" stroke-width="6"/>${rows}</g>`;
}

function accessibilityStudy() {
  const rings = series(5, i => {
    const r = 107 - i * 17;
    return `<circle r="${r}" fill="none" stroke="${i % 2 ? '#e7efbd' : '#829752'}" stroke-width="10"/><circle r="${r + 5}" fill="none" stroke="#35472e"/>`;
  });
  return `<g transform="rotate(-20) scale(1 .84)" stroke-linejoin="round">
    <circle cy="8" r="114" fill="#556c3d"/><circle r="112" fill="#aec18c" stroke="#35472e" stroke-width="2"/>
    ${rings}<path d="m-19 0 13 14 28 -33" fill="none" stroke="#35472e" stroke-width="9"/>
    <path d="M-130 -62v-55h58m144 0h58v55m0 124v55H72m-144 0h-58V62" fill="none" stroke="#839e5d" stroke-width="4"/>
  </g>`;
}

function motionStudy() {
  return series(30, i => {
    const x = -144 + i * 2.8, y = 14 + i * 2.7;
    return `<path d="M${number(x)} ${number(y)}c70 7 69 -128 132 -121s36 126 99 106v7c-65 20 -48 -101 -100 -103s-63 124 -131 119z"
      fill="hsl(275 45% ${number(72 + 10 * Math.sin(i / 8))}%)" stroke="#4e355c" stroke-width="1.2"/>`;
  });
}

function auditStudy() {
  return `<g transform="matrix(.98 .26 -.44 .78 4 -4)" stroke="#644c28" stroke-width="2">
    <rect x="-102" y="-92" width="190" height="194" rx="9" fill="#ba8b49"/>
    <rect x="-96" y="-100" width="190" height="194" rx="9" fill="#ffdda2"/>
    ${series(4, i => `<g transform="translate(-76 ${-73 + i * 39})"><rect width="22" height="22" rx="4" fill="#f0c176"/><path d="m5 11 5 5 9 -11M42 5h81M42 16h55" fill="none"/></g>`)}
  </g><g transform="translate(62 24) rotate(-28)" stroke="#604522">
    <path d="M-5 39h10l4 59q-9 10 -18 0z" fill="#cf9c50" stroke-width="3"/>
    <circle r="48" fill="#d5a65b" stroke-width="3"/><circle r="38" fill="#ffe5b4" stroke-width="2"/>
    <path d="m-16 0 11 12 23 -25" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

function formsStudy() {
  return `<g transform="matrix(.98 .2 -.4 .82 0 0)" stroke="#4c3e68" stroke-width="2">
    <rect x="-106" y="-92" width="212" height="184" rx="11" fill="#7f6da3"/>
    <rect x="-100" y="-100" width="212" height="184" rx="11" fill="#eae4f7"/>
    <circle cx="-64" cy="-68" r="10" fill="#6b5696"/><circle cx="-18" cy="-68" r="10" fill="#b9aed6"/><circle cx="28" cy="-68" r="10" fill="#b9aed6"/>
    <path d="M-54 -68h26M-8 -68h26" stroke="#7c68a6"/>
    <rect x="-74" y="-36" width="158" height="26" rx="5" fill="#ffffff"/>
    <rect x="-74" y="4" width="158" height="26" rx="5" fill="#ffffff"/>
    <rect x="-74" y="46" width="84" height="24" rx="6" fill="#6b5696"/>
  </g>`;
}

function navigationStudy() {
  return `<g transform="matrix(.98 .18 -.38 .86 0 0)" stroke="#2c5350" stroke-width="2">
    <rect x="-116" y="-92" width="232" height="184" rx="11" fill="#5e8c87"/>
    <rect x="-110" y="-100" width="232" height="184" rx="11" fill="#d8efec"/>
    <rect x="-92" y="-82" width="56" height="148" rx="6" fill="#9bc7c1"/>
    <rect x="-80" y="-64" width="32" height="10" rx="3" fill="#2c5350"/>
    <rect x="-80" y="-44" width="32" height="10" rx="3" fill="#5e8c87"/>
    <rect x="-80" y="-24" width="32" height="10" rx="3" fill="#5e8c87"/>
    <rect x="-22" y="-82" width="126" height="28" rx="6" fill="#ffffff"/>
    <rect x="-22" y="-40" width="126" height="106" rx="6" fill="#bce0db"/>
  </g>`;
}

function uxWritingStudy() {
  return `<g transform="matrix(.99 .16 -.35 .88 0 0)" stroke="#6a3e28" stroke-width="2">
    <rect x="-112" y="-86" width="224" height="172" rx="12" fill="#b36d4b"/>
    <rect x="-106" y="-94" width="224" height="172" rx="12" fill="#fae5d8"/>
    <rect x="-82" y="-66" width="108" height="18" rx="4" fill="#d98c68"/>
    <path d="M-82 -30h168M-82 -10h140M-82 10h152" stroke="#854f34" stroke-width="5" stroke-linecap="round"/>
    <rect x="-82" y="32" width="76" height="24" rx="6" fill="#854f34"/>
  </g>`;
}

function aiPatternsStudy() {
  return `<g transform="matrix(.98 .19 -.39 .84 0 0)" stroke="#334c6b" stroke-width="2">
    <rect x="-110" y="-92" width="220" height="184" rx="12" fill="#5c7fa6"/>
    <rect x="-104" y="-100" width="220" height="184" rx="12" fill="#dde9f7"/>
    <rect x="-78" y="-76" width="132" height="38" rx="8" fill="#ffffff"/>
    <rect x="-42" y="-24" width="140" height="58" rx="8" fill="#adc6e4"/>
    <path d="M-24 -4h96M-24 12h74" stroke="#334c6b" stroke-width="4" stroke-linecap="round"/>
    <rect x="-78" y="48" width="176" height="22" rx="6" fill="#6f93bc"/>
  </g>`;
}

function handoffStudy() {
  return `<g transform="matrix(.98 .18 -.38 .85 0 0)" stroke="#2b4f41" stroke-width="2">
    <rect x="-118" y="-86" width="112" height="172" rx="10" fill="#70a38e"/>
    <rect x="-112" y="-94" width="112" height="172" rx="10" fill="#dcf2e9"/>
    <rect x="-92" y="-70" width="72" height="44" rx="5" fill="#9fd1bd"/>
    <path d="M-92 -4h72M-92 14h52M-92 42h44" stroke="#2b4f41" stroke-width="4" stroke-linecap="round"/>
    <path d="M6 -8h22m-8-8 8 8-8 8" fill="none" stroke="#2b4f41" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="36" y="-86" width="90" height="172" rx="10" fill="#5b8b78"/>
    <rect x="42" y="-94" width="90" height="172" rx="10" fill="#ffffff"/>
    <path d="M58 -60h56M58 -36h44M58 -12h52" stroke="#2b4f41" stroke-width="4" stroke-linecap="round"/>
    <rect x="58" y="20" width="56" height="28" rx="5" fill="#70a38e"/>
  </g>`;
}

function defaultStudy() {
  return `<g transform="matrix(.98 .2 -.4 .82 0 0)" stroke="#3e4959" stroke-width="2">
    <rect x="-108" y="-86" width="216" height="172" rx="12" fill="#8898ae"/>
    <rect x="-102" y="-94" width="216" height="172" rx="12" fill="#dce6f2"/>
    <rect x="-78" y="-68" width="168" height="32" rx="6" fill="#adc0d6"/>
    <rect x="-78" y="-20" width="96" height="72" rx="6" fill="#c3d3e6"/>
    <rect x="30" y="-20" width="60" height="72" rx="6" fill="#9fb4ce"/>
  </g>`;
}

const drawings = {
  'design-system': radialStudy, components: componentStudy, layout: layoutStudy,
  accessibility: accessibilityStudy, motion: motionStudy, 'ux-audit': auditStudy, 'data-views': dataTableStudy,
  forms: formsStudy, navigation: navigationStudy, 'ux-writing': uxWritingStudy, 'ai-patterns': aiPatternsStudy,
  handoff: handoffStudy,
};

export function studySvg(category) {
  const draw = drawings[category] || defaultStudy;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -148 400 296">${draw()}</svg>\n`;
}
