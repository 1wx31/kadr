// Маленькие помощники, которые нужны везде: поиск элементов, даты, деньги, защита текста.

export const $ = s => document.querySelector(s);
export const $$ = s => [...document.querySelectorAll(s)];

// Превращает опасные символы в безопасные, чтобы чужой текст не сломал страницу
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ----- Даты -----
export const T = new Date(); T.setHours(0, 0, 0, 0);   // сегодня, 00:00
export const dk = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const add = n => { const d = new Date(T); d.setDate(d.getDate()+n); return dk(d); };   // «сегодня + n дней»
export const pd = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const MO = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const MN = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
export const fd = s => { const d = pd(s); return d.getDate()+' '+MO[d.getMonth()]; };   // «12 дек»
export const fm = s => { if (!s) return ''; const [y,m] = s.split('-').map(Number); return MN[m-1]+' '+y; };   // «декабрь 2026»
export const range = (a, b) => { const out = []; let d = pd(a); const e = pd(b); while (d <= e) { out.push(dk(d)); d.setDate(d.getDate()+1); } return out; };

// ----- Числа и слова -----
export const money = n => Number(n || 0).toLocaleString('ru-RU')+' ₸';
export const nshift = n => n+' '+(n%10===1&&n%100!==11?'смена':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'смены':'смен');
export const ini = n => String(n).split(' ').map(w => w[0] || '').slice(0, 2).join('').toUpperCase();
export const stars = n => '★'.repeat(n)+'☆'.repeat(5-n);
export const kb = n => n > 1048576 ? (n/1048576).toFixed(1)+' МБ' : Math.max(1, Math.round(n/1024))+' КБ';

// Список вариантов для выпадающего меню
export const opts = (arr, all) => (all ? `<option value="">${all}</option>` : '')+arr.map(x => `<option>${esc(x)}</option>`).join('');
