const $ = id => document.getElementById(id);
const byId = Object.fromEntries(SCREENS.map(s => [s.id, s]));
const COMPS = COMPONENTS.flatMap(([group, l]) => l.map(([no, name, cls, use, spec, rule]) => ({ no, name, cls, use, spec, rule, group })));
const byNo = Object.fromEntries(COMPS.map(c => [c.no, c]));
const HEX = Object.fromEntries(COLORS.map(c => [c[0], c]));
const link = t => t.replace(/JR-[A-Z]{2}-\d{3}/g, id => byId[id] ? `<a class="id" href="#${id}">${id}</a>` : id);
const tags = ev => ev.split(' ').filter(Boolean).map(e => `<code>${e}</code>`).join(' ');
const short = n => n.replace(/\(.*/, '');
const press = (box, b) => [...box.children].forEach(x => x.setAttribute('aria-pressed', x === b));
// 글 속의 컬러 토큰과 색상값 앞에 견본을 붙인다
const tok = t => t.replace(/--[a-z][a-z\d-]*|#[\dA-F]{6}/g, m => { const c = HEX[m] || (m[0] === '#' && [m, m, m]); return c ? `<span class="tk"><i style="--l:${c[1]};--d:${c[2]}"></i>${m}</span>` : m; });

// 그림: 필요한 곳만 또렷하게 남기고 나머지는 판 색으로 덮는다. 모서리 값이 음수면 위쪽 두 곳만 둥글다
const rr = ([x, y, w, h, r]) => {
  const t = Math.min(Math.abs(r), h / 2, w / 2), b = r < 0 ? 0 : t;
  return `M${x + t} ${y}h${w - 2 * t}a${t} ${t} 0 0 1 ${t} ${t}v${h - t - b}a${b} ${b} 0 0 1 ${-b} ${b}h${2 * b - w}a${b} ${b} 0 0 1 ${-b} ${-b}v${t + b - h}a${t} ${t} 0 0 1 ${t} ${-t}z`;
};
const veil = (l, h) => l && l.length ? `<path class="ve" fill-rule="evenodd" d="M0 0H390V${h}H0Z${l.map(rr).join('')}"/>` : '';
const shot = (id, spot, alt = '') => `<span class="ph"><img loading="lazy" src="../images/${spot && spot[0] || id}.webp" width="780" height="1688" alt="${alt}">${spot ? `<svg viewBox="0 0 390 844" aria-hidden="true">${veil(spot.slice(1), 844)}</svg>` : ''}</span>`;
const spotOf = (id, no) => (SPOT[id] || {})[no];
const card = (s, no) => `<a href="#${s.id}">${shot(s.id, no && spotOf(s.id, no))}<b>${s.name}</b><small>${s.id}</small></a>`;

// 지시선: 부분 [x, y, 이름, 방향, 꺾임]을 좌우로 빼고 서로 겹치지 않게 벌린다
function leads(ps, gap, out) {
  const r = [];
  for (const s of 'lr') {
    const a = ps.map(([x, y, t, d, b = 0], i) => ({ i, x, y, t, s: d, b, o: y + b })).filter(p => p.s === s).sort((p, q) => p.o - q.o);
    for (let n = 0; n < 60; n++) for (let k = 1; k < a.length; k++) { const g = gap - (a[k].o - a[k - 1].o); if (g > .1) { a[k - 1].o -= g / 2; a[k].o += g / 2; } }
    const X = s === 'l' ? -out : 390 + out, E = s === 'l' ? -8 : 398;
    a.forEach(p => { p.X = X; p.path = p.b ? `M${X} ${p.o}H${p.x}V${p.y}` : Math.abs(p.o - p.y) < .5 ? `M${X} ${p.y}H${p.x}` : `M${X} ${p.o}L${E} ${p.y}H${p.x}`; r.push(p); });
  }
  return r.sort((p, q) => p.i - q.i);
}
const marks = (ls, r) => ls.map(p => `<path d="${p.path}"/><circle class="e" cx="${p.x}" cy="${p.y}" r="2.5"/><g class="n"><circle cx="${p.X}" cy="${p.o}" r="${r}"/><text x="${p.X}" y="${p.o + r * .38}">${p.i + 1}</text></g>`).join('');
function fig(no, parts, spots) {
  if (no === 'C-14') return `<figure class="fig"><div class="trio">${[['min', '96px만 남긴다', 748], ['peek', '화면 높이의 48%', 438.9], ['full', '화면 위에서 8px 아래까지', 8]].map(([k, t, y]) => `<div><span class="mini"><img src="cmp/C-14-${k}.webp" width="440" height="952" alt=""><svg viewBox="0 0 390 844" aria-hidden="true">${veil([[0, y, 390, 844 - y, -28]], 844)}<path class="ms" d="M-34 ${y}h16M-26 ${y}V844M-34 844h16"/></svg></span><b>${k}</b>${t}</div>`).join('')}</div></figure>`;
  const f = FIGS[no], ls = leads((parts || f.p).map(([x, y, t, d, b]) => b ? [x, y + Math.sign(b) * 4, t, d, b] : [x + (d === 'l' ? -6 : 6), y, t, d]), parts ? 29 : 34, 38).sort((p, q) => p.o - q.o), sp = spots || f.s;
  ls.forEach((p, i) => { p.i = i; });
  return `<figure class="fig${f.w ? ' mp' : ''}"><div class="pn"><div class="stage"><img src="cmp/${no}.webp" width="${f.w ? 1880 : 780}" height="${Math.round(f.h * 2)}" style="top:${f.a / 4.4}%" alt="">
  <svg viewBox="-60 0 510 440" aria-hidden="true">${veil(sp, 440)}${marks(ls, 11)}</svg></div><ol class="lg">${ls.map(p => `<li class="${p.s}" style="--y:${(p.o / 4.4).toFixed(2)}%">${p.t}</li>`).join('')}</ol></div></figure>`;
}
// 그림마다 라이트와 다크를 바꿔 본다
const THEME = '<button type="button" aria-pressed="true">라이트</button><button type="button" aria-pressed="false">다크</button>';
document.addEventListener('click', e => {
  const b = e.target.closest('.tb button'); if (!b) return;
  const dark = b === b.parentElement.lastElementChild, sec = b.closest('section'); press(b.parentElement, b);
  sec.classList.toggle('dk', dark);
  sec.querySelectorAll('.fig img').forEach(i => { i.src = i.getAttribute('src').replace(/(-d)?\.webp$/, dark ? '-d.webp' : '.webp'); });
});

// 첫 화면
$('cards').innerHTML = [
  ['color', '파운데이션', '컬러, 타이포그래피, 간격, 모션', 'foundation.webp'],
  ['components', '컴포넌트', `${COMPS.length}개의 구조와 사양, 사용 기준`, 'components.webp'],
  ['screens', '화면', `${SCREENS.length}개 화면의 명세와 상태`, 'screens.svg'],
  ['flows', '유저 플로우', `핵심 흐름 ${FLOWS.length}개와 예외`, 'flows.webp'],
].map(([h, t, d, v]) => `<a href="#${h}"><img src="art/${v}" width="1176" height="784" alt=""><h2>${t}</h2><p>${d}</p></a>`).join('');

// 컬러
const ink = h => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return 1.05 / (r * .2126 + g * .7152 + b * .0722 + .05) < 4.5 ? '#0b0d12' : '#fff'; };
const ramp = r => COLORS.filter(c => r.test(c[0])).map(([n, l, d]) => `<div><p style="background:${l};color:${ink(l)}"><b>${n}</b>${l}</p><p style="background:${d};color:${ink(d)}">${d}</p></div>`).join('');
$('cb').innerHTML = ramp(/blue/); $('cg').innerHTML = ramp(/^--g\d/); $('ct').innerHTML = ramp(/red|warn|orange|yellow/);
$('cs').innerHTML = [1, 2].map(k => { const v = n => HEX[n][k], t = n => `style="background:${v(n)};color:${ink(v(n))}"`; return `<div ${t('--hbg')}><b>--hbg</b><div class="c" ${t('--card')}><b>--card</b></div><div class="s" ${t('--bg')}><b>--bg</b></div><div class="u" ${t('--raise')}><b>--raise</b></div><div class="o" ${t('--toast')}><b>--toast</b></div></div>`; }).join('');
$('cu').innerHTML = fig('C-18', [[120, 189, '--g900', 'l', -20], [58, 224, '--g600', 'l'], [254, 190, '--blue-l, --blue', 'r', -21], [370, 199, '--g900', 'r'], [370, 224, '--blue', 'r'], [370, 244, '--g600', 'r']]);
const chip = h => `<i class="cp" style="background:${h}"></i>${h}`;
$('ck').innerHTML = COLORS.map(([n, l, d, u]) => `<tr><td>${n}</td><td>${chip(l)}</td><td>${chip(d)}</td><td>${u}</td></tr>`).join('');
$('ctr').innerHTML = ['light', 'dark'].map((m, k) => `<div class="${m}">${COLORS.filter(c => c[4]).map(c => `<p><span style="color:${c[k + 1]}">1,744원</span><small>${c[0]}</small><em>${c[4 + k].toFixed(1)}</em></p>`).join('')}</div>`).join('');

// 타이포그래피
$('types').innerHTML = [[26, 34, 700, '1,744원', '직접 지정', '상세 화면의 리터당 가격'], [24, 32, 700, '가장 저렴한 주유소를 찾아드려요', 't9', '메인 제목'], [20, 27, 700, '주유할 금액을 선택해 주세요', 't7', '시트 제목, 상세 화면의 주유소 이름'], [18, 24, 600, '김해국제공항 국제선청사', 't6', '장소명. 버튼과 목록의 가격은 700'], [16, 22, 400, '어떤 점이 불편했는지 적어주세요', 't5', '입력. 목록의 주유소 이름은 600'], [14, 19, 400, '리터당 가격이 이 금액 이하가 되면 알려드려요', 't4', '설명. 토스트는 600'], [13, 18, 400, 'GS칼텍스 · 셀프', 't3', '부가정보, 캡션'], [12, 16, 700, '1,744', '직접 지정', '지도 말풍선'], [11, 16, 700, '추천', '직접 지정', '태그']]
  .map(([s, h, w, t, n, u]) => `<div class="ty"><span style="font:${w} ${s}px/${h}px var(--ff)">${t}</span><b>${s}/${h} ${w}</b><small>${n}</small><p>${u}</p></div>`).join('');
$('tu').innerHTML = fig('C-21', [[20, 31, '20/27 700', 'l'], [20, 56, '14/19 400', 'l'], [20, 102, '13/18 400', 'l'], [20, 130, '26/34 700', 'l'], [370, 133, '14/19 600', 'r'], [56, 285, '18/24 700', 'l'], [338, 262, '13/18 400', 'r']], []);

// 간격과 모서리
const R = (x, y, w, h, t, tx, ty) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/><text${w > 99 ? ' class="m"' : ''} x="${tx}" y="${ty}">${t}</text>`;
$('red').innerHTML = `<img src="cmp/row.webp" width="1880" height="840" alt="주유소 행의 간격. 화면 좌우 여백 20px, 로고 30px, 로고와 글자 사이 8px, 위아래 여백 16px"><svg viewBox="0 509.5 390 174.25" aria-hidden="true"><path class="ve" fill-rule="evenodd" d="M0 509H390V684H0Z${rr([0, 547, 390, 98, 0])}"/>
<g>${R(0, 547, 20, 98, 20, 10, 542)}${R(370, 547, 20, 98, 20, 380, 542)}${R(50, 563, 8, 66, 8, 54, 542)}${R(58, 547, 312, 16, 16, 214, 557.6)}${R(58, 629, 312, 16, 16, 214, 639.6)}</g><path class="ms" d="M20 538h30M20 535.5v5M50 535.5v5"/><text class="k" x="35" y="533.5">30</text></svg>`;
$('sp').innerHTML = [[4, '필터 칩의 아이콘과 글자, 세그먼트 안쪽'], [8, '로고와 글자, 나란한 버튼 사이'], [12, '경고 박스 위아래, 고정 버튼 위아래'], [16, '주유소 행 위아래, 버튼 좌우'], [20, '화면 좌우'], [24, '상단 바와 카드 안쪽 좌우']].map(([v, u]) => `<div><b>${v}</b><small>sp${v / 4}</small><i style="width:${v * 4}px"></i><p>${u}</p></div>`).join('');
const RAD = [[12, '입력 필드, 세그먼트, 경고 박스'], [16, '버튼, 장소 카드'], [22, '경로 입력, 주유 조건 카드'], [24, '확인 다이얼로그'], [28, '끌어올리는 시트'], [32, '바텀시트']];
$('rad').innerHTML = `<svg viewBox="0 0 940 470" role="img" aria-label="모서리 12, 16, 22, 24, 28, 32px를 겹쳐 그린 그림">${RAD.map(([r, t], i) => { const o = 44 + i * 58, x = 60 + i * 58, k = r * 3; return `<path d="M${x} 470V${o + k}A${k} ${k} 0 0 1 ${x + k} ${o}H600"/><text x="616" y="${o + 6}"><tspan>${r}</tspan><tspan x="660">${t}</tspan></text>`; }).join('')}</svg>`;
$('rad').insertAdjacentHTML('afterend', `<dl class="spec radl">${RAD.map(([r, t]) => `<div><dt>${r}</dt><dd>${t}</dd></div>`).join('')}</dl>`);
$('hts').innerHTML = [[32, '필터 칩'], [36, '원형 버튼'], [40, '아이콘 버튼, 조건 행'], [42, '칩'], [46, '검색 입력'], [50, '세그먼트'], [52, '입력 필드'], [56, '기본 버튼, 경로 행']].map(([h, t]) => `<div><i style="height:${h}px"></i><b>${h}</b><small>${t}</small></div>`).join('');

// 모션: 앱의 시트 엔진을 그대로 옮긴 견본
const TALL = 844, STEPS = { min: 96, peek: 405, full: TALL - 8 }, KEYS = Object.keys(STEPS);
const band = (x, d, c = .55) => x * d * c / (d + c * Math.abs(x)), calm = matchMedia('(prefers-reduced-motion:reduce)');
let hgt = 0, step0 = 'peek', raf = 0;
const show = h => { hgt = h; $('sh').style.transform = `translateY(${TALL - h}px)`; $('lh').textContent = Math.round(h) + 'px'; };
function settle(k, v = 0) {
  cancelAnimationFrame(raf); const T = STEPS[k], z = Math.abs(v) > 300 ? .8 : 1, K = (2 * Math.PI / .3) ** 2, C = 4 * Math.PI * z / .3;
  step0 = k; press($('stp'), $('stp').children[KEYS.indexOf(k)]); $('lz').textContent = z;
  if (calm.matches || Math.abs(T - hgt) < 1) return show(T);
  let x = hgt, t0 = 0;
  const f = t => { const dt = Math.min(.032, t0 ? (t - t0) / 1000 : .016); t0 = t; v += (-K * (x - T) - C * v) * dt; x += v * dt; if (Math.abs(x - T) < .5 && Math.abs(v) < 20) return show(T); show(x > STEPS.full ? STEPS.full + band(x - STEPS.full, 80) : x); raf = requestAnimationFrame(f); };
  raf = requestAnimationFrame(f);
}
{ // 끌기: 최근 0.1초의 움직임으로 놓은 속도를 잰다
  const sh = $('sh'); let y0 = null, h0 = 0, on = false, q = [], sc = 1;
  sh.onpointerdown = e => { if (e.button) return; sh.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); y0 = e.clientY; h0 = hgt; on = false; q = [[e.timeStamp, y0]]; sc = $('dv').getBoundingClientRect().height / TALL; };
  sh.onpointermove = e => {
    if (y0 === null) return; q.push([e.timeStamp, e.clientY]); while (q.length > 2 && e.timeStamp - q[0][0] > 100) q.shift();
    if (!on && Math.abs(e.clientY - y0) / sc > 8) { on = true; y0 = e.clientY; }
    if (on) { const h = h0 - (e.clientY - y0) / sc; show(h > STEPS.full ? STEPS.full + band(h - STEPS.full, 80) : Math.max(60, h)); }
  };
  sh.onpointerup = sh.onpointercancel = e => {
    if (y0 === null) return; const h1 = y0, i = KEYS.indexOf(step0); y0 = null;
    if (!on) { $('lv').textContent = '0px/s'; return settle(hgt === STEPS[step0] && (h1 - sh.getBoundingClientRect().top) / sc < 30 ? KEYS[i < 2 ? i + 1 : 0] : step0); }
    const a = q[0], b = q.at(-1), dt = (b[0] - a[0]) / 1000, v = dt > .012 && e.type === 'pointerup' ? -Math.max(-4000, Math.min(4000, (b[1] - a[1]) / sc / dt)) : 0, p = hgt + v / 1000 * .995 / .005, ds = hgt - STEPS[step0];
    let k = KEYS.reduce((m, x) => Math.abs(STEPS[x] - p) < Math.abs(STEPS[m] - p) ? x : m);
    if (k === step0 && (Math.abs(v) > 500 || (Math.abs(ds) > 40 && !(v * ds < 0 && Math.abs(v) > 150)))) k = KEYS[i + Math.sign(Math.abs(v) > 500 ? v : ds)] || k;
    $('lv').textContent = Math.round(Math.abs(v)).toLocaleString() + 'px/s'; settle(k, v);
  };
  $('stp').onclick = e => { const b = e.target.closest('button'); if (b) { $('lv').textContent = '0px/s'; settle(b.dataset.k); } };
  settle('peek'); show(STEPS.peek);
}
$('cur').innerHTML = [['들어올 때', '빠르게 나타나 천천히 멈춘다', 0, 0, .15, 1], ['나갈 때', '천천히 출발해 점점 빨라진다', .35, 0, 1, 1]].map(([t, d, a, b, c, e]) => {
  const at = u => [3 * u * (1 - u) ** 2 * a + 3 * u * u * (1 - u) * c + u ** 3, 3 * u * (1 - u) ** 2 * b + 3 * u * u * (1 - u) * e + u ** 3];
  let l = ''; for (let n = 0; n <= 12; n++) { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; at(m)[0] < n / 12 ? lo = m : hi = m; } l += `<path class="t" d="M230 ${(200 - 160 * at(lo)[1]).toFixed(1)}h150"/>`; }
  return `<figure><svg viewBox="0 0 420 240" aria-hidden="true"><path class="ax" d="M40 40V200H200"/><path class="cv" d="M40 200C${40 + 160 * a} ${200 - 160 * b} ${40 + 160 * c} ${200 - 160 * e} 200 40"/>${l}</svg><figcaption><b>${t}</b>${d}</figcaption></figure>`;
}).join('');

// 컴포넌트 목록
const WIDE = ['C-08', 'C-09', 'C-25'];
$('comps').innerHTML = COMPONENTS.map(([g, l]) => `<h2>${g}</h2><div class="cg">${l.map(([no, n]) => `<a href="#${no}"${WIDE.includes(no) ? ' class="w"' : ''}><img loading="lazy" src="tile/${no}.${no === 'C-25' ? 'svg' : 'webp'}" width="${WIDE.includes(no) ? 1240 : 600}" height="440" alt=""><b>${n}</b><small>${no}</small></a>`).join('')}</div>`).join('');

// 화면 ID 체계
$('areas').innerHTML = Object.entries(AREAS).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td><td>${SCREENS.filter(s => s.id.includes(`-${k}-`)).length}</td></tr>`).join('');
$('states').innerHTML = STATES.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');

