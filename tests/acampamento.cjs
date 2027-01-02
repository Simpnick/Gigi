const {app,session,BrowserWindow}=require('electron'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
app.setPath('userData',fs.mkdtempSync(path.join(require('os').tmpdir(),'camp294-')));
app.whenReady().then(async()=>{
const s=session.fromPartition('persist:case265');
s.protocol.handle('https',()=>new Response(`<html><meta charset="utf-8"><body>
<div class="prof"><div id="rWho"><b title="Teste">Teste</b></div><span class="lvn">188</span></div>
<button class="tab" data-k="heroi">Herói</button><button class="tab" data-k="mapa">Mapa</button>
<div id="hud"><button data-a="why">Por que parei?</button><div class="tl"><b>Acampamento</b><span>Escolha uma área no Mapa</span></div></div>
<div id="hpw">Sapquinha 31.407 / 31.406 Poções: 55</div><div id="rFight">Combate parado</div>
<div class="side" hidden><button data-a="pclose">x</button><div id="panel"></div></div>
<div id="modal" hidden><div id="mbody"></div></div>
<script>
window.hunts=[];const q=x=>document.querySelector(x);
document.onclick=e=>{
const a=e.target.dataset.a;
if(e.target.dataset.k==='mapa'){q('.side').hidden=false;q('#panel').innerHTML='<button data-a=wpart data-i=1 data-s=2>A</button>'}
if(a==='wpart'){q('#modal').hidden=false;q('#mbody').innerHTML='<button data-a=mclose>x</button><div>Nv 125 · risco alto <button data-a=whunt data-r=1 data-i=7>Caçar</button></div><div>Nv 110 · risco baixo <button data-a=whunt data-r=1 data-i=6>Caçar</button></div>'}
if(a==='mclose')q('#modal').hidden=true;
if(a==='pclose')q('.side').hidden=true;
if(a==='whunt'){hunts.push(e.target.dataset.i);q('#hud .tl').innerHTML='<b>Golem</b><span>Nv 110 · Bosque Sombrio</span>';q('#rFight').textContent='Combate lutando'}
};
</script></body></html>`,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
const w=new BrowserWindow({show:false,webPreferences:{session:s,backgroundThrottling:false}});
await w.loadURL('https://craftidle.io/');
const run=x=>w.webContents.executeJavaScript(x);
await run("window.clickHandlers=[];const add=document.addEventListener.bind(document);document.addEventListener=(type,fn,opts)=>{if(type==='click'&&String(fn).includes('clearCampPause2100'))clickHandlers.push(fn);add(type,fn,opts)};window.GM_getValue=()=>'';window.GM_setValue=()=>{};window.time=Date.now();Date.now=()=>time;true");
const src=fs.readFileSync(path.join(__dirname,'../Gigi.user.js'),'utf8').replace('const mapa = createMapHelper({ state, save: mods.save, notice, clearGame });','const mapa = createMapHelper({ state, save: mods.save, notice, clearGame });window.probe={cfg:state.mapAdvance,rescue:mapa.rescue,policy,priorityHeal};');
await run(src+';true');
const result=await run(`(()=>{
const {cfg,rescue,policy,priorityHeal}=probe;cfg.enabled=true;cfg.rescue=true;cfg.lastHunt=125;const step=()=>{time+=6000;rescue()};
cfg.manualCamp=true;cfg.manualAt=time;cfg.until=time+600000;cfg.message='Rota manual preservada.';
const bar=document.querySelector('#hpw');const full=bar.textContent;
bar.textContent=full.replace('55','0');step();step();if(hunts.length)throw Error('sem poção');if(cfg.manualCamp||cfg.until>time)throw Error('pausa antiga não removida');
const camp=document.createElement('button');camp.dataset.a='camp';
if(clickHandlers.length!==1)throw Error('listener de acampamento');
clickHandlers[0]({isTrusted:true,target:camp});
if(cfg.manualCamp||cfg.until>time)throw Error('novo clique reativou a pausa');
bar.textContent=full.replace('31.407','25.000');step();step();if(hunts.length)throw Error('vida');
bar.textContent=full;policy.pending={name:'Poção Média',initialHud:55};policy.lastBuy=time-65000;
step();if(hunts.length)throw Error('compra em andamento');
policy.buy=true;priorityHeal();if(policy.pending)throw Error('pendência vencida');
for(let i=0;i<5;i++){time+=1000;rescue()}if(cfg.until>time)throw Error('espera após retorno');return [hunts,cfg.rescueMessage,cfg.retreatState,cfg.lastHunt];
})()`);
console.log(JSON.stringify(result));assert.deepEqual(result[0],['6']);assert.equal(result[3],110);app.exit(0)
}).catch(e=>{console.error(e);app.exit(1)})
