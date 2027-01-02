// Saved progress: keeps a copy on the server so it can be picked up on another phone. Everything still works without a connection and catches up later.
import{MODES,clean,merge,blank,newCode,readCode,showCode,widgetCode}from"./merge.js";
const SERVER="https://bisavad.rumihooshmand-16e.workers.dev",KEY="bisavad-sync",b=document.getElementById("mine"),d=document.getElementById("minebox");
if(SERVER&&window.loadProgress){
  const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  // code: restore code. shown: someone may have copied it. n: number of the server's copy. sent: what the server already has. off: saving was turned off. drop: an unused code to delete.
  let me=get(KEY)||{},busy=false,again=false,wait=false,timer=0,note="",form=false,open=false;
  const keep=()=>{try{put(KEY,me);return true}catch{return false}},home=()=>document.body.classList.contains("home");
  const sum=s=>{let h=5381;for(let i=0;i<s.length;i++)h=Math.imul(h,33)^s.charCodeAt(i);return s.length+"."+(h>>>0)};
  // From this browser's storage to the shape that is saved, and back. Drawings and settings are not part of it.
  function pack(){
    const c=get("farsi-cats-v1")||{},g=get("farsi-games-v1")||{},a=get("farsi-alpha-v1")||{},t=get("farsi-alpha-at")||{},p={};
    for(const m of MODES){const s=get(`farsi-${m}-v1`)||{};p[m]={round:s.round,seen:Object.fromEntries(Object.entries(s.seen||{}).map(([k,e])=>[k,[e.box,e.due,e.time,e.at||0]]))}}
    return clean({cats:{read:c.read,write:c.write},last:c.day,met:c.met,practice:p,alpha:Object.fromEntries(Object.entries(a).map(([k,n])=>[k,[n,t[k]||0]])),games:g,mine:get("farsi-mine-v1")||[]});
  }
  function unpack(x){
    put("farsi-cats-v1",{...x.cats,day:x.last,met:x.met});put("farsi-games-v1",x.games);if(x.mine.length)put("farsi-mine-v1",x.mine);
    for(const m of MODES){const s=x.practice[m];if(s.round||Object.keys(s.seen).length)put(`farsi-${m}-v1`,{round:s.round,seen:Object.fromEntries(Object.entries(s.seen).map(([k,[box,due,time,at]])=>[k,{box,due,time,...(at?{at}:{})}]))})}
    put("farsi-alpha-v1",Object.fromEntries(Object.entries(x.alpha).map(([k,e])=>[k,e[0]])));put("farsi-alpha-at",Object.fromEntries(Object.entries(x.alpha).map(([k,e])=>[k,e[1]])));
    window.loadProgress();
  }
  async function post(path,code,body="",last=false){
    const text=code+"\n"+body,r=await fetch(SERVER+"/progress/"+path,{method:"POST",headers:{"Content-Type":"text/plain"},body:text,keepalive:last&&text.length<15000}),j=await r.json().catch(()=>({}));
    if(!r.ok)throw Object.assign(new Error(j.error||r.status),{code:j.error});return j;
  }
  // Another phone's progress is added to what is here now, which may have changed while waiting.
  function take(j){const all=merge(pack(),j.doc);unpack(all);const s=JSON.stringify(all);me.n=j.n;me.sent=s===JSON.stringify(clean(j.doc))?sum(s):""}
  async function sync(last=false){
    if(me.off)return;if(busy){again=true;return}const s=JSON.stringify(pack());if(!me.code&&blank(JSON.parse(s)))return;
    if(!me.code){me={code:newCode(),n:0};if(!keep()){me={};return}}
    busy=true;const code=me.code;
    try{
      const same=me.sent===sum(s);let j;
      try{j=await(same?post("pull",code,String(me.n)):post("sync",code,s,last))}catch(e){if(e.code!=="none")throw e;me.sent="";again=true;j=null}
      if(j&&code===me.code){
        if(!j.doc){me.n=j.n;if(!same)me.sent=sum(s)}
        else if(home())take(j);else wait=true;   // in the middle of something: this waits for the home page
        me.at=Date.now();
        if(me.drop){await post("delete",me.drop);delete me.drop}
      }
    }catch(e){if(e.code==="deleted"&&code===me.code)me={off:1};else later()}
    finally{keep();busy=false;if(open&&!form)draw();if(again){again=false;setTimeout(sync,300)}else if(me.sent===""&&!wait&&me.code)soon(1500)}
  }
  const soon=t=>{clearTimeout(timer);timer=setTimeout(()=>sync(),t)};let tries=0;
  const later=()=>{if(navigator.onLine!==false&&!document.hidden&&tries++<5)soon(2e4*tries)};
  for(const e of["goalmet","catdone","gamedone"])addEventListener(e,()=>soon(400));
  addEventListener("online",()=>{tries=0;soon(500)});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){if(me.code&&me.sent!==sum(JSON.stringify(pack())))sync(true)}else{tries=0;soon(300)}});
  new MutationObserver(()=>{if(wait&&home()){wait=false;soon(200)}}).observe(document.body,{attributes:true,attributeFilter:["class"]});

  /* The card */
  const saved=()=>me.off?"Saving is off":!me.code?"Nothing to save yet":me.at?"Saved "+(new Date(me.at).toDateString()===new Date().toDateString()?"":new Date(me.at).toLocaleDateString([],{month:"long",day:"numeric"})+", ")+new Date(me.at).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}):"Not saved yet";
  let show=false,sure=0;
  function draw(){
    d.innerHTML=`<h2 id="mineh">Progress</h2><p>${saved()}</p>`+(form
      ?`<form><input name="c" aria-label="Restore code" placeholder="Restore code" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done"><button>Restore</button><p class="say" role="status"></p></form><button class="quiet" data-b="back">Back</button>`
      :(me.code?(show?`<p class="code">${showCode(me.code)}</p><button data-b="copy">Copy restore code</button><p class="small">Anyone with this code can open your progress</p>`:`<button data-b="show">Show restore code</button>`):"")
        +(me.off?`<button data-b="on">Turn on saving</button>`:"")+`<button data-b="form">Enter a restore code</button>`
        +(me.code?`<button data-b="widget">Copy widget code</button><button class="quiet" data-b="delete">Delete saved progress</button>`:"")+`<p class="say" role="status">${note}</p>`)+`<button class="quiet" data-b="close">Close</button>`;
  }
  async function copy(text,btn){
    let ok=true;try{await navigator.clipboard.writeText(text)}catch{const a=document.createElement("textarea");a.value=text;a.style.cssText="position:fixed;opacity:0";d.append(a);a.select();try{ok=document.execCommand("copy")}catch{ok=false}a.remove()}
    const was=btn.textContent;btn.textContent=ok?"Copied":"Couldn't copy";setTimeout(()=>{if(btn.isConnected)btn.textContent=was},1800);
  }
  const WRONG={deleted:"That progress was deleted",none:"No progress was found for that code",code:"Check the code and try again","slow down":"Too many tries. Wait a little"},fail=e=>WRONG[e.code]||"Couldn't connect. Try again";
  b.hidden=false;b.onclick=()=>{note="";form=show=false;open=true;draw();d.showModal();sync()};d.addEventListener("close",()=>{open=false;show=false;d.innerHTML=""});
  d.addEventListener("submit",async e=>{
    e.preventDefault();const say=d.querySelector(".say"),go=d.querySelector("form button"),code=readCode(d.querySelector("input").value);
    if(!code){say.textContent=WRONG.code;return}if(code===me.code){form=false;note="This phone already uses that code";return draw()}
    go.disabled=true;say.textContent="";
    try{
      const j=await post("pull",code,"-1"),old=me;
      // The code this phone made for itself is deleted only if nobody has ever seen it. Its progress has moved to the new one.
      me={code,shown:1,n:0,sent:""};if(old.code&&!old.shown)me.drop=old.code;keep();take(j);me.at=Date.now();keep();form=false;note="Your progress is here";draw();soon(100);
    }catch(x){say.textContent=fail(x);go.disabled=false}
  });
  d.addEventListener("click",async e=>{
    if(e.target===d)return d.close();const x=e.target.closest("[data-b]");if(!x)return;const k=x.dataset.b;note=k==="copy"||k==="widget"?note:"";
    if(k==="close")d.close();else if(k==="show"){show=true;me.shown=1;keep();draw()}else if(k==="copy")copy(showCode(me.code),x);
    else if(k==="widget")copy(await widgetCode(me.code),x);
    else if(k==="form"){form=true;draw();d.querySelector("input").focus()}else if(k==="back"){form=false;draw()}
    else if(k==="on"){me={};keep();draw();sync()}
    else if(k==="delete"){
      if(Date.now()-sure>5000){sure=Date.now();x.textContent="Tap again to delete";setTimeout(()=>{if(x.isConnected&&!x.disabled)x.textContent="Delete saved progress"},5000);return}sure=0;x.disabled=true;
      try{await post("delete",me.code);me={off:1};keep();show=false;note="Deleted. This phone still has its own copy"}catch(y){if(y.code==="deleted"){me={off:1};keep()}else note=fail(y)}draw();
    }
  });
  soon(1200);
}
