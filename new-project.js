// Форма «+ Новый проект» в кабинете продюсера: поля проекта и список вакансий.
import { $, esc, add } from '../utils.js';
import { ROLES, ACT } from '../data.js';
import { S, save } from '../store.js';
import { toast, render } from '../ui.js';

let pRows = [];
const newPRow = () => ({role:ROLES[0], shifts:1, pay:30000, skills:'', sex:'', amin:'', amax:'', look:''});

// Рисует блоки вакансий; для актёра добавляются пол, возраст и внешность
const renderPRows = () => { $('#pRoleRows').innerHTML = pRows.map((r, i) => `<div class="rowbox" data-i="${i}">
  ${pRows.length>1?`<button type="button" class="del" data-pdel="${i}" aria-label="Удалить вакансию">×</button>`:''}
  <label class="f w2"><span class="req">Вакансия</span><select data-k="role">${ROLES.map(x=>`<option ${x===r.role?'selected':''}>${esc(x)}</option>`).join('')}</select></label>
  <label class="f"><span class="req">Смен</span><input type="number" min="1" data-k="shifts" value="${esc(r.shifts)}"></label>
  <label class="f"><span class="req">Ставка за смену, ₸</span><input type="number" min="0" step="1000" data-k="pay" value="${esc(r.pay)}"></label>
  <label class="f w4"><span class="req">Нужные навыки</span><input data-k="skills" value="${esc(r.skills)}" placeholder="Например: съёмка с рук, ночная съёмка"></label>
  ${r.role===ACT?`<label class="f"><span class="req">Пол</span><select data-k="sex"><option value="">—</option><option value="ж" ${r.sex==='ж'?'selected':''}>Женский</option><option value="м" ${r.sex==='м'?'selected':''}>Мужской</option></select></label>
  <label class="f"><span class="req">Возраст от</span><input type="number" data-k="amin" value="${esc(r.amin)}"></label>
  <label class="f"><span class="req">до</span><input type="number" data-k="amax" value="${esc(r.amax)}"></label><span></span>
  <label class="f w4"><span class="req">Внешность и требования</span><input data-k="look" value="${esc(r.look)}" placeholder="Тип внешности, рост, языки, особые навыки, кого играет"></label>`:''}
  </div>`).join(''); };

$('#pRoleRows').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; const i = +e.target.closest('[data-i]').dataset.i; pRows[i][k] = e.target.value; if (k === 'role') renderPRows(); });
$('#pRoleRows').addEventListener('click', e => { const d = e.target.closest('[data-pdel]'); if (!d) return; pRows.splice(+d.dataset.pdel, 1); renderPRows(); });
$('#pAddRole').addEventListener('click', () => { pRows.push(newPRow()); renderPRows(); });

// Проверка и создание проекта
$('#pForm').addEventListener('submit', e => { e.preventDefault();
  const v = id => $(id).value.trim(); const err = [];
  if (!v('#pTitle')) err.push('название'); if (!v('#pAddr')) err.push('точный адрес');
  if (!v('#pStart') || !v('#pEnd')) err.push('даты'); else if (v('#pEnd') < v('#pStart')) err.push('конец раньше начала');
  if (!v('#pDesc')) err.push('описание');
  pRows.forEach((r, i) => { if (!(+r.shifts > 0) || !(String(r.skills).trim())) err.push(`вакансия ${i+1}: смены и навыки`);
    if (r.role === ACT && (!r.sex || !(+r.amin) || !(+r.amax) || !String(r.look).trim())) err.push(`вакансия ${i+1}: требования к актёру`); });
  if (err.length) { $('#pErr').textContent = 'Заполните: '+err.join(', '); return; }
  $('#pErr').textContent = '';
  const p = {id:'m'+Date.now(), title:v('#pTitle'), type:$('#pType').value, city:$('#pCity').value, addr:v('#pAddr'), start:v('#pStart'), end:v('#pEnd'), desc:v('#pDesc'),
    roles:pRows.map(r => ({role:r.role, shifts:+r.shifts, pay:+r.pay||0, skills:String(r.skills).trim(), req:r.role===ACT?{sex:r.sex, amin:+r.amin, amax:+r.amax, look:String(r.look).trim()}:undefined, apps:[]}))};
  S.mine.push(p); S.cur = p.id; save(); e.target.reset(); pRows = [newPRow()]; renderPRows();
  $('#pStart').value = add(14); $('#pEnd').value = add(15); $('#newp').open = false; render();
  toast('Проект создан. Разошлите ссылки или подберите людей из базы'); });

// Начальное состояние формы
$('#pStart').value = add(14); $('#pEnd').value = add(15);
pRows = [newPRow()]; renderPRows();