// 정보 구조
const key = s => s.no.split('.').map(n => n.padStart(2, '0')).join('.');
const sorted = [...SCREENS].sort((a, b) => key(a) < key(b) ? -1 : 1);
const kids = no => sorted.filter(s => s.no.startsWith(no + '.') && s.no.split('.').length === no.split('.').length + 1);
const node = s => `<li><a class="nd g${s.grade}" href="#${s.id}"><b>${s.name}</b><small>${s.no}<i>${s.id}</i></small></a>${branch(s.no)}</li>`;
const branch = no => kids(no).length ? `<ul>${kids(no).map(node).join('')}</ul>` : '';
$('iat').innerHTML = `<div class="cols">${['1단계', '2단계', '3단계', '4단계'].map(t => `<span>${t}</span>`).join('')}</div><ul>${sorted.filter(s => !s.no.includes('.')).map(node).join('')}<li><div class="nd"><b>공통</b><small>5</small></div>${branch('5')}</li></ul>`;

// 화면 목록
let area = '', view = 'g';
$('af').innerHTML = `<button type="button" data-a="" aria-pressed="true">전체</button>` + Object.entries(AREAS).map(([k, v]) => `<button type="button" data-a="${k}" aria-pressed="false">${v}</button>`).join('');
function rows() {
  const q = $('q').value.trim().toLowerCase();
  const l = SCREENS.filter(s => (!area || s.id.includes(`-${area}-`)) && (!q || [s.id, s.name, s.c, s.ev, s.type, s.el].join(' ').toLowerCase().includes(q)));
  $('cnt').textContent = l.length ? `${l.length}개 화면` : '검색 조건에 맞는 화면이 없다. 검색어를 지우거나 영역을 ‘전체’로 바꾸면 다시 볼 수 있다.';
  $('rows').innerHTML = view === 'g'
    ? Object.entries(AREAS).map(([k, v]) => { const m = l.filter(s => s.id.includes(`-${k}-`)); return m.length ? `<h2>${v}</h2><div class="sgd">${m.map(s => card(s)).join('')}</div>` : ''; }).join('')
    : `<div class="scr" tabindex="0" role="region" aria-label="화면 목록 표"><table class="lst"><thead><tr><th>화면 ID</th><th>화면명</th><th>IA</th><th>유형</th><th>등급</th><th>상태</th><th>이벤트</th></tr></thead><tbody>${l.map(s => `<tr><td>${link(s.id)}</td><td>${s.name}</td><td>${s.no}</td><td>${s.type}</td><td>${s.grade}</td><td>${s.st.map(x => x[0]).join(' ')}</td><td>${tags(s.ev)}</td></tr>`).join('')}</tbody></table></div>`;
}
$('q').oninput = rows;
$('af').onclick = e => { const b = e.target.closest('button'); if (b) { area = b.dataset.a; press($('af'), b); rows(); } };
$('vw').onclick = e => { const b = e.target.closest('button'); if (b) { view = b.dataset.v; press($('vw'), b); rows(); } };
rows();

