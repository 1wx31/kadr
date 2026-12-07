// «Открытые проекты»: лента вакансий с кнопкой «Откликнуться».
import { $, esc, money, nshift } from '../utils.js';
import { S, save, reqTxt } from '../store.js';
import { toast } from '../ui.js';
import { poster } from '../cards.js';
import { ic } from '../icons.js';

const roleLine = r => `<b>${esc(r.role)}</b>
  <div class="facts"><span class="price">${money(r.pay)}<small>/смена</small></span><span>${nshift(r.shifts)}</span></div>
  <span class="d">Навыки: ${esc(r.skills)}</span>${r.req?`<span class="d">Требования: ${esc(reqTxt(r))}</span>`:''}`;

export const renderCast = () => { const role = $('#cRole').value;
  const list = S.open.filter(p => !role || p.roles.some(r => r.role === role));
  $('#castList').innerHTML = list.length ? list.map(p => `<article class="proj">${poster(p)}<div>
    <div class="proj-h"><p class="by">${esc(p.producer)}</p><h3 class="ptitle">${esc(p.title)}</h3>
    <p class="ln">${ic('pin')}<span>Адрес: ${esc(p.city)}, ${esc(p.addr)}</span></p><p class="desc">${esc(p.desc)}</p></div>`+
    p.roles.map((r, i) => ({r, i})).filter(x => !role || x.r.role === role).map(({r, i}) => { const key = p.id+'|'+i; const done = S.applied.includes(key);
      return `<div class="rl"><div>${roleLine(r)}</div>${done?'<span class="st ok">Вы откликнулись</span>':`<button class="btn red sm" data-apply="${esc(key)}">Откликнуться</button>`}</div>`; }).join('')+'</div></article>').join('')
    : '<div class="empty">Пока нет проектов с такой вакансией.</div>';
};

$('#cRole').addEventListener('input', renderCast);
$('#castList').addEventListener('click', e => { const b = e.target.closest('[data-apply]'); if (!b) return;
  if (!S.me) { toast('Сначала создайте профиль, чтобы откликаться одной кнопкой'); location.hash = 'join'; return; }
  S.applied.push(b.dataset.apply); save(); toast('Отклик отправлен: продюсер увидит ваш профиль и портфолио'); renderCast(); });
