const $ = id => document.getElementById(id);
const byId = Object.fromEntries(SCREENS.map(s => [s.id, s]));
const COMPS = COMPONENTS.flatMap(([g, l]) => l.map(c => ({ no: c[0], name: c[1], cls: c[2], use: c[3], demo: c[4], spec: c[5], rule: c[6], group: g })));
const byNo = Object.fromEntries(COMPS.map(c => [c.no, c]));
const link = t => t.replace(/JR-[A-Z]{2}-\d{3}/g, id => byId[id] ? `<a class="id" href="#${id}">${id}</a>` : id);
const tags = ev => ev.split(' ').filter(Boolean).map(e => `<code>${e}</code>`).join(' ');
const shot = (id, alt = '') => NO_SHOT.includes(id) ? '<span class="ph no"><span>캡처 없음</span></span>' : `<span class="ph"><img loading="lazy" src="../images/${id}.webp" width="780" height="1688" alt="${alt}"></span>`;
const short = n => n.replace(/\(.*/, '');
const press = (box, b) => [...box.children].forEach(x => x.setAttribute('aria-pressed', x === b));

// 개요
$('banner').innerHTML = [['C-18', 'C-02', 'C-21'], ['C-23', 'C-17', 'C-01', 'C-28'], ['C-22', 'C-19', 'C-29', 'C-04']].map(col => `<div>${col.map(n => byNo[n].demo).join('')}</div>`).join('');
$('banner').classList.add('ui');

$('cards').innerHTML = [
  ['color', '파운데이션', '컬러, 타이포그래피, 간격, 모션', `<div class="cc">${['--blue', '--g900', '--g700', '--g500', '--g300', '--g100'].map(n => `<i style="background:${COLORS.find(c => c[0] === n)[1]}"></i>`).join('')}</div>`],
  ['components', '컴포넌트', `${COMPS.length}개의 스펙과 쓰는 규칙`, `<div class="ui cu">${byNo['C-03'].demo}${byNo['C-02'].demo}</div>`],
  ['screens', '화면', `${SCREENS.length}개 화면의 명세와 상태`, `<div class="cs">${['JR-HM-002', 'JR-RT-001', 'JR-ST-003'].map(i => shot(i)).join('')}</div>`],
  ['flows', '유저 플로우', `핵심 흐름 ${FLOWS.length}개와 예외`, `<div class="cf">${FLOWS[0].steps.slice(3).map(s => `<span>${short(byId[s[1]].name)}</span>`).join('')}</div>`],
].map(([h, t, d, v]) => `<a href="#${h}"><div class="cv" aria-hidden="true">${v}</div><h2>${t}</h2><p>${d}</p></a>`).join('');

// 컬러
const cg = [['브랜드', /blue/], ['그레이', /^--g\d/], ['면', /^--(bg|hbg|card|raise|toast)$/], ['상태', /red|warn|orange|yellow/]];
$('colors').innerHTML = cg.map(([t, r]) => `<h2>${t}</h2><div class="sws">${COLORS.filter(c => r.test(c[0])).map(([n, l, d, u]) => `<div><div class="sw2"><i style="background:${l}"></i><i style="background:${d}"></i></div><b>${n}</b><span>${l}</span><span>${d}</span><p>${u}</p></div>`).join('')}</div>`).join('');
$('ctr').innerHTML = ['light', 'dark'].map((m, k) => `<div class="${m}">${COLORS.filter(c => c[4]).map(c => `<p><span style="color:${c[k + 1]}">1,569원</span><small>${c[0]}</small><em>${c[4 + k].toFixed(1)}</em></p>`).join('')}</div>`).join('');

// 타이포그래피, 간격
$('types').innerHTML = [['t9', 24, 32, 700, '어디로 가세요?', '메인 제목'], ['t7', 20, 27, 700, '정렬 기준', '시트 제목'], ['t6', 18, 24, 600, '가는 길 주유소 찾기', '장소명, 버튼'], ['t5', 16, 22, 400, '더 돌아가도 되는 시간', '본문, 리스트'], ['t4', 14, 19, 400, '카드 할인가를 반영해 보여줘요', '설명, 토스트'], ['t3', 13, 18, 400, '부산 해운대구 · +3분 · +1.0km', '캡션, 메타']]
  .map(([n, s, h, w, t, u]) => `<div class="ty"><b>${n}</b><span style="font:${w} ${s}px/${h}px var(--ff)">${t}</span><small>${s}/${h}, ${w}<br>${u}</small></div>`).join('');
$('sp').innerHTML = [4, 8, 12, 16, 20, 24, 32].map(v => `<div><i style="width:${v}px;height:${v}px"></i><b>${v}</b><small>sp${v / 4}</small></div>`).join('');
$('play').onclick = e => { const c = $('dv').classList.toggle('off'); e.target.textContent = c ? '시트 열기' : '시트 닫기'; };

// 컴포넌트 목록
$('comps').innerHTML = COMPONENTS.map(([g, l]) => `<h2>${g}</h2><div class="cg">${l.map(c => `<div class="cc1"><div class="ui" aria-hidden="true" inert>${c[4]}</div><a href="#${c[0]}">${c[1]}</a><small>${c[0]}</small></div>`).join('')}</div>`).join('');

// 화면 ID 체계
$('areas').innerHTML = Object.entries(AREAS).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td><td>${SCREENS.filter(s => s.id.includes(`-${k}-`)).length}</td></tr>`).join('');
$('states').innerHTML = STATES.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');

// 정보 구조
const key = s => s.no.split('.').map(n => n.padStart(2, '0')).join('.');
const sorted = [...SCREENS].sort((a, b) => key(a) < key(b) ? -1 : 1);
const kids = no => sorted.filter(s => s.no.startsWith(no + '.') && s.no.split('.').length === no.split('.').length + 1);
const node = s => `<li><a class="n g${s.grade}" href="#${s.id}"><b>${s.name}</b><small>${s.no}<i>${s.id}</i></small></a>${branch(s.no)}</li>`;
const branch = no => kids(no).length ? `<ul>${kids(no).map(node).join('')}</ul>` : '';
$('iat').innerHTML = `<div class="cols">${['1단계', '2단계', '3단계', '4단계'].map(t => `<span>${t}</span>`).join('')}</div><ul>${sorted.filter(s => !s.no.includes('.')).map(node).join('')}<li><div class="n"><b>공통</b><small>5</small></div>${branch('5')}</li></ul>`;

// 화면 목록
let area = '', view = 'g';
$('af').innerHTML = `<button type="button" data-a="" aria-pressed="true">전체</button>` + Object.entries(AREAS).map(([k, v]) => `<button type="button" data-a="${k}" aria-pressed="false">${v}</button>`).join('');
function rows() {
  const q = $('q').value.trim().toLowerCase();
  const l = SCREENS.filter(s => (!area || s.id.includes(`-${area}-`)) && (!q || [s.id, s.name, s.c, s.ev, s.type, s.el].join(' ').toLowerCase().includes(q)));
  $('cnt').textContent = l.length ? `${l.length}개 화면` : '맞는 화면이 없어요. 검색어를 지우거나 영역을 전체로 바꿔 보세요.';
  $('rows').innerHTML = view === 'g'
    ? `<div class="sgd">${l.map(s => `<a href="#${s.id}">${shot(s.id)}<b>${s.name}</b><small>${s.id}</small></a>`).join('')}</div>`
    : `<div class="scr" tabindex="0" role="region" aria-label="화면 목록 표"><table class="lst"><thead><tr><th>화면 ID</th><th>화면명</th><th>IA</th><th>유형</th><th>등급</th><th>상태</th><th>이벤트</th></tr></thead><tbody>${l.map(s => `<tr><td>${link(s.id)}</td><td><b>${s.name}</b></td><td>${s.no}</td><td>${s.type}</td><td>${s.grade}</td><td>${s.st.map(x => x[0]).join(' ')}</td><td>${tags(s.ev)}</td></tr>`).join('')}</tbody></table></div>`;
}
$('q').oninput = rows;
$('af').onclick = e => { const b = e.target.closest('button'); if (b) { area = b.dataset.a; press($('af'), b); rows(); } };
$('vw').onclick = e => { const b = e.target.closest('button'); if (b) { view = b.dataset.v; press($('vw'), b); rows(); } };
rows();

// 유저 플로우
$('ft').innerHTML = FLOWS.map(f => `<a href="#${f.id}">${f.name}</a>`).join('');
function flow(id) {
  const f = FLOWS.find(x => x.id === id);
  [...$('ft').children].forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const lane = (n, fn) => `<b class="ln">${n}</b>` + f.steps.map(fn).join('');
  $('fl').innerHTML = `<div class="fh"><h2>${f.name}</h2><p>${f.goal}</p><p><b>완료 기준</b> ${f.done}</p></div><div class="scr" tabindex="0" role="region" aria-label="${f.name} 단계"><div class="lanes" style="--n:${f.steps.length}">
  ${lane('사용자', (s, i) => `<div class="act"><i>${i + 1}</i>${s[0]}</div>`)}
  ${lane('화면', s => byId[s[1]] ? `<a class="st1" href="#${s[1]}">${shot(s[1])}<strong>${short(byId[s[1]].name)}</strong><small>${s[1]}</small></a>` : `<div class="st1"><span class="ph no"><span>${s[1]}</span></span><strong>${s[1]}</strong><small>앱 밖</small></div>`)}
  ${lane('시스템', s => `<p>${s[2]}</p>`)}
  ${lane('예외', s => s[3] ? `<p class="ex">${link(s[3])}</p>` : '<p></p>')}
  ${lane('이벤트', s => `<p>${tags(s[4])}</p>`)}</div></div>`;
}

// 이벤트
$('fun').innerHTML = EVENTS.filter(e => e[4]).map(e => `<li><b>${e[1]}</b><code>${e[0]}</code></li>`).join('');
$('ev').innerHTML = EVENTS.map(([n, w, s, p]) => `<tr><td>${n}</td><td>${w}</td><td>${link(s)}</td><td>${p}</td></tr>`).join('');

// 상세: 컴포넌트와 화면
const card = s => `<a href="#${s.id}">${shot(s.id)}<b>${s.name}</b><small>${s.id}</small></a>`;
const pager = (list, i, k, n) => `<nav class="pg" aria-label="이전과 다음">${[-1, 1].map(d => { const x = list[i + d]; return x ? `<a href="#${x[k]}"><small>${d < 0 ? '이전' : '다음'}</small>${x[n]}</a>` : '<span></span>'; }).join('')}</nav>`;
function comp(no) {
  const c = byNo[no], used = SCREENS.filter(s => s.c.split(' ').includes(no));
  $('detail').innerHTML = `<p class="bc"><a href="#components">컴포넌트</a> / ${c.group}</p><h1>${c.name}</h1><p class="ld">${c.use}</p>
  <div class="tb" role="group" aria-label="견본 테마"><button type="button" aria-pressed="true">라이트</button><button type="button" aria-pressed="false">다크</button></div>
  <h2>구조</h2><div class="pv ui" id="pv"><div class="dm">${c.demo}</div><svg aria-hidden="true"></svg></div>
  <ol class="lg">${ANATOMY[no].map(a => `<li>${a[1]}</li>`).join('')}</ol>
  <h2>스펙</h2><ul class="sp">${c.spec.map(x => `<li>${x}</li>`).join('')}${c.cls ? `<li>클래스 이름 <code>${c.cls}</code></li>` : ''}<li>컴포넌트 번호 <code>${no}</code></li></ul>
  <h2>사용 규칙</h2><p class="rl0">${c.rule}</p>
  ${used.length ? `<h2>쓰인 화면</h2><div class="sgd">${used.map(card).join('')}</div>` : ''}${pager(COMPS, COMPS.indexOf(c), 'no', 'name')}`;
  const g = $('detail').querySelector('.tb');
  g.onclick = e => { const b = e.target.closest('button'); if (b) { press(g, b); $('pv').dataset.ui = b === g.lastElementChild ? 'dark' : ''; } };
}
// 견본 요소의 위치를 재서 번호와 지시선을 그려요
function callouts() {
  const pv = $('pv'); if (!pv || $('detail').hidden) return;
  const no = location.hash.slice(1), box = pv.getBoundingClientRect(), dm = pv.querySelector('.dm'), d = dm.getBoundingClientRect();
  const pts = (ANATOMY[no] || []).map(([q, , at], i) => {
    const r = dm.querySelector(q).getBoundingClientRect();
    return { i, at, t: r.top - box.top, c: (r.left + r.right) / 2 - box.left, l: r.left - box.left, r: r.right - box.left, y: r.top + r.height / 2 - box.top, m: (r.left + r.right) / 2 - (d.left + d.right) / 2 };
  });
  const L = [], R = [], top = d.top - box.top - 40;
  let out = '';
  const dot = (x, y, tx, ty, i) => `<path d="M${x} ${y}L${tx} ${ty}"/><circle class="e" cx="${tx}" cy="${ty}" r="2.5"/><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 4.5}">${i + 1}</text>`;
  pts.forEach(p => p.at === 't' ? out += dot(p.c, top, p.c, p.t - 2, p.i) : p.at === 'r' ? R.push(p) : (p.m < -4 ? L : p.m > 4 ? R : L.length <= R.length ? L : R).push(p));
  for (const [side, dir] of [[L, -1], [R, 1]]) {
    side.sort((a, b) => a.y - b.y);
    side.forEach((p, k) => { p.ny = k ? Math.max(p.y, side[k - 1].ny + 34) : p.y; });
    const over = side.length ? (side.at(-1).ny - side.at(-1).y) / 2 : 0;
    for (const p of side) {
      const y = p.ny - over, gap = innerWidth < 700 ? 20 : 52;
      const x = dir < 0 ? Math.max(16, d.left - box.left - gap) : Math.min(box.width - 16, d.right - box.left + gap), t = dir < 0 ? p.l - 2 : p.r + 2;
      out += dot(x, y, t, p.y, p.i);
    }
  }
  pv.lastElementChild.innerHTML = out;
}
addEventListener('resize', callouts);
document.fonts.ready.then(callouts);
function screen(id) {
  const s = byId[id], fl = FLOWS.filter(f => f.steps.some(t => t[1] === id));
  const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
  $('detail').innerHTML = `<div class="sd"><div class="sv">${shot(id, s.name + ' 화면')}</div><div><p class="bc"><a href="#screens">화면 목록</a> / ${id}</p><h1>${s.name}</h1><p class="ld">${s.goal}</p>
  <dl>${row('유형', `${s.type}, 등급 ${s.grade}, IA ${s.no}`)}${row('진입', link(s.from))}${row('이동', s.to.split(' ').every(x => byId[x]) ? s.to.split(' ').map(x => `<a class="id" href="#${x}">${byId[x].name}</a>`).join(', ') : link(s.to))}
  ${row('상태', `<ul class="stl">${s.st.map(([c, n]) => `<li><b>${c}</b><span>${link(n)}</span></li>`).join('')}</ul>`)}${row('규칙', s.rule.length ? `<ul>${s.rule.map(r => `<li>${link(r)}</li>`).join('')}</ul>` : '')}
  ${row('컴포넌트', s.c.split(' ').map(c => `<a class="id" href="#${c}">${byNo[c].name}</a>`).join(', '))}${row('이벤트', tags(s.ev))}${row('흐름', fl.map(f => `<a class="id" href="#${f.id}">${f.name}</a>`).join('<br>'))}${row('코드', s.el)}</dl></div></div>${pager(SCREENS, SCREENS.indexOf(s), 'id', 'name')}`;
}

