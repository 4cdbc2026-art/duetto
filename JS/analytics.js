(() => {
'use strict';
const ID='G-F7MGCQQD1E', KEY='duetto_analytics_consent_v1';
if(window.__duettoAnalytics) return; window.__duettoAnalytics=true;
// Do not send local development traffic or private form values.
if(location.hostname==='localhost'||location.hostname==='127.0.0.1'||location.protocol!=='https:')return;
let started=false;
function get(){try{return localStorage.getItem(KEY)}catch{return null}}
function save(v){try{localStorage.setItem(KEY,v)}catch{}}
function start(){if(started)return;started=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('js',new Date());gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:true,page_location:location.origin+location.pathname});const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(script);}
function init(){const panel=document.createElement('div');panel.setAttribute('role','region');panel.setAttribute('aria-label','Tùy chọn Analytics');panel.style.cssText='position:fixed;bottom:16px;left:16px;right:16px;max-width:520px;z-index:99999;background:#f7f4ef;color:#171717;border:1px solid #b9b3aa;padding:16px;box-shadow:0 4px 20px #0002;font:15px/1.5 system-ui,sans-serif';const text=document.createElement('p');text.textContent='DUETTO sử dụng Google Analytics để đo lường lượt truy cập và cải thiện website. Bạn có thể đồng ý hoặc từ chối.';panel.append(text);const make=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='display:inline-block;margin:8px 8px 0 0;padding:10px 14px;background:#171717;color:#fff;border:1px solid #171717;cursor:pointer;font:inherit';b.addEventListener('click',fn);return b};
function choose(v){save(v);if(v==='yes'){window['ga-disable-'+ID]=false;start();panel.hidden=true;panel.style.display='none'}else{window['ga-disable-'+ID]=true;panel.style.display='none';if(started)location.reload()}}
panel.append(make('Đồng ý',()=>choose('yes')),make('Từ chối',()=>choose('no')));document.body.append(panel);
const pref=make('Tùy chọn Analytics',()=>{panel.hidden=false;panel.style.display='block'});pref.style.cssText='background:transparent;border:1px solid currentColor;color:inherit;padding:5px 10px;font:inherit;cursor:pointer;margin:8px';(document.querySelector('footer')||document.body).append(pref);
const state=get();if(state==='yes')start();else window['ga-disable-'+ID]=true;if(state==='yes'||state==='no')panel.style.display='none';}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
