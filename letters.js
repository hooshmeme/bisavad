// [letter, name, sound, joins the next letter, look-alike group]
const LETTERS = [
  ["ا","alef","ā, a, e, o",0,"tall"],["ب","be","b",1,"boat"],["پ","pe","p",1,"boat"],["ت","te","t",1,"boat"],["ث","se","s",1,"boat"],
  ["ج","jim","j",1,"hook"],["چ","che","ch",1,"hook"],["ح","he","h",1,"hook"],["خ","khe","kh",1,"hook"],
  ["د","dāl","d",0,"curve"],["ذ","zāl","z",0,"curve"],["ر","re","r",0,"curve"],["ز","ze","z",0,"curve"],["ژ","zhe","zh",0,"curve"],
  ["س","sin","s",1,"teeth"],["ش","shin","sh",1,"teeth"],["ص","sād","s",1,"teeth"],["ض","zād","z",1,"teeth"],
  ["ط","tā","t",1,"loop"],["ظ","zā","z",1,"loop"],["ع","eyn","'",1,"loop"],["غ","gheyn","gh",1,"loop"],
  ["ف","fe","f",1,"ring"],["ق","ghāf","gh",1,"ring"],["ک","kāf","k",1,"tall"],["گ","gāf","g",1,"tall"],["ل","lām","l",1,"tall"],
  ["م","mim","m",1,"ring"],["ن","nun","n",1,"boat"],["و","vāv","v, u, o",0,"ring"],["ه","he","h, e",1,"ring"],["ی","ye","y, i",1,"boat"]
].map(([c,name,sound,joins,group])=>({c,name,sound,group,
  forms:joins?{Alone:c,Start:c+"ـ",Middle:"ـ"+c+"ـ",End:"ـ"+c}:{Alone:c,End:"ـ"+c}}));

// [value, spelling with vowels, how to say it]
const NUMBERS = [
  [0,"صِفر","sefr"],[1,"یِک","yek"],[2,"دو","do"],[3,"سِه","se"],[4,"چَهار","chahār"],[5,"پَنج","panj"],[6,"شِش","shesh"],[7,"هَفت","haft"],[8,"هَشت","hasht"],[9,"نُه","noh"],
  [10,"دَه","dah"],[11,"یازدَه","yāzdah"],[12,"دَوازدَه","davāzdah"],[13,"سیزدَه","sizdah"],[14,"چَهاردَه","chahārdah"],[15,"پانزدَه","pānzdah"],[16,"شانزدَه","shānzdah"],[17,"هِفدَه","hefdah"],[18,"هِجدَه","hejdah"],[19,"نوزدَه","nuzdah"],
  [20,"بیست","bist"],[21,"بیست و یِک","bist o yek"],[30,"سی","si"],[40,"چِهِل","chehel"],[50,"پَنجاه","panjāh"],[60,"شَصت","shast"],[70,"هَفتاد","haftād"],[80,"هَشتاد","hashtād"],[90,"نَوَد","navad"],[100,"صَد","sad"],[1000,"هِزار","hezār"]
].map(([n,marked,say])=>({n,marked,say,plain:marked.replace(/[\u064B-\u0652]/g,""),digits:String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d])}));

// Each letter with the six vowels: short a, e, o, then long ā, i, u.
LETTERS.forEach(l=>{
  const c=l.c,k={"ا":"","ع":"","و":"v","ه":"h","ی":"y"}[c]??l.sound;
  const marks=c==="ا"?["اَ","اِ","اُ","آ","ای","او"]:["\u064E","\u0650","\u064F","ا","ی","و"].map(v=>c+v);
  l.id=l.name.replace(/ā/g,"a")+"-"+(LETTERS.indexOf(l)+1);
  l.vowels=marks.map((t,i)=>({t,say:k+["a","e","o","ā","i","u"][i]}));
});
