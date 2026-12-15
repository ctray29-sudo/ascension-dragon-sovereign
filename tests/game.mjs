import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInNewContext, Script} from 'node:vm';
import test from 'node:test';

const page=readFileSync(new URL('../phaser-lab.html',import.meta.url),'utf8');
const [logic,view]=[...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(Boolean);
new Script(view);
const {restore,hit,maxHP,enhance,power,summon}=runInNewContext(logic+';({restore,hit,maxHP,enhance,power,summon})');
test('migrate legacy lab save and keep partially damaged opponent',()=>{
  const old={gold:89,gems:31,lv:9,wave:24,gear:3,team:[1,2,3,4,5,6],xp:1};
  const s=restore(old);
  assert.equal(s.hp,maxHP(s));
  hit(s);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s);
  assert.equal(s.gold,89);
  assert.equal(s.team[4],5);
  assert.equal(restore({team:[1],wave:-5,hp:-1}).hp,500);
});
test('boss rewards, level-up, gear automation and next wave',()=>{
  const s=restore({wave:5,hp:1,xp:2,autoGear:true});
  assert.equal(hit(s).reward,2900);
  assert.equal(s.wave,6);
  assert.equal(s.lv,2);
  assert.equal(s.xp,0);
  assert.equal(s.gold,7800);
  assert.equal(s.gear,1);
  assert.equal(s.gems,920);
  assert.equal(s.hp,maxHP(s));
});
test('summon probability boundaries and insufficient funds',()=>{
  const s=restore({gems:180});
  const rolls=[0,.30,.54,.74,.88,.98];
  for(const [i,r] of rolls.entries()){
    const before=power(s);
    assert.ok(summon(s,r));
    assert.equal(power(s)-before,(i+1)*65);
  }
  assert.equal(summon(s),null);
  assert.equal(s.gems,0);
});
test('equipment costs increase and never overdraw',()=>{
  const s=restore({gold:250});
  assert.ok(enhance(s));
  assert.ok(enhance(s));
  assert.equal(s.gold,0);
  assert.equal(enhance(s),false);
  assert.equal(power(s),395);
});
test('100 waves of automated play resolve with finite health',()=>{
  const s=restore({autoGear:true});
  let strikes=0;
  while(s.wave<=100&&strikes<3000){hit(s);strikes++}
  assert.equal(s.wave,101);
  assert.ok(Number.isFinite(s.hp));
});
test('save writes remain isolated from production',()=>{
  const writes=[];
  const nodes={};
  const context={
    document:{getElementById:id=>nodes[id]??={style:{},setAttribute(){}},querySelectorAll:()=>[]},
    window:{},localStorage:{getItem:()=>null,setItem:(key,value)=>writes.push([key,JSON.parse(value)])}
  };
  runInNewContext(logic+view+';persist()',context);
  assert.equal(writes.length,1);
  assert.equal(writes[0][0],'ascension-phaser-lab');
  assert.equal(writes[0][1].wave,1);
  assert.match(nodes.status.textContent,/unavailable/);
});
test('preserve unknown save formats and corrupted data',()=>{
  for(const raw of ['{"version":2,"wave":200}','{"schemaVersion":3}','[]','null','bad']){
    const writes=[];
    runInNewContext(logic+view+';persist()',{
      document:{getElementById:()=>({style:{},setAttribute(){}}),querySelectorAll:()=>[]},
      window:{},localStorage:{getItem:()=>raw,setItem:k=>writes.push(k)}
    });
    assert.deepEqual(writes,[]);
  }
});
test('Ember unlocks once, scales to rank eight and assists each attack type',()=>{
  const s=restore({wave:50});
  assert.equal(hit(s).assist,0);
  for(let rank=1;rank<=9;rank++){
    assert.equal(summon(s,.4),'Ember');
    const loaded=restore(JSON.parse(JSON.stringify(s)));
    for(const multiplier of [1,4,12]){
      const base=power(loaded)*multiplier;
      const before=loaded.hp;
      const {damage,assist}=hit(loaded,multiplier);
      assert.equal(assist,Math.floor(base*Math.min(50,10+5*rank)/100));
      assert.equal(damage,base+assist);
      assert.equal(loaded.hp,before-damage);
    }
  }
});
test('Ember finishes a boss in a single reward transaction',()=>{
  const s=restore({wave:5,hp:350});
  summon(s,.4);
  assert.equal(power(s),325);
  assert.equal(hit(s).reward,2900);
  assert.equal(s.wave,6);
  assert.equal(s.gold,7900);
  assert.equal(s.gems,890);
  assert.equal(s.xp,1);
});
test('ordinary hits change only health and keep the roster intact until a summon',()=>{
  const writes=[],nodes={};
  const context={
    document:{getElementById:id=>nodes[id]??={
      style:{set width(v){writes.push('bar')}},
      set textContent(v){writes.push(id)},
      set innerHTML(v){writes.push(id)},
      setAttribute(){writes.push(id)}
    },querySelectorAll:()=>[]},
    window:{},localStorage:{getItem:()=>null}
  };
  const render=runInNewContext(logic+view+';()=>{hit(state);refresh();refresh()}',context);
  writes.length=0;
  render();
  assert.deepEqual(writes,['health','bar']);
  writes.length=0;
  runInNewContext('summon(state,.4);refresh();refresh()',context);
  assert.deepEqual(writes.sort(),['assist','team','wallet']);
});
test('overlapping flashes reuse bounded graphics and hide when finished',()=>{
  const Phaser={Scene:class {},Game:class {constructor(config){this.scene=config.scene}},Scale:{}};
  const game=runInNewContext(logic+view,{
    Phaser,window:{Phaser,matchMedia:()=>({matches:false})},
    document:{getElementById:()=>({style:{},setAttribute(){}})},
    localStorage:{getItem:()=>null}
  });
  const scene=new game.scene();
  scene.flashes={};
  const active=new Map();
  scene.tweens={
    add:({targets,onComplete})=>active.set(targets,onComplete),
    killTweensOf:item=>active.delete(item)
  };
  scene.add={graphics:()=>({
    setVisible(v){this.visible=v;return this},
    setAlpha(a){this.alpha=a;return this}
  })};
  let draws=0;
  const flash=()=>scene.flash('arc',320,()=>draws++);
  for(let i=0;i<100;i++)flash();
  assert.equal(draws,2);
  assert.equal(active.size,2);
  for(const [item,finish] of active){
    finish();
    assert.equal(item.visible,false);
  }
  flash();
  assert.equal(draws,2);
});
