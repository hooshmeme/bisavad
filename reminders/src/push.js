// Web Push: encrypts a message for one phone (RFC 8291) and signs the request to its push service (RFC 8292).
const te=new TextEncoder();
export const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
export const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const hkdf=async(salt,key,info,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt,info},await crypto.subtle.importKey("raw",key,"HKDF",false,["deriveBits"]),n*8));
const EC={name:"ECDH",namedCurve:"P-256"},DS={name:"ECDSA",namedCurve:"P-256"};

export async function encrypt(text,p256dh,auth){
  const their=unb64(p256dh),me=await crypto.subtle.generateKey(EC,true,["deriveBits"]),mine=new Uint8Array(await crypto.subtle.exportKey("raw",me.publicKey));
  const shared=new Uint8Array(await crypto.subtle.deriveBits({name:"ECDH",public:await crypto.subtle.importKey("raw",their,EC,false,[])},me.privateKey,256));
  const salt=crypto.getRandomValues(new Uint8Array(16)),ikm=await hkdf(unb64(auth),shared,cat(te.encode("WebPush: info\0"),their,mine),32);
  const key=await crypto.subtle.importKey("raw",await hkdf(salt,ikm,te.encode("Content-Encoding: aes128gcm\0"),16),"AES-GCM",false,["encrypt"]),iv=await hkdf(salt,ikm,te.encode("Content-Encoding: nonce\0"),12);
  const body=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,cat(te.encode(text),new Uint8Array([2]))));
  return cat(salt,new Uint8Array([0,0,16,0,65]),mine,body);
}
export async function makeKeys(){
  const k=await crypto.subtle.generateKey(DS,true,["sign","verify"]);
  return{pub:b64(await crypto.subtle.exportKey("raw",k.publicKey)),jwk:await crypto.subtle.exportKey("jwk",k.privateKey)};
}
export async function sign(keys,endpoint,site){
  const part=o=>b64(te.encode(JSON.stringify(o))),head=part({typ:"JWT",alg:"ES256"})+"."+part({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+43200,sub:site});
  const k=await crypto.subtle.importKey("jwk",keys.jwk,DS,false,["sign"]);
  return`vapid t=${head}.${b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},k,te.encode(head)))}, k=${keys.pub}`;
}
