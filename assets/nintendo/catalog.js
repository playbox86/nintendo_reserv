import {esc,rub,normalize,compact,languageLabel} from './utils.js';
import {loadDlcIndex} from './data.js';
import {openDetails} from './details.js';
import {renderCart} from './cart.js';
const BATCH=36;
let all=[],loaded=false,dlcSearch={},searchedDlc=false;
const state={two:false,discount:false,newest:false,genre:'all',catalogQuery:'',preorderQuery:''};
const grids={catalogGameGrid:[],catalogPreorderResultsGrid:[],preorderGameGrid:[]};
const sizes={catalogGameGrid:BATCH,catalogPreorderResultsGrid:BATCH,preorderGameGrid:BATCH};
let observer=null;
function match(g,query){
  const q=normalize(query);if(!q)return true;
  const tokens=q.split(' ').filter(Boolean);
  const alias=normalize([g.title,g.searchAliases,g.additionalSearch,dlcSearch[g.id]||''].join(' '));
  const alt=compact(alias);
  return tokens.every(token=>alias.includes(token)||alt.includes(token.replace(/ /g,''))) || alt.includes(compact(q));
}
function priceMarkup(g){
  if(g.isFree)return '<span class="price-regular">Бесплатно</span>';
  const cur=Number(g.priceRub)||0,old=Number(g.oldPriceRub)||0;
  if(!cur)return '<span class="nin-unavailable">Недоступно в регионе</span>';
  if(old>cur)return `<span class="price-old">${rub(old)}</span> <span class="price-new">${rub(cur)}</span>`;
  return `<span class="price-regular">${rub(cur)}</span>`;
}
function saleNote(g){
  if(!g.discounted)return '';
  return `<div class="discount-note">${g.discountEnd?'Скидка до '+esc(g.discountEnd):'Скидка'}</div>`;
}
export function cardHTML(g,preorderSearch=false){
  const [language,languageClass]=languageLabel(g);
  const langList=Array.isArray(g.supportedLanguages)?g.supportedLanguages.join(', '):'';
  const pre=g.preorder?(preorderSearch?'<span class="playbox-preorder-search-badge">ПРЕДЗАКАЗ</span>':''):'';
  const release=g.preorder&&g.releaseDate?`<div class="discount">Дата выхода: ${esc(g.releaseDate.split('-').reverse().join('.'))}</div>`:'';
  const actions=[];
  if(g.hasDescription)actions.push(`<button type="button" class="nin-show-description" data-detail-id="${esc(g.id)}">📖 Описание</button>`);
  if(Number(g.dlcCount)>0)actions.push(`<button type="button" class="nin-show-dlc" data-detail-id="${esc(g.id)}">🧩 DLC (${Number(g.dlcCount)})</button>`);
  const video=g.video && /^https:\/\//.test(g.video)?`<div class="subscription-link"><a href="${esc(g.video)}" target="_blank" rel="noopener noreferrer" style="color:#00aaff;font-weight:bold;text-decoration:none">ВИДЕО</a></div>`:'';
  return `<div class="card" data-id="${esc(g.id)}" data-title="${esc(g.title)}" data-genre="${esc(g.genre)}" data-year="${Number(g.year)||0}" data-price="${Number(g.priceRub)||0}" data-two="${g.twoPlayers?'1':'0'}" data-search="${esc(g.searchAliases||g.title)}">
  <img class="cover" src="${esc(g.image||'')}" alt="${esc(g.title)}" loading="lazy" decoding="async" />
  <div class="card-body">${pre}<div class="title">${esc(g.title)}</div>
  ${g.year?`<div class="release-year-badge">📅 Год выпуска: ${Number(g.year)}</div>`:''}
  <div class="prices"><div class="price-row"><img class="flag" alt="" src=""/> eShop - ${priceMarkup(g)}</div>
  <div class="nin-language-badge nin-language-${languageClass}" title="${esc(langList?'Список языков: '+langList:'Список языков не получен')}">${language}</div>${video}</div>
  ${saleNote(g)}${release}
  <button type="button" class="add-to-cart eshop-cart" data-game-id="${esc(g.id)}">🛒 Добавить eShop в корзину</button>
  ${actions.length?`<div class="nin-more-actions">${actions.join('')}</div>`:''}</div></div>`;
}
function doRender(id){
  const grid=document.getElementById(id);if(!grid)return;
  const items=grids[id]||[];
  const limit=Math.min(items.length,sizes[id]||BATCH);
  grid.innerHTML=items.slice(0,limit).map(g=>cardHTML(g,id==='catalogPreorderResultsGrid')).join('');
  const more=document.querySelector(`.nin-load-more[data-target="${id}"]`);
  if(more){more.hidden=limit>=items.length;more.onclick=()=>{sizes[id]+=BATCH;doRender(id);};}
  renderCart();
}
function refillGrid(id,items){grids[id]=items;sizes[id]=BATCH;doRender(id);}
function sortPreorders(a,b){const x=a.releaseDate||'9999-12-31',y=b.releaseDate||'9999-12-31';return x.localeCompare(y)||a.title.localeCompare(b.title,'ru');}
function matchesCatalog(g){
  if(state.catalogQuery)return match(g,state.catalogQuery);
  if(state.two&&!g.twoPlayers)return false;
  if(state.discount&&!g.discounted)return false;
  if(state.genre!=='all'&&g.genre!==state.genre)return false;
  return true;
}
function updateCatalog(){
  const q=state.catalogQuery.trim(),allNormal=all.filter(g=>!g.preorder),base=allNormal.filter(matchesCatalog);
  if(state.newest&&!q)base.sort((a,b)=>(Number(b.year)-Number(a.year))||a.title.localeCompare(b.title,'ru'));
  const pre=q?all.filter(g=>g.preorder&&match(g,q)).sort(sortPreorders):[];
  refillGrid('catalogGameGrid',base);
  refillGrid('catalogPreorderResultsGrid',pre);
  const preBox=document.getElementById('catalogPreorderResults');if(preBox)preBox.hidden=pre.length===0;
  const cnt=document.getElementById('catalogCount');if(cnt)cnt.textContent=q?`Найдено игр: ${base.length+pre.length} (из них предзаказов: ${pre.length})`:`Показано игр: ${base.length} из ${allNormal.length}`;
}
function updatePreorders(){refillGrid('preorderGameGrid',all.filter(g=>g.preorder&&match(g,state.preorderQuery)).sort(sortPreorders));}
function updateAll(){updateCatalog();updatePreorders();}
function applyFiltersFromUI(){
  state.two=document.getElementById('twoPlayersFilter')?.dataset.active==='1';
  state.discount=document.getElementById('discountOnlyFilter')?.dataset.active==='1';
  state.newest=document.getElementById('newFirstFilter')?.dataset.active==='1';
  state.genre=document.getElementById('genreFilter')?.value||'all';
  state.catalogQuery=document.getElementById('gameSearch')?.value||'';
  updateCatalog();
}
export async function initCatalog(games){
  all=games;loaded=true;updateAll();
  document.getElementById('gameSearch')?.addEventListener('input',e=>{state.catalogQuery=e.target.value;updateCatalog();});
  document.getElementById('preorderSearch')?.addEventListener('input',e=>{state.preorderQuery=e.target.value;updatePreorders();});
  for(const id of ['twoPlayersFilter','newFirstFilter','discountOnlyFilter'])document.getElementById(id)?.addEventListener('click',e=>{
    const b=e.currentTarget;b.dataset.active=b.dataset.active==='1'?'0':'1';b.classList.toggle('active',b.dataset.active==='1');applyFiltersFromUI();
  });
  document.getElementById('genreFilter')?.addEventListener('change',applyFiltersFromUI);
  document.getElementById('resetCatalogFilters')?.addEventListener('click',()=>{
    document.getElementById('gameSearch').value='';
    for(const id of ['twoPlayersFilter','newFirstFilter','discountOnlyFilter']){const b=document.getElementById(id);b.dataset.active='0';b.classList.remove('active');}
    document.getElementById('genreFilter').value='all';applyFiltersFromUI();
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-detail-id]');if(!button)return;
    const game=all.find(g=>g.id===button.dataset.detailId);if(game)openDetails(game,button.classList.contains('nin-show-dlc'));
  });
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){if(!entry.isIntersecting)continue;
        const id=entry.target.dataset.target;
        if(sizes[id]<(grids[id]?.length||0)){sizes[id]+=BATCH;doRender(id);}
      }
    },{rootMargin:'500px'});
    for(const id of Object.keys(grids)){
      const button=document.querySelector(`.nin-load-more[data-target="${id}"]`);
      if(button)observer.observe(button);
    }
  }
  // Small metadata index for searching DLC names. Descriptions stay unloaded.
  loadDlcIndex().then(index=>{dlcSearch=index.search||{};searchedDlc=true;if(state.catalogQuery)updateCatalog();if(state.preorderQuery)updatePreorders();}).catch(()=>{});
}
export function refreshCatalog(){if(loaded)updateAll();}
