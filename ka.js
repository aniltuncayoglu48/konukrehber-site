/* Konuk Rehber · ölçüm altyapısı (onay tabanlı).
   Onaydan önce HİÇBİR şey yüklenmez, çerez bırakılmaz. "Kabul et" sonrası GA4 + Meta Pixel yüklenir
   (Google Consent Mode v2 sinyalleri "granted" olarak gönderilir; ileride Google Ads için gerekli).
   Sunucu tarafı (CAPI) Meta'nın barındırdığı bağlantıyla yapılır; Pixel olayları eventID taşır.
   Hata ayıklama: adrese ?kr_debug=1 ekleyin → GA4 DebugView'da görünür. */
(function(){
  var CFG = { GA4_ID: 'G-LXN1RD0Z5C', PIXEL_ID: '144845587860535' };
  var KEY = 'kr_consent';
  var on = !!(CFG.GA4_ID || CFG.PIXEL_ID);
  var debug = /[?&]kr_debug=1/.test(location.search);
  /* Ekip cihazı: bir kez ?kr_internal=1 ile açılınca bu cihazın ziyaretleri GA4'te "internal" işaretlenir
     (GA4 dahili trafik filtresiyle raporlardan çıkar) ve Meta'ya hiç gönderilmez. ?kr_internal=0 geri alır. */
  try{ var mi=location.search.match(/[?&]kr_internal=([01])/); if(mi){ if(mi[1]==='1') localStorage.setItem('kr_internal','1'); else localStorage.removeItem('kr_internal'); } }catch(e){}
  var internal = false; try{ internal = localStorage.getItem('kr_internal')==='1'; }catch(e){}
  var loaded = false;
  function get(){ try { return localStorage.getItem(KEY); } catch(e){ return null; } }
  function set(v){ try { localStorage.setItem(KEY, v); } catch(e){} }
  function eid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,10); }
  function page(){ return (location.pathname.replace(/\.html$/,'').replace(/^\/$/,'/ana-sayfa'))||'/'; }

  /* GA4 olay adı → Meta standart olayı */
  var META = { whatsapp_click:'Contact', demo_open:'ViewContent', signup_complete:'Lead' };
  /* GA4 önerilen olaylar (raporlarda ve Google Ads'te hazır karşılığı olanlar) */
  var GA_ALIAS = { signup_complete:'generate_lead' };

  function metaEvent(name, params){
    if (!window.fbq) return;
    fbq('track', name, params||{}, {eventID:eid()});
  }
  function load(){
    if (loaded) return; loaded = true;
    if (CFG.GA4_ID){
      window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments);};
      gtag('consent','default',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});
      var s=document.createElement('script'); s.async=1;
      s.src='https://www.googletagmanager.com/gtag/js?id='+CFG.GA4_ID; document.head.appendChild(s);
      gtag('js', new Date());
      var gc={}; if(debug) gc.debug_mode=true; if(internal) gc.traffic_type='internal';
      gtag('config', CFG.GA4_ID, gc);
    }
    if (CFG.PIXEL_ID && !internal){
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', CFG.PIXEL_ID); metaEvent('PageView');
    }
  }

  /* Dönüşüm olayları: onay yoksa sessizce hiçbir şey yapmaz. Kişisel veri (ad, telefon, e-posta) gönderilmez. */
  window.krTrack = function(name, params){
    if (get()!=='yes') return;
    var p = params||{}; p.page = p.page || page();
    if (window.gtag){
      gtag('event', name, p);
      if (GA_ALIAS[name]) gtag('event', GA_ALIAS[name], {currency:'TRY', value:0, lead_source:p.page});
    }
    if (window.fbq){
      var m = META[name];
      if (m) metaEvent(m, {content_name:name, content_category:p.page});
      else fbq('trackCustom', name, p, {eventID:eid()});
    }
  };
  /* Onayı sonradan değiştirmek için (alt bilgideki "Çerez tercihleri" bağlantısı) */
  window.krConsentReset = function(){ try{ localStorage.removeItem(KEY); }catch(e){} location.reload(); };

  document.addEventListener('click', function(e){
    var a=e.target.closest&&e.target.closest('a'); if(!a) return;
    var h=a.getAttribute('href')||'';
    if (h.indexOf('wa.me')>-1) krTrack(page()==='/villathemoon'?'demo_request':'whatsapp_click', {link_url:h.split('?')[0]});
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
