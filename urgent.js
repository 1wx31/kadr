// «Срочный поиск»: кто из нужной профессии свободен в конкретный день в конкретном городе.
import { $, fd, add } from '../utils.js';
import { S, freeOn } from '../store.js';
import { toast } from '../ui.js';
import { crewCard } from '../cards.js';

export const renderUrg = () => { const role = $('#uRole').value, city = $('#uCity').value, day = $('#uDate').value || add(1);
  const list = S.crew.filter(c => c.roles.includes(role) && c.city === city && freeOn(c, day));
  $('#uNum').textContent = list.length;
  $('#uTxt').textContent = ` ${list.length===1?'человек свободен':'человек свободны'} ${fd(day)} · ${role} · ${city}`;
  $('#uGrid').innerHTML = list.length ? list.map(crewCard).join('') : '<div class="empty">В базе нет свободных людей на эту дату. Попробуйте соседнюю дату или другой город.</div>'; };

['#uRole', '#uCity', '#uDate'].forEach(s => $(s).addEventListener('input', renderUrg));
$('#uForm').addEventListener('submit', e => { e.preventDefault(); toast(`Срочный запрос получили бы ${$('#uNum').textContent} чел. (в прототипе уведомления не уходят)`); });
