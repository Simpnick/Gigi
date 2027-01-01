'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../Gigi.user.js'),'utf8');
function section(from,to){
  const a=src.indexOf(from),b=src.indexOf(to,a);
  assert(a>=0&&b>a,from);return src.slice(a,b);
}
let now=1e9,boosts=[['vip',''],['sum_xp','×1,2']];
const c={
  mats:['Madeira','Pedra','Cobre','Ferro','Ouro','Diamante','Esmeralda'],
  state:{items:[{equipped:true,id:'A',slot:'Arma',power:100}],mapAdvance:{risk:0,limit:150}},
  ai:{revision:1},latest:{hero:215,kills:1000,xp:100000,gold:50000,deaths:0},party:{members:[],valid:true},
  position:'Frente',build:{},Date:{now:()=>now},watch255:{elapsed:0,spent:0,breaks:0,retreats:0,start:now},
  document:{querySelector:q=>q==='#rBoost'?{querySelectorAll:()=>boosts.map(([bk,value])=>({dataset:{bk},querySelector:()=>({textContent:value})}))}:markers[q]}
};
const markers={};
vm.createContext(c);
vm.runInContext([
  section('function firstBatch275','let wake258'),
  section('function production275','function step273'),
  section('function huntDelta255','function sampleHunt'),
  section('function boostSignature275','const radar260=createRadar260')
].join('\n'),c);
const ore=(metal,qty,bars,seconds)=>({metal,qty,bars,seconds,key:'min_'+metal.toLowerCase()});
const plan=(overrides={})=>c.plan258({free:[0,1],running:[],ores:[ore('Diamante',50,0,9)],coal:35,minimum:1,reserve:10,needs:{Diamante:{count:50,label:'Equipe',weight:100}},...overrides}).jobs;
const pick=(metal,seconds,slots)=>plan({free:Array.from({length:slots},(_,i)=>i),ores:[ore(metal,3,0,seconds)],needs:{[metal]:{count:3,pickGoal:3,weight:80}}});
assert.equal(pick('Cobre',3,2)[0].qty,3);
assert.equal(pick('Esmeralda',13,1)[0].qty,3);
assert.deepEqual(Array.from(pick('Esmeralda',13,2),x=>x.qty),[2,1]);
assert.deepEqual(Array.from(plan(),x=>x.qty),[26,24]);
assert.equal(plan({coal:10}).length,0);
assert.equal(plan({coal:11,minimum:3}).length,0);
assert.equal(plan({coal:12,running:[ore('Ferro',3,0,4)]})[0].qty,1);
assert.equal(plan({minimum:5,ores:[],running:[{...ore('Ferro',12,0,4),canSplit:true}]}).length,0);
assert.equal(plan({minimum:5,ores:[],running:[{...ore('Ferro',15,0,4),canSplit:true}]})[0].split,true);
assert.match(c.production275({queue:[ore('Ouro',20,0,6)],free:1,queued:20,coal:12,at:now},now),/600 lingotes/);
assert.match(c.production275({queue:[ore('Ouro',20,0,6)],free:1,queued:20,coal:9,at:now},now),/carvão/);
let checks=0;
for(const minimum of [1,2,5,10])for(let slots=1;slots<=5;slots++)for(const seconds of [3,4,6,9,13,18,25,60])for(let n=minimum;n<=80;n++){
 const x=c.firstBatch275(n,seconds,slots,minimum);
 assert(Number.isInteger(x)&&x>=minimum&&x<=n&&x<=Math.max(minimum,Math.ceil(600/seconds)));
 assert(n===x||n-x>=minimum||x===Math.max(minimum,Math.ceil(600/seconds)));
 checks++;
}
const radar=c.createRadar260();
const opt={active:true,area:150,risk:0,hp:99,stock:50,minimum:5,finance:{gold:1e6,reserve:2000,economy:{ready:true,net:45000,cost:5000}},unit:10};
function observe(seconds,patch={}){
 now+=seconds*1000;c.watch255.elapsed+=seconds*1000;c.watch255.spent+=seconds;
 return radar.observe({...opt,clock:{sec:300+(now-1e9)/1000,span:1},...patch}).action;
}
assert.equal(observe(0),'stay');
for(let i=1;i<=5;i++)observe(30);
assert.equal(observe(1),'enter');
assert.equal(observe(1,{hidden:true}),'stay');
boosts.reverse();assert.equal(observe(1),'enter');
boosts[0][1]='×1,5';assert.equal(observe(1),'stay');
for(let i=1;i<=5;i++)observe(30);
assert.equal(observe(1),'enter');
for(const [key,value] of [['#rBoost .bfam:not(.off) b','Mortos-vivos'],['#rBoost .bfam:not(.off) b','Feras'],
  ['#evBar:not([hidden]) b','EVENTO! +50% XP'],['#evBar:not([hidden]) b',null]]){
  markers[key]=value?{textContent:value}:null;
  assert.equal(observe(1),'stay');
  for(let i=1;i<=5;i++)observe(30);
  assert.equal(observe(1),'enter');
}
c.latest.hero++;assert.equal(observe(1),'stay');
for(let i=1;i<=12;i++)assert.equal(observe(30,{clock:null}),'stay');
assert.equal(radar.stats().normal.confidence,false);
assert.equal(observe(1,{ermos:true,hp:40}),'leave');
console.log({checks,early:'3 cobre em 9 s',mid:'50 diamante em 234 s estimados',late:'bônus, nível, risco, amostra incompleta e aba oculta verificados'});

