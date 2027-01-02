// The leaderboard card. Nothing is sent until someone picks a nickname, apart from asking for the list when the card is opened.
(()=>{
  const SERVER="https://bisavad.rumihooshmand-16e.workers.dev",d=document.getElementById("board");if(!SERVER||!window.scoresToday)return;
  const KEY="bisavad-board",esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
  let me={},tab="today",data=null,edit=false,note="",busy=false;try{me=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(me))}catch{}};
  const iso=x=>x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");
  const ago=n=>{const x=new Date();x.setHours(12,0,0,0);x.setDate(x.getDate()-n);return x},today=()=>iso(ago(0));
  // Days in a row with Read and Write done, the same number as the star on the home page.
  function streak(){
    let met=[];try{met=JSON.parse(localStorage.getItem("farsi-cats-v1")).met||[]}catch{}
    const has=n=>{const x=ago(n);return met.includes(x.getFullYear()+"-"+(x.getMonth()+1)+"-"+x.getDate())};
    const first=has(0)?0:1;let n=0;while(has(first+n))n++;return n?{streak:n,met:iso(ago(first))}:{};
  }
  async function post(path,o={}){
    const r=await fetch(SERVER+"/board"+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({day:today(),...(me.id?{id:me.id}:{}),...o})}),j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||r.status);return j;
  }
  async function send(force){
    if(!me.name)return null;const o={...window.scoresToday(),...streak()},sig=today()+JSON.stringify(o);if(sig===me.sent&&!force)return null;
    try{const j=await post("/score",o);me.sent=sig;keep();return j}catch(e){if(e.message==="who"){me={};keep()}throw e}
  }
  const quiet=()=>{send().then(j=>{if(j&&d.open){data=j;draw()}}).catch(()=>{})};
  addEventListener("gamedone",quiet);addEventListener("goalmet",quiet);document.addEventListener("visibilitychange",()=>{if(!document.hidden)quiet()});quiet();

  function draw(){
    const list=data?.[tab],form=!me.name||edit;
    d.innerHTML=`<h2 id="boardh">Leaderboard</h2>
      <div class="tabs"><button data-t="today" aria-pressed="${tab==="today"}">Today</button><button data-t="streaks" aria-pressed="${tab==="streaks"}">Streaks</button></div>
      ${form?`<form><input name="n" maxlength="16" placeholder="Nickname" aria-label="Nickname" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" value="${esc(edit?me.name:"")}"><button>${edit?"Save":"Join"}</button></form>`:""}
      <p class="say" role="status">${esc(note)}</p>
      <ol>${list?list.map(r=>`<li${r.me?' class="me"':""}><span>${r.rank}</span><bdi>${esc(r.name)}</bdi><b>${r.n}</b></li>`).join("")||`<li class="none">No one yet</li>`:""}</ol>
      ${me.name&&!edit?`<div class="mineb"><button data-b="edit">Change name</button><button data-b="leave">Leave</button></div>`:""}<button class="shut">Close</button>`;
  }
  const WORDS={name:"Try a different nickname",taken:"That nickname is taken","slow down":"Too many tries. Wait a little"};
  const fail=e=>{note=WORDS[e.message]||"Couldn't connect. Try again"};
  async function open(){note="";edit=false;data=null;draw();d.showModal();d.focus();try{data=await send(true).catch(e=>{if(me.name)throw e;return null})||await post("")}catch(e){fail(e)}draw()}
  d.addEventListener("submit",async e=>{
    e.preventDefault();if(busy)return;const i=d.querySelector("input"),name=i.value.trim();if(!name)return i.focus();busy=true;
    const id=me.id||[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join("");
    try{const j=await post("/name",{id,name});me={...me,id,name:j.name};keep();data=j;note="";edit=false;data=await send(true).catch(()=>null)||j;draw()}catch(x){fail(x);d.querySelector(".say").textContent=note;i.focus()}finally{busy=false}
  });
  let sure=0;
  d.addEventListener("click",async e=>{
    const b=e.target.closest("button");if(e.target===d||b?.classList.contains("shut"))return d.close();if(!b)return;
    if(b.dataset.t){tab=b.dataset.t;draw()}else if(b.dataset.b==="edit"){edit=true;note="";draw();const i=d.querySelector("input");i.focus();i.select()}
    else if(b.dataset.b==="leave"){if(Date.now()-sure>5000){sure=Date.now();b.textContent="Tap again to leave";setTimeout(()=>{if(b.isConnected)b.textContent="Leave"},5000);return}sure=0;try{data=await post("/leave");me={};keep();note=""}catch(x){fail(x)}draw()}
  });
  window.BOARD={open};
})();
