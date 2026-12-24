const $ = id => document.getElementById(id);
const byId = Object.fromEntries(SCREENS.map(s => [s.id, s]));
// 문장 속 화면 ID를 누를 수 있는 버튼으로 바꿔요
const link = t => t.replace(/JR-[A-Z]{2}-\d{3}/g, id => byId[id] ? `<button type="button" class="id" data-s="${id}" title="${byId[id].name}">${id}</button>` : id);
const chips = ev => ev.split(' ').filter(Boolean).map(e => `<code>${e}</code>`).join(' ');

// 파운데이션
$('colors').innerHTML = COLORS.map(([n, l, d, u, a, b]) => `<tr><td><b>${n}</b></td><td><i class="sq" style="background:${l}"></i>${l}</td><td><i class="sq" style="background:${d}"></i>${d}</td><td>${u}</td><td>${a ? a.toFixed(1) + ', ' + b.toFixed(1) : ''}</td></tr>`).join('');
$('sp').innerHTML = [[1, 4], [2, 8], [3, 12], [4, 16], [5, 20], [6, 24], [8, 32]].map(([n, v]) => `<p class="spr"><span>sp${n}</span><i style="width:${v}px"></i>${v}px${v === 20 ? ', 화면 좌우 여백' : ''}</p>`).join('');

// 컴포넌트
$('cnav').innerHTML = COMPONENTS.map(([g], i) => `<a href="#c${i}">${g}</a>`).join('');
$('comps').innerHTML = COMPONENTS.map(([g, list], i) => `<h3 class="grp" id="c${i}">${g}</h3>` + list.map(([no, name, cls, use, demo, spec, rule]) => {
  const used = SCREENS.filter(s => s.c.split(' ').includes(no)).map(s => s.id);
  return `<article class="comp" id="${no}"><div class="ui">${demo}</div><div><h4>${name}</h4><p class="meta">${no}${cls ? ` <code>${cls}</code>` : ''}</p><p>${use}</p><ul>${spec.map(x => `<li>${x}</li>`).join('')}</ul><p class="rule">${rule}</p>${used.length ? `<p class="used">쓰인 화면 ${link(used.slice(0, 4).join(' '))}${used.length > 4 ? ` 외 ${used.length - 4}곳` : ''}</p>` : ''}</div></article>`;
}).join('')).join('');
document.querySelectorAll('.sw button').forEach(b => b.onclick = () => {
  document.body.dataset.ui = b.dataset.t;
  document.querySelectorAll('.sw button').forEach(x => x.setAttribute('aria-pressed', x === b));
});