c.chrome={runtime:{getManifest:()=>({name:'Gigi',content_scripts:[{js:['viewer.js']}]})}};
c.document.hidden=true;c.performance={now:()=>now};c.lastGood259=now-1000;
c.backgroundStale=()=>false;c.paused266=()=>false;c.syncClock={status:200};
assert.equal(c.canProbe278(),true);
c.syncClock.status=500;assert.equal(c.canProbe278(),false);
c.syncClock.status=200;c.lastGood259=now-15000;assert.equal(c.canProbe278(),false);
delete c.chrome;assert.equal(c.canProbe278(),false);
c.state.ermos260={};
const test=c.createRadar260();
function trial(s,extra={}){
 now+=s*1000;c.watch255.elapsed+=s*1000;c.latest.left=(c.latest.left??200000)-s*100;
 return test.observe({...opt,hidden:true,viewer:true,clock:{sec:21600+60*Math.floor((now-1e9)/60000),span:60},
   finance:{gold:1e6,reserve:3000,economy:{ready:true,net:50000,cost:500,seconds:100}},...extra}).action;
}
for(const s of [0,30,30])assert.equal(trial(s),'stay');
assert.equal(trial(30,{viewer:false}),'stay');
assert.equal(trial(1,{stock:4}),'stay');
assert.equal(trial(1,{hp:89}),'stay');
assert.equal(trial(1,{risk:1}),'stay');
assert.equal(trial(1),'enter');
for(const s of [1,30,30,30,30,30])assert.equal(trial(s,{ermos:true,area:'Ermos'}),'stay');
const visit={start:now-150000,seconds:180,xp:21000,cost:100,gold:[3000,3500]};
assert.equal(trial(30,{ermos:true,area:'Ermos',visit}),'stay');
assert.equal(trial(1,{ermos:true,area:'Ermos',visit:{...visit,cost:3100}}),'leave');
Object.assign(c,{dynamicHeal:()=>true,healingType:()=>true,prices:{P:40},purchase256:()=>'P',healPlan:()=>({goal:25}),policy:{cap:10000}});
vm.runInContext(section('function potionFunds','function noteBlock'),c);
const money={settling:true,gold:10000,reserve:5000};
assert.equal(c.potionFunds(money),0);
assert.equal(c.potionFunds({...money,confirmedPotion:true}),1000);
assert.equal(c.potionFunds({...money,confirmedPotion:true,gold:5000}),0);
console.log('Viewer sincronizado, sessão longa, recuo e verba de reposição OK');

let stock=100,kind='P';
Object.assign(c,{hudStock:()=>stock,purchase256:()=>kind,prices:{P:40,G:200},
  finances:()=>({economy:c.huntEconomy(1e6,true)}),notice:()=>{}});
c.document.querySelector=q=>q==='#rFight'?{textContent:'Combate lutando'}:null;
vm.runInContext(section('let huntSamples =','function showEconomy'),c);
c.sampleEconomy();
for(let i=1;i<=9;i++){
 now+=10000;
 if(i===5)kind='G';
 if([1,5,7].includes(i))stock--;
 c.sampleEconomy();
}
let econ=c.huntEconomy(1e6,true);
assert.equal(econ.seconds,90);assert.equal(econ.ready,true);
assert.equal(econ.cost,(40+200+200)*40);
c.policy.pending={name:'G',initialHud:stock,n:10};stock+=9;now+=10000;c.sampleEconomy();
assert.equal(c.huntEconomy(1e6,true).used,4);
now+=20000;c.sampleEconomy();assert.equal(c.huntEconomy(1e6,true).ready,false);
console.log('Custo misto, reposição, lacuna e cobertura de 90 segundos OK');

