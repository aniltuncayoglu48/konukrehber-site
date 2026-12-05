/* Konuk Rehber · ölçüm altyapısı (onay tabanlı).
   GA4_ID ve PIXEL_ID boşken HİÇBİR şey yüklenmez, çerez bırakılmaz, bant gösterilmez.
   Kimlikler girilince: çerez onay bandı çıkar; yalnızca "Kabul" sonrası GA4 / Meta Pixel yüklenir. */
(function(){
  var CFG = { GA4_ID: 'G-LXN1RD0Z5C', PIXEL_ID: '144845587860535' };
  var KEY = 'kr_consent';
  var on = !!(CFG.GA4_ID || CFG.PIXEL_ID);
  function get(){ try { return localStorage.getItem(KEY); } catch(e){ return null; } }
  function set(v){ try { localStorage.setItem(KEY, v); } catch(e){} }
  function eid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,10); }
  /* Pixel olayları event_id ile; sunucu tarafı (CAPI) Meta'nın kendi barındırdığı bağlantıyla yapılır. */
  function metaEvent(name){
    if (!window.fbq) return;
    fbq('track', name, {}, {eventID:eid()});
  }
  function load(){
    if (CFG.GA4_ID){
      var gtm = CFG.GA4_ID.indexOf('GTM-')===0;
      var s=document.createElement('script'); s.async=1;
      s.src='https://www.googletagmanager.com/'+(gtm?'gtm.js':'gtag/js')+'?id='+CFG.GA4_ID; document.head.appendChild(s);
      window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments);};
      gtag('js', new Date()); if(!gtm) gtag('config', CFG.GA4_ID);
    }
    if (CFG.PIXEL_ID){
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', CFG.PIXEL_ID); metaEvent('PageView');
    }
  }
  /* Dönüşüm olayları: ölçüm kapalıyken sessizce hiçbir şey yapmaz. Kişisel veri gönderilmez. */
  window.krTrack = function(name, meta){
    if (get()!=='yes') return;
    if (window.gtag) gtag('event', name, meta||{});
    if (window.fbq){ var m={whatsapp_click:'Contact', signup_complete:'Lead', demo_open:'ViewContent'}[name]; if(m) metaEvent(m); else fbq('trackCustom', name); }
  };
  document.addEventListener('click', function(e){
    var a=e.target.closest&&e.target.closest('a'); if(!a) return;
    var h=a.getAttribute('href')||'';
    if (h.indexOf('wa.me')>-1) krTrack('whatsapp_click');
    else if (h.indexOf('villathemoon')>-1) krTrack('demo_open');
    else if (h.indexOf('kayit')>-1) krTrack('signup_start');
  }, true);
  if (!on) return;
  var c=get();
  if (c==='yes'){ load(); return; }
  if (c==='no') return;
  function banner(){
    var d=document.createElement('div');
    d.setAttribute('role','dialog'); d.setAttribute('aria-label','Çerez tercihi');
    d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#0b2f3a;color:#fff;border-radius:16px;padding:14px 16px;font:14px/1.45 Figtree,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);max-width:560px;margin:0 auto';
    d.innerHTML='Sitemizi geliştirmek için, onay verirseniz analiz ve reklam çerezleri kullanıyoruz. <a href="/kvkk.html" style="color:#7fe0d8">Ayrıntılar</a><div style="margin-top:10px;display:flex;gap:8px"><button data-v="yes" style="flex:1;border:0;border-radius:10px;padding:10px;background:#12a5a5;color:#fff;font-weight:700">Kabul et</button><button data-v="no" style="flex:1;border:1px solid #6aa;border-radius:10px;padding:10px;background:transparent;color:#fff;font-weight:600">Reddet</button></div>';
    d.addEventListener('click', function(e){ var v=e.target.getAttribute('data-v'); if(!v) return; set(v); d.remove(); if(v==='yes') load(); });
    document.body.appendChild(d);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', banner); else banner();
})();