// 유저 플로우
$('ft').innerHTML = FLOWS.map(f => `<a href="#${f.id}">${f.name}</a>`).join('');
function flow(id) {
  const f = FLOWS.find(x => x.id === id);
  [...$('ft').children].forEach(a => { const on = a.hash === '#' + id; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on) $('ft').scrollLeft = a.offsetLeft - $('ft').offsetLeft - 20; });
  const lane = (n, fn) => `<b class="ln">${n}</b>` + f.steps.map(fn).join('');
  const at = (s, i) => { const k = STEP[id][i]; return typeof k === 'string' ? spotOf(s[1], k) : k; };
  $('fl').innerHTML = `<div class="fi"><h2>${f.name}</h2><p>${f.goal}</p><p><span>완료 기준</span>${f.done}</p></div><div class="scr" tabindex="0" role="region" aria-label="${f.name} 단계"><div class="lanes" style="--n:${f.steps.length}">
  ${lane('행동', (s, i) => `<div class="act"><i>${i + 1}</i>${s[0]}</div>`)}
  ${lane('화면', (s, i) => byId[s[1]] ? `<a class="st1" href="#${s[1]}">${shot(s[1], at(s, i))}<b>${short(byId[s[1]].name)}</b><small>${s[1]}</small></a>` : `<div class="st1"><span class="ph no">앱 밖</span><b>${s[1]}</b><small>기기가 보여주는 알림</small></div>`)}
  ${lane('시스템', s => `<p>${s[2]}</p>`)}
  ${lane('예외', s => `<p>${link(s[3])}</p>`)}
  ${lane('이벤트', s => `<p>${tags(s[4])}</p>`)}</div></div>`;
}