vm.runInContext([section('function iron280','function bagPaint270'),section('function quote280','function market270'),
  section('function chooseHeal256','function monitorHeal256')].join('\n'),c);
const alt={mining:0,at:now,study:{rule:'Sua mineração aceita lingotes de Ferro pra cima'}};
assert.equal(c.iron280(alt,now,547).missing,153);
assert.equal(c.iron280(alt,now,0).missing,700);
assert.equal(c.iron280(alt,now+600001,0),undefined);
assert.equal(c.iron280({...alt,mining:4000},now,0),undefined);
assert.equal(c.iron280({...alt,study:{}},now,0),undefined);
c.altarMats=c.mats.concat('Obsidiana','Ametista');
c.altarLevels=[1,5,15,40,80,200,500,1000,2500];
assert.match(c.equipment280(500,[{slot:'Botas',equipped:true,material:'Ouro'}],{}),/Botas de Esmeralda.*1000.*Obsidiana/);
assert.match(c.equipment280(1000,[],{Ametista:{bars:10}}),/faltam 14 /);
const sale={recurring:true,price:230,pct:81};
assert.equal(c.quote280(sale,220,true).unit,220);
assert.equal(c.quote280(sale,100,true),undefined);
assert.equal(c.quote280(sale,230,false),undefined);
assert.equal(c.quote280({...sale,price:3,cur:'brl'},3,true).qty,167);
c.healKinds256=[['P','p',10,3500],['G','g',25,30000]];
const heal=prep=>c.chooseHeal256([{peak:3,min:65,drop:3}],41000,8000,50,10,prep);
assert.equal(heal(false).name,'P');assert.equal(heal(true).name,'G');assert.equal(heal(true).trigger,70);
console.log('Ferro, patamares, preços e cura preventiva OK');

vm.runInContext(section('function lowerGold','function quantity'),c);
for(const [input,expected] of [['999 mil',999000],['1 mi',1000000],['1,01 mi',1010000],
 ['32,4 mi',32400000],['1.500',1500],['1 bi',1000000000],['',0],['1..2',0],['sem saldo',0],['0',0]]){
 assert.equal(c.lowerGold(input),expected,input);
}
console.log('Saldo abreviado, mudança de escala e dados inválidos OK');

vm.runInContext(section('function series284','function paint282'),c);
const weights={keep:20,pix:45,xp:35};
const sample={fresh:true,complete:true,stock:700,reserve:500,need:200,hours:8,activity:1,fee:10,
  sales:{price:5,qty:900,n:12,people:5,pct:26,recurring:true},floor:5};
const score=(patch={},w=weights)=>c.score282({...sample,...patch},w);
assert.equal(score().decision,'Pix');
assert.equal(score().net,450);
assert.equal(score().lot,100);
assert.equal(score({}, {...weights,xp:100}).decision,'Altar');
assert.equal(score({}, {...weights,keep:100}).decision,'Guardar');
assert.equal(score({sales:null}).decision,'Altar');
assert.equal(score({stock:500}).decision,'Guardar');
assert.equal(score({blocked:'uso'}).decision,'Guardar');
assert.equal(score({fresh:false}).decision,'Guardar');
assert.equal(score({complete:false}).tradable,false);
assert.equal(score({floor:3}).tradable,false);
assert.equal(score({sales:{...sample.sales,pct:90}}).tradable,false);
assert.equal(score({alternative:true,sales:null}).decision,'Guardar');
assert.equal(score({gear:true,stock:1,reserve:0,need:1,sales:{...sample.sales,price:499},floor:null}).tradable,false);
assert.equal(score({}, {keep:0,xp:0,pix:0}).decision,'Guardar');
Object.assign(c,{altar:{},watchBook:{altar270:{at:now,stock:[{name:'Ferro',qty:700},{name:'Diamante',qty:2200}],points:10,mining:0,study:{pieces:[]}},slices:{sbrl:{at:now,sales:{partial:false,rows:[]},asks:{partial:false,rows:[]}}}},
 progress275:[],demand270:()=>[],altarTier:()=>5,state:{items:[{name:'Teste',grade:4,locked:true,id:'locked'}]}});
