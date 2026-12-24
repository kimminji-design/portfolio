const $ = id => document.getElementById(id);
const byId = Object.fromEntries(SCREENS.map(s => [s.id, s]));
const COMPS = COMPONENTS.flatMap(([g, l]) => l.map(c => ({ no: c[0], name: c[1], cls: c[2], use: c[3], demo: c[4], spec: c[5], rule: c[6], group: g })));
const byNo = Object.fromEntries(COMPS.map(c => [c.no, c]));
const link = t => t.replace(/JR-[A-Z]{2}-\d{3}/g, id => byId[id] ? `<a class="id" href="#${id}">${id}</a>` : id);
const tags = ev => ev.split(' ').filter(Boolean).map(e => `<code>${e}</code>`).join(' ');
const shot = (id, alt = '') => NO_SHOT.includes(id) ? '<span class="ph no"><span>캡처 없음</span></span>' : `<span class="ph"><img loading="lazy" src="../images/${id}.webp" width="780" height="1688" alt="${alt}"></span>`;
const press = (box, b) => [...box.children].forEach(x => x.setAttribute('aria-pressed', x === b));

// 개요
$('banner').innerHTML = [['C-18', 'C-02', 'C-21'], ['C-23', 'C-17', 'C-01', 'C-28'], ['C-22', 'C-19', 'C-29', 'C-04']].map(col => `<div>${col.map(n => byNo[n].demo).join('')}</div>`).join('');
$('banner').classList.add('ui');
$('cards').innerHTML = [
  ['color', '파운데이션', '컬러, 타이포그래피, 간격, 모션', `<div class="cc">${['--blue', '--g900', '--g700', '--g500', '--g300', '--g100'].map(n => `<i style="background:${COLORS.find(c => c[0] === n)[1]}"></i>`).join('')}</div>`],
  ['components', '컴포넌트', `${COMPS.length}개의 스펙과 쓰는 규칙`, `<div class="ui cu">${byNo['C-03'].demo}${byNo['C-02'].demo}</div>`],
  ['screens', '화면', `${SCREENS.length}개 화면의 명세와 상태`, `<div class="cs">${['JR-HM-002', 'JR-RT-001', 'JR-ST-003'].map(i => shot(i)).join('')}</div>`],
  ['flows', '유저 플로우', `핵심 흐름 ${FLOWS.length}개와 예외`, `<div class="cf">${FLOWS[0].steps.slice(3).map(s => `<span>${byId[s[1]].name.replace(/\(.*/, '')}</span>`).join('')}</div>`],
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
  ${lane('화면', s => byId[s[1]] ? `<a class="st1" href="#${s[1]}">${shot(s[1])}<strong>${byId[s[1]].name.replace(/\(.*/, '')}</strong><small>${s[1]}</small></a>` : `<div class="st1"><span class="ph no"><span>${s[1]}</span></span><strong>${s[1]}</strong><small>앱 밖</small></div>`)}
  ${lane('시스템', s => `<p>${s[2]}</p>`)}
  ${lane('예외', s => s[3] ? `<p class="ex">${link(s[3])}</p>` : '<p></p>')}
  ${lane('이벤트', s => `<p>${tags(s[4])}</p>`)}</div></div>`;
}

// 이벤트
$('fun').innerHTML = EVENTS.filter(e => e[4]).map(e => `<li><b>${e[1]}</b><code>${e[0]}</code></li>`).join('');
$('ev').innerHTML = EVENTS.map(([n, w, s, p]) => `<tr><td>${n}</td><td>${w}</td><td>${link(s)}</td><td>${p}</td></tr>`).join('');

// 상세: 컴포넌트와 화면
const pager = (list, i, k, n) => `<nav class="pg" aria-label="이전과 다음">${[-1, 1].map(d => { const x = list[i + d]; return x ? `<a href="#${x[k]}"><small>${d < 0 ? '이전' : '다음'}</small>${x[n]}</a>` : '<span></span>'; }).join('')}</nav>`;
function comp(no) {
  const c = byNo[no], used = SCREENS.filter(s => s.c.split(' ').includes(no));
  $('detail').innerHTML = `<p class="bc"><a href="#components">컴포넌트</a> / ${c.group}</p><h1>${c.name}</h1><p class="ld">${c.use}</p>
  <div class="pv ui" id="pv"><div class="sg" role="group" aria-label="견본 테마"><button type="button" aria-pressed="true">라이트</button><button type="button" aria-pressed="false">다크</button></div>${c.demo}</div>
  <div class="two"><div><h2>스펙</h2><ul class="sp">${c.spec.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2>쓰는 규칙</h2><p>${c.rule}</p><p class="mt0">번호 ${no}${c.cls ? `<br>클래스 ${c.cls}` : ''}</p></div></div>
  ${used.length ? `<h2>쓰인 화면</h2><div class="sgd">${used.map(s => `<a href="#${s.id}">${shot(s.id)}<b>${s.name}</b><small>${s.id}</small></a>`).join('')}</div>` : ''}${pager(COMPS, COMPS.indexOf(c), 'no', 'name')}`;
  const g = $('pv').firstElementChild;
  g.onclick = e => { const b = e.target.closest('button'); if (b) { press(g, b); $('pv').dataset.ui = b === g.lastElementChild ? 'dark' : ''; } };
}
function screen(id) {
  const s = byId[id], fl = FLOWS.filter(f => f.steps.some(t => t[1] === id));
  const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
  $('detail').innerHTML = `<div class="sd"><div class="sv">${shot(id, s.name + ' 화면')}</div><div><p class="bc"><a href="#screens">화면 목록</a> / ${id}</p><h1>${s.name}</h1><p class="ld">${s.goal}</p>
  <dl>${row('유형', `${s.type}, 등급 ${s.grade}, IA ${s.no}`)}${row('진입', link(s.from))}${row('이동', s.to.split(' ').every(x => byId[x]) ? s.to.split(' ').map(x => `<a class="id" href="#${x}">${byId[x].name}</a>`).join(', ') : link(s.to))}
  ${row('상태', `<ul class="stl">${s.st.map(([c, n]) => `<li><b>${c}</b><span>${link(n)}</span></li>`).join('')}</ul>`)}${row('규칙', s.rule.length ? `<ul>${s.rule.map(r => `<li>${link(r)}</li>`).join('')}</ul>` : '')}
  ${row('컴포넌트', s.c.split(' ').map(c => `<a class="id" href="#${c}">${byNo[c].name}</a>`).join(', '))}${row('이벤트', tags(s.ev))}${row('흐름', fl.map(f => `<a class="id" href="#${f.id}">${f.name}</a>`).join('<br>'))}${row('코드', s.el)}</dl></div></div>${pager(SCREENS, SCREENS.indexOf(s), 'id', 'name')}`;
}

// 주소의 # 뒤 값으로 페이지를 바꿔요
const pages = [...document.querySelectorAll('[data-p]')], navs = [...$('nav').querySelectorAll('a')];
let first = true;
function go() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (h === 'main') return;
  let p = h, nav = h;
  if (byNo[h]) { comp(h); p = 'detail'; nav = 'components'; }
  else if (byId[h]) { screen(h); p = 'detail'; nav = 'screens'; }
  else if (h === 'flows' || FLOWS.some(f => f.id === h)) { flow(h === 'flows' ? 'F-01' : h); p = nav = 'flows'; }
  else if (!pages.some(x => x.dataset.p === h)) p = nav = 'home';
  pages.forEach(x => x.hidden = x.dataset.p !== p);
  navs.forEach(a => a.hash === '#' + nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const t = pages.find(x => !x.hidden).querySelector('h1');
  document.title = (p === 'home' ? '' : t.textContent + ' | ') + '주유경로 디자인 시스템';
  document.body.classList.remove('open'); $('mb').setAttribute('aria-expanded', false);
  if (!first) { if (!FLOWS.some(f => f.id === h)) scrollTo({ top: 0, behavior: 'instant' }); t.tabIndex = -1; t.focus({ preventScroll: true }); }
  first = false;
}
addEventListener('hashchange', go);
$('mb').onclick = () => $('mb').setAttribute('aria-expanded', document.body.classList.toggle('open'));
go();
