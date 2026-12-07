// Кусочки разметки, которые повторяются на разных страницах: аватар, карточка человека, кадр проекта.
import { esc, ini, money, fd, add } from './utils.js';
import { rat, freeOn, nextFree } from './store.js';
import { ic } from './icons.js';

export const hash = s => [...String(s)].reduce((a, ch) => (a*31 + ch.charCodeAt(0)) >>> 0, 7);
const fno = id => String(hash(id) % 900 + 100);   // «номер кадра» — постоянный для человека/проекта

// ----- «Фото»-заглушка: силуэт с размытием в движении и зерном (пока нет настоящих фото) -----
const TONES = [['#cdc6ba','#3a3632'],['#b8b0a3','#2c2a27'],['#3a3734','#8f877b'],['#d9d3c8','#8e4a44'],['#8e4a44','#2c2a27'],['#55504a','#b8b0a3']];   // приглушённые «плёночные» тона
const BODY = '<circle cx="50" cy="40" r="15"/><path d="M14 106c0-29 16-46 36-46s36 17 36 46z"/>';
const figure = (x, s, fg) => `<g transform="translate(${x} ${100-100*s}) scale(${s})">
  <g fill="${fg}" opacity=".35" filter="url(#mblur)" transform="translate(12 0)">${BODY}</g><g fill="${fg}" opacity=".9" filter="url(#soft)">${BODY}</g></g>`;
export const shot = (key, people = 1) => { const h = hash(key); const [bg, fg] = TONES[h % TONES.length];
  const figs = people === 1 ? figure(-8 + h % 20, 1, fg)
    : [0, 1, 2].slice(0, people).map(k => figure(-30 + k*44 + (h >> k) % 12, .62 + ((h >> (k+2)) % 4)/14, fg)).join('');
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${figs}
    <rect width="100" height="100" filter="url(#grit)" opacity=".3" style="mix-blend-mode:multiply"/></svg>`; };

// Квадратный аватар: чёрно-белое фото или инициалы
export const avatar = c => c.photo ? `<img class="av" src="${esc(c.photo)}" alt="">` : `<div class="av">${esc(ini(c.name))}</div>`;
export const who = c => `<div class="who">${avatar(c)}<div><b>${esc(c.name)}</b><span>${esc(c.roles.join(', '))}</span></div></div>`;

// Карточка человека = кадр плёнки: фото сверху, номер кадра, имя крупно, профессия капслоком
export const crewCard = c => { const r = rat(c); const f = freeOn(c, add(0)); const nf = nextFree(c);
  return `<button class="card" data-open="${esc(c.id)}">
  <div class="poster"><div class="perf"></div><div class="shot">${c.photo?`<img src="${esc(c.photo)}" alt="">`:shot(c.id)}<span class="fno">№ ${fno(c.id)}</span></div><div class="perf"></div></div>
  <div class="cbody">
    <span class="by">${esc(c.roles.join(' / '))}</span>
    <b class="cname">${esc(c.name)}</b>
    <div class="cm"><span>${esc(c.city)} · опыт ${esc(c.exp)} г.</span><span class="price">${money(c.rate)}<small>/смена</small></span></div>
    <div class="tags">${c.skills.slice(0,3).map(s=>`<span class="tag">${esc(s)}</span>`).join('')}</div>
    <div class="cf">${f?'<span class="pill free">Свободен(а) сегодня</span>':`<span class="pill busy">Свободен(а) с ${nf?fd(nf):'—'}</span>`}
    ${r?`<span class="rate"><b>★ ${r}</b> · ${c.reviews.length}</span>`:'<span class="rate">нет отзывов</span>'}</div>
  </div></button>`; };

// Кадр проекта: перфорация, «сцена» с несколькими фигурами, номер кадра, тип и даты
export const dates = p => `${fd(p.start)}${p.end!==p.start?' – '+fd(p.end):''}`;
export const poster = p => `<div class="poster"><div class="perf"></div><div class="shot">${shot(p.id+p.title, 3)}
  <span class="fno">К-${fno(p.id)}</span>
  <div class="pt"><span class="chip">${esc(p.type)}</span><span class="chip r">${ic('cal').replace('class="i"','class="i" style="width:12px;height:12px"')}${dates(p)}</span></div></div>
  <div class="perf"></div></div>`;
