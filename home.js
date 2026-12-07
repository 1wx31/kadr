// Главная: афиша, поиск, цифры вызывного листа, кадры проектов и людей, цитата из отзывов.
import { $, esc, add, range, pd, stars } from '../utils.js';
import { ROLES } from '../data.js';
import { S, freeOn } from '../store.js';
import { crewCard, poster } from '../cards.js';
import { ic } from '../icons.js';
import { renderCrew } from './crew.js';

export const renderHome = () => {
  $('#roleChips').innerHTML = ROLES.map(r => `<button type="button" data-role="${esc(r)}">${esc(r)}</button>`).join('');

  // Цифры вызывного листа считаются из настоящих данных
  $('#stCrew').textContent = S.crew.length;
  $('#stProj').textContent = S.open.length;
  $('#stFree').textContent = S.crew.filter(c => freeOn(c, add(0))).length;
  $('#stRoles').textContent = S.open.reduce((n, p) => n+p.roles.length, 0);
  $('#stDate').textContent = 'Съёмочный день · ' + pd(add(0)).toLocaleDateString('ru-RU');

  // (01) Проекты — кадры плёнки
  $('#hProj').innerHTML = S.open.map(p => `<article class="pcard">${poster(p)}<div class="in">
    <span class="by">${esc(p.producer)}</span>
    <h3>${esc(p.title)}</h3>
    <p class="ln">${ic('pin')}<span>${esc(p.city)}, ${esc(p.addr)}</span></p>
    <p class="caps">${p.roles.map(r => esc(r.role)).join(' / ')}</p>
    <a class="btn ghost sm" href="#castings">Смотреть вакансии${ic('arrow')}</a></div></article>`).join('');

  // (02) Свободны на этой неделе
  const wk = S.crew.filter(c => range(add(0), add(6)).some(d => freeOn(c, d))).slice(0, 4);
  $('#hFree').innerHTML = wk.map(crewCard).join('');

  // Красный блок: самый короткий отзыв на «5» из базы
  const all = S.crew.flatMap(c => c.reviews.map(v => ({...v, c}))).filter(v => v.s === 5).sort((a, b) => a.t.length - b.t.length);
  const q = all[0];
  $('#hQuote').innerHTML = q ? `<div class="wrap"><span class="qmark" aria-hidden="true">“</span><div>
    <blockquote>${esc(q.t)}</blockquote>
    <cite><span class="stars">${stars(q.s)}</span><span>${esc(q.by)} — о работе ${esc(q.c.name)}, ${esc(q.c.roles[0])}</span></cite></div></div>` : '';
  $('#hQuote').hidden = !q;
};

// Клик по профессии → каталог с этим фильтром
$('#roleChips').addEventListener('click', e => { const b = e.target.closest('[data-role]'); if (!b) return;
  $('#fRole').value = b.dataset.role; $('#fCity').value = ''; $('#fDate').value = ''; renderCrew(); location.hash = 'crew'; });

// Поиск на первом экране → переносим выбранное в фильтры каталога
$('#hSearch').addEventListener('submit', e => { e.preventDefault();
  $('#fRole').value = $('#hRole').value; $('#fCity').value = $('#hCity').value; $('#fDate').value = $('#hDate').value; $('#q').value = '';
  renderCrew(); location.hash = 'crew'; });

// Тайм-код на афише: часы:минуты:секунды:кадры (25 кадров в секунду). Стоит на месте, если анимация выключена.
const tc = $('#tc');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tick = () => { const d = new Date(); const p = n => String(n).padStart(2, '0');
  tc.textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}:${p(Math.floor(d.getMilliseconds()/40))}`; };
tick(); if (!still) setInterval(() => { if (!document.hidden && !$('[data-view="home"]').hidden) tick(); }, 80);
