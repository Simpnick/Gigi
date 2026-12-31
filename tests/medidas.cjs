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
const src=fs.readFileSync(path.join(__dirname,'../Gigi.user.js'),'utf8').replace('const mapa = createMapHelper({ state, save: mods.save, notice, clearGame });','const mapa = createMapHelper({ state, save: mods.save, notice, clearGame });window.probe={measureWeapons276,sheetValue276,ecoRate276,cash276,paid276,policy,watch255,state,readEco266,setup(items,squad,hero=215){latest={hero,zone:"Nv 150 · Teste"};state.items=items;party=squad}};');
await run(src+';true');
const result=await run(`(()=>{
const {measureWeapons276,sheetValue276,ecoRate276,cash276,paid276,policy,watch255,state,setup,readEco266}=probe;
const items=[{id:'a',equipped:true,slot:'Arma',power:10}],squad={valid:true,members:[{id:'0',worn:{Arma:{id:'b',power:11}}}]};
setup(items,squad);
q('.side').hidden=false;
q('#panel').innerHTML='<div class=moc><div class=mowho><button data-a=mhsel data-h="-1">Eu</button><button data-a=mhsel data-h="0">Aliado</button></div><div class=moside data-h="-1"><button data-a=tpick data-s=arma data-h="-1">Arma</button></div></div>';
let owner='-1',selected='-1',unsafe=0;
function show(){
 const own=owner===selected;
 q('#mbody').innerHTML='<div class=ficha><div class=fxp data-k=cmp><button data-a=fcmp data-h="-1" class="'+(selected==='-1'?'on':'')+'">Eu</button><button data-a=fcmp data-h="0" class="'+(selected==='0'?'on':'')+'">Aliado</button><div class="cmp fxc"><div class=cmph>'+(own?'Equipado agora':'Comparar')+'</div><table><tr><td>Dano por segundo</td><td>'+(owner==='-1'?'1.234':'1,12 mi')+'</td></tr></table></div></div><button data-a=mclose>Fechar</button><button data-a=equip>Equipar</button></div>';
}
document.onclick=e=>{
 const {a,h}=e.target.dataset;
 if(a==='mhsel'){owner=h;q('.moside').dataset.h=h;q('[data-a=tpick]').dataset.h=h}
 else if(a==='tpick'){q('#modal').hidden=false;q('#mbody').innerHTML='<button class=icard data-a=ficha data-id="'+(h==='-1'?'a':'b')+'">Abrir</button><button data-a=mclose>Fechar</button>'}
 else if(a==='ficha')show();
 else if(a==='fcmp'){selected=h;show()}
 else if(a==='mclose')q('#modal').hidden=true;
 else unsafe++;
};
measureWeapons276(items,squad);
const value=sheetValue276(time);
setup(items,squad,216);
const changed=sheetValue276(time);
q('#panel').insertAdjacentHTML('afterend','<div id=ecoBody><div class=ecog><div class=ecos><div><span>XP por hora</span><b>3,27 mi</b></div><div><span>Ouro por hora</span><b>899 mil</b></div><div><span>Blocos por minuto</span><b>109,5</b></div></div></div></div>');
const forecast=readEco266().forecast;
policy.lastBuy=watch255.start+1;policy.pending=null;
paid276({paid276:2400});
const net=cash276(watch255.start+120000,{sec:120,span:1},550000);
const reset=cash276(watch255.start+320000,{sec:100,span:1},550000);
return {value,changed,owner,selected,unsafe,closed:q('#modal').hidden,forecast,net,reset};
})()`);
console.log(result);
assert.equal(result.value,1121234);
assert.equal(result.changed,null);
assert.equal(result.owner,'-1');assert.equal(result.selected,'-1');
assert.equal(result.unsafe,0);assert(result.closed);
assert.equal(result.forecast.xp,3270000);assert.equal(result.forecast.gold,899000);
assert.equal(result.forecast.blocksMinute,109.5);
assert.equal(result.net,478000);assert.equal(result.reset,null);
app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
