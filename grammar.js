// Six short lessons. A table shows the pattern; items use it on other words.
// item: [id, prompt, small prompt, written form with vowels, how the written form is said, meaning, also accepted]
const GRAMMAR = [
  {id:"poss",title:"My, your, his",head:["","my","your","his, her"],
   rows:[["کتاب","کتابم","کتابت","کتابش"],["خانه","خانه‌ام","خانه‌ات","خانه‌اش"],["گوشی","گوشی‌ام","گوشی‌ات","گوشی‌اش"],["پا","پایم","پایت","پایش"]],
   head2:["","our","your","their"],rows2:[["کتاب","کتابمان","کتابتان","کتابشان"],["خانه","خانه‌مان","خانه‌تان","خانه‌شان"],["پا","پایمان","پایتان","پایشان"]],
   items:[["dustam","my friend","dust","دوستَم","dustam","my friend"],["madreseat","your school","madrese","مَدرِسه‌اَت","madrese'at","your school",["مدرسه‌تان"]],["muyash","her hair","mu","مویَش","muyash","her hair"],["sandali","my chair","sandali","صَندَلی‌اَم","sandali'am","my chair"],["dokhtareman","our daughter","dokhtar","دُختَرِمان","dokhtaremān","our daughter"],["pesareman","our son","pesar","پِسَرِمان","pesaremān","our son"],["barname","their program","barnāme","بَرنامه‌شان","barnāmeshān","their program"]]},
  {id:"ezafe",title:"The e between words",head:["","+ man","sound"],
   rows:[["کتاب","کتابِ من","-e"],["گوشی","گوشیِ من","-ye"],["پا","پایِ من","-ye"],["مو","مویِ من","-ye"],["خانه","خانهٔ من","-ye"]],
   items:[["dokhtar-man","my daughter","dokhtar-e man","دُختَرِ مَن","dokhtar-e man","my daughter"],["pesar-man","my son","pesar-e man","پِسَرِ مَن","pesar-e man","my son"],["darya","the Black Sea","daryā-ye siyāh","دَریایِ سیاه","daryā-ye siyāh","the Black Sea"],["khane-bozorg","big house","khāne-ye bozorg","خانهٔ بُزُرگ","khāne-ye bozorg","big house",["خانه‌ی بزرگ"]],["muye-siyah","black hair","mu-ye siyāh","مویِ سیاه","mu-ye siyāh","black hair"],["madrese-man","my school","madrese-ye man","مَدرِسهٔ مَن","madrese-ye man","my school",["مدرسه‌ی من"]],["shahr","big city","shahr-e bozorg","شَهرِ بُزُرگ","shahr-e bozorg","big city"]]},
  {id:"plural",title:"More than one",head:["one","many"],
   rows:[["کتاب","کتاب‌ها"],["خانه","خانه‌ها"],["دوست","دوستان"],["آقا","آقایان"],["کتابم","کتاب‌هایم"]],
   items:[["gol-ha","flowers","golā","گُل‌ها","golhā","flowers",["گلها"]],["barname-ha","programs","barnāmehā","بَرنامه‌ها","barnāmehā","programs"],["kelas","classes","kelāsā","کِلاس‌ها","kelāshā","classes",["کلاسها"]],["moalleman","teachers","mo'allemān","مُعَلِّمان","mo'allemān","teachers"],["ketabhayash","his books","ketābāsh","کِتاب‌هایَش","ketābhāyash","his books",["کتابهایش"]],["khaneha-man","our houses","khunehāmun","خانه‌هایِمان","khānehāyemān","our houses"]]},
  {id:"present",title:"Present verbs",head:["","say","write"],
   rows:[["I","می‌رم","می‌روم"],["you","می‌ری","می‌روی"],["he, she","می‌ره","می‌رود"],["we","می‌ریم","می‌رویم"],["you all","می‌رید","می‌روید"],["they","می‌رن","می‌روند"]],
   items:[["mikhaham","I want","mikhām","می‌خواهَم","mikhāham","I want"],["miguyad","she says","mige","می‌گویَد","miguyad","she says"],["midanam","I know","midunam","می‌دانَم","midānam","I know"],["miayand","they come","miyān","می‌آیَند","miāyand","they come"],["nemitavanam","I can't","nemitunam","نِمی‌تَوانَم","nemitavānam","I can't"],["mishavad","it becomes","mishe","می‌شَوَد","mishavad","it becomes"]]},
  {id:"past",title:"Past verbs",head:["","went","have gone"],
   rows:[["I","رفتم","رفته‌ام"],["you","رفتی","رفته‌ای"],["he, she","رفت","رفته است"],["we","رفتیم","رفته‌ایم"],["you all","رفتید","رفته‌اید"],["they","رفتند","رفته‌اند"]],
   items:[["goftand","they said","goftan","گُفتَند","goftand","they said"],["didim","we saw","didim","دیدیم","didim","we saw"],["nayamad","he didn't come","nayumad","نَیامَد","nayāmad","he didn't come"],["mirafti","you were going","mirafti","می‌رَفتی","mirafti","you were going",["می‌رفتید"]],["khordeam","I have eaten","khordam","خورده‌اَم","khorde'am","I have eaten"],["amadeand","they have come","umadan","آمَده‌اَند","āmade'and","they have come"]]},
  {id:"written",title:"Said and written",head:["","say","write"],
   rows:[["khune","خونه","خانه"],["nun","نون","نان"],["khube","خوبه","خوب است"],["ketābo","کتابو","کتاب را"],["age","اگه","اگر"],["unā","اونا","آن‌ها"]],
   items:[["tehran","Tehran","tehrun","تِهران","tehrān","Tehran"],["aram","calm","ārum","آرام","ārām","calm"],["digar","other, anymore","dige","دیگَر","digar","other, anymore"],["bozorg-ast","it's big","bozorge","بُزُرگ اَست","bozorg ast","it's big"],["dar-ra","the door","daro","دَر را","dar rā","the door, as in shut the door"],["baran","rain","bārun","باران","bārān","rain"]]}
];
for(const l of GRAMMAR)l.items=l.items.map(([id,ask,hint,marked,say,meaning,also=[]])=>({id:"gram-"+id,ask,hint,also,w:{id:"gram-"+id,marked,plain:marked.replace(/[\u064B-\u0652]/g,""),say,meaning,audio:true}}));
