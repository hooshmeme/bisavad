// Brings in a new version by itself. When one has been downloaded, the home page loads again without the opening screen.
// In the middle of something it waits for the home page. If the app couldn't start at all, it loads again right away.
(()=>{
  if(!("serviceWorker"in navigator))return;
  const sw=navigator.serviceWorker;let had=!!sw.controller,ready=false,last=Date.now();
  const go=()=>{
    if(!ready||document.hidden)return;if(window.loadProgress&&(!document.body.classList.contains("home")||document.querySelector("dialog[open]")))return;
    ready=false;try{sessionStorage.setItem("nosplash",1)}catch{}location.reload();
  };
  sw.addEventListener("controllerchange",()=>{if(!had){had=true;return}ready=true;go()});
  new MutationObserver(go).observe(document.body,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("close",()=>setTimeout(go,300),true);
  const look=()=>sw.getRegistration().then(r=>r&&r.update()).catch(()=>{});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)return;go();if(Date.now()-last>6e5){last=Date.now();look()}});
  addEventListener("load",()=>sw.register("sw.js").catch(()=>{}));
})();
