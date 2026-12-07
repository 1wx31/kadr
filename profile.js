// «Мой профиль»: анкета человека из крю или актёра. Фото, файлы, свободные даты, опыт, образование.
import { $, $$, esc, add, kb } from '../utils.js';
import { GEAR, ACT } from '../data.js';
import { S, save, byId } from '../store.js';
import { toast, render } from '../ui.js';

let jPhoto = null, jFiles = [], jFree = [], jHist = [];

// ----- Фото: уменьшаем до 320px, чтобы поместилось в браузер -----
const readImg = f => new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
  const k = Math.min(1, 320/Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width*k); cv.height = Math.round(im.height*k);
  cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/jpeg', .82)); }; im.src = r.result; }; r.readAsDataURL(f); });
const showPhoto = () => { $('#jPv').innerHTML = jPhoto ? `<img src="${esc(jPhoto)}" alt="Фото профиля">` : 'нет фото'; };
$('#jPhoto').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return;
  try { jPhoto = await readImg(f); showPhoto(); } catch (err) { toast('Не получилось открыть фото, попробуйте JPG или PNG'); } });

// ----- Файлы портфолио (пока запоминаются только название и размер) -----
const renderFiles = () => { $('#jFlist').innerHTML = jFiles.map((f, i) => `<div class="fi"><span>${esc(f.n)} <span class="note">${esc(f.s)}</span></span><button type="button" data-fdel="${i}" aria-label="Удалить файл">×</button></div>`).join(''); };
const addFiles = list => { [...list].forEach(f => jFiles.push({n:f.name, s:kb(f.size)})); renderFiles(); };
const dz = $('#jDrop');
dz.addEventListener('click', () => $('#jFiles').click());
dz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#jFiles').click(); } });
dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
dz.addEventListener('dragleave', () => dz.classList.remove('over'));
dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); addFiles(e.dataTransfer.files); });
$('#jFiles').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
$('#jFlist').addEventListener('click', e => { const d = e.target.closest('[data-fdel]'); if (!d) return; jFiles.splice(+d.dataset.fdel, 1); renderFiles(); });

// ----- Периоды, когда свободен -----
const renderFree = () => { $('#jFreeRows').innerHTML = jFree.map((r, i) => `<div class="rowbox" data-i="${i}" style="grid-template-columns:repeat(2,minmax(0,1fr))">
  ${jFree.length>1?`<button type="button" class="del" data-frdel="${i}" aria-label="Удалить период">×</button>`:''}
  <label class="f">Свободен(а) с<input type="date" data-k="a" value="${esc(r.a)}"></label><label class="f">по<input type="date" data-k="b" value="${esc(r.b)}"></label></div>`).join(''); };
$('#jFreeRows').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; jFree[+e.target.closest('[data-i]').dataset.i][k] = e.target.value; });
$('#jFreeRows').addEventListener('click', e => { const d = e.target.closest('[data-frdel]'); if (!d) return; jFree.splice(+d.dataset.frdel, 1); renderFree(); });
$('#jAddFree').addEventListener('click', () => { jFree.push({a:'', b:''}); renderFree(); });

// ----- Опыт работы -----
const renderHist = () => { $('#jHistRows').innerHTML = jHist.map((r, i) => `<div class="rowbox" data-i="${i}">
  ${jHist.length>1?`<button type="button" class="del" data-hdel="${i}" aria-label="Удалить проект">×</button>`:''}
  <label class="f w2">Проект<input data-k="p" value="${esc(r.p)}" placeholder="Короткий метр «Название»"></label>
  <label class="f w2">Должность на проекте<input data-k="r" value="${esc(r.r)}" placeholder="Звукорежиссёр"></label>
  <label class="f w2">Когда<input type="month" data-k="w" value="${esc(r.w)}"></label>
  <label class="f w2">Где<input data-k="where" value="${esc(r.where)}" placeholder="Город, студия"></label></div>`).join(''); };
$('#jHistRows').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; jHist[+e.target.closest('[data-i]').dataset.i][k] = e.target.value; });
$('#jHistRows').addEventListener('click', e => { const d = e.target.closest('[data-hdel]'); if (!d) return; jHist.splice(+d.dataset.hdel, 1); renderHist(); });
$('#jAddHist').addEventListener('click', () => { jHist.push({p:'', r:'', w:'', where:''}); renderHist(); });

// ----- Показываем «Технику» и «Актёрские данные» только тем, кому они нужны -----
const jRolesSel = () => $$('#jRoles input:checked').map(i => i.value);
const toggleJ = () => { const rs = jRolesSel();
  $('#jGearBox').classList.toggle('hidden', !rs.some(r => GEAR.includes(r)));
  $('#jActBox').classList.toggle('hidden', !rs.includes(ACT));
  $('#jEduBox').classList.toggle('hidden', $('#jEdu').value !== 'yes'); };
