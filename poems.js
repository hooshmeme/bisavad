// Texts checked against: Hafez, Qazvini-Ghani edition (Wikisource); Saadi's qasida 12, Forughi edition (Ganjoor);
// Saadi, Golestan 1:10 (Ganjoor); Rumi, Masnavi 1:1 (Ganjoor), not the later popular wording "beshno az ney chon hekayat".
const POEMS = [
  {id:"hafez-279",audio:true,source:"حافظ، غزل ۲۷۹",
   plain:["خوشا شیراز و وضع بی‌مثالش","خداوندا نگه دار از زوالش"],
   marked:["خوشا شیراز و وَضعِ بی‌مِثالَش","خُداوَندا نِگَه دار اَز زَوالَش"],
   say:["khoshā shirāz o vaz'-e bimesālash","khodāvandā negah dār az zavālash"],
   en:["How lovely is Shiraz, no place can compare.", "O God, keep it from disrepair."],cite:"Hafez, Ghazal 279",text:"Qazvini and Ghani edition, Wikisource",tr:"RRH"},
  {id:"saadi-golestan-1",audio:true,source:"سعدی، گلستان، باب اول",
   plain:["بنی آدم اعضای یکدیگرند","که در آفرینش ز یک گوهرند"],
   marked:["بَنی آدَم اَعضایِ یِکدیگَرَند","که دَر آفَرینِش زِ یِک گوهَرَند"],
   say:["bani ādam a'zā-ye yekdigarand","ke dar āfarinesh ze yek gowharand"],
   en:["Humankind are each other's limbs,", "for upon creation they were a single essence."],cite:"Saadi, Golestan, Chapter 1",text:"Ganjoor",tr:"RRH"},
  {id:"rumi-masnavi-1",audio:true,source:"مولانا، مثنوی، دفتر اول",
   plain:["بشنو این نی چون شکایت می‌کند","از جدایی‌ها حکایت می‌کند"],
   marked:["بِشنو این نِی چون شِکایَت می‌کُنَد","اَز جُدایی‌ها حِکایَت می‌کُنَد"],
   say:["beshno in ney chon shekāyat mikonad","az jodāyihā hekāyat mikonad"],
   en:["Hear this reed as it complains;", "it tells the tale of separate ways."],cite:"Rumi, Masnavi, Book 1",text:"Ganjoor",tr:"RRH"},
  {id:"hafez-255",audio:true,source:"حافظ، غزل ۲۵۵",
   plain:["یوسف گم‌گشته بازآید به کنعان غم مخور","کلبهٔ احزان شود روزی گلستان غم مخور"],
   marked:["یوسُفِ گُم‌گَشته بازآیَد به کَنعان غَم مَخور","کُلبهٔ اَحزان شَوَد روزی گُلِستان غَم مَخور"],
   say:["yusof-e gomgashte bāz āyad be kan'ān gham makhor","kolbe-ye ahzān shavad ruzi golestān gham makhor"],
   en:["The wandering Joseph will return to Canaan, don't grieve.", "The house of sorrows will one day be a garden, don't grieve."],cite:"Hafez, Ghazal 255",text:"Qazvini and Ghani edition, Wikisource",tr:"RRH"},
  {id:"saadi-ranj",audio:true,source:"سعدی، قصیدهٔ ۱۲",
   plain:["نابرده رنج گنج میسر نمی‌شود","مزد آن گرفت جان برادر که کار کرد"],
   marked:["نابُرده رَنج گَنج مُیَسَّر نِمی‌شَوَد","مُزد آن گِرِفت جانِ بَرادَر که کار کَرد"],
   say:["nāborde ranj ganj moyassar nemishavad","mozd ān gereft jān-e barādar ke kār kard"],
   en:["Without toil, no treasure is won;", "the earnings, dear brother, went to the one who worked."],cite:"Saadi, Qasida 12",text:"Forughi edition, Ganjoor",tr:"RRH"}
];
