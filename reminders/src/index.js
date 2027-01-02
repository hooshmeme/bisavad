// Reminders for bisavad.org, sent at 8:00 AM and 7:30 PM local time to phones that asked for them.
// One small store holds, for each phone, its push address, time zone and the last day its owner finished. No names, no accounts.
import{DurableObject}from"cloudflare:workers";
import{encrypt,makeKeys,sign,b64,unb64}from"./push.js";
import{next,local}from"./time.js";
export{Board}from"./board.js";
export{Progress}from"./progress.js";
import{progress,widget}from"./progress.js";
const SITE="https://bisavad.org",MORNING="Today's 5s and 4s are up",EVENING="Your streak is waiting",LATE=2*36e5,BATCH=40,MOST=20000;
const HOSTS=/(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const message=body=>JSON.stringify({web_push:8030,notification:{title:"bisavād",body,navigate:SITE+"/",lang:"en",dir:"ltr",silent:false}});
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json"}});

export class Reminders extends DurableObject{
  constructor(ctx,env){
    super(ctx,env);this.sql=ctx.storage.sql;this.hits=new Map();
    this.sql.exec("CREATE TABLE IF NOT EXISTS phones(endpoint TEXT PRIMARY KEY,tz TEXT NOT NULL,due INTEGER NOT NULL,kind TEXT NOT NULL,done TEXT NOT NULL DEFAULT '',morning BLOB NOT NULL,evening BLOB NOT NULL,bad INTEGER NOT NULL DEFAULT 0)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS phones_due ON phones(due)");
  }
  async keys(){let k=await this.ctx.storage.get("keys");if(!k){k=await makeKeys();await this.ctx.storage.put("keys",k)}return k}
  async wake(){const r=this.sql.exec("SELECT MIN(due) due FROM phones").one().due;if(r===null)return this.ctx.storage.deleteAlarm();await this.ctx.storage.setAlarm(Math.max(r,Date.now()+500))}
  busy(ip){const m=Math.floor(Date.now()/6e4),h=this.hits.get(ip);if(this.hits.size>2000)this.hits.clear();if(!h||h.m!==m){this.hits.set(ip,{m,n:1});return false}return++h.n>30}
  async fetch(req){
    const path=new URL(req.url).pathname;
    if(req.method==="GET"&&path==="/key")return json({key:(await this.keys()).pub});
    if(req.method!=="POST")return json({error:"not found"},404);
    if(this.busy(req.headers.get("CF-Connecting-IP")||""))return json({error:"slow down"},429);
    const text=await req.text();if(text.length>4000)return json({error:"size"},413);
    let b;try{b=JSON.parse(text)}catch{return json({error:"json"},400)}
    let u;try{u=new URL(b.endpoint)}catch{return json({error:"endpoint"},400)}
    if(u.href.length>1500||!(u.protocol==="https:"&&HOSTS.test(u.hostname)||this.env.TEST_HOST&&u.host===this.env.TEST_HOST))return json({error:"endpoint"},400);
    if(path==="/on"){
      try{if(unb64(b.p256dh).length!==65||unb64(b.auth).length!==16)throw 0;local(b.tz,Date.now())}catch{return json({error:"details"},400)}
      const old=this.sql.exec("SELECT tz FROM phones WHERE endpoint=?",u.href).toArray()[0];
      if(!old&&this.sql.exec("SELECT COUNT(*) n FROM phones").one().n>=MOST)return json({error:"full"},503);
      // Both messages never change, so they are encrypted once here and simply sent later.
      const [m,e]=await Promise.all([encrypt(message(MORNING),b.p256dh,b.auth),encrypt(message(EVENING),b.p256dh,b.auth)]),n=this.env.TEST_HOST?{at:Date.now()+1000,kind:b.kind||"morning"}:next(b.tz,Date.now());
      this.sql.exec("INSERT INTO phones(endpoint,tz,due,kind,done,morning,evening) VALUES(?,?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET tz=excluded.tz,due=excluded.due,kind=excluded.kind,done=excluded.done,morning=excluded.morning,evening=excluded.evening,bad=0",u.href,b.tz,n.at,n.kind,/^\d{4}-\d\d-\d\d$/.test(b.done)?b.done:"",m.buffer,e.buffer);
      await this.wake();return json({ok:true});
    }
    if(path==="/done"){if(!/^\d{4}-\d\d-\d\d$/.test(b.done))return json({error:"day"},400);this.sql.exec("UPDATE phones SET done=? WHERE endpoint=?",b.done,u.href);return json({ok:true})}
    if(path==="/off"){this.sql.exec("DELETE FROM phones WHERE endpoint=?",u.href);await this.wake();return json({ok:true})}
    return json({error:"not found"},404);
  }
  async alarm(){
    const now=Date.now(),keys=await this.keys(),signed={},rows=this.sql.exec("SELECT * FROM phones WHERE due<=? ORDER BY due LIMIT ?",now,BATCH).toArray();
    // The next time is written down first, so a failure can skip a reminder but never send one twice.
    for(const r of rows){const n=next(r.tz,now);this.sql.exec("UPDATE phones SET due=?,kind=? WHERE endpoint=?",n.at,n.kind,r.endpoint)}
    await Promise.all(rows.map(async r=>{
      if(now-r.due>LATE||r.kind==="evening"&&r.done===local(r.tz,now).day)return;
      try{
        const o=new URL(r.endpoint).origin,a=await(signed[o]||=sign(keys,r.endpoint,SITE));
        const q=await fetch(r.endpoint,{method:"POST",headers:{Authorization:a,TTL:"10800",Urgency:"normal",Topic:"reminder","Content-Encoding":"aes128gcm","Content-Type":"application/octet-stream"},body:r[r.kind]});
        if(q.status===404||q.status===410)this.sql.exec("DELETE FROM phones WHERE endpoint=?",r.endpoint);
        else if(!q.ok){console.log("push",q.status,(await q.text()).slice(0,200));this.sql.exec("UPDATE phones SET bad=bad+1 WHERE endpoint=?",r.endpoint);this.sql.exec("DELETE FROM phones WHERE endpoint=? AND bad>=20",r.endpoint)}
        else if(r.bad)this.sql.exec("UPDATE phones SET bad=0 WHERE endpoint=?",r.endpoint);
      }catch(e){console.log("push",String(e))}
    }));
    await this.wake();
  }
}
export default{async fetch(req,env){
  const from=req.headers.get("Origin"),ok=(env.TEST_SITE?[env.TEST_SITE]:[SITE,"https://www.bisavad.org"]).includes(from),cors=ok?{"Access-Control-Allow-Origin":from,"Access-Control-Allow-Methods":"GET,POST","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"86400",Vary:"Origin"}:{};
  if(new URL(req.url).pathname==="/")return new Response("bisavād reminders");
  const path=new URL(req.url).pathname;
  // The widget sends no Origin, so this one address answers without it. It can only read finished categories.
  if(path==="/widget")try{return await widget(req,env)}catch(e){console.log("widget",e?.name);return json({error:"server"},500)}
  if(!ok)return json({error:"origin"},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
  let r;try{if(path.startsWith("/progress/"))r=await progress(req,env);else{const to=/^\/board(\/|$)/.test(path)?env.BOARD:env.REMINDERS;r=await to.get(to.idFromName("all")).fetch(req)}}catch(e){console.log(String(e));r=json({error:"server"},500)}
  r=new Response(r.body,r);for(const h in cors)r.headers.set(h,cors[h]);return r;
}};
