export const rub = n => Number(n||0).toLocaleString('ru-RU')+' ₽';
export const normalize = value => String(value||'').normalize('NFKD').toLowerCase().replace(/ё/g,'е').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zа-я0-9]+/g,' ').replace(/\s+/g,' ').trim();
export const compact = value => normalize(value).replace(/ /g,'');
export const esc = value => String(value??'').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export const positive = n => Number.isFinite(Number(n))&&Number(n)>0;
export const platformName = v => v==='switch2' ? 'Nintendo Switch 2' : 'Nintendo Switch';
export const saleValid = date => !date || /^(\d{2})\.(\d{2})\.(\d{4})$/.test(date);
export function dateFromInput(value){
  if(!value) return '';
  const v=String(value).trim(); let year,month,day;
  let m=v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(m){[,year,month,day]=m;}
  else {m=v.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);if(!m)return '';[,day,month,year]=m;}
  const d=new Date(Date.UTC(+year,+month-1,+day));
  return d.getUTCFullYear()===+year&&d.getUTCMonth()+1===+month&&d.getUTCDate()===+day?`${year}-${month.padStart(2,'0')}-${day.padStart(2,'0')}`:'';
}
export function languageLabel(game){
  const langs=Array.isArray(game.supportedLanguages)?game.supportedLanguages:[];
  if(langs.includes('Russian')) return ['Русский язык','russian'];
  if(langs.includes('English')) return ['Английский язык','english'];
  if(langs.length) return ['Русского языка нет','other'];
  return ['Язык уточняется','unknown'];
}