// 목차: 위쪽은 대분류, 왼쪽은 그 안의 항목
const NAV = [
  ['개요', [['home', '소개'], ['principles', '원칙과 표기'], ['log', '변경 이력']]],
  ['파운데이션', [['color', '컬러'], ['type', '타이포그래피'], ['space', '간격과 모서리'], ['motion', '모션']]],
  ['컴포넌트', [['components', '전체 보기'], ...COMPONENTS.map(([g, l]) => [null, g, l.map(c => [c[0], c[1]])])]],
  ['화면 설계', [['ia', '정보 구조'], ['screens', '화면 목록'], ['ids', '화면 ID 체계'], ['flows', '유저 플로우'], ['events', '이벤트 사전']]],
];
$('gn').innerHTML = NAV.map(([t, l]) => `<a href="#${l[0][0]}">${t}</a>`).join('');
$('nav').innerHTML = NAV.map(([t, l]) => `<div><b>${t}</b>${l.map(([h, n, sub]) => h ? `<a href="#${h}">${n}</a>` : `<span class="grp">${n}</span>${sub.map(([h, n]) => `<a class="s" href="#${h}">${n}</a>`).join('')}`).join('')}</div>`).join('') + '<p><a href="../">회고 읽기</a><a href="../../">모든 작업</a></p>';
const pages = [...document.querySelectorAll('[data-p]')], navs = [...$('nav').querySelectorAll('a')], groups = [...$('nav').querySelectorAll('div')];

