/* Поп-ап збору контактів перед переходом на оплату WayForPay.
   Підключення: <script src="/lead-pop.js" data-product="Назва" data-id="puppy" data-value="19" defer></script>
   Контакти йдуть у Google-форму «Ліди лендінгів lapoteka.info» (відповіді в її таблиці),
   у піксель летить подія Lead. Хто вже залишив контакти, наступного разу йде на оплату одразу. */
(function(){
  var me=document.currentScript||document.querySelector('script[src*="lead-pop.js"]');
  var PRODUCT=(me&&me.getAttribute('data-product'))||document.title;
  var PID=(me&&me.getAttribute('data-id'))||location.pathname;
  var VALUE=parseFloat((me&&me.getAttribute('data-value'))||'0')||0;
  var FORM='https://docs.google.com/forms/d/e/1FAIpQLSfngvDPrr6472UO8MIiqEMNxL7oEH-9OnBY1dqYzbana5SvnQ/formResponse';
  var F={email:'entry.2075311844',phone:'entry.334052432',page:'entry.866083529',src:'entry.2121409669'};
  var CUR=(me&&me.getAttribute('data-currency'))||'EUR';
  var PRIV=(me&&me.getAttribute('data-privacy'))||'privacy.html';
  var KEY='lp_lead_'+PID;

  function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}

  // UTM з першого заходу: зберігаємо, щоб не загубились при переходах
  (function(){
    var p=new URLSearchParams(location.search),keep=[];
    p.forEach(function(v,k){if(/^utm_|^ad|^campaign|^placement/.test(k))keep.push(k+'='+v);});
    if(p.get('fbclid'))keep.push('fbclid');
    if(keep.length)set('lp_src',keep.join('&').slice(0,400));
  })();

  var css='.lp-ov{position:fixed;inset:0;z-index:9999;background:rgba(20,16,14,.55);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}'
  +'.lp-ov[hidden]{display:none}'
  +'.lp-box{position:relative;width:100%;max-width:440px;background:var(--surface,#fff);color:var(--ink,#2A211C);border-radius:24px;padding:30px 24px 20px;box-shadow:0 24px 60px rgba(0,0,0,.3);font-family:var(--body,"Manrope",system-ui,sans-serif);box-sizing:border-box}'
  +'.lp-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:var(--soft,#F4E7DC);cursor:pointer;font-size:18px;color:inherit}'
  +'.lp-h{margin:0 40px 8px 0;font-size:24px;line-height:1.2;font-weight:800}'
  +'.lp-p{margin:0 0 16px;color:var(--muted,#665850);font-size:15px;line-height:1.45}'
  +'.lp-f{display:flex;flex-direction:column;gap:10px}'
  +'.lp-f label{font-size:13px;font-weight:700;color:var(--muted,#665850);display:flex;flex-direction:column;gap:5px}'
  +'.lp-f input{font:inherit;font-size:17px;padding:14px 14px;border:1.5px solid var(--line,#E9D9CC);border-radius:12px;background:#fff;color:#2A211C;outline:none;width:100%;box-sizing:border-box}'
  +'.lp-f input:focus{border-color:var(--accent,#B4442C)}'
  +'.lp-f input.lp-bad{border-color:#C62828}'
  +'.lp-err{color:#C62828;font-size:13px;min-height:16px;margin:0}'
  +'.lp-go{margin-top:4px;border:0;cursor:pointer;background:var(--accent,#B4442C);color:#fff;font:inherit;font-weight:800;font-size:18px;padding:17px 18px;border-radius:14px;letter-spacing:.02em}'
  +'.lp-go[disabled]{opacity:.7;cursor:wait}'
  +'.lp-note{margin:10px 0 0;font-size:12px;color:var(--muted,#665850);text-align:center;line-height:1.4}'
  +'.lp-note a{color:inherit}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  var ov=document.createElement('div');
  ov.className='lp-ov';ov.hidden=true;
  ov.innerHTML='<div class="lp-box" role="dialog" aria-modal="true" aria-labelledby="lp-h">'
   +'<button type="button" class="lp-x" aria-label="Закрити">✕</button>'
   +'<h2 class="lp-h" id="lp-h">Куди надіслати доступ до курсу?</h2>'
   +'<p class="lp-p">Залиште імейл і телефон. Якщо з оплатою щось піде не так, ми напишемо і допоможемо отримати доступ.</p>'
   +'<form class="lp-f" novalidate>'
   +'<label>Email<input type="email" name="email" autocomplete="email" inputmode="email" placeholder="name@gmail.com" required></label>'
   +'<label>Телефон<input type="tel" name="phone" autocomplete="tel" inputmode="tel" placeholder="+380 __ ___ __ __" required></label>'
   +'<p class="lp-err" aria-live="polite"></p>'
   +'<button type="submit" class="lp-go">ПЕРЕЙТИ ДО ОПЛАТИ</button>'
   +'</form>'
   +'<p class="lp-note">Натискаючи кнопку, ви погоджуєтесь з <a href="'+PRIV+'" target="_blank">політикою конфіденційності</a></p>'
   +'</div>';
  document.body.appendChild(ov);

  var form=ov.querySelector('form'),em=form.email,ph=form.phone,err=ov.querySelector('.lp-err'),btn=ov.querySelector('.lp-go');
  var target=null;

  function open(url){
    target=url;
    document.querySelectorAll('#pop').forEach(function(p){p.setAttribute('hidden','');});
    ov.hidden=false;
    try{fbq('trackCustom','ContactFormOpen',{content_name:PRODUCT});}catch(e){}
    setTimeout(function(){em.focus();},50);
  }
  function close(){ov.hidden=true;btn.disabled=false;}
  ov.querySelector('.lp-x').addEventListener('click',close);
  ov.addEventListener('click',function(e){if(e.target===ov)close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.hidden)close();});

  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href*="wayforpay.com"]'):null;
    if(!a||get(KEY))return;
    e.preventDefault();
    open(a.href);
  },true);

  function okEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);}
  function digits(v){return v.replace(/\D/g,'');}

  form.addEventListener('submit',function(e){
    e.preventDefault();
    var ev=em.value.trim(),pv=ph.value.trim(),bad='';
    em.classList.toggle('lp-bad',!okEmail(ev));
    ph.classList.toggle('lp-bad',digits(pv).length<9);
    if(!okEmail(ev))bad='Перевірте імейл';
    else if(digits(pv).length<9)bad='Перевірте номер телефону';
    err.textContent=bad;
    if(bad)return;
    btn.disabled=true;btn.textContent='ЗАЧЕКАЙТЕ…';
    var body=new URLSearchParams();
    body.append(F.email,ev);body.append(F.phone,pv);
    body.append(F.page,location.host+location.pathname);
    body.append(F.src,get('lp_src')||document.referrer||'direct');
    var done=false;
    function go(){if(done)return;done=true;set(KEY,'1');location.href=target;}
    try{fbq('track','Lead',{content_name:PRODUCT,content_ids:[PID],value:VALUE,currency:CUR});}catch(x){}
    try{
      fetch(FORM,{method:'POST',mode:'no-cors',keepalive:true,body:body}).then(go,go);
    }catch(x){go();}
    setTimeout(go,1500);
  });
})();
