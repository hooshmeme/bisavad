// The leaderboard: today's points and running streaks, for people who picked a nickname. No accounts.
// A phone proves who it is with a long random number it made itself, which is never sent to anyone else.
import{DurableObject}from"cloudflare:workers";
import{allowed,tidy,keyOf,code,REMOVED}from"./names.js";
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json"}});
const FIVE=[0,30,40,50,60,70,80,90,100],FOUR=[0,10,20,55,70,85,100],START="2026-12-27",TOP=50,MOST=20000,DAY=864e5;
const iso=t=>new Date(t).toISOString().slice(0,10),days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/DAY);

export class Board extends DurableObject{
  constructor(ctx,env){
    super(ctx,env);this.sql=ctx.storage.sql;this.hits=new Map();this.joins=new Map();this.swept="";
    this.sql.exec("CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY,name TEXT NOT NULL,key TEXT NOT NULL UNIQUE,streak INTEGER NOT NULL DEFAULT 0,met TEXT NOT NULL DEFAULT '',seen TEXT NOT NULL)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS players_streak ON players(streak DESC)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS scores(day TEXT NOT NULL,id TEXT NOT NULL,five INTEGER,four INTEGER,pts INTEGER NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(day,id))");
    this.sql.exec("CREATE INDEX IF NOT EXISTS scores_top ON scores(day,pts DESC,at)");
    if(REMOVED.length)for(const p of this.sql.exec("SELECT id,name FROM players").toArray())if(REMOVED.includes(code(p.name)))this.drop(p.id);
  }
  rows(q,...a){return this.sql.exec(q,...a).toArray()}
  drop(id){this.sql.exec("DELETE FROM scores WHERE id=?",id);this.sql.exec("DELETE FROM players WHERE id=?",id)}
  busy(map,ip,span,most){const m=Math.floor(Date.now()/span),h=map.get(ip);if(map.size>2000)map.clear();if(!h||h.m!==m){map.set(ip,{m,n:1});return false}return++h.n>most}
  // Points are kept for a week, and players nobody has seen for half a year are forgotten.
  sweep(){const t=iso(Date.now());if(this.swept===t)return;this.swept=t;this.sql.exec("DELETE FROM scores WHERE day<?",iso(Date.now()-7*DAY));this.sql.exec("DELETE FROM players WHERE seen<?",iso(Date.now()-180*DAY))}
  list(id,day){
    const live=iso(Date.parse(day)-DAY),me=id&&this.rows("SELECT name,streak,met FROM players WHERE id=?",id)[0];
    const today=this.rows("SELECT p.name,s.pts n,s.id=? me FROM scores s JOIN players p ON p.id=s.id WHERE s.day=? ORDER BY s.pts DESC,s.at LIMIT ?",id,day,TOP);
    const streaks=this.rows("SELECT name,streak n,id=? me FROM players WHERE streak>0 AND met>=? ORDER BY streak DESC,met DESC,key LIMIT ?",id,live,TOP);
    const rank=a=>{a.forEach((r,i)=>r.rank=i&&a[i-1].n===r.n?a[i-1].rank:i+1);return a};rank(today);rank(streaks);
    if(me&&!today.some(r=>r.me)){const s=this.rows("SELECT pts FROM scores WHERE day=? AND id=?",day,id)[0];if(s)today.push({name:me.name,n:s.pts,me:1,rank:this.rows("SELECT COUNT(*) c FROM scores WHERE day=? AND pts>?",day,s.pts)[0].c+1})}
    if(me&&me.streak&&me.met>=live&&!streaks.some(r=>r.me))streaks.push({name:me.name,n:me.streak,me:1,rank:this.rows("SELECT COUNT(*) c FROM players WHERE streak>? AND met>=?",me.streak,live)[0].c+1});
    return json({name:me?me.name:null,today,streaks});
  }
  async fetch(req){
    const path=new URL(req.url).pathname,ip=req.headers.get("CF-Connecting-IP")||"";
    if(req.method!=="POST")return json({error:"not found"},404);
    if(this.busy(this.hits,ip,6e4,60))return json({error:"slow down"},429);
    const text=await req.text();if(text.length>1000)return json({error:"size"},413);
    let b;try{b=JSON.parse(text)||{}}catch{return json({error:"json"},400)}
    // A day only counts while it is today somewhere on Earth.
    const now=Date.now(),day=String(b.day),here=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d>=iso(now-12*36e5)&&d<=iso(now+14*36e5);if(!here(day))return json({error:"day"},400);
    const id=b.id==null?"":String(b.id);if(id&&!/^[0-9a-f]{32}$/.test(id))return json({error:"id"},400);
    if(path==="/board")return this.list(id,day);
    if(!id)return json({error:"id"},400);
    if(path==="/board/leave"){this.drop(id);return this.list("",day)}
    const old=this.rows("SELECT * FROM players WHERE id=?",id)[0];
    if(path==="/board/name"){
      const name=tidy(b.name??"");if(!allowed(name))return json({error:"name"},400);
      const key=keyOf(name),has=this.rows("SELECT id FROM players WHERE key=?",key)[0];if(has&&has.id!==id)return json({error:"taken"},409);
      if(old)this.sql.exec("UPDATE players SET name=?,key=?,seen=? WHERE id=?",name,key,iso(now),id);
      else{
        if(this.busy(this.joins,ip,36e5,10))return json({error:"slow down"},429);
        this.sweep();if(this.rows("SELECT COUNT(*) c FROM players")[0].c>=MOST)return json({error:"full"},503);
        this.sql.exec("INSERT INTO players(id,name,key,seen) VALUES(?,?,?,?)",id,name,key,iso(now));
      }
      return this.list(id,day);
    }
    if(path==="/board/score"){
      if(!old)return json({error:"who"},404);this.sweep();
      const five=b.five??null,four=b.four??null;if(five!==null&&!FIVE.includes(five)||four!==null&&!FOUR.includes(four))return json({error:"points"},400);
      // The first result of the day stands, so it can't be sent again with a better one.
      if(five!==null||four!==null)this.sql.exec("INSERT INTO scores(day,id,five,four,pts,at) VALUES(?1,?2,?3,?4,COALESCE(?3,0)+COALESCE(?4,0),?5) ON CONFLICT(day,id) DO UPDATE SET five=COALESCE(five,?3),four=COALESCE(four,?4),pts=COALESCE(five,?3,0)+COALESCE(four,?4,0),at=CASE WHEN five IS NULL AND ?3 IS NOT NULL OR four IS NULL AND ?4 IS NOT NULL THEN ?5 ELSE at END",day,id,five,four,now);
      // A streak grows by one a day at most and can't be older than the app.
      const n=b.streak,met=String(b.met);
      if(Number.isInteger(n)&&n>0&&(met===day||met===iso(Date.parse(day)-DAY))&&n<=days(START,met)+1&&met>=old.met&&(!old.met||n<=old.streak+days(old.met,met)))this.sql.exec("UPDATE players SET streak=?,met=? WHERE id=?",n,met,id);
      this.sql.exec("UPDATE players SET seen=? WHERE id=?",iso(now),id);
      return this.list(id,day);
    }
    return json({error:"not found"},404);
  }
}