assert.deepEqual(Array.from(c.studyRows282(now),r=>r.decision),['Altar','Guardar','Guardar']);
assert(c.studyRows282(now+610000).every(r=>r.decision==='Guardar'));
console.log('Decisões por conta, pesos, liquidez, reserva, empates e peças protegidas OK');
vm.runInContext(section('function wins283','function altarTick'),c);
const iron283={name:'Lingote de Ferro',qty:700,title:'Lingote de Ferro',offsetWidth:1};
const row283={...iron283,stock:700,mining:0,need:200,reserve:500,scores:[15,20,23],complete:true,decision:'Altar'};
const plan283=patch=>c.plan283([{...row283,...patch}],[iron283],0);
assert(plan283({}));
for(const patch of [{complete:false},{scores:[15,21,23]},{decision:'Guardar'},{decision:'Pix'},{stock:699},{reserve:524},{need:201},{mining:1}])assert(!plan283(patch));
let pts=0,qty=200,clicks=0,yesText='',title='',line='';
const modal={offsetWidth:0,querySelector:()=>box};
const yes={offsetWidth:1,get textContent(){return yesText},click(){clicks++;modal.offsetWidth=0}};
const box={querySelector:s=>({'button[data-a=myes]':yes,'h3':{textContent:title},p:{textContent:line},'#sqT':{textContent:'200'},'#sqN':{value:qty},'#sqR':{value:qty},'button[data-a=mclose]':{textContent:'Cancelar',click(){modal.offsetWidth=0}}})[s]};
iron283.querySelector=s=>({textContent:s==='span'?'Ferro':String(iron283.qty)});
iron283.click=()=>{modal.offsetWidth=1;yesText='Oferecer';title='Oferecer Lingote de Ferro';line='Você tem 700. Os lingotes somem para sempre.'};
const redeem={offsetWidth:1,textContent:'Resgatar',click(){modal.offsetWidth=1;yesText=title='Resgatar';line='Você recebe +20% de XP de mineração por 8 h. O nível 1 usa 200 lingotes. A barra volta a zero.'}};
const root283={querySelector:s=>s.includes('altmred')?redeem:{textContent:String(pts)},querySelectorAll:()=>[iron283]};
Object.assign(c,{altar:{bars283:true},player:()=>true,simGate:()=>true,fmt:String,stamp:0,notice:()=>{},shadow:{querySelector:()=>null},hudStock:()=>25,escapeStock:()=>3,studyRows282:()=>[row283],document:{querySelector:()=>modal}});
const run283=()=>c.mining283({querySelector:()=>root283},()=>{});
qty=700;assert(!run283());assert.equal(clicks,0);assert.equal(c.altar.bars283,true);assert(c.altar.retry284>now);
qty=200;assert(!run283());c.altar.retry284=0;
assert(run283());assert.equal(clicks,1);assert(!run283());assert.equal(clicks,1);
pts=200;assert(!run283());iron283.qty=500;assert(run283());assert.equal(clicks,2);
assert(!run283());pts=0;assert(run283());assert.equal(c.altar.last283.qty,200);assert.equal(clicks,2);
console.log('Oferta, reserva, divergência, confirmação de estoque, bloqueio de repetição e resgate OK');
const plan284=patch=>c.series284({p:.43,fee:100,budget:500,bars:700,cost:8,boards:Infinity,rate:0,used:0,fragile:false,gain:-.06,pix:false,...patch});
assert.equal(plan284({}).count,5);
assert(Math.abs(plan284({}).cumulative-.9398307943)<1e-8);
assert.equal(plan284({p:.49,used:4}).count,1);
for(const x of [{bars:530},{p:.34},{fee:0},{budget:100},{boards:1},{used:5},{pix:true},{gain:-.5}])assert.equal(plan284(x),null);
assert.equal(plan284({bars:564,rate:10}).count,5);
assert.equal(c.supply284({production275:{at:now,queue:[{metal:'Diamante',seconds:30,qty:300}]}},'Diamante',now),120);
assert.equal(score({name:'Lingote de Ferro',valuable:true,sales:null}).decision,'Altar');
assert.equal(score({name:'Lingote de Ferro',valuable:true}).decision,'Pix');
console.log('Diamante adaptativo, limite, proteção do Pix e desempate do ferro OK');
const b285={gold:33000000,reserve:500000,settling:false,available:0};
Object.assign(c,{Date,bank:{enabled:true,mode:'auto',ledger:[]},state:{workshop:{forge:true,adaptive284:true}},
  prices:{P:40},purchase256:()=>'P',dynamicHeal:()=>true,policy:{buy:true,cap:10000},healingType:()=>true,healPlan:()=>({low:15,goal:25}),hudStock:()=>26,
  potionSpent:()=>76010,healingBuffer:()=>1000,finances:()=>b285,mods:{save(){}},
  simLog:[],syncClock:{last:0},fmt:String,player:()=>true});
