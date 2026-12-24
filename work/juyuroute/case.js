// 2026-12-24 앱 검색 결과(광안리해수욕장 → 김해국제공항, 휘발유 5만원). 카드 할인은 GS칼텍스 10%.
const AMOUNT = 50000, KM_PER_L = 12;
const stations = [
  { name: '명성주유소', price: 1744, min: 5, km: 0.2, gs: true },
  { name: '도매주유소', price: 1754, min: 6, km: 1.4, gs: true },
  { name: '김해공항주유소', price: 1769, min: 3, km: 0.8, gs: true },
  { name: '젤코바', price: 1754, min: 4, km: 0 },
  { name: '우경주유소', price: 1749, min: 10, km: 1.1 },
  { name: '진성3주유소', price: 1749, min: 7, km: 1.3 },
  { name: '사랑드림주유소', price: 1785, min: 0, km: 0 },
  { name: '가야대로주유소', price: 1749, min: 11, km: 0 },
  { name: '태화주유소', price: 1749, min: 16, km: 0.1 },
];
const lim = document.getElementById('lim'), card = document.getElementById('card');
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';

// 실질 가격(원/L) = (주유 금액 + 우회 연료비 − 카드 할인) ÷ 주유량
function perLiter(s) {
  const liters = AMOUNT / s.price;
  const detour = s.km / KM_PER_L * s.price;
  const discount = card.checked && s.gs ? AMOUNT * 0.1 : 0;
  return (AMOUNT + detour - discount) / liters;
}
const rank = document.getElementById('rank');
const items = stations.map(s => {
  const li = document.createElement('li');
  li.innerHTML = `<span>${s.name}<small>+${s.min}분, +${s.km.toFixed(1)}km</small></span><b><em></em><small>리터당 ${won(s.price)}</small></b>`;
  return { ...s, li };
});
const still = matchMedia('(prefers-reduced-motion: reduce)');
function draw() {
  const max = +lim.value;
  const before = new Map(items.map(s => [s, s.li.getBoundingClientRect().top]));
  const list = items.map(s => ({ s, real: perLiter(s), ok: s.min <= max })).sort((a, b) => b.ok - a.ok || a.real - b.real);
  list.forEach(({ s, real, ok }, i) => {
    s.li.className = i ? (ok ? '' : 'out') : 'top';
    s.li.querySelector('em').textContent = won(real);
    rank.append(s.li);
  });
  // 순서가 바뀐 줄만 원래 자리에서 새 자리로 움직인다
  if (!still.matches) items.forEach(s => {
    const d = before.get(s) - s.li.getBoundingClientRect().top;
    if (d && before.get(s)) s.li.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0,0,.15,1)' });
  });
  lim.style.setProperty('--p', max / lim.max * 100 + '%');
  document.getElementById('limv').textContent = max ? max + '분까지' : '돌아가지 않기';
  document.getElementById('say').textContent = `예시 9곳 중 실질 가격이 가장 낮은 곳은 ${list[0].s.name}다`;
}
lim.addEventListener('input', draw);
card.addEventListener('change', draw);
draw();
