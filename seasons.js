// What the app dresses up for. The first match wins. Dates are month-day; the Eids follow the lunar calendar, so they move by themselves every year.
// Add #new-year, #yalda, #nowruz, #fitr, #ghorban or #halloween to the address to look at one early, or #none for an ordinary day.
window.SEASON=(()=>{
  const ALL=[
    {id:"fitr",cat:"eid",moon:[10,1,3],fa:"عید فطر مبارک",en:"Happy Eid"},
    {id:"ghorban",cat:"eid",moon:[12,10,13],fa:"عید قربان مبارک",en:"Happy Eid"},
    {id:"new-year",from:"12-26",to:"12-31",fa:"تعطیلات خوش بگذره",en:"Happy holidays"},
    {id:"new-year",from:"01-01",to:"01-03",fa:"سال نو مبارک",en:"Happy New Year"},
    {id:"yalda",from:"12-14",to:"12-22",fa:"یلدا مبارک",en:"Happy Yalda"},
    {id:"nowruz",from:"03-13",to:"04-02",fa:"نوروز مبارک",en:"Happy Nowruz"},
    {id:"halloween",from:"10-24",to:"10-31",fa:"هالووین مبارک",en:"Happy Halloween"}];
  const d=new Date(),md=String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),want=location.hash.slice(1);
  let m=0,n=0;try{const f=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{month:"numeric",day:"numeric"});if(f.resolvedOptions().calendar==="islamic-umalqura")for(const p of f.formatToParts(d)){if(p.type==="month")m=+p.value;if(p.type==="day")n=+p.value}}catch{}
  const s=want==="none"?null:ALL.find(x=>x.id===want)||ALL.find(x=>x.moon?x.moon[0]===m&&n>=x.moon[1]&&n<=x.moon[2]:md>=x.from&&md<=x.to);
  if(s){s.cat||=s.id;document.documentElement.dataset.season=s.id}
  return s||null;
})();