// 이벤트
const EV = ['메인의 가는 길 주유소 찾기 버튼', '경로 결과의 첫 번째 주유소', '주유소 상세의 리터당 가격', '내비 앱 목록의 카카오내비'];
$('fun').innerHTML = EVENTS.filter(e => e[4]).map((e, i) => `<li><div><b>${e[1]}</b><code>${e[0]}</code></div><img loading="lazy" src="../images/ev-${i + 1}.webp" width="860" alt="${EV[i]}"></li>`).join('');
$('ev').innerHTML = EVENTS.map(([n, w, s, p]) => `<tr><td>${n}</td><td>${w}</td><td>${link(s)}</td><td>${p}</td></tr>`).join('');

// 상세: 컴포넌트와 화면
const pager = (list, i, k, n) => `<nav class="pg" aria-label="이전과 다음">${[-1, 1].map(d => { const x = list[i + d]; return x ? `<a href="#${x[k]}"><small>${d < 0 ? '이전' : '다음'}</small>${x[n]}</a>` : '<span></span>'; }).join('')}</nav>`;
const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
function comp(no) {
  const c = byNo[no], used = SCREENS.filter(s => s.c.split(' ').includes(no));
  $('detail').className = '';
  $('detail').innerHTML = `<p class="bc"><a href="#components">컴포넌트</a> / ${c.group}</p><h1>${c.name}</h1><p class="ld">${c.use}</p>
  <div class="fh"><h2>구조</h2>${no === 'C-25' ? '' : `<div class="tb" role="group" aria-label="그림 테마">${THEME}</div>`}</div>${fig(no)}${no === 'C-14' ? '<p class="note"><a class="id" href="#motion">모션 문서에서 시트를 직접 끌어 볼 수 있다</a></p>' : ''}
  ${no === 'C-06' ? '<div class="tryp"><button type="button">눌러 보기</button></div>' : ''}
  <h2>사양</h2><dl class="spec">${c.spec.map(([k, v]) => row(k, tok(v))).join('')}${row('클래스', c.cls && c.cls.split(' ').map(x => `<code>${x}</code>`).join(' '))}${row('번호', `<code>${no}</code>`)}</dl>
  <h2>사용 기준</h2><p class="rl0">${c.rule}</p>
  ${used.length ? `<h2>쓰인 화면</h2><div class="sgd">${used.map(s => card(s, no)).join('')}</div>` : ''}${pager(COMPS, COMPS.indexOf(c), 'no', 'name')}`;
}
function screen(id) {
  const s = byId[id], fl = FLOWS.filter(f => f.steps.some(t => t[1] === id)), at = LEAD[id] || {}, all = s.c.split(' ');
  const cs = [...all.filter(c => at[c]).sort((a, b) => at[a][1] + at[a][3] - at[b][1] - at[b][3]), ...all.filter(c => !at[c])];
  const ls = leads(cs.filter(c => at[c]).map(c => { const [x, y, d, b] = at[c]; return [x, y, '', d, b]; }), 36, 46);
  $('detail').className = '';
  $('detail').innerHTML = `<div class="sd"><div class="sv"><div class="pf"><img src="../images/${id}.webp" width="780" height="1688" alt="${s.name} 화면"><svg viewBox="-64 0 518 844" aria-hidden="true"><g id="vl"></g><g id="mk">${marks(ls, 15)}</g></svg></div></div>
  <div><p class="bc"><a href="#screens">화면 목록</a> / ${id}</p><h1>${s.name}</h1><p class="ld">${s.goal}</p>
  <h2>컴포넌트</h2><ol class="cl" id="cl">${cs.map(c => `<li${at[c] ? '' : ' class="h"'}><a href="#${c}" data-c="${c}">${byNo[c].name}<small>${c}</small></a></li>`).join('')}</ol>${cs.every(c => at[c]) ? '' : '<p class="note">속이 빈 번호는 다른 상태에서 보이는 컴포넌트다.</p>'}
  <h2>명세</h2><dl class="spec">${row('유형', `${s.type}, 등급 ${s.grade}, IA ${s.no}`)}${row('진입', link(s.from))}${row('이동', s.to.split(' ').every(x => byId[x]) ? s.to.split(' ').map(x => `<a class="id" href="#${x}">${byId[x].name}</a>`).join(', ') : link(s.to))}
  ${row('상태', `<ul class="stl">${s.st.map(([c, n]) => `<li><b>${c}</b><span>${link(n)}</span></li>`).join('')}</ul>`)}${row('규칙', s.rule.length ? `<ul>${s.rule.map(r => `<li>${link(r)}</li>`).join('')}</ul>` : '')}
  ${row('이벤트', tags(s.ev))}${row('흐름', fl.map(f => `<a class="id" href="#${f.id}">${f.name}</a>`).join('<br>'))}${row('코드', s.el && `<code>${s.el}</code>`)}</dl></div></div>
  ${MORE[id] ? `<h2>다른 상태</h2><div class="sgd">${MORE[id].map(([f, t]) => `<div>${shot(f, 0, `${s.name} 화면, ${t}`)}<b>${t}</b></div>`).join('')}</div>` : ''}${pager(SCREENS, SCREENS.indexOf(s), 'id', 'name')}`;
  // 이름에 올리거나 초점을 두면 그 컴포넌트만 또렷하게 남긴다
  const img = $('detail').querySelector('.pf img'), src = img.getAttribute('src');
  const on = c => { const k = c && spotOf(id, c); img.src = k && k[0] ? `../images/${k[0]}.webp` : src; $('vl').innerHTML = k ? veil(k.slice(1), 844) : ''; $('mk').style.display = k ? 'none' : ''; };
  const box = $('cl'), over = e => { const a = e.target.closest('a'); on(a && a.dataset.c); };
  box.addEventListener('pointerover', e => e.pointerType === 'mouse' && over(e)); box.addEventListener('focusin', over);
  box.addEventListener('pointerleave', () => on()); box.addEventListener('focusout', () => on());
}

