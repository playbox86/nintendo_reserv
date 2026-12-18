import {loadDetails} from './data.js';
import {rub,positive} from './utils.js';
import {addItem} from './cart.js';
const modal=()=>document.getElementById('ninDetailsModal');
const body=()=>document.getElementById('ninDetailsBody');
function el(tag,cls,text){const out=document.createElement(tag);out.className=cls||'';if(text!==undefined)out.textContent=String(text);return out;}
function safeLink(value){try{const u=new URL(value);return u.protocol==='https:'&&/(^|\.)nintendo\.com$/i.test(u.hostname)?u.href:'';}catch{return '';}}
function safeImage(value){try{const u=new URL(value,'https://www.nintendo.com');return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}}
export function closeDetails(){const m=modal();if(m)m.hidden=true;document.body.classList.remove('nin-modal-open');}
export async function openDetails(game,onlyDlc=false){
  const m=modal(),content=body();if(!m||!content)return;
  m.hidden=false;document.body.classList.add('nin-modal-open');content.replaceChildren();content.append(el('h2','',onlyDlc?'🧩 DLC — '+game.title:game.title));content.append(el('p','nin-loading','Загружаем данные…'));
  try{
    const d=await loadDetails(game.id);
    content.querySelector('.nin-loading')?.remove();
    if(!onlyDlc){
      for(const [heading,value] of [['Описание игры',d.description_ru],['Что входит в издание',d.edition_ru]]){
        if(value){content.append(el('h3','',heading));const p=el('p','',value);p.style.whiteSpace='pre-line';content.append(p);}
      }
      if(!d.description_ru&&!d.edition_ru)content.append(el('p','','Описание на русском пока не получено.'));
    }else{
      const addons=Array.isArray(d.dlc)?d.dlc.filter(x=>positive(x.usd)&&positive(x.rub)):[];
      if(!addons.length)content.append(el('p','','Для этой игры нет дополнений с подтверждённой ценой.'));
      if(addons.length){content.append(el('h3','nin-dlc-heading','Дополнения / DLC ('+addons.length+')'));
        const list=el('ul','nin-dlc-list');
        for(const addon of addons){const li=el('li','nin-dlc-item'),art=el('div','nin-dlc-art');
          const imgurl=safeImage(addon.image||addon.cover);
          if(imgurl){const img=el('img','nin-dlc-cover');img.loading='lazy';img.decoding='async';img.alt='Обложка DLC: '+addon.name;img.onerror=()=>img.replaceWith(el('span','nin-dlc-art-fallback','DLC'));img.src=imgurl;art.append(img);}else art.append(el('span','nin-dlc-art-fallback','DLC'));
          const info=el('div','nin-dlc-info');info.append(el('div','nin-dlc-name',addon.name));
          if(addon.description_ru)info.append(el('p','',addon.description_ru));
          info.append(el('div','nin-dlc-price',rub(addon.rub)));
          const actions=el('div','nin-dlc-actions');
          if(safeLink(addon.url)){const button=el('button','nin-dlc-cart','🛒 Добавить DLC в корзину');button.type='button';button.addEventListener('click',()=>addItem({id:'dlc::'+addon.url,title:game.title+' — DLC: '+addon.name+' — eShop',price:Number(addon.rub),type:'dlc'}));actions.append(button);}
          info.append(actions);li.append(art,info);list.append(li);
        }
        content.append(list);
      }
    }
  }catch(e){content.querySelector('.nin-loading')?.replaceWith(el('p','nin-error','Не удалось загрузить информацию. Проверьте подключение и файлы сайта.'));console.error(e);}
  document.getElementById('ninCloseBtn')?.focus();
}
export function initDetails(){document.getElementById('ninCloseBtn')?.addEventListener('click',closeDetails);modal()?.addEventListener('click',e=>{if(e.target===modal())closeDetails();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDetails();});}