// 오른쪽 눈금 목차
let marks = [];
function minimap(sec) {
  marks = [...sec.querySelectorAll('h1,h2')];
  $('mini').hidden = marks.length < 3;
  $('mini').innerHTML = marks.map((m, i) => `<button type="button" data-i="${i}"><span>${m.textContent}</span></button>`).join('');
  tick();
}
function tick() {
  let k = 0; marks.forEach((m, i) => { if (m.getBoundingClientRect().top < 200) k = i; });
  if (innerHeight + scrollY > document.documentElement.scrollHeight - 4 && scrollY) k = marks.length - 1;
  [...$('mini').children].forEach((b, i) => i === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}
addEventListener('scroll', tick, { passive: true });
$('mini').onclick = e => { const b = e.target.closest('button'); if (b) +b.dataset.i ? marks[b.dataset.i].scrollIntoView() : scrollTo(0, 0); };

// 주소의 # 뒤 값으로 페이지를 바꿔요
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
  const cur = navs.find(a => a.hash === '#' + nav);
  navs.forEach(a => a === cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  groups.forEach((g, i) => { const on = g.contains(cur); g.classList.toggle('on', on); on ? $('gn').children[i].setAttribute('aria-current', 'true') : $('gn').children[i].removeAttribute('aria-current'); });
  const sec = pages.find(x => !x.hidden), t = sec.querySelector('h1');
  document.title = (p === 'home' ? '' : t.textContent + ' | ') + '주유경로 디자인 시스템';
  document.body.classList.remove('open'); $('mb').setAttribute('aria-expanded', false);
  if (!first) { if (p !== 'flows' || last !== 'flows') scrollTo({ top: 0, behavior: 'instant' }); t.tabIndex = -1; t.focus({ preventScroll: true }); }
  first = false; last = p;
  minimap(sec); callouts();
  if (cur && innerWidth > 1000) { const n = $('nav'), y = cur.offsetTop; if (y < n.scrollTop + 40 || y > n.scrollTop + n.clientHeight - 80) n.scrollTop = y - 200; }
}
addEventListener('hashchange', go);
$('mb').onclick = () => $('mb').setAttribute('aria-expanded', document.body.classList.toggle('open'));

// 검색
const INDEX = [...NAV.flatMap(([t, l]) => l.filter(x => x[0]).map(x => [x[0], x[1], t])), ...COMPS.map(c => [c.no, c.name, '컴포넌트 ' + c.no]), ...SCREENS.map(s => [s.id, s.name, '화면 ' + s.id]), ...FLOWS.map(f => [f.id, f.name, '유저 플로우'])];
function find() {
  const q = $('sq').value.trim().toLowerCase();
  const l = q ? INDEX.filter(x => x.join(' ').toLowerCase().includes(q)).slice(0, 12) : [];
  $('sr').innerHTML = l.map(([h, n, t]) => `<li><a href="#${h}">${n}<small>${t}</small></a></li>`).join('') || (q ? '<li class="no0">맞는 항목이 없어요. 다른 이름이나 번호로 찾아보세요.</li>' : '');
}
$('sb').onclick = () => { $('sq').value = ''; find(); $('sd').showModal(); };
$('sq').oninput = find;
$('sq').onkeydown = e => { const a = $('sr').querySelector('a'); if (e.key === 'Enter' && a) { e.preventDefault(); a.click(); } };
$('sd').onclick = e => { if (e.target === $('sd') || e.target.closest('a')) $('sd').close(); };
go();
