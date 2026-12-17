// Checks events.json before the daily task commits it. Usage: node validate.js
const fs = require('fs');
const CATS = ['food', 'family', 'night', 'holiday', 'music', 'active', 'arts', 'outdoors', 'community'];
const D = /^\d{4}-\d{2}-\d{2}$/;
const errs = [];
let data;
try { data = JSON.parse(fs.readFileSync(__dirname + '/events.json', 'utf8')); }
catch (e) { console.error('events.json is not valid JSON: ' + e.message); process.exit(1); }

if (!D.test(data.updated || '')) errs.push('updated must be YYYY-MM-DD');
if (!data.window || !D.test(data.window.from || '') || !D.test(data.window.to || '')) errs.push('window.from and window.to must be YYYY-MM-DD');
if (!Array.isArray(data.events) || !data.events.length) errs.push('events must be a non-empty list');

const ids = new Set();
for (const [i, e] of (data.events || []).entries()) {
  const at = `event ${i} (${e && e.id})`;
  for (const k of ['id', 'name', 'venue', 'town', 'hrs', 'deal', 'expect', 'src'])
    if (typeof e[k] !== 'string' || !e[k].trim()) errs.push(`${at}: missing ${k}`);
  if (e.id && !/^[a-z0-9-]+$/.test(e.id)) errs.push(`${at}: id must be lowercase letters, digits and hyphens`);
  if (ids.has(e.id)) errs.push(`${at}: duplicate id`); ids.add(e.id);
  if (typeof e.lat !== 'number' || typeof e.lng !== 'number' || e.lat < 37 || e.lat > 41.5 || e.lng < -108 || e.lng > -102)
    errs.push(`${at}: lat/lng missing or outside Colorado`);
  if (!Array.isArray(e.cats) || !e.cats.length || e.cats.some(c => !CATS.includes(c))) errs.push(`${at}: bad cats`);
  if (e.src && !/^https:\/\//.test(e.src)) errs.push(`${at}: src must start with https://`);
  if (e.img !== undefined && !/^https:\/\//.test(e.img)) errs.push(`${at}: img must start with https://`);
  for (const k of ['name', 'venue', 'town', 'hrs', 'deal', 'expect']) if (typeof e[k] === 'string' && /[\u2013\u2014]/.test(e[k])) errs.push(`${at}: ${k} has an en or em dash; write ranges with "to"`);
  for (const k of ['dates', 'closed']) if (e[k] !== undefined && (!Array.isArray(e[k]) || e[k].some(d => !D.test(d)))) errs.push(`${at}: ${k} must be a list of YYYY-MM-DD`);
  for (const k of ['from', 'to', 'checked']) if (e[k] !== undefined && !D.test(e[k])) errs.push(`${at}: ${k} must be YYYY-MM-DD`);
  if (e.days !== undefined && (!Array.isArray(e.days) || e.days.some(d => !Number.isInteger(d) || d < 0 || d > 6))) errs.push(`${at}: days must be 0-6`);
  if (e.when !== undefined && !['day', 'evening', 'any'].includes(e.when)) errs.push(`${at}: when must be day, evening or any`);
  for (const k of ['pa', 'pk', 'flat']) if (e[k] !== undefined && e[k] !== null && (typeof e[k] !== 'number' || e[k] < 0)) errs.push(`${at}: ${k} must be a number >= 0`);
  for (const k of ['crowd', 'energy']) if (e[k] !== undefined && ![1, 2, 3].includes(e[k])) errs.push(`${at}: ${k} must be 1, 2 or 3`);
  if (e.trust !== undefined && !['v', 'tip'].includes(e.trust)) errs.push(`${at}: trust must be v or tip`);
  if (e.dates && data.window && e.dates.every(d => d < data.window.from)) errs.push(`${at}: all dates are in the past; remove it`);
  if (e.to && data.window && e.to < data.window.from) errs.push(`${at}: season ended; remove it`);
}
const size = fs.statSync(__dirname + '/events.json').size;
if (size > 2.5e6) errs.push(`events.json is ${(size / 1e6).toFixed(1)} MB; trim it under 2 MB`);

if (errs.length) { console.error(errs.length + ' problem(s):\n' + errs.join('\n')); process.exit(1); }
console.log(`OK: ${data.events.length} events, updated ${data.updated}, ${(size / 1024).toFixed(0)} KB`);
