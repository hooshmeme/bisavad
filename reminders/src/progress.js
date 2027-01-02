// Saved progress. Each person has a store of their own, found by their code. The code itself is never kept.
import{DurableObject}from"cloudflare:workers";
import{merge,clean,empty,readCode,widgetCode,recordOf}from"./merge.js";
const DAY=864e5,KEEP=730*DAY,BIG=15e5;
export class Progress extends DurableObject{
  async gone(){return!!await this.ctx.storage.get("deleted")}
  // Forgotten after two years without use.
  async used(){const a=await this.ctx.storage.getAlarm(),t=Date.now()+KEEP;if(!a||a<t-30*DAY)await this.ctx.storage.setAlarm(t)}
  async alarm(){await this.ctx.storage.deleteAll()}
  async sync(body){
    if(await this.gone())return[410,{error:"deleted"}];
    let d;try{d=JSON.parse(body)}catch{return[400,{error:"json"}]}
    const s=this.ctx.storage,old=await s.get("doc"),mine=JSON.stringify(clean(d)),next=JSON.stringify(merge(old?JSON.parse(old):empty(),d));let n=await s.get("n")||0;
    if(next.length>BIG)return[413,{error:"size"}];
    if(next!==old){n++;await s.put({doc:next,n})}await this.used();
    return[200,next===mine?{n}:{n,doc:JSON.parse(next)}];
  }
  // Anything new since the copy this phone already has?
  async pull(n){
    if(await this.gone())return[410,{error:"deleted"}];const doc=await this.ctx.storage.get("doc");if(!doc)return[404,{error:"none"}];
    await this.used();const now=await this.ctx.storage.get("n");return[200,now===+n?{n:now}:{n:now,doc:JSON.parse(doc)}];
  }
  // An empty note stays behind so another phone with the same code doesn't save everything again.
  async erase(){await this.ctx.storage.deleteAll();await this.ctx.storage.put("deleted",true);return[200,{ok:true}]}
  async finished(){const doc=await this.ctx.storage.get("doc");if(!doc)return[404,{error:"none"}];const c=JSON.parse(doc).cats;return[200,{read:Object.keys(c.read),write:Object.keys(c.write)}]}
}
const json=([s,o],h={})=>new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json","Cache-Control":"no-store",...h}});
const hits=new Map(),busy=ip=>{const m=Math.floor(Date.now()/6e4),h=hits.get(ip);if(hits.size>5000)hits.clear();if(!h||h.m!==m){hits.set(ip,{m,n:1});return false}return++h.n>60};
const store=async(env,widget)=>env.PROGRESS.get(env.PROGRESS.idFromName(await recordOf(widget)));
// Read only. Takes a widget code and nothing else, from anywhere, with or without an Origin header.
export async function widget(req,env){
  const any={"Access-Control-Allow-Origin":"*"};if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{...any,"Access-Control-Allow-Methods":"GET","Access-Control-Allow-Headers":"Authorization"}});if(req.method!=="GET")return json([405,{error:"read only"}],any);
  if(busy("w"+(req.headers.get("CF-Connecting-IP")||"")))return json([429,{error:"slow down"}],any);
  const code=new URL(req.url).searchParams.get("code")||(req.headers.get("Authorization")||"").replace(/^Bearer /,"");
  if(!/^widget-[0-9a-f]{40}$/.test(code))return json([400,{error:"code"}],any);
  return json(await(await store(env,code)).finished(),any);
}
// From the app only. The restore code is the first line of the body, so it is never part of an address.
export async function progress(req,env){
  if(req.method!=="POST")return json([404,{error:"not found"}]);if(busy(req.headers.get("CF-Connecting-IP")||""))return json([429,{error:"slow down"}]);
  const text=await req.text();if(text.length>BIG)return json([413,{error:"size"}]);
  const i=text.indexOf("\n"),code=readCode(i<0?text:text.slice(0,i)),body=i<0?"":text.slice(i+1);if(!code)return json([400,{error:"code"}]);
  const s=await store(env,await widgetCode(code)),path=new URL(req.url).pathname;
  return json(path==="/progress/sync"?await s.sync(body):path==="/progress/pull"?await s.pull(body):path==="/progress/delete"?await s.erase():[404,{error:"not found"}]);
}
