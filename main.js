// Точка входа: подключает все страницы, заполняет выпадающие списки и переключает разделы по адресу (#crew, #cabinet…).
import { $, $$, esc, add, opts } from './utils.js';
import { ROLES, CITIES } from './data.js';
import { resetData } from './store.js';
import { closeM, toast, setRender, render } from './ui.js';
import { fillIcons } from './icons.js';
import './person.js';
import { renderHome } from './pages/home.js';
import { renderCrew } from './pages/crew.js';
import { renderCast } from './pages/castings.js';
import { renderCab } from './pages/cabinet.js';
import './pages/new-project.js';
import { renderUrg } from './pages/urgent.js';
import { fillJoin, resetJoin } from './pages/profile.js';

// ----- Иконки и бегущая строка профессий -----
fillIcons();

// ----- Выпадающие списки профессий и городов -----
$('#fRole').innerHTML = opts(ROLES, 'Все профессии'); $('#cRole').innerHTML = opts(ROLES, 'Все вакансии'); $('#uRole').innerHTML = opts(ROLES); $('#hRole').innerHTML = opts(ROLES, 'Любая профессия');
$('#fCity').innerHTML = opts(CITIES, 'Все города'); $('#hCity').innerHTML = opts(CITIES, 'Все города'); ['#uCity', '#pCity', '#jCity'].forEach(s => $(s).innerHTML = opts(CITIES));
$('#jRoles').innerHTML = ROLES.map(r => `<label><input type="checkbox" value="${esc(r)}">${esc(r)}</label>`).join('');
$('#uDate').value = add(1);

// ----- «Сбросить демо-данные» -----
$('#reset').addEventListener('click', () => { resetData(); resetJoin(); render(); fillJoin(); toast('Демо-данные восстановлены'); });

// ----- Перерисовать всё -----
setRender(() => { renderHome(); renderCrew(); renderCast(); renderCab(); renderUrg(); });

// ----- Переключение разделов по адресу после # -----
const VIEWS = ['home', 'crew', 'castings', 'cabinet', 'urgent', 'join'];
const route = () => { closeM(); const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  $$('[data-view]').forEach(s => s.hidden = s.dataset.view !== v);
  $$('[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === v));   // подсветка в верхнем и нижнем меню
  if (v === 'join') fillJoin(); window.scrollTo(0, 0); fitMark(); };
window.addEventListener('hashchange', route);

// ----- Большое слово KADR всегда помещается по ширине (даже если шрифт Oswald не загрузился) -----
function fitMark() {
  const el = $('.mark-word'); if (!el) return;
  el.style.fontSize = '';                                   // сначала обычный размер из CSS
  const box = el.clientWidth; if (!box) return;             // главная скрыта, мерить нечего
  const r = document.createRange(); r.selectNodeContents(el);
  const w = r.getBoundingClientRect().width;                // реальная ширина букв
  if (w > box) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * box / w * 0.98 + 'px';
}
window.addEventListener('resize', fitMark);
if (document.fonts) document.fonts.ready.then(fitMark);

render(); route();
