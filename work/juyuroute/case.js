// 2026-12-24 앱 검색 기록(광안리해수욕장 → 김해국제공항, 휘발유 5만원)
// [이름, 표시 가격, 추가 시간(분), 추가 거리(km), 카드 할인 여부, 그림에서의 가로·세로 위치(%)]
const AMOUNT = 50000, KM_PER_L = 12, ROWS = 7;
const stations = [
  ['사랑드림주유소', 1785, 0, 0, 0, 84.3, 67],
  ['김해공항주유소', 1769, 2.92, 0.791, 1, 7.8, 19.8],
  ['sk전포주유소', 1785, 3.73, 0.234, 0, 66.5, 63.3],
  ['젤코바', 1754, 3.95, 0, 0, 21.1, 61.2],
  ['명성주유소', 1744, 5.48, 0.227, 1, 26.7, 62.5],
  ['도매주유소', 1754, 6.17, 1.424, 1, 17.9, 61],
  ['진성3주유소', 1749, 6.57, 1.292, 0, 54.4, 46.4],
  ['부전주유소', 1825, 8.87, 0.067, 0, 61, 57.6],
  ['우경주유소', 1749, 9.58, 1.08, 0, 31.9, 59.6],
  ['주공에너지', 1759, 10.57, 2.638, 0, 46, 53.2],
  ['가야대로주유소', 1749, 10.73, 0, 0, 40.5, 60.8],
  ['용마주유소', 1749, 10.75, 0, 0, 36.8, 61.5],
  ['진성주유소', 1749, 11.27, 0.112, 0, 45.3, 53.4],
  ['경동주유소', 1774, 11.32, 1.588, 0, 37.5, 59.2],
  ['더블유케이에너지', 1749, 11.82, 1.713, 0, 31.9, 58.8],
  ['가금주유소', 1749, 14.07, 3.388, 0, 39.5, 59.5],
  ['스마트주유소', 1749, 14.2, 0.208, 0, 39.8, 60.8],
  ['서부산IC주유소', 1754, 14.28, 1.783, 0, 26.1, 68.7],
  ['세원주유소', 1754, 14.35, 1.948, 0, 26.2, 67.7],
  ['태화주유소', 1749, 15.73, 0.079, 0, 41.2, 61.4],
  ['대양주유소', 1749, 16.05, 1.34, 0, 61.9, 45.4],
].map(([name, price, min, km, gs, x, y]) => ({ name, price, min: Math.round(min), km, gs, x, y }));
const $ = id => document.getElementById(id);
const lim = $('lim'), card = $('card'), map = $('map'), rank = $('rank');
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';

// 실질 가격(원/L) = (주유 금액 + 우회 연료비 − 카드 할인) ÷ 주유량
function perLiter(s) {
  const liters = AMOUNT / s.price;
  const detour = s.km / KM_PER_L * s.price;
  const discount = card.checked && s.gs ? AMOUNT * 0.1 : 0;
  return (AMOUNT + detour - discount) / liters;
}
for (const s of stations) {
  s.dot = document.createElement('i');
  const ring = document.createElement('u');
  ring.style.cssText = s.dot.style.cssText = `left:${s.x}%;top:${s.y}%`;
  map.append(ring, s.dot);
  s.li = document.createElement('li');
  s.li.innerHTML = `<span>${s.name}<small>+${s.min}분, +${s.km.toFixed(1)}km</small></span><b><em></em><small>표시 가격 ${won(s.price)}</small></b>`;
}
const label = map.appendChild(document.createElement('em'));
const still = matchMedia('(prefers-reduced-motion: reduce)');
function draw() {
  const max = +lim.value;
  const before = new Map(stations.map(s => [s, s.li.isConnected ? s.li.getBoundingClientRect().top : null]));
  const list = stations.map(s => ({ s, real: perLiter(s), ok: s.min <= max })).sort((a, b) => b.ok - a.ok || a.real - b.real);
  list.forEach(({ s, ok }, i) => { s.dot.className = i ? (ok ? '' : 'out') : 'best'; });
  rank.replaceChildren(...list.slice(0, ROWS).map(({ s, real, ok }) => {
    s.li.className = ok ? '' : 'out';
    s.li.querySelector('em').textContent = won(real);
    return s.li;
  }));
  // 순서가 바뀐 줄만 원래 자리에서 새 자리로 움직인다
  if (!still.matches) for (const { s } of list.slice(0, ROWS)) {
    const from = before.get(s);
    const d = from === null ? 0 : from - s.li.getBoundingClientRect().top;
    if (d) s.li.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0,0,.15,1)' });
  }
  const best = list[0].s, count = list.filter(v => v.ok).length;
  label.textContent = best.name;
  // 지도 밖으로 나가는 말풍선은 안쪽으로 밀고, 꼬리는 계속 주유소를 가리키게 한다
  const half = label.offsetWidth / 2 + 8, at = best.x / 100 * map.clientWidth;
  label.style.cssText = `left:${best.x}%;top:${best.y}%;--dx:${Math.max(0, half - at) - Math.max(0, at + half - map.clientWidth)}px`;
  lim.style.setProperty('--p', max / lim.max * 100 + '%');
  $('limv').textContent = max ? max + '분까지' : '돌아가지 않기';
  $('say').textContent = count > 1 ? `${count}곳 중 ${best.name}의 실질 가격이 가장 낮다` : `들를 수 있는 곳은 ${best.name} 한 곳이다`;
}
lim.addEventListener('input', draw);
card.addEventListener('change', draw);
addEventListener('resize', draw);
draw();