vm.runInContext(section('function capital285','function reservePlan')+section('function debit(kind','function bankDisplay'),c);
assert.equal(c.diamond285(b285),315000);assert.equal(c.diamond285({...b285,gold:42100000}),406000);
assert.equal(c.diamond285({...b285,gold:1500000}),0);
assert.equal(c.diamond285({...b285,settling:true}),0);
assert.equal(c.capital285(b285,1000,1000000,10000,0),295000);
assert.equal(c.capital285(b285,1000,0,0,945000),0);
assert.equal(c.capital285(b285,1000,0,315000,0),0);
assert.equal(c.simGate({action:'Forja',item:'Peitoral de Diamante',gold:39920,diamond:true}),true);
assert.equal(c.simGate({action:'Forja',item:'Peitoral de Ouro',gold:39920}),false);
assert(!c.debit('Forja',39920));
assert(c.debit('Forja',39920,true));
assert.equal(c.diamond285(b285),275080);
assert.equal(c.potionFunds({...b285,settling:true,pendingDiamond:39920}),1000);
assert.equal(c.potionFunds({...b285,settling:true,pendingDiamond:39920,gold:540000}),80);
c.bank.mode='manual';assert(!c.diamond285(b285));c.bank.mode='auto';
c.policy.pending={};assert(!c.diamond285(b285));c.policy.pending=null;
c.hudStock=()=>14;assert(!c.debit('Forja',39920,true));
console.log('Capital das duas contas, limites móveis, simulação, débito, poções e modo manual OK');

vm.runInContext(section('function pixKeep286','function batch286'),c);
const item286={id:'a',name:'Botas de Ouro',slot:'Botas',grade:1.1,power:30,equipped:false,rare:false,forge:'Forja II',npc:150};
const worn286={id:'b',slot:'Botas',power:50,equipped:true};
assert(c.weak286(item286,worn286,3.5));
for(const patch of [{grade:3.5},{rare:true},{grade:NaN},{power:50},{equipped:true},{manualLock:true},{protected:true},{forge:'Forja IV'},{enchanted:true},{rune:true},{refined:true},{shiny268:true},{relic268:true}])assert(!c.weak286({...item286,...patch},worn286,3.5));
const m286={armbrl:{at:now,asks:{rows:[],partial:false},sales:{rows:[],partial:false}}};
assert(!c.pixKeep286(item286,m286,now));assert(c.pixKeep286(item286,m286,now+1800000));
m286.armbrl.asks.partial=true;assert(c.pixKeep286(item286,m286,now));
m286.armbrl.asks.partial=false;m286.armbrl.sales.rows.push(item286);assert(c.pixKeep286(item286,m286,now));
const lots286=Array.from({length:5},(_,i)=>({...item286,id:String(i)})),ids286=lots286.map(t=>t.id);
assert(c.selected286(lots286,ids286,750));
assert(!c.selected286(lots286,ids286,749));
assert(!c.selected286(lots286,['0','1','2','3','3'],750));
assert(!c.selected286(lots286,['0','1','2','3','6'],750));
assert(!c.selected286([...lots286,item286],[...ids286,'a'],900,5));
const lot287=Array.from({length:16},(_,i)=>({...item286,id:String(i)}));
const check287=(n,cap)=>c.selected286(lot287.slice(0,n),lot287.slice(0,n).map(t=>t.id),150*n,cap);
assert(check287(15,15));assert(check287(10,10));assert(!check287(16,16));assert(!check287(15,10));
assert(!check287(1,0));assert(!check287(10,NaN));
assert.equal(c.limit287(19,15,8,15),15);
assert.equal(c.limit287(18,15,8,15),10);
assert.equal(c.limit287(15,15,8,15),5);
assert.equal(c.limit287(14,15,8,15),0);
assert.equal(c.limit287(20,15,8,180),5);
assert.equal(c.limit287(null,15,8,15),0);
assert.equal(c.limit287(20,15,19,15),0);
assert(!check287(12,c.limit287(17,15,8,15)));
console.log('Lotes adaptativos de 5, 10 e 15, queda de estoque e consumo alto OK');
assert(!c.enough286(10,15,5));assert(!c.enough286(15,15,14));assert(c.enough286(20,15,10));
let recorded286=[];
Object.assign(c,{sales:{enabled:true},state:{items:lots286},recordSale:t=>recorded286.push(t.id),$:()=>null});
c.settle286({at:Date.now(),rows:lots286});assert.equal(recorded286.length,0);
c.state.items=[];c.settle286({at:Date.now(),rows:lots286});assert.equal(recorded286.length,5);
assert.equal(c.sales.last286.gold,750);
c.state.items=[lots286[0]];c.settle286({at:Date.now()-50000,rows:lots286});assert.equal(c.sales.enabled,false);
console.log('Lotes NPC, proteção de itens, Pix, poções, divergência e confirmação parcial OK');

