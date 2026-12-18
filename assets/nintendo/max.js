
(function(){
  const MAX_LINK = "https://max.ru/u/f9LHodD0cOL485a96N5jGweOw5sX8B-hv-sYfWf_dqOIJJb0GiDYsm8j0oQ";

  function ensureMaxButton(){
    const actions = document.querySelector('.cart-actions');
    if (!actions) return;
    if (!document.getElementById('checkoutMAX')) {
      const vk = document.getElementById('checkoutVK');
      const a = document.createElement('a');
      a.id = 'checkoutMAX';
      a.href = '#';
      a.target = '_blank';
      a.textContent = 'Оформить через MAX';
      if (vk && vk.parentNode === actions) {
        vk.insertAdjacentElement('afterend', a);
      } else {
        const clear = document.getElementById('clearCart');
        if (clear && clear.parentNode === actions) actions.insertBefore(a, clear);
        else actions.appendChild(a);
      }
    }
    const names = [
      ['checkoutWhatsApp','Оформить через WhatsApp'],
      ['checkoutTelegram','Оформить через Telegram'],
      ['checkoutVK','Оформить через ВКонтакте'],
      ['checkoutMAX','Оформить через MAX']
    ];
    names.forEach(([id,txt]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    });
  }

  function getOrderText(){
    try {
      if (typeof orderText === 'function' && typeof loadCart === 'function') return orderText(loadCart());
      const lines = Array.from(document.querySelectorAll('.cart-line-title')).map(el => el.innerText.trim()).filter(Boolean);
      if (lines.length) return "Здравствуйте! Хочу оформить заказ Nintendo:\n\n" + lines.map((t,i)=>`${i+1}. ${t}`).join("\n");
    } catch(e) {}
    return "Здравствуйте! Хочу оформить заказ Nintendo.";
  }

  document.addEventListener('click', function(e){
    const btn = e.target.closest('#checkoutMAX');
    if (!btn) return;
    e.preventDefault();
    try {
      const txt = getOrderText();
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(()=>{});
    } catch(e) {}
    window.open(MAX_LINK, '_blank');
  });

  document.addEventListener('DOMContentLoaded', ensureMaxButton);
  document.addEventListener('click', function(e) {
    if (e.target.closest('.cart-toggle,.add-to-cart')) setTimeout(ensureMaxButton, 50);
  });
  setTimeout(ensureMaxButton, 200);
})();
