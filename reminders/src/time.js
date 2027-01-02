// The next 8:00 AM or 7:30 PM where the phone is, daylight saving included.
export const TIMES={morning:[8,0],evening:[19,30]};
const fmt={};
export function local(tz,ms){
  const f=fmt[tz]||=new Intl.DateTimeFormat("en-CA",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"});
  const p=Object.fromEntries(f.formatToParts(ms).map(x=>[x.type,x.value]));return{day:`${p.year}-${p.month}-${p.day}`,asUTC:Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)};
}
function at(tz,day,h,m){
  const want=Date.parse(day+"T00:00:00Z")+(h*60+m)*60000;let t=want;
  for(let i=0;i<3;i++)t+=want-local(tz,t).asUTC;return t;
}
export function next(tz,after){
  let best=null;const base=Date.parse(local(tz,after).day+"T00:00:00Z");
  for(let d=0;d<3;d++)for(const kind in TIMES){const t=at(tz,new Date(base+d*864e5).toISOString().slice(0,10),...TIMES[kind]);if(t>after&&(!best||t<best.at))best={at:t,kind}}
  return best;
}