c.weaponName=t=>t.name.split(' de ')[0];
const owners289=[{id:'-1',worn:'hero',front:true},{id:'0',worn:'partner',front:false}];
const am289=(id,a,b)=>({id,power:100,stats:{'-1':{reference:'hero',attack:a,crit:1,res:1},'0':{reference:'partner',attack:b,crit:1,res:1}}});
const low289=am289('sell',-40,-30),both289=am289('both',20,30),second289=am289('second',5,-50);
const pick289=(pool,exclude=[],item=low289)=>c.replacements289(item,owners289,pool,new Set(exclude));
assert.equal(pick289([both289]),null);
assert.deepEqual(Array.from(pick289([both289,second289])),['second','both']);
assert.equal(pick289([both289,second289],['second']),null);
assert.equal(pick289([low289,both289,am289('same',-40,-30)]),null);
for(const patch of [{reference:'other'},{attack:NaN},{crit:0},{res:0},{crit:undefined}]){
 const other=am289('other',10,-50);Object.assign(other.stats['-1'],patch);
 assert.equal(pick289([both289,other]),null);
}
const mixed289=am289('mixed',-5,-7);mixed289.stats['-1'].crit=2;
assert.equal(pick289([both289,second289],[],mixed289),null);
const old289=am289('old',-10,-20);
for(const row of Object.values(old289.stats)){row.crit=0;row.res=-1}
assert.deepEqual(Array.from(pick289([],[],old289)),['hero','partner']);
assert.equal(c.replacements289(low289,[],[],new Set()),null);
console.log('Amuletos por personagem, alternativas únicas, empates, atributos e referências OK');
const d290={metric:'Dano por segundo',reference:'w',includesPosition:true,estimate:150,delta:10,uncertainty:2};
const w290={id:'w'};
assert(c.beats290('Arma',d290,{...d290,delta:15},w290,'Atrás'));
for(const patch of [{delta:12},{reference:'z'},{estimate:0},{includesPosition:false},{delta:NaN}]){
  assert(!c.beats290('Arma',d290,{...d290,delta:15,...patch},w290,'Frente'));
}
assert(!c.score290('Arma',d290,w290,''));
assert(!c.score290('Botas',d290,w290,'Atrás'));
assert.equal(c.distinct290([['b'],['b']]),null);
assert.deepEqual(Array.from(c.distinct290([['b','a'],['b']])),['a','b']);
const test290={...c,armorSlot:s=>s==='Botas',state:{},party:{valid:true,members:[]},teamKeeps:()=>true,
  position:'Frente',worn:()=>w290,rows:[],reserved:new Set(),within:()=>false,skip:()=>{}};
vm.runInNewContext(section('function readComparison','let emptyPick260')+
  section('const plans290','const limit=()=>limit287')+';this.pool=pool290;',test290);
const t290={slot:'Botas',id:'t',name:'Botas de Ouro',grade:2,power:100};
const card290={querySelectorAll:s=>s==='tr'?[{cells:['Tempo até cair','10,5 s','−0,5 s'].map(textContent=>({textContent}))}]:
  [{textContent:'Botas de Diamante'},{textContent:t290.name}]};
test290.readComparison(t290,{querySelector:()=>card290},[{...w290,equipped:true,slot:'Botas',name:'Botas de Diamante'}]);
assert.equal(t290.comparison.delta,-.5);
const b290={...t290,id:'b',power:110};
const m290={worn:{Botas:{id:'p'}},options:{Botas:[t290,b290]},defense:{t:{...t290.comparison,reference:'p',delta:1}}};
test290.party.members.push(m290);
test290.state.items=[];
assert(!test290.compareGear290(t290));
test290.pool.set('b',b290);
m290.defense.b={...m290.defense.t,delta:2};
assert(test290.compareGear290(t290));
assert(test290.reserved.has('b'));
test290.rows.push(b290);
assert(!test290.gearProof290(t290));
test290.rows.pop();
test290.state.teamProtected=['t'];
assert(!test290.gearProof290(t290));
test290.state.teamProtected=[];
m290.worn.Botas.id='changed';
assert(!test290.gearProof290(t290));
console.log('Equipe, posição, reservas únicas, bloqueios e troca de referência OK');
const axe291={id:'a',name:'Machado de Ouro',power:500,slot:'Arma',equipped:false,
  grade:2,forge:'Forja II',rare:false,comparison:{...d290,delta:-8}};
const bow291={id:'w',name:'Arco de Diamante',power:700,slot:'Arma',equipped:true};
const member291={line:'Frente',worn:{Arma:{id:'p',name:'Maça de Ouro'}},options:{Arma:[axe291]},
  dps:{a:{...d290,reference:'p',delta:-2}}};
