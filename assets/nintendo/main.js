import {loadGames} from './data.js';
import {initCart} from './cart.js';
import {initDetails} from './details.js';
import {initCatalog} from './catalog.js';
import './subscriptions.js';
import './max.js';
function openSection(id,clicked){
  for(const s of document.querySelectorAll('.section')){
    const active=s.id===id;s.classList.toggle('active',active);s.style.display=active?'block':'none';
  }
  for(const b of document.querySelectorAll('nav .nav-btn'))b.classList.toggle('active',b===clicked);
  window.scrollTo({top:0,behavior:'instant'});
  document.body.classList.remove('filters-hidden');
}
window.openSection=openSection;
for(const button of document.querySelectorAll('nav .nav-btn')){
  const match=button.textContent.trim();
  const id=match==='Все игры'?'catalog':match==='Предзаказы'?'preorders':match==='Подписки'?'subscriptions':'contact';
  button.addEventListener('click',()=>openSection(id,button));
}
const top=document.getElementById('scrollTopBtn');
window.addEventListener('scroll',()=>{if(top)top.style.display=scrollY>250?'block':'none';},{passive:true});
top?.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
let oldY=scrollY;window.addEventListener('scroll',()=>{const y=scrollY;
  if(y<90||!document.getElementById('catalog')?.classList.contains('active'))document.body.classList.remove('filters-hidden');
  else if(y>oldY+12)document.body.classList.add('filters-hidden');
  else if(y<oldY-12)document.body.classList.remove('filters-hidden');
  if(Math.abs(y-oldY)>12)oldY=y;
},{passive:true});
initDetails();
const grid=document.getElementById('catalogGameGrid');if(grid)grid.innerHTML='<div class="nin-loading">Загрузка игр Nintendo…</div>';
try{
  const games=await loadGames();initCart(games);await initCatalog(games);
}catch(e){console.error(e);if(grid)grid.innerHTML='<div class="nin-error">Не удалось загрузить каталог. Сайт нужно открыть через HTTP-сервер (например, py -m http.server 8000), а не как file://.</div>';}