// 목차: 위쪽은 대분류, 왼쪽은 그 안의 항목
const NAV = [
  ['개요', [['principles', '원칙과 표기'], ['log', '변경 이력']]],
  ['파운데이션', [['color', '컬러'], ['type', '타이포그래피'], ['space', '간격과 모서리'], ['motion', '모션']]],
  ['컴포넌트', [['components', '전체 보기'], ...COMPONENTS.map(([g, l]) => [null, g, l.map(c => [c[0], c[1]])])]],
  ['화면 설계', [['ia', '정보 구조'], ['screens', '화면 목록'], ['ids', '화면 ID 체계'], ['flows', '유저 플로우'], ['events', '이벤트 사전']]],
];
$('gn').innerHTML = NAV.map(([t, l]) => `<a href="#${l[0][0]}">${t}</a>`).join('');
$('nav').innerHTML = NAV.map(([t, l]) => `<div><b>${t}</b>${l.map(([h, n, sub]) => h ? `<a href="#${h}">${n}</a>` : `<span class="grp">${n}</span>${sub.map(([h, n]) => `<a class="sub" href="#${h}">${n}</a>`).join('')}`).join('')}</div>`).join('') + '<p><a href="../">회고 읽기</a><a href="../../">모든 작업</a></p>';
document.querySelectorAll('[data-p=color] .tb,[data-p=type] .tb').forEach(b => { b.innerHTML = THEME; });
const pages = [...document.querySelectorAll('[data-p]')], navs = [...$('nav').querySelectorAll('a')], groups = [...$('nav').querySelectorAll('div')];

