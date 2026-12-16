export const SAVE_KEY = 'ascension:vale-chapter:v1';
export const encounters = Object.freeze([
  Object.freeze({ name:'Ash Wyrmling', z:2, hp:510, damage:18, gold:55 }),
  Object.freeze({ name:'Cinder Drake', z:-9, hp:820, damage:26, gold:85 }),
  Object.freeze({ name:'Vhalar, the Ember Sovereign', z:-20, hp:1450, damage:37, gold:150 }),
  Object.freeze({ name:'Ashfang, the Gatekeeper', z:-28, hp:1680, damage:40, gold:175, cadence:1.02, warning:.58 }),
  Object.freeze({ name:'Nightshear, the Hollow Crown', z:22, hp:2060, damage:43, gold:225, cadence:1.3, warning:.88 })
]);
const own = (x,k) => Object.prototype.hasOwnProperty.call(x,k);
const finiteInt = (n, ceiling) => Number.isInteger(n) && n >= 0 && n <= ceiling;
export const initial = () => ({version:1, defeated:0, gold:0, ward:0});
export const next = s => encounters[s.defeated] ?? null;
export const wardCost = s => 50 + 40*s.ward;
export const defense = (s, damage) => Math.max(1, damage-5*s.ward);
export const canForge = (s, atCamp) => atCamp && s.ward<3 && s.gold>=wardCost(s);
export function forge(s, atCamp) {
  return canForge(s,atCamp) ? {...s, gold:s.gold-wardCost(s),ward:s.ward+1} : s;
}
export function victory(s, encounterIndex) {
  return s.defeated!==encounterIndex || !next(s) ? s :
    {...s,gold:s.gold+next(s).gold, defeated:s.defeated+1};
}
export const RESPAWN_MS = 60_000;
export function respawnIn(s,index,now) {
  if(index<0||index>=s.defeated)return Infinity;
  const defeatedAt=s.defeatedAt?.[index];
  if(defeatedAt===undefined)return 0; // Completed checkpoints from older builds.
  return Math.max(0,RESPAWN_MS-Math.max(0,now-defeatedAt));
}
export function resolveEncounter(s,index,now) {
  if(!Number.isInteger(index)||index<0||index>=encounters.length)return s;
  const first=index===s.defeated;
  if(!first&&respawnIn(s,index,now)>0)return s;
  const progress=first?victory(s,index):s, defeatedAt=[...(s.defeatedAt??[])];
  while(defeatedAt.length<=index)defeatedAt.push(0);
  defeatedAt[index]=now;
  return {...progress,defeatedAt};
}
export function readChapter(storage) {
  try {
    const raw=storage.getItem(SAVE_KEY);
    if(raw===null) return {state:initial(), writable:true};
    const s=JSON.parse(raw);
    if(s?.version!==1 || !['defeated','gold','ward'].every(k=>own(s,k)) ||
       !finiteInt(s.defeated, encounters.length) || !finiteInt(s.gold, 10000) ||
       !finiteInt(s.ward, 3) || (s.attunement!==undefined && (s.defeated<4||!relicStyles.includes(s.attunement))) || (s.defeatedAt!==undefined && (!Array.isArray(s.defeatedAt) || s.defeatedAt.length>s.defeated || s.defeatedAt.some(x=>!finiteInt(x,Number.MAX_SAFE_INTEGER))))) return {state:initial(),writable:false};
    return {state:s,writable:true};
  } catch { return {state:initial(), writable:false}; }
}
export function writeChapter(storage, s, writable) {
  if(!writable) return false;
  try {
    // Recheck the format in case another tab updated storage after this tab loaded.
    if(!readChapter(storage).writable) return false;
    storage.setItem(SAVE_KEY, JSON.stringify(s));
    return true;
  } catch { return false; }
}

// Ashfang's first clear unlocks two mutually exclusive camp attunements.
export const relicStyles=Object.freeze(['edge','ward']);
export function attune(s,style,atCamp) {
  if(!atCamp||s.defeated<4||!relicStyles.includes(style)||s.attunement===style)return s;
  return {...s,attunement:style};
}
export function relicPerks(s) {
  const edge=s.defeated>=4&&s.attunement==='edge',ward=s.defeated>=4&&s.attunement==='ward';
  return {arcCost:edge?5:15,arcBonus:edge?18:0,interceptCooldown:ward?3.75:5,interceptDamage:ward?.40:.55};
}
