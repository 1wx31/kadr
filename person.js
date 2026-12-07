// Полный профиль человека в выезжающей панели: навыки, техника, опыт, календарь, отзывы, приглашение.
// Открывается по клику на любой элемент с data-open="id" на любой странице.
import { $, esc, add, pd, fm, money, stars } from './utils.js';
import { S, save, byId, curProject, rat, freeOn, fitsRole } from './store.js';
import { openM, closeM, toast, render } from './ui.js';
import { avatar } from './cards.js';
import { ic } from './icons.js';

const WD = ['вс','пн','вт','ср','чт','пт','сб'];

const profile = id => { const c = byId(id); if (!c) return; const r = rat(c);
  const days = Array.from({length:21}, (_, i) => add(i));
  const mine = curProject();
  const ri = mine ? mine.roles.findIndex(rl => fitsRole(c, rl) && !rl.apps.some(a => a.id === c.id)) : -1;
  const pf = c.link ? `<a class="btn red" href="${esc(/^https?:\/\//.test(c.link)?c.link:'https://'+c.link)}" target="_blank" rel="noopener">${ic('play')}Открыть портфолио</a>`
    : `<button class="btn red" data-sample-pf>${ic('play')}Открыть портфолио</button>`;
  openM(`<div class="ph">${avatar(c)}<div>
    <div class="ph-name">${esc(c.name)}</div><div class="ph-roles">${esc(c.roles.join(', '))}</div>
    <div class="ln"><span>${ic('pin')}${esc(c.city)}</span><span>${ic('send')}${esc(c.tg)}</span></div></div></div>
  <div class="kpis"><div class="kpi"><span>Ставка / смена</span><b>${money(c.rate)}</b></div><div class="kpi"><span>Опыт</span><b>${esc(c.exp)} г.</b></div><div class="kpi"><span>Рейтинг</span><b class="${r?'star':''}">${r?'★ '+r:'—'}</b></div></div>
  <div class="acts">${pf}${ri>=0?`<button class="btn ghost" data-inv="${esc(c.id)}|${ri}">${ic('plus')}Пригласить в «${esc(mine.title)}»</button>`:''}</div>
  <h3>Навыки</h3><div class="tags">${c.skills.map(s=>`<span class="tag">${esc(s)}</span>`).join('')}</div>
  ${c.gear?`<h3>Техника</h3><p>${esc(c.gear)}</p>`:''}
  ${c.actor?`<h3>Актёрские данные</h3><p>${c.actor.sex==='ж'?'Женщина':'Мужчина'}, игровой возраст ${esc(c.actor.amin)}–${esc(c.actor.amax)}, рост ${esc(c.actor.h)} см. ${esc(c.actor.look)}</p>`:''}
  ${c.files.length?`<h3>Файлы портфолио</h3><div class="flist">${c.files.map(f=>`<div class="fi"><span class="ln" style="color:var(--ink)">${ic('file')}${esc(f.n)}</span><span class="note" style="padding-right:8px">${esc(f.s)}</span></div>`).join('')}</div>`:''}
  <h3>Опыт работы</h3><div class="hist">${c.hist.map(h=>`<div class="hi"><span class="dt">${esc(fm(h.w))}</span><span><b>${esc(h.p)}</b> — ${esc(h.r)}, ${esc(h.where)}</span></div>`).join('')}</div>
  <h3>Образование</h3><p>${esc(c.edu||'Профильного образования нет')}</p>
  <h3>Когда свободен(а): ближайшие 3 недели</h3><div class="cal">${days.map(d=>{const fr=freeOn(c,d);const dt=pd(d);return `<span class="${fr?'fr':'bz'}" title="${fr?'свободен':'занят'}"><small>${WD[dt.getDay()]}</small>${dt.getDate()}</span>`}).join('')}</div>
  <div class="legend"><span><i class="fr"></i>свободен</span><span><i class="bz"></i>занят</span></div>
  <h3>Отзывы (${c.reviews.length})</h3>
  ${c.reviews.length?c.reviews.map(v=>`<div class="rev"><span class="stars">${stars(v.s)}</span> <b>${esc(v.by)}</b><br>${esc(v.t)}</div>`).join(''):'<p class="note">Отзывов пока нет.</p>'}`);
};

document.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) profile(o.dataset.open); });

$('#mod').addEventListener('click', e => {
  if (e.target.closest('[data-sample-pf]')) { toast('Это пример профиля: портфолио не загружено'); return; }
  const b = e.target.closest('[data-inv]'); if (!b) return;
  const [id, i] = b.dataset.inv.split('|'); const c = byId(id); const p = curProject();
  const rl = p.roles[+i]; rl.apps.push({id:c.id, st:'inv'}); save(); closeM(); toast(`${c.name} приглашён(а) на вакансию «${rl.role}»`); render();
});
