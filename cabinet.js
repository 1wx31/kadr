// «Кабинет продюсера»: вкладки проектов, вакансии, отклики, шорт-лист, утверждение, отзывы, подбор из базы.
// Форма «+ Новый проект» живёт отдельно, в new-project.js.
import { $, esc, fd, money, nshift } from '../utils.js';
import { STL } from '../data.js';
import { S, save, byId, curProject, reqTxt, fitsRole, freeRange } from '../store.js';
import { openM, closeM, toast, render } from '../ui.js';
import { who } from '../cards.js';
import { ic } from '../icons.js';

export const renderCab = () => {
  $('#ptabs').innerHTML = S.mine.map(p => `<button class="btn ghost sm ${p.id===S.cur?'on':''}" data-tab="${esc(p.id)}">${esc(p.title)}</button>`).join('');
  const p = curProject();
  if (!p) { $('#pbody').innerHTML = '<div class="empty">Создайте первый проект, чтобы начать кастинг.</div>'; return; }
  const done = p.roles.filter(r => r.apps.some(a => a.st === 'ok')).length;
  const pct = p.roles.length ? done/p.roles.length : 0;
  $('#pbody').innerHTML = `<div class="sheet"><div class="clapband"></div><div class="sh-head"><div>
    <span class="eyebrow"><span class="rec"></span>${esc(p.type)} · ${fd(p.start)} – ${fd(p.end)}</span>
    <h2>${esc(p.title)}</h2>
    <p class="ln">${ic('pin')}<span>Адрес: ${esc(p.city)}, ${esc(p.addr)}</span></p><p class="desc">${esc(p.desc)}</p></div>
    <div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" stroke-dasharray="${(pct*326.7).toFixed(1)} 327"/></svg>
      <div><b>${done}/${p.roles.length}</b><span>вакансий закрыто</span></div></div></div></div>`+
  p.roles.map((r, i) => `<div class="role ${r.apps.some(a=>a.st==='ok')?'done':''}"><div class="role-h"><div><h3>${esc(r.role)}</h3>
    <div class="facts"><span class="price">${money(r.pay)}<small>/смена</small></span><span>${nshift(r.shifts)}</span></div>
    <div class="d">Навыки: ${esc(r.skills)}</div>${r.req?`<div class="d">Требования: ${esc(reqTxt(r))}</div>`:''}</div>
    <div class="acts"><button class="btn ghost sm" data-copy="${i}">${ic('link')}Ссылка на отклик</button><button class="btn sm" data-match="${i}">${ic('search')}Подобрать из базы</button></div></div>`+
    (r.apps.length ? r.apps.map(a => { const c = byId(a.id); if (!c) return '';
      return `<div class="app"><div data-open="${esc(c.id)}" style="cursor:pointer">${who(c)}</div><span class="st ${a.st}">${STL[a.st]}</span><div class="bs">
      ${a.st!=='ok'?`<button class="btn ghost sm" data-st="${i}|${esc(c.id)}|short">В шорт-лист</button><button class="btn sm" data-st="${i}|${esc(c.id)}|ok">Утвердить</button><button class="btn ghost sm" data-st="${i}|${esc(c.id)}|no">Отказать</button>`:`<button class="btn ghost sm" data-rev="${esc(c.id)}">★ Оставить отзыв</button>`}
      </div></div>`; }).join('') : '<div class="app"><span class="note">Откликов пока нет. Разошлите ссылку в чаты или подберите людей из базы.</span></div>')+'</div>').join('');
};

// Переключение между проектами
$('#ptabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; S.cur = b.dataset.tab; save(); render(); });

// Кнопки внутри проекта
$('#pbody').addEventListener('click', async e => {
  const p = curProject(); if (!p) return;

  // «Ссылка на отклик»
  const cp = e.target.closest('[data-copy]');
  if (cp) { const link = `kadr.kz/c/${p.id}-${cp.dataset.copy}`;
    try { await navigator.clipboard.writeText(link); toast('Ссылка скопирована (демо): '+link); } catch (err) { toast('Ссылка на отклик (демо): '+link); } return; }

  // «В шорт-лист» / «Утвердить» / «Отказать»
  const st = e.target.closest('[data-st]');
  if (st) { const [i, id, v] = st.dataset.st.split('|'); const a = p.roles[+i].apps.find(x => x.id === id); a.st = v; save(); render(); toast(`${byId(id).name}: ${STL[v].toLowerCase()}`); return; }

  // «Подобрать из базы»: свободны все дни съёмок, тот же город, подходят по требованиям
  const m = e.target.closest('[data-match]');
  if (m) { const r = p.roles[+m.dataset.match]; const list = S.crew.filter(c => fitsRole(c, r) && c.city === p.city && freeRange(c, p.start, p.end) && !r.apps.some(a => a.id === c.id));
    openM(`<h2>${esc(r.role)}</h2><p class="note">Свободны все дни ${fd(p.start)}–${fd(p.end)}, город ${esc(p.city)}${r.req?', подходят по требованиям':''}, ещё не откликались</p>`+
    (list.length ? list.map(c => `<div class="app"><div data-open="${esc(c.id)}" style="cursor:pointer">${who(c)}</div><span class="pay">${money(c.rate)}</span><button class="btn red sm" data-addinv="${+m.dataset.match}|${esc(c.id)}">Пригласить</button></div>`).join('') : '<div class="empty">Подходящих свободных людей в базе нет. Попробуйте срочный поиск или разошлите ссылку.</div>')); return; }

  // «Оставить отзыв»
  const rv = e.target.closest('[data-rev]');
  if (rv) { const c = byId(rv.dataset.rev); openM(`<h2>Отзыв: ${esc(c.name)}</h2><form id="rvForm" style="display:grid;gap:12px;margin-top:14px">
    <label class="f">Оценка<select id="rvS"><option value="5">5 — отлично</option><option value="4">4 — хорошо</option><option value="3">3 — нормально</option><option value="2">2 — плохо</option><option value="1">1 — очень плохо</option></select></label>
    <label class="f">Комментарий<textarea id="rvT" placeholder="Пришёл вовремя? Как работал?"></textarea></label>
    <input type="hidden" id="rvId" value="${esc(c.id)}"><button class="btn red" type="submit">Опубликовать отзыв</button></form>`); }
});

// «Пригласить» в окне подбора
$('#mod').addEventListener('click', e => { const b = e.target.closest('[data-addinv]'); if (!b) return; const [i, id] = b.dataset.addinv.split('|'); const p = curProject();
  p.roles[+i].apps.push({id, st:'inv'}); save(); b.outerHTML = '<span class="st inv">Приглашён</span>'; toast(`${byId(id).name} получил(а) приглашение`); render(); });

// Отправка отзыва
$('#mod').addEventListener('submit', e => { if (e.target.id !== 'rvForm') return; e.preventDefault(); const p = curProject(); const c = byId($('#rvId').value);
  c.reviews.unshift({by: p ? p.title : 'Продюсер', s: +$('#rvS').value, t: $('#rvT').value.trim() || 'Без комментария'}); save(); closeM(); toast('Отзыв опубликован в профиле'); render(); });
