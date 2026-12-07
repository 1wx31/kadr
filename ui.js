// Общие части интерфейса: уведомление внизу экрана, всплывающее окно и «перерисовать всё».
import { $ } from './utils.js';

// ----- Уведомление (toast) -----
let tt;
export const toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 3400); };

// ----- Всплывающее окно -----
export const openM = h => { $('#mod').innerHTML = '<button class="x" data-close aria-label="Закрыть">×</button>'+h; $('#ovl').hidden = false; };
export const closeM = () => { $('#ovl').hidden = true; };
$('#ovl').addEventListener('click', e => { if (e.target.id === 'ovl' || e.target.closest('[data-close]')) closeM(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeM(); });

// ----- Перерисовать все разделы -----
// Саму функцию передаёт main.js при запуске, а остальные файлы просто вызывают render().
let renderAll = () => {};
export const setRender = f => { renderAll = f; };
export const render = () => renderAll();
