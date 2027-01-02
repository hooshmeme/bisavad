// The Reminders button: 8:00 AM and 7:30 PM on this phone. SERVER is where the phone's push address is kept.
(()=>{
  const SERVER="https://bisavad.rumihooshmand-16e.workers.dev",b=document.getElementById("remind"),d=document.getElementById("remindbox");
  if(!SERVER)return;
  const go=d.querySelector("button"),note=d.querySelector("p");
  d.onclick=e=>{if(e.target===d||e.target.closest("[data-close]"))d.close()};
  // Where this phone can't have reminders yet, the button says what is missing.
  if(!("serviceWorker"in navigator)||!("PushManager"in window)||!("Notification"in window)){
    const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,added=matchMedia("(display-mode:standalone)").matches||navigator.standalone===true;
    b.hidden=false;go.hidden=true;
    note.innerHTML=location.protocol==="http:"?(added?'Delete this icon, open <a href="https://bisavad.org/">https://bisavad.org</a> in Safari and add it again':'Open <a href="https://bisavad.org/">https://bisavad.org</a> first'):ios&&!added?"Add bisavād to your Home Screen first, then open it from there":"This phone or browser can't show reminders";
    b.onclick=()=>d.showModal();return;
  }
  const TIMES="8:00 AM and 7:30 PM",SENT="bisavad-reminders";
  const post=(p,o)=>fetch(SERVER+p,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)}).then(r=>{if(!r.ok)throw new Error(r.status)});
  const iso=()=>{const x=new Date();return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
  const done=()=>{try{const x=new Date();return JSON.parse(localStorage.getItem("farsi-cats-v1")).met.includes(x.getFullYear()+"-"+(x.getMonth()+1)+"-"+x.getDate())?iso():""}catch{return""}};
  const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;
  const now=async()=>{const r=await navigator.serviceWorker.getRegistration();return r?r.pushManager.getSubscription():null};
  const send=async s=>{const k=s.toJSON().keys,z=zone();await post("/on",{endpoint:s.endpoint,p256dh:k.p256dh,auth:k.auth,tz:z,done:done()});try{localStorage.setItem(SENT,s.endpoint+" "+z)}catch{}};
  const draw=on=>{go.dataset.on=on?"1":"";go.textContent=on?"Turn off":"Turn on";note.textContent=TIMES;b.textContent=on?"Reminders on":"Reminders"};
  b.hidden=false;
  // A new time zone or push address is passed on the next time the app opens.
  now().then(async s=>{draw(!!s);if(s&&localStorage.getItem(SENT)!==s.endpoint+" "+zone())await send(s);else if(s&&done())await post("/done",{endpoint:s.endpoint,done:done()})}).catch(()=>{});
  addEventListener("goalmet",()=>now().then(s=>s&&post("/done",{endpoint:s.endpoint,done:iso()})).catch(()=>{}));
  b.onclick=()=>{now().then(s=>draw(!!s)).catch(()=>draw(false));d.showModal()};
  go.onclick=async()=>{
    go.disabled=true;let s=null;
    try{
      if(go.dataset.on){s=await now();if(s){await post("/off",{endpoint:s.endpoint});await s.unsubscribe()}draw(false);return d.close()}
      if(await Notification.requestPermission()!=="granted"){note.textContent="Notifications are blocked. Allow them for bisavād in your phone's settings.";return}
      const r=await navigator.serviceWorker.ready,{key}=await fetch(SERVER+"/key").then(x=>{if(!x.ok)throw 0;return x.json()});
      s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});await send(s);draw(true);d.close();
    }catch(e){if(s&&!go.dataset.on)s.unsubscribe().catch(()=>{});note.textContent="Something went wrong. Try again"}finally{go.disabled=false}
  };
})();