const check291=(m=member291,x=axe291)=>c.inferior291(x,bow291,'Atrás',{valid:true,members:[m]});
assert(check291());
assert(c.inferior291(axe291,bow291,'Atrás',{valid:true,members:[]}));
assert(!c.inferior291(axe291,bow291,'Atrás',{valid:false,members:[]}));
for(const patch of [{line:''},{worn:{}},{bestWeapon:'a'},{options:{}},{dps:{}},{worn:{Arma:{id:'w'}}}])
  assert(!check291({...member291,...patch}));
for(const patch of [{delta:0},{delta:1},{delta:NaN},{includesPosition:false},{reference:'old'}]){
  assert(!check291({...member291,dps:{a:{...member291.dps.a,...patch}}}));
  assert(!check291(member291,{...axe291,comparison:{...axe291.comparison,...patch}}));
}
const batch291={...c,party:{valid:true,members:[member291]},state:{},worn:()=>bow291,position:'Atrás',
  holdGear:()=>false,ai:{},policy:{},changes:[],sales:{threshold:3.5}};
vm.runInNewContext(section('function proof290','const limit=()=>limit287'),batch291);
assert(batch291.proof290(axe291));
for(const patch of [{manualLock:true},{rare:true},{protected:true},{grade:3.5},{shiny268:true}])
  assert(!batch291.proof290({...axe291,...patch}));
batch291.state.teamProtected=['a'];
assert(!batch291.proof290(axe291));
console.log('Arma inferior sem reserva, DPS de cada posição, empate, troca e proteção OK');
vm.runInContext(section('const pickMats260','const pickTier260'),c);
const mine292={id:'mine',slot:'Picareta',equipped:true,name:'Picareta de Diamante',power:1300};
const yield292={metric:'Rendimento da mina',reference:'mine',estimate:130,delta:-10};
const tool292={...axe291,name:'Picareta de Ouro',slot:'Picareta',power:1600,comparison:yield292};
const mate292={name:'Parceira',worn:{Picareta:{id:'second',name:'Picareta de Ouro'}},options:{Picareta:[tool292]},
  yields:{a:{...yield292,reference:'second',delta:-4}}};
const check292=(m=mate292,t=tool292)=>c.diagnose292(t,mine292,'',{valid:true,members:[m]});
assert(c.weak286(tool292,mine292,3.5));
assert.equal(check292().reason,'');
assert.equal(check292().checks[1].delta,-4);
assert.match(check292({...mate292,worn:{Picareta:{id:'second',name:'Picareta de Ferro'}}}).reason,/minérios/);
for(const patch of [{delta:0},{delta:1},{estimate:NaN},{metric:'Dano por segundo'},{reference:'other'}])
  assert(check292({...mate292,yields:{a:{...mate292.yields.a,...patch}}}).reason.includes('Parceira'));
assert(check292({...mate292,yields:{}}).reason.includes('sem comparação'));
assert(check292({...mate292,worn:{}}).reason.includes('sem equipada'));
assert(check292(mate292,{...tool292,comparison:{...yield292,delta:0}}).reason.includes('empate'));
assert(c.diagnose292(axe291,bow291,'Atrás',{valid:true,members:[{...member291,name:'Companheira',line:''}]}).reason.includes('Companheira'));
const mineCard292={querySelectorAll:s=>s==='tr'?[{cells:['Rendimento da mina','1.300','−10'].map(textContent=>({textContent}))}]:
  [{textContent:mine292.name},{textContent:tool292.name}]};
