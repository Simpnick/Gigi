'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const ext=path.join(process.env.APPDATA,'idle-multi-viewer');
const base=path.join(ext,'extensions');
const tools=path.join(process.env.LOCALAPPDATA,'Gigi','Atualizador');
const pkg=path.join(__dirname,'..','Gigi');
const json=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
function write(f,data){
 const tmp=f+'.'+process.pid+'.tmp';
 fs.writeFileSync(tmp,JSON.stringify(data,null,2),{flag:'wx'});
 fs.renameSync(tmp,f);
}
function command(exe,args){
 const p=spawnSync(exe,args,{windowsHide:true,stdio:'inherit',timeout:90000});
 if(p.status!==0)throw Error('Falha ao executar '+path.basename(exe));
}
function install(){
 if(!fs.existsSync(path.join(ext,'config.json')))throw Error('Abra o Idle Multi-Viewer pelo menos uma vez e saia completamente.');
 if(['instance.lock','control-bridge.json'].some(n=>fs.existsSync(path.join(ext,n))))throw Error('Use Sair completamente no icone do Viewer e tente novamente.');
 const registry=path.join(base,'registry.json'),records=fs.existsSync(registry)?json(registry):[];
 if(!Array.isArray(records))throw Error('Registro de extensoes invalido.');
 const found=records.filter(x=>x.name==='Gigi');
 if(found.length>1)throw Error('Ha varias copias da Gigi. Mantenha apenas uma no Viewer.');
 const item=found[0],slug=item?item.slug:'gigi';
 if(!/^[a-z0-9_-]{1,64}$/.test(slug))throw Error('Nome de pasta inesperado.');
 const dir=path.join(base,slug),manifest=path.join(dir,'manifest.json');
 const m=json(path.join(pkg,'manifest.json'));
 if(m.name!=='Gigi'||m.content_scripts[0].js[0]!=='viewer.js')throw Error('Pacote incorreto.');
 const source=path.join(pkg,'viewer.js');
 command(process.execPath,['--check',source]);
 if(item){
  if(fs.lstatSync(dir).isSymbolicLink()||json(manifest).name!=='Gigi'||!fs.readFileSync(path.join(dir,'viewer.js'),'utf8').includes('chrome.storage.local.get'))throw Error('A copia existente nao e compativel.');
  item.enabled=true;
 }else{
  if(fs.existsSync(dir)||records.some(x=>x.slug===slug))throw Error('A pasta gigi ja esta em uso.');
  fs.mkdirSync(dir,{recursive:true});
  fs.copyFileSync(source,path.join(dir,'viewer.js'));
  write(manifest,m);
  records.push({slug,name:m.name,version:m.version,description:m.description,enabled:true,popupPath:null,unsupportedApis:[]});
 }
 if(fs.existsSync(registry))fs.copyFileSync(registry,registry+'.gigi.bak');
 write(registry,records);
 fs.mkdirSync(tools,{recursive:true});
 for(const n of ['node.exe','LICENSE-Node.txt','Atualizar-Viewer.cjs']){
  const file=path.join(tools,n);
  if(!fs.existsSync(file)||!fs.readFileSync(file).equals(fs.readFileSync(path.join(__dirname,n))))
    fs.copyFileSync(path.join(__dirname,n),file);
 }
 write(path.join(tools,'pasta.json'),{slug});
 console.log('Extensao instalada na pasta '+slug+'.');
}
const schedule=String.raw`
$ErrorActionPreference='Stop'
$dir=Join-Path $env:LOCALAPPDATA 'Gigi\Atualizador'
$exe=Join-Path $dir 'node.exe'
$script=Join-Path $dir 'Atualizar-Viewer.cjs'
$name='Gigi-Viewer-Atualizar'
$old=Get-ScheduledTask -TaskName $name -TaskPath '\' -ErrorAction SilentlyContinue
if($old -and (@($old.Actions).Count -ne 1 -or $old.Actions[0].Execute -ne $exe -or $old.Actions[0].Arguments -ne ([string][char]34+$script+[char]34))){throw 'Ja existe uma tarefa com esse nome. A tarefa original foi preservada.'}
$action=New-ScheduledTaskAction -Execute $exe -Argument ([string][char]34+$script+[char]34) -WorkingDirectory $dir
$trigger=New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(30) -RepetitionInterval (New-TimeSpan -Minutes 30)
$settings=New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 2) -StartWhenAvailable -MultipleInstances IgnoreNew
$principal=New-ScheduledTaskPrincipal -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $name -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Verifica novas versoes da Gigi em Simpnick/Gigi.' -Force | Out-Null
`;
if(require.main===module){
 try{
  install();
  command(path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),['-NoProfile','-NonInteractive','-Command',schedule]);
  console.log('Atualizacao automatica ativada. Verificando o GitHub...');
  const check=spawnSync(path.join(tools,'node.exe'),[path.join(tools,'Atualizar-Viewer.cjs')],{stdio:'inherit',timeout:60000});
  if(check.status!==0)console.log('A primeira consulta falhou. O Windows tentara novamente em 30 minutos.');
 }catch(e){console.error(e.message);process.exitCode=1}
}
module.exports={install,schedule};
