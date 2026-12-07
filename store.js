// Хранилище данных. Сейчас всё лежит в браузере (localStorage), поэтому данные видны только на этом компьютере.
// На 2-м этапе именно этот файл научится говорить с настоящей базой.
import { add, range } from './utils.js';
import { seed } from './data.js';
import { toast } from './ui.js';

const SK = 'kadr-proto-v2';   // имя «ящика» в браузере, тот же, что в старой версии: твои данные не потеряются

// S — все данные сайта: люди (crew), открытые проекты (open), мои проекты (mine), мой профиль (me) и т.д.
export let S;
try { S = JSON.parse(localStorage.getItem(SK)); } catch (e) { S = null; }
if (!S || !S.crew) S = seed();

export const save = () => { try { localStorage.setItem(SK, JSON.stringify(S)); } catch (e) { toast('Браузер не дал сохранить данные: возможно, фото слишком большое'); } };
export const resetData = () => { S = seed(); save(); };

// ----- Вопросы к данным -----
export const byId = id => S.crew.find(c => c.id === id);
export const curProject = () => S.mine.find(x => x.id === S.cur);   // проект, открытый в кабинете
export const rat = c => c.reviews.length ? (c.reviews.reduce((a, r) => a+r.s, 0)/c.reviews.length).toFixed(1) : null;   // средняя оценка
export const freeOn = (c, day) => c.free.some(([a, b]) => day >= a && day <= b);
export const freeRange = (c, a, b) => range(a, b).every(d => freeOn(c, d));
export const nextFree = c => { for (let i = 0; i < 90; i++) { const d = add(i); if (freeOn(c, d)) return d; } return null; };
export const reqTxt = r => r.req ? `${r.req.sex==='ж'?'женщина':'мужчина'}, ${r.req.amin}–${r.req.amax} лет · ${r.req.look}` : '';
// Подходит ли человек на вакансию: профессия, а для актёров ещё пол и игровой возраст
export const fitsRole = (c, r) => c.roles.includes(r.role) && (!r.req || !c.actor || (c.actor.sex === r.req.sex && c.actor.amin <= r.req.amax && c.actor.amax >= r.req.amin));
