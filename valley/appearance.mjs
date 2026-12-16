// Cosmetic data is versioned independently of campaign progress.
export const PARTY_KEY='ascension:vale-party:v1';
export const choices=Object.freeze({
 face:Object.freeze(['female','male']),
 shape:Object.freeze(['balanced','angular','soft']),
 frame:Object.freeze(['standard','compact','tall','broad']),
 skin:Object.freeze(['original','warm','deep']),
 hair:Object.freeze(['original','ebony','copper','silver']),
 dye:Object.freeze(['original','ember','moon','forest'])
});
export function defaultParty(){
 return {v:1,members:['female','male','female','female'].map(face=>({
  face,shape:'balanced',frame:'standard',skin:'original',hair:'original',dye:'original'
 }))};
}
const validMember=m=>!!m&&typeof m==='object'&&Object.entries(choices).every(([key,options])=>options.includes(m[key]));
export function validParty(s){
 return s?.v===1&&Array.isArray(s.members)&&s.members.length===4&&Array.from(s.members).every(validMember);
}
export function looks(s,index,patch){
 if(!validParty(s)||!Number.isInteger(index)||index<0||index>3||!patch||typeof patch!=='object')return s;
 const member={...s.members[index]}, entries=Object.entries(patch);
 if(!entries.length||entries.some(([field,val])=>!Object.hasOwn(choices,field)||!choices[field].includes(val)))return s;
 if(entries.every(([field,val])=>member[field]===val))return s;
 for(const [field,val] of entries)member[field]=val;
 const members=s.members.slice();members[index]=member;return {v:1,members};
}
export function readParty(storage){
 try{
  const raw=storage.getItem(PARTY_KEY);
  if(raw===null)return {state:defaultParty(),writable:true};
  const state=JSON.parse(raw);
  if(validParty(state))return {state,writable:true};
 }catch{}
 return {state:defaultParty(),writable:false};
}
export function writeParty(storage,state,writable){
 if(!writable||!validParty(state)||!readParty(storage).writable)return false;
 try{storage.setItem(PARTY_KEY,JSON.stringify(state));return true;}catch{return false;}
}
