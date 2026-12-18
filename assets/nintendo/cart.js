import {rub,positive} from './utils.js';
const KEY='playbox_nintendo_cart_v2';
const links={telegram:'https://t.me/nohchinohchiev',whatsapp:'https://wa.me/79899320930',vk:'https://vk.com/id864901328',max:'https://max.ru/u/f9LHodD0cOL485a96N5jGweOw5sX8B-hv-sYfWf_dqOIJJb0GiDYsm8j0oQ'};
export function getCart(){try{const data=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(data)?data.filter(x=>x&&x.id):[];}catch{return [];}}
export function saveCart(cart){localStorage.setItem(KEY,JSON.stringify(cart));renderCart();document.dispatchEvent(new Event('playbox:nintendo:cart-updated'));}
export function addItem(item){
  if(!positive(item.price))return alert('Цена товара не подтверждена');
  const cart=getCart();const i=cart.findIndex(x=>x.id===item.id);
  if(i>=0)cart.splice(i,1);
  else{if(item.type==='subscription')for(let j=cart.length-1;j>=0;j--)if(cart[j].type==='subscription')cart.splice(j,1);cart.push(item);}
  saveCart(cart);
  document.getElementById('cartPanel')?.classList.add('open');
}
function discount(cart){const games=cart.filter(x=>x.type==='eshop').length;return games>=2?(games-1)*500:0;}
function orderText(cart){const subtotal=cart.reduce((s,x)=>s+Number(x.price||0),0),deduct=discount(cart);return ['Хочу оформить заказ Nintendo:','',...cart.map((x,i)=>`${i+1}. ${x.title} — ${rub(x.price)}`),'',`Количество товаров: ${cart.length}`,`Сумма: ${rub(subtotal)}`,`Скидка: -${rub(deduct)}`,`Итого: ${rub(Math.max(0,subtotal-deduct))}`].join('\n');}
export function renderCart(){
  const cart=getCart(),items=document.getElementById('cartItems');
  if(document.getElementById('cartQty'))document.getElementById('cartQty').textContent=String(cart.length);
  document.querySelectorAll('.add-to-cart[data-game-id]').forEach(button=>{
    const active=cart.some(x=>x.id==='eshop::'+button.dataset.gameId);
    button.classList.toggle('added',active);
    button.textContent=active?'✅ В корзине':'🛒 Добавить eShop в корзину';
  });
  if(items){items.replaceChildren();if(!cart.length)items.textContent='Корзина пустая';
    for(const item of cart){const row=document.createElement('div');row.className='cart-line';
      const title=document.createElement('div');title.className='cart-line-title';title.textContent=item.title;
      const price=document.createElement('div');price.className='cart-line-price';price.textContent=rub(item.price);
      const b=document.createElement('button');b.className='cart-remove';b.type='button';b.dataset.cartId=item.id;b.textContent='✕';row.append(title,price,b);items.append(row);
    }}
  const subtotal=cart.reduce((s,x)=>s+Number(x.price||0),0),deduct=discount(cart);
  for(const [id,value] of [['cartSubtotal',rub(subtotal)],['cartDiscount','-'+rub(deduct)],['cartTotal',rub(Math.max(0,subtotal-deduct))]]){
    const element=document.getElementById(id);if(element)element.textContent=value;
  }
  for(const [id,key] of [['checkoutWhatsApp','whatsapp'],['checkoutTelegram','telegram'],['checkoutVK','vk'],['checkoutMAX','max']]){
    const a=document.getElementById(id);if(a){a.href=links[key]+(cart.length?(key==='whatsapp'?'?text=':key==='telegram'?'?text=':'')+ (['whatsapp','telegram'].includes(key)?encodeURIComponent(orderText(cart)):''):'');a.rel='noopener noreferrer';}
  }
}
export function initCart(games){
  const byId=new Map(games.map(g=>[g.id,g]));
  document.addEventListener('click',e=>{
    const add=e.target.closest('.add-to-cart[data-game-id]');
    if(add){const g=byId.get(add.dataset.gameId);if(g)addItem({id:'eshop::'+g.id,title:g.title+' — eShop',price:g.priceRub,type:'eshop'});return;}
    const remove=e.target.closest('.cart-remove');if(remove)saveCart(getCart().filter(x=>x.id!==remove.dataset.cartId));
  });
  document.getElementById('cartToggle')?.addEventListener('click',()=>document.getElementById('cartPanel')?.classList.toggle('open'));
  document.getElementById('clearCart')?.addEventListener('click',()=>saveCart([]));
  document.getElementById('copyOrder')?.addEventListener('click',async()=>{
    const cart=getCart();if(!cart.length)return alert('Корзина пустая');
    try{await navigator.clipboard.writeText(orderText(cart));alert('Заказ скопирован');}
    catch{const ta=document.createElement('textarea');ta.value=orderText(cart);document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();}
  });
  document.addEventListener('playbox:nintendo:cart-updated',renderCart);
  window.addEventListener('storage',renderCart);
  renderCart();
}
