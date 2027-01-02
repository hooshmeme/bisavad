// What saved progress looks like and how two copies of it are combined. The app and the server both use this file.
// The order never matters and combining the same copy twice changes nothing. Finished categories and days are only ever added.
export const MODES=["read","write","poem","saying","sent","grammar"];
const DAY=864e5,num=(x,a,b,d=0)=>typeof x==="number"&&isFinite(x)?Math.min(b,Math.max(a,x)):d,obj=x=>x&&typeof x==="object"&&!Array.isArray(x)?x:{},list=x=>Array.isArray(x)?x:[];
const KEY=/^[^<>&"'`\\\u0000-\u001f]{1,60}$/,CAT=/^[a-z0-9-]{1,40}$/,WORD=/^[\u0600-\u06ff\u200c ]{1,30}$/,BAD=new Set(["__proto__","constructor","prototype"]);
const text=x=>String(x??"").replace(/[<>&"`\u0000-\u001f]/g,"").slice(0,200);
// Category dates look like 2027-1-5, game days like 2027-01-05.
const ord=d=>{const m=/^(20\d\d)-(\d\d?)-(\d\d?)$/.exec(d);return m&&m[2]>0&&m[2]<13&&m[3]>0&&m[3]<32?m[1]*1e4+m[2]*100+ +m[3]:0},near=(d,now)=>{const n=ord(d);if(!n)return false;const x=new Date(now+2*DAY);return n<=x.getUTCFullYear()*1e4+(x.getUTCMonth()+1)*100+x.getUTCDate()};
const plain=d=>d.replace(/-0/g,"-"),byKey=(o,f,max)=>{const r={};let n=0;for(const k of Object.keys(obj(o)).sort()){if(BAD.has(k)||n>=max)continue;const v=f(k,o[k]);if(v!==undefined){r[k]=v;n++}}return r};
export const empty=()=>clean({});
export const blank=d=>!Object.keys(d.cats.read).length&&!Object.keys(d.cats.write).length&&!d.met.length&&!d.mine.length&&!Object.keys(d.alpha).length&&!Object.keys(d.games.five).length&&!Object.keys(d.games.four).length&&MODES.every(m=>!Object.keys(d.practice[m].seen).length);
// Keeps only what belongs there, in one fixed order, so two equal copies are also equal as text.
export function clean(d,now=Date.now()){
  d=obj(d);const c=obj(d.cats),g=obj(d.games),p=obj(d.practice),at=x=>Math.floor(num(x,0,now+DAY)),day=x=>typeof x==="string"&&near(x,now)?plain(x):undefined;
  const cats=k=>byKey(c[k],(id,v)=>CAT.test(id)?day(v):undefined,500);
  const game=(k,f)=>byKey(g[k],(id,r)=>/^20\d\d-\d\d-\d\d$/.test(id)&&near(id,now)?f(obj(r)):undefined,4000);
  const end=r=>({done:r.done===true,won:r.won===true,at:at(r.at)}),words=x=>list(x).filter(w=>typeof w==="string"&&WORD.test(w));
  const last={};for(const k of["read","write"]){const v=day(obj(d.last)[k]);if(v)last[k]=v}
  const met=[...new Set(list(d.met).map(day).filter(Boolean))];if(last.read&&last.read===last.write&&!met.includes(last.read))met.push(last.read);
  return{v:1,cats:{read:cats("read"),write:cats("write")},last,met:met.sort((a,b)=>ord(a)-ord(b)).slice(-5000),
    practice:Object.fromEntries(MODES.map(m=>{const s=obj(p[m]);return[m,{round:Math.floor(num(s.round,0,1e6)),seen:byKey(s.seen,(id,e)=>KEY.test(id)&&Array.isArray(e)?[Math.floor(num(e[0],0,5)),Math.floor(num(e[1],0,2e6)),Math.round(num(e[2],0,3600)*100)/100,at(e[3])]:undefined,3000)}]})),
    alpha:byKey(d.alpha,(k,e)=>KEY.test(k)&&Array.isArray(e)?[Math.floor(num(e[0],0,5)),at(e[1])]:undefined,200),
    games:{five:game("five",r=>{const h=Math.floor(num(r.h,0,2));return{g:words(r.g).slice(0,6),...(h?{h,p:Math.floor(num(r.p,0,4))}:{}),...end(r)}}),four:game("four",r=>({found:[...new Set(list(r.found).filter(n=>[0,1,2,3].includes(n)))],miss:Math.floor(num(r.miss,0,4)),tries:list(r.tries).slice(0,12).map(words),...end(r)}))},
    mine:[...new Map(list(d.mine).map(obj).filter(w=>/^my-[^<>&"'`\\\s]{1,60}$/.test(w.id)&&typeof w.plain==="string").map(w=>[w.id,{id:w.id,plain:text(w.plain),marked:text(w.marked||w.plain),say:text(w.say),meaning:text(w.meaning),audio:false}])).values()].sort((a,b)=>a.id<b.id?-1:1).slice(0,1000)};
}
const both=(a,b,f)=>{const r={...a};for(const k in b)r[k]=k in r?f(r[k],b[k]):b[k];return r};
const first=(a,b)=>ord(b)<ord(a)?b:a,later=(a,b)=>ord(b)>ord(a)?b:a,tie=(a,b)=>JSON.stringify(b)>JSON.stringify(a)?b:a;
// A word's history is whichever answer came last. Without a time, the better one.
const answer=(a,b)=>a[3]!==b[3]?(b[3]>a[3]?b:a):a[0]!==b[0]?(b[0]>a[0]?b:a):tie(a,b),letter=(a,b)=>a[1]!==b[1]?(b[1]>a[1]?b:a):b[0]>a[0]?b:a;
// A finished game beats an unfinished one, and the first finish stands. Of two unfinished ones, the one that got further.
// Hints count too, so a used hint is never forgotten.
const far=r=>r.g?r.g.length*3+(r.h||0):r.tries.length,game=(a,b)=>a.done!==b.done?(b.done?b:a):a.done&&a.at!==b.at?(b.at<a.at?b:a):far(a)!==far(b)?(far(b)>far(a)?b:a):tie(a,b);
export function merge(a,b,now){
  a=clean(a,now);b=clean(b,now);
  return clean({cats:{read:both(a.cats.read,b.cats.read,first),write:both(a.cats.write,b.cats.write,first)},last:both(a.last,b.last,later),met:[...a.met,...b.met],
    practice:Object.fromEntries(MODES.map(m=>[m,{round:Math.max(a.practice[m].round,b.practice[m].round),seen:both(a.practice[m].seen,b.practice[m].seen,answer)}])),
    alpha:both(a.alpha,b.alpha,letter),games:{five:both(a.games.five,b.games.five,game),four:both(a.games.four,b.games.four,game)},mine:[...a.mine,...b.mine.filter(w=>!a.mine.some(x=>x.id===w.id))]},now);
}
// Codes. The restore code is 26 random letters and numbers plus 2 that catch typing mistakes.
// The widget code is worked out from it one way only: nobody can get from a widget code back to a restore code.
const ABC="0123456789ABCDEFGHJKMNPQRSTVWXYZ",tail=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h>>>=0;return ABC[h&31]+ABC[h>>>5&31]};
export const newCode=()=>{const s=[...crypto.getRandomValues(new Uint8Array(26))].map(x=>ABC[x&31]).join("");return s+tail(s)};
export const readCode=t=>{const s=String(t).toUpperCase().replace(/[\s-]/g,"").replace(/O/g,"0").replace(/[IL]/g,"1");return s.length===28&&[...s].every(c=>ABC.includes(c))&&tail(s.slice(0,26))===s.slice(26)?s:""};
export const showCode=s=>s.match(/.{4}/g).join("-");
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,"0")).join("");
export const widgetCode=async code=>"widget-"+(await hash("bisavad-widget:"+code)).slice(0,40);
export const recordOf=widget=>hash("bisavad-record:"+widget);
