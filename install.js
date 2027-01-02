// "Add to Home Screen". Android can show its own install box; iPhone has no such box, so the button shows where to tap.
(()=>{
  const b=document.getElementById("install"),d=document.getElementById("steps"),ua=navigator.userAgent;
  const ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,android=/Android/.test(ua);
  const added=()=>matchMedia("(display-mode:standalone)").matches||navigator.standalone===true;
  let ask=null;const show=()=>b.hidden=added()||!(ios||android||ask);
  addEventListener("beforeinstallprompt",e=>{e.preventDefault();ask=e;show()});
  addEventListener("appinstalled",()=>{ask=null;b.hidden=true});
  const share='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg>';
  b.onclick=async()=>{
    if(ask){const e=ask;ask=null;e.prompt();await e.userChoice.catch(()=>{});return show()}
    // Notifications and offline use only work from the secure address, so a visitor on the plain one goes there first.
    const plain=location.protocol==="http:"&&/bisavad\.org$/.test(location.hostname)?["Open <a href=\"https://bisavad.org/\">https://bisavad.org</a>"]:[];
    d.querySelector("ol").innerHTML=[...plain,...(ios?[`Tap Share ${share}<br><small>In Safari it can be under •••</small>`,"Tap Add to Home Screen","Keep Open as Web App on, then tap Add","Open bisavād from your Home Screen, then tap Reminders"]:["Tap the browser menu ⋮","Tap Add to Home screen or Install app","Tap Install or Add"])].map(x=>`<li><span>${x}</span></li>`).join("");
    d.showModal();
  };
  d.onclick=e=>{if(e.target===d||e.target.closest("button"))d.close()};
  show();
})();
