
(function(){
  /* ==========================================================
     ЦЕНЫ ПОДПИСОК — МЕНЯТЬ ТОЛЬКО ЭТИ 4 ЧИСЛА:
     ========================================================== */
  const NSO_PRICES = {
    individual: {
      base: 3000,   // Nintendo Switch Online — индивидуальная
      plus: 5500    // Nintendo Switch Online + Expansion Pack — индивидуальная
    },
    family: {
      base: 4500,   // Nintendo Switch Online — семейная
      plus: 8500    // Nintendo Switch Online + Expansion Pack — семейная
    }
  };
  /* ========================================================== */

  const rubPrice = n => Number(n || 0).toLocaleString('ru-RU') + ' ₽';

  function init(){
    const section=document.getElementById('subscriptions');
    if(!section) return;

    const typeButtons=[...section.querySelectorAll('.membership-toggle button[data-membership]')];
    const accountCells=[...section.querySelectorAll('[data-membership-accounts]')];
    const label=section.querySelector('#nsoMembershipLabel');

    let currentType='individual';

    function refresh(){
      typeButtons.forEach(b=>b.classList.toggle('active',b.dataset.membership===currentType));
      if(label) label.textContent=currentType==='family'?'Семейная':'Индивидуальная';
      accountCells.forEach(el=>el.textContent=currentType==='family'?'8':'1');

      section.querySelectorAll('.nso-price-value').forEach(el=>{
        el.textContent=rubPrice(NSO_PRICES[currentType][el.dataset.plan]);
      });

      // Обновляем состояние кнопок по реальной общей корзине сайта.
      let cart=[];
      try{cart=JSON.parse(localStorage.getItem('playbox_nintendo_cart_v2')||'[]')}catch(e){}
      section.querySelectorAll('.nso-cart-btn').forEach(btn=>{
        const id='subscription::'+currentType+'::'+btn.dataset.plan;
        const inside=Array.isArray(cart) && cart.some(x=>x.id===id);
        btn.classList.toggle('added',inside);
        btn.textContent=inside?'✅ В корзине':'🛒 Добавить в корзину';
      });
    }

    typeButtons.forEach(b=>b.addEventListener('click',()=>{
      currentType=b.dataset.membership;
      refresh();
    }));

    section.addEventListener('click',e=>{
      const btn=e.target.closest('.nso-cart-btn');
      if(!btn) return;

      const plan=btn.dataset.plan;
      const price=NSO_PRICES[currentType][plan];

      if(!price){
        alert('Сначала укажите цену этой подписки в NSO_PRICES.');
        return;
      }

      const planName=plan==='plus'
        ? 'Nintendo Switch Online + Expansion Pack'
        : 'Nintendo Switch Online';
      const typeName=currentType==='family'?'Семейная':'Индивидуальная';
      const id='subscription::'+currentType+'::'+plan;

      // Используем ТОТ ЖЕ localStorage, что и основная корзина сайта.
      const CART_KEY='playbox_nintendo_cart_v2';
      let cart=[];
      try{
        const raw=JSON.parse(localStorage.getItem(CART_KEY)||'[]');
        cart=Array.isArray(raw)?raw:[];
      }catch(e){cart=[];}

      if(cart.some(x=>x.id===id)){
        // Повторное нажатие на уже выбранную подписку — удалить её.
        cart=cart.filter(x=>x.id!==id);
      }else{
        // В корзине одновременно может быть ТОЛЬКО ОДНА Nintendo-подписка.
        // Игры и другие товары остаются без изменений.
        cart=cart.filter(x=>x.type!=='subscription');
        cart.push({
          id:id,
          title:planName+' — '+typeName+', 12 месяцев',
          price:Number(price),
          type:'subscription'
        });
      }

      localStorage.setItem(CART_KEY,JSON.stringify(cart));
      document.dispatchEvent(new Event('playbox:nintendo:cart-updated'));

      // Основная корзина страницы слушает storage только между вкладками,
      // поэтому здесь обновляем её элементы напрямую.
      const box=document.getElementById('cartItems');
      const qty=document.getElementById('cartQty');
      if(qty) qty.textContent=cart.length;

      if(box){
        box.innerHTML='';
        if(!cart.length){
          box.textContent='Корзина пустая';
        }else{
          cart.forEach(item=>{
            const row=document.createElement('div');
            row.className='cart-line';
            row.innerHTML='<div class="cart-line-title">'+item.title+
              '</div><div class="cart-line-price">'+rubPrice(item.price)+
              '</div><button class="cart-remove" data-cart-id="'+item.id+'">✕</button>';
            box.appendChild(row);
          });
        }
      }

      const subtotal=cart.reduce((sum,x)=>sum+Number(x.price||0),0);
      const gameCount=cart.filter(x=>x.type==='eshop').length;
      const discount=gameCount>=2?(gameCount-1)*500:0;
      const total=Math.max(0,subtotal-discount);
      const subEl=document.getElementById('cartSubtotal');
      const disEl=document.getElementById('cartDiscount');
      const totEl=document.getElementById('cartTotal');
      if(subEl) subEl.textContent=rubPrice(subtotal);
      if(disEl) disEl.textContent='-'+rubPrice(discount);
      if(totEl) totEl.textContent=rubPrice(total);

      document.getElementById('cartPanel')?.classList.add('open');
      refresh();
    });

    // Если подписку удалили крестиком из общей корзины.
    document.addEventListener('click',e=>{
      if(e.target.closest('.cart-remove')) setTimeout(refresh,0);
    });

    refresh();
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
