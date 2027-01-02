// iPhone Duo, open and sideways, from the Home Screen: after the app has been in the background, iOS sometimes gives back a page that is 82px shorter,
// with an empty strip above it. A freshly loaded page is always right, so the home page loads itself again, without the opening screen.
// Anywhere else it waits until the home page is back, so nothing half done is lost. If loading again doesn't help, it stops trying
// and the strip takes the colour of the top of the page.
(()=>{
  if(!(navigator.standalone===true||window.FIT_TEST))return;
  const get=k=>{try{return+sessionStorage.getItem(k)||0}catch{return 9}},set=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}};
  const colors=[...document.querySelectorAll("meta[name=theme-color]")].map(m=>[m,m.content]);let timer=0;
  const short=()=>{const w=innerWidth,h=innerHeight;return w>=930&&w<=970&&h>=570&&h<=605};
  function paint(on){
    const c=on?getComputedStyle(document.body,"::before").backgroundColor:"",ok=c&&!/, 0\)$|transparent/.test(c);
    document.documentElement.style.backgroundColor=ok?c:"";for(const[m,was]of colors)m.content=ok?c:was;
  }
  function look(){
    if(document.hidden)return;const off=short();paint(off);if(!off){set("refit",0);return}
    if(!document.body.classList.contains("home")||document.querySelector("dialog[open]")||get("refit")>=2)return;
    set("refit",get("refit")+1);set("nosplash",1);location.reload();
  }
  const soon=()=>{clearTimeout(timer);timer=setTimeout(look,350)};
  document.addEventListener("visibilitychange",soon);addEventListener("pageshow",soon);addEventListener("resize",soon);
  new MutationObserver(soon).observe(document.body,{attributes:true,attributeFilter:["class"]});soon();
})();
