// Which nicknames are allowed. The words that aren't are kept scrambled so they don't sit here in plain sight.
const [PARTS,WHOLE]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob("W1sibmlnZyIsICJmYWdnIiwgImZhZ2dvdCIsICJraWtlIiwgIndldGJhY2siLCAicmFnaGVhZCIsICJ0b3dlbGhlYWQiLCAiY2FtZWxqb2NrZXkiLCAic2FuZG5pZyIsICJ0cmFubnkiLCAiY2hpbmsiLCAiY3VudCIsICJmdWNrIiwgImhpdGxlciIsICJzaWVnaGVpbCIsICJ3aGl0ZXBvd2VyIiwgInJhcGlzdCIsICJjaGlsZHBvcm4iLCAicGVkb3BoaWwiLCAiamVuZGUiLCAiamVuZGVoIiwgImtvc2tlc2giLCAia29za2FzaCIsICJrb3NuYW5hdCIsICJrb3NlbmFuYXQiLCAibWFkYXJqZW5kZSIsICJoYXJvb216YWRlIiwgImhhcmFtemFkZSIsICJiYWNoZWJheiIsICLYrNmG2K/ZhyIsICLaqdiz2qnYtCIsICLaqdi12qnYtCIsICLaqdiz2YbZhtiqIiwgItqp2LXZhtmG2KoiLCAi2YXYp9iv2LHYrNmG2K/ZhyIsICLYrdix2YjZhdiy2KfYr9mHIiwgItit2LHYp9mF2LLYp9iv2YciLCAi2KjahtmH2KjYp9iyIiwgItqp24zYsdmFIiwgItqp24zYsduMIiwgItqp2YjZhtuMIiwgItin2YjYqNuMIl0sIFsiZmFnIiwgImZhZ3MiLCAia2lrZSIsICJzcGljIiwgInNwaWNzIiwgImdvb2siLCAiY29vbiIsICJyYXBlIiwgImhlaWwiLCAicGVkbyIsICJwYWtpIiwgInJldGFyZCIsICJkeWtlIiwgInNsdXQiLCAid2hvcmUiLCAia2lyIiwgImtvb24iLCAia29vbmkiLCAia3VuaSIsICJrdXNrZXNoIiwgItqp24zYsSIsICLaqdi1IiwgItqp2LMiLCAi2qnZiNmGIl1d"),c=>c.charCodeAt(0))));
// Nicknames taken off the leaderboard by hand: put the number from code("the nickname") here. The player is removed and the name can't be used again.
export const REMOVED=[];
const KEEP=["bisavad","بیسواد","admin"];
const LEET={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t","@":"a","$":"s","!":"i","|":"i"};
const plain=s=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/ي|ى/g,"ی").replace(/ك/g,"ک");
export const tidy=s=>String(s).normalize("NFC").replace(/[\u200b\u200d-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,"").replace(/\s+/g," ").trim();
// Two nicknames that differ only in capitals, spaces or accents count as the same one.
export const keyOf=s=>plain(s).replace(/[^\p{L}\p{N}]/gu,"");
export const code=s=>{let h=2166136261;for(const c of keyOf(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
export function allowed(name){
  const n=[...name].length;if(n<2||n>16||!/^[\p{Script=Latin}\p{Script=Arabic}\p{M}\p{N} ._'\u200c-]+$/u.test(name))return false;
  const k=keyOf(name);if(k.length<2||!/\p{L}/u.test(k)||KEEP.includes(k)||REMOVED.includes(code(name)))return false;
  const soft=plain(name).replace(/[0134579@$!|]/g,c=>LEET[c]||c).replace(/(.)\1{2,}/gu,"$1"),flat=soft.replace(/[^\p{L}]/gu,"");
  return!PARTS.some(w=>flat.includes(w))&&!WHOLE.some(w=>flat===w||soft.split(/[^\p{L}]+/u).includes(w));
}
