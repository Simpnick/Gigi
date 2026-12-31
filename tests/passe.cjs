const {app,session,BrowserWindow}=require('electron'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
app.setPath('userData',fs.mkdtempSync(path.join(require('os').tmpdir(),'gigi-test-')));
app.whenReady().then(async()=>{
const s=session.fromPartition('pass-test');
s.protocol.handle('https',()=>new Response(`<html><meta charset="utf-8"><body>
<div class="prof"><div id="rWho"><b title="Teste">Teste</b></div><span class="lvn">188</span></div>
<button class="tab" data-k="heroi">Herói</button><button class="tab" data-k="mapa">Mapa</button>
<b id=hGold>9.000.000</b><button class=tab data-a=tab data-k=npc>Mercado</button><div id="hud"><button data-a=why>Por que parei?</button><div class="tl"><b>Sem poções</b><span>Escolha uma área no Mapa</span></div></div>
<div id="hpw">Teste 31.407 / 31.406 Poções: 55</div><div id="rFight">Combate parado</div>
<div class="side" hidden><button data-a="pclose">x</button><div id="panel"></div></div>
<div id="modal" hidden><div id="mbody"></div></div>
<script>
window.hunts=[];const q=x=>document.querySelector(x);

</script></body></html>`,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
const w=new BrowserWindow({show:false,webPreferences:{session:s,backgroundThrottling:false}});
await w.loadURL('https://craftidle.io/');
const run=x=>w.webContents.executeJavaScript(x);
await run("window.GM_getValue=()=>'';window.GM_setValue=()=>{};window.time=Date.UTC(2026,11,31,2,40);Date.now=()=>time;true");
const src=fs.readFileSync(path.join(__dirname,'../Gigi.user.js'),'utf8').replace('const mapa = createMapHelper({ state, save: mods.save, notice, clearGame });','const mapa = createMapHelper({ state, save: mods.save, notice, clearGame });window.probe={passTick273,step273,monitor273,watchCard,cfg:state.mapAdvance,watchBook,policy};');
await run(src+';true');
const result=await run(`(()=>{
const {cfg,passTick273,watchBook,policy}=probe,side=q('.side'),p=q('#panel');
q('#hud .tl b').textContent='Acampamento';
q('#hud').insertAdjacentHTML('beforebegin','<button class=tab data-a=tab data-k=passe>Passe</button>');
let tab=q('[data-k=passe]');
let claims=0,unsafe=0,opens=0,mode='bad',day=30;
document.onclick=e=>{
 const {a}=e.target.dataset;
 if(a==='tab'){
   opens++;side.hidden=false;const next=tab.cloneNode(true);tab.replaceWith(next);tab=next;tab.setAttribute('aria-pressed','true');
   p.innerHTML='<div class=pbhd><h2>Passe de Batalha</h2><div class=pbpl><b>Dia '+day+' <small>de 30</small></b><i class=ok>resgate disponível</i></div><div class=pbcta><button data-a=passprem>Liberar Premium</button><button data-a=passback>Pegar</button><button data-a=pbclaim '+(mode==='done'?'disabled':'')+'>'+(mode==='done'?'Resgatado hoje':mode==='bad'?'Comprar prêmio':'Resgatar o dia '+day)+'</button></div></div>';
 }else if(a==='pbclaim')claims++;
 else if(a==='pclose'){side.hidden=true;tab.setAttribute('aria-pressed','false')}
 else unsafe++;
};
const check=(ok,reason)=>{if(!ok)throw Error(reason+JSON.stringify({opens,unsafe,claims,pass:watchBook.pass273}))};
window.time=Date.UTC(2026,11,31,2,45);
const {step273,monitor273,watchCard}=probe;
const t={fight:0,idle:0,manual:0,gap:0,used:0,refills:0,eco:0};
let prev;
for(const [at,kind,pots] of [[0,'fight',20],[2500,'fight',17],[5000,'fight',23],[9000,'idle',23],[12000,'idle',23],[15000,'manual',23],[18000,'manual',23],[40000,'manual',23],[43000,null,null]]){
  const p={at,kind,pots,area:'A',eco:true};step273(t,prev,p);prev=p;
}
if(t.fight!==5000||t.used!==3||t.refills!==1||t.idle!==3000||t.manual!==3000||t.gap!==32000||t.eco!==11000)throw Error(JSON.stringify(t));
const root=q('#gigi-craft-panel').shadowRoot;
if(!root.querySelector('#progress273'))root.append(watchCard());
monitor273();
if(!root.querySelector('#progress273').textContent.includes('DPS'))throw Error('painel');
cfg.manualCamp=true;passTick273();cfg.manualCamp=false;
policy.pending={};passTick273();policy.pending=null;
q('#modal').hidden=false;passTick273();q('#modal').hidden=true;
watchBook.autoPass273=false;passTick273();watchBook.autoPass273=true;
check(opens===0,'respeitar pausa');
passTick273();check(opens===1&&claims===0&&side.hidden,'texto inválido');
mode='ready';time+=121000;passTick273();check(claims===1&&watchBook.pass273.status==='pending','pedido');
time+=11000;passTick273();check(claims===1,'sem duplicar');
mode='done';time+=301000;passTick273();check(watchBook.pass273.status==='done','confirmar');
const prior=opens;passTick273();time=Date.UTC(2026,11,31,2,59,59);passTick273();check(opens===prior,'não reabrir no mesmo dia');
time=Date.UTC(2026,11,31,3,0,16);day=1;mode='ready';passTick273();
check(claims===2&&unsafe===0&&side.hidden,'virada de Brasília');
return {claims,unsafe,opens};
})()`);
assert.equal(result.claims,2);console.log(result);app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
