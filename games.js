// Two daily games. panjtāyi: guess the five-letter word. chārtāyi: sort sixteen words into four groups.
// Progress lives in this browser.
function startGames(show){
  const root=document.getElementById("game"),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
  const NAMES={five:["پنج‌تایی","5s"],four:["چارتایی","4s"]};
  const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const today=()=>iso(new Date()),noon=s=>new Date(s+"T12:00:00"),dayNo=d=>Math.max(0,Math.round((noon(d)-noon(FIRST_DAY))/864e5));
  const before=d=>{const x=noon(d);x.setDate(x.getDate()-1);return iso(x)};
  const KEY="farsi-games-v1";let S={five:{},four:{}};
  try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch{}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

  /* Scores */
  const pts={five:r=>r.won?110-10*r.g.length-10*(r.h||0):0,four:r=>r.won?100-15*r.miss:10*r.found.length};
  const points=(k,d)=>S[k][d]?.done?pts[k](S[k][d]):0;
  function stats(k){
    const days=Object.keys(S[k]).filter(d=>S[k][d].done).sort(),won=days.filter(d=>S[k][d].won);
    let best=0,run=0,prev="";for(const d of won){run=prev&&before(d)===prev?run+1:1;prev=d;best=Math.max(best,run)}
    let now=0,d=today();if(!S[k][d]?.won&&!S[k][d]?.done)d=before(d);while(S[k][d]?.won){now++;d=before(d)}
    return{played:days.length,pct:days.length?Math.round(won.length/days.length*100):0,now,best};
  }

  // What the leaderboard is sent.
  window.scoresToday=()=>{const d=today(),o={};for(const k of["five","four"])if(S[k][d]?.done)o[k]=points(k,d);return o};

  /* Shared pieces */
  let kind="five",day=today();
  const head=k=>`<h1 class="gh"><b lang="fa" dir="rtl">${NAMES[k][0]}</b><span>${NAMES[k][1]}</span></h1>`;
  function after(k){
    const s=stats(k),r=S[k][day];
    return `<div class="stats">${[[pts[k](r),"Points"],[s.now,"Streak"],[s.best,"Best"],[s.pct+"%","Won"]].map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join("")}</div>
      ${window.BOARD?`<div class="two"><button class="main share" data-g="share">Share</button><button class="share" data-g="board">Leaderboard</button></div>`:`<button class="main share" data-g="share">Share</button>`}`;
  }
  function finish(k,won){const r=S[k][day];r.done=true;r.won=won;r.at=Date.now();save();tags();dispatchEvent(new Event("gamedone"))}
  function tags(){for(const k of["five","four"]){const el=document.querySelector(`[data-mode="${k}"] i`);if(el)el.textContent=S[k][today()]?.done?points(k,today()):""}}
  // The day's result as rows of squares, with nothing that gives the answer away.
  function squares(){
    const r=S[kind][day],n=dayNo(day)+1;
    if(kind==="five")return`bisavād ${NAMES.five[0]}\u200e #${n}  ${r.won?r.g.length:"X"}/6${r.h?" "+"💡".repeat(r.h):""}\n\n`+r.g.map(g=>marks(g,FIVE[dayNo(day)%FIVE.length][0]).map(m=>["⬛","🟨","🟩"][m]).reverse().join("")).join("\n");
    const P=FOUR[dayNo(day)%FOUR.length];
    const rows=[...r.tries];if(r.won)for(const p of P)if(!rows.some(x=>x.every(w=>p[1].includes(w))))rows.push(p[1]);
    return`bisavād ${NAMES.four[0]}\u200e #${n}\n\n`+rows.map(x=>x.map(w=>["🟨","🟦","⬜","🟪"][P.findIndex(g=>g[1].includes(w))]).join("")).join("\n");
  }
  async function share(btn){
    const text=squares()+(window.SITE?"\n\n"+location.origin+location.pathname:""),say=s=>{btn.textContent=s;setTimeout(()=>{if(btn.isConnected)btn.textContent="Share"},1800)};
    if(navigator.share&&matchMedia("(pointer:coarse)").matches)try{return await navigator.share({text})}catch(e){if(e?.name==="AbortError")return}
    try{await navigator.clipboard.writeText(text);say("Copied")}catch{
      const a=document.createElement("textarea");a.value=text;a.style.cssText="position:fixed;opacity:0";document.body.append(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch{}a.remove();say(ok?"Copied":"Couldn't copy");
    }
  }

  const RULES={
    five:`<p>Guess the five-letter word in six tries. The words are spelled without vowel marks.</p>
      <div class="key"><i class="m2" lang="fa">س</i><span>Right letter, right spot</span><i class="m1" lang="fa">ل</i><span>In the word, wrong spot</span><i class="m0" lang="fa">ک</i><span>Not in the word</span></div>
      <p>The first hint shows a letter. The second shows the meaning.</p>
      <p>100 points on the first try, 10 fewer for each extra try or hint.</p>`,
    four:`<p>Sort the 16 words into four groups of four. The words in a group have something in common.</p>
      <p>Tap four words, then Check. “One away” means three of the four belong together. Four mistakes end the game.</p>
      <p>100 points with no mistakes, 15 fewer for each one.</p>`};
  const box=document.getElementById("how"),how='<button class="howto" data-g="how">How to play</button>';
  function openHow(){box.innerHTML=`<h2 id="howh">How to play ${NAMES[kind][1]}</h2>${RULES[kind]}<p>A new game every day at midnight.</p><button>Close</button>`;box.showModal()}
  box.addEventListener("click",e=>{if(e.target===box||e.target.closest("button"))box.close()});

  /* panjtāyi */
  const ROWS=["ضصثقفغعهخحجچ","شسیبلاتنمکگ","ظطژزرذدپوئ"];let word="",note="";
  // 2 = right place, 1 = in the word, 0 = not in it. Repeated letters are only marked as often as they occur.
  function marks(g,a){
    const m=[0,0,0,0,0],left=[...a];[...g].forEach((c,i)=>{if(a[i]===c){m[i]=2;left[i]=""}});
    [...g].forEach((c,i)=>{if(!m[i]&&left.includes(c)){m[i]=1;left[left.indexOf(c)]=""}});return m;
  }
  // First hint: one letter that isn't green yet, in its spot (p). Second hint: the meaning. h counts them.
  function hintFive(){
    const r=S.five[day],a=FIVE[dayNo(day)%FIVE.length][0];if(!r||r.done||r.h>=2)return;note="";
    if(!r.h){const green=[...a].map((c,i)=>r.g.some(g=>g[i]===c));r.p=Math.max(0,green.indexOf(false))}
    r.h=(r.h||0)+1;save();drawFive();
  }
  function drawFive(){
    const A=FIVE[dayNo(day)%FIVE.length],r=S.five[day]||={g:[]},best={};
    const rows=[0,1,2,3,4,5].map(i=>{
      const g=r.g[i]||(i===r.g.length&&!r.done?word:""),m=r.g[i]?marks(g,A[0]):null;
      if(m)[...g].forEach((c,j)=>best[c]=Math.max(best[c]??0,m[j]));
      return `<div class="gr">${[0,1,2,3,4].map(j=>{const tip=r.h&&!r.done&&i===r.g.length&&j===r.p&&!g[j];return`<i class="${m?"m"+m[j]:g[j]?"in":tip?"tip":""}">${g[j]||(tip?A[0][j]:"")}</i>`}).join("")}</div>`}).join("");
    const key=c=>`<button data-c="${c}" class="${c in best?"m"+best[c]:""}">${c}</button>`;
    root.className="five"+(r.done?" done":"");
    root.innerHTML=head("five")+`<div class="grid" lang="fa" dir="rtl">${rows}</div><p class="note" role="status">${note||(r.h>1&&!r.done?esc(A[3]):"")}</p>`+(r.done
      ?`<div class="res"><p class="ansfa" lang="fa" dir="rtl">${A[1]}</p><p class="anssay">${A[2]}</p><p class="ansen">${A[3]}</p>${after("five")}</div>`
      :`<div class="kb" lang="fa" dir="rtl">${ROWS.map((x,i)=>`<div>${[...x].map(key).join("")}${i===2?'<button data-c="back" class="w" aria-label="Delete">⌫</button>':""}</div>`).join("")}<div>${key("آ")}<button class="main" data-c="ok">Check</button></div></div>`)+(r.done||r.h>=2?how:`<div class="low"><button class="howto" data-g="hint">Hint −10</button>${how}</div>`);
  }
  let words=null,loading=null;
  const loadWords=()=>loading||=new Promise(ok=>{const s=document.createElement("script");s.src="guesses.js";s.onload=()=>{words=new Set(window.GUESSES.split(" "));ok()};s.onerror=()=>{loading=null;ok()};document.head.append(s)});
  async function typeFive(c){
    const r=S.five[day];if(!r||r.done)return;note="";
    if(c==="back")word=word.slice(0,-1);
    else if(c==="ok"){
      if(word.length<5)note="Five letters";
      else if(r.g.includes(word))note="Already tried";
      else{
        const a=FIVE[dayNo(day)%FIVE.length][0],w=word;await loadWords();if(w!==word)return;
        if(words&&!words.has(word)&&word!==a)note="Not in the word list";
        else{r.g.push(word);word="";save();if(r.g.at(-1)===a)finish("five",true);else if(r.g.length===6)finish("five",false)}
      }
    }else if(word.length<5)word+=c;
    drawFive();
  }

  /* chārtāyi */
  let picked=[],order=[];
  const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function drawFour(){
    const P=FOUR[dayNo(day)%FOUR.length],r=S.four[day]||={found:[],miss:0,tries:[]},all=P.flatMap(g=>g[1]);
    if(!order.length||order.some(w=>!all.includes(w)))order=mix(all);
    const open=r.done?[...r.found,...[0,1,2,3].filter(i=>!r.found.includes(i))]:r.found,left=r.done?[]:order.filter(w=>!r.found.some(i=>P[i][1].includes(w)));
    root.className="four";
    root.innerHTML=head("four")+`<div class="sets">${open.map(i=>`<div class="s${i}"><b>${esc(P[i][0])}</b><span lang="fa" dir="rtl">${P[i][1].join("، ")}</span></div>`).join("")}</div>
      <div class="cells" lang="fa" dir="rtl">${left.map(w=>`<button data-w="${w}" aria-pressed="${picked.includes(w)}" class="${w.length>8?"long":w.length>5?"mid":""}"><b>${w}</b></button>`).join("")}</div>
      <p class="note" role="status">${note}</p>`+(r.done?`<div class="res">${after("four")}</div>`
      :`<p class="dots" aria-label="${4-r.miss} mistakes left">${[0,1,2,3].map(i=>`<i class="${i<4-r.miss?"on":""}"></i>`).join("")}</p><div class="three"><button data-g="mix">Shuffle</button><button data-g="none">Clear</button><button class="main" data-g="try"${picked.length===4?"":" disabled"}>Check</button></div>`)+how;
  }
  function tryFour(){
    const P=FOUR[dayNo(day)%FOUR.length],r=S.four[day];if(picked.length!==4||r.done)return;note="";
    const set=[...picked].sort().join();if(r.tries.some(t=>[...t].sort().join()===set)){note="Already tried";return drawFour()}
    r.tries.push([...picked]);const n=P.map(g=>g[1].filter(w=>picked.includes(w)).length),hit=n.indexOf(4);
    if(hit>=0){r.found.push(hit);picked=[];if(r.found.length===3){r.found.push([0,1,2,3].find(i=>!r.found.includes(i)))}if(r.found.length===4)finish("four",true)}
    else{r.miss++;if(n.includes(3))note="One away";if(r.miss===4){picked=[];note="";finish("four",false)}}
    save();drawFour();
  }

  root.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;const g=b.dataset.g;
    if(b.dataset.c)return typeFive(b.dataset.c);
    if(b.dataset.w){const w=b.dataset.w;note="";picked=picked.includes(w)?picked.filter(x=>x!==w):picked.length<4?[...picked,w]:picked;return drawFour()}
    if(g==="mix"){order=mix(order);drawFour()}else if(g==="none"){picked=[];drawFour()}else if(g==="try")tryFour();
    else if(g==="share")share(b);else if(g==="how")openHow();else if(g==="hint")hintFive();else if(g==="board")window.BOARD.open();
  });
  addEventListener("keydown",e=>{
    if(root.hidden||document.querySelector("dialog[open]")||kind!=="five"||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==="Enter"){if(e.target.closest?.("button"))return;typeFive("ok")}else if(e.key==="Backspace")typeFive("back");
    else{const c=e.key.replace("ي","ی").replace("ك","ک");if(c==="آ"||ROWS.join("").includes(c)&&c.length===1){e.preventDefault();typeFive(c)}}
  });
  tags();
  return{
    load(){S={five:{},four:{}};try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch{}tags()},
    open(k){if(day!==today()||kind!==k){word="";picked=[];order=[]}day=today();kind=k;note="";show("game");if(k==="five"){loadWords();drawFive()}else drawFour()},
    back(){kind="";return false},
    tags
  };
}