const sample292={...tool292,comparison:null};
test290.readComparison(sample292,{querySelector:()=>mineCard292},[mine292]);
assert.equal(sample292.comparison.estimate,1300);
assert.equal(sample292.comparison.delta,-10);
console.log('Diagnóstico, rendimento, acesso a minérios, empate e validação da equipe OK');
const sim293={changes:[],state:{},position:'Frente',account:'Principal',ai:{blocked:{}},policy:{},fmt:String,metaFit:()=>0};
vm.runInNewContext(section('function damagePlan','function missingTeam'),sim293);
function choose293(scores,patch={}){
  const now=Date.now(),main={slot:'Arma',id:'h',equipped:true,name:'Maça de Diamante'};
  const card=(reference,delta)=>({reference,metric:'Dano por segundo',includesPosition:true,delta,estimate:5000+delta});
  const bag=scores.map(([hero],i)=>({id:String(i),name:'Arco de Diamante',equipped:false,slot:'Arma',read293:now,
    power:1100+i,comparison:card('h',hero),...patch}));
  const m={id:'0',name:'Parceira',line:'Frente',worn:{Arma:{id:'p',name:'Maça de Ouro',special:true}},
    options:{Arma:bag},dps:Object.fromEntries(scores.map(([,ally],i)=>[i,card('p',ally)]))};
  sim293.party={read293:now,valid:true,members:[m]};
  sim293.damagePlan([main,...bag]);
  return sim293.state.weapon293.moves.map(v=>v.owner+'='+v.id).sort().join(',');
}
assert.equal(choose293([[-677,1696],[-949,1470]]),'Parceira=0');
assert.equal(choose293([[-1291,94]]),'Parceira=0');
assert.equal(choose293([[100,110],[95,0]]),'Parceira=0,Principal=1');
assert.equal(choose293([[0,0],[-2,-1]]),'');
assert.equal(choose293([[100,120]],{manualLock:true}),'');
assert.equal(choose293([[100,120]],{read293:1}),'');
console.log('DPS por posição, maça, arma compartilhada, empates e leitura antiga OK');
const valid295={fee:103999,budget:320000,prob:51,gain:-1330/40927,have:9337,wood:544,used:0};
assert.equal(c.pickFee295('103 mil'),103999);
assert.equal(c.pickFee295('103,2 mil'),103299);
assert.equal(c.pickFee295('103.500'),103500);
for(const raw of ['103 mil Diamantes','103.5 mil','1 mi','103,abc',''])assert(Number.isNaN(c.pickFee295(raw)));
assert(c.trial295(valid295));
for(const patch of [{gain:-.2},{prob:49},{used:3},{have:526},{wood:11},{budget:103998},{fee:NaN}]){
  assert(!c.trial295({...valid295,...patch}));
}
const cash295={gold:53000000,reserve:500000,economy:{paused:false}};
assert.equal(c.pickRoom295(cash295,0,50000,100000),320000);
assert.equal(c.pickRoom295(cash295,311997,50000,100000),8003);
assert.equal(c.pickRoom295({...cash295,settling:true},0,50000,100000),0);
assert.equal(c.pickRoom295({...cash295,gold:505000},0,50000,100000),0);
assert.equal(c.pickRoom295({...cash295,economy:{paused:true}},0,50000,100000),0);
const equipped295={id:'x',equipped:true,slot:'Peitoral',power:1800,grade:3,verified:true};
assert(c.stable295(equipped295,[],400000,1000,false));
assert(!c.stable295(equipped295,[],400000,1000,true));
assert(!c.stable295(equipped295,[{slot:'Peitoral',power:1810}],400000,1000,false));
assert(!c.stable295(equipped295,[],400000,200000,false));
assert(!c.stable295({...equipped295,manualLock:true},[],400000,1000,false));
vm.runInContext(section('function partnerGain','function teamKeeps'),c);
const equippedPick295={...mate292,worn:{Picareta:{id:'second',name:'Picareta de Ouro'}}};
assert.equal(c.partnerGain(equippedPick295,tool292),-4);
assert(Number.isNaN(c.partnerGain({...equippedPick295,worn:{Picareta:{id:'second',name:'Picareta de Diamante'}}},tool292)));
console.log('Esmeralda, preço truncado, poções, limites diários, parceiros e refino OK');

{
 const z={...opt,active:true,ermos:true,area:'Ermos',viewer:true,hidden:true,priority297:true,autoHeal297:true};
 Object.assign(c,{Date:{now:()=>now},document:{querySelector:()=>null},latest:{hero:300,kills:1000,xp:100000,gold:50000,deaths:0},state:{ermos260:{until:now+60000,pauseReason:'Teste encerrado. Sem referência precisa para prolongar os Ermos.'},items:[],mapAdvance:{risk:0,limit:205}},watch255:{start:now,retreats:0},party:{members:[]}});
 const r=c.createRadar260(),start=now;
 for(let i=0;i<=40;i++){
   const d=r.observe(z);assert.equal(d.action,'stay',d.reason);assert.match(d.reason,/prioridade ativa/);now+=30000;
 }
 assert.equal(r.observe({...z,visit:{start,seconds:1230,cost:3100,gold:[2500,3000]}}).action,'leave');
 for(const danger of [{hp:42},{stock:5},{risk:2},{finance:{...z.finance,economy:{ready:true,net:-1}}}]){
   c.state.ermos260={};assert.equal(c.createRadar260().observe({...z,...danger}).action,'leave');
 }
 console.log('OK Ermos 1 por 20 minutos sem referência, recuo por vida, custo, estoque e risco');
}
