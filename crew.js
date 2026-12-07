// «Найти крю»: каталог людей с фильтрами по тексту, профессии, городу и свободной дате.
import { $ } from '../utils.js';
import { S, freeOn } from '../store.js';
import { crewCard } from '../cards.js';

export const renderCrew = () => {
  const q = $('#q').value.trim().toLowerCase(), role = $('#fRole').value, city = $('#fCity').value, day = $('#fDate').value;
  const list = S.crew.filter(c => (!role || c.roles.includes(role)) && (!city || c.city === city) && (!day || freeOn(c, day))
    && (!q || [c.name, c.gear, c.skills.join(' '), c.roles.join(' ')].join(' ').toLowerCase().includes(q)));
  $('#crewCount').textContent = `Найдено: ${list.length}`;
  $('#crewGrid').innerHTML = list.length ? list.map(crewCard).join('') : '<div class="empty">Никого не нашли. Попробуйте другую дату или профессию.</div>';
};

['#q', '#fRole', '#fCity', '#fDate'].forEach(s => $(s).addEventListener('input', renderCrew));