// 화면 ID 체계
$('areas').innerHTML = Object.entries(AREAS).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td><td>${SCREENS.filter(s => s.id.includes(`-${k}-`)).length}</td></tr>`).join('');
$('states').innerHTML = STATES.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');

// 정보 구조: IA 번호로 트리를 만들어요
const ROOTS = [['1', '메인'], ['2', '지도 모드'], ['3', '가격 알림'], ['4', '설정'], ['5', '공통']];
const cmp = (a, b) => { const x = a.no.split('.'), y = b.no.split('.'); for (let i = 0; i < 6; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
const sorted = [...SCREENS].sort(cmp);
const kids = no => sorted.filter(s => s.no.startsWith(no + '.') && s.no.split('.').length === no.split('.').length + 1);
const node = s => `<li><button type="button" data-s="${s.id}" class="n g${s.grade}"><span>${s.no}</span><b>${s.name}</b><small>${s.id}</small></button>${kids(s.no).length ? `<ul>${kids(s.no).map(node).join('')}</ul>` : ''}</li>`;
$('iat').innerHTML = `<div>${tree('1')}</div><div>${['2', '3', '4', '5'].map(tree).join('')}</div>`;
function tree(no) { const s = byId[(sorted.find(x => x.no === no) || {}).id]; return `<ul class="root">${s ? node(s) : `<li><div class="n"><span>5</span><b>공통</b><small>어느 화면에서나 나타나요</small></div><ul>${kids('5').map(node).join('')}</ul></li>`}</ul>`; }

// 화면 목록
let area = '';
$('af').innerHTML = `<button type="button" data-a="" aria-pressed="true">전체</button>` + Object.entries(AREAS).map(([k, v]) => `<button type="button" data-a="${k}" aria-pressed="false">${v}</button>`).join('');
function rows() {
  const q = $('q').value.trim().toLowerCase();
  const list = SCREENS.filter(s => (!area || s.id.includes(`-${area}-`)) && (!q || [s.id, s.name, s.c, s.ev, s.type, s.el].join(' ').toLowerCase().includes(q)));
  $('cnt').textContent = list.length ? `${list.length}개 화면` : '맞는 화면이 없어요. 검색어를 지우거나 영역을 전체로 바꿔 보세요.';
  $('rows').innerHTML = list.map(s => `<tr data-s="${s.id}"><td>${link(s.id)}</td><td><b>${s.name}</b></td><td>${s.no}</td><td>${s.type}</td><td>${s.grade}</td><td>${s.st.map(x => x[0]).join(' ')}</td><td>${chips(s.ev)}</td></tr>`).join('');
}
$('q').oninput = rows;
$('af').onclick = e => { const b = e.target.closest('button'); if (!b) return; area = b.dataset.a; [...$('af').children].forEach(x => x.setAttribute('aria-pressed', x === b)); rows(); };
rows();

// 유저 플로우
$('fl').innerHTML = FLOWS.map(f => `<article class="flow"><h3>${f.id} ${f.name}</h3><p>${f.goal} <span>완료 기준: ${f.done}</span></p><div class="scroll" tabindex="0" role="region" aria-label="${f.name} 흐름"><div class="lanes" style="--n:${f.steps.length}">
${[['사용자', 0], ['화면', 1], ['시스템', 2], ['분기와 예외', 3], ['이벤트', 4]].map(([n, k]) => `<b>${n}</b>` + f.steps.map(s => `<div class="l${k}${s[k] ? '' : ' no'}">${k === 1 ? (byId[s[1]] ? `<button type="button" data-s="${s[1]}"><strong>${byId[s[1]].name}</strong>${s[1]}</button>` : s[1]) : k === 4 ? chips(s[4]) : link(s[k])}</div>`).join('')).join('')}</div></div></article>`).join('');

$('ev').innerHTML = EVENTS.map(([n, w, s, p, k]) => `<tr${k ? ' class="fun"' : ''}><td><code>${n}</code>${k ? ` <small>퍼널 ${k}</small>` : ''}</td><td>${w}</td><td>${link(s)}</td><td>${p}</td></tr>`).join('');

// 화면 상세
const dlg = $('dlg');
function open(id) {
  const s = byId[id], i = SCREENS.indexOf(s), at = d => SCREENS[(i + d + SCREENS.length) % SCREENS.length].id;
  const flows = FLOWS.filter(f => f.steps.some(t => t[1] === id)).map(f => f.id + ' ' + f.name);
  const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : '';
  $('db').innerHTML = `<div class="dbar"><button type="button" data-s="${at(-1)}">이전 화면</button><button type="button" data-s="${at(1)}">다음 화면</button><button type="button" data-x>닫기</button></div>
  <div class="dgrid">${NO_SHOT.includes(id) ? '<p class="ns">이 화면은 아직 캡처가 없어요</p>' : `<img src="../images/${id}.webp" width="780" height="1688" alt="${s.name} 화면">`}
  <div><h2 id="dt">${s.name}</h2><p class="meta">${id}, ${s.type}, 등급 ${s.grade} <code>${s.el}</code></p><p class="goal">${s.goal}</p><dl>
  ${row('진입', link(s.from))}${row('이동', link(s.to))}
  ${row('상태', `<ul>${s.st.map(([c, n]) => `<li><b>${c}</b> ${link(n)}</li>`).join('')}</ul>`)}
  ${row('규칙', s.rule.length ? `<ul>${s.rule.map(r => `<li>${link(r)}</li>`).join('')}</ul>` : '')}
  ${row('컴포넌트', s.c.split(' ').map(c => `<a href="#${c}" data-c>${c} ${COMPONENTS.flatMap(g => g[1]).find(x => x[0] === c)[1]}</a>`).join(' '))}
  ${row('이벤트', chips(s.ev))}${row('흐름', flows.join('<br>'))}</dl></div></div>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-c]'), s = e.target.closest('[data-s]');
  if (e.target.closest('[data-x]') || e.target === dlg || c) return dlg.close();
  if (s) open(s.dataset.s);
});
dlg.addEventListener('keydown', e => { const b = $('db').querySelectorAll('.dbar button'); if (e.key === 'ArrowLeft') b[0].click(); if (e.key === 'ArrowRight') b[1].click(); });

// 지금 보는 섹션을 목차에 표시해요
const navs = [...document.querySelectorAll('aside nav a')];
const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navs.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-15% 0px -80% 0px' });
navs.forEach(a => { const t = $(a.hash.slice(1)); if (t) spy.observe(t); });
