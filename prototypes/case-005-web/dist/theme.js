/* A display preference, independent of saved case progress. */
(function(){
 const key='bloodcase-theme';
 const root=document.documentElement;
 let theme='dark';
 try{if(localStorage.getItem(key)==='light')theme='light';}catch(_){}
 root.dataset.theme=theme;
 function syncButton(){
  const toggle=document.getElementById('theme-toggle');
  const next=theme==='dark'?'light':'dark';
  toggle.textContent=next==='light'?'Light mode':'Dark mode';
  toggle.setAttribute('aria-label','Switch to '+next+' mode');
 }
 document.addEventListener('DOMContentLoaded',()=>{
  syncButton();
  document.getElementById('theme-toggle').addEventListener('click',()=>{
   theme=theme==='dark'?'light':'dark';root.dataset.theme=theme;
   try{localStorage.setItem(key,theme);}catch(_){}
   syncButton();
  });
 });
})();