// 주소의 # 뒤 값으로 페이지를 바꾼다
let first = true, last = '';
function go() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (h === 'main') return;
  let p = h, nav = h;
  if (byNo[h]) { comp(h); p = 'detail'; }
  else if (byId[h]) { screen(h); p = 'detail'; nav = 'screens'; }
  else if (h === 'flows' || FLOWS.some(f => f.id === h)) { flow(h === 'flows' ? 'F-01' : h); p = nav = 'flows'; }
  else if (!pages.some(x => x.dataset.p === h)) p = nav = 'home';
  pages.forEach(x => x.hidden = x.dataset.p !== p);
  document.body.classList.toggle('home', p === 'home');
  const cur = navs.find(a => a.hash === '#' + nav);
  navs.forEach(a => a === cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  groups.forEach((g, i) => { const on = g.contains(cur); g.classList.toggle('on', on); on ? $('gn').children[i].setAttribute('aria-current', 'true') : $('gn').children[i].removeAttribute('aria-current'); });
  const sec = pages.find(x => !x.hidden), t = sec.querySelector('h1');
  document.title = (p === 'home' ? '' : t.textContent + ' | ') + '주유경로 디자인 시스템';
  menu(false);
  if (!first) { if (p !== 'flows' || last !== 'flows') scrollTo({ top: 0, behavior: 'instant' }); t.tabIndex = -1; t.focus({ preventScroll: true }); }
  first = false; last = p;
  if (cur && innerWidth > 1000) { const n = $('nav'), y = cur.offsetTop; if (y < n.scrollTop + 40 || y > n.scrollTop + n.clientHeight - 80) n.scrollTop = y - 200; }
}
function menu(on) { document.body.classList.toggle('open', on); $('mb').setAttribute('aria-expanded', on); $('mb').textContent = on ? '닫기' : '메뉴'; }
addEventListener('hashchange', go);
$('mb').onclick = () => menu(!document.body.classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('open')) { menu(false); $('mb').focus(); } });

// 검색
const INDEX = [...NAV.flatMap(([t, l]) => l.filter(x => x[0]).map(x => [x[0], x[1], t])), ...COMPS.map(c => [c.no, c.name, '컴포넌트 ' + c.no]), ...SCREENS.map(s => [s.id, s.name, '화면 ' + s.id]), ...FLOWS.map(f => [f.id, f.name, '유저 플로우'])];
function find() {
  const q = $('sq').value.trim().toLowerCase();
  const l = q ? INDEX.filter(x => x.join(' ').toLowerCase().includes(q)).slice(0, 12) : [];
  $('sr').innerHTML = l.map(([h, n, t]) => `<li><a href="#${h}">${n}<small>${t}</small></a></li>`).join('') || (q ? '<li class="no0">검색 결과가 없다. 다른 이름이나 번호로 검색할 수 있다.</li>' : '');
}
$('sb').onclick = () => { $('sq').value = ''; find(); $('sd').showModal(); };
$('sq').oninput = find;
$('sq').onkeydown = e => { const a = $('sr').querySelector('a'); if (e.key === 'Enter' && a) { e.preventDefault(); a.click(); } };
$('sd').onclick = e => { if (e.target === $('sd') || e.target.closest('a')) $('sd').close(); };
go();