$('#jRoles').addEventListener('change', toggleJ); $('#jEdu').addEventListener('change', toggleJ);

// Заполняет форму: пустую для нового человека или данными уже созданного профиля
export const fillJoin = () => { const c = S.me && byId(S.me);
  $('#jTitle').textContent = c ? 'Мой профиль' : 'Профиль в KADR'; $('#jBtn').textContent = c ? 'Сохранить профиль' : 'Создать профиль'; $('#jErr').textContent = '';
  if (c) { jPhoto = c.photo; jFiles = c.files.slice(); jFree = c.free.map(([a, b]) => ({a, b})); jHist = c.hist.map(h => ({...h}));
    $('#jName').value = c.name; $('#jCity').value = c.city; $('#jExp').value = c.exp; $('#jRate').value = c.rate; $('#jSkills').value = c.skills.join(', '); $('#jGear').value = c.gear; $('#jLink').value = c.link; $('#jTg').value = c.tg;
    $('#jEdu').value = c.edu ? 'yes' : 'no'; $('#jEduT').value = c.edu || '';
    if (c.actor) { $('#jSex').value = c.actor.sex; $('#jAmin').value = c.actor.amin; $('#jAmax').value = c.actor.amax; $('#jH').value = c.actor.h; $('#jLook').value = c.actor.look; }
    $$('#jRoles input').forEach(i => i.checked = c.roles.includes(i.value)); }
  if (!jFree.length) jFree = [{a:add(0), b:add(30)}]; if (!jHist.length) jHist = [{p:'', r:'', w:'', where:''}];
  showPhoto(); renderFiles(); renderFree(); renderHist(); toggleJ(); };

// Очищает форму (для кнопки «Сбросить демо-данные»)
export const resetJoin = () => { jPhoto = null; jFiles = []; jFree = []; jHist = []; $('#jForm').reset(); };

// Проверка и сохранение профиля
$('#jForm').addEventListener('submit', e => { e.preventDefault();
  const v = id => $(id).value.trim(); const roles = jRolesSel(); const err = [];
  if (!jPhoto) err.push('фото'); if (!v('#jName')) err.push('имя'); if (!roles.length) err.push('профессия');
  if (v('#jExp') === '') err.push('опыт в годах'); if (!v('#jRate')) err.push('ставка'); if (!v('#jSkills')) err.push('навыки');
  if (roles.some(r => GEAR.includes(r)) && !v('#jGear')) err.push('техника');
  if (roles.includes(ACT) && (!v('#jSex') || !v('#jAmin') || !v('#jAmax') || !v('#jH') || !v('#jLook'))) err.push('актёрские данные');
  if (!v('#jLink')) err.push('ссылка на портфолио');
  if (!/^@[A-Za-z0-9_]{5,32}$/.test(v('#jTg'))) err.push('Telegram в формате @username');
  const fr = jFree.filter(r => r.a && r.b && r.b >= r.a); if (!fr.length) err.push('хотя бы один период, когда вы свободны');
  const hs = jHist.filter(h => h.p.trim() && h.r.trim() && h.w && h.where.trim()); if (!hs.length) err.push('хотя бы один проект в опыте (все 4 поля)');
  if (!v('#jEdu')) err.push('образование'); else if (v('#jEdu') === 'yes' && !v('#jEduT')) err.push('где учились');
  if (err.length) { $('#jErr').textContent = 'Профиль не создан. Заполните: '+err.join(', '); return; }
  let c = S.me && byId(S.me); const isNew = !c;
  if (!c) { c = {id:'me'+Date.now(), reviews:[]}; S.crew.unshift(c); S.me = c.id; }
  Object.assign(c, {name:v('#jName'), city:v('#jCity'), roles, exp:+v('#jExp'), rate:+v('#jRate'), skills:v('#jSkills').split(',').map(s => s.trim()).filter(Boolean),
    gear:roles.some(r => GEAR.includes(r)) ? v('#jGear') : '', link:v('#jLink'), files:jFiles.slice(), tg:v('#jTg'), photo:jPhoto, sample:false,
    free:fr.map(r => [r.a, r.b]), hist:hs.map(h => ({p:h.p.trim(), r:h.r.trim(), w:h.w, where:h.where.trim()})), edu:v('#jEdu') === 'yes' ? v('#jEduT') : '',
    actor:roles.includes(ACT) ? {sex:v('#jSex'), amin:+v('#jAmin'), amax:+v('#jAmax'), h:+v('#jH'), look:v('#jLook')} : null});
  save(); render(); toast(isNew ? 'Профиль создан. Теперь вы в базе и можете откликаться' : 'Профиль сохранён'); location.hash = 'crew'; });
