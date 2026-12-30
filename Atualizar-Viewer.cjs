'use strict';
// Atualiza apenas a cópia da extensão já instalada no perfil local.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
const base=path.join(process.env.APPDATA,'idle-multi-viewer','extensions');
const slug=fs.existsSync(path.join(__dirname,'pasta.json'))?JSON.parse(fs.readFileSync(path.join(__dirname,'pasta.json'),'utf8')).slug:'gigi';
if(!/^[a-z0-9_-]{1,64}$/.test(slug))throw Error('Pasta inválida');
const dir=path.join(base,slug);
const read=file=>fs.readFileSync(path.join(dir,file),'utf8');
const parse=v=>/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v)?v.split('.').reduce((a,n)=>a*100000+Number(n),0):NaN;
function version(src){
 const v=src.match(/^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/m)?.[1];
 if(!Number.isSafeInteger(parse(v)))throw Error('Versão inválida');
 return v;
}
async function github(route){
 const r=await fetch('https://api.github.com/repos/Simpnick/Gigi'+route,{
  redirect:'error',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Gigi-Viewer-Update','Accept':'application/vnd.github+json'}
 });
 if(!r.ok)throw Error('GitHub HTTP '+r.status);
 return r.json();
}
function write(name,data){
 const dest=path.join(dir,name),tmp=dest+'.'+process.pid+'.new';
 fs.writeFileSync(tmp,data,{flag:'wx'});fs.renameSync(tmp,dest);
}
async function update(){
 const registryText=fs.readFileSync(path.join(base,'registry.json'),'utf8');
 if(!JSON.parse(registryText).some(x=>x.slug===slug&&x.name==='Gigi'&&x.enabled===true))throw Error('Extensão removida ou desativada');
 const src=read('viewer.js'),manifest=JSON.parse(read('manifest.json'));
 if(manifest.name!=='Gigi'||manifest.content_scripts?.[0]?.js?.[0]!=='viewer.js')throw Error('Extensão inesperada');
 const start=src.indexOf('// ==UserScript=='),end=src.lastIndexOf('});');
 if(start<1||end<start||!src.slice(0,start).includes('chrome.storage.local.get'))throw Error('Adaptador incompatível');
 const repo=await github('');
 if(repo.id!==1515414458||repo.full_name!=='Simpnick/Gigi')throw Error('Repositório incorreto');
 const file=await github('/contents/Gigi.user.js?ref=main');
 if(file.type!=='file'||file.encoding!=='base64'||file.size>1000000)throw Error('Formato incompatível');
 const bytes=Buffer.from(file.content,'base64');
 const blob=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 if(blob!==file.sha||bytes.length!==file.size)throw Error('Conteúdo incompleto');
 const code=bytes.toString('utf8'),next=version(code),current=version(src);
 const header=code.split('// ==/UserScript==')[0];
 if(!code.startsWith('// ==UserScript==')||!/^\/\/ @name\s+Gigi\s*$/m.test(header)||
 !/^\/\/ @match\s+https:\/\/craftidle\.io\/\*\s*$/m.test(header)||
 [...header.matchAll(/^\/\/ @grant\s+(\S+)/gm)].some(m=>!['GM_getValue','GM_setValue'].includes(m[1])))throw Error('Cabeçalho incompatível');
 if(next===current&&src.slice(start,end).trim().replaceAll('\r','')!==code.trim().replaceAll('\r',''))throw Error('Conteúdo diferente para a mesma versão');
 if(parse(next)<parse(current))throw Error('Versão anterior ignorada');
 if(next!==current){
  const suffix=src.slice(end).replace(/\s/g,'');
  if(suffix!=='});})();')throw Error('Final do adaptador inválido');
  const result=src.slice(0,start)+code.trimEnd()+'\n });\n})();\n';
  if(spawnSync(process.execPath,['--check'],{input:result,windowsHide:true,timeout:10000}).status!==0)throw Error('Sintaxe inválida');
  write('viewer.js.bak',src);
  write('viewer.js',result);
 }
 if(manifest.version!==next)write('manifest.json',JSON.stringify({...manifest,version:next})+'\n');
 const registry=path.join(dir,'..','registry.json'),text=fs.readFileSync(registry,'utf8'),list=JSON.parse(text);
 const item=list.find(x=>x.slug===slug);
 if(item&&item.version!==next&&fs.readFileSync(registry,'utf8')===text){
  item.version=next;write('../registry.json',JSON.stringify(list,null,2));
 }
 return {current,next,blob};
}
update().then(result=>{
 const msg=JSON.stringify({at:new Date().toISOString(),...result});
 fs.writeFileSync(path.join(__dirname,'ultima-verificacao.json'),msg);
 console.log(msg);
}).catch(e=>{console.error(e.message);process.exitCode=1});
