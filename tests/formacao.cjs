'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../Gigi.user.js'),'utf8');
const ctx={metaFit:()=>0};
vm.runInNewContext(src.slice(src.indexOf('function area296('),src.indexOf('function rowStats(')),ctx);
const {area296,ready296,pressure296,planRows}=ctx;
for(const [name,hud,ok] of [['Ermos','ErmosNv 150 · Drops raros',true],['Ermos I','Ermos I',true],['Ermos 1','Ermos 1',true],['Ermos 2','Nv 150 ·',false],['Ermos','Nv 250 ·',false],['','Arena Nv 175 ·',false],['','Nv 175 · Dunas',true]])assert.equal(area296(name,hud),ok);
assert(ready296(20,20,20,10,false));
for(const args of [[19,19,20,10,false],[30,8,15,10,false],[30,30,15,10,true],[null,null,15,10,false]])assert(!ready296(...args));
for(let t=0;t<=60000;t+=10000)assert.equal(pressure296(t,'a',92,2,15,21,false),t>=30000);
assert(!pressure296(61000,'a',72,2,15,21,false));
assert(!pressure296(62000,'a',98,9,15,21,false));
assert(!pressure296(63000,'b',98,0,15,21,false));
const member=(front,back,life=45)=>({life,front,back,lifeMeasured:true,dpsMeasured:true});
const el=[member(100,100),member(92,100),member(92,100)];
const main=[member(100,70),member(100,100),member(100,70)];
const shape=k=>({k,seats:[0,1,2,-1]});
const frontCount=s=>s.seats.slice(0,+s.k[0]).filter(i=>i>=0).length;
const run=(team,attack=true,danger=false,k='31')=>planRows(shape(k),team,true,danger,attack);
assert.equal(run(el).step.k,'13');
assert.equal(run(main),undefined);
assert.equal(run(el,false),undefined);
assert.equal(run(el,true,true,'13').step.k,'31');
assert.equal(frontCount(run(el.map(t=>({...t,lifeMeasured:false}))).step),2);
assert.equal(frontCount(run(el.map(t=>({...t,life:20}))).step),2);
assert.equal(run(el,true,false,'13'),undefined);
console.log('OK formação, risco, estabilidade, Ermos e estoque');
// Exercita a decisão até o clique, inclusive reposição entre a leitura e a ação.
let now=100000,stock=25,clicks=0,drain=false;
const bars=el.map(()=>({classList:{contains:()=>false},querySelector:()=>({style:{height:'98%'}})}));
const control={isConnected:true,offsetWidth:1,click(){clicks++}};
const party={valid:true,members:[{},{}]};
const ok=()=>true,no=()=>false;
Object.assign(ctx,{Date:{now:()=>now},document:{hidden:false,querySelectorAll:()=>bars,querySelector:k=>k==='#rFight'?{textContent:'Combate lutando'}:k==='#hud .tl'?{textContent:'ErmosNv 150 · Drops raros'}:null},
  party,player:ok,clearGame:ok,holdGear:no,policy:{burn:1},bank:{},sales:{},altar:{},ai:{},state:{mapAdvance:{}},
  hudStock:()=>stock,selectedStock256:()=>stock,healPlan:()=>({low:20}),escapeStock:()=>10,
  lineupCfg:{enabled:true},actionAt:0,lastMove:0,syncClock:{},mapa:{ermosName263:()=>'Ermos'},
  rowStats:()=>({members:el,measured:true,resistance:true}),finances:()=>({}),ownedFormation:null,formationSeen:0,formationInput:0,
  inspectFormation:(b,visit)=>{if(drain)stock=12;visit({querySelector:()=>control});return true},
  inspectRows:()=>({...shape('31'),aim:'foco'}),simGate:ok,lineupText:()=>{},mods:{save(){}},stamp:0});
el.forEach((m,i)=>Object.assign(m,{name:'Hero'+i,line:'Frente'}));
vm.runInNewContext(src.slice(src.indexOf('function rowsAvailable297('),src.indexOf('function effectiveGear(')),ctx);
for(let i=0;i<7;i++){ctx.observeRows296();now+=10000}
drain=true;ctx.lineupTick();assert.equal(clicks,0);
stock=25;drain=false;ctx.lineupTick();assert.equal(clicks,1);
assert(ctx.lineupCfg.pending);
console.log('OK Ermos 150, troca e interrupção por reposição');

ctx.lineupCfg.pending=null;ctx.document.hidden=true;ctx.canProbe278=()=>false;
now+=20000;ctx.observeRows296();ctx.lineupTick();assert.equal(clicks,1);
ctx.canProbe278=()=>true;
for(let i=0;i<7;i++){ctx.observeRows296();now+=10000}
ctx.policy.pending={};ctx.lineupTick();assert.equal(clicks,1);
ctx.policy.pending=null;ctx.lineupTick();assert.equal(clicks,2);
assert(ctx.lineupCfg.check297.hidden&&ctx.lineupCfg.check297.strong);
assert.equal(ctx.lineupCfg.lastPlan296.attack,true);
console.log('OK Viewer em segundo plano, sincronização e prioridade de cura');
const staged=el.map((t,i)=>({...t,line:i===2?'Atrás':'Frente',life:3.5}));
assert.equal(planRows(shape('22'),staged,true,false,false,false),undefined);
assert.equal(planRows(shape('22'),staged,true,false,true,true,false),undefined);
assert.equal(planRows(shape('22'),staged,true,false,true,true,true).step.k,'13');
assert.equal(planRows(shape('22'),staged,true,true,true,true,true).step.k,'31');
assert.equal(planRows(shape('22'),staged.map(t=>({...t,life:2})),true,false,true,true,true),undefined);
console.log('OK manutenção da dupla, frente única em etapas e recuo');
for(let i=0;i<=6;i++){
 const at=500000+i*10000;
 pressure296(at,'Ermos',100,1,20,20,false);
 assert.equal(ctx.reserve299(at,20,20,10,1),i===6);
}
assert(!ctx.reserve299(560000,20,20,11,1));
assert(!ctx.reserve299(560000,20,20,10,2));
pressure296(561000,'Ermos',100,1,20,21,false);
assert(!ctx.reserve299(561000,21,20,10,1));
console.log('OK consumo arredondado, reserva crítica e mudança de estoque');
ctx.lineupCfg.pending=null;ctx.lineupCfg.lastPlan296=null;now=700000;stock=20;
ctx.mapa.vitals260=()=>({bursts:[0,0,0]});
ctx.rowStats=()=>({members:staged,measured:true,resistance:true});
ctx.inspectRows=()=>({...shape('22'),aim:'foco'});
for(let i=0;i<7;i++){ctx.observeRows296();now+=10000}
ctx.lineupTick();assert.equal(clicks,3);
assert.equal(JSON.parse(ctx.lineupCfg.pending.expected)[0],'13');
console.log('OK arqueiro e grimório atrás com saldo estável de 20');
