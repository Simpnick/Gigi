// ==UserScript==
// @name         Gigi
// @namespace    local.gigi
// @version      2.9.9
// @description  Build adaptativa, catálogo local, banca e oficina por personagem
// @match        https://craftidle.io/*
// @sandbox      DOM
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/Simpnick/Gigi/main/Gigi.user.js
// @downloadURL  https://raw.githubusercontent.com/Simpnick/Gigi/main/Gigi.user.js
// ==/UserScript==
(() => {
  'use strict';
  if (document.getElementById('gigi-craft-panel')) return;

  function activeName() {
    const who = document.querySelector('.prof #rWho');
    const name =
      who?.querySelector('b[title]')?.title ||
      who?.querySelector('.nt')?.textContent ||
      who?.querySelector('b')?.textContent;
    return name?.trim() || '';
  }
  let mounted = '',
    lifecycle;
  function bindProfile() {
    const name = activeName();
    if (name === mounted && (!name || document.getElementById('gigi-craft-panel'))) return;
    lifecycle?.abort();
    document.getElementById('gigi-craft-panel')?.remove();
    document.querySelector('.gigi-sug')?.remove();
    mounted = name;
    if (!name) return;
    lifecycle = new AbortController();
    mount(name, lifecycle.signal);
  }
  bindProfile();
  setInterval(bindProfile, 500);

  function mount(account, signal) {
    const host = document.createElement('aside');
    host.id = 'gigi-craft-panel';
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML =
      '<style>:host{all:initial;position:fixed;bottom:12px;right:12px;z-index:2147483646;' +
      'container-type:inline-size;width:min(510px,96vw);pointer-events:none} ' +
      '.sheet{pointer-events:auto;overflow:auto;overscroll-behavior:contain;height:min(780px,82vh);' +
      'border-radius:16px;border:1px solid #35566b;box-shadow:0 10px 45px #0009;padding:15px!important}' +
      ' .sheet[hidden]{display:none} #toggle{pointer-events:auto;display:block;margin:6px 0 0 auto;' +
      'font:bold 14px Segoe UI;padding:10px 16px}*{box-sizing:border-box;min-width:0}' +
      '.sheet{background:#0c141e;color:#e9f1fb;max-width:1060px;margin:auto;' +
      "padding:clamp(12px,3vw,30px);font:15px/1.5 'Segoe UI',sans-serif}h1,h2,h3,p{margin:0 0 10px}" +
      'h1{font-size:23px;line-height:1.15;margin:0}h2{font-size:21px}h3{font-size:17px}' +
      'small,.good,summary{color:#80e5bd}small{font:bold 11px monospace;letter-spacing:1px}' +
      'nav,.row{display:flex;align-items:center;flex-wrap:wrap;gap:9px}nav{margin:22px 0;gap:5px;' +
      'border-bottom:1px solid #344256;padding-bottom:13px}button,input,select{background:#111e2d;' +
      'color:inherit;border:1px solid #3b5068;border-radius:8px;padding:9px;font:inherit;' +
      'max-width:100%}button,summary{cursor:pointer;font-weight:600}button:hover{border-color:#80e5bd}' +
      'button.primary,nav button.on{background:#83e8bb;color:#092522;border-color:transparent}nav ' +
      'button{font-size:14px}button:disabled{opacity:.55}label{display:block;color:#c6d5e5;' +
      'font-size:14px}input:not([type=checkbox]),select{width:100%;display:block;margin-top:4px;' +
      'color:white}input[type=checkbox]{accent-color:#67dfb6}.grid{display:grid;' +
      'grid-template-columns:repeat(auto-fit,minmax(min(155px,100%),1fr));gap:12px}' +
      '.card,details{background:#152233;border:1px solid #283c51;border-radius:13px;padding:16px;' +
      'margin-bottom:12px;overflow-wrap:anywhere}.card .card{background:#101c29}' +
      '.card>.row,.card>.grid,details p{margin-top:12px}.muted,footer{color:#a9bdd1;font-size:14px}' +
      '.warn{color:#ffcb79}footer{margin:25px 0;font-size:12px}strong.metric{font-size:24px;' +
      'display:block;font-variant-numeric:tabular-nums}table{width:100%;border-collapse:collapse;' +
      'font-size:14px}td,th{padding:7px;border-bottom:1px solid #314458;text-align:left}' +
      'main{overflow-wrap:anywhere}li{margin-bottom:7px}.accent{border-left:4px solid #80e5bd}header ' +
      '.row{gap:14px}summary{padding:3px} @container (max-width:550px){.card,details{padding:12px}nav ' +
      'button{padding:7px}td,th{padding:4px;font-size:12px}' +
      '.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}\r\n</style><div class="sheet" hidden>' +
      '<header><div class="row"><svg width="42" height="42" viewBox="0 0 40 40" aria-hidden="true">' +
      '<path fill="#83e8bb" d="M20 0 38 10V30L20 40 2 30V10Z"/><path fill="#135b53" d="M20 20 38 ' +
      '10V30L20 40Z"/><path fill="#2a9782" d="M20 20 2 10V30L20 40Z"/><path fill="#101c27" d="M9 12 20 ' +
      '6 31 12 20 18Z"/></svg><div><small>ASSISTENTE LOCAL</small><h1>Assistente da Gigi' +
      '</h1></div></div><nav></nav></header>\n<main></main><footer>Gigi 2.9.9 · Dados salvos neste navegador</footer>\n</div><button id="toggle" ' +
      'class="primary">◆ Gigi</button>';
    const sheet = shadow.querySelector('.sheet'),
      toggle = shadow.querySelector('#toggle');
    for (const ev of ['keydown', 'keyup', 'keypress', 'click', 'pointerdown', 'pointerup', 'wheel'])
      shadow.addEventListener(ev, (e) => e.stopPropagation());
    document.documentElement.append(host);

    const num = (t) => Number(t.replace(/\./g, ''));
    // A cache pertence à sessão do personagem. Cada bloco depende só dos campos lidos.
    function read(cache=new Map(),dirty=[]){
      const q=s=>document.querySelector(s),txt=s=>q(s)?.textContent.trim()||'';
      if(!q('.tab[data-k=heroi]'))return null;
      const data={time:Date.now()};
      function block(k,key,parse){
        let row=cache.get(k);
        if(!row||row.key!==key){
          row={key,value:parse()};cache.set(k,row);dirty.push(k);
        }
        Object.assign(data,row.value);
      }
      const sess=[...document.querySelectorAll('#cSess .kv > *')].map(e=>e.textContent.trim());
      const lines=sess.length?sess:txt('#cSess').split('\n').map(s=>s.trim());
      block('Ritmo',lines.join('\n'),()=>{
        const rates={};
        for(const [k,label] of Object.entries({xp:'XP/h',gold:'Ouro/h',kills:'Abates/h',blocks:'Blocos/h',deaths:'Mortes'})){
          const i=lines.indexOf(label);
          const m=i<0?null:lines[i+1]?.match(/^([\d.]+(?:,\d+)?)\s*(mil|mi|bi)?$/i);
          if(m)rates[k]=Math.round(Number(m[1].replace(/\./g,'').replace(',','.'))*({mil:1e3,mi:1e6,bi:1e9}[m[2]?.toLowerCase()]||1));
        }
        return rates;
      });
      const bars=q('#rBars')||q('.prof'),progress=bars?.textContent||'';
      const levels=[...document.querySelectorAll('.prof .lvn')].map(e=>e.textContent);
      block('Nível',[progress,...levels].join('|'),()=>{
        const xp=progress.match(/%\s*([\d.]+)\s*\/\s*([\d.]+) XP/);
        return {hero:levels[0]?num(levels[0]):undefined,mine:levels[1]?num(levels[1]):undefined,left:xp?num(xp[2])-num(xp[1]):undefined};
      });
      const place=txt('#rFight .ar small')||txt('#hud .tl span'),layer=txt('#mhud .tl b');
      block('Área',place+'|'+layer,()=>({zone:place.match(/Nv\.?\s*[\d.]+\s*·\s*.+/)?.[0],layer:layer.match(/Mina · (.+)/)?.[1]}));
      const hp=txt('#hpw .hp')||txt('#hpw');
      block('Poções',hp,()=>{const m=hp.match(/Poções:\s*([\d.]+)/);return m?{pots:num(m[1])}:{}});
      const tab=q('.tab[aria-pressed=true]')?.dataset.k;
      const panel=tab==='heroi'?q('#panel')?.innerText||'':tab==='fornalha'?txt('#panel .fz-coal b'):'';
      block('Ficha',tab+'|'+panel,()=>{
        if(tab==='fornalha'&&panel)return {coal:num(panel)};
        if(tab!=='heroi'||!panel.includes('Poder do herói'))return {};
        const out={};
        for(const [key,re] of [['hero',/Nível\n([\d.]+)/],['mine',/Mineração ([\d.]+)/],['left',/Faltam ([\d.]+) XP/]]){
          const match=panel.match(re);if(match)out[key]=num(match[1]);
        }
        out.gear=[...document.querySelectorAll('#panel [title],#panel [aria-label]')]
          .map(b=>(b.title||b.ariaLabel||'').match(/^(.{2,55}) · N (\d+,\d+)$/)).filter(Boolean)
          .map(m=>[m[1],Number(m[2].replace(',','.'))]).slice(0,7);
        return out;
      });
      return data;
    }

    function partyPicker(panel, action) {
      const seat = () => panel.querySelector('.moside[data-h]')?.dataset.h;
      const original = seat();
      function select(id) {
        if(seat() !== id) panel.querySelector('.mowho [data-a=mhsel][data-h="'+id+'"]')?.click();
        return seat()===id;
      }
      if(!/^(?:-1|0|1|2)$/.test(original||''))return null;
      try{return action(select)}finally{select(original)}
    }
    function partyRead(panel) {
      const modal=document.querySelector('#modal');
      const members=[...panel.querySelectorAll('.mowho [data-a=mhsel]')];
      const count=members.length;
      const slots={arma:'Arma',picareta:'Picareta',capacete:'Capacete',peitoral:'Peitoral',calcas:'Calças',botas:'Botas',amuleto:'Amuleto'};
      const lines=[...document.querySelectorAll('#fpan .frow select[data-ch=fslot]')];
      const result={valid:false, members:[]};
      const roster=members.map(b=>({id:b.dataset.h,name:b.textContent.trim()}));
      if(count<2){
        result.valid=!!panel.querySelector('.moside[data-h="-1"]')&&!lines.some(e=>Number(e.value.split(':')[1])>0);
        return result;
      }
      if(count>4||roster[0].id!=='-1'||new Set(roster.map(m=>m.id)).size!==count)return result;
      return partyPicker(panel,select=>{
        for(const person of roster.slice(1)){
          const id=person.id;
          if(!/^[012]$/.test(id)||!person.name||!select(id))return result;
          const field=lines.find(e=>e.value.split(':')[1]===String(+id+1));
          person.line=field?.closest('.frow')?.querySelector('.frl b')?.textContent.trim()||'';
          person.worn={};person.options={};result.members.push(person);
          for(const [k,slot] of Object.entries(slots)){
            const b=panel.querySelector('[data-a=tpick][data-h="'+id+'"][data-s="'+k+'"]');
            if(!b?.offsetWidth||b.disabled||modal.offsetWidth)return result;
            b.click();
            const box=document.querySelector('#mbody');
            try{
              if(!modal.offsetWidth||!box?.querySelector('[data-a=mclose]')||
                box.querySelector('h2 .nt')?.textContent.trim()!==person.name)return result;
              box.querySelector('[data-a=tpmore]')?.click();
              const read=e=>{const text=e.innerText;return {id:e.dataset.id,name:text.split('\n')[0].trim(),power:Number(text.match(/⚔\s*([\d.]+)/)?.[1]?.replace(/\./g,'')),star:text.includes('★'),special:/Brilhante|Relíquia|Forja (IV|V)\b|★|\+\d/.test(text)}};
              const current=box.querySelector('.icard[data-a=ficha]');
              if(!current&&!b.classList.contains('em'))return result;
              person.worn[slot]=current?read(current):null;
              if(current&&(!person.worn[slot].id||!Number.isFinite(person.worn[slot].power)))return result;
              person.options[slot]=[...box.querySelectorAll('button.icard[data-a=tpickdo]:not(:disabled)')].map(read);
            }finally{box?.querySelector('[data-a=mclose]')?.click()}
          }
        }
        result.valid=true;
        return result;
      })||result;
    }

    function scanBag(fillCatalog) {
      const one = (s) => document.querySelector(s),
        tab = one('.tab[data-a=tab][data-k=mochila]'),
        modal = one('#modal');
      if (
        !tab ||
        !modal ||
        modal.offsetWidth ||
        one('.tab[aria-pressed=true]') ||
        one('.side')?.offsetWidth ||
        one('dialog[open]') ||
        document.activeElement?.matches('input,textarea,select,[contenteditable=true]')
      )
        return;
      const panel = one('#panel'),
        sub = (k) => panel.querySelector('[data-a=sub][data-g=moc][data-k=' + k + ']');
      if (!panel) return;
      let orig,
        opened = false,
        items = [],
        materials = {},
        consumables = {},
        count;
      const number = (t) => Number(t.replace(/\./g, ''));
      let squad,originalSeat;const before = document.activeElement;
      try {
        tab.click();
        opened = true;
        const active = panel.querySelector('[data-a=sub][data-g=moc][aria-pressed=true]');
        if (!active || !sub('eq')) return;
        orig = active.dataset.k;
        if (!['mat', 'eq', 'rar', 'bst', 'baus', 'altar'].includes(orig)) return;
        if (orig !== 'eq') sub('eq').click();
        originalSeat=panel.querySelector('.moside[data-h]')?.dataset.h;
        squad=partyRead(panel);
        if(originalSeat&&originalSeat!=='-1')panel.querySelector('.mowho [data-a=mhsel][data-h="-1"]')?.click();
        count = Number(sub('eq').textContent.match(/\((\d+)\)/)?.[1]);
        const grid = [...panel.querySelectorAll('.msl[data-a=ficha]')].map((b) => ({
          id: b.dataset.id,
          title: b.title,
        }));
        let emptyPick260=false;
        for (const [s, slot] of Object.entries({
          arma: 'Arma',
          picareta: 'Picareta',
          capacete: 'Capacete',
          peitoral: 'Peitoral',
          calcas: 'Calças',
          botas: 'Botas',
          amuleto: 'Amuleto',
        })) {
          const b = panel.querySelector('[data-a=tpick][data-h="-1"][data-s=' + s + ']');
          if (!b || modal.offsetWidth) return;
          b.click();
          const box = one('#mbody'),
            close = box?.querySelector('[data-a=mclose]');
          if (!close) return;
          const heading = box.querySelector('h2')?.textContent;
          try {
            box.querySelector('[data-a=tpmore]')?.click();
            const vacant=b.classList.contains('em')&&!box.querySelector('.icard[data-a=ficha]')&&
              box.querySelector('h2 .nt')?.textContent.trim()===activeName();
            if(slot==='Picareta')emptyPick260=vacant;
            for (const el of box.querySelectorAll('.icard[data-id]')) {
              const txt = el.innerText,
                id = el.dataset.id,
                name = txt.split('\n')[0].trim(),
                power = txt.match(/⚔\s*([\d.]+)/),
                grade = txt.match(/\bN\s*(\d+,\d+)/);
              if (!name || !id || !power || items.some((i) => i.id === id)) continue;
              items.push({
                id,
                name,
                slot,
                material: name.split(' de ').pop(),
                equipped: el.dataset.a === 'ficha',
                usablePick260:slot==="Picareta"&&el.matches("button[data-a=tpickdo]:not(:disabled)"),
                firstFit:vacant&&el.matches('button[data-a=tpickdo]:not(:disabled)'),
                quality: txt.match(/\bQ\s+([\d,]+)/)?.[1],
                roll: txt.match(/\bIV\s+([\d·]+)/)?.[1],
                forge: txt.match(/Forja [IVX]+/)?.[0],

                power: number(power[1]),
                grade: grade ? Number(grade[1].replace(',', '.')) : null,
                shiny268: /Brilhante|✨/.test(txt), relic268: /Relíquia/.test(txt),
                rare: /Brilhante|Relíquia|Forja (IV|V)\b|★|\+\d/.test(txt),
              });
            }
          } finally {
            // Ver todos recria o conteúdo da ficha, inclusive o botão Voltar.
            if (close.isConnected) close.click();
            else if (heading && box.querySelector('h2')?.textContent === heading)
              box.querySelector('button[data-a=mclose]')?.click();
          }
        }
        for (const g of grid)
          if (!items.some((t) => t.id === g.id)) {
            const m = g.title.match(/^(.+?) · N (\d+,\d+)$/);
            if (m)
              items.push({
                id: g.id,
                name: m[1],
                grade: Number(m[2].replace(',', '.')),
                material: m[1].split(' de ').pop(),
                slot:
                  ['Picareta', 'Capacete', 'Peitoral', 'Calças', 'Botas', 'Amuleto'].find((s) =>
                    m[1].startsWith(s),
                  ) || 'Arma',
                locked: true,
              });
          }
        if (Number.isInteger(count) && items.filter((t) => !t.equipped).length === count)
          fillCatalog(items,squad);
        sub('mat')?.click();
        for (const line of panel.innerText.split('\n')) {
          const m = line.match(/^\s*([^\t]+)\t([\d.]+)\t[\d.]+\t/);
          if (m) materials[m[1].trim()] = number(m[2]);
        }
        sub('rar')?.click();
        for (const line of panel.innerText.split('\n')) {
          const m = line.match(/^(.{1,65}) ×([\d.]+)$/);
          if (m) consumables[m[1]] = number(m[2]);
        }
        if (!Number.isFinite(count) || items.filter((i) => !i.equipped).length !== count) return;
        return { items, materials, consumables, count, squad, emptyPick260 };
      } finally {
        if (
          orig &&
          ['mat', 'eq', 'rar', 'bst', 'baus', 'altar'].includes(orig) &&
          sub(orig)?.getAttribute('aria-pressed') === 'false'
        )
          sub(orig).click();
        if(originalSeat&&originalSeat!=='-1')panel.querySelector('.mowho [data-a=mhsel][data-h="'+originalSeat+'"]')?.click();
        if (opened && panel.querySelector('.moc') && panel.offsetWidth)
          one('.side [data-a=pclose]')?.click();
        if (
          before &&
          before !== document.body &&
          before.isConnected &&
          before !== document.activeElement
        )
          before.focus({ preventScroll: true });
      }
    }

    function dockGigi(host) {
      const shadow = host.shadowRoot,
        sheet = shadow.querySelector('.sheet'),
        toggle = shadow.querySelector('#toggle');
      const style = document.createElement('style');
      style.textContent = `
 :host{position:fixed!important;right:auto!important;bottom:auto!important;display:flex;flex-direction:column;gap:5px;z-index:15!important}
 #toggle{order:-1;margin:0;width:100%;max-width:100%;box-sizing:border-box;white-space:normal;font: bold 13px/1.25 CIDig,"Pixelify Sans",monospace;text-align:center;min-height:38px;padding:7px 4px;box-shadow:inset 3px 3px #ffffff24,inset -3px -3px #0006,0 2px 0 #0008}
 .sheet{width:100%;margin:0;height:auto;max-height:calc(100dvh - var(--docktop) - 60px)}
 :host([data-expanded]) #toggle{width:auto;align-self:flex-end;padding:6px 14px}
 `;
      shadow.append(style);
      let key = '';
      function place() {
        if (!host.isConnected) {
          clearInterval(interval);
          watch.disconnect();
          window.removeEventListener('resize', place);
          return;
        }
        const rail = document.querySelector('.rail'),
          r = rail?.getBoundingClientRect();
        const cards = rail
          ? [...rail.children]
              .map((b) => b.getBoundingClientRect())
              .filter((b) => b.height > 0 && b.width > 0)
          : [];
        const top = Math.max(
          6,
          Math.ceil(document.querySelector('header.top')?.getBoundingClientRect().bottom || 0) + 8,
        );
        const wide =
          r && r.width >= 180 && r.width < innerWidth * 0.55 && r.left >= 0 && cards.length;
        const below = wide ? Math.ceil(Math.max(...cards.map((b) => b.bottom))) + 8 : top;
        const expanded = !sheet.hidden;
        let x = wide ? Math.round(r.left) : 8,
          y = expanded ? top : below,
          w = expanded
            ? Math.min(510, innerWidth - 16)
            : wide
              ? Math.round(r.width)
              : Math.min(290, innerWidth - 16);
        if (!expanded && y + toggle.offsetHeight + 112 > innerHeight - 10) y = top;
        const visible = !(
          document.querySelector('#modal')?.offsetWidth ||
          document.querySelector('.side')?.offsetWidth
        );
        const k = [x, y, w, visible, expanded].join(',');
        if (key === k) return;
        key = k;
        host.toggleAttribute('data-expanded', expanded);
        Object.assign(host.style, {
          left: x + 'px',
          top: y + 'px',
          width: w + 'px',
          visibility: visible ? 'visible' : 'hidden',
        });
        host.style.setProperty('--docktop', y + 'px');
      }
      const watch = new MutationObserver(place);
      watch.observe(sheet, { attributes: true, attributeFilter: ['hidden'] });
      const interval = setInterval(place, 350);
      window.addEventListener('resize', place);
      place();
    }

    dockGigi(host);
    const mods = {};
    host.dataset.version = '2.9.9';
    const skin = document.createElement('style');
    skin.textContent = `
.sheet{background:#1b1815;color:white;border:3px solid #000;border-radius:0;box-shadow:inset 0 0 0 2px #5e5a54,4px 4px #0008;font:15px/1.4 CIDig,"Pixelify Sans",ui-monospace,"Courier New",monospace}
.sheet header svg{display:none}.sheet h1{color:#ffda71;font-size:20px}
nav{margin:10px 0;border-color:#615447}.card,details,.card .card{background:#2b2926;border-radius:0;border:3px solid #1a1410;box-shadow:inset 3px 3px #121110,inset -3px -3px #6e6961;padding:12px}
button,input,select,#toggle{font:inherit;box-shadow:inset 3px 3px #ffffff24,inset -3px -3px #0005;background:#625344;border:2px solid #100e0c;color:white;border-radius:0}
button.primary,nav button.on,#toggle{background:#4a732f;color:#fff;border:2px solid #17130f;text-shadow:1px 2px #19200e}
#toggle{font: bold 14px CIDig,"Pixelify Sans",monospace;padding:8px;max-width:90%}
small,.good,summary{color:#afe478}.warn,#import{color:#ffda71}.muted,footer,label{color:#d4cab6}input,select{background:#191614}th,td{border-color:#766550}
`;
    shadow.append(skin);

    (() => {
      'use strict';
      const mats =
        'Madeira Pedra Cobre Ferro Ouro Diamante Esmeralda Obsidiana Ametista Rubi Abissal Celestial Primordial'.split(
          ' ',
        );
      const levels = [1, 5, 15, 40, 80, 200, 500, 1000, 2500, 6000, 15000, 40000, 100000];
      const time = [0, 0, 3, 4, 6, 9, 13, 18, 25, 34, 45, 60, 80];
      const value = [0, 0, 10, 25, 60, 150, 400, 1000, 2500, 6500, 16000, 40000, 100000];
      const layers = [
        'Superfície',
        'Rocha Rasa',
        'Veios de Ferro',
        'Galerias de Ouro',
        'Gruta Cristalina',
        'Veio Esmeraldino',
        'Basalto Negro',
        'Geodo Violeta',
        'Coração Rubro',
        'Fossa Abissal',
        'Fenda Celeste',
        'Núcleo Primordial',
      ];
      const unlock = [1, 10, 25, 60, 150, 400, 900, 2200, 5000, 12000, 30000, 75000];
      const pieces = [
        'Espada',
        'Machado',
        'Maça',
        'Lança',
        'Arco',
        'Grimório',
        'Picareta',
        'Capacete',
        'Peitoral',
        'Calças',
        'Botas',
        'Amuleto',
      ];
      const flux = ['Nenhum', 'Bronze', 'Prata', 'Ouro', 'Estelar'];
      const fmt = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
      const pos = (x, max = 1e10) => Math.min(max, Math.max(0, Math.trunc(Number(x) || 0)));
      const missing = (a, b) => Math.max(0, a - b);
      const dur = (s) =>
        [
          Math.floor(s / 86400) + 'd',
          (Math.floor(s / 3600) % 24) + 'h',
          (Math.floor(s / 60) % 60) + 'min',
          (s % 60) + 's',
        ]
          .filter((t) => !t.startsWith('0'))
          .join(' ') || '0s';
      const modes = { forge: 'Forja', smelt: 'Fornalha', refine: 'Refino' };
      const fields = { furnaces: 3, failures: 5, from: 10000, to: 10000, tries: 100000 };
      const min = (k) => (['furnaces', 'to', 'tries', 'amount', 'need'].includes(k) ? 1 : 0);
      function priority(state) {
        const pick = (state.items || []).find((i) => i.equipped && i.slot === 'Picareta');
        const rank = mats.findIndex(
          (m) => m === pick?.material || pick?.name?.endsWith(' de ' + m),
        );
        const n = pos(state.mine);
        const best = unlock.reduce((p, x, i) => (n >= x ? i : p), 0),
          need = Math.max(0, best - 1);
        if (rank < 0)
          return (
            'No nível ' +
            fmt(n) +
            ' de mineração, confira a picareta antes de trocar de camada. ' +
            layers[best] +
            ' pede pelo menos ' +
            mats[need] +
            '.'
          );
        if (rank < need)
          return (
            'Priorize a Picareta de ' +
            mats[need] +
            '. Você já tem nível de mineração para ' +
            layers[best] +
            ', mas a de ' +
            mats[rank] +
            ' ainda não libera essa camada. Confira a receita na Forja.'
          );
        return (
          'Com a Picareta de ' +
          mats[rank] +
          ', você já pode testar ' +
          layers[best] +
          '. Compare o minério útil por hora antes de mudar em definitivo.'
        );
      }
      mods.oficina = (root, state) => {
        const s = (state.oficina = Object.assign(
          {
            mode: 'forge',
            mat: 2,
            piece: 0,
            coal: 6200,
            planks: 467,
            gold: 731000,
            furnaces: 1,
            tries: 1,
            failures: 0,
            flux: 0,
            from: 0,
            to: 1,
            stock: {},
            recipes: {},
            held: [0, 3, 0, 0, 0],
          },
          state.oficina || {},
        ));
        if (!Object.hasOwn(modes, s.mode)) s.mode = 'forge';
        s.mat = pos(s.mat, 12);
        s.piece = pos(s.piece, 11);
        s.flux = pos(s.flux, 4);
        function render() {
          const forge = s.mode === 'forge',
            refine = s.mode === 'refine';
          if (!forge && s.mat < 2) s.mat = 2;
          const m = s.mat,
            c = s.flux,
            metal = m >= 2,
            material = m === 0 && s.piece >= 7 && s.piece <= 10 ? 'Couro' : mats[m];
          const recKey = m + '-' + s.piece;
          const stock = (s.stock[material] ||= { ore: 0, bars: 0, amount: 2 });
          const recipe = (s.recipes[recKey] ||=
            recKey === '2-0' ? { need: 2, handle: 1 } : { need: null, handle: null });
          const holders = { ore: stock, bars: stock, amount: stock, need: recipe, handle: recipe };
          function get(k) {
            return k === 'held' ? s.held[c] : (holders[k] || s)[k];
          }
          function num(k, label) {
            return (
              '<label>' +
              label +
              '<input data-field="' +
              k +
              '" type="number" inputmode="numeric" min="' +
              min(k) +
              '" max="' +
              (fields[k] || 1e10) +
              '" step="1" placeholder="Informar" value="' +
              (get(k) == null ? '' : pos(get(k))) +
              '"></label>'
            );
          }
          const select = (k, label, opts) =>
            '<label>' +
            label +
            '<select data-field="' +
            k +
            '">' +
            opts
              .map((t, i) =>
                t
                  ? '<option value="' +
                    i +
                    '" ' +
                    (s[k] === i ? 'selected' : '') +
                    '>' +
                    t +
                    '</option>'
                  : '',
              )
              .join('') +
            '</select></label>';
          const grid = (body) =>
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:12px">' +
            body +
            '</div>';
          root.innerHTML =
            '<details><summary>Minha mineração</summary><p>' +
            priority(state) +
            '</p></details>' +
            '<section class="card"><h3>' +
            modes[s.mode] +
            '</h3>' +
            grid(
              (forge ? select('piece', 'Peça', pieces) : '') +
                select(
                  'mat',
                  'Material',
                  mats.map((t, i) =>
                    i < 2 && !forge
                      ? null
                      : (!i
                          ? material === 'Couro' || (s.piece >= 7 && s.piece <= 10)
                            ? 'Couro'
                            : 'Madeira'
                          : t) + (forge ? ' · nv ' + fmt(levels[i]) : ''),
                  ),
                ) +
                (forge
                  ? num('tries', 'Tentativas') +
                    num('failures', 'Quebras seguidas') +
                    select('flux', 'Fluxo', flux) +
                    (c ? num('held', 'Fluxos disponíveis') : '')
                  : refine
                    ? num('from', 'Refino total atual') + num('to', 'Refino total desejado')
                    : num('amount', 'Lingotes a produzir')),
            ) +
            (forge
              ? '<details><summary>Materiais por tentativa</summary>' +
                grid(
                  num(
                    'need',
                    metal ? 'Lingotes' : material === 'Madeira' ? 'Tábuas totais' : material,
                  ) + (material === 'Madeira' ? '' : num('handle', 'Tábuas extras')),
                ) +
                '<p class="muted">' +
                (recKey === '2-0'
                  ? 'Receita inicial conferida na bancada.'
                  : 'Confira os valores na bancada. Informe 0 se não houver tábuas extras.') +
                '</p></details>'
              : '') +
            '<details><summary>Ajustar meu estoque</summary>' +
            grid(
              (forge ? num('gold', 'Ouro para gastar') + num('planks', 'Tábuas') : '') +
                (metal
                  ? num('ore', 'Minério de ' + material) +
                    num('coal', 'Carvão') +
                    num('furnaces', 'Fornalhas livres')
                  : '') +
                (s.mode !== 'smelt' && material !== 'Madeira'
                  ? num('bars', metal ? 'Lingotes prontos' : material)
                  : ''),
            ) +
            ('<p class="muted">Ajuste os saldos antes de planejar. Os valores iniciais da sessão são ' +
              'aproximados.</p></details></section>') +
            '<section class="card" data-report aria-live="polite"></section>';
          const report = root.querySelector('[data-report]');
          function calculate() {
            const invalid = [...root.querySelectorAll('input')].find(
              (el) => !el.value || !el.validity.valid,
            );
            const a = (k) => pos(get(k), fields[k]);
            let out = '',
              units = 0;
            const line = (t, cls = '') => {
              out += '<p class="' + cls + '">' + t + '</p>';
            };
            const gap = (want, have, what) => {
              const d = missing(want, have);
              line(
                what + ' · meta ' + fmt(want) + (d ? ' · déficit de ' + fmt(d) : ' · disponível'),
                d ? 'warn' : 'good',
              );
            };
            if (invalid && !['need', 'handle'].includes(invalid.dataset.field)) {
              report.innerHTML =
                '<p class="warn">Preencha os valores dentro dos limites indicados.</p>';
              return;
            }
            if (forge) {
              const lvl = s.piece === 6 ? pos(state.mine) : pos(state.hero);
              if (lvl < levels[m])
                line(
                  'Bloqueado até o nível ' +
                    fmt(levels[m]) +
                    ' de ' +
                    (s.piece === 6 ? 'mineração' : 'herói') +
                    '.',
                  'warn',
                );
              const n = a('tries'),
                base =
                  m === 2
                    ? 3300
                    : Math.round(
                        150 * (levels[m] + 4) ** 1.05 * (m === 12 ? 0.6 : m === 11 ? 0.85 : 1),
                      );
              const fee = Math.round(base * [1, 1.5, 2, 3, 1][c]),
                buy = c ? missing(n, a('held')) : 0;
              const risk = (i) => Math.max(0.025, 0.15 - 0.025 * (a('failures') + i));
              out += '<h3>' + pieces[s.piece] + ' de ' + material + '</h3>';
              line(
                'Risco de quebra na próxima tentativa <b>' +
                  fmt(100 * risk(0)) +
                  '%</b>. A quebra consome todos os insumos. Cada sucesso restaura o risco de 15%.',
              );
              if (n > 1) {
                let allFail = 1;
                for (let i = 0; i < n && allFail > 0; i++) allFail *= risk(i);
                line(
                  'Chance de sair ao menos uma peça no lote <b>' +
                    (allFail < 0.00001 ? '&gt; 99,999' : fmt(100 * (1 - allFail))) +
                    '%</b>. A qualidade é aleatória.',
                );
              }
              line('Custo estimado por tentativa · ' + fmt(fee) + ' de ouro, sem comprar o fluxo.');
              if (c)
                line(
                  'Forja III ou superior ×' +
                    ['', '1,5', '2', '5', '5'][c] +
                    '. ' +
                    [
                      '',
                      'Sem bônus de qualidade.',
                      'Melhor de 2 qualidades.',
                      'Melhor de 3 qualidades e chance de Brilhante ×2.',
                      'Melhor de 3 qualidades e chance de Brilhante ×2.',
                    ][c],
                );
              if (buy)
                line(
                  'Faltam ' +
                    fmt(buy) +
                    ' fluxos. ' +
                    (c === 4
                      ? 'A compra usa Diamantes, fora do total.'
                      : 'Compra incluída abaixo.'),
                  'warn',
                );
              gap(n * fee + buy * [0, 200, 1500, 12000, 0][c], a('gold'), 'Ouro para o lote');
              if (!invalid) {
                units = n * a('need');
                gap(material === 'Madeira' ? units : n * a('handle'), a('planks'), 'Tábuas');
                if (material !== 'Madeira')
                  gap(units, a('bars'), metal ? 'Lingotes de ' + material : material);
                units = missing(units, a('bars'));
              }
            } else if (refine) {
              const from = a('from'),
                to = a('to');
              if (to <= from) {
                report.innerHTML = '<p class="warn">A meta deve superar o refino atual.</p>';
                return;
              }
              const cost = 500 * (to ** 3 - from ** 3);
              out += '<h3>Refino de +' + fmt(from) + ' a +' + fmt(to) + '</h3>';
              line(
                'Some os três atributos ao informar o refino. O próximo degrau custa ' +
                  fmt(500 * ((from + 1) ** 3 - from ** 3)) +
                  ' lingotes. O refino não altera a nota.',
              );
              gap(cost, a('bars'), 'Lingotes de ' + material);
              units = missing(cost, a('bars'));
            } else units = a('amount');
            if (invalid)
              line(
                'Complete os campos com números inteiros válidos para fechar a conta de materiais.',
                'warn',
              );
            else if (metal && units > 0) {
              const furnaces = a('furnaces'),
                now = Math.min(units, a('ore'), 2 * a('coal'));
              const eta = (count) => dur(Math.ceil(count / furnaces) * time[m]);
              out += '<h3>Fundir ' + fmt(units) + ' de ' + material + '</h3>';
              gap(units, a('ore'), 'Minérios');
              gap(Math.ceil(units / 2), a('coal'), 'Carvões');
              line(
                'Pode fundir agora <b>' + fmt(now) + '</b>' + (now ? ' em ' + eta(now) : '') + '.',
                now === units ? 'good' : 'warn',
              );
              line(
                'Lote completo em ' +
                  eta(units) +
                  ' com divisão uniforme. Cada lingote leva ' +
                  time[m] +
                  ' s. A fundição continua offline.',
                'muted',
              );
              if (!forge && !refine)
                line(
                  'Venda de ' +
                    fmt(now) +
                    ' ao NPC · ' +
                    fmt(now * value[m]) +
                    ' de ouro bruto. Reserve antes o que vai usar na forja.',
                );
              const layer = Math.max(0, m - 2);
              line(
                'Primeira camada com esse minério · ' +
                  layers[layer] +
                  ' (mineração ' +
                  fmt(unlock[layer]) +
                  '). Confira a picareta. Blocos acima do limite dela levam o triplo do tempo e não rendem minério.',
                'muted',
              );
            } else if (metal) line('Os lingotes em estoque já cobrem o plano.', 'good');
            report.innerHTML = out;
          }
          root.querySelectorAll('[data-mode]').forEach(
            (btn) =>
              (btn.onclick = () => {
                s.mode = btn.dataset.mode;
                render();
                mods.save();
              }),
          );
          root.querySelectorAll('[data-field]').forEach((el) => {
            const k = el.dataset.field;
            if (el.tagName === 'SELECT') {
              el.onchange = () => {
                s[k] = Number(el.value);
                render();
                mods.save();
              };
              return;
            }
            el.oninput = () => {
              if (el.validity.valid && el.value !== '') {
                if (k === 'held') s.held[c] = Number(el.value);
                else (holders[k] || s)[k] = Number(el.value);
              } else if (!el.value && holders[k] === recipe) recipe[k] = null;
              calculate();
              mods.save();
            };
          });
          calculate();
        }
        render();
      };
    })();

    (() => {
      'use strict';
      const roman = ['Sem nível', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
      // Pontos percentuais. A quebra é condicional a uma falha.
      const rates = [
        null,
        [50, 100, 5, 0],
        [30, 55, 5, 0],
        [25, 35, 5, 0],
        [15, 20, 5, 0],
        [10, 14, 5, 0],
        [10, 13, 2, 2],
        [5, 7.5, 5, 5],
        [5, 7, 2, 10],
        [5, 6.5, 1, 15],
        [1, 2, 1, 20],
      ];
      const names = ['Sem catalisador', 'Menor', 'Maior'];
      const prices = [1000000, 1200000, 1500000];
      const tips = {
        'Lança':
          'Investida atravessa a fila. Perfuração reforça o dano no segundo inimigo. Raio Cortante ajuda a ' +
          'conter grupos por 3 s, mas chefes ignoram a paralisia.',
        'Espada':
          'Sede de Sangue ajuda se as poções estão acabando. Corte Duplo atinge grupos. Lâmina Repulsora não empurra chefes.',
        'Machado':
          'Golpe Giratório atinge grupos. Executor dobra o dano do golpe abaixo de 30% da vida do alvo. ' +
          'Fúria acumula até cinco bônus com críticos.',
        'Maça':
          'Peso Pesado atinge uma área. Contra alvos com defesa alta, considere Esmagador. Chefes são ' +
          'imunes ao atordoamento de Abalo.',
        'Arco':
          'Chuva de Setas atinge concentrações de inimigos. Flecha Ígnea queima por 3 s e Flecha Gélida ' +
          'pode desacelerar o alvo.',
        'Grimório':
          'Escolha o ramo antes de gastar. O primeiro encantamento bloqueia o outro ramo nessa peça. ' +
          'Suporte oferece cura, velocidade, dano e resistência para o grupo. DPS tem ataques em área, ' +
          'congelamento e redução de resistência.',
        'Armadura': 'Proteção diminui o dano recebido. Priorize a linha de frente da equipe.',
        'Picareta':
          'Eficiência acelera a mineração. Fortuna aumenta o minério por bloco, sem alterar as chances dos ' +
          'drops raros. Inquebrável aumenta a durabilidade.',
      };
      function plan(current, target, fails, cat) {
        let reach = 1,
          tries = 0,
          loss = 0;
        const steps = [];
        for (let lv = current + 1; lv <= target; lv++) {
          const [base, major, bonus, risk] = rates[lv];
          const start = Math.min(
            100,
            base + ((major - base) * cat) / 2 + (lv === current + 1 ? fails * bonus : 0),
          );
          let alive = 1,
            ok = 0,
            broken = 0,
            attempts = 0;
          // Cada rodada só recebe a massa de tentativas que falharam sem quebrar.
          for (let pct = start; alive > 0; pct = Math.min(100, pct + bonus)) {
            attempts += alive;
            ok += alive * (pct / 100);
            const missed = alive * (1 - pct / 100);
            broken += missed * (risk / 100);
            alive = missed * (1 - risk / 100);
          }
          steps.push({ lv, start, bonus, risk, attempts, broken, ok });
          tries += attempts * reach;
          loss += broken * reach;
          reach *= ok;
        }
        return { cat, steps, tries, loss, reach, gold: tries * prices[cat] };
      }
      const num = (v, d = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: d });
      const pct = (v) =>
        v > 0 && v < 0.0001
          ? '&lt;0,01%'
          : v < 1 - 1e-12 && v > 0.9999
            ? '&gt;99,99%'
            : num(v * 100, 2) + '%';
      const bound = (v, low, high) => Math.min(high, Math.max(low, Math.floor(Number(v) || 0)));
      const options = (a, v, first = 0) =>
        a
          .map((name, i) =>
            i < first ? '' : `<option value="${i}" ${i === v ? 'selected' : ''}>${name}</option>`,
          )
          .join('');
      mods.encanto = (root, state) => {
        const old = state.encanto || {};
        const current = bound(old.current, 0, 9);
        const form = (state.encanto = {
          current,
          target: bound(old.target ?? current + 1, current + 1, 10),
          fails: bound(old.fails, 0, 99),
          cat: bound(old.cat, 0, 2),
          type: bound(old.type, 0, 7),
        });
        root.innerHTML = `<section class="card">
      <h2>Encantamento</h2>
      <p class="muted">Escolha o nível do encantamento.</p>
      <div class="grid">
        <label>Peça<select data-sim="type">${options(Object.keys(tips), form.type)}</select></label>
        <label>Catalisador<select data-sim="cat">${options(names, form.cat)}</select></label>
        <label>Nível atual<select data-sim="current">${options(roman.slice(0, -1), form.current)}</select></label>
        <label>Meta<select data-sim="target">${options(roman, form.target, current + 1)}</select></label>
        <label>Falhas seguidas<input data-sim="fails" type="number" min="0" max="99" step="1" value="${form.fails}"></label>
      </div>
      <p data-advice></p>
      <small class="muted">Falhas contam só para o mesmo efeito na mesma peça. O amuleto não aceita encantamentos.</small>
    </section><div data-output aria-live="polite"></div>`;
        const output = root.querySelector('[data-output]');
        function draw() {
          const all = names.map((_, i) => plan(form.current, form.target, form.fails, i));
          const chosen = all[form.cat],
            next = chosen.steps[0];
          root.querySelector('[data-advice]').textContent = Object.values(tips)[form.type];
          const minimum = Math.min(...all.map((p) => p.gold));
          output.innerHTML = `<section class="card">
        <h3>Próxima tentativa · ${roman[next.lv]}</h3>
        <div class="row"><strong class="good">${num(next.start, 2)}% de acerto</strong>
        <span class="${next.risk ? 'warn' : 'muted'}">${pct(((1 - next.start / 100) * next.risk) / 100)} de perder a peça</span>
        <span>${num(prices[form.cat])} de ouro</span></div>
        <p class="${chosen.loss ? 'warn' : 'good'}">${
          chosen.loss
            ? 'Até ' +
              roman[form.target] +
              ', o risco acumulado de destruir a peça é de ' +
              pct(chosen.loss) +
              '. Guarde uma reserva antes de avançar. A quebra leva todos os encantamentos.'
            : 'Sem risco de quebra neste plano.'
        }</p>
        <p>Até atingir a meta ou perder a peça, o gasto médio é de <strong>${num(chosen.tries, 2)} pedras</strong>${form.cat ? ' e o mesmo número de catalisadores' : ''}, equivalente a <strong>${num(chosen.gold)} de ouro</strong>.</p>
      </section>
      <details><summary>Comparar catalisadores</summary>
        <div style="overflow-x:auto"><table style="width:100%;text-align:left;font-variant-numeric:tabular-nums">
        <thead><tr><th>Uso</th><th>Chega à meta</th><th>Quebra</th><th>Ouro médio</th></tr></thead>
        <tbody>${all.map((p) => `<tr class="${p.cat === form.cat ? 'good' : ''}"><td data-title="Uso">${p.cat ? names[p.cat] : 'Sem'}${p.cat === form.cat ? ' ✓' : ''}</td><td data-title="Chega à meta">${pct(p.reach)}</td><td data-title="Quebra">${pct(p.loss)}</td><td data-title="Ouro médio">${num(p.gold)}</td></tr>`).join('')}</tbody></table></div>
        <p>${chosen.loss ? 'O menor gasto pode refletir uma quebra precoce. Compare também a chance de chegar à meta.' : 'Menor custo médio com esse histórico de falhas → ' + names[all.find((p) => p.gold === minimum).cat] + '.'}</p>
        <small class="muted">Cada linha usa a mesma opção em todas as tentativas. A pedra custa 1 milhão, o Menor soma 200 mil e o Maior soma 500 mil. A média não inclui reposição da peça nem exige que você tenha esse saldo para começar.</small>
      </details>
      <details><summary>Chance em cada nível</summary>
        <div style="overflow-x:auto"><table style="width:100%;text-align:left">
        <thead><tr><th>Nível</th><th>Acerto inicial</th><th>Por falha</th><th>Quebra se falhar</th></tr></thead>
        <tbody>${chosen.steps.map((s) => `<tr><td data-title="Nível">${roman[s.lv]}</td><td data-title="Acerto inicial">${num(s.start, 2)}%</td><td data-title="Por falha">+${s.bonus} p.p.</td><td data-title="Quebra se falhar">${s.risk}%</td></tr>`).join('')}</tbody></table></div>
        <p class="muted">Cada falha aumenta a chance em pontos percentuais até 100%. Um acerto zera a sequência. O Menor dá metade do bônus do Maior. Estimativas pela Wiki do jogo.</p>
      </details>`;
        }
        root.querySelectorAll('[data-sim]').forEach((el) => {
          el.addEventListener('change', () => {
            const key = el.dataset.sim;
            form[key] = Number(el.value);
            if (key === 'fails') {
              form.fails = bound(el.value, 0, 99);
              el.value = form.fails;
            }
            if (key === 'current' || key === 'type') {
              form.fails = 0;
              root.querySelector('[data-sim="fails"]').value = 0;
              form.target = Math.max(form.target, form.current + 1);
              root.querySelector('[data-sim="target"]').innerHTML = options(
                roman,
                form.target,
                form.current + 1,
              );
            }
            draw();
            mods.save();
          });
        });
        draw();
      };
    })();

    (() => {
      const $ = (s) => shadow.querySelector(s),
        root = $('main'),
        key =
          GM_getValue('primaryProfile', '') === account ? 'gigi11' : 'gigi11:profile:' + encodeURIComponent(account),
        fmt = (n) => n.toLocaleString('pt-BR'),
        ext = true;
      const slots = ['Arma', 'Picareta', 'Capacete', 'Peitoral', 'Calças', 'Botas', 'Amuleto'];
      const equip = ([name, grade]) => ({
        name,
        grade,
        material: name.split(' de ').pop(),
        slot: slots.find((s) => name.startsWith(s)) || 'Arma',
        equipped: true,
        locked: grade >= 3.5,
      });
      const savedProfile = GM_getValue(key, '');
      const state = JSON.parse(savedProfile || 'null') || {
        hero: 1,
        mine: 1,
        left: 0,
        goal: 2,
        xp: 0,
        gold: 0,
        kills: 0,
        blocks: 0,
        pots: 0,
        deaths: 0,
        items: [],
      };
      mods.save = () => GM_setValue(key, JSON.stringify(state));
      const maxAlerts = 500;
      const alerts = (state.alerts ??= (state.history || []).map((line) => {
        const match = line.match(/^(\d\d:\d\d:\d\d) · (.*)$/s);
        return {
          at: 0,
          time: match?.[1] || '',
          source: 'Gigi',
          text: (match?.[2] || line).slice(0, 500),
        };
      }));
      let alertsPanel, alertsList, alertsCount, alertsPreview;
      function alertRow(item) {
        const row = document.createElement('li'),
          title = document.createElement('b'),
          line = document.createElement('div');
        title.textContent = item.time + ' · ' + item.source;
        line.textContent = item.text;
        row.dataset.kind = item.source;
        row.append(title, line);
        return row;
      }
      function paintAlerts(newItem) {
        if (!alertsPanel) return;
        alertsCount.textContent = alerts.length ? ' · ' + alerts.length : '';
        const last = alerts[0];
        updateBanner?.(last);
        alertsPreview.textContent = last
          ? last.time.split(' ').at(-1) + ' · ' + last.text
          : 'Nenhum aviso até agora.';
        if (!alertsPanel.open) return;
        if (!newItem) {
          alertsList.replaceChildren(...alerts.map(alertRow));
          return;
        }
        const delta = alertsList.scrollTop,
          previous = alertsList.firstElementChild,
          top = previous?.getBoundingClientRect().top;
        const row = alertRow(newItem);
        alertsList.prepend(row);
        if (delta > 1 && previous)
          alertsList.scrollTop = delta + previous.getBoundingClientRect().top - top;
        if (alertsList.childElementCount > maxAlerts) alertsList.lastElementChild.remove();
      }
      function logAlert(source, message) {
        const text = String(message || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 500);
        if (!text || signal.aborted) return false;
        const now = Date.now();
        if (alerts.slice(0, 8).some((r) => r.text === text && now - r.at < 1200)) return false;
        const item = {
          source,
          text,
          at: now,
          time: new Date(now).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        };
        if(source==='Jogo'&&/Drop raro:/i.test(text))guarded('Raros dos Ermos',()=>logRare260(text,now));
        alerts.unshift(item);
        if (alerts.length > maxAlerts) alerts.length = maxAlerts;
        paintAlerts(item);
        return true;
      }
      function installBanner() {
        const banner = document.createElement('button');
        banner.id = 'gigiLatest';
        banner.type = 'button';
        banner.innerHTML = '<b></b><span></span>';
        banner.title = 'Abrir histórico de notificações';
        shadow.append(banner);
        const skin = document.createElement('style');
        skin.textContent = `
 :host(:not([data-expanded])) #toggle{width:100%;max-width:100%;margin:0}
 #gigiLatest{pointer-events:auto;cursor:pointer;width:100%;padding:8px 10px;text-align:left;background:#211e19;border:2px solid #100e0c;box-shadow:inset 0 0 0 2px #685944,2px 3px #0007;font:600 15px/1.32 "Segoe UI",sans-serif;color:#fff;overflow-wrap:anywhere}
 #gigiLatest b{color:#ffda71;font-size:14px;display:block;margin-bottom:3px}
 #gigiLatest span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
 #gigiLatest[hidden],:host([data-expanded]) #gigiLatest{display:none}
 .sheet header nav{margin-bottom:5px;padding-bottom:0}
 .sheet header #gigiAlerts{margin-top:0;margin-bottom:8px}
 .sheet header #alertsList{max-height:min(32dvh,285px)}
 @media(max-height:680px){.sheet header:has(#gigiAlerts[open]){position:static}}
 `;
        shadow.append(skin);
        const native = document.createElement('style');
        document.head.append(native);
        const nav = $('header nav');
        const dock = () => {
          if (!host.isConnected || signal.aborted) return;
          const open = !sheet.hidden;
          let anchor = (open ? nav : toggle).getBoundingClientRect();
          if (!anchor.width) return;
          const width = Math.round(anchor.width),
            x = Math.round(anchor.left);
          const y = Math.max(4, Math.round(anchor.bottom) + 5);
          const limit = Math.max(40, Math.min(open ? 72 : 240, innerHeight - y - 10));
          const css =
            '#panel:has(.mc-top){overflow-anchor:none;scroll-behavior:auto;overscroll-behavior:contain}#toasts{position:fixed!important;left:' +
            x +
            'px!important;right:auto!important;top:' +
            y +
            'px!important;bottom:auto!important;width:' +
            width +
            'px!important;max-width:' +
            width +
            'px!important;max-height:' +
            limit +
            'px!important;overflow:auto;overflow-anchor:none;grid-template-columns:minmax(0,1fr);pointer-events:none;scrollbar-width:none}#toasts .toast{width:100%;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere;min-width:0;font:600 15px/1.32 "Segoe UI",sans-serif;padding:8px 10px;text-align:left}#toasts button,#toasts a{pointer-events:auto}';
          if (css !== native.textContent) native.textContent = css;
          const group = document.querySelector('#toasts'),
            height = group?.offsetHeight || 0;
          if (height) group.scrollTop = group.scrollHeight;
          banner.hidden = open || height > 0 || !alerts.length;

        };
        banner.onclick = () => {
          if (sheet.hidden) toggle.click();
          sheet.scrollTop = 0;
          alertsPanel.open = true;
          alertsList.scrollTop = 0;
          dock();
        };
        const resize = new ResizeObserver(dock);
        for (const el of [host, toggle, nav, document.querySelector('#toasts')])
          if (el) resize.observe(el);
        const moved = new MutationObserver(dock);
        moved.observe(host, { attributes: true, attributeFilter: ['style', 'data-expanded'] });
        sheet.addEventListener('scroll', dock, { passive: true, signal });
        window.addEventListener('resize', dock, { passive: true, signal });
        const poll = setInterval(dock, 500);
        signal.addEventListener(
          'abort',
          () => {
            native.remove();
            resize.disconnect();
            moved.disconnect();
            clearInterval(poll);
          },
          { once: true },
        );
        dock();
        return function (last) {
          if (last) {
            banner.querySelector('b').textContent =
              last.time.split(' ').at(-1) + ' · ' + last.source + '  ▸';
            banner.querySelector('span').textContent = last.text;
            banner.title = last.text + ' · Abrir histórico';
          }
          dock();
        };
      }
      let updateBanner;

      function installAlerts() {
        alertsPanel = document.createElement('details');
        alertsPanel.id = 'gigiAlerts';
        alertsPanel.innerHTML =
          '<summary>Notificações<span id="alertsCount"></span><span id="alertsPreview"></span></summary><div class="alertsHint">Últimos 500 avisos deste personagem</div><ol id="alertsList" tabindex="0" aria-label="Histórico de notificações"></ol>';
        $('header').append(alertsPanel);
        updateBanner = installBanner();
        alertsList = $('#alertsList');
        alertsCount = $('#alertsCount');
        alertsPreview = $('#alertsPreview');
        alertsPanel.ontoggle = () => {
          if (alertsPanel.open) {
            paintAlerts();
            alertsList.scrollTop = 0;
          }
        };
        paintAlerts();
        let observed;
        const observer = new MutationObserver((records) => {
          if (!player() || !host.isConnected) return;
          const pending = new Set();
          for (const record of records) {
            if (record.target === observed) for (const node of record.addedNodes) pending.add(node);
            else {
              let node = record.target;
              while (node.parentNode && node.parentNode !== observed) node = node.parentNode;
              if (node.parentNode === observed) pending.add(node);
            }
          }
          let changed = false;
          for (const node of pending) {
            if (node.nodeType !== 1 && node.nodeType !== 3) continue;
            if (
              node.closest?.('#chat,#cChat,[data-chat]') ||
              node.querySelector?.('#chat,#cChat,[data-chat]')
            )
              continue;
            const text = node.textContent || '';
            if (
              /(?:mensagem privada|código de (?:acesso|verificação)|senha|chave pix|https?:\/\/)/i.test(
                text,
              )
            )
              continue;
            if (logAlert('Jogo', text)) changed = true;
          }
          if (changed) mods.save();
        });
        function bindToasts() {
          const next = document.querySelector('#toasts');
          if (observed === next) return;
          observer.disconnect();
          observed = next;
          if (next) observer.observe(next, { childList: true, characterData: true, subtree: true });
        }
        bindToasts();
        const watcher = setInterval(bindToasts, 1200);
        signal.addEventListener(
          'abort',
          () => {
            clearInterval(watcher);
            observer.disconnect();
          },
          { once: true },
        );
      }

      const total = (n) => Math.round((50 / 3) * (n ** 3 - 6 * n * n + 17 * n - 12));
      const duration = (h) => {
        let m = Math.ceil(h * 60);
        return Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
      };
      let current = 0,
        latest;
      // Leitura pura da mochila já conferida pelo jogo. Cada ficha descreve a troca
      // contra a peça atual, por isso o chamador deve reler a mochila após cada troca.
      function rankBuild(items, position, context = {}) {
        const gear = Array.isArray(items) ? items.filter(Boolean) : [];
        const ctx = context || {};
        const blocked = new Set(Array.from(ctx.blockedIds || [], String));
        const deaths = Number(ctx.deathsPerHour);
        const kills = Number(ctx.killsPerHour);
        const front = position === 'Frente',
          rear = position === 'Atrás';
        // Critérios de prioridade locais, não fórmulas internas de dano do jogo.
        const fragile = deaths >= 2 || (deaths >= 1 && kills > 0 && deaths * 500 >= kills);
        const role = fragile
          ? 'Sobrevivência'
          : front
            ? 'Linha de frente'
            : rear
              ? 'Retaguarda'
              : 'Equilibrado';
        const factors = ctx.rates || {
          Frente: { Espada: 100, Machado: 100, Maça: 100, Lança: 100, Arco: 92, Grimório: 92 },
          'Atrás': { Espada: 70, Machado: 70, Maça: 70, Lança: 100, Arco: 100, Grimório: 100 },
        };
        const weapon = (t) => t.name.split(' de ')[0];
        const metricBySlot = {
          Arma: 'Dano por segundo',
          Picareta: 'Rendimento da mina',
          Capacete: 'Tempo até cair',
          Peitoral: 'Tempo até cair',
          'Calças': 'Tempo até cair',
          Botas: 'Tempo até cair',
          Amuleto: 'Resistência',
        };
        const counts = new Map();
        for (const t of gear) counts.set(t.id, (counts.get(t.id) || 0) + 1);
        const valid = (t) =>
          typeof t.id === 'string' &&
          t.id.trim().length > 0 &&
          counts.get(t.id) === 1 &&
          typeof t.name === 'string' &&
          t.name.trim().length > 0 &&
          Number.isSafeInteger(t.power) &&
          t.power > 0;
        const ranked = [];
        let missing = 0;
        for (const [slot, expected] of Object.entries(metricBySlot)) {
          const group = gear.filter((t) => t.slot === slot);
          const equipped = group.filter((t) => t.equipped === true);
          if (equipped.length !== 1 || !valid(equipped[0])) continue;
          const worn = equipped[0];
          const armor = expected === 'Tempo até cair';
          const weight =
            slot === 'Picareta'
              ? 0.7
              : slot === 'Arma'
                ? fragile
                  ? 0.8
                  : rear
                    ? 1.6
                    : 1.1
                : fragile
                  ? 2.5
                  : front
                    ? 1.5
                    : 1;
          let best;
          for (const item of group) {
            if (item.equipped !== false || !valid(item) || blocked.has(item.id)) continue;
            const c = item.comparison;
            let before, after, metric, detail;
            if (!c && slot === 'Amuleto') {
              // Sem uma comparação de resistência, exigir margem no Poder.
              before = worn.power;
              after = item.power;
              metric = 'Poder';
              detail = 'Poder do amuleto';
            } else {
              if (
                !c ||
                c.reference !== worn.id ||
                c.metric !== expected ||
                !Number.isFinite(c.delta) ||
                !Number.isFinite(c.estimate) ||
                c.estimate <= 0 ||
                c.estimate <= c.delta
              ) {
                missing++;
                continue;
              }
              before = c.estimate - c.delta;
              after = c.estimate;
              metric = expected;
              detail = expected;
              if (slot === 'Arma') {
                const a = weapon(worn),
                  b = weapon(item);
                const oldRate = factors[position]?.[a],
                  newRate = factors[position]?.[b];
                const validRate = (v) => Number.isFinite(v) && v > 0 && v <= 300;
                if (c.includesPosition) {
                  detail = 'Dano por segundo na caçada · posição incluída';
                } else if ((front || rear) && validRate(oldRate) && validRate(newRate)) {
                  before *= oldRate / 100;
                  after *= newRate / 100;
                  detail = 'Dano por segundo estimado · ' + position + ' · ' + newRate + '%';
                } else if (a !== b) {
                  missing++;
                  continue;
                }
              }
            }
            // Evita alternância por arredondamentos ou variações pequenas da prévia.
            const improvement = (after - before) / before;
            const threshold = metric === 'Poder' ? 0.03 : armor && fragile ? 0.01 : 0.02;
            if (!Number.isFinite(improvement) || improvement + 1e-10 < threshold) continue;
            const gain = Math.round((after - before) * 1000) / 1000;
            if (!(gain > 0)) continue;
            const percent = Math.round(improvement * 1000) / 10;
            const reason = detail + ' +' + percent.toLocaleString('pt-BR') + '%';
            const score = weight * improvement;
            if (!best || score > best.score || (score === best.score && item.id < best.id))
              best = {
                id: item.id,
                reference: worn.id,
                gain,
                reason,
                metric,
                percent,
                score,
                name: item.name,
              };
          }
          if (best) ranked.push(best);
        }
        ranked.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
        const summary = ranked.length
          ? ranked[0].name + ' · ' + ranked[0].reason
          : missing
            ? 'Aguardando comparação da ficha ou da formação.'
            : 'Manter o equipamento atual. Nenhuma melhoria acima da margem.';
        return { choices: ranked.map(({ score, name, ...choice }) => choice), summary, role };
      }

      function readWikiMeta(panel, previous, now = Date.now()) {
        const titles = [
          'Combate',
          'Equipamentos e rolagens',
          'Forja, catalisadores e refino',
          'Encantamentos',
          'Mina e Fornalha',
          'Altar, Baús e Mascotes',
          'Regiões e Ermos',
          'Níveis e XP',
        ];
        const tidy = (x) =>
          String(x || '')
            .normalize('NFC')
            .replace(/[\u200B-\u200D\uFEFF]/g, '')
            .replace(/[ \u00a0\r]+/g, ' ')
            .trim();
        const key = (x) => tidy(x).replace(/\s+/g, ' ').toLowerCase();
        const buttons = () => Array.from(panel.querySelectorAll('[data-a=wkgo]'));
        const lookup = (title) => buttons().find((b) => key(b.textContent).endsWith(key(title)));
        const selected = buttons().find(
          (b) => b.getAttribute?.('aria-current') === 'true' || b.classList?.contains('on'),
        )?.dataset?.i;
        const pages = {},
          missing = [],
          changes = [];
        let count = 0;
        try {
          for (const title of titles) {
            const old = previous?.pages?.[title];
            let article = '';
            try {
              const b = lookup(title);
              if (b && !b.disabled) {
                b.click();
                const text = String(panel.innerText || '').split('Wiki ›');
                if (text.length > 1) {
                  const lines = text.at(-1).split('\n').map(tidy).filter(Boolean);
                  const at = lines.slice(0, 6).findIndex((line) => key(line).endsWith(key(title)));
                  const end = lines.indexOf('←', at + 1);
                  if (at >= 0) article = lines.slice(at + 1, end < 0 ? undefined : end).join('\n');
                }
              }
            } catch (_) {
              /* Retain the last complete page when the panel is rerendered. */
            }
            if (
              article.length < 100 ||
              article.length > 32000 ||
              (old && article.length < old.length * 0.35)
            ) {
              missing.push(title);
              if (old) pages[title] = old;
              continue;
            }
            count++;
            pages[title] = article;
            if (old && key(old) !== key(article)) changes.push(title);
          }
        } finally {
          if (selected != null)
            buttons()
              .find((b) => b.dataset?.i === selected)
              ?.click();
        }
        const fight = pages[titles[0]] || '',
          gear = pages[titles[1]] || '',
          forge = pages[titles[2]] || '',
          enchant = pages[titles[3]] || '',
          mine = pages[titles[4]] || '';
        const n = (x) => Number(x.replace(',', '.'));
        const int = (x) => Number(x.replace(/\./g, ''));
        const params = { huntPct: {}, formation: {}, materials: [], enchant: [] };
        function parse(dst, prop, data, pattern, max = 100) {
          const match = data.match(pattern);
          if (!match) return;
          const value = n(match[1]);
          if (Number.isFinite(value) && value >= 0 && value <= max) dst[prop] = value;
        }
        const pos = params.formation;
        parse(pos, 'solo', fight, /sozinho bate sempre com ([\d,]+)%/i);
        parse(pos, 'leak', fight, /([\d,]+)% dos golpes passam/i);
        parse(
          pos,
          'frontRanged',
          fight,
          /na linha da frente, arco e Grimório batem com ([\d,]+)%/i,
          200,
        );
        parse(pos, 'frontOther', fight, /as outras armas (?:batem )?com ([\d,]+)%/i, 200);
        parse(pos, 'backReach', fight, /atrás, arco, grimório e lança batem com ([\d,]+)%/i, 200);
        parse(pos, 'backMelee', fight, /espada, machado e maça batem com ([\d,]+)%/i, 200);
        const bonuses = fight.match(/Na caçada, a espada bate [^;]{1,300}/i)?.[0] || '';
        for (const k of ['Espada', 'Machado', 'Maça', 'Grimório', 'Lança', 'Arco'])
          parse(params.huntPct, k, bonuses, new RegExp(k + ' (?:bate )?\\+([\\d,]+)%', 'i'), 300);
        parse(params, 'maceResistPct', fight, /maça recebe ([\d,]+)% menos dano/i);
        parse(params, 'axeCritPoints', fight, /machado soma ([\d,]+) pontos na chance de crítico/i);
        parse(params, 'forgeBreakPct', forge, /([\d,]+)% das forjas quebram/i);
        parse(params, 'refineBase', forge, /(\d+) × \(3N² − 3N \+ 1\)/, 1e8);
        parse(params, 'weaponPointPct', gear, /na arma, cerca de ([\d,]+)% do dano/i);
        parse(params, 'armorPointPct', gear, /na armadura, cerca de ([\d,]+)% do tempo/i);
        parse(params, 'pickPointPct', gear, /na picareta, cerca de ([\d,]+)% do rendimento/i);
        for (const row of mine.split('\n')) {
          const m = row.match(/^([\p{L} ]+)\s+(\d+) s\s+([\d.]+)$/u);
          if (m) params.materials.push({ name: m[1].trim(), seconds: int(m[2]), npc: int(m[3]) });
        }
        const levels = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
        for (const row of enchant.split('\n')) {
          const m = row.match(/^([IVX]+)\s+([\d,]+)%\s+([\d,]+)%\s+\+([\d,]+)%\s+(?:([\d,]+)%|—)$/);
          if (!m) continue;
          const level = levels.indexOf(m[1]),
            values = m.slice(2).map((x) => n(x || '0'));
          if (level > 0 && values.every((x) => x >= 0 && x <= 100)) {
            const [chance, major, bonus, breakPct] = values;
            params.enchant.push({ level, chance, major, bonus, breakPct });
          }
        }
        if (params.enchant.length !== 10 || params.enchant.some((v, i) => v.level !== i + 1))
          params.enchant = [];
        return {
          at: now,
          ok: count === titles.length,
          changed: changes.length > 0,
          changes,
          missing,
          pages,
          params,
        };
      }

      function evolutionPlan(state = {}, position, meta = {}) {
        const params = meta?.params ?? {};
        const fmt = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
        const positive = (v) => Number.isFinite(v) && v > 0;
        const mats =
          'Madeira Pedra Cobre Ferro Ouro Diamante Esmeralda Obsidiana Ametista Rubi Abissal Celestial Primordial'.split(
            ' ',
          );
        const levels = [1, 5, 15, 40, 80, 200, 500, 1000, 2500, 6000, 15000, 40000, 100000];
        const tier = (n) => levels.reduce((last, lv, i) => (n >= lv ? i : last), -1);
        const rank = (t) => mats.indexOf(t?.material === 'Couro' ? 'Madeira' : t?.material);
        const slots = ['Arma', 'Capacete', 'Peitoral', 'Calças', 'Botas', 'Amuleto'];
        const equipped = (state.items || []).filter(
          (t) => t?.equipped === true && t.name && positive(t.power) && rank(t) >= 0,
        );
        const worn = equipped.filter((t) => slots.includes(t.slot));
        const waiting = 'Aguardando leitura do equipamento e nível.';
        if (!worn.length || !Number.isSafeInteger(state.hero) || state.hero < 1)
          return { next: waiting, refine: waiting, enchant: waiting, forge: waiting, hold: false };
        const hero = state.hero,
          current = tier(hero),
          target = levels[current + 1];
        const pick = equipped.find((t) => t.slot === 'Picareta');
        const front = position === 'Frente',
          danger = positive(state.deathsPerHour ?? state.deaths);
        const armor = (t) => ['Capacete', 'Peitoral', 'Calças', 'Botas'].includes(t.slot);
        const priority = (t) => Number(front || danger ? armor(t) : t.slot === 'Arma');
        const ordered = worn
          .slice()
          .sort((a, b) => rank(a) - rank(b) || priority(b) - priority(a) || a.power - b.power);
        const lacking = ordered.find((t) => rank(t) < current);
        const total = (n) => Math.round((50 / 3) * (n ** 3 - 6 * n * n + 17 * n - 12));
        const timing =
          target &&
          target <= 1000 &&
          positive(state.xp) &&
          positive(state.left) &&
          state.left <= total(hero + 1) - total(hero);
        const minutes = timing
          ? Math.ceil(((total(target) - total(hero + 1) + state.left) * 60) / state.xp)
          : null;
        const hold = Boolean(
          target &&
          !danger &&
          (target - hero === 1 || (minutes !== null && minutes <= 30)) &&
          ordered.every((t) => current - rank(t) < 2),
        );
        const eta =
          minutes === null
            ? ''
            : ' · ~' +
              (minutes < 60 ? fmt(minutes) + ' min' : fmt(minutes / 60) + ' h') +
              ' no ritmo atual';
        const next = target
          ? mats[current + 1] + ' no nível ' + fmt(target) + eta
          : 'Último material conhecido · ' + mats[current];
        const mineTier = tier(state.mine);
        const mine =
          pick && mineTier >= 2 && rank(pick) < mineTier
            ? ' Priorize a picareta de ' + mats[mineTier] + '.'
            : '';
        const fee = (i) =>
          [null, 1510, 3300, 7970][i] ??
          Math.round(150 * (levels[i] + 4) ** 1.05 * (i === 12 ? 0.6 : i === 11 ? 0.85 : 1));
        const risk = positive(params.forgeBreakPct)
          ? ' Risco inicial de quebra da receita de ' + fmt(params.forgeBreakPct) + '%.'
          : '';
        let forge = hold
          ? 'Poupar para ' +
            mats[current + 1] +
            ' · ~' +
            fmt(fee(current + 1)) +
            ' ouro por tentativa.'
          : lacking
            ? 'Comparar ' +
              lacking.name +
              ' com ' +
              mats[current] +
              ' · ~' +
              fmt(fee(current)) +
              ' ouro por tentativa sem fluxo.'
            : 'Sem salto de material para o herói. Priorizar os drops.';
        forge += mine + (lacking && !hold ? risk : '');
        const stock = state.supplies || {};
        const base = positive(params.refineBase) ? params.refineBase : 500;
        const cost = (t) => {
          const n =
            Number.isSafeInteger(t.refineLevel) && t.refineLevel >= 0 ? t.refineLevel + 1 : 1;
          const material =
            rank(t) > 1
              ? 'Lingote de ' + t.material
              : t.material === 'Madeira'
                ? 'Tábua'
                : t.material;
          return {
            n,
            amount: base * (3 * n * n - 3 * n + 1),
            material,
            have: stock[material] ?? state.oficina?.stock?.[t.material]?.bars,
          };
        };
        const stable = ordered.filter(
          (t) => rank(t) === current && rank(t) >= 2 && !t.refined && !t.enchanted,
        );
        const candidate = stable.find((t) => cost(t).have >= cost(t).amount) || stable[0];
        let refine = 'Poupar materiais até equipar uma peça estável de metal.';
        if (candidate && !hold) {
          const a =
            candidate.slot === 'Arma'
              ? 'Ataque'
              : candidate.slot === 'Amuleto'
                ? front || danger
                  ? 'Resistência'
                  : 'Crítico'
                : danger
                  ? 'Vida'
                  : 'Defesa';
          const { n, amount, material, have } = cost(candidate);
          refine =
            candidate.name +
            ' · ' +
            a +
            ' +' +
            n +
            ' · ' +
            fmt(amount) +
            ' × ' +
            material +
            (Number.isFinite(have) ? ' (estoque ' + fmt(have) + ')' : '') +
            '. Confirmar custo na ficha.';
        }
        const weapon = worn.find((t) => t.slot === 'Arma');
        const kind = weapon?.name.split(' de ')[0];
        const effects = {
          Espada: danger ? 'Sede de Sangue' : 'Corte Duplo',
          Machado: 'Golpe Giratório',
          'Maça': danger ? 'Abalo' : 'Peso Pesado',
          'Lança': 'Investida',
          Arco: 'Chuva de Setas',
        };
        const effect =
          danger && worn.some(armor)
            ? 'Proteção na armadura'
            : kind === 'Grimório'
              ? 'Grimório · preservar a escolha de ramo'
              : effects[kind]
                ? effects[kind] + ' na arma'
                : pick
                  ? 'Fortuna na picareta'
                  : 'Reavaliar após a troca de arma';
        const first = params.enchant?.find?.((row) => row.level === 1);
        let odds = '';
        if (
          first &&
          positive(first.chance) &&
          first.chance <= 100 &&
          first.breakPct === 0 &&
          Number.isFinite(first.bonus) &&
          first.bonus >= 0
        ) {
          let expected = 0,
            survival = 1;
          for (let i = 0; i < 100 && survival > 1e-9; i++) {
            expected += survival;
            survival *= 1 - Math.min(1, (first.chance + i * first.bonus) / 100);
          }
          if (survival < 1e-9)
            odds = ' · nível I ≈ ' + fmt(expected) + ' pedras em média sem catalisador';
        }
        const stones = stock['Pedra de Encantamento'];
        const save =
          hold ||
          !Number.isFinite(stones) ||
          stones < 1 ||
          (!danger && rank(weapon) < Math.max(2, current));
        const enchant = (save ? 'Guardar pedras. ' : 'Avaliar ') + effect + odds + '.';
        return { next, refine, enchant, forge, hold };
      }

      const ai = (state.intelligence ??= {
        memory: [],
        blocked: {},
        inventory: [],
        revision: 0,
        events: [],
      });
      const metaKey = key + ':wiki';
      let meta = JSON.parse(GM_getValue(metaKey, '') || 'null'),
        solo = false,
        build = null,
        plan = null,
        wikiNext = 0;
      const recent = () => Date.now();
      function recordDecision(message) {
        logAlert('Decisão', message);
        ai.events.unshift(new Date().toLocaleString('pt-BR') + ' · ' + message);
        ai.events.length = Math.min(ai.events.length, 32);
        mods.save();
      }
      function refreshMeta() {
        const now = recent();
        if (now < wikiNext || !clearGame() || document.querySelector('#loot')?.children.length)
          return;
        const tab = document.querySelector('.tab[data-k=wiki]'),
          panel = document.querySelector('#panel');
        if (!tab?.offsetWidth || !panel) return;
        wikiNext = now + 300000;
        tab.click();
        try {
          if (!panel.querySelector('[data-a=wkgo]') || panel.querySelector('#wkQ')?.value) return;
          const result = readWikiMeta(panel, meta, now);
          if (!result.ok) {
            ai.missing = result.missing;
            return;
          }
          if (result.changed) {
            ai.revision++;
            ai.blocked = {};
            ai.trial = null;
            ai.anchor = null;
            policy.skip = null;
            verifiedAt.clear();compare256.clear();pendingCards256=null;
            ai.lastChange = result.changes.join(', ');
            recordDecision('Wiki alterada · ' + ai.lastChange);
          }
          ai.missing = [];
          meta = result;
          GM_setValue(metaKey, JSON.stringify(meta));
          wikiNext = now + 3600000;
        } finally {
          if (panel.querySelector('[data-a=wkgo]'))
            document.querySelector('.side [data-a=pclose]')?.click();
        }
      }
      function formationRates() {
        const rates = { Frente: {}, 'Atrás': {} };
        for (const side of Object.keys(rates))
          for (const type of ['Arco', 'Grimório', 'Maça', 'Espada', 'Lança', 'Machado'])
            rates[side][type] = weaponRate({ name: type }, side);
        return rates;
      }
      // Uma sessão por perfil. O jogo fornece taxas truncadas, não contadores absolutos.
      const watch255 = { start:Date.now(), spent:0, elapsed:0, retreats:0, breaks:0 };
      function huntSummary255(){
        const h=state.hunt255;
        if(!h || !Number.isFinite(h.at) || Date.now()-h.at>600000 || h.at> Date.now() ||
           (latest?.zone && latest.zone!==h.zone))
          return 'Medindo XP, poções e recuos da caça…';
        const income=h.confidence ? '≈ '+fmt(h.net)+' ouro/h após poções' : 'ouro em avaliação';
        return '≈ '+fmt(h.xp)+' XP/h · '+income+' · '+fmt(h.retreats)+' recuos em '+fmt(Math.round(h.seconds/60))+' min';
      }
      function huntClock255(text){
        const m=text.trim().match(/^(?:(\d+)d\s*)?(?:(\d+)h\s*)?(?:(\d+)min\s*)?(?:(\d+)s)?$/);
        if(!m?.[0])return;
        const sec=[86400,3600,60,1].reduce((s,f,i)=>s+f*Number(m[i+1]||0),0);
        return {sec,span:m[1]?3600:m[2]?60:1};
      }
      function huntDelta255(a,p){
        const seconds=(p.at-a.at)/1000;
        if(seconds<150||seconds>600||p.sec<a.sec||p.deaths<a.deaths||
          seconds<p.sec-a.sec-a.span-5||seconds>p.sec-a.sec+p.span+5)return;
        const rates={area:p.area,signature:p.signature,at:p.at,seconds:Math.round(seconds),
          deaths:Math.round((p.deaths-a.deaths)*3600/seconds),retreats:p.retreats-a.retreats};
        const uncertainty={};
        for(const k of ['xp','kills','gold']){
          // O jogo usa pelo menos 60 s para a taxa. A partir de 1 h esconde os segundos.
          const step=v=>v<1e5?1:10**(Math.floor(Math.log10(v))-2);
          const lo=v=>v[k]*Math.max(60,v.sec-1);
          const hi=v=>(v[k]+step(v[k]))*Math.max(60,v.sec+v.span-1);
          const lower=(lo(p)-hi(a))/seconds,upper=(hi(p)-lo(a))/seconds;
          if(!Number.isFinite(upper)||upper<0)return;
          rates[k]=Math.max(0,Math.round((lower+upper)/2));
          uncertainty[k]=Math.ceil((upper-lower)/2);
        }
        const covered=p.elapsed-a.elapsed>=seconds*900 && p.breaks===a.breaks;
        rates.potionCost=covered?Math.ceil((p.spent-a.spent)*3600/seconds):null;
        rates.net=covered?rates.gold-rates.potionCost:null;
        rates.goldError=uncertainty.gold;
        rates.confidence=covered && uncertainty.gold<=Math.max(1,rates.gold*.25);
        rates.stable=uncertainty.xp<=Math.max(1,rates.xp*.2)&&uncertainty.kills<=Math.max(1,rates.kills*.2);
        return rates;
      }
      function sampleHunt(list) {
        const now = recent();
        const {sec,span}=huntClock255(document.querySelector('#cSess h4 small')?.textContent||'')||{};
        const signature = list
          .filter((t) => t.equipped)
          .map((t) => t.id + '@' + t.power)
          .sort()
          .join('/');
        const squadKey=party?.members.map(m=>[m.id,m.line,...Object.values(m.worn).map(t=>t?.id||'-')].join(':')).join('/')||'';
        const area = [latest.zone, latest.hero, position, solo, ai.revision,squadKey,boostSignature275()].join('|');
        const valid =
          sec > 0 &&
          latest.zone &&
          latest.hero &&
          [latest.kills, latest.xp, latest.gold, latest.deaths].every(Number.isFinite);
        const a = ai.anchor;
        if (!valid) {
          ai.anchor = null;
          return;
        }
        const point = {
          at: now,
          sec,
          area,
          signature,
          span,...watch255,
          xp: latest.xp,
          kills: latest.kills,
          gold: latest.gold,
          deaths: latest.deaths,
        };
        if (
          !a ||
          a.area !== area ||
          a.signature !== signature ||
          a.sec > sec ||
          a.start!==point.start || now<a.at || now-a.at>600000
        ) {
          ai.anchor = point;
          return;
        }
        if (now-a.at < 150000) return;
        const rates=huntDelta255(a,point);
        if(!rates)return;
        ai.anchor = point;
        rates.aim255=lineupCfg.lastAim;
        state.hunt255={...rates,zone:latest.zone,context275:JSON.stringify([latest.hero,boostSignature275()])};
        ai.memory.unshift(rates);
        ai.memory.length = Math.min(24, ai.memory.length);
      }
      function buildCycle(list) {
        const now = recent();
        for (const [id, until] of Object.entries(ai.blocked))
          if (until <= now) delete ai.blocked[id];
        for (const t of list) {
          if (!t.id || !t.power) continue;
          let r = ai.inventory.find((x) => x.id === t.id);
          if (!r) {
            r = { id: t.id };
            ai.inventory.unshift(r);
          }
          Object.assign(r, {
            name: t.name,
            slot: t.slot,
            grade: t.grade,
            power: t.power,
            seen: now,
            quality: t.quality,
            roll: t.roll,
            forge: t.forge,
            material: t.material,
            metric: t.comparison?.metric,
            delta: t.comparison?.delta,
          });
        }
        ai.inventory.sort((a, b) => b.seen - a.seen);
        ai.inventory.length = Math.min(400, ai.inventory.length);
        sampleHunt(list);
        const current = ai.anchor;
        const sample = ai.memory.find(
          (r) =>
            current &&
            r.area === current.area &&
            r.signature === current.signature &&
            now - r.at < 600000,
        );
        const danger = sample?.retreats>=2 ? Math.max(2,sample.deaths) :
          sample?.deaths ?? (latest.deaths > 0 ? 2 : 0);
        const ctx = {
          rates: formationRates(),
          killsPerHour: sample?.kills ?? latest.kills,
          deathsPerHour: danger,
          blockedIds: Object.keys(ai.blocked),
        };
        if (policy.skip) ctx.blockedIds.push(policy.skip);
        const key259=JSON.stringify([position,ctx,list]);
        if(!baseBuild259||key259!==buildKey259){
          baseBuild259=rankBuild(list,position,ctx);buildKey259=key259;
        }
        build={...baseBuild259};
        if(!plan||changed259('evolution',[gearRev259,position,danger,latest.hero??state.hero,latest.mine??state.mine,
          latest.xp??state.xp,latest.left??state.left,state.supplies,state.oficina?.stock,meta?.params])){
          plan=evolutionPlan({...state,...latest,items:list,deathsPerHour:danger},position,meta);
        }
        changes = build.choices.map((x) => ({ ...list.find((t) => t.id === x.id), ...x }));
        if (ai.trial) {
          const trial = ai.trial,
            old = list.find((x) => x.id === trial.old && !x.equipped),
            w = list.find((x) => x.id === trial.id && x.equipped);
          if (
            !old ||
            !w ||
            !current ||
            current.area !== trial.before.area ||
            now - trial.at > 900000
          ) {
            ai.trial = null;
          } else {
            const samples = ai.memory.filter(
              (r) =>
                r.at > trial.at && r.signature === current.signature && r.area === current.area,
            );
            if (!trial.signature) trial.signature = current.signature;
            if (trial.signature !== current.signature) ai.trial = null;
            else if (samples.length >= 2) {
              const before = trial.before;
              const unsafe = samples.slice(0,2).every(x =>
                (x.deaths>before.deaths && x.deaths>=2) ||
                (x.retreats>=2 && x.retreats>before.retreats && x.xp<=before.xp) ||
                (x.confidence && before.confidence && before.net>before.goldError &&
                  x.net < -x.goldError && x.stable && before.stable && x.xp<=before.xp));
              const lost = unsafe || samples
                .slice(0, 2)
                .every(
                  (x) =>
                    x.stable && before.stable && x.kills < before.kills * 0.88 &&
                    x.xp < before.xp * 0.88 &&
                    x.deaths >= before.deaths,
                );
              if (
                lost &&
                !old.manualLock &&
                old.power > 0 &&
                old.slot === w.slot &&
                old.comparison?.reference === w.id
              ) {
                ai.blocked[w.id] = now + 3600000;
                changes = [
                  {
                    ...old,
                    reference: w.id,
                    rollback: true,
                    gain: 0,
                    reason: unsafe ? 'Restaurar conjunto anterior · mais risco ou prejuízo após poções' :
                      'Restaurar conjunto anterior · queda de XP e abates em duas janelas',
                  },
                ];
                build.summary = changes[0].reason;
              }
              recordDecision(
                lost
                  ? 'Desempenho caiu após trocar ' + w.name
                  : 'Teste encerrado · manter ' + w.name,
              );
              ai.trial = null;
            } else {
              changes = [];
              build.summary = 'Medindo ' + w.name + ' · ' + samples.length + '/2 janelas de caça';
            }
          }
        }
        ai.baseline = sample || null;
        if (holdGear()) changes = [];else damagePlan(list);
        if(!solo&&!party?.valid&&position==='Frente'&&weaponName(list.find(t=>t.equipped&&t.slot==='Arma'))==='Maça')
          changes=changes.filter(t=>t.rollback||t.slot!=='Arma'||weaponName(t)==='Maça');
      }
      function holdGear() {
        return !!(bank.trial || state.workshop.craftPending || ai.upgrading);
      }
      function preserve(t) {
        if(pendingCards256?.waiting.some(item=>item.id===t.id))return true;
        return (
          ai.trial?.old === t.id ||
          ai.blocked[t.id] > recent() ||
          policy.wait?.reference === t.id ||
          (t.slot !== 'Amuleto' &&
            (!t.comparison ||
              t.comparison.reference !==
                state.items.find((x) => x.slot === t.slot && x.equipped)?.id))
        );
      }
      function buildHome() {
        const card = document.createElement('section');
        card.className = 'card';
        card.innerHTML =
          '<h2 id="role2">Build adaptativa</h2><p id="pick2" class="good"></p><p id="next2"></p><p id="forgeWhy" class="warn"></p><button class="grow">Ver plano de melhorias</button>';
        const readout=document.createElement('p');readout.id='rank255';readout.style.whiteSpace='pre-line';
        card.append(readout);root.firstElementChild.after(card);
        card.querySelector('button').onclick = () => show(7);
      }
      function forgeWarning() {
        const c = state.workshop,
          w = state.items.find((t) => t.equipped && t.slot === 'Arma');
        const path =
          w?.id && w.id === c.path?.id && Date.now() - c.path.at < 600000
            ? w.name +
              ' · ' +
              (c.path.direct
                ? 'Conferindo opção de evolução: ' + c.path.direct
                : 'Sem conversão direta visível em Melhorar. A forja cria outra peça.')
            : '';
        const why = !c.forge
          ? 'Desligada. ' + (c.status.forge || '')
          : c.craftPending
            ? 'Aguardando resultado de ' + c.craftPending.name
            : ai.trial
              ? 'Avaliando a troca de equipamento.'
              : policy.pending
                ? 'Reposição de poções em andamento.'
                : policy.wait
                  ? 'Confirmando equipamento.'
                  : ai.upgrading
                    ? 'Confirmando melhoria.'
                    : state.mapAdvance?.pending
                      ? 'Aguardando troca de área.'
                      : c.status.forge || 'Aguardando análise da mochila.';
        return [
          'Forja · ' + why,
          c.weaponLevel && w && c.weaponLevel.startsWith(w.name) ? c.weaponLevel : '',
          path,
        ]
          .filter(Boolean)
          .join(' ');
      }
      function renderBrain() {
        const set = (id, v) => {
          const el = $('#' + id);
          if (el && el.textContent !== v) el.textContent = v;
        };
        set('role2', (solo ? 'Solo' : position || 'Build') + ' · ' + (build?.role || 'Analisando'));
        set('pick2', build?.summary || 'Lendo as fichas da mochila…');
        set('next2', plan?.next || 'Aguardando nível e ritmo de caça.');
        set('formation2', buildText);
        set('forge2', (plan?.forge || '') + ' ' + forgeWarning());
        set('forgeWhy', forgeWarning());
        set('refine2', state.workshop.status.refine || plan?.refine);
        set('enchant2', state.workshop.status.ench || plan?.enchant);
        set(
          'finance2',
          'Reserva ' + fmt(finances().reserve) + ' · Livre ' + fmt(finances().available) + ' ouro',
        );
        set(
          'wiki2',
          meta?.ok
            ? 'Wiki · ' +
                Object.keys(meta.pages).length +
                ' páginas · ' +
                new Date(meta.at).toLocaleString('pt-BR') +
                (ai.lastChange ? ' · Última alteração em ' + ai.lastChange : '')
            : 'Aguardando leitura da Wiki do jogo',
        );
        set(
          'sample2',
          ai.memory
            .slice(0, 4)
            .map(
              (x) =>
                new Date(x.at).toLocaleTimeString('pt-BR') +
                ' · ' +
                x.area.split('|')[0] +
                ' · ' +
                fmt(x.xp) +
                ' XP/h · ' +
                fmt(x.kills) +
                ' abates/h · ' +
                fmt(x.gold) +
                ' ouro/h · ' +
                fmt(x.deaths) +
                ' mortes/h',
            )
            .join('\n') || 'Aguardando 150 s de caça com a mesma build, nível e mapa.',
        );
        set('decision2', ai.events.slice(0, 8).join('\n') || 'Aguardando a primeira decisão.');
      }
      function brainPage() {
        root.innerHTML =
          '<button id="back2">‹ Início</button><section class="card"><h2 id="role2"></h2><p id="formation2"></p><p id="pick2" class="good"></p><p id="finance2"></p></section><section class="card"><h2>Próximo material</h2><p id="next2"></p><p id="forge2"></p><h2>Refino</h2><p id="refine2"></p><h2>Encantamento</h2><p id="enchant2"></p></section><details><summary>Caça e decisões</summary><p style="white-space:pre-line" id="sample2"></p><p style="white-space:pre-line" id="decision2"></p></details><section class="card"><h2>Catálogo local</h2><p id="wiki2" class="muted"></p><label>Pesquisar nas fichas e na Wiki<input id="find2" type="search" placeholder="Arma, material ou efeito"></label><div id="results2"></div></section>';
        $('#back2').onclick = () => show(0);
        const search = () => {
          const box = $('#results2');
          box.replaceChildren();
          const clean = (x) =>
            String(x)
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .toLowerCase();
          const query = clean($('#find2').value.trim());
          const add = (title, text) => {
            const el = document.createElement('details'),
              h = document.createElement('summary'),
              p = document.createElement('p');
            h.textContent = title;
            p.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere';
            p.textContent = text;
            el.append(h, p);
            box.append(el);
          };
          for (const t of ai.inventory.filter((x) => clean(x.name).includes(query)).slice(0, 35))
            add(
              t.name + ' · ⚔ ' + fmt(t.power),
              'Nota ' +
                (t.grade ?? '—') +
                ' · ' +
                (t.forge || '') +
                ' · Q ' +
                (t.quality || '—') +
                ' · IV ' +
                (t.roll || '—') +
                '\n' +
                new Date(t.seen).toLocaleString('pt-BR'),
            );
          for (const [title, body] of Object.entries(meta?.pages || {}))
            if (clean(title + ' ' + body).includes(query)) add(title, body);
          if (!box.children.length) box.textContent = 'Nenhuma ficha conhecida para esta busca.';
        };
        $('#find2').oninput = search;
        search();
        renderBrain();
      }

      function home() {
        root.innerHTML =
          '<section class="card accent"><h2 id="status"></h2><div id="live"></div><p id="huntProfit"></p><div id="import"></div>' +
          '</section><section><div id="quick"></div></section><details><summary>Tempo até o próximo nível</summary><div ' +
          'class="grid">' +
          Object.entries({
            hero: 'Nível atual',
            left: 'XP até o próximo',
            goal: 'Nível desejado',
            xp: 'XP por hora',
            mine: 'Mineração',
            kills: 'Abates por hora',
            gold: 'Ouro por hora',
            blocks: 'Blocos por hora',
          })
            .map(
              ([k, label]) =>
                '<label>' +
                label +
                '<input type="number" id="' +
                k +
                '" value="' +
                state[k] +
                '" min="' +
                (['hero', 'mine', 'goal'].includes(k) ? 1 : 0) +
                '" max="999999999999"></label>',
            )
            .join('') +
          ('</div><div id="estimate"></div></details><details><summary>Dicas de equipamento e caça</summary>' +
            '<div id="next"></div><div class="row"><button data-tab="1">Revisar peças</button><button ' +
            'data-tab="2">Planejar forja</button></div></details>');
        root.querySelectorAll('input').forEach(
          (el) =>
            (el.oninput = () => {
              if (el.value && el.validity.valid) {
                state[el.id] = Number(el.value);
                mods.save();
              }
              calc();
            }),
        );
        root
          .querySelectorAll('[data-tab]')
          .forEach((b) => (b.onclick = () => show(+b.dataset.tab)));
        buildHome();
        const forecast = document.createElement('section');
        forecast.className = 'card';
        forecast.innerHTML =
          '<h2>Simulador local</h2><p class="muted" id="simClock"></p><p style="white-space:pre-line" id="simLine"></p><details><summary>Decisões anteriores</summary><p style="white-space:pre-line" id="simLog"></p><small>Estimativas desta sessão. Consulte as notificações para confirmar o resultado.</small></details>';
        root.firstElementChild.after(forecast);
        simpleHome();
        renderSim();
        calc();
        display();
      }
      function calc() {
        const { hero, left, goal, xp, kills, mine } = state;
        const target =
          goal > hero &&
          goal <= 1000 &&
          xp > 0 &&
          left <= total(hero + 1) - total(hero) &&
          ![...root.querySelectorAll('input')].some((e) => !e.value || !e.validity.valid);
        const diff = total(goal) - total(hero + 1) + left;
        if ($('#timeNow')) { $('#timeNow').textContent=target?duration(diff/xp):'Calculando'; $('#timeLabel').textContent='Até o nível '+fmt(goal); }
        $('#estimate').innerHTML = target
          ? '<div class="grid"><div><strong class="metric good">' +
            duration(diff / xp) +
            '</strong>até o nível ' +
            goal +
            '</div><div><strong class="metric">' +
            fmt(diff) +
            '</strong>XP restantes</div></div><p class="muted">Se o ritmo continuar igual.</p>'
          : '<p class="warn">Aguardando XP e ritmo da caça. Escolha um nível maior que o atual.</p>';
        const p = state.items.find((t) => t.slot === 'Picareta' && t.equipped);
        $('#next').innerHTML =
          (p?.material === 'Madeira' && mine >= 25
            ? '<p><b class="good">Picareta de Pedra primeiro.</b> Com Mineração 25 ou mais, ela libera Veios ' +
              'de Ferro. Confira o rendimento de cobre antes de mudar de camada.</p>'
            : '') +
          (state.items.some((t) => t.grade >= 3.5)
            ? '<p>Reserve as peças de nota 3,5 ou maior. Confira o Poder antes de substituir uma peça.</p>'
            : '') +
          ('<p>Compare duas áreas por períodos iguais, com os mesmos bônus. Observe XP, mortes, consertos e ' +
            'poções. O ouro exibido por hora pode não representar o lucro.</p><p class="muted">Com ') +
          fmt(kills) +
          ' abates/h, a taxa base de 0,68% sugere ' +
          (kills * 0.0068).toFixed(2).replace('.', ',') +
          ' equipamentos/h na caça comum. Estimativa sem bônus.</p>';
      }
      let stamp = 0,
        changes = [],
        lastMove = 0;
      for (const e of ['pointerdown', 'keydown', 'wheel'])
        document.addEventListener(e, () => (lastMove = Date.now()), {
          passive: true,
          capture: true,
          signal,
        });
      function display() {
        if (current !== 0) return;
        $('#status').textContent = latest
          ? [account, latest.zone, latest.layer].filter(Boolean).join(' • ')
          : 'Aguardando a caçada';
        $('#live').innerHTML = [
          ['XP por hora', latest?.xp],
          ['Ouro por hora', latest?.gold],
          ['Abates por hora', latest?.kills],
          ['Poções', latest?.pots],
        ]
          .map(
            ([label, n]) =>
              '<div>' +
              label +
              '<strong>' +
              (Number.isFinite(n) ? fmt(n) : '—') +
              '</strong></div>',
          )
          .join('');
        renderBrain();
        showEconomy();
        drawQuick();
        $('#import').textContent = stamp
          ? 'Mochila lida às ' +
            new Date(stamp).toLocaleTimeString('pt-BR') +
            ' • ' +
            state.items.length +
            ' peças com as equipadas. ' +
            (changes.length
              ? changes.map((c) => c.name + ' · ' + c.reason).join('  /  ')
              : 'Sem troca recomendada.')
          : 'Aguardando a tela de caça livre para ler a mochila.';
      }
      function mark() {
        const grid = document.querySelector('#panel .moc .mgrid');
        if (!grid?.offsetWidth) return;
        const label = changes.map((c) => c.name + ' +' + c.gain).join('   •   ');
        let line = grid.parentElement.querySelector('.gigi-sug');
        if (!line) {
          line = document.createElement('div');
          line.className = 'gigi-sug';
          line.style.cssText =
            'font:bold 16px Segoe UI,Arial,sans-serif;color:#ffe194;padding:6px 2px;line-height:1.35';
          grid.before(line);
        }
        const message = stamp
          ? 'Gigi ⚔ ' +
            (label || 'Sem aumento de Poder detectado') +
            ' · ' +
            new Date(stamp).toLocaleTimeString('pt-BR')
          : 'Gigi • Leitura ao voltar à caça';
        if (line.textContent !== message) line.textContent = message;
        for (const box of grid.querySelectorAll('.msl[data-id]')) {
          const c = changes.find((i) => i.id === box.dataset.id);
          const old = box.querySelector('.gigi-up');
          if (!c) {
            old?.remove();
            continue;
          }
          if (old) continue;
          const tag = document.createElement('b');
          tag.className = 'gigi-up';
          tag.textContent = '↑' + c.gain;
          tag.style.cssText =
            'position:absolute;top:0;left:0;background:#305218;color:#d5ff9c;font: bold 14px Arial;' +
            'padding:1px 3px;pointer-events:none;z-index:2';
          box.append(tag);
        }
      }
      function altarCandidates(items, offers, mats, allowed = allowedAtAltar()) {
        if (![items, offers, mats].every(Array.isArray) || !mats.length) return [];
        const slots = ['Arma', 'Picareta', 'Capacete', 'Peitoral', 'Calças', 'Botas', 'Amuleto'];
        const tier = (t) => mats.indexOf(t.material === 'Couro' ? 'Madeira' : t.material);
        const usableId = (id) => typeof id === 'string' && id.trim().length > 0;
        const validPower = (p) => Number.isSafeInteger(p) && p > 0;
        const uniqueBy = (rows, key) => {
          const index = new Map();
          for (const row of rows) {
            const value = row?.[key];
            index.set(value, index.has(value) ? null : row);
          }
          return index;
        };
        const inventory = uniqueBy(items, 'id');
        const altar = uniqueBy(offers, 'id');
        const equipped = uniqueBy(
          items.filter((i) => i?.equipped === true),
          'slot',
        );
        const eligible = [];
        for (const [id, offer] of altar) {
          if (!offer || !usableId(id)) continue;
          const item = inventory.get(id);
          if (
            !item ||
            teamKeeps(item) || !allowed.includes(item.material) ||
            !slots.includes(item.slot) ||
            item.equipped !== false
          )
            continue;
          if (
            item.verified !== true ||
            item.protected !== false ||
            item.rare !== false ||
            item.locked ||
            item.enchanted ||
            item.refined ||
            item.rune
          )
            continue;
          if (
            !Number.isFinite(item.grade) ||
            item.grade < 3.5 ||
            item.grade > 10 ||
            !validPower(item.power) ||
            tier(item) < 0
          )
            continue;
          if (
            typeof item.name !== 'string' ||
            !item.name.endsWith(' de ' + item.material) ||
            /Brilhante|Rel[ií]quia|Forja\s*(IV|V|4|5)\b|★|\+\d|encantad[oa]|refinad[oa]|com runa|inestimável/i.test(
              item.name,
            )
          )
            continue;
          if (
            offer.name !== item.name ||
            offer.grade !== item.grade ||
            offer.power !== item.power ||
            !Number.isSafeInteger(offer.points) ||
            offer.points < 10 ||
            offer.points > 1000
          )
            continue;
          const worn = equipped.get(item.slot);
          if (
            !worn ||
            !usableId(worn.id) ||
            inventory.get(worn.id) !== worn ||
            !validPower(worn.power) ||
            worn.power <= item.power
          )
            continue;
          eligible.push(offer);
        }
        return eligible.sort(
          (a, b) =>
            tier(inventory.get(a.id)) - tier(inventory.get(b.id)) ||
            a.grade - b.grade ||
            a.power - b.power,
        );
      }

      const altar = (state.altar ??= {
        enabled: false,
        status: 'Aguardando leitura',
      });
      let position = '',
        buildText = '';
      const weaponName = (t) => t?.name?.split(' de ')[0];
      function weaponRate(t, line) {
        const kind = weaponName(t);
        if (!['Espada', 'Machado', 'Maça', 'Lança', 'Arco', 'Grimório'].includes(kind)) return 0;
        const ranged = ['Arco', 'Grimório'].includes(kind);
        const cfg = meta?.params?.formation || {};
        if (solo) return cfg.solo ?? 100;
        if (line === 'Frente') return ranged ? (cfg.frontRanged ?? 92) : (cfg.frontOther ?? 100);
        if (line === 'Atrás')
          return ranged || kind === 'Lança' ? (cfg.backReach ?? 100) : (cfg.backMelee ?? 70);
        return 0;
      }
      // Só a interação com a Formação transfere o controle desse painel ao jogador.
      // Só gerencia o painel aberto por esta instância. O jogo pode desenhá-lo no quadro seguinte.
      let ownedFormation=null;
      function releaseFormation(job){
        if(!job||ownedFormation!==job)return;
        ownedFormation=null;
        clearTimeout(job.timer);
        job.observer?.disconnect();
        job.style.remove();
      }
      function inspectFormation(button,visit){
        if(ownedFormation||!button?.isConnected||button.disabled||!button.offsetWidth||
          !player()||document.querySelector('#fpan:not([hidden])'))return false;
        const job={owner:formationInput,start:Date.now(),style:document.createElement('style'),closing:0,tries:0};
        ownedFormation=job;
        job.style.textContent='#fpan:not([hidden]){visibility:hidden!important;pointer-events:none!important}';
        document.head.append(job.style);
        const valid=()=>ownedFormation===job&&formationInput===job.owner&&player()&&host.isConnected;
        function finish(){
          clearTimeout(job.timer);
          if(!valid())return releaseFormation(job);
          const p=document.querySelector('#fpan:not([hidden])'),now=Date.now();
          if(!p&&(job.closing||now-job.start>=3500))return releaseFormation(job);
          if(p){
            const close=p.querySelector('[data-a=fopen]:not(:disabled)');
            if(!job.closing&&p.querySelectorAll('select[data-ch=fslot]').length===4&&close){
              job.closing=now;
              try{visit(p)}catch(err){diagnose('Leitura da formação',err)}
            }
            if(!job.closing&&now-job.start>1200)job.closing=now;
            if(job.closing&&valid()&&(!job.tries||now-job.last>=600)){
              if(job.tries>=3||now-job.closing>3000){
                releaseFormation(job);
                notice('Não consegui fechar a Formação. Feche no × para retomar.');
                return;
              }
              const exit=p.querySelector('[data-a=fopen]:not(:disabled)')||
                document.querySelector('.fgbt.on[data-a=fopen]:not(:disabled)');
              if(exit?.isConnected){
                job.tries++;job.last=now;
                exit.click();
                if(!document.querySelector('#fpan:not([hidden])'))return releaseFormation(job);
              }
            }
          }
          if(valid())job.timer=setTimeout(finish,90);
        }
        const panel=document.querySelector('#fpan');
        job.observer=new MutationObserver(()=>{if(valid())finish()});
        if(panel)job.observer.observe(panel,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
        try{button.click();finish()}catch(err){releaseFormation(job);throw err}
        return true;
      }
      signal.addEventListener('abort',()=>releaseFormation(ownedFormation),{once:true});
      let formationInput = 0, formationSeen = 0, formationKey = "";
      for (const type of ['pointerdown','keydown','click','change']) {
        document.addEventListener(type, event => {
          if (event.isTrusted && event.target?.closest?.('#fpan, [data-a=fopen]')) {
            releaseFormation(ownedFormation);
            formationInput++;formationSeen=0;stamp=0;
            if((event.type==='change'&&event.target.matches('[data-ch=fslot],[data-ch=faim]'))||
              (event.type==='click'&&event.target.closest('[data-a=fk]'))){
              lineupCfg.pending=null;lineupCfg.aimPending=null;lineupCfg.aimStudy=null;ai.anchor=null;lineupCfg.manualUntil=Date.now()+600000;
              lineupText('Posições manuais por 10 minutos.');mods.save();
            }
          }
        }, {capture:true,signal});
      }
      function readPosition() {
        const q = (s) => document.querySelector(s),
          open = q('.fgbt[data-a=fopen]');
        const before = q('#fpan:not([hidden])');
        const key=JSON.stringify(party?.members.map(m=>[m.id,m.name]));
        const needsOpen = !before && (key!==formationKey||Date.now()-formationSeen>120000||!q('#fpan select[data-ch=fslot]')) && open?.offsetWidth;
        if(needsOpen){
          let result='';
          inspectFormation(open,()=>{result=position=readPosition();stamp=Date.now()-26500});
          return result;
        }
        {
          const visible=q('#fpan:not([hidden])');
          const rows=[...document.querySelectorAll('#fpan .frow select[data-ch=fslot]')];
          const fresh=visible||(!needsOpen&&key===formationKey&&Date.now()-formationSeen<=120000);
          const at=(id,name)=>fresh?rows.filter(e=>e.value.split(':')[1]===String(id)&&e.selectedOptions[0]?.textContent.trim()===name):[];
          for(const m of party?.members||[]){
            const own=at(+m.id+1,m.name);
            m.line=own.length===1?own[0].closest('.frow')?.querySelector('.frl b')?.textContent.trim()||'':'';
          }
          const found=at(0,account);
          if(visible&&found.length===1){formationSeen=Date.now();formationKey=key}
          solo=found.length===1&&rows.filter(x=>!x.value.endsWith(':-1')).length===1;
          if (found.length !== 1) return '';
          return found[0].closest('.frow').querySelector('.frl b')?.textContent.trim() || '';
        }
      }
      function comparePower(t, worn) {
        const c = t.comparison;
        if (t.slot !== 'Arma') {
          if (c?.reference === worn.id && c.delta < 0) return 0;
          return t.power - worn.power;
        }
        if (!position && weaponName(t) === weaponName(worn)) return t.power - worn.power;
        if (c?.metric === 'Dano por segundo' && c.reference === worn.id && position) {
          if(c.includesPosition)return c.delta;
          return (
            Math.round(
              c.estimate * weaponRate(t, position) -
                (c.estimate - c.delta) * weaponRate(worn, position),
            ) / 100
          );
        }
        if (weaponName(t) === weaponName(worn)) return t.power - worn.power;
        const a = weaponRate(t, position),
          b = weaponRate(worn, position);
        return a && b ? Math.round(t.power * a - worn.power * b) / 100 : 0;
      }
      function altarInfo() {
        if ($('#altarText'))
          $('#altarText').textContent =
            'Material do herói · ' + altarTarget() + ' · ' + (altar.status || '');
        if ($('#formationInfo'))
          $('#formationInfo').textContent = buildText || 'Aguardando leitura da formação';
      }
      function altarUI() {
        const section = document.createElement('section');
        section.className = 'card';
        section.innerHTML =
          '<h2>Formação</h2><p id="formationInfo"></p><h2>Altar</h2><label><input id="autoAltar" type="checkbox"> Preparar ferro e avaliar sobras</label><p id="altarText" class="good"></p><p class="muted">Veja os pesos no radar de mercado. O estudo não consome peças nem lingotes.</p><label><input id="executeAltar282" type="checkbox"> Sacrificar sobras recomendadas e resgatar aos 1.000 pontos</label><label><input type="checkbox" id="bars283"> Oferecer lingotes recomendados e resgatar o bônus de mineração</label>';
        $('#potForm').closest('section').before(section);
        const panel=document.createElement('section');panel.className='card';
        panel.innerHTML='<h2>Formação</h2><label><input id="autoLineup" type="checkbox"> Ajustar frente e retaguarda</label><p class="good" id="lineupState"></p><p>Prioriza a sobrevivência após morte ou recuo. Mudar as posições à mão pausa o ajuste por 10 minutos.</p>';
        section.before(panel);
        for(const [key,label] of [['study','Aprender com o ranking'],['learnAim','Testar alvos em caçadas seguras']]){
          const row=document.createElement('label'),input=document.createElement('input');
          input.type='checkbox';input.checked=lineupCfg[key]!==false;
          input.onchange=()=>{lineupCfg[key]=input.checked;
            if(key==='study')state.publicMeta.enabled=input.checked;
            if(key==='learnAim'){lineupCfg.aimStudy=null;lineupCfg.aimPending=null}
            mods.save();};
          row.append(input,' '+label);panel.append(row);
        }
        const control=$('#autoLineup');control.checked=lineupCfg.enabled;
        lineupText(lineupCfg.enabled?(lineupCfg.status||'Aguardando a próxima caçada.'):'Posições manuais.');
        control.onchange=()=>{
          lineupCfg.enabled=control.checked;lineupCfg.manualUntil=0;lineupCfg.next=0;lineupCfg.pending=null;
          lineupText(control.checked?'Aguardando a próxima leitura.':'Posições manuais.');mods.save();
        };
        $('#autoAltar').checked = altar.enabled;
        $('#bars283').checked=altar.bars283===true;
        $('#bars283').onchange=e=>{
          altar.bars283=e.isTrusted&&e.target.checked;
          if(altar.bars283)altar.hold284=null;
          e.target.checked=altar.bars283;
          mods.save();
        };
        $('#executeAltar282').checked=altar.execute282===true;
        $('#executeAltar282').onchange=e=>{
          altar.execute282=e.isTrusted&&e.target.checked;
          e.target.checked=altar.execute282;
          mods.save();
        };
        $('#autoAltar').onchange = (e) => {
          altar.enabled = e.target.checked;
          mods.save();
        };
        altarInfo();
      }
      const altarMats =
        'Madeira Pedra Cobre Ferro Ouro Diamante Esmeralda Obsidiana Ametista Rubi Abissal Celestial Primordial'.split(
          ' ',
        );
      const altarLevels = [1, 5, 15, 40, 80, 200, 500, 1000, 2500, 6000, 15000, 40000, 100000];
      function altarTier() {
        const raw = document.querySelector('.prof .lvn')?.textContent.trim() || '';
        if (!/^(?:[1-9]\d*|[1-9]\d{0,2}(?:\.\d{3})+)$/.test(raw)) return -1;
        const lv = Number(raw.replaceAll('.', ''));
        return Number.isSafeInteger(lv)
          ? altarLevels.reduce((last, v, i) => (lv >= v ? i : last), -1)
          : -1;
      }
      function altarTarget() {
        const tier = altarTier();
        return tier < 0 ? 'Aguardando nível' : tier === 0 ? 'Madeira / Couro' : altarMats[tier];
      }
      function allowedAtAltar() {
        const p = document.querySelector('#panel');
        if (!player() || !p?.querySelector('[data-g=moc][data-k=altar][aria-pressed=true]'))
          return [];
        const tier = altarTier();
        if (tier < 0) return [];
        const floor=Math.max(0,tier-2);
        const lines=[...p.innerText.matchAll(/Seu nível aceita peças de ([^\n.]+) pra cima\./gi)];
        if(lines.length){
          if(lines.length!==1||/Seu nível só aceita peças de/i.test(p.innerText))return [];
          const material=lines[0][1].trim();
          if(material!==altarMats[floor]&&!(floor===0&&material==='Madeira / Couro'))return [];
          return altarMats.slice(floor,tier+1).concat(floor===0?['Couro']:[]);
        }
        const labels = [...p.innerText.matchAll(/Seu nível só aceita peças de ([^\n.]+)\./gi)];
        if (labels.length !== 1) return [];
        const text = labels[0][1].trim();
        const allowed = tier === 0 ? ['Madeira', 'Couro'] : [altarMats[tier]];
        const listed = text.split(/\s*(?:\/| e | ou )\s*/);
        return listed.length && listed.every((v) => allowed.includes(v)) ? listed : [];
      }

      function wins283(row){
        return row.complete===true&&row.decision==='Altar'&&
          row.scores[2]>=Math.max(row.scores[0],row.scores[1])+3;
      }
      function plan283(rows,stock,n){
        const target=[200,500,1000,2000,4000].find(x=>x>n);
        if(!Number.isSafeInteger(n)||n<0||!target)return;
        const choices=rows.filter(r=>!r.id&&r.mining===n&&wins283(r)&&r.need===target-n&&
          Number.isSafeInteger(r.stock)&&r.reserve>=500&&r.stock-r.need>=r.reserve&&
          stock.filter(x=>x.name===r.name).length===1&&stock.some(x=>x.name===r.name&&x.qty===r.stock));
        return choices.sort((a,b)=>altarMats.indexOf(a.name.slice(11))-altarMats.indexOf(b.name.slice(11)))[0];
      }
      function mining283(p,update){
        const root=p.querySelector('.altm'),modal=document.querySelector('#modal');
        if(!root||!modal||modal.offsetWidth)return false;
        const txt=e=>e?.textContent.trim().replace(/\s+/g,' ')||'';
        const num=e=>/^\d{1,3}(?:\.\d{3})*$|^\d+$/.test(txt(e))?Number(txt(e).replaceAll('.','')):NaN;
        const points=()=>num(root.querySelector('.altbar + p b'));
        const n=points(),now=Date.now(),job=altar.job283;
        const stock=[...root.querySelectorAll('button[data-a=altmpick]')].map(el=>({
          el,name:'Lingote de '+txt(el.querySelector('span')),qty:num(el.querySelector('small'))
        }));
        const pause=()=>{
          altar.bars283=false;altar.hold284={at:now,job:altar.job283,points:n,reason:'resultado da oferta ou resgate incerto'};altar.job283=null;
          const check=shadow.querySelector('#bars283');if(check)check.checked=false;
          update('Mineração pausada · confira o altar antes de reativar');notice(altar.status);
          return false;
        };
        if((!job||job.phase==='ready')&&altar.retry284>now)return false;
        if(job){
          if(job.phase==='redeem'&&n===0){
            altar.job283=null;altar.last283={...job,confirmed:now};
            update('Bônus de mineração confirmado · '+job.name+' ×'+job.qty);
            notice(altar.status);return true;
          }
          if(job.phase==='offer'&&n===job.target&&stock.some(x=>x.name===job.name&&x.qty>=job.left&&x.qty<job.left+job.qty)){
            job.phase='ready';job.time=now;update('Oferta confirmada · '+n+' lingotes');
          }
          if(job.phase!=='ready'&&now-job.time>90000)return pause();
          if(job.phase!=='ready'||!altar.bars283||n!==job.target)return false;
        }
        if(altar.bars283!==true||altar.hold284||!player()||!(hudStock()>escapeStock()+2))return false;
        const row=job?null:plan283(studyRows282(now),stock,n);
        if(!job&&(!row||row.name!=='Lingote de Ferro'||altarTier()<0||row.reserve!==(altarMats[altarTier()+1]===row.name.slice(11)?524:500)))return false;
        const pick=job?root.querySelector('button[data-a=altmred]'):stock.find(x=>x.name===row.name)?.el;
        if(!pick?.offsetWidth||pick.disabled||points()!==n||
          (job?txt(pick)!=='Resgatar':pick.title!==row.name||!altarMats.includes(row.name.slice(11))))return false;
        if(!simGate({action:'Altar',item:job?'Resgate de mineração':row.name+' ×'+row.need,
          materials:job?[]:[{name:row.name,have:row.stock,qty:row.need,keep:row.reserve}],benefit:'Mineração · '+fmt(job?n:n+row.need)+' lingotes'}))return false;
        pick.click();
        const box=modal.querySelector('#mbody'),yes=box?.querySelector('button[data-a=myes]');
        const abort=()=>{
          const cancel=box?.querySelector('button[data-a=mclose]');
          if(txt(cancel)==='Cancelar')cancel.click();
          if(job?.phase==='ready'){job.time=now;altar.retry284=now+300000;update('Resgate pendente · nova leitura em 5 min');return false;}
          altar.retry284=now+300000;
          altar.note284='Oferta não confirmada · janela divergente · nova leitura em 5 min';
          update(altar.note284);return false;
        };
        if(!modal.offsetWidth||!yes?.offsetWidth||yes.disabled||!player()||points()!==n)return abort();
        if(job){
          const hours={200:'8 h',500:'1 dia',1000:'2,5 dias',2000:'6 dias',4000:'14 dias'}[n];
          const text=txt(box.querySelector('p'));
          if(!hours||txt(yes)!=='Resgatar'||txt(box.querySelector('h3'))!=='Resgatar'||
            !text.includes('+20% de XP de mineração por '+hours+'.')||
            !text.includes('usa '+fmt(n)+' lingotes.')||!text.includes('A barra volta a zero.'))return abort();
          job.phase='redeem';job.time=now;
        }else{
          if(txt(yes)!=='Oferecer'||txt(box.querySelector('h3'))!=='Oferecer '+row.name||
            txt(box.querySelector('p'))!=='Você tem '+fmt(row.stock)+'. Os lingotes somem para sempre.'||
            num(box.querySelector('#sqT'))!==n+row.need||
            !['#sqN','#sqR'].every(s=>Number(box.querySelector(s)?.value)===row.need)||
            !wins283(studyRows282(Date.now()).find(x=>x.name===row.name&&x.stock===row.stock&&x.mining===n)||{}))return abort();
          altar.job283={phase:'offer',time:now,name:row.name,qty:row.need,left:row.stock-row.need,target:n+row.need};
        }
        update('Mineração · aguardando confirmação de '+(job?'resgate':'oferta'));
        stamp=now-23500;yes.click();return true;
      }

      function altarTick(inv) {
        if (
          !altar.enabled ||
          !clearGame() ||
          Date.now() - stamp > 3000 ||
          inv.items.filter((t) => !t.equipped).length !== inv.count
        )
          return false;
        const q = (s) => document.querySelector(s),
          p = q('#panel'),
          tab = q('.tab[data-k=mochila]');
        if (!p || !tab?.offsetWidth) return false;
        const sub = (k) => p.querySelector('[data-g=moc][data-k="' + k + '"]'),
          go = (k) => {
            if (sub(k)?.getAttribute('aria-pressed') !== 'true') sub(k)?.click();
            return sub(k)?.getAttribute('aria-pressed') === 'true';
          };
        const btn = (a) => p.querySelector('button[data-a="' + a + '"]');
        const points = () =>
          Number(p.querySelector('.altbar + p b')?.innerText.trim().replace(/\./g, ''));
        const readOffers = () =>
          [...p.querySelectorAll('button[data-a=altpick]')].map((el) => ({
            id: el.dataset.id,
            name: el.querySelector('b')?.innerText.trim(),
            grade: Number(el.innerText.match(/\bN\s*(\d+,\d+)/)?.[1].replace(',', '.')),
            power: Number(
              el
                .querySelector('.pwc')
                ?.innerText.match(/⚔\s*([\d.]+)/)?.[1]
                .replace(/\./g, ''),
            ),
            points: Number(
              el
                .querySelector('.pts')
                ?.innerText.match(/^\+([\d.]+)$/)?.[1]
                .replace(/\./g, ''),
            ),
            el,
          }));
        let orig, selection;
        const idle = () =>
          btn('altsac')?.innerText.trim() === 'Sacrificar 0' && btn('altsac').disabled;
        const update = (msg) => {
          altar.status = msg;
          altarInfo();
          mods.save();
        };
        tab.click();
        try {
          orig = p.querySelector('[data-g=moc][aria-pressed=true]')?.dataset.k;
          if (!orig || !go('altar')) return false;
          const n = points();
          if (!Number.isInteger(n) || n < 0 || n > 1000) return false;
          const pending = altar.pending;
          if (pending) {
            const ok = pending.redeem
              ? n === 0
              : n === Math.min(1000, pending.before + pending.points) &&
                !inv.items.some((t) => t.id === pending.id);
            if (!ok && Date.now() - pending.time < 45000) return false;
            altar.pending = null;
            if (!ok) {
              altar.execute282=false;
              altar.enabled = false;
              update('Altar pausado · resultado não confirmado');
              notice(altar.status);
              return false;
            }
            notice(
              pending.redeem
                ? 'Altar · resgate confirmado'
                : 'Altar · ' + pending.name + ' +' + pending.points + ' pontos',
            );
          }
          update(fmt(n) + '/1.000 pontos');
          if(!idle()||!player())return false;
          if(altar.bars283===true||altar.job283){
            if(mining283(p,update))return true;
            if(altar.job283||!altar.enabled||q('#modal')?.offsetWidth)return false;
          }
          if(altar.execute282!==true||!(hudStock()>escapeStock()+2))return false;
          const submit = (button, job) => {
            if (
              !button?.offsetWidth ||
              button.disabled ||
              !player() ||
              !altar.enabled ||
              (!job.redeem && !allowedAtAltar().includes(job.material)) ||
              points() !== n ||
              q('#modal')?.offsetWidth
            )
              return false;
            const gain = job.redeem ? 0 : Math.min(1000 - n, job.points);
            if (
              !simGate({
                action: 'Altar',
                item: job.name,
                benefit: job.redeem
                  ? '1.000 pontos → bônus de XP'
                  : fmt(n) +
                    ' → ' +
                    fmt(n + gain) +
                    ' pontos · ' +
                    fmt(job.points - gain) +
                    ' excedentes',
                reason:
                  !job.redeem && (!Number.isSafeInteger(gain) || gain <= 0)
                    ? 'Sem pontos confirmados.'
                    : '',
              })
            )
              return false;
            altar.pending = { ...job, before: n, time: Date.now() };
            update('Aguardando confirmação · ' + job.name);
            stamp = Date.now() - 23500;
            button.click();
            confirmAltar(job);
            return true;
          };
          if (n === 1000) {
            const b = btn('altred');
            return (
              b?.innerText.trim() === 'Resgatar' && submit(b, { name: 'Resgate', redeem: true })
            );
          }
          const allowed = allowedAtAltar();
          if (!allowed.length) {
            update(fmt(n) + '/1.000 pontos · aguardando confirmação do material no Altar');
            return false;
          }
          const offers = altarCandidates(inv.items, readOffers(), altarMats, allowed)
            .filter(o=>studyRows282(Date.now()).some(x=>x.id===o.id&&x.points===o.points&&x.before===n&&n+x.points<=1000&&wins283(x)));
          if(!offers.length){update(fmt(n)+'/1.000 · sem sobras de nota 3,5+ elegíveis');return false}
          offers.sort((a,b)=>Math.max(0,n+a.points-1000)-Math.max(0,n+b.points-1000));
          for (const offer of offers) {
            const t = inv.items.find((i) => i.id === offer.id),
              w = inv.items.find((i) => i.equipped && i.slot === t.slot);
            if (
              !w ||
              preserve(t) ||
              t.comparison?.delta >= 0 ||
              state.items.find((i) => i.id === t.id)?.manualLock ||
              (t.slot === 'Arma' && weaponName(t) !== weaponName(w))
            )
              continue;
            if (!go('eq')) return false;
            const valid = withFicha(
              w,
              (box) =>
                wornByPlayer(box) &&
                box.querySelector('[data-a=lock]')?.dataset.id === w.id &&
                Number(
                  box
                    .querySelector('.pwc')
                    ?.textContent.match(/⚔\s*([\d.]+)/)?.[1]
                    .replace(/\./g, ''),
                ) === w.power,
            );
            if (!valid) continue;
            const safe = withFicha(t, (box) => {
              const info = detailsFor(t, box);
              const delta = box.innerText.match(/Tempo até cair[^\n]*\t([+−-]?[\d.,]+)/)?.[1];
              return (
                info.verified &&
                !info.protected &&
                !/Qualidade\s+[\d.,]+\s*·\s*(Rara|Épica|Lendária)/i.test(box.innerText) &&
                !delta?.startsWith('+') &&
                !/runa equipada|encantad[oa]|refinad[oa]/i.test(box.innerText)
              );
            });
            if (!safe || !go('altar') || !idle() || points() !== n) continue;
            const candidate = altarCandidates(inv.items, readOffers(), altarMats).find(
              (o) => o.id === t.id && o.points === offer.points,
            );
            if (!candidate?.el.offsetWidth || candidate.el.disabled || !player()) continue;
            selection = t.id;
            candidate.el.click();
            const b = btn('altsac'),
              preview = p.querySelector('.altbar + p')?.innerText;
            if (
              b?.innerText.trim() !== 'Sacrificar 1' ||
              !preview?.endsWith('selecionados: +' + fmt(offer.points))
            )
              return false;
            const done = submit(b, {
              name: t.name,
              id: t.id,
              points: offer.points,
              material: t.material,
            });
            if (done) selection = null;
            return done;
          }
          return false;
        } finally {
          if (!q('#modal')?.offsetWidth) {
            if (selection && btn('altsac')?.innerText === 'Sacrificar 1')
              readOffers()
                .find((o) => o.id === selection)
                ?.el.click();
            if (orig) go(orig);
            q('.side [data-a=pclose]')?.click();
          }
        }
      }
      function confirmAltar(job) {
        const box = document.querySelector('#mbody');
        if (!document.querySelector('#modal')?.offsetWidth || !box || !player()) return;
        const yes = box.querySelector('button[data-a=myes]');
        const text = box.innerText.trim();
        if (!job.redeem && !allowedAtAltar().includes(job.material)) {
          const cancel = box.querySelector('button[data-a=mclose]');
          if (
            cancel?.innerText.trim() === 'Cancelar' &&
            box.querySelector('button[data-a=myes]')?.innerText === 'Sacrificar'
          )
            cancel.click();
          altar.pending = null;
          notice('Altar · material mudou. Sacrifício cancelado.');
          return;
        }
        const safe = job.redeem
          ? /resgatar/i.test(text) &&
            /XP/i.test(text) &&
            /14 dias|336 h/.test(text) &&
            !/(diamante|ouro|sacrificar)/i.test(text) &&
            /^Resgatar/.test(yes?.innerText || '')
          : /^Sacrificar 1 (?:item\? Ele some|itens\? Eles somem) para sempre\. Cancelar Sacrificar$/.test(text.replace(/\s+/g,' ')) &&
            yes?.innerText === 'Sacrificar';
        if (safe && yes?.offsetWidth && !yes.disabled) yes.click();
        else {
          altar.enabled = false;
          altar.status = 'Altar pausado · confirmação diferente';
          notice(altar.status);
        }
      }
      // As fichas arredondam para baixo e abreviam o dano a partir de 100 mil.
      function cardDamageNumber(text){
        const m=String(text).trim().match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?:\s+(mil|mi|bi|tri))?$/);
        if(!m||m[2]&&!m[3])return;
        const scale=({mil:1e3,mi:1e6,bi:1e9,tri:1e12})[m[3]]||1;
        const part=Number(m[1].replace(/\./g,'')+'.'+(m[2]||'0'));
        const value=Math.round(part*scale);
        const step=scale===1?1:scale/(part>=100?1:part>=10?10:100);
        if(!Number.isSafeInteger(value)||value<=0||value%step!==0)return;
        return {value,step};
      }
      function cardDamage(box,item,worn,emptyOwner){
        const table=box.querySelector?.('.fxp[data-k=cmp]:not([hidden]) .cmp.fxc');
        if(!table||!table.textContent.includes('a fila da formação'))return;
        const title=table.querySelector('.cmph');
        if(!title)return;
        if(worn){
          const names=[...title.querySelectorAll('.fxvs .fxit b')].map(b=>b.textContent.trim());
          if(names.length!==2||names[0]!==worn.name||names[1]!==item.name)return;
        }else if(!emptyOwner||title.textContent.trim()!=='Se '+emptyOwner+' equipar (espaço vazio)')return;
        const rows=[...table.querySelectorAll('tr')].filter(r=>r.cells[0]?.textContent.trim()==='Dano por segundo');
        if(rows.length!==1||rows[0].cells.length!==3)return;
        const [,value,change]=[...rows[0].cells].map(c=>c.textContent.trim());
        const after=cardDamageNumber(value);
        if(!after)return;
        const estimate=after.value;
        let delta=0,uncertainty=Math.max(1,(estimate+after.step)*.000501);
        if(change!=='—'){
          const diff=change.match(/^([+−-])\s*(.+)$/);
          const amount=diff&&cardDamageNumber(diff[2]);
          if(!amount)return;
          delta=(diff[1]==='+'?1:-1)*amount.value;
          // No prejuízo, a parte truncada pode consumir o ganho do outro herói.
          uncertainty=delta<0?amount.step:0;
        }
        if(worn&&estimate<=delta)return;
        return {metric:'Dano por segundo',estimate,delta,uncertainty,reference:worn?.id??null,
          includesPosition:true,firstFit:!worn};
      }
      function readComparison(t, box, items) {
        const w = items.find((i) => i.equipped && i.slot === t.slot);
        if (!w || t.equipped) return;
        if(t.slot==='Arma'){
          const c=cardDamage(box,t,w);
          if(c){t.comparison=c;return}
        }
        if(armorSlot(t.slot)||t.slot==='Picareta'){
          const metric=t.slot==='Picareta'?'Rendimento da mina':'Tempo até cair';
          const table=box.querySelector?.('.fxp[data-k=cmp]:not([hidden]) .cmp.fxc');
          const labels=[...table?.querySelectorAll('.cmph .fxvs .fxit b')||[]].map(b=>b.textContent.trim());
          const rows=[...table?.querySelectorAll('tr')||[]].filter(r=>r.cells[0]?.textContent.trim()===metric);
          if(labels.length===2&&labels[0]===w.name&&labels[1]===t.name&&rows.length===1&&rows[0].cells.length===3){
            const [,value,diff]=[...rows[0].cells].map(c=>c.textContent.trim().replace(/\s/g,'').replace(/s$/,'').replace('−','-'));
            const seconds=x=>/^[+\-]?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(x)?Number(x.replaceAll('.','').replace(',','.')):NaN;
            const estimate=seconds(value),delta=diff==='—'?0:seconds(diff);
            if(Number.isFinite(estimate)&&Number.isFinite(delta)&&estimate>0&&estimate>delta){
              t.comparison={metric,estimate,delta,reference:w.id};return;
            }
          }
        }
        const text = box.innerText;
        if (!text.includes('No lugar de\n' + w.name + '\n→\n' + t.name)) return;
        const line = text
          .split('\n')
          .find((s) => /^(Tempo até cair|Dano por segundo|Rendimento da mina)\t/.test(s));
        if (!line) return;
        const parse = (x) =>
          Number(x?.replace(/ s$/, '').replace(/\./g, '').replace(',', '.').replace('−', '-'));
        const [metric, value, diff] = line.split('\t');
        const estimate = parse(value),
          delta = diff === '—' ? 0 : parse(diff);
        if (
          !Number.isFinite(estimate) ||
          !Number.isFinite(delta) ||
          estimate <= 0 ||
          estimate <= delta
        )
          return;
        t.comparison = {
          metric,
          estimate,
          delta,
          reference: w.id,
          includesPosition: text.includes('a fila da formação'),
        };
      }

      let emptyPick260=false;
      const pickMats260='Madeira Pedra Cobre Ferro Ouro Diamante Esmeralda Obsidiana Ametista Rubi Abissal Celestial Primordial'.split(' ');
      const pickTier260=t=>pickMats260.indexOf(t?.material);
      function targetPick260(){
        const layer=latest?.layer?.trim();
        const k=['Superfície','Rocha Rasa','Veios de Ferro','Galerias de Ouro','Gruta Cristalina','Veio Esmeraldino','Basalto Negro','Geodo Violeta','Coração Rubro','Fossa Abissal','Fenda Celeste','Núcleo Primordial'].indexOf(layer);
        return k<0?-1:Math.min(k+1,11);
      }
      function coverMine260(list){
        const picks=list.filter(t=>t.slot==='Picareta'),old=picks.filter(t=>t.equipped),ref=old[0];
        if(holdGear()||ai.trial||old.length>1||ref?.manualLock||changes.some(t=>t.rollback))return;
        const goal=targetPick260(),level=pickTier260(ref);
        if(ref&&(level<0||goal<1))return;
        if(!ref&&!emptyPick260)return;
        const rank=t=>Math.min(goal,pickTier260(t));
        changes=changes.filter(t=>t.slot!=='Picareta'||rank(t)>=rank(ref));
        const t=picks.filter(t=>!t.equipped&&t.id&&t.id!==policy.skip&&!t.manualLock&&t.power>0&&
          !(ai.blocked[t.id]>Date.now())&&t.usablePick260&&list.filter(x=>x.id===t.id).length===1&&
          (ref?rank(t)>rank(ref):t.firstFit)).sort((a,b)=>rank(b)-rank(a)||b.power-a.power)[0];
        if(!t)return;
        changes=changes.filter(t=>t.slot!=='Picareta');
        changes.unshift({...t,reference:ref?.id,firstFit:!ref,reason:ref?'Libera mais minérios nesta camada':'Primeira picareta'});
      }
      function firstGear(list){
        if(holdGear()||ai.trial||changes.some(t=>t.rollback))return;
        for(const slot of Object.keys(names)){
          const old=list.filter(t=>t.slot===slot&&t.equipped);
          if(old.length&&(slot!=='Amuleto'||old.length!==1))continue;
          const free=list.filter(t=>t.slot===slot&&t.equipped===false&&t.id&&t.id!==policy.skip&&t.power>0&&
            !t.manualLock&&!(ai.blocked[t.id]>Date.now())&&list.filter(x=>x.id===t.id).length===1);
          if(old.length&&!free.some(t=>Number.isFinite(t.attackDiff)))continue;
          changes=changes.filter(t=>t.slot!==slot);
          const t=free.filter(t=>old.length?t.attackDiff>0:t.firstFit)
            .sort((a,b)=>(b.attack||0)-(a.attack||0)||b.power-a.power)[0];
          if(t)changes.unshift({...t,reference:old[0]?.id,firstFit:!old.length,gain:t.attackDiff||t.power,
            reason:(!old.length?'Espaço vazio':'Melhora de ataque')+(t.attackDiff>0?' · +'+fmt(t.attackDiff)+(slot==='Arma'?' dano/s':' de ataque'):'')});
        }
      }
      function sync(inv) {
        emptyPick260=inv.emptyPick260===true;
        party=inv.squad;
        if (latest.hero) state.hero = latest.hero;
        if (latest.mine) state.mine = latest.mine;
        position = readPosition();
        if(position && party?.valid && party.members.every(m=>m.line)){
          const lineup=[[account,position],...party.members.map(m=>[m.name,m.line])].map(pair=>pair.join(' · ')).join(' / ');
          if(state.observedFormation&&state.observedFormation!==lineup) logAlert('Formação','Posições atualizadas · '+lineup);
          state.observedFormation=lineup;
        }
        const weapon = inv.items.find((t) => t.slot === 'Arma' && t.equipped);
        buildText =
          position && weapon
            ? (solo ? 'Solo' : position) +
              ' · ' +
              weapon.name +
              ' · ' +
              weaponRate(weapon, position) +
              '% da força. ' +
              (position === 'Frente'
                ? 'Prioridade defensiva na linha de frente.'
                : 'Lança, arco e grimório rendem 100% atrás.')
            : 'Formação não identificada. Troca entre tipos de arma pausada.';
        altarInfo();
        reconcileDrops(inv.items);
        const prev = state.items;
        const list = inv.items.map((t) => {
          const old = prev.find((i) => i.id === t.id);
          return {
            ...t,
            manualLock: old?.manualLock === true,
            locked: t.locked || old?.manualLock === true || t.grade >= 3.5,
          };
        });
        catalog.update(list);
        const changed = JSON.stringify(list) !== JSON.stringify(prev);
        if(changed)gearRev259++;
        state.items = list;teamInfo();
        stamp = Date.now();
        saleSummary();
        const m = inv.materials,
          o = (state.oficina ??= {});
        if (Object.keys(m).length) {
          o.coal = m['Carvão'] || 0;
          o.planks = m['Tábua'] || 0;
          o.stock ??= {};
          for (const name of 'Cobre Ferro Ouro Diamante Esmeralda Obsidiana Ametista Rubi Abissal Celestial Primordial'.split(
            ' ',
          )) {
            const row = (o.stock[name] ??= { amount: 2 });
            row.bars = m['Lingote de ' + name] || 0;
            row.ore = m['Minério de ' + name] || 0;
          }
        }
        o.held = [
          0,
          ...['de Bronze', 'de Prata', 'de Ouro', 'Estelar'].map(
            (n) => inv.consumables['Fluxo ' + n] || 0,
          ),
        ];
        state.supplies = { ...m, ...inv.consumables };
        ai.wornSince = Object.fromEntries(
          list.filter((t) => t.equipped).map((t) => [t.id, ai.wornSince?.[t.id] || Date.now()]),
        );
        buildCycle(list);firstGear(list);frontDefense(list);coverMine260(list);
        const hint = changes[0];
        toggle.dataset.caption = hint
          ? '⚔ ' +
            hint.name +
            (hint.percent?' +'+hint.percent+'%':'') +
            (changes.length > 1 ? ' · mais ' + (changes.length - 1) : '')
          : 'Gigi • ' + inv.count + ' na mochila';
        if (sheet.hidden) toggle.textContent = toggle.dataset.caption;
        if (changed && current === 1 && !root.querySelector('#ci-item-form')) show(1);
        mods.save();
      }
      const prices = {
        'Poção Pequena': 40,
        'Poção Média': 250,
        'Poção Grande': 500,
        'Poção Suprema': 1200,
        'Poção de Ressuscitar': 4000,
        'Poção de Ressuscitar Encantada': 6000,
      };
      function createCatalog({ state, save }) {
        const slots = ['Arma', 'Picareta', 'Capacete', 'Peitoral', 'Calças', 'Botas', 'Amuleto'];
        const db = (state.itemCatalog ??= {});
        const gold = (n) => n.toLocaleString('pt-BR');
        const note = (n) =>
          n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const price = (n) => Number.isSafeInteger(n) && n > 0;
        const validGrade = (n) => Number.isFinite(n) && n >= 0 && n <= 10;
        const validId = (t) => typeof t?.id === 'string' && t.id.trim().length > 0;
        const key = (t) => JSON.stringify([t.id, t.slot, t.name, t.grade, t.power]);
        const complete = (t) =>
          validId(t) &&
          slots.includes(t.slot) &&
          typeof t.name === 'string' &&
          t.name.trim() &&
          validGrade(t.grade) &&
          price(t.power);
        const get = (t) => (complete(t) ? db[key(t)] : null);
        const limit = () =>
          Number.isFinite(state.sales?.threshold)
            ? Math.min(3.5, Math.max(0, state.sales.threshold))
            : 0;
        const verified = (r) =>
          r?.verified === true && typeof r.protected === 'boolean' && price(r.npc);
        function hydrate(t) {
          const r = get(t);
          t.verified = verified(r);
          t.protected = r?.protected === true;
          t.npc = t.verified ? r.npc : null;
        }
        function trim(active) {
          const ids = Object.keys(db);
          if (ids.length <= 400) return false;
          const keep = new Set(active.filter(complete).map(key));
          const archived = ids.filter((k) => !keep.has(k)).sort((a, b) => db[b].seen - db[a].seen);
          const drop = archived.slice(Math.max(0, 400 - keep.size));
          drop.forEach((k) => delete db[k]);
          return drop.length > 0;
        }
        function update(items = state.items) {
          let dirty = false;
          for (const t of items) {
            if (complete(t) && !get(t)) {
              db[key(t)] = { seen: Date.now() };
              dirty = true;
            }
            hydrate(t);
          }
          if (trim(items) || dirty) save();
          return items;
        }
        function enrich(t, details) {
          if (!complete(t)) return false;
          const valid = verified(details),
            k = key(t);
          const row = {
            npc: valid ? details.npc : null,
            protected: details?.protected === true,
            verified: valid,
          };
          const old = db[k];
          db[k] = { ...row, seen: Date.now() };
          hydrate(t);
          for (const twin of state.items || [])
            if (complete(twin) && key(twin) === k) hydrate(twin);
          if (
            trim([...(state.items || []), t]) ||
            !old ||
            Object.keys(row).some((x) => row[x] !== old[x])
          )
            save();
          return valid;
        }
        function evaluate(t, items = state.items,proof=null) {
          const invalid = (reason) => ({ eligible: false, reason, delta: null });
          if (!validId(t) || !Array.isArray(items)) return invalid('Sem identificação');
          const match = items.filter((i) => i.id === t.id);
          if (match.length !== 1 || key(match[0]) !== key(t))
            return invalid('Identificação incerta');
          if (!slots.includes(t.slot)) return invalid('Espaço desconhecido');
          if(!t.equipped&&teamKeeps(t)&&proof?.(t)!==true)return invalid('Reservado para a equipe');
          if (t.equipped === true || match[0].equipped === true) return invalid('Em uso');
          if (t.equipped !== false || match[0].equipped !== false)
            return invalid('Uso não confirmado');
          const worn = items.filter((i) => i.slot === t.slot && i.equipped === true);
          if (
            worn.length !== 1 ||
            !validId(worn[0]) ||
            items.filter((i) => i.id === worn[0].id).length !== 1
          )
            return invalid('Sem referência única');
          if (!price(worn[0].power) || !price(t.power)) return invalid('Aguardando Poder');
          const delta = t.power - worn[0].power;
          const keep = (reason) => ({ eligible: false, reason, delta });
          if (['Arma','Picareta'].includes(t.slot) && proof?.(t)!==true)
            return keep('Aguardando comparação da equipe no lote NPC');
          if (preserve(t)) return keep('Em análise de build');
          if (t.comparison?.delta >= 0) return keep(t.comparison.delta ? 'Melhora ' + t.comparison.metric : 'Empate na ficha');
          if (!validGrade(t.grade)) return keep('Aguardando nota');
          if (!complete(t)) return keep('Aguardando identificação');
          if (t.grade >= limit()) return keep('Nota protegida');
          if ([t, match[0]].some((i) => i.locked)) return keep('Bloqueio manual');
          if (
            [t, match[0]].some((i) => i.rare || i.protected) ||
            get(t)?.protected ||
            /Brilhante|Rel[ií]quia|Forja\s*(IV|V|4|5)\b|★|\+\d/i.test(t.name)
          )
            return keep('Peça especial ou protegida');
          if (delta >= 0 && t.slot!=='Picareta') return keep(delta ? 'Maior Poder' : 'Mesmo Poder');
          if (!verified(get(t))) return keep('Aguardando ficha do NPC');
          return { eligible: true, reason: 'Abaixo da equipada', delta };
        }
        let mode = 'all',
          slot = '';
        function render(root) {
          const all = state.items || [];
          const rows = all.map((t) => ({ t, ...evaluate(t, all) }));
          const ready = rows.filter((x) => x.eligible);
          const visible = rows.filter(
            (x) =>
              (!slot || x.t.slot === slot) &&
              (mode === 'all' ||
                (mode === 'wear' && x.t.equipped) ||
                (mode === 'sell' && x.eligible) ||
                (mode === 'keep' && !x.eligible && !x.t.equipped)),
          );
          visible.sort(
            (a, b) =>
              slots.indexOf(a.t.slot) - slots.indexOf(b.t.slot) ||
              (b.t.power || 0) - (a.t.power || 0),
          );
          root.innerHTML =
            '<section class="card"><h2>Mochila</h2><p class="good" data-sum></p><p class="muted" data-how>' +
            '</p><div class="grid"><label>Espaço<select id="ci-slot"></select></label><label>Mostrar<select ' +
            'id="ci-mode"></select></label></div></section><div data-list></div>';
          const find = (q) => root.querySelector(q);
          find('[data-sum]').textContent =
            ready.length +
            ' de ' +
            rows.length +
            ' para o NPC · ' +
            gold(ready.reduce((n, x) => n + get(x.t).npc, 0)) +
            ' ouro';
          find('[data-how]').textContent =
            'Venda automática ' +
            (state.sales?.enabled ? 'ligada' : 'desligada') +
            ' · Guarda nota ' +
            note(limit()) +
            ' ou maior e empates de Poder.';
          function options(id, pairs, value, apply) {
            const select = find(id);
            for (const [k, label] of pairs) select.add(new Option(label, k));
            select.value = value;
            select.onchange = () => {
              apply(select.value);
              render(root);
              find(id).focus({ preventScroll: true });
            };
          }
          options(
            '#ci-slot',
            [['', 'Todos'], ...slots.map((s) => [s, s])],
            slot,
            (v) => (slot = v),
          );
          options(
            '#ci-mode',
            [
              ['all', 'Tudo'],
              ['wear', 'Em uso'],
              ['sell', 'Para o NPC'],
              ['keep', 'Guardados'],
            ],
            mode,
            (v) => (mode = v),
          );
          const list = find('[data-list]');
          if (!visible.length)
            list.textContent = all.length
              ? 'Nenhuma peça neste filtro.'
              : 'Aguardando a próxima leitura da mochila.';
          for (const { t, eligible, reason, delta } of visible) {
            const card = document.createElement('article');
            card.className = 'card';
            const line = (name, text, cls = '') => {
              const node = document.createElement(name);
              node.className = cls;
              node.textContent = text;
              card.append(node);
              return node;
            };
            line('div', t.slot + (t.equipped ? ' · Em uso' : ''), 'muted');
            line('h3', t.name || 'Peça sem identificação');
            const stats=line('div','','easyGrid');
            numberTiles(stats,[['Poder',price(t.power)?gold(t.power):'—'],['Nota',validGrade(t.grade)?note(t.grade):'—']]);
            if (delta !== null)
              line(
                'div',
                delta === 0
                  ? 'Mesmo Poder da equipada'
                  : (delta > 0 ? '+' : '−') +
                      gold(Math.abs(delta)) +
                      ' de Poder em relação à equipada',
                delta > 0 ? 'good' : 'muted',
              );
            const row = get(t);
            if (verified(row)) line('div', 'NPC · ' + gold(row.npc) + ' ouro');
            const label = t.equipped
              ? 'Equipada'
              : eligible
                ? state.sales?.enabled
                  ? 'Na fila do NPC'
                  : 'Pode vender ao NPC'
                : 'Guardar · ' + reason;
            line('p', label, eligible ? 'warn' : 'good');
            if (
              !t.equipped &&
              validId(t) &&
              validGrade(t.grade) &&
              t.grade < limit() &&
              all.filter((i) => i.id === t.id).length === 1
            ) {
              const lock = line('button', t.locked ? 'Remover bloqueio manual' : 'Bloquear venda');
              lock.type = 'button';
              lock.setAttribute('aria-pressed', String(!!t.locked));
              lock.onclick = () => {
                const now = state.items.find((i) => i.id === t.id && key(i) === key(t));
                if (!now) return;
                now.locked = !now.locked;
                now.manualLock = now.locked;
                save();
                render(root);
              };
            }
            list.append(card);
          }
        }
        return { update, render, evaluate, enrich };
      }

      const sales = (state.sales ??= { enabled: false, threshold: 3.5 });
      if (!Number.isFinite(sales.threshold) || sales.threshold > 3.5 || sales.threshold < 0)
        sales.threshold = 3.5;
      const catalog = createCatalog({ state, save: mods.save });
      if (!sales.individualV2) {
        sales.individualV2 = true;
        sales.pending = null;
        mods.save();
      }
      const verifiedAt = new Map();
      // Uma peça só sai se a equipe inteira perder dano e houver uma reserva melhor do mesmo tipo.
      function bagPage(p){
        return p.querySelector('.mopg [data-a=mpg][aria-pressed=true]')?.dataset.k;
      }
      function turnBag(p,k){
        if(k==null||bagPage(p)===k)return;
        const target=[...p.querySelectorAll('.mopg button[data-a=mpg]')].find(b=>b.dataset.k===k);
        if(target?.offsetWidth&&!target.disabled&&player())target.click();
        else if(/^\d+$/.test(k)){
          for(let step=0;step<20&&bagPage(p)!==k;step++){
            const current=bagPage(p);
            if(!/^\d+$/.test(current)||!player())break;
            const dir=Number(current)<Number(k)?'+1':'-1';
            const arrow=p.querySelector('.mopg button[data-a=mpg][data-k="'+dir+'"]');
            if(!arrow?.offsetWidth||arrow.disabled)break;
            arrow.click();if(bagPage(p)===current)break;
          }
        }
        if(bagPage(p)===k)for(const tile of p.querySelectorAll('.msl[data-a=ficha][data-id]'))pageHint256.set(tile.dataset.id,k);
      }
      function findBagTile(p,id){
        const find=()=>[...p.querySelectorAll('.msl[data-a=ficha]')].find(b=>b.dataset.id===id&&b.offsetWidth);
        const found=find(),page=bagPage(p);
        if(found||page==null||!/^\d+$/.test(page))return found;
        // O jogo omite páginas intermediárias com reticências. Indexe os IDs ao passar.
        const keys=[...p.querySelectorAll('.mopg button[data-a=mpg]')].map(b=>b.dataset.k).filter(k=>/^\d+$/.test(k));
        const last=Math.max(0,...keys.map(Number));
        const hint=pageHint256.get(id);
        const pages=new Set([hint,...Array.from({length:Math.min(25,last+1)},(_,i)=>String(i))]);
        const start=performance.now();
        for(const k of pages){
          if(k==null||k===page||Number(k)>last)continue;
          if(performance.now()-start>180||!player())break;
          turnBag(p,k);
          if(bagPage(p)!==k)break;
          const tile=find();
          if(tile){pageHint256.set(id,k);return tile}
        }
      }
      let sheet276=null,nextSheet276=0;
      function weaponNow276(box,id){
        const who=()=>box.querySelector('[data-a=fcmp].on')?.dataset.h;
        const before=who();
        const pick=h=>box.querySelector('[data-a=fcmp][data-h="'+h+'"]');
        if(!/^(?:-1|0|1|2)$/.test(id)||(!before&&id!=='-1'))return;
        try{
          if(before&&before!==id){
            const b=pick(id);if(!b?.offsetWidth||b.disabled)return;b.click();
            if(who()!==id)return;
          }
          const table=box.querySelector('.fxp[data-k=cmp] .cmp.fxc');
          if(table?.querySelector('.cmph')?.textContent.trim()!=='Equipado agora')return;
          const rows=[...table.querySelectorAll('tr')].filter(r=>r.cells[0]?.textContent.trim()==='Dano por segundo');
          if(rows.length!==1||rows[0].cells.length!==2)return;
          return cardDamageNumber(rows[0].cells[1].textContent)?.value;
        }finally{
          if(before&&who()!==before)pick(before)?.click();
        }
      }
      function measureWeapons276(items,squad){
        const now=Date.now(),p=document.querySelector('#panel');
        if(now<nextSheet276||!p||!squad?.valid||!player()||policy.pending||policy.wait||
          hudStock()<=escapeStock()+3||!latest?.zone||mapa.inErmos260())return;
        nextSheet276=now+60000;
        const people=[{id:'-1',weapon:items.find(x=>x.slot==='Arma'&&x.equipped)},
          ...squad.members.map(m=>({id:m.id,weapon:m.worn.Arma}))];
        if(people.some(m=>!m.weapon?.id))return;
        partyPicker(p,select=>{
          let sum=0;
          for(const {id,weapon} of people){
            if(!player()||!select(id))return;
            const n=withFicha({...weapon,equipped:true,slot:'Arma'},box=>weaponNow276(box,id),id);
            if(!Number.isFinite(n)||n<=0)return;
            sum+=n;
          }
          sheet276={at:now,area:latest.zone,level:latest.hero,total:sum,
            gear:context256(items,squad),boosts:boostSignature275()};
          host.dataset.sheetDps=String(sum);
        });
      }
      function sheetValue276(at){
        if(!sheet276||at-sheet276.at>180000||at<sheet276.at||sheet276.area!==latest?.zone||
          sheet276.level!==latest?.hero||sheet276.boosts!==boostSignature275()||
          sheet276.gear!==context256(state.items,party))return null;
        return sheet276.total;
      }
      function withFicha(t, fn, owner="-1") {
        const p = document.querySelector('#panel'),
          box = document.querySelector('#mbody'),
          modal = document.querySelector('#modal');
        if (!p?.querySelector('.moc') || !box || !modal || modal.offsetWidth || !t.id) return;
        const find = (parent, sel) =>
          [...parent.querySelectorAll(sel)].find((b) => b.dataset.id === t.id && b.offsetWidth);
        const pageBefore=t.equipped?null:bagPage(p);
        try {
          if (t.equipped) {
            const slot = p.querySelector(
              '[data-a=tpick][data-h="'+owner+'"][data-s=' + names[t.slot] + ']',
            );
            if (!slot?.offsetWidth) return;
            slot.click();
          }
          const tile = t.equipped
            ? find(box, '.icard[data-a=ficha]')
            : findBagTile(p,t.id);
          if (!tile || tile.disabled) return;
          tile.click();
          if (!box.querySelector('.ficha') || !modal.offsetWidth) return;
          return fn(box);
        } finally {
          if (modal.offsetWidth && box.querySelector('.ficha,.icard'))
            box.querySelector('[data-a=mclose]')?.click();
          if(pageBefore!=null&&!modal.offsetWidth)turnBag(p,pageBefore);
        }
      }
      function detailsFor(t, box) {
        const text = box.innerText,
          lock = box.querySelector('button[data-a=lock]'),
          button = box.querySelector('button[data-a=sellit]');
        const power = Number(
          box
            .querySelector('.pwc')
            ?.textContent.match(/⚔\s*([\d.]+)/)?.[1]
            ?.replace(/\./g, ''),
        );
        const grade = Number(text.match(/\bN\s+(\d+,\d+)/)?.[1]?.replace(',', '.'));
        const npc = Number(text.match(/NPC paga\s+([\d.]+)\s+de ouro/i)?.[1]?.replace(/\./g, ''));
        const value = Number(
          button?.textContent
            .trim()
            .match(/^Vender ao NPC\s*·\s*([\d.]+)$/)?.[1]
            ?.replace(/\./g, ''),
        );
        const forja = text.match(/\bForja (I{1,3}|IV|V)\b/)?.[1];
        const verified = !!(
          lock?.dataset.id === t.id &&
          power === t.power &&
          grade === t.grade &&
          text.split('\n').some((line) => line.trim() === t.name) &&
          npc > 0 &&
          Number.isSafeInteger(npc)
        );
        const protectedItem =
          !verified ||
          t.equipped ||
          !['I', 'II', 'III'].includes(forja) ||
          lock.className !== 'btn' ||
          lock.textContent.trim() !== '★ Coleção' ||
          lock.getAttribute('aria-pressed') === 'true' ||
          button?.dataset.id !== t.id ||
          button?.disabled ||
          value !== npc ||
          box.querySelector('[data-a=equip]')?.dataset.id !== t.id ||
          /brilhante|relíquia|em uso por|refinado|com runa|encantado|inestimável/i.test(text);
        return { npc: verified ? npc : null, protected: protectedItem, verified };
      }
      // Reaproveitar só a comparação. A venda continua reabrindo e validando as duas fichas.
      const compare256=new Map(),pageHint256=new Map();
      let pendingCards256=null, nextCards256=0;
      function context256(items,squad){
        return JSON.stringify([latest?.zone,latest?.hero,position,ai.revision,squad?.valid,
          items.filter(t=>t.equipped).map(t=>[t.id,t.power,t.grade]),
          squad?.members.map(m=>[m.id,m.line,Object.values(m.worn).map(t=>[t?.id,t?.power])])]);
      }
      function collectCards256(items,squad){
        catalog.update(items);
        guarded('DPS equipado',()=>measureWeapons276(items,squad));
        const ctx=context256(items,squad), time=Date.now(), waiting=[];
        const ids=new Set(items.map(t=>t.id));
        for(const map of [compare256,pageHint256,verifiedAt])for(const id of map.keys())if(!ids.has(id))map.delete(id);
        for(const t of items){
          if(!t.id||!t.power||!Number.isFinite(t.grade))continue;
          const row=compare256.get(t.id);
          if(row&&row.ctx===ctx&&row.power===t.power&&row.grade===t.grade&&row.name===t.name&&
             row.slot===t.slot&&row.equipped===t.equipped&&time-row.at<(row.ok?240000:40000)){
            Object.assign(t,row.hero);
            for(const m of squad?.members||[]){
              const data=row.team[m.id];
              if(data)for(const [metric,value] of Object.entries(data))(m[metric]??={})[t.id]=value;
            }
          }else waiting.push(t);
        }
        const score=t=>t.firstFit?1e9:t.id&&bank.trial?.name===t.name&&!bank.trial.ids.includes(t.id)?5e8:t.equipped?1e8:t.power;
        waiting.sort((a,b)=>score(b)-score(a));
        pendingCards256={items,squad,ctx,waiting,at:time};
        nextCards256=time+1100;
        scanCards256(1);
        guarded('Comparar armas da equipe',()=>refreshWeapons293(items,squad));
      }
      function scanCards256(max){
        const job=pendingCards256;
        if(!job?.waiting.length)return;
        const {items,squad,ctx,waiting}=job;
        const start=performance.now();
        for(let j=0;j<max&&waiting.length&&(j===0||performance.now()-start<18);j++){
          const t=waiting.shift();
          const time=Date.now();
          const info=inspectCard256(t,items,squad);
          const hero={},team={};
          for(const k of ['comparison','charm','attack','attackDiff'])if(t[k]!=null)hero[k]=t[k];
          for(const m of squad?.members||[]){
            const data=team[m.id]={};
            for(const k of ['dps','defense','charms','yields'])if(m[k]?.[t.id])data[k]=m[k][t.id];
          }
          compare256.set(t.id,{ctx,power:t.power,grade:t.grade,name:t.name,slot:t.slot,
            equipped:t.equipped,at:time,ok:!!info?.verified,hero,team});
        }
      }
      function continueCards256(){
        const now=Date.now(),job=pendingCards256;
        if(!job?.waiting.length||now<nextCards256||now-job.at>30000||backgroundStale()||(!sheet.hidden&&current!==0)||
           now-lastMove<2200||!clearGame()||!player()||policy.pending||policy.wait||state.partnerWait||
           state.armorSwap||holdGear()||sales.pending||altar.pending||hudStock()<=escapeStock()||
           document.querySelector('#loot')?.children.length||context256(job.items,job.squad)!==job.ctx)return;
        nextCards256=now+3200;
        const p=document.querySelector('#panel'),tab=document.querySelector('.tab[data-a=tab][data-k=mochila]');
        if(!p||!tab?.offsetWidth)return;
        tab.click();
        try{
          if(!p.querySelector('.moc')||!p.querySelector('[data-g=moc][data-k=eq][aria-pressed=true]')||
            p.querySelector('.moside[data-h]')?.dataset.h!=='-1')return;
          scanCards256(document.hidden?1:2);
        }finally{
          if(p.querySelector('.moc')&&p.offsetWidth)document.querySelector('.side [data-a=pclose]')?.click();
        }
      }
      function inspectCard256(t,items,squad){
        const time=Date.now();

          const info = withFicha(t, (box) => {
            readComparison(t, box, items);
            readTeamDps(box,t,squad,items);
            if(!t.equipped&&(t.firstFit||t.slot==='Amuleto')){
              const text=box.innerText;
              const row=text.split('\n').find(r=>r.startsWith((t.slot==='Arma'?'Dano por segundo':'Ataque')+'\t'));
              const n=v=>Number(v?.replace(/\./g,'').replace(',','.').replace('−','-'));
              const parts=row?.split('\t');
              if(parts&&n(parts[1])>0&&(!t.firstFit||text.includes('Se equipar (espaço vazio)'))){
                t.attack=n(parts[1]);t.attackDiff=parts[2]==='—'?0:n(parts[2]);
              }
            }
            const details = detailsFor(t, box);
            if (
              t.equipped &&
              t.slot === 'Arma' &&
              wornByPlayer(box) &&
              box.querySelector('[data-a=lock]')?.dataset.id === t.id
            ) {
              const tab = box.querySelector('[data-a=ftab][data-k=up]');
              if (tab?.offsetWidth && !tab.disabled) {
                tab.click();
                const actions = [...box.querySelectorAll('button,[role=button]')]
                  .filter((b) => b.offsetWidth)
                  .map((b) => b.innerText.trim() + ' ' + (b.title || ''));
                const direct = actions.find((x) =>
                  /evolu|promover|mudar material|trocar material|converter|transformar em/i.test(x),
                );
                if (
                  direct ||
                  box.querySelector('[data-a=refine],[data-a=reforge],[data-a=encopen]')
                ) {
                  state.workshop.path = {
                    id: t.id,
                    name: t.name,
                    direct: direct?.trim().slice(0, 80) || '',
                    at: Date.now(),
                  };
                }
              }
            }
            return details;
          });
          verifiedAt.set(t.id, time);
          catalog.enrich(t, info || { npc: null, verified: false, protected: true });
          return info;
      }
      function saleCandidates() {
        return state.items
          .filter((t) => catalog.evaluate(t, state.items).eligible)
          .sort((a, b) => a.power - b.power);
      }
      function saleSummary() {
        const el = $('#salePreview');
        if (!el) return;
        const arr = saleCandidates();
        el.textContent =
          (!stamp
            ? 'Aguardando a mochila.'
            : arr.length +
              ' peça(s) elegível(is) · ' +
              fmt(arr.reduce((n, t) => n + t.npc, 0)) +
              ' de ouro') +
          (arr.length
            ? ' · ' +
              arr
                .slice(0, 3)
                .map((t) => t.name + ' (' + fmt(t.power) + ')')
                .join(', ')
            : '');
      }
      function renderSales() {
        const sec = document.createElement('section');
        sec.className = 'card';
        sec.innerHTML =
          '<h2>Vendas ao NPC</h2><label><input type="checkbox" id="saleOn"> Vender peças mais fracas' +
          '</label><label>Guardar a partir da nota<input id="saleLimit" type="number" min="0" max="3.5" ' +
          'step="0.01" required></label><p class="muted">O máximo é 3,50. Só vende abaixo do limite e com ' +
          'menos Poder, exceto picaretas, comparadas pelo rendimento e acesso a minérios. Empates, itens especiais e bloqueados ficam ' +
          'guardados.</p><p id="salePreview" class="good"></p><p id="saleState" class="warn"></p><p ' +
          'class="muted">Até 15 peças por lote conforme a margem de poções. A Gigi confere equipe, altar, Pix e preço do NPC. Para amuletos, exige uma opção superior por personagem, sem perder ataque, crítico ou resistência. Venda definitiva. Ao ativar, a Gigi desliga a venda automática do jogo. A coleta segue a mesma regra.</p>';
        const details=document.createElement('details'),title=document.createElement('summary'),list=document.createElement('div');
        title.textContent='Armas e picaretas · última análise por peça';
        list.style.cssText='max-height:300px;overflow:auto;white-space:pre-line';
        details.append(title,list);sec.append(details);
        const draw=()=>{
          if(!details.open)return;
          list.textContent=(sales.details292||[]).slice().reverse().filter(x=>state.items.some(t=>t.id===x.id&&!t.equipped)).map(x=>
            x.name+' · '+x.grade+' · #'+x.id.slice(-6)+' · '+new Date(x.at).toLocaleTimeString()+'\n'+x.reason+
            x.checks.map(c=>'\n'+c.owner+(c.line?' ('+c.line+')':'')+' vs. '+c.worn+' · '+
              (c.delta==null?'':(c.delta>0?'+':'')+c.delta+(x.name.startsWith('Picareta')?' rendimento':' DPS'))+
              (c.reason?' '+c.reason:'')).join('')).join('\n\n')||'Aguardando a próxima análise da mochila.';
        };
        details.ontoggle=draw;
        details.id='diag292';
        root.querySelector('#potForm').closest('section').before(sec);
        const on = $('#saleOn'),
          limit = $('#saleLimit');
        const refresh = () => {
          on.checked = sales.enabled;
          limit.value = sales.threshold.toFixed(2);
          $('#saleState').textContent = sales.enabled
            ? 'Venda automática ligada'
            : 'Vendas do assistente desligadas';
          saleSummary();
        };
        limit.onchange = () => {
          if (limit.reportValidity()) {
            sales.threshold = Number(limit.value);
            mods.save();
          }
          refresh();
        };
        on.onchange = () => {
          sales.enabled = on.checked;
          mods.save();
          refresh();
        };
        refresh();
      }
      const nativeAttempts = new Map();
      function nativeCheck(key) {
        return document.querySelector(
          '#cAuto input[type=checkbox]#au-' + key + '[data-ch=' + key + ']',
        );
      }
      function syncNative() {
        if (!player() || !host.isConnected) return;
        for (const [key, enabled, label] of [
          ['autosell', sales.enabled, 'Venda ao NPC'],
          ['autoloot', policy.loot, 'Coleta de loot'],
        ]) {
          const previous = nativeAttempts.get(key);
          if (enabled !== true) {
            nativeAttempts.delete(key);
            continue;
          }
          const el = nativeCheck(key);
          if (!el) continue;
          if (!el.checked) {
            if (previous?.sent) notice(label + ' · automação do jogo desligada. Gigi assumiu.');
            nativeAttempts.delete(key);
            continue;
          }
          if (previous && Date.now() - previous.at < 15000) continue;
          if (previous?.sent && !previous.warned)
            notice(label + ' · o jogo ainda indica que está ligada. Vou conferir novamente.');
          if (!clearGame() || !player()) continue;
          const blocked =
            el.disabled ||
            el.matches(':disabled,[aria-disabled=true]') ||
            !el.closest('label[for=au-' + key + ']');
          if (blocked) {
            if (!previous) notice(label + ' · o controle do jogo está bloqueado.');
            nativeAttempts.set(key, { at: Date.now() });
            continue;
          }
          if (el.isConnected && el.checked) {
            nativeAttempts.set(key, { sent: true, at: Date.now(), warned: !!previous?.sent });
            el.click();
            return;
          }
        }
      }
      function saleCycle() {
        if(sales.pending?.rows)return settle286(sales.pending);
        if (sales.pending) {
          const p = sales.pending;
          sales.pending = null;
          if (state.items.some((i) => i.id === p.id)) {
            sales.enabled = false;
            notice('Venda não confirmada. Vendas pausadas para evitar repetição.');
            if ($('#saleOn')) {
              $('#saleOn').checked = false;
              $('#saleState').textContent = 'Vendas pausadas';
            }
          } else {
            recordSale(p, !!p.receipt);
            notice(
              'Venda · ' +
                p.name +
                (Number.isFinite(p.grade) ? ' · nota ' + fmt(p.grade) : '') +
                ' · ' +
                fmt(p.npc) +
                ' ouro · ' +
                (p.receipt ? 'confirmada pelo NPC' : 'saída confirmada na mochila'),
            );
          }
          return;
        }
        return batch286();
      }
      function pixKeep286(t,slices,now){
        const key=({Arma:'arma',Picareta:'picareta',Amuleto:'amuleto'})[t.slot]||'arm';
        const s=slices?.[key+'brl'];
        if(!s||!(now>=s.at&&now-s.at<1800000))return true;
        return [s.asks,s.sales].some(v=>!v||v.partial!==false||!Array.isArray(v.rows)||
          v.rows.some(r=>r.name===t.name&&(!r.grade||r.grade<=t.grade+.25)));
      }
      function weak286(t,w,limit){
        return !!(t?.id&&w?.id&&t.equipped===false&&w.equipped===true&&w.slot===t.slot&&
          t.power>0&&w.power>0&&(t.slot==='Picareta'||t.power<w.power)&&Number.isFinite(t.grade)&&t.grade>=0&&t.grade<Math.min(3.5,limit)&&
          !t.locked&&!t.manualLock&&!t.protected&&t.rare===false&&!t.shiny268&&!t.relic268&&
          !t.refined&&!t.rune&&!t.enchanted&&/^Forja I{1,3}$/.test(t.forge));
      }
      function limit287(stock,low,escape,burn){
        if(![stock,low,escape].every(n=>Number.isSafeInteger(n)&&n>=0)||
           !Number.isFinite(burn)||burn<0||!enough286(stock,low,escape))return 0;
        const extra=stock-Math.max(low,escape+3);
        const margin=Math.max(2,Math.ceil(burn*3/60));
        return extra>=2*margin?15:extra>=margin?10:5;
      }
      function selected286(rows,ids,total,cap=15){
        return rows.length>0&&Number.isInteger(cap)&&rows.length<=Math.min(15,cap)&&rows.length===ids.length&&new Set(ids).size===ids.length&&
          new Set(rows.map(t=>t.id)).size===rows.length&&rows.every(t=>ids.includes(t.id)&&Number.isSafeInteger(t.npc)&&t.npc>0)&&
          Number.isSafeInteger(total)&&rows.reduce((n,t)=>n+t.npc,0)===total;
      }
      function settle286(p){
        const missing=p.rows.filter(t=>!state.items.some(x=>x.id===t.id));
        if(missing.length!==p.rows.length&&Date.now()-p.at<45000){stamp=Date.now()-24000;return}
        for(const t of missing)recordSale(t,false);
        sales.pending=null;
        const gold=missing.reduce((n,t)=>n+t.npc,0);
        sales.last286={at:Date.now(),count:missing.length,gold,expected:p.rows.length,cap:p.cap};
        if(missing.length!==p.rows.length){
          sales.enabled=false;
          sales.reason286='Lote incompleto · venda pausada para conferência';
          if($('#saleOn'))$('#saleOn').checked=false;
        }else sales.reason286='Saída confirmada na mochila · '+missing.length+(missing.length===1?' peça · ':' peças · ')+fmt(gold)+' ouro previsto';
        if($('#saleState'))$('#saleState').textContent=sales.reason286;
        notice('NPC · '+sales.reason286);mods.save();
      }
      const checked286=new Map();
      function enough286(stock,low,escape){return Number.isSafeInteger(stock)&&stock>=Math.max(low,escape+3)}
      function diagnose292(t,w,line,squad,hero='Herói'){
        const pick=t?.slot==='Picareta',slot=t?.slot,checks=[];
        const fail=reason=>({reason,checks});
        if(!squad?.valid||!Array.isArray(squad.members)||(!pick&&slot!=='Arma')||!t.id||t.equipped!==false||
          !w?.equipped||w.slot!==slot)return fail('Equipe ou referência incompleta');
        const seen=new Set([t.id]);
        const tier=x=>pickMats260.findIndex(m=>x?.name==='Picareta de '+m);
        for(const m of [null,...squad.members]){
          const gear=m?m.worn?.[slot]:w,pos=m?m.line:line;
          const c=m?(pick?m.yields:m.dps)?.[t.id]:t.comparison;
          const row={owner:m?.name||hero,worn:gear?.name||'—',line:pick?'':pos,delta:null,reason:''};
          checks.push(row);
          if(!gear?.id)row.reason='sem equipada';
          else if(seen.has(gear.id))row.reason='referência repetida';
          else if(m&&!m.options?.[slot]?.some(x=>x.id===t.id&&x.name===t.name&&x.power===t.power))row.reason='fora das opções';
          else if(!pick&&m?.bestWeapon===t.id)row.reason='melhor arma da formação';
          else if(!pick&&!['Frente','Atrás'].includes(pos))row.reason='posição desconhecida';
          else if(!c)row.reason='ficha sem comparação';
          else if(c.reference!==gear.id)row.reason='equipamento mudou';
          else if(pick?(c.metric!=='Rendimento da mina'||!Number.isFinite(c.delta)||!Number.isFinite(c.estimate)||
            c.estimate<=0||c.estimate<=c.delta):!score290(slot,c,gear,pos))row.reason=pick?'rendimento inválido':'DPS sem posição ou inválido';
          else{
            row.delta=c.delta;
            if(pick&&(tier(t)<0||tier(gear)<0||tier(t)>tier(gear)))row.reason='acesso a minérios';
            else if(c.delta>=0)row.reason=c.delta?'melhora':'empate';
          }
          seen.add(gear?.id);
        }
        const block=checks.find(x=>x.reason);
        return {checks,reason:block?block.owner+' · '+block.reason:''};
      }
      function inferior291(t,w,line,squad){
        return !diagnose292(t,w,line,squad).reason;
      }
      // Uma ficha só é comparável com outra medida contra o mesmo amuleto equipado.
      function dominates289(a,b){
        const keys=['attack','crit','res'];
        return !!(a?.reference&&a.reference===b?.reference&&
          keys.every(k=>Number.isFinite(a[k])&&Number.isFinite(b[k])&&a[k]>=b[k])&&
          keys.some(k=>a[k]>b[k]));
      }
      function replacements289(item,owners,pool,excluded){
        if(!item?.id||!owners.length||owners.length>4||new Set(owners.map(o=>o.id)).size!==owners.length)return null;
        const options=owners.map(({id,worn,front})=>{
          const t=item.stats[id];
          if(!worn||t?.reference!==worn)return [];
          if(dominates289({reference:worn,attack:0,crit:0,res:0},t))return [worn];
          const order=front?['res','attack','crit']:['attack','crit','res'];
          const compare=(a,b)=>{
            for(const k of order){
              const d=b.stats[id][k]-a.stats[id][k];if(d)return d;
            }
            return b.power-a.power;
          };
          return pool.filter(b=>b.id&&b.id!==item.id&&!excluded.has(b.id)&&
            !owners.some(o=>o.worn===b.id)&&dominates289(b.stats[id],t)).sort(compare).map(b=>b.id);
        });
        const chosen=[];
        function assign(i){
          if(i===owners.length)return true;
          for(const id of options[i].slice(0,owners.length)){
            if(chosen.includes(id))continue;
            chosen.push(id);if(assign(i+1))return true;chosen.pop();
          }
          return false;
        }
        return assign(0)?chosen:null;
      }

      function score290(slot,c,w,line){
        const weapon=slot==='Arma';
        if(!w?.id||c?.reference!==w.id||!Number.isFinite(c.delta)||!Number.isFinite(c.estimate)||
          c.estimate<=0||c.estimate<=c.delta||!Number.isFinite(c.uncertainty??0)||(c.uncertainty??0)<0)return null;
        if(weapon?(!['Frente','Atrás'].includes(line)||!c.includesPosition||c.metric!=='Dano por segundo'):
          (!['Capacete','Peitoral','Calças','Botas'].includes(slot)||c.metric!=='Tempo até cair'))return null;
        return c;
      }
      function beats290(slot,a,b,w,line){
        if(!score290(slot,a,w,line)||!score290(slot,b,w,line))return false;
        const margin=slot==='Arma'?Math.max(1,a.uncertainty||0,b.uncertainty||0):.1;
        return b.delta-a.delta>margin;
      }
      function distinct290(options,used=new Set(),i=0){
        if(i===options.length)return [];
        for(const id of options[i]){
          if(!id||used.has(id))continue;
          const rest=distinct290(options,new Set([...used,id]),i+1);
          if(rest)return [id,...rest];
        }
        return null;
      }

      function batch286(){
        const safe=()=>sales.enabled&&player()&&!policy.pending&&!policy.wait&&!state.partnerWait&&!state.armorSwap&&
          !holdGear()&&!ai.trial&&!altar.pending&&!altar.job283&&party?.valid&&!nativeCheck('autosell')?.checked&&
          enough286(hudStock(),healPlan().low,escapeStock())&&Date.now()-lastMove>=2200;
        if(!safe()||!clearGame()||!stamp||Date.now()-stamp>4000||mapa.inErmos260())return;
        const p=document.querySelector('#panel'),modal=document.querySelector('#modal'),tab=document.querySelector('.tab[data-a=tab][data-k=mochila]');
        if(!p||!modal||!tab?.offsetWidth)return;
        const q=s=>p.querySelector(s),txt=b=>b?.textContent.trim().replace(/\s+/g,' ')||'';
        const sub=k=>q('[data-g=moc][data-k="'+k+'"]'),mode=()=>q('button[data-a=selmode]');
        const worn=t=>state.items.find(x=>x.equipped&&x.slot===t.slot);
        const items=new Map(state.items.map(x=>[x.id,x]));
        if(items.size!==state.items.length)return;
        const now=Date.now(),rows=[],refs=new Map(),reserved=new Set();
        const reasons={};
        const skip=k=>{reasons[k]=(reasons[k]||0)+1};
        const owners=[{id:'-1',worn:state.items.find(x=>x.slot==='Amuleto'&&x.equipped)?.id,front:position==='Frente'},
          ...party.members.map(m=>({id:m.id,worn:m.worn.Amuleto?.id,front:m.line==='Frente'}))];
        const freshCharms=new Map(),proofs=new Map(),review=[];
        const charms=state.items.filter(t=>t.slot==='Amuleto'&&t.equipped===false);
        // O histórico só indica quais fichas abrir. A venda exige leitura nova no mesmo ciclo.
        const hints=(sales.charms289||[]).filter(h=>items.get(h.id)?.power===h.power&&
          items.get(h.id)?.equipped===false&&now-h.at<3600000);
        function available(t){
          return t?.slot==='Amuleto'&&t.equipped===false&&t.id&&
            party.members.every(m=>m.worn.Amuleto&&m.options.Amuleto?.some(x=>x.id===t.id&&x.power===t.power&&x.name===t.name));
        }
        function remember(t){
          if(!available(t)||!t.charm)return false;
          const stats={'-1':t.charm};
          for(const m of party.members)stats[m.id]=m.charms?.[t.id];
          if(!owners.every(o=>o.worn&&stats[o.id]?.reference===o.worn&&
             ['attack','crit','res'].every(k=>Number.isFinite(stats[o.id][k]))))return false;
          freshCharms.set(t.id,{id:t.id,power:t.power,stats,at:now});return true;
        }
        function readReserve(b){
          const w=worn(b);
          return withFicha(b,box=>{
            if(box.querySelector('[data-a=lock]')?.dataset.id!==b.id||
              Number(txt(box.querySelector('.pwc')).match(/⚔\s*([\d.]+)/)?.[1]?.replaceAll('.',''))!==b.power)return;
            for(const m of party.members)if(m.charms)delete m.charms[b.id];
            const copy={...b,charm:null};
            readTeamDps(box,copy,party,state.items);
            copy.charm=charmCard(box,copy,w);
            return remember(copy);
          });
        }
        function proofValid(t){
          const ids=proofs.get(t.id);
          return !!(ids&&available(t)&&!state.teamProtected?.includes(t.id)&&
            !(state.partnerBlocked?.[t.id]>Date.now())&&!party.members.some(m=>m.bestCharm===t.id)&&
            owners.every((o,i)=>{
              const w=i?party.members[i-1].worn.Amuleto:worn(t);
              if(!w||w.id!==o.worn||w.manualLock||rows.some(r=>r.id===ids[i]))return false;
              const alt=ids[i]===w.id?{reference:w.id,attack:0,crit:0,res:0}:
                reserved.has(ids[i])&&available(items.get(ids[i]))&&freshCharms.get(ids[i])?.stats[o.id];
              return dominates289(alt,freshCharms.get(t.id)?.stats[o.id]);
            }));
        }
        function compareCharms(){
          if(!review.length)return;
          const exclude=new Set(rows.map(x=>x.id));
          let extras=0;
          for(const t of review){
            if(rows.length>=cap||!within()||Date.now()-now>=1150)break;
            if(reserved.has(t.id)){skip('reserva de amuleto');continue}
            const item=freshCharms.get(t.id);
            const plan=()=>replacements289(item,owners,[...freshCharms.values()],exclude);
            let ids=plan();
            if(!ids){
              const likely=hints.filter(h=>owners.some(o=>dominates289(h.stats[o.id],item.stats[o.id])));
              const picks=new Set([...likely.map(h=>h.id),...charms.slice().sort((a,b)=>b.power-a.power).map(b=>b.id)]);
              for(const id of picks){
                if(extras>=4||!within()||Date.now()-now>=1050)break;
                const b=items.get(id);
                if(!available(b)||exclude.has(id)||freshCharms.has(id))continue;
                extras++;readReserve(b);ids=plan();if(ids)break;
              }
            }
            if(!ids){skip('vantagem ou sem alternativa por personagem');continue}
            proofs.set(t.id,ids);
            for(const id of ids)reserved.add(id);
            if(!proofValid(t)){skip('proteção da equipe');continue}
            const verdict=catalog.evaluate(t,state.items,proofValid);
            if(!verdict.eligible){skip(verdict.reason);continue}
            rows.push(t);exclude.add(t.id);
          }
          sales.charms289=[...freshCharms.values(),...hints.filter(h=>!freshCharms.has(h.id))].slice(0,300);
          sales.comparison289={at:now,read:freshCharms.size,compared:review.length,
            approved:rows.filter(t=>t.slot==='Amuleto').length,owners:owners.length};
        }

        const plans290=new Map(),pool290=new Map();
        const fit290=(m,t)=>m.options[t.slot]?.some(x=>x.id===t.id&&x.power===t.power&&x.name===t.name);
        const stat290=(m,t)=>score290(t.slot,(t.slot==='Arma'?m.dps:m.defense)?.[t.id],m.worn[t.slot],m.line);
        const options290=t=>party.members.map(m=>{
          const w=m.worn[t.slot],c=stat290(m,t);
          if(!c||!fit290(m,t)||w.id===t.id||w.manualLock)return [];
          if(c.delta<0)return [w.id];
          if(c.delta===0)return [];
          return [...pool290.values()].filter(b=>b.slot===t.slot&&b.power>t.power&&b.grade>=t.grade&&
            fit290(m,b)&&
            !rows.some(x=>x.id===b.id)&&beats290(t.slot,c,stat290(m,b),w,m.line))
            .sort((a,b)=>stat290(m,b).delta-stat290(m,a).delta).map(b=>b.id);
        });
        function gearProof290(t){
          const plan=plans290.get(t.id);
          if(!plan||!party.valid||!party.members.length||plan.length!==party.members.length||
             state.teamProtected?.includes(t.id)||state.partnerBlocked?.[t.id]>Date.now()||
             state.partnerWait||state.armorSwap||party.members.some(m=>m.bestWeapon===t.id)||
             !(score290(t.slot,t.comparison,worn(t),position)?.delta<0))return false;
          const lists=options290(t);
          return plan.every((id,i)=>lists[i].includes(id)&&(id===party.members[i].worn[t.slot].id||reserved.has(id)));
        }
        function compareGear290(t){
          if(!teamKeeps(t))return true;
          const slot=t.slot;
          if(!armorSlot(slot)){skip('reserva da equipe');return false}
          if(!party.members.length||party.members.some(m=>!fit290(m,t)||!stat290(m,t))){
            skip('ficha de equipe incompleta');return false;
          }
          if(party.members.some(m=>stat290(m,t).delta===0)){skip('empate na equipe');return false}
          let plan=distinct290(options290(t));
          if(!plan){
            const choices=state.items.filter(b=>b.slot===slot&&b.id&&b.id!==t.id&&b.equipped===false&&
              b.power>t.power&&b.grade>=t.grade&&!b.locked&&!b.manualLock&&!pool290.has(b.id)&&
              !rows.some(r=>r.id===b.id))
              .sort((a,b)=>b.power-a.power);
            for(const b of choices.slice(0,4)){
              if(!within()||Date.now()-now>=1050)break;
              const ok=withFicha(b,box=>{
                if(box.querySelector('[data-a=lock]')?.dataset.id!==b.id||
                  Number(txt(box.querySelector('.pwc')).match(/⚔\s*([\d.]+)/)?.[1]?.replaceAll('.',''))!==b.power)return false;
                for(const m of party.members)for(const k of ['defense','dps'])if(m[k])delete m[k][b.id];
                readTeamDps(box,{...b,comparison:null},party,state.items);
                return true;
              });
              if(!ok)continue;
              pool290.set(b.id,b);plan=distinct290(options290(t));if(plan)break;
            }
          }
          if(!plan){skip('sem substituto superior por personagem');return false}
          plans290.set(t.id,plan);
          for(const id of plan)if(pool290.has(id))reserved.add(id);
          if(!gearProof290(t)){skip('reserva da formação');return false}
          return true;
        }
        function proof290(t){
          if(t.slot==='Arma'||t.slot==='Picareta')return !state.teamProtected?.includes(t.id)&&
            !(state.partnerBlocked?.[t.id]>Date.now())&&!state.partnerWait&&!state.armorSwap&&
            !holdGear()&&!ai.trial&&policy.skip!==t.id&&!changes.some(x=>x.id===t.id||x.rollback)&&
            weak286(t,worn(t),sales.threshold)&&inferior291(t,worn(t),position,party);
          return t.slot==='Amuleto'?proofValid(t):gearProof290(t);
        }

        const logs292=new Map((sales.details292||[]).filter(x=>items.has(x.id)).map(x=>[x.id,x]));
        const tracked=t=>t.slot==='Picareta'||t.slot==='Arma';
        function note292(t,reason,checks=[]){
          if(!tracked(t))return;
          logs292.delete(t.id);
          logs292.set(t.id,{id:t.id,name:t.name,grade:t.grade,at:now,reason,checks});
        }
        function filter292(t){
          if(!t)return false;
          let why='';
          if(t.locked||t.manualLock)why='Bloqueada';
          else if(!weak286(t,worn(t),sales.threshold))why=t.rare||t.protected?'Especial ou protegida':
            t.grade>=sales.threshold?'Nota protegida':t.slot==='Arma'&&t.power>=worn(t)?.power?'Poder igual ou superior':'Filtro de segurança';
          else if(t.id===policy.skip||changes.some(x=>x.id===t.id||x.rollback))why='Troca de equipamento';
          else if(watchBook.altar270?.study?.pieces?.some(x=>x.id===t.id))why='Reserva do altar';
          else if(pixKeep286(t,watchBook.slices,now))why='Pix ou mercado sem leitura segura';
          if(why)note292(t,why);
          return !why;
        }
        const limit=()=>limit287(hudStock(),healPlan().low,escapeStock(),policy.burn??15);
        const cap=limit();
        if(!cap)return;
        const within=()=>Date.now()-now<1650&&safe()&&rows.length<=Math.min(cap,limit());
        let orig,page,opened=false,sent=false;
        const status=v=>{sales.reason286=v;if($('#saleState'))$('#saleState').textContent=v;mods.save()};
        tab.click();
        try{
          orig=q('[data-g=moc][aria-pressed=true]')?.dataset.k;
          if(!orig||!sub('eq'))return;
          if(orig!=='eq')sub('eq').click();
          if(q('.selbar')||!mode()?.offsetWidth||q('.moside[data-h]')?.dataset.h!=='-1'||
            Number(txt(sub('eq')).match(/\(([\d.]+)\)/)?.[1]?.replaceAll('.',''))!==state.items.filter(x=>!x.equipped).length)return;
          page=bagPage(p);
          const pages=[...p.querySelectorAll('.mopg button[data-a=mpg]')].map(b=>b.dataset.k).filter(k=>/^\d+$/.test(k));
          const last=Math.max(0,...pages.map(Number));
          const target=Math.min(last,Number.isInteger(sales.page286)?sales.page286:last);
          if(page!=null)turnBag(p,String(target));
          sales.page286=target>0?target-1:last;
          const candidates=[...p.querySelectorAll('.msl[data-a=ficha]')].map(b=>items.get(b.dataset.id))
            .filter(filter292)
            .sort((a,b)=>(checked286.get(a.id)||0)-(checked286.get(b.id)||0)||a.grade-b.grade||a.power-b.power);
          for(const t of candidates.slice(0,Math.min(30,cap*2))){
            if(rows.length>=cap||Date.now()-now>=1150||!within())break;
            checked286.set(t.id,now);
            const w=worn(t);
            if(!refs.has(w.id))refs.set(w.id,withFicha(w,box=>wornByPlayer(box)&&
              box.querySelector('[data-a=lock]')?.dataset.id===w.id&&
              Number(txt(box.querySelector('.pwc')).match(/⚔\s*([\d.]+)/)?.[1]?.replaceAll('.',''))===w.power));
            if(!refs.get(w.id)){note292(t,'Equipado não confirmado');skip('equipado não confirmado');continue}
            if(reserved.has(t.id)){skip('reserva do lote');continue}
            let why='ficha indisponível',report=null;
            const fresh=withFicha(t,box=>{
              const copy={...t,comparison:null,charm:null};
              for(const m of party.members)for(const k of ['defense','dps','charms','yields'])if(m[k])delete m[k][t.id];
              readComparison(copy,box,state.items);
              readTeamDps(box,copy,party,state.items);
              if(t.slot==='Amuleto')copy.charm=charmCard(box,t,w);
              const sell=box.querySelector('button[data-a=ftab][data-k=vd]');
              if(txt(sell)!=='Vender'){why='aba de venda indisponível';return}
              if(sell.getAttribute('aria-selected')!=='true')sell.click();
              const info=detailsFor(t,box);
              if(!info.verified||info.protected||t.verified&&t.npc!==info.npc){why='proteção ou preço divergente';return}
              t.comparison=copy.comparison;t.charm=copy.charm;
              catalog.enrich(t,info);
              if(pendingCards256)pendingCards256.waiting=pendingCards256.waiting.filter(x=>x.id!==t.id);
              compare256.delete(t.id);
              if(t.slot==='Amuleto'){
                why='ficha de amuleto incompleta';
                return remember(t);
              }
              if(tracked(t)){
                report=diagnose292(t,w,position,party,account);
                why=report.reason;
                return !why;
              }
              why=t.comparison?'vantagem ou empate':'sem comparação do herói';
              return t.comparison?.reference===w.id&&t.comparison.delta<0;
            });
            if(!fresh){note292(t,why,report?.checks);skip(why);continue}
            if(t.slot==='Amuleto'){review.push(t);continue}
            if(tracked(t)){
              if(!proof290(t)){
                const msg=state.teamProtected?.includes(t.id)?'Reserva da equipe':
                  state.partnerBlocked?.[t.id]>Date.now()?'Bloqueio temporário':'Troca ou proteção ativa';
                note292(t,msg,report.checks);skip(msg);continue;
              }
            }else if(!compareGear290(t))continue;
            const verdict=catalog.evaluate(t,state.items,proof290);
            note292(t,verdict.eligible?'Aprovada para o lote':verdict.reason,report?.checks);
            if(verdict.eligible)rows.push(t);else skip(verdict.reason);
          }
          compareCharms();
          for(const id of checked286.keys())if(!items.has(id))checked286.delete(id);
          const audit={at:now,page:bagPage(p),candidates:candidates.length,approved:rows.length,reasons,
            ids:candidates.map(t=>t.id),selected:rows.map(t=>t.id),comparedTeam:rows.filter(t=>t.slot==='Arma'||plans290.has(t.id)).length};
          sales.details292=[...logs292.values()].slice(-400);
          if($('#diag292')?.open)$('#diag292').ontoggle();
          sales.audit288=[audit,...(sales.audit288||[])].slice(0,16);
          const reason=Object.entries(reasons).sort((a,b)=>b[1]-a[1])[0];
          if(!rows.length){
            if(candidates.length&&safe()&&sales.lastRetry288!==target){
              sales.lastRetry288=target;stamp=Date.now()-17500;
            }else sales.lastRetry288=null;
            return status(reason?'Guardadas · '+reason[0]+' ('+reason[1]+')':'Sem sobra elegível nesta página');
          }
          sales.lastRetry288=null;
          if(!within()||modal.offsetWidth||q('.selbar')||!mode()?.offsetWidth)return;
          const total=rows.reduce((n,t)=>n+t.npc,0);
          if(!simGate({action:'NPC',item:rows.length+' peças',benefit:'Somente sobras verificadas',credit:total}))return;
          mode().click();opened=true;
          const marked=()=>[...p.querySelectorAll('.msl.sel[data-a=selt]')].map(b=>b.dataset.id);
          if(!q('.selbar')||marked().length||txt(q('.selinfo b'))!=='0 selecionados')return status('Seleção inicial divergente');
          for(const t of rows){
            const tile=[...p.querySelectorAll('.msl[data-a=selt]')].find(b=>b.dataset.id===t.id);
            if(!tile?.offsetWidth||tile.classList.contains('sel')||!within())return;
            tile.click();
          }
          const valid=()=>within()&&selected286(rows,marked(),total,Math.min(cap,limit()))&&!q('.selinfo .warn')&&
            txt(q('.selinfo b'))===rows.length+(rows.length===1?' selecionado':' selecionados')&&
            txt(q('.selinfo span'))===fmt(total)+' de ouro'&&rows.every(t=>!reserved.has(t.id)&&(t.slot!=='Amuleto'&&!plans290.has(t.id)||proof290(t))&&catalog.evaluate(t,state.items,proof290).eligible&&
              !watchBook.altar270?.study?.pieces?.some(x=>x.id===t.id)&&
              !pixKeep286(t,watchBook.slices,Date.now()));
          const submit=q('button[data-a=selsell]');
          if(!valid()||!submit?.offsetWidth||submit.disabled)return status('Seleção ou preço divergente');
          submit.click();
          const box=modal.querySelector('#mbody'),yes=box?.querySelector('button[data-a=myes]');
          const expected='Vender '+rows.length+(rows.length===1?' item':' itens')+' ao NPC por '+fmt(total)+' de ouro?';
          if(!modal.offsetWidth||!yes?.offsetWidth||yes.disabled||txt(yes)!=='Vender'||txt(box.querySelector('p'))!==expected||
            box.querySelectorAll('p').length!==1||box.querySelector('.bad,.warn')||!valid()){
            const cancel=box?.querySelector('button[data-a=mclose]');
            if(txt(cancel)==='Cancelar')cancel.click();
            return status('Lote cancelado · confirmação diferente');
          }
          sales.pending={at:Date.now(),cap,rows:rows.map(({name,id,grade,npc})=>({name,id,grade,npc}))};
          status('Aguardando NPC · '+rows.length+(rows.length===1?' peça · ':' peças · ')+fmt(total)+' ouro');
          sent=true;yes.click();stamp=Date.now()-24500;
        }finally{
          if(!sent&&opened&&q('.selbar')&&!modal.offsetWidth)mode()?.click();
          if(!modal.offsetWidth||sent){
            if(page!=null)turnBag(p,page);
            if(orig&&orig!=='eq')sub(orig)?.click();
            if(q('.moc')&&p.offsetWidth)document.querySelector('.side [data-a=pclose]')?.click();
          }
        }
      }

      const bank = (state.bank ??= {
        enabled: true,
        floor: 500000,
        share: 25,
        ledger: [],
        pick: false,
      });

      // Medição por sessão do personagem. Compara a reposição do que foi
      // consumido com a renda exibida, sem tratar compra de estoque como consumo.
      let huntSamples = [],
        huntPrev = null,
        huntAlert = false;
      function sampleEconomy() {
        const at = Date.now(),
          stock = hudStock(),
          type = purchase256();
        if (!huntPrev || !prices[type] || !prices[huntPrev.type] || at-huntPrev.at>15000 || at<huntPrev.at) {
          huntSamples = [];
          huntPrev = null;
          huntAlert = false;
        }
        huntSamples = huntSamples.filter((row) => row.start >= at - 180000);
        const active =
          stock != null &&
          healingType() &&
          /Combate\s*lutando/i.test(document.querySelector('#rFight')?.textContent || '');
        if (active && huntPrev?.active) {
          const elapsed = at - huntPrev.at;
          if (elapsed > 0 && elapsed <= 15000) {
            // Um aumento só conta como reposição conhecida quando o pedido aparece no HUD.
            const order = policy.pending;
            const bought =
              order?.name === type &&
              order.initialHud === huntPrev.stock &&
              stock > huntPrev.stock &&
              Number.isSafeInteger(order.n)
                ? order.n
                : 0;
            const used=Math.max(0, huntPrev.stock + bought - stock);
            if(stock>huntPrev.stock && !bought)watch255.breaks++;
            watch255.elapsed+=elapsed;
            // Na troca de cura, o HUD agrega frascos. Usar o maior preço só
            // no intervalo incerto, preservando o custo dos demais intervalos.
            const cost=used*Math.max(prices[type],prices[huntPrev.type]);
            watch255.spent+=cost;
            huntSamples.push({
              start: huntPrev.at,
              elapsed,
              used,
              cost,
            });
          }
        }
        // Descanso confirmado pelo recuo também ocupa tempo da mesma janela.
        if(!active && huntPrev && state.mapAdvance?.retreatState?.phase==='rest' &&
           at>huntPrev.at && at-huntPrev.at<=15000)watch255.elapsed+=at-huntPrev.at;
        huntPrev = { at, stock, type, active };
        const e = finances().economy;
        if (e.ready && e.paused !== huntAlert) {
          huntAlert = e.paused;
          notice(
            e.paused
              ? 'Caça sem margem após as poções. Forja e picareta pausadas. Reposição de vida mantida.'
              : 'A renda voltou a cobrir as poções. Banca reavaliada.',
          );
        }
      }
      function huntEconomy(income, hasIncome) {
        const type = purchase256(),
          unit = healingType() ? prices[type] : 0;
        let paid = 0, elapsed = 0,
          used = 0;
        if (unit && huntPrev?.active)
          for (const row of huntSamples) {
            elapsed += row.elapsed;
            used += row.used;
            paid += row.cost;
          }
        const seconds = Math.floor(elapsed / 1000);
        const ready = !!unit && hasIncome && seconds >= 90;
        const perHour = elapsed ? (3600000 * used) / elapsed : 0;
        const cost = elapsed ? Math.ceil(3600000 * paid / elapsed) : 0,
          net = income - cost;
        return { type, unit, seconds, used, perHour, cost, net, ready, paused: ready && net <= 0 };
      }
      function showEconomy() {
        const node = $('#huntProfit');
        if (!node) return;
        const b = finances(),
          e = b.economy;
        const simple=$('#simpleProfit');
        if(simple){
          const k=[e.ready,e.cost,e.net,e.seconds].join('/');
          if(simple.dataset.key!==k){
            simple.dataset.key=k;simple.replaceChildren();
            if(e.ready)numberTiles(simple,[['Poções por hora',fmt(e.cost)+' ouro'],['Sobra por hora',fmt(e.net)+' ouro']]);
            else simple.textContent=e.seconds<90?'Calculando gasto com poções · '+e.seconds+'/90 s':'Aguardando a renda da caça.';
            simple.classList.toggle('warn',e.paused);simple.classList.toggle('easyGrid',e.ready);
          }
        }
        node.className=e.ready?(e.paused?'warn':'good'):'muted';
        node.textContent = !e.unit
          ? 'Selecione uma poção de vida para estimar a reposição.'
          : !e.ready
            ? e.seconds < 90
              ? 'Custo das poções · ' + e.seconds + '/90 s de combate observados'
              : 'Aguardando ouro por hora da sessão.'
            : 'Caça · ' +
              fmt(b.income) +
              ' ouro/h − ' +
              fmt(e.cost) +
              ' em poções/h = ' +
              fmt(e.net) +
              ' ouro/h após cura. ' +
              e.used +
              ' consumidas em ' +
              e.seconds +
              ' s · reposição estimada a ' +
              fmt(e.unit) +
              ' por unidade (' +
              e.type +
              '). ' +
              (e.paused ? 'Sem margem. Forja e picareta pausadas.' : 'Antes dos demais gastos.');
      }
      // Observa apenas os tempos das respostas da aba, sem ler o conteúdo.
      const syncClock = { last: 0, start: 0, gap: 0, latency: 0, status: 0 };
      function measureSync(entries) {
        for (const e of entries) {
          if (
            e.initiatorType !== 'fetch' ||
            e.name.split('?')[0] !== location.origin + '/api/sync' ||
            !e.responseEnd ||
            e.responseEnd <= syncClock.last
          )
            continue;
          const gap = e.startTime - syncClock.start;
          if (syncClock.start && gap > 0) syncClock.gap = gap;
          Object.assign(syncClock, {
            start: e.startTime,
            last: e.responseEnd,
            latency: e.duration,
            status: e.responseStatus || 0,
          });
        }
      }
      if (typeof PerformanceObserver === 'function') {
        try {
          const obs = new PerformanceObserver((list) => {
            const last = syncClock.last;
            measureSync(list.getEntries());
            if (last !== syncClock.last && !signal.aborted && player()) {
              if (syncClock.status>=200 && syncClock.status<300) {
                craftSyncAt=performance.timeOrigin+syncClock.start;
                guarded('Resultado da forja',settleCraft);
              }
              if(syncClock.status>=200&&syncClock.status<300)synced259();
              else if(document.hidden)backgroundPulse();
            }
          });
          obs.observe({ type: 'resource', buffered: true });
          signal.addEventListener('abort', () => obs.disconnect(), { once: true });
        } catch {}
      }
      // Histórico local por personagem. Apenas tentativas isoladas com resultado atribuível.
      const craftLab = (state.craftLab ??= { records: [], views: {} });
      let craftSyncAt = 0;
      const forgePct = v => fmt(Math.round(v * 1000) / 10) + '%';
      function craftModel(name, stat, reference, p) {
        const key = JSON.stringify([ai.revision, name, stat, reference.id, reference.power,
          position, solo, build?.role, reference.slot==='Picareta'?state.mine:state.hero]);
        const history = craftLab.records.filter(x => x.key === key &&
          typeof x.win === 'boolean' && Date.now() - x.at < 7 * 86400000 &&
          Math.abs(x.base - p) <= 0.10).slice(0, 25);
        const n = history.length;
        const bias = history.reduce((sum,x) => sum + Number(x.win) - x.base, 0);
        const correction = n < 5 ? 0 : Math.min(.10, Math.max(-.10, bias / (n + 16)));
        return { key, stat, base:p, n, chance:Math.max(.001,Math.min(1,p + correction)) };
      }
      function scenario(cost, chance, count) {
        const prob = 1 - Math.pow(1 - chance, count);
        return { prob, mean:Math.round(cost * prob / chance), cap:cost * count };
      }
      function previewCraft(group, options, budget, note) {
        const rows = options.map(o => {
          const v = o.projection, p = v.model.chance;
          const can = Math.max(0, Math.min(o.attempts??Infinity,Math.floor(budget / o.fee),
            ...v.materials.map(m => Math.floor((m.have-(m.keep||0)) / m.qty))));
          const cases = [...new Set([1, Math.min(3,can), Math.min(5,can)])]
            .filter(i => i > 0 && i <= can).map(i => {
              const x = scenario(o.fee,p,i);
              return (i===1?'1 tentativa':'Até '+i+' tentativas')+' · '+forgePct(x.prob)+' · até '+fmt(x.cap)+' ouro';
            });
          return {name:o.name||o.r[7],price:o.fee,probability:forgePct(p),info:[v.model.stat+' · típico '+forgePct(v.gain),
            'Jogo '+forgePct(v.model.base)+' · estimativa '+forgePct(p)+' · '+v.model.n+' amostras',
            v.materials.map(m=>m.qty+' × '+m.name).join(' + '),...cases].join('\n')};
        });
        craftLab.views[group] = { at:Date.now(), rows:rows.slice(0,36), note };
      }
      function craftTicket(projection,ref) {
        return { ...projection.model, gain:projection.gain, ref:ref.id,
          refPower:ref.power, line:position, solo, revision:ai.revision,
          materials:projection.materials.map(m=>({...m})) };
      }
      function compareCraft(test,inv) {
        const ticket=test.prediction;
        if(!ticket || ticket.done || !player()) return;
        const now=Date.now(), age=now-test.at;
        const fresh=inv.items.filter(x=>x.id && !test.ids.includes(x.id) && x.name===test.name);
        const item=fresh.length===1?fresh[0]:null;
        const original=inv.items.find(x=>x.equipped && x.id===ticket.ref);
        const cmp=item?.comparison;
        const evidence=alerts.filter(r=>r.source==='Jogo' && r.at>=test.at && r.at-test.at<=20000);
        const receipt=evidence.some(r=>r.text.startsWith('Forjou 1: melhor '+test.name+' · N ') &&
          Number(r.text.split(' · N ').pop().replace(',','.'))===item?.grade);
        const broken=evidence.some(r=>r.text.includes('quebrou no fim da forja'));
        const spent=ticket.materials.every(m=>Number.isSafeInteger(inv.materials?.[m.name]) &&
          inv.materials[m.name]===m.have-m.qty);
        const unchanged=original && original.power===ticket.refPower && position===ticket.line &&
          solo===ticket.solo && ai.revision===ticket.revision;
        const comparable=unchanged && cmp?.reference===ticket.ref && cmp.metric===ticket.stat &&
          Number.isFinite(cmp.delta) && Number.isFinite(cmp.estimate) && cmp.estimate>cmp.delta;
        const actual=comparable?cmp.delta/(cmp.estimate-cmp.delta):null;
        let win=null;
        if(age>=0 && age<=120000 && unchanged && spent && !broken && receipt && comparable)
          win=actual>0.0005;
        if(age>=0 && age<=120000 && unchanged && spent && broken && !fresh.length && !receipt)
          win=false;
        const outcome=item?'Poder '+fmt(item.power)+(Number.isFinite(item.grade)?' · nota '+fmt(item.grade):'')+
          (actual!==null?' · '+ticket.stat+' '+(actual>=0?'+':'')+forgePct(actual):''):
          broken?'Quebra indicada pelo jogo':fresh.length>1?'Várias peças novas':'Sem peça identificada';
        const result={ at:now, started:test.at, key:ticket.key, base:ticket.base, win,
          text:test.name+' · chance prevista '+forgePct(ticket.chance)+' · ganho típico '+forgePct(ticket.gain)+
          '\n'+outcome };
        ticket.done=true;
        craftLab.pending??=[];
        craftLab.pending.push(result);
        settleCraft();
      }
      function settleCraft() {
        if(!player()||!craftLab.pending?.length)return;
        const keep=[];
        for(const r of craftLab.pending){
          if(craftSyncAt<r.started && Date.now()-r.started<180000){keep.push(r);continue;}
          if(craftLab.records.some(x=>x.started===r.started && x.key===r.key))continue;
          if(craftSyncAt<r.started)r.win=null;
          const label=r.win===null?'Não usado no ajuste':r.win?'Melhorou':'Não melhorou';
          craftLab.records.unshift({...r,text:r.text+' · '+label});
          craftLab.records.length=Math.min(120,craftLab.records.length);
        }
        if(keep.length!==craftLab.pending.length){craftLab.pending=keep;mods.save();}
      }
      function foldPanel(el,title,opened=false) {
        if(!el)return;
        const panel=document.createElement('details'),head=document.createElement('summary');
        head.textContent=title;
        panel.open=opened;
        panel.className='simpleFold';
        el.before(panel);
        panel.append(head,el);
        return panel;
      }
      let selectedRule = 'bank', returnScroll = 0;
      const workshopKeys = ['mine','smelt','master','forge','refine','ench'];
      function quickSettings(){
        const m=state.mapAdvance,w=state.workshop;
        return [
          ['buy','Poções',policy.buy,'#potForm [name=buy]'],
          ['rescue','Recuo',m.rescue,'[name=rescue]'],
          ['autoMap','Mapa',m.enabled,'[name=autoMap]'],
          ['loot','Coleta',policy.loot,'[name=loot]'],
          ['equip','Equipar',policy.equip,'[name=equip]'],
          ['lineup','Formação',lineupCfg.enabled,'#autoLineup'],
          ['sales','Venda NPC',sales.enabled,'#saleOn'],
          ['altar','Altar',altar.enabled,'#autoAltar'],

          ['mine','Mina',w.mine],['smelt','Fornalha',w.smelt],
          ['pick','Picareta',bank.pick,'#autoPick'],['master','Bancada',w.master],
          ['forge','Forja',w.forge],['refine','Refino',w.refine],['ench','Encantar',w.ench]
        ];
      }
      function makeButton(text,fn,cls=''){
        const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=fn;return b;
      }
      function openRule(k){
        if(current===0)returnScroll=sheet.scrollTop;
        selectedRule=k;show(4);
      }
      function goHome(){
        show(0);sheet.scrollTop=returnScroll;
      }
      function backBar(title){
        const row=document.createElement('div');row.className='directBar';
        const name=document.createElement('strong');name.textContent=title;
        row.append(makeButton('‹ Início',goHome),name);
        return row;
      }
      function easyMenu(){
        const k=selectedRule, entry=quickSettings().find(x=>x[0]===k);
        const workshopRule=workshopKeys.includes(k);
        const selector=workshopRule?'[data-flag='+k+']':entry?.[3]||({bank:'#autoReserve',all:'#fullPreset',log:'#glog'})[k];
        const field=root.querySelector(selector||'#autoReserve');
        const section=field?.closest('section.card');
        if(!section)return;
        for(const el of root.children)el.hidden=el!==section;
        const title=({bank:'Ouro e reserva',all:'Automação completa',log:'Últimas ações',iron:'Venda de ferro',autoMap:'Mapa e risco',sales:'Venda ao NPC',rescue:'Recuo e retorno',pick:'Picareta',equip:'Equipamento',loot:'Coleta'})[k]||entry?.[1]||'Ajustes';
        section.querySelector('h2,h3')?.setAttribute('hidden','');
        if(workshopRule){
          const match=field.closest('details');
          for(const d of section.querySelectorAll(':scope > details'))d.hidden=d!==match;
          match.open=true;
          match.querySelector('summary').hidden=true;
          section.querySelector(':scope > p').textContent='Os ajustes desta tela valem depois de salvar.';
        }
        if(k==='rescue'||k==='autoMap'){
          const safety=section.querySelector('[name=rescue]').closest('section');
          for(const el of section.children)el.hidden=el.tagName==='H2'||(k==='rescue'?el!==safety:el===safety);
        }
        if(k==='altar')section.querySelectorAll('h2').forEach(el=>el.hidden=true);
        if(k==='equip'||k==='loot'){
          section.querySelector(k==='equip'?'[name=loot]':'[name=equip]').parentElement.hidden=true;
          $('#lootCount').hidden=k==='equip';
          if(k==='equip'){
            const report=document.createElement('div');report.id='partnerInfo';section.append(report);teamInfo();
          }
        }
        if(k==='pick'){
          const label=field.closest('label');
          for(const el of section.children)el.hidden=el!==label&&el.id!=='pickReason';
          section.append(makeButton('Ver saldo e reserva',()=>openRule('bank'),'grow'));
        }else if(k==='bank')$('#autoPick').closest('label').hidden=true;
        if(k==='buy'){
          const adapt=section.querySelector('[name=adaptive]');
          const mode=()=>{for(const key of ['low','budget'])section.querySelector('[name='+key+']').parentElement.hidden=adapt.checked};
          adapt.addEventListener('change',mode);mode();
        }
        if(k==='loot'||k==='sales')section.append(makeButton('Ver histórico',()=>show(6),'grow'));
        root.prepend(backBar(title));
      }
      function switchQuick(k){
        if(!player())return;
        const entry=quickSettings().find(x=>x[0]===k);
        if(!entry)return;
        const desired=!entry[2];
        openRule(k);
        const el=root.querySelector(entry[3]||'[data-flag='+k+']');
        if(!el||el.disabled)return;
        if(workshopKeys.includes(k)){
          if(!desired)el.form.querySelector('button[type=button]').click();
          else {el.checked=true;el.form.requestSubmit()}
        }else if(k==='buy'){
          if(desired){el.checked=true;el.form.requestSubmit()}
          else $('#stopBuy').click();
        }else if(el.checked!==desired)el.click();
        if(!!quickSettings().find(x=>x[0]===k)[2]===desired)goHome();
      }
      function drawQuick(){
        const box=$('#quick');if(!box)return;
        paint260(true);
        const metaLine=$('#rank255');
        const info=lineupCfg.enabled&&lineupCfg.study!==false&&policy.equip?publicMeta.summary():'Estudo do ranking pausado';
        if(metaLine)metaLine.textContent=[info,huntSummary255(),guildNote255(),lineupCfg.lastAim?'Alvo · '+(aimNames255[lineupCfg.lastAim]||'Atual'):''].filter(Boolean).join('\n');
        const caption=$('#study255');if(caption){caption.textContent=info;caption.title=info;}
        const list=quickSettings();
        if(!box.childElementCount){
          list.forEach(([k,title],i)=>{
            if(i===0||k==="mine"){
              const h=document.createElement('h3');h.textContent=i?'Produção':'Caça e itens';box.append(h);
            }
            const row=document.createElement('div');row.className='directRow';
            const edit=makeButton(title,()=>openRule(k),'directEdit');edit.title='Ajustar '+title;edit.dataset.edit=k;
            const sw=makeButton('',()=>switchQuick(k),'directSwitch');sw.dataset.switch=k;sw.setAttribute('role','switch');sw.setAttribute('aria-label',title);
            row.append(edit,sw);box.append(row);
          });
          box.append(makeButton('Ativar todas…',()=>openRule('all'),'directAll'));
        }
        for(const [k,title,active] of list){
          const sw=box.querySelector('[data-switch='+k+']');
          sw.setAttribute('aria-checked',String(!!active));
          sw.textContent=active?'Sim':'Não';
          sw.title=(active?'Desligar ':'Ligar ')+title;
        }
        $('#easySummary').textContent=list.filter(x=>x[2]).length+' de '+list.length+' ligadas';
        const b=finances();
        $('#goldNow').textContent=fmt(b.gold);
        $('#potsNow').textContent=fmt(hudStock()??'—');
        $('#timeNow').textContent=$('#estimate .metric')?.textContent||'Calculando';
        $('#timeLabel').textContent=latest?'Até o nível '+fmt(state.goal):'Próximo nível';
        $('#riskNow').textContent='Risco '+(['baixo','médio','alto'][state.mapAdvance.risk]||'baixo');
        $('#reserveNow').textContent='Reserva '+fmt(b.reserve);
      }
      function numberTiles(el,pairs){
        el.classList.add('easyGrid');
        for(const [title,value] of pairs){
          const box=document.createElement('div'),num=document.createElement('strong');
          num.textContent=String(value);box.append(title,num);el.append(box);
        }
      }
      function simpleHome(){
        const first=root.firstElementChild,auto=$('#quick').closest('section');
        const level=$('#estimate').closest('details'),tips=$('#next').closest('details');
        const buildCard=$('#role2').closest('section'),simulator=$('#simLine').closest('section');
        const income=document.createElement('section');income.className='card';
        const metrics=document.createElement('div');metrics.id='simpleProfit';
        income.append($('#live'),metrics,$('#huntProfit'),$('#import'));
        const lab=document.createElement('section');lab.className='card';
        lab.innerHTML='<div id="craftPick"></div><p id="craftHint"></p><h3>Comparar receitas</h3><div id="craftForecast"></div><h3>Previsão e resultado</h3><div id="craftHistory"></div>';
        const dashboard=document.createElement('section');dashboard.id='dash238';
        dashboard.append($('#status'));
        const stats=document.createElement('div');stats.className='directStats';
        function more(title,content){
          returnScroll=sheet.scrollTop;
          for (const el of root.children)el.hidden=el!==content;
          content.hidden=false;
          if(content.tagName==='DETAILS')content.open=true;
          root.querySelector('.directBar')?.remove();
          root.prepend(backBar(title));sheet.scrollTop=0;
        }
        function tile(label,id,action){
          const b=makeButton('',action);const caption=document.createElement('span'),value=document.createElement('strong');
          caption.textContent=label;value.id=id;
          if(id==='timeNow')caption.id='timeLabel';
          b.append(caption,value);stats.append(b);
        }
        tile('Ouro','goldNow',()=>openRule('bank'));
        tile('Poções','potsNow',()=>openRule('buy'));
        tile('Próximo nível','timeNow',()=>more('Tempo até o próximo nível',level));
        const links=document.createElement('div');links.className='directLinks';
        const bankLink=makeButton('Ouro e reserva',()=>openRule('bank'));bankLink.id='reserveNow';
        const risk=makeButton('Risco',()=>openRule('autoMap'));risk.id='riskNow';
        links.append(bankLink,risk,makeButton('Ganhos/h',()=>more('Rendimento da caça',income)));
        const summary=document.createElement('div');summary.className='directIntro';
        summary.innerHTML='<b>Automação</b><span id="easySummary"></span>';
        const hint=document.createElement('small');hint.textContent='Toque no nome para ajustar ou em Sim / Não para alternar.';
        const tools=document.createElement('div');tools.className='directTools';
        for(const [name,el] of [['Equipamento',buildCard],['Previsões',lab],['Decisões',simulator],['Dicas',tips]])tools.append(makeButton(name,()=>more(name,el)));
        tools.append(makeButton('Últimas ações',()=>openRule('log')));
        const study=makeButton('Ranking',()=>more('Equipamento',buildCard));study.id='study255';
        study.style.cssText='display:block;max-width:100%;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#c5ed98;font-size:15px;margin:5px 0';
        dashboard.append(stats,links,ecoCard266(),watchCard(),ermosCard260(),study,summary,hint,$('#quick'),tools);
        for(const d of [level,tips]){d.querySelector('summary').hidden=true;d.open=true}
        first.remove();auto.remove();
        for(const el of [level,tips,buildCard,simulator,income,lab]){el.hidden=true;root.append(el)}
        root.prepend(dashboard);
      }
      function renderCraftLab(){
        const node=$('#craftForecast'), results=$('#craftHistory');
        if(!node||!results)return;
        const waiting=state.workshop.craftPending||bank.trial||craftLab.pending?.length;
        const views=Object.entries(craftLab.views).sort((a,b)=>b[1].at-a[1].at);
        const key=[...views.map(v=>v[1].at),craftLab.records[0]?.started,!!waiting,state.workshop.status.forge].join('/');
        if(node.dataset.key===key)return;
        node.dataset.key=key;
        const stamp=t=>new Date(t).toLocaleTimeString('pt-BR');
        node.replaceChildren();
        const best=views.find(v=>v[1].rows.length)?.[1],lead=best?.rows[0];
        const pick=$('#craftPick');pick.replaceChildren();
        const description=$('#craftHint');
        const raw=state.workshop.status.forge||'Aguardando leitura da mochila.';
        const lack=raw.match(/faltam ([\d.,]+)\./);
        description.textContent=waiting?'Conferindo o resultado…':lack?'Faltam '+lack[1]+' de ouro livre.':raw.split(' · ').slice(0,2).join(' · ').slice(0,120);
        if(lead){
          const h=document.createElement('h3');h.textContent='Última escolha · '+lead.name;pick.append(h);
          const grid=document.createElement('div');pick.append(grid);
          numberTiles(grid,[['Chance de melhorar',lead.probability],['Ouro por tentativa',fmt(lead.price)]]);
        }
        for(const [group,v] of views){
          const h=document.createElement('h3');h.textContent=group+' · '+stamp(v.at);node.append(h);
          if(!v.rows.length)node.append(v.note||'Nenhuma melhoria disponível.');
          for(const row of v.rows){
            const p=document.createElement('p');p.textContent=row.info;node.append(p);
            foldPanel(p,row.name+' · '+row.probability);
          }
        }
        if(!views.length)node.textContent='Aguardando uma receita que caiba no orçamento.';
        results.replaceChildren();
        if(!craftLab.records.length)results.textContent='Ainda sem resultados.';
        for(const r of craftLab.records.slice(0,12)){
          const p=document.createElement('p');p.textContent=stamp(r.at)+' · '+r.text;results.append(p);
        }
      }

      const simLog = [];
      function syncLabel() {
        const t = syncClock;
        if (!t.last) return 'Sincronização · aguardando resposta observável nesta aba';
        const at = new Date(performance.timeOrigin + t.last);
        return (
          'Resposta ' +
          at.toLocaleTimeString('pt-BR') +
          '.' +
          String(at.getMilliseconds()).padStart(3, '0') +
          ' · ' +
          Math.round(t.latency) +
          ' ms' +
          (t.status ? ' · HTTP ' + t.status : '') +
          (t.gap ? ' · intervalo ' + fmt(Math.round(t.gap / 10) / 100) + ' s' : '') +
          ' · há ' +
          Math.max(0, Math.floor((performance.now() - t.last) / 1000)) +
          ' s'
        );
      }
      function renderSim() {
        renderCraftLab();
        const clock = $('#simClock');
        if (clock) clock.textContent = syncLabel();
        const line = $('#simLine'),
          log = $('#simLog');
        if (!line || !log) return;
        const last = simLog[0];
        line.textContent = last?.text || 'Aguardando uma decisão · ' + account;
        line.className = last?.blocked ? 'warn' : 'good';
        const str =
          simLog
            .slice(1)
            .map((x) => x.text)
            .join('\n\n') || 'Sem outras decisões nesta sessão.';
        if (log.textContent !== str) log.textContent = str;
      }
      function capital285(b,buffer,healing,hour,day){
        if(b.settling||![b.gold,b.reserve,buffer,healing,hour,day].every(v=>Number.isSafeInteger(v)&&v>=0))return 0;
        const free=b.gold-b.reserve-Math.max(1000000,4*buffer,2*healing);
        return Math.max(0,Math.min(free,Math.floor(free/100)-hour,Math.floor(free*0.03)-day));
      }
      function pickFee295(price){
        if(/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(price))return Number(price.replaceAll('.',''));
        const m=price.match(/^(\d{1,3})(?:,(\d{1,2}))?\s+mil$/i);
        if(!m||!Number(m[1]))return NaN;
        // Teto da faixa truncada. Nunca reservar menos que o preço cobrado.
        return Number(m[1])*1000+Number((m[2]||'').padEnd(3,'0'))+1000/10**(m[2]?.length||0)-1;
      }
      function pickRoom295(b,spent,buffer,heal){
        if(!Number.isSafeInteger(spent)||spent<0||b.settling||b.economy?.paused)return 0;
        return Math.max(0,Math.min(320000-spent,capital285(b,buffer,heal,spent,spent)));
      }
      function pickBudget295(b){
        if(!bank.enabled||bank.mode==='manual'||!bank.pick||!policy.buy||!healingType()||
           policy.pending||policy.wait||!(hudStock()>=healPlan().low))return 0;
        const spent=(bank.emerald295||[]).filter(x=>Date.now()-x.at<86400000).reduce((n,x)=>n+x.fee,0);
        return pickRoom295(b,spent,healingBuffer(),potionSpent());
      }
      function trial295({fee,budget,prob,gain,have,wood,used}){
        return Number.isSafeInteger(fee)&&fee>0&&fee<=budget&&Number.isFinite(prob)&&prob>=50&&prob<=100&&
          Number.isFinite(gain)&&gain>=-.10&&Number.isSafeInteger(have)&&have>=527&&
          Number.isSafeInteger(wood)&&wood>=12&&Number.isInteger(used)&&used>=0&&used<3;
      }
      function stable295(t,list,now,since,used){
        return !!(t?.equipped&&t.id&&t.verified&&!t.manualLock&&!t.rare&&Number.isFinite(t.grade)&&
          t.grade>=2&&!used&&since>0&&now-since>=300000&&!list.some(x=>x.slot===t.slot&&!x.equipped&&
            (x.power>=t.power||x.comparison?.reference===t.id&&x.comparison.delta>=0)));
      }
      function diamond285(b){
        const w=state.workshop;
        if(!w?.adaptive284||!w.forge||!bank.enabled||bank.mode==='manual'||!policy.buy||!healingType()||
           policy.wait||policy.pending||w.craftPending||!(hudStock()>=healPlan().low))return 0;
        const now=Date.now(),hour=now-3600000;
        const sum=rows=>rows.reduce((n,r)=>n+r.cost,0);
        const recent=bank.ledger.filter(r=>r.kind==='Forja'&&r.time>hour);
        const older=(bank.diamond285||[]).filter(r=>r.time<=hour&&r.time>now-86400000);
        return capital285(b,healingBuffer(),potionSpent(),sum(recent),sum(older)+sum(recent));
      }

      function simGate({
        emerald=false,diamond=false,
        action,
        item,
        gold = 0,
        benefit = '',
        materials = [],
        reason = '',
        credit = 0,
      }) {
        const b = finances(),
          healing = action === 'Poções',
          stock = [],
          money =
            Number.isSafeInteger(gold) && gold >= 0 && Number.isSafeInteger(credit) && credit >= 0;
        const limit = healing
          ? potionFunds(b)
          : emerald&&action==='Picareta' ? pickBudget295(b) : diamond&&action==='Forja' ? diamond285(b) : Math.min(b.available, Math.max(0, b.gold - b.reserve - healingBuffer()));
        const guard = (v) => Number.isSafeInteger(v) && v >= 0;
        let stop = reason || '';
        if (!player()) stop = 'Personagem mudou.';
        if (!money || (gold > 0 && (!guard(b.gold) || !Number.isFinite(limit))))
          stop = 'Saldo ou preço inválido.';
        else if (gold > limit)
          stop =
            stop ||
            (b.settling
              ? 'Aguardando atualização do saldo.'
              : b.economy?.paused && !healing
                ? 'Caça sem margem após cura.'
                : 'Faltam ' + fmt(gold - limit) + ' de ouro livre.');
        for (const m of materials) {
          const k = m.keep ?? 0;
          if (![m.have, m.qty, k].every(guard) || !m.qty) {
            stop = stop || 'Quantidade não confirmada · ' + m.name;
            continue;
          }
          const left = m.have - m.qty;
          if (left < k) stop = stop || 'Faltam ' + fmt(k - left) + ' · ' + m.name;
          stock.push(
            m.name + ' ' + fmt(m.have) + ' → ' + fmt(left) + (k ? ' (guardar ' + fmt(k) + ')' : ''),
          );
        }
        const stale =
          syncClock.last && (performance.now() - syncClock.last > 45000 || syncClock.status >= 400);
        if (
          !healing &&
          stale &&
          (gold > 0 || materials.length || ['NPC', 'Altar'].includes(action))
        )
          stop = stop || 'Aguardando nova resposta do jogo.';
        const budget =
          money && (gold || credit)
            ? 'Ouro estimado ' +
              fmt(b.gold) +
              ' → ' +
              fmt(b.gold - gold + credit) +
              ' · reserva ' +
              fmt(b.reserve) +
              (gold ? ' · livre ' + fmt(limit) : '')
            : '';
        const text = [
          new Date().toLocaleTimeString('pt-BR') + ' · ' + action + ' · ' + item,
          stop ? 'Pausado · ' + stop : 'Simulação aprovada',
          benefit,
          stock.join(' · '),
          budget,
          [position, build?.role].filter(Boolean).join(' · '),
        ]
          .filter(Boolean)
          .join('\n');
        simLog.unshift({ text, blocked: !!stop });
        simLog.length = Math.min(simLog.length, 24);
        return !stop;
      }

      function reservePlan(gold, income, net) {
        const tier = altarTier();
        const stage = tier < 0 ? 'Lendo nível' : altarTarget();
        const minutes = tier < 0 ? 5 : tier < 2 ? 5 : tier < 4 ? 10 : tier < 6 ? 15 : 20;
        const usable = Math.max(0, Math.min(income,net));
        const byIncome = usable > 0 ? Math.ceil(usable * minutes / 60) : Math.floor(gold / 10);
        // O custo da cura é separado antes de reservar dinheiro para outros gastos.
        const suggested = Math.max(0, Math.min(byIncome, Math.floor(gold / 5), gold - healingBuffer()));
        const manual = bank.mode === 'manual';
        const reserve = manual ? bank.floor : suggested;
        return {stage, minutes, suggested, manual, reserve, usable};
      }
      function finances() {
        const now = Date.now(),
          kv = [...document.querySelectorAll('#cSess .kv > *')].map((e) => e.textContent.trim());
        const ix = kv.indexOf('Ouro/h'),
          income = ix < 0 ? 0 : lowerGold(kv[ix + 1] || '');
        const gold = lowerGold(document.querySelector('#hGold')?.textContent || '');
        const spent = bank.ledger
          .filter((e) => e.time > now - 3600000)
          .reduce((a, b) => a + b.cost, 0);
        const limit = Math.floor((income * bank.share) / 100);
        const economy = huntEconomy(income, ix >= 0 && !!kv[ix + 1]);
        // A compra já entrou no limite bruto. Nunca subtrair a mesma cura duas vezes.
        const optional =
          spent -
          bank.ledger.reduce(
            (sum, row) => sum + (row.kind === 'Poções' && row.time > now - 3600000 ? row.cost : 0),
            0,
          );
        const margin = economy.ready ? economy.net - optional : Infinity;
        const plan = reservePlan(gold, income, economy.ready ? economy.net : income);
        const reserve = plan.reserve;
        // Aguarde o saldo do jogo refletir o débito antes de outro gasto.
        const last = bank.ledger.at(-1);
        const settling =
          last?.balance != null &&
          now - last.time < 30000 &&
          gold > last.balance - last.cost;
        const pendingDiamond=settling&&last.kind==='Forja'&&last.diamond===true?last.cost:0;
        const pickSpent = bank.ledger.reduce(
          (sum, e) => sum + (e.kind === 'Picareta' && e.time > now - 3600000 ? e.cost : 0),
          0,
        );
        return {
          income,
          gold,
          spent,
          limit,
          reserve,
          plan,
          pickSpent,
          settling,
          pendingDiamond,
          confirmedPotion:!!(settling&&last.kind==='Poções'&&last.confirmed&&gold-last.cost>=reserve+healingBuffer()),
          economy,
          available: settling
            ? 0
            : Math.floor(Math.max(0, Math.min(gold - reserve, limit - spent, margin))),
        };
      }

      let lastPotionCheck = 0,
        lastBlock = '',
        blockedAt = 0;
      // A caçada comum compartilha uma cura por segundo. O HUD mostra o saldo
      // da equipe e a vida máxima do herói selecionado. Amostras são locais à aba.
      const healKinds256=[
        ['Poção Pequena','pocao_p',10,3500],
        ['Poção Média','pocao_m',25,30000],
        ['Poção Grande','pocao_g',50,150000],
        ['Poção Suprema','pocao_s',75,Infinity]
      ];
      const heal256={samples:[],max:[],selected:null,hold:0,check:0,manual:0,reason:'Medindo o dano da equipe…'};
      function smart256(){
        return policy.buy&&dynamicHeal()&&policy.smartHeal!==false&&Date.now()>=heal256.manual;
      }
      function purchase256(){
        return smart256()&&heal256.selected?heal256.selected:policy.type;
      }
      function liveSize256(){
        const el=document.querySelector('#cAuto [data-a=pkopen]');
        return healKinds256.find(row=>row[0]===el?.title)?.[0];
      }
      function selectedStock256(){
        const stock=hudStock();
        if(stock==null||!smart256()||purchase256()===healKinds256[0][0]||liveSize256()!==purchase256())return stock;
        const text=document.querySelector('#cAuto [data-a=pkopen] b')?.textContent?.trim();
        if(!/^\d[\d.]*$/.test(text||''))return stock;
        const n=Number(text.replace(/\./g,''));
        return n<=stock?n:stock;
      }
      function traceHeal256(bar,rates,area,now,forecast){
        if(!smart256()||!area||!rates.length||!rates.every(v=>Number.isFinite(v)&&v>=0&&v<=100))return;
        const h=heal256,slot=Math.max(0,[...bar.querySelectorAll('.htm > i')].findIndex(i=>i.classList.contains('sel')));
        if(h.area!==area||h.prev?.length!==rates.length||now-h.at>5000){
          h.samples=[];h.max=[];h.prev=null;h.bucket=null;h.area=area;
        }
        const raw=bar.querySelector('.hv .hm')?.textContent||bar.querySelector('.hv')?.textContent||'';
        const m=raw.match(/\/\s*([\d.]+(?:,\d+)?)\s*(mil|mi|bi|tri)?\s*$/i);
        if(m){
          const val=Number(m[1].replace(/\./g,'').replace(',','.'))*({mil:1e3,mi:1e6,bi:1e9,tri:1e12}[m[2]?.toLowerCase()]||1);
          if(val>0&&Number.isSafeInteger(Math.round(val)))h.max[slot]=val;
        }
        if(!h.bucket||now-h.bucket.start>=1000){
          if(h.bucket&&now-h.bucket.start<2500)h.samples.push(h.bucket);
          h.samples=h.samples.filter(b=>now-b.start<30000).slice(-30);
          h.bucket={start:now,drop:0,peak:0,min:100};
        }
        const b=h.bucket;
        rates.forEach((v,i)=>{
          const hit=h.prev?Math.max(0,h.prev[i]-v):0;
          b.drop+=hit;b.peak=Math.max(b.peak,hit);b.min=Math.min(b.min,v);
        });
        h.prev=rates.slice();h.at=now;h.risk=forecast.risk;
      }
      function prepare280(){
        const m=state.mapAdvance,d=state.check278,now=Date.now();
        if(!m?.enabled||!m.rescue||m.manualCamp||state.ermosPrefs260?.enabled===false||
           !d?.active||d.stale||now<d.at||now-d.at>10000||d.at<watch255.start)return false;
        return m.inErmos260||((latest?.hero||0)>=150&&d.risk===0&&d.ready>=60&&
          now>=Math.max(m.saferUntil||0,m.ermosCooldown260||0,state.ermos260?.until||0)&&
          d.hp>=50&&d.hp<90);
      }
      function chooseHeal256(rows,maxHp,budget,base,rate,prepare=false){
        const peak=Math.max(0,...rows.map(x=>x.peak)), low=Math.min(100,...rows.map(x=>x.min));
        const drops=rows.map(x=>x.drop).sort((a,b)=>b-a);
        // Um golpe isolado muda o gatilho. Picos repetidos pedem cura maior.
        const repeated=drops[1]||0;
        const urgent=low<=32||peak>=30;
        const need=Math.min(75,Math.max(prepare?25:0,repeated*1.1,urgent?peak:0,low<=25?25:0,
          low<43&&rate>=36?20:0));
        const trigger=Math.max(base,prepare||urgent||repeated>=18||low<=40?70:50);
        const room=Math.min(100,100-trigger+Math.max(peak,repeated*.5));
        const options=healKinds256.map(([name,key,pct,cap])=>{
          const heal=Math.min(pct,cap*100/maxHp);
          const effective=Math.min(heal,room);
          const cost=prices[name];
          return {name,key,heal,effective,cost,efficiency:effective/cost};
        }).filter(v=>v.cost<=budget);
        if(!options.length)return;
        const fit=options.filter(v=>v.effective>=need);
        const byValue=(a,b)=>b.efficiency-a.efficiency||a.cost-b.cost;
        const best=fit.sort(byValue)[0]||options.sort((a,b)=>b.effective-a.effective||byValue(a,b))[0];
        return {...best,trigger,peak,need,urgent,low,limited:!fit.length};
      }
      function monitorHeal256(){
        const h=heal256,now=Date.now();
        if(!smart256()||policy.pending||!player()||now-h.at>3000||!h.bucket||!h.max.some(Boolean)||
           !clearGame()||now-lastMove<1400||document.querySelector('#cAuto .pkm')||
           !/Combate\s*lutando/i.test(document.querySelector('#rFight')?.textContent||''))return;
        const auto=nativeCheck('autopot'),sel=document.querySelector('#cAuto select[data-ch=potthr]');
        if(!auto||!sel||sel.disabled||auto.disabled||!auto.checked){
          h.reason='Aguardando “Beber poção” ligado no jogo.';return;
        }
        const current=Math.round(Number(sel.value)*100);
        if(![10,20,30,35,50,70].includes(current))return;
        if(h.base==null)h.base=current;
        const b=finances(),free=Math.min(policy.cap,Math.max(0,b.gold-b.reserve));
        const maxHp=Math.max(...h.max.filter(Boolean));
        const rows=h.samples.concat(h.bucket);
        const pick=chooseHeal256(rows,maxHp,free,h.base,policy.burn||0,prepare280()&&
          b.economy.ready&&b.economy.net>0&&free>=prices['Poção Média']*10);
        if(!pick){h.reason='Sem ouro livre para reposição. Reserva protegida.';return}
        if(rows.length<4&&!pick.urgent&&hudStock()>escapeStock()&&!h.selected)return;
        if(h.selected&&prices[h.selected]<=free&&pick.cost<prices[h.selected]&&
           (now<h.hold||rows.length<12))return;
        if(h.selected!==pick.name){
          if(h.selected)notice('Cura · '+pick.name+' · queda de até '+Math.round(pick.peak)+'% da vida.');
          h.selected=pick.name;h.hold=now+45000;h.check=0;
        }
        const target=pick.trigger;
        const expected=pick.name.replace('Poção ','')+' · até '+fmt(Math.round(pick.heal*10)/10)+'% de cura · '+pick.cost+' ouro';
        h.reason=expected+' · '+(pick.limited?'dano acima da cura disponível': 'pico de '+Math.round(pick.peak)+'%');
        if(current!==target&&(!h.triggerAt||now-h.triggerAt>=(target>current?8000:45000))&&
           [...sel.options].some(o=>+o.value===target/100&&!o.disabled)){
          h.triggerAt=now;
          sel.value=String(target/100);sel.dispatchEvent(new Event('change',{bubbles:true}));
          return;
        }
        const open=()=>document.querySelector('#cAuto .aur[data-bk=au_pot] [data-a=pkopen]');
        if(!open()||open().disabled||liveSize256()===pick.name||now-h.check<12000)return;
        h.check=now;
        open().click();
        try{
          const opt=document.querySelector('#cAuto .pkm [data-a=pkset][data-v="'+pick.key+'"]');
          if(opt&&opt.title===pick.name&&!opt.disabled&&!opt.classList.contains('on')&&player())opt.click();
        }finally{
          if(document.querySelector('#cAuto .pkm'))open()?.click();
        }
      }
      function healText256(){
        if(!policy.buy)return 'Compras desligadas';
        if(!dynamicHeal()||policy.smartHeal===false)return 'Tamanho fixo · '+policy.type;
        if(Date.now()<heal256.manual)return 'Controle manual por 10 min';
        const threshold=document.querySelector('#cAuto select[data-ch=potthr]')?.value;
        return heal256.reason+(threshold?' · beber abaixo de '+Math.round(+threshold*100)+'%':'');
      }
      for(const event of ['click','change'])document.addEventListener(event,e=>{
        if(!e.isTrusted||!e.target.closest?.('#cAuto [data-a=pkset],#cAuto [data-ch=potthr],#au-autopot'))return;
        heal256.manual=Date.now()+600000;heal256.base=null;heal256.selected=null;
      },{capture:true,signal});

      function healingType() {
        return ['Poção Pequena', 'Poção Média', 'Poção Grande', 'Poção Suprema'].includes(
          policy.type,
        );
      }
      function hudStock() {
        const raw = document.querySelector('#hpw')?.textContent?.match(/Poções:\s*([\d.]+)/)?.[1];
        if (raw == null) return null;
        const n = Number(raw.replace(/\./g, ''));
        return Number.isSafeInteger(n) && n >= 0 ? n : null;
      }

      let lastSample = null;
      function dynamicHeal() {
        return policy.adaptive && healingType();
      }
      function measureBurn(stock) {
        const now = Date.now();
        if (!/Combate\s*lutando/i.test(document.querySelector('#rFight')?.textContent || '')) {
          lastSample = null;
          return;
        }
        if (!lastSample || lastSample.stock < stock || now - lastSample.at > 60000) {
          lastSample = { at: now, stock };
          return;
        }
        const dt = now - lastSample.at;
        if (dt < 15000) return;
        const perMin = Math.min(240, (60000 * (lastSample.stock - stock)) / dt);
        policy.burn = Math.round(
          Number.isFinite(policy.burn) ? policy.burn * 0.6 + perMin * 0.4 : perMin,
        );
        lastSample = { at: now, stock };
      }
      // Em segundo plano o jogo pode espaçar os dados de combate.
      function awayPlan(rate,goal){
        const reserve=Math.max(10,Math.ceil(rate*1.5));
        const target=Math.min(goal,Math.max(45,10+Math.ceil(rate*3)));
        return {low:Math.min(target,reserve+10),goal:target};
      }
      function healPlan() {
        if (!dynamicHeal()) return { low: policy.low, goal: policy.goal };
        const rate = Math.max(0, Math.min(240, policy.burn ?? 15));
        if(state.mapAdvance?.inErmos260&&smart256()){
          const plan=awayPlan(rate,policy.goal);
          return {low:Math.min(policy.goal,Math.max(20,plan.low)),goal:plan.goal};
        }
        if(document.hidden)return awayPlan(rate,policy.goal);
        const goal = Math.min(policy.goal, 10 + Math.max(10, Math.ceil(rate)));
        const low = Math.min(goal, 10 + Math.max(5, Math.ceil(rate / 3)));
        return { low, goal };
      }
      function safeReturnStock() {
        return healingType() ? Math.min(healPlan().low, policy.goal,document.hidden&&dynamicHeal()?policy.goal:30) : 30;
      }
      function escapeStock() {
        if(document.hidden&&dynamicHeal())return Math.max(0,Math.min(healPlan().low-1,Math.ceil(Math.max(10,policy.burn??15))));
        return Math.min(10, Math.floor(safeReturnStock() / 2));
      }
      function healingBuffer() {
        if (!policy.buy || !healingType()) return 0;
        return Math.min(policy.cap, prices[purchase256()] * healPlan().goal);
      }
      function potionSpent() {
        return bank.ledger.reduce(
          (sum, e) => sum + (e.kind === 'Poções' && e.time > Date.now() - 3600000 ? e.cost : 0),
          0,
        );
      }
      function potionFunds(b) {
        const surplus = Math.max(0, b.gold - b.reserve - (b.pendingDiamond||0));
        const limit = dynamicHeal()
          ? Math.min(policy.cap, prices[purchase256()] * healPlan().goal)
          : Math.min(policy.cap, policy.budget - potionSpent());
        return b.settling&&!b.confirmedPotion&&!b.pendingDiamond
          ? 0
          : Math.max(
              0,
              Math.floor(Math.min(surplus, limit, healingType() ? surplus : b.available)),
            );
      }
      function noteBlock(message) {
        if (lastBlock === message && Date.now() - blockedAt < 120000) return;
        lastBlock = message;
        blockedAt = Date.now();
        notice(message);
      }
      function priorityHeal() {
        if (!policy.buy || !healingType() || !player()) return;
        const stock = hudStock();
        guarded('Cura adaptativa',monitorHeal256);
        if (stock == null) return;
        measureBurn(stock);
        const pending = policy.pending;
        if (
          pending &&
          healKinds256.some(([name])=>name===pending.name) &&
          Number.isInteger(pending.initialHud) &&
          stock > pending.initialHud
        ) {
          // Em segundo plano a confirmação pode chegar antes da amostra de consumo.
          if(huntPrev?.stock===pending.initialHud)guarded('Consumo confirmado',sampleEconomy);
          paid276(pending);policy.pending = null;
          notice('Reposição confirmada · ' + stock + ' poções');
          guarded('Recuo', mapa.rescue);
          return;
        }
        if (!clearGame()) return;
        if (pending && Date.now() - policy.lastBuy > 60000) {
          uncertain276=true;
          policy.pending = null;
          policy.lastBuy = Date.now();
          notice('Conferindo estoque no NPC após demora na reposição.');
          return;
        }
        if ((selectedStock256()??stock) >= healPlan().low) return;
        replenish();
      }

      function debit(kind, cost, diamond=false, emerald=false) {
        const b = finances();
        if (
          !Number.isSafeInteger(cost) ||
          cost < 1 ||
          cost >
            (kind === 'Poções'
              ? potionFunds(b)
              : emerald&&kind==='Picareta' ? pickBudget295(b) : diamond&&kind==='Forja' ? diamond285(b) : Math.min(b.available, Math.max(0, b.gold - b.reserve - healingBuffer())))
        )
          return false;
        if (kind === 'Picareta' && !bank.pick) return false;
        bank.ledger = bank.ledger.filter((e) => e.time > Date.now() - 3600000);
        const time=Date.now();
        bank.ledger.push({ time, kind, cost, balance: b.gold,diamond });
        if(emerald&&kind==='Picareta'){
          bank.emerald295=(bank.emerald295||[]).filter(e=>time-e.at<86400000);
          bank.emerald295.push({at:time,fee:cost});
        }
        if(diamond){
          bank.diamond285=(bank.diamond285||[]).filter(r=>r.time>time-86400000);
          bank.diamond285.push({time,cost});
        }
        mods.save();
        return true;
      }
      function bankDisplay() {
        showEconomy();
        const pickReason = $('#pickReason');
        if (pickReason && pickReason.textContent !== (bank.reason || ''))
          pickReason.textContent = bank.reason || '';
        const suggestion=$('#heal256');if(suggestion)suggestion.textContent=healText256();
        const line = $('#healPlan'), node = $('#bankView');
        if (!line && !node) return;
        const b = finances(), {low,goal} = healPlan(), stock = selectedStock256();
        const cost = prices[purchase256()], funds = potionFunds(b);
        const canBuy = policy.buy && stock != null && stock < low
          ? Math.max(0, Math.min(goal - stock, Math.floor(funds / cost))) : 0;
        if (line) {
          line.replaceChildren();
          numberTiles(line,[['Comprar abaixo de',fmt(low)],['Repor até',fmt(goal)],['Em estoque',fmt(stock??'—')],['Comprar agora',fmt(canBuy)]]);
        }
        if (!node) return;
        node.replaceChildren();
        const free = Math.min(b.available,Math.max(0,b.gold-b.reserve-healingBuffer()));
        numberTiles(node,[['Ouro estimado',fmt(b.gold)],['Reserva',fmt(b.reserve)],['Para poções',fmt(Math.min(funds,Math.max(0,goal-(stock??0))*cost))],['Livre para melhorias',fmt(free)]]);
        const more = $('#bankDetails');
        more.replaceChildren();
        numberTiles(more,[['Gasto em 1 hora',fmt(b.spent)],['Limite por hora',fmt(b.limit)],['Diamante disponível',fmt(diamond285(b))]]);
        const plan = b.plan;
        $('#reserveInfo').textContent = plan.stage + ' · ' + (plan.manual
          ? 'Reserva fixa. Sugestão automática de ' + fmt(plan.suggested) + ' ouro.'
          : (plan.usable > 0 ? plan.minutes + ' min de renda, até 20% do saldo.' : 'Sem renda disponível, até 10% do saldo.') + ' Primeiro separamos a cura.');
        $('#cashWarning').textContent = policy.buy && healingType() && stock != null && stock < low && !canBuy
          ? potionBlock(b) : '';
      }
      function potionBlock(b) {
        const cost = prices[purchase256()];
        if (b.settling) return 'Aguardando o jogo atualizar o saldo.';
        if (b.gold < cost) return 'Faltam ' + fmt(cost-b.gold) + ' de ouro para uma poção.';
        if (b.gold-b.reserve < cost) return 'A reserva impede a compra. Reduza para ' + fmt(b.gold-cost) + ' ou use o ajuste automático.';
        return 'Verifique o máximo por compra e o limite de poções por hora.';
      }
      function bankUI() {
        const card = document.createElement('section');
        card.className = 'card';
        card.innerHTML =
          '<h2>Banca automática</h2><div id="bankView"></div>' +
          '<label><input id="autoReserve" type="checkbox"> Ajustar reserva ao meu progresso</label>' +
          '<label id="floorLabel">Guardar em ouro<input id="bankFloor" type="number" min="0" max="999999999999" step="1" required></label>' +
          '<p id="reserveInfo" class="muted"></p><p id="cashWarning" class="warn" role="status"></p>' +
          '<label><input id="autoPick" type="checkbox"> Melhorar picareta</label>' +
          '<details><summary>Limite de gastos por hora</summary>' +
          '<label>Quanto da renda usar (%)<input id="bankRate" type="number" min="0" max="100" required></label>' +
          '<p>As poções de cura têm prioridade. Só a sobra fica disponível para melhorias e comércio.</p>' +
          '<div id="bankDetails"></div></details><p id="huntProfit"></p><p id="pickReason"></p>';
        root.querySelector('#potForm').closest('section').before(card);
        const auto = $('#autoReserve'), floor = $('#bankFloor'), label = $('#floorLabel');
        function syncMode() {
          auto.checked = bank.mode === 'auto';
          label.hidden = auto.checked;
          label.style.setProperty('display', auto.checked ? 'none' : 'grid', 'important');
          floor.disabled = auto.checked;
          floor.value = bank.floor;
        }
        syncMode();
        auto.onchange = () => {
          if (!auto.checked && !bank.hasManual) bank.floor = finances().reserve;
          bank.mode = auto.checked ? 'auto' : 'manual';
          syncMode();
          mods.save();
          bankDisplay();
        };
        $('#autoPick').checked = bank.pick;
        $('#autoPick').onchange = e => { bank.pick = e.target.checked; mods.save(); };
        for (const [id, k] of [['bankFloor','floor'],['bankRate','share']]) {
          const field = $('#' + id);
          field.value = bank[k];
          field.onchange = () => {
            if (!field.disabled && field.reportValidity() && Number.isSafeInteger(field.valueAsNumber)) {
              bank[k] = field.valueAsNumber;
              if (k === 'floor') bank.hasManual = true;
              mods.save();
              bankDisplay();
            } else field.value = bank[k];
          };
        }
        $('#pickReason').textContent = bank.reason || '';
        bankDisplay();
      }

      const journal = (state.dropLog ??= []);
      let dirtyLog = false;
      const dropMap = new WeakMap(),
        sessionGround = new Set();
      const logTime = () => new Date().toLocaleTimeString('pt-BR');
      function entry(data) {
        const e = { at: Date.now(), time: logTime(), ...data };
        journal.unshift(e);
        journal.length = Math.min(400, journal.length);
        dirtyLog = true;
        return e;
      }
      function noteChange(e, fields) {
        for (const [k, v] of Object.entries(fields))
          if (e[k] !== v) {
            e[k] = v;
            dirtyLog = true;
          }
      }
      function dropScan() {
        if (!player()) return;
        const today = new Date().toLocaleDateString('pt-BR');
        for (const b of [
          ...document.querySelectorAll('#cDrops [data-a=ficha][data-id]'),
        ].reverse()) {
          const id = b.dataset.id,
            name = b.querySelector('b')?.textContent?.trim(),
            info = b.querySelector('small')?.textContent || '',
            time = info.match(/\d\d:\d\d/)?.[0],
            grade = info.match(/N\s*(\d+,\d+)/)?.[1];
          if(!id||!name)continue;
          const found=journal.find(r=>r.id===id&&r.type==='drop');
          if(found){
            if(!found.collected&&found.ground)noteChange(found,{collected:true,name,grade});
            continue;
          }
          const e = journal.find(
            (r) =>
              r.type === 'drop' && !r.id && r.time === time && r.name === name && r.grade === grade,
          );
          if (e) noteChange(e, { id });
          else entry({ type: 'drop', id, name, time, grade, day: today, origin: 'Drops recentes' });
        }
        for (const line of [...document.querySelectorAll('#cLog .clog p')].reverse()) {
          const text = line.textContent.trim(),
            m = text.match(/^(\d\d:\d\d)\s+(Caiu|No chão):\s*(.+?)\s+\(N\s*(\d+,\d+)\)/i);
          if (!m) continue;
          const [, time, origin, name, grade] = m;
          const old = journal.find(
            (r) => r.type === 'drop' && r.name === name && r.grade === grade && r.time === time,
          );
          if (old) {
            if (origin === 'No chão') noteChange(old, { ground: true });
            continue;
          }
          entry({
            type: 'drop',
            time,
            name,
            grade,
            day: today,
            origin,
            ground: origin === 'No chão',
          });
        }
        const current = Number(
          document
            .querySelector('#cSess')
            ?.textContent.match(/Auto-vendidos\s*([\d.]+)/)?.[1]
            ?.replace(/\./g, ''),
        );
        if (Number.isFinite(current)) {
          if (state.nativeSales != null && current > state.nativeSales)
            entry({
              type: 'native',
              name: 'Venda automática do jogo ×' + (current - state.nativeSales),
            });
          if (current !== state.nativeSales) {
            state.nativeSales = current;
            dirtyLog = true;
          }
        }
        for (const el of document.querySelectorAll('.scene #loot.loot > *')) groundEntry(el);
        if (dirtyLog) {
          mods.save();
          dirtyLog = false;
          renderLog();
        }
      }
      function groundEntry(el) {
        const known = dropMap.get(el);
        if (known && known.id === (el.dataset.id || el.dataset.itemId)) return known;
        const id = el.dataset.id || el.dataset.itemId,
          raw =
            el.title ||
            el.getAttribute('aria-label') ||
            el.querySelector('img')?.alt ||
            el.textContent.trim() ||
            'Item no chão';
        const name = raw.replace(/^Pegar:?\s+/i,'').split('\n')[0].split(' · ')[0].slice(0,75);
        let e = journal.find(
          (r) =>
            r.type === 'drop' &&
            ((id && r.id === id) ||
              (!r.collected &&
                !r.observed &&
                (!id || !r.id) &&
                Date.now() - r.at < 10000 &&
                r.name === name)),
        );
        if (!e) e = entry({ type: 'drop', name, id });
        noteChange(e, { ground: true, observed: true });
        dropMap.set(el, e);
        sessionGround.add(e);
        return e;
      }
      function reconcileDrops(list) {
        for (const r of journal) {
          if (r.type !== 'drop' || r.collected || r.sold) continue;
          const byId = r.id && list.find((t) => t.id === r.id);
          if (byId) {
            noteChange(r, {
              collected: true,
              name: byId.name,
              grade: byId.grade?.toFixed(2).replace('.', ','),
            });
            continue;
          }
          if (r.ground && !r.id && !r.possible) {
            const hits = list.filter(
              (t) =>
                t.name === r.name &&
                !state.items.some((old) => old.id === t.id) &&
                (!r.grade || t.grade === Number(r.grade.replace(',', '.'))),
            );
            if (hits.length === 1) noteChange(r, { possible: true });
          }
        }
        if (dirtyLog) renderLog();
      }
      function recordSale(t, verified) {
        const same = journal.find((r) => r.type === 'drop' && r.id === t.id);
        if (same) noteChange(same, { sold: true, collected: true });
        entry({
          type: 'sale',
          id: t.id,
          name: t.name,
          npc: t.npc,
          grade: Number.isFinite(t.grade) ? fmt(t.grade) : null,
          verified,
        });
      }
      function renderLog() {
        const box = $('#journal');
        if (!box) return;
        const only = $('#onlyUnclear')?.checked;
        const drops = journal.filter((e) => e.type === 'drop'),
          unclear = drops.filter((e) => !e.collected);
        $('#jStats').textContent =
          drops.length +
          ' registros · ' +
          (drops.length - unclear.length) +
          ' confirmados na mochila · ' +
          unclear.length +
          ' sem confirmação';
        const native = document.querySelector('#au-autosell')?.checked,
          cut = document.querySelector('#cAuto [data-ch=asn]')?.value;
        $('#nativeInfo').textContent =
          'Ímã do jogo ' +
          (document.querySelector('#au-autoloot')?.checked ? 'ligado' : 'desligado') +
          ' · Auto-venda nativa ' +
          (native ? 'abaixo de ' + (cut || '?') : 'desligada');
        box.replaceChildren();
        for (const r of only ? unclear : journal) {
          const a = document.createElement('article');
          a.className = 'card';
          const title = document.createElement('b');
          title.textContent = r.time + ' · ' + r.name + (r.grade ? ' · N ' + r.grade : '');
          const info = document.createElement('div');
          info.className = r.type === 'drop' && !r.collected ? 'warn' : 'good';
          info.textContent =
            r.type === 'native'
              ? 'Contador do jogo · sem identificação individual'
              : r.type === 'sale'
                ? (r.verified ? 'Venda confirmada' : 'Saiu da mochila após venda') +
                  ' · ' +
                  fmt(r.npc) +
                  ' ouro'
                : [
                    r.ground ? 'No chão' : r.origin || 'Drop',
                    r.tries ? r.tries + ' tentativa(s)' : '',
                    r.sold
                      ? 'Vendido ao NPC'
                      : r.collected
                        ? 'Coleta confirmada pelo ID'
                        : r.possible
                          ? 'Provável coleta, sem ID comum'
                          : 'Sem confirmação',
                  ]
                    .filter(Boolean)
                    .join(' → ');
          a.append(title, info);
          box.append(a);
        }
      }
      function logPage() {
        root.innerHTML =
          '<section class="card"><h2>Histórico de drops</h2><p id="jStats"></p><p id="nativeInfo" ' +
          'class="muted"></p><label><input type="checkbox" id="onlyUnclear"> Só sem confirmação</label><p ' +
          'class="muted">Últimos 400 registros locais. Itens antigos, vendidos pelo jogo ou sem ID podem ' +
          'ficar sem confirmação. Isso não prova perda.</p></section><div id="journal"></div>';
        $('#onlyUnclear').onchange = renderLog;
        renderLog();
      }
      const observer = new MutationObserver((ms) =>
        guarded('Registro de drops', () => {
          if (!player()) return;
          for (const m of ms)
            for (const el of m.addedNodes)
              if (el.nodeType === 1 && m.target.id === 'loot') groundEntry(el);
          if (watched?.children.length) collect();
        }),
      );
      let watched;
      function watchDrops() {
        if (!host.isConnected) {
          observer.disconnect();
          clearInterval(logTimer);
          return;
        }
        const target = document.querySelector('.scene #loot');
        if (watched !== target) {
          observer.disconnect();
          watched = target;
          if (target) observer.observe(target, { childList: true });
        }
        dropScan();
      }
      const logTimer = setInterval(() => guarded('Histórico', watchDrops), 1200);

      const policy = (state.automatic ??= {
        equip: false,
        loot: false,
        buy: false,
        type: 'Poção Pequena',
        low: 50,
        goal: 200,
        reserve: 100000,
        cap: 10000,
        spent: 0,
        budget: 50000,
      });
      const names = {
        Arma: 'arma',
        Picareta: 'picareta',
        Capacete: 'capacete',
        Peitoral: 'peitoral',
        'Calças': 'calcas',
        Botas: 'botas',
        Amuleto: 'amuleto',
      };
      policy.adaptive ??= true;
      policy.smartHeal ??= true;
      let actionAt = 0;
      function notice(t) {
        logAlert('Gigi', t);
        state.history = [
          new Date().toLocaleTimeString('pt-BR') + ' · ' + t,
          ...(state.history || []),
        ].slice(0, 10);
        mods.save();
        if ($('#glog')) $('#glog').textContent = state.history.join('\n');
      }

      const pauses = new Set();
      function diagnose(area, error) {
        const text = String(error?.message || error || 'Erro sem mensagem')
          .replace(/https?:\/\/[^\s]+/g, '[endereço]')
          .slice(0, 170);
        const stack = String(error?.stack || '')
          .split('\n')
          .slice(1, 4)
          .map((t) => t.trim().split(' (')[0].slice(0, 48))
          .join(' › ');
        const info = area + ' · ' + text + ' ' + stack;
        if (state.errors?.[0]?.info === info) return;
        logAlert('Erro', area + ' · ' + text);
        state.errors = [
          { time: new Date().toLocaleString('pt-BR'), info },
          ...(state.errors || []),
        ].slice(0, 15);
        try {
          mods.save();
        } catch {}
        const label = shadow.querySelector('#help');
        if (label) label.textContent = 'Erros (' + state.errors.length + ')';
        console.error('[Gigi] ' + area, error);
      }
      function guarded(key, fn) {
        if (pauses.has(key)) return;
        try {
          return fn();
        } catch (error) {
          pauses.add(key);
          diagnose(key, error);
        }
      }
      function ownError(e) {
        const src =
          String(e.filename || '') + ' ' + String(e.error?.stack || e.reason?.stack || '');
        if (!/Gigi\.user\.js|userscript\.html\?name=Gigi(?:[.&]|$)/i.test(src))
          return;
        diagnose('Interface da Gigi', e.error || e.reason || e.message);
      }
      window.addEventListener('error', ownError);
      window.addEventListener('unhandledrejection', ownError);
      function renderErrors() {
        let d = document.createElement('details'),
          h = document.createElement('summary');
        h.textContent = 'Diagnóstico local · ' + (state.errors?.length || 0) + ' erro(s)';
        d.append(h);
        d.open = !!state.errors?.length;
        for (let row of state.errors || []) {
          let p = document.createElement('p');
          p.textContent = row.time + ' · ' + row.info;
          d.append(p);
        }
        if (!state.errors?.length)
          d.append(
            'Nenhum erro da Gigi registrado. Mensagens de outros scripts do site não entram aqui.',
          );
        root.prepend(d);
      }

      function resumoRaros260(){
        const w=state.workshop||{},rr=w.rare260||{},n=rr.counts;
        if(!w.master)return 'Bancada desligada · itens preservados.';
        if(!n)return rr.action||'Aguardando leitura da Bancada do Mestre.';
        const out=['Ovo '+fmt(n.pet)+' · Rédea '+fmt(n.horse)+' · Trilho '+fmt(n.cart)+' · Pó '+fmt(n.reforja)];
        if(rr.team)out.push(rr.team);
        if(rr.action)out.push(rr.action);
        if(rr.advice)out.push(rr.advice);
        return out.join('\n');
      }
      function rareChoice260(rows,kind){
        const active=rows.filter(t=>t.on),max=kind==='pet'?3:1;
        if(active.length>max)return null;
        const best=rows.filter(t=>!t.on).sort((a,b)=>b.rank-a.rank)[0];
        if(!best)return null;
        if(active.length<max)return best;
        const least=active.slice().sort((a,b)=>a.rank-b.rank)[0];
        if(least.rank>=best.rank)return null;
        return kind==='pet'?least:best;
      }
      function rareQuote260(label){
        const book=state.globalBook,age=Date.now()-book?.at;
        if(!book||!(age>=0&&age<=900000)||!book.rows?.length||book.total!==book.rows.length)return 0;
        const rows=book.rows.filter(x=>x.name===label&&x.cur==='ouro'&&!x.me&&!x.ownBuy&&x.buyer>0&&x.qty>0&&x.value>0&&x.age>=0);
        if(!rows.length)return 0;
        const g=groupedMarket({rows,at:book.at},86400)[0];
        return g&&g.n>=3&&g.people>=2&&g.big/g.qty<=.7?Math.floor(g.unitMedian*.85):0;
      }
      function createWorkshop({ state, save, notice, clearGame, lowerGold, withFicha, fmt }) {
        const c = (state.workshop ??= {
          mine: false,
          smelt: false,
          max: 11,
          min: 1,
          coal: 0,
          forge: false,
          refine: false,
          ench: false,
          budget: 0,
          spent: 0,
          attempts: 1,
          chance: 70,
          slot: 'Picareta',
          attr: 0,
          refTarget: 1,
          bars: 0,
          enTarget: 1,
          stones: 1,
          effect: 'Eficiência',
          status: {},
        });
        const layers = [
          'Superfície',
          'Rocha Rasa',
          'Veios de Ferro',
          'Galerias de Ouro',
          'Gruta Cristalina',
          'Veio Esmeraldino',
          'Basalto Negro',
          'Geodo Violeta',
          'Coração Rubro',
          'Fossa Abissal',
          'Fenda Celeste',
          'Núcleo Primordial',
        ];
        const mats = [
          'Madeira',
          'Pedra',
          'Cobre',
          'Ferro',
          'Ouro',
          'Diamante',
          'Esmeralda',
          'Obsidiana',
          'Ametista',
          'Rubi',
          'Abissal',
          'Celestial',
          'Primordial',
        ];
        const q = (s) => document.querySelector(s);
        const num = (s) => Number(s?.replace(/\./g, ''));
        const ok = (b) =>
          !!b?.offsetWidth &&
          !b.disabled &&
          !b.classList.contains('off') &&
          !b.classList.contains('lock') &&
          b.getAttribute('aria-disabled') !== 'true';
        let pane;
        function msg(k, v) {
          c.status[k] = v; if(k==='forge')teamInfo();
          const e = pane?.querySelector('[data-wstatus=' + k + ']');
          if (e) e.textContent = v;
          return false;
        }
        function visit(k, fn) {
          if (!clearGame()) return false;
          const tab = q((k === 'mina' ? '' : '.tab') + '[data-a=tab][data-k=' + k + ']'),
            p = q('#panel');
          if (!p || !tab || tab.disabled) return false;
          tab.click();
          try {
            return !!(p.offsetWidth && fn(p));
          } finally {
            if (p.offsetWidth && !q('#modal')?.offsetWidth) q('.side [data-a=pclose]')?.click();
          }
        }
        function mine() {
          return visit('mina', (p) => {
            const rows = [...p.querySelectorAll('.area')],
              here = p.querySelector('.area.here .ai b')?.innerText.trim(),
              index = layers.indexOf(here);
            if (index === -1 || !p.innerText.includes('Mineração nível'))
              return msg('mine', 'Aguardando dados da mina.');
            if (c.minePending) {
              if (here !== c.minePending) {
                c.mine = false;
                c.minePending = null;
                notice('Mina pausada • mudança não confirmada');
                return msg('mine', 'Mudança não confirmada.');
              }
              c.minePending = null;
              notice('Mineração em ' + here);
            }
            if (!Number.isSafeInteger(c.max) || c.max < 0 || c.max >= layers.length)
              return msg('mine', 'Confira a camada máxima da mina.');
            if (index >= c.max) return msg('mine', here + ' · limite atingido.');
            const target = index + 1, next = layers[target];
            const buttons = p.querySelectorAll('button[data-a=layer][data-i="' + target + '"]');
            const b = buttons[0], row = b?.closest('.area');
            if (buttons.length !== 1 || !rows.includes(row) ||
                row.querySelector('.ai b')?.innerText.trim() !== next ||
                b.innerText.trim() !== 'Minerar')
              return msg('mine', 'Aguardando confirmação de ' + next + '.');
            const req = row.innerText.match(/Mineração ([\d.]+) · picareta de (\S+) ou melhor/i);
            const has = p.innerText.match(/Mineração nível ([\d.]+) · picareta: (?:“[^”]+” )?Picareta de (\S+)/i);
            const level = num(has?.[1]), minimum = num(req?.[1]);
            const rank = mats.indexOf(has?.[2]), need = mats.indexOf(req?.[2]);
            if (![level, minimum].every(n => Number.isSafeInteger(n) && n > 0) || rank < 0 || need < 0)
              return msg('mine', 'Aguardando nível de mineração e picareta equipada.');
            const missing = [];
            if (level < minimum) missing.push('mineração ' + fmt(level) + '/' + fmt(minimum));
            if (rank < need) missing.push('picareta de ' + mats[need] + ' ou melhor (atual ' + mats[rank] + ')');
            if (missing.length) return msg('mine', here + ' → ' + next + ' · falta ' + missing.join(' e '));
            if (!ok(b) || row.classList.contains('lock') || !b.isConnected || !c.mine)
              return msg('mine', here + ' · aguardando liberação de ' + next + '.');
            if (
              !simGate({
                action: 'Mina',
                item: layers[target],
                benefit:
                  'Mineração ' +
                  has[1] +
                  ' ≥ ' +
                  req[1] +
                  ' · picareta de ' +
                  has[2] +
                  ' · sem custo de ouro',
              })
            )
              return false;
            c.minePending = layers[target];
            msg('mine', 'Mudando para ' + layers[target]);
            save();
            b.click();
            return true;
          });
        }
        // Uma meta por material. Só os lingotes em falta contam como urgência.
        function needs258(){
          const costs={Espada:2,Machado:3,Maça:4,Lança:2,Arco:1,Grimório:2,Picareta:3,Capacete:5,Peitoral:8,Calças:7,Botas:4,Amuleto:3};
          const needs={};
          const add=(i,n,weight,label)=>{
            if(i<2||!mats[i])return;
            const d=needs[mats[i]]??={count:0,weight:0,label:''};
            d.count+=n;
            if(weight>d.weight){d.weight=weight;d.label=label}
          };
          const hero=pickLevels.findLastIndex(n=>n<=(latest?.hero||state.hero||0));
          const mine=pickLevels.findLastIndex(n=>n<=(latest?.mine||state.mine||0));
          const team=[{line:position,worn:Object.fromEntries(gearNames.map(k=>[k,worn(k)]))},...(party?.valid?party.members:[])];
          for(const person of team)for(const slot of gearNames){
            const piece=person.worn[slot],pick=slot==='Picareta',max=pick?mine:hero;
            if(max<2||piece?.manualLock||(!piece&&person.options?.[slot]?.length))continue;
            if(!piece&&state.items.some(t=>t.slot===slot&&!t.equipped&&!t.manualLock))continue;
            const tier=piece?mats.findIndex(m=>piece.material===m||piece.name?.includes(' de '+m)):-1;
            const kind=slot==='Arma'?(weaponName(piece)||(person.line==='Atrás'?'Arco':'Espada')):slot;
            const priority=(!piece?120:80)+(slot==='Arma'?10:person.line==='Frente'&&!pick?8:0);
            if(tier<max){
              add(max,costs[kind]||costs[slot]||4,priority,(!piece?'Falta ':'Melhorar ')+slot.toLowerCase());
            }else if(tier===max){
              if(c.refine&&piece.grade>=2&&!piece.rare&&!ai.used?.['refine:'+piece.id]&&!(piece.refineLevel>0)){
                add(max,c.autoRefine?800:500,55,'Refino de '+slot.toLowerCase());
              }
              add(max+1,costs[kind]||costs[slot]||4,30,'Próxima evolução de '+slot.toLowerCase());
            }
          }
          const need=pickNeed261();
          if(need){
            const d=needs[need]??={count:3,weight:80,label:'Melhorar picareta'};
            d.pickGoal=3;
          }
          const stock=state.oficina?.stock?.Ferro;
          const iron=iron280(watchBook.altar270,Date.now(),stock?.bars);
          if(altar.enabled&&iron?.missing>0&&stock.ore>0){
            const d=needs.Ferro??={count:0,weight:60,label:'Preparar ferro para o altar'};
            d.count=Math.max(d.count,iron.goal);
          }
          return needs;
        }
        function pickNeed261(){
          if(!bank.pick||!policy.equip||bank.trial)return;
          const pk=worn('Picareta'),tier=pickTier260(pk),target=targetPick260();
          if(pk?pk.manualLock||tier<0:!emptyPick260)return;
          const max=pickLevels.findLastIndex(n=>n<=(latest?.mine||state.mine||0));
          const goal=Math.min(target,max);
          if(goal<2||tier>=goal||state.items.some(t=>t.usablePick260&&pickTier260(t)>=goal))return;
          return mats[goal];
        }
        // Uma ordem por leitura. Estimar 10 s para confirmar e carregar a próxima vaga.
        function firstBatch275(total,seconds,slots,minimum){
          const cap=Math.max(minimum,Math.ceil(600/seconds));
          let best=Math.min(total,cap),finish=total*seconds;
          for(let n=2;n<=Math.min(slots,Math.floor(total/minimum));n++){
            // Quantas unidades cabem até o prazo em cada fornalha, sem contar frações.
            let lo=(n-1)*10+minimum*seconds,hi=finish-1;
            const capacity=t=>Array.from({length:n},(_,i)=>Math.floor((t-i*10)/seconds)).reduce((a,b)=>a+b,0);
            if(lo>hi||capacity(hi)<total)continue;
            while(lo<hi){
              const mid=Math.floor((lo+hi)/2);
              if(capacity(mid)>=total)hi=mid;else lo=mid+1;
            }
            finish=lo;
            best=Math.min(cap,Math.floor(finish/seconds),total-(n-1)*minimum);
          }
          return best;
        }
        function plan258({free,running,ores,coal,minimum,reserve,needs}){
          const jobs=[],idle=reason=>({jobs,reason});
          if(!free.length)return idle('Todas as fornalhas estão ocupadas.');
          if(![coal,minimum,reserve].every(n=>Number.isSafeInteger(n)&&n>=0)||minimum<1)return idle('Confira o lote e a reserva.');
          const queued=running.reduce((sum,r)=>sum+r.qty,0);
          let available=2*(coal-reserve)-queued;
          const list=ores.map(o=>{
            const d=needs[o.metal],pending=running.filter(r=>r.metal===o.metal).reduce((v,r)=>v+r.qty,0);
            return {...o,missing:Math.max(0,(d?.count||0)-o.bars-pending),stock:o.bars+pending,d};
          });
          const canDivide=r=>r.canSplit&&r.qty>=(free.length+1)*minimum&&r.qty*r.seconds>10;
          const split=running.filter(r=>canDivide(r)&&needs[r.metal]?.count>r.bars)
            .sort((a,b)=>needs[b.metal].weight-needs[a.metal].weight||b.qty*b.seconds-a.qty*a.seconds)[0];
          for(const i of free){
            const urgent=o=>Math.max(0,(o.d?.pickGoal||0)-o.stock);
            const score=o=>urgent(o)>0?5000:o.missing>0?1000+o.d.weight:(o.d?10:0)+mats.indexOf(o.metal)-Math.log2(1+o.stock);
            const pool=list.filter(o=>o.qty>=minimum&&available>=minimum).sort((a,b)=>score(b)-score(a)||b.missing-a.missing||b.qty-a.qty);
            const o=pool[0];
            if(!jobs.length&&available>=0&&split&&(!o||!urgent(o)&&split.qty*split.seconds>60&&(!o.missing||needs[split.metal].weight>o.d.weight)))
              return {jobs:[{...split,split:true,label:needs[split.metal].label}]};
            if(!o)break;
            const n=free.length-jobs.length;
            const share=Math.ceil(Math.min(o.qty,available)/n);
            const deficit=urgent(o);
            const target=Math.min(o.qty,available,Math.max(minimum,deficit||o.missing||share));
            const qty=firstBatch275(target,o.seconds,deficit||o.missing?n:1,minimum);
            jobs.push({i,qty,metal:o.metal,key:o.key,have:o.qty,label:deficit?'Picareta de '+o.metal:o.missing?o.d.label:'Repor estoque',fuel:Math.ceil((queued+qty)/2)});
            o.qty-=qty;o.stock+=qty;o.missing=Math.max(0,o.missing-qty);available-=qty;
          }
          if(jobs.length)return {jobs};
          const extra=running.filter(canDivide).sort((a,b)=>b.qty*b.seconds-a.qty*a.seconds)[0];
          if(extra&&available>=0)return {jobs:[{...extra,split:true,label:'Dividir fila em andamento'}]};
          return idle(available<minimum?'Carvão reservado para a fila e a reserva.':'Aguardando minério suficiente para o lote.');
        }
        let wake258=0;
        function furnace258(){
          const now=Date.now();
          if(!c.smelt||now<wake258||!clearGame()||!player()||!stamp||now-stamp>90000)return false;
          if(!(hudStock()>escapeStock()))return msg('smelt','Repondo poções antes de fundir.');
          if(policy.wait||policy.pending||state.partnerWait||sales.pending||altar.pending||
            state.mapAdvance?.pending||ai.upgrading||document.querySelector('#loot')?.children.length)return false;
          const needed=pickNeed261();
          if(!party?.valid&&!needed)return msg('smelt','Aguardando leitura da equipe.');
          wake258=now+15000;
          return visit('fornalha',p=>{
            const status=(text,delay=30000)=>{wake258=Date.now()+delay;msg('smelt',text);return false};
            const all=(s,el=p)=>[...el.querySelectorAll(s)];
            const exact=t=>/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(t||'')?num(t):NaN;
            const val=e=>exact(e?.textContent.trim());
            const coal=val(p.querySelector('.fz-coal b')),tag=p.querySelector('.fz-top .q');
            const queued=tag?exact(tag.textContent.trim().match(/^Na fila:\s*([\d.]+)\s+minérios\b/)?.[1]):0;
            const cards=all('.fz-cards .fz-card'),free=[],running=[],stock=new Map(),ores=[];
            const invalid=()=>status('Aguardando leitura completa da fornalha.');
            if(!cards.length||!Number.isSafeInteger(coal)||!Number.isSafeInteger(queued)||p.querySelector('.fz-pick'))return invalid();
            for(const el of all('.fz-ing .fz-it')){
              const metal=el.querySelector('b')?.textContent.trim(),desc=el.querySelector('small')?.textContent.trim();
              const m=desc?.match(/^(\d+)s · NPC [\d.]+(?: · tem ([\d.]+))?$/);
              if(!m||!mats.includes(metal))continue;
              const bars=m[2]?exact(m[2]):el.classList.contains('no')?0:NaN;
              if(Number.isSafeInteger(bars)&&+m[1]>0)stock.set(metal,{metal,bars,seconds:+m[1]});
            }
            for(const [i,card] of cards.entries()){
              if(card.classList.contains('lock'))continue;
              if(card.querySelector('.fz-hd b')?.textContent.trim()!=='Fornalha '+(i+1))return invalid();
              if(card.matches('.free')&&card.querySelector('.fz-chip.free')?.textContent.trim()==='livre'){free.push(i);continue}
              const metal=card.querySelector('.fl span')?.textContent.trim(),qty=val(card.querySelector('.fl b'));
              if(!card.matches('.on,.stall')||!stock.has(metal)||!Number.isSafeInteger(qty)||qty<=0)return invalid();
              running.push({...stock.get(metal),qty,i,canSplit:card.matches('.on')&&ok(card.querySelector('[data-a=fsplit][data-i="'+i+'"]'))});
            }
            if(running.reduce((s,r)=>s+r.qty,0)!==queued)return invalid();
            for(const btn of free.length?all('[data-a=fzsel][data-s=m]',cards[free[0]]):[]){
              const metal=btn.querySelector('span')?.textContent.trim(),key=btn.dataset.k,qty=val(btn.querySelector('small'));
              if(!ok(btn)||!stock.has(metal)||!/^min_[a-z]+$/.test(key)||btn.dataset.i!==String(free[0])||
                !Number.isSafeInteger(qty)||qty<=0||ores.some(o=>o.key===key||o.metal===metal))return invalid();
              ores.push({...stock.get(metal),key,qty});
            }
            const queue=running.map(r=>({metal:r.metal,qty:r.qty,seconds:r.seconds}));
            const stalled=cards.some(el=>el.classList.contains('stall'));
            c.production275={at:now,free:free.length,queue,coal,queued,stalled};
            host.dataset.furnaces=String(free.length+running.length);
            host.dataset.queuedOre=String(queued);
            host.dataset.fuelShort=String(stalled||queued>coal*2);
            const prev=c.smeltPending;
            if(prev){
              const elapsed=now-prev.time;
              const accepted=prev.mode?
                running.some(r=>r.i===(prev.mode==='split'?prev.target:prev.i)&&r.metal===prev.metal)||
                ((coal<prev.coal||elapsed>=5000)&&(prev.mode==='split'?running.some(r=>r.i===prev.i&&r.qty<prev.qty/2+1):
                 free.length&&((ores.find(o=>o.key===prev.key)?.qty??0)<=prev.have-prev.qty))):
                (!free.length||coal<prev.coal);
              if(!accepted&&elapsed<90000)return status('Confirmando a fila antes de continuar.',5000);
              c.smeltPending=null;save();
              if(!accepted)return status('Lote sem confirmação. Vou reler a fila.',30000);
              if(prev.mode)notice('Fornalha '+((prev.target??prev.i)+1)+' · '+prev.metal+' · '+(prev.mode==='split'?'fila dividida':fmt(prev.qty)+' minérios')+' · '+prev.label);
              if(free.length)return status('Fila atualizada. Próxima vaga em análise.',2500);
            }
            const deficit=needed&&stock.has(needed)?Math.max(0,3-stock.get(needed).bars):0;
            const inQueue=running.filter(r=>r.metal===needed).reduce((n,r)=>n+r.qty,0);
            if(deficit&&inQueue>=deficit&&(!free.length||!party?.valid))
              return status(needed+' · '+inQueue+' na fila'+(coal?' para a picareta.':' · falta carvão.'),10000);
            if(deficit&&!free.length)return status('Aguardando vaga · '+running.map(r=>r.metal+' ×'+fmt(r.qty)).join(', ')+(coal?'':' · falta carvão.'),15000);
            if(!party?.valid&&(!deficit||!ores.some(o=>o.metal===needed&&o.qty>=c.min)||running.length))return status('Aguardando leitura da equipe.');
            const result=plan258({free,running,ores:party?.valid?ores:ores.filter(o=>o.metal===needed),coal,minimum:c.min,reserve:c.coal,needs:needs258()});
            const job=result.jobs[0];
            if(!job){
              const seconds=Math.min(90,...running.map(r=>r.qty*r.seconds));
              return status(result.reason,free.length?30000:Math.max(5000,seconds*800));
            }
            const {i,metal,qty,key,label,have}=job;
            const title='Fornalha '+(i+1)+' · '+metal+' · '+label;
            const send=(btn,mode)=>{
              if(!ok(btn)||!player()||!c.smelt||!p.contains(btn)||c.smeltPending)return invalid();
              c.smeltPending={mode,i,metal,qty,key,label,have,time:Date.now(),coal,target:job.split?free[0]:undefined};
              msg('smelt',title+' · '+(job.split?'Dividindo fila':fmt(qty)+' minérios'));
              save();wake258=Date.now()+5000;btn.click();return true;
            };
            if(job.split){
              const btn=cards[i].querySelector('[data-a=fsplit][data-i="'+i+'"]');
              if(!ok(btn)||btn.textContent.trim()!=='Dividir'||!simGate({action:'Fornalha',item:metal,benefit:title+' · dividir sem retirar minério'}))return false;
              return send(btn,'split');
            }
            const selector='[data-a=fzsel][data-s=m][data-i="'+i+'"][data-k="'+key+'"]';
            const btn=cards[i].querySelector(selector);
            if(!ok(btn)||val(btn.querySelector('small'))!==have||!simGate({action:'Fornalha',item:fmt(qty)+' × '+metal,benefit:title,
              materials:[{name:'Carvão',have:coal,qty:job.fuel,keep:c.coal},{name:'Minério de '+metal,have,qty}]}))return false;
            btn.click();
            const selected=p.querySelector(selector+'.sel')?.closest('.fz-card.free.pick');
            try{
              const input=selected?.querySelector('#fzn'),put=selected?.querySelector('[data-a=fzput]');
              if(!ok(input)||Number(input.max)!==have||!ok(put)||put.querySelector('span')?.textContent.trim()!=='Colocar'||
                selected.querySelector('.fz-ph b')?.textContent.trim()!==metal||val(selected.querySelector('.fz-ph small b'))!==have)return invalid();
              input.value=String(qty);input.dispatchEvent(new Event('input',{bubbles:true}));
              if(Number(input.value)!==qty||val(put.querySelector('#fzc'))!==qty||val(p.querySelector('.fz-coal b'))!==coal||
                !selected.querySelector(selector+'.sel')||!p.contains(selected))return invalid();
              return send(put,'put');
            }finally{if(!c.smeltPending)selected?.querySelector('[data-a=fzx]')?.click()}
          });
        }
        const gearNames = [
          'Arma',
          'Picareta',
          'Capacete',
          'Peitoral',
          'Calças',
          'Botas',
          'Amuleto',
        ];
        const kinds = {
          Arma: 'espada',
          Picareta: 'picareta',
          Capacete: 'capacete',
          Peitoral: 'peitoral',
          Calças: 'calcas',
          Botas: 'botas',
          Amuleto: 'amuleto',
        };
        const worn = (slot) => state.items.find((t) => t.equipped && t.slot === slot);
        function stop(k, reason) {
          c[k] = false;
          msg(k, reason);
          notice('Oficina • ' + reason);
          const check = pane?.querySelector('[data-flag=' + k + ']');
          if (check) {
            check.checked = false;
            check.closest('details').querySelector('[data-state]').textContent = 'Desligado';
          }
          return false;
        }

        // A prévia do jogo já desconta a quebra. A peça atual é mantida em caso de perda.
        // Aproximação usando o ganho típico, sem presumir que todo sucesso seja igual.
        function forgeProjection(recipe, fee, chance, gain, priority, stat, ref, trial=null,adaptive=false) {
          const materials = [{ name: recipe[3], have: num(recipe[1]), qty: num(recipe[2]) }];
          if (recipe[5])
            materials.push({ name: 'Tábua', have: num(recipe[4]), qty: num(recipe[5]) });
          if (
            !(
              Number.isSafeInteger(fee) &&
              fee > 0 &&
              Number.isFinite(gain) &&
              (gain > 0 || trial) &&
              chance > 0 &&
              chance <= 100
            ) ||
            materials.some(
              (m) =>
                !Number.isSafeInteger(m.have) ||
                !Number.isSafeInteger(m.qty) ||
                m.qty <= 0 ||
                m.have < m.qty,
            )
          )
            return null;
          if(adaptive)materials[0].keep=524;
          const model=craftModel(recipe[7],stat,ref,chance/100),
            p=model.chance, weighted = p * gain,
            scarcity = Math.max(...materials.map((m) => m.qty / m.have));
          const pct = (x) => (100 * x).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
          return {
            materials,
            model, gain, score: ((trial?Math.max(.001*p,weighted):weighted) * priority) / (fee * (1 + scarcity)),
            benefit:trial?stat+' · típica '+pct(gain)+' · até '+trial.count+' tentativas · '+pct(trial.cumulative)+' de melhorar se independentes':
              stat +
              ' +' +
              pct(gain) +
              ' típico × ' +
              pct(p) +
              ' de chance ≈ +' +
              pct(weighted) +
              ' por tentativa · ' +
              fmt(Math.ceil(fee / p)) +
              ' ouro por melhoria em média se a chance continuar igual',
          };
        }
        function visitBench(fn) {
          return visit('forja', p => {
            const tab = k => p.querySelector('[data-a=sub][data-g=fj][data-k=' + k + ']');
            const original = p.querySelector('[data-g=fj][aria-pressed=true]')?.dataset.k;
            if (!['forjar','mestre'].includes(original) || !ok(tab('forjar'))) return false;
            if (original !== 'forjar') tab('forjar').click();
            try {
              if (tab('forjar')?.getAttribute('aria-pressed') !== 'true' || !player()) return false;
              return fn(p);
            } finally {
              if (original === 'mestre' && !q('#modal')?.offsetWidth && ok(tab('mestre')))
                tab('mestre').click();
            }
          });
        }
        function smartForge() {
          const wait = (v) => {
            if (v !== 'Aguardando acesso à bancada de Forjar.')
              simGate({ action: 'Forja', item: 'Avaliação', reason: v });
            return msg('forge', v);
          };
          if (
            c.craftPending ||
            bank.trial ||
            ai.trial ||
            policy.wait ||
            sales.pending ||
            altar.pending ||
            !player() ||
            !clearGame()
          )
            return wait('Aguardando confirmação da ação anterior.');
          if (!policy.equip) return wait('Equipar melhor peça está desligado.');
          if (!party?.valid||state.partnerWait||projectTeam().length) return wait('Conferindo os equipamentos da equipe.');
          if (plan?.hold) return wait(plan.forge);
          const seconds = Math.ceil((120000 - (Date.now() - (c.craftAt || 0))) / 1000);
          if (seconds > 0)
            return wait(
              'Intervalo entre tentativas · nova avaliação em até ' + (seconds + 30) + ' s.',
            );
          const funds = finances(),
            ordinary = Math.min(
              funds.available,
              Math.max(0, funds.gold - funds.reserve - healingBuffer()),
            );
          const capital=diamond285(funds);
          const budget=Math.max(ordinary,capital);
          c.funds285={at:Date.now(),capital,ordinary,gold:funds.gold,reserve:funds.reserve};
          const shortage = (name, fee) =>
            name +
            ' · ' +
            (funds.settling
              ? 'atualizando saldo. '
              : !funds.income
                ? 'sem renda medida. '
                : funds.limit < fee
                  ? 'a renda precisa atingir ' +
                    fmt(Math.ceil((fee * 100) / bank.share)) +
                    ' ouro/h para caber no limite de ' +
                    bank.share +
                    '%. '
                  : funds.limit - funds.spent < fee
                    ? 'limite por hora de ' +
                      fmt(funds.limit) +
                      ' ouro, gastos ' +
                      fmt(funds.spent) +
                      '. '
                    : funds.gold - funds.reserve - healingBuffer() < fee
                      ? 'reserva e cura protegidas. '
                      : 'margem após poções e gastos insuficiente. ') +
            'Custa ' +
            fmt(fee) +
            ' ouro, livre ' +
            fmt(budget) +
            ', faltam ' +
            fmt(fee - budget) +
            '.';
          const level = num(q('.prof .lvn')?.textContent?.trim() || '');
          if (!level || !['Frente', 'Atrás'].includes(position))
            return msg('forge', 'Aguardando nível e formação.');
          const thresholds = [1, 5, 15, 40, 80, 200, 500, 1000, 2500, 6000, 15000, 40000, 100000];
          const weapons = ['Espada', 'Machado', 'Maça', 'Lança', 'Arco', 'Grimório'];
          const needs=missingTeam().filter(t=>c.focus==='Automático'||c.focus===t.slot);
          const equipped = needs.length?needs:gearNames
            .filter((slot) => slot !== 'Picareta' && (c.focus === 'Automático' || c.focus === slot))
            .map(worn)
            .filter(
              (t) =>
                t?.id &&
                t.power &&
                state.items.filter((x) => x.slot === t.slot && x.equipped).length === 1,
            );
          if (!equipped.length) return msg('forge', 'Aguardando leitura das peças equipadas.');
          const slots = needs.length?needs:equipped.filter(
            (t) =>
              !changes.some((x) => x.slot === t.slot) &&
              !state.items.some(
                (x) =>
                  x.slot === t.slot &&
                  !x.equipped &&
                  (!x.power ||
                    (x.power > t.power &&
                      t.slot !== 'Amuleto' &&
                      (x.comparison?.reference !== t.id || !Number.isFinite(x.comparison?.delta)))),
              ),
          );
          if (!slots.length) return wait('Aguardando comparação ou troca de peça da mochila.');
          const rank = (t) => (t.material === 'Couro' ? 0 : mats.indexOf(t.material));
          const ceiling = thresholds.findLastIndex((n) => level >= n);
          const weapon = slots.find((t) => t.slot === 'Arma');
          const path =
            weapon?.id &&
            c.path?.id === weapon.id &&
            Date.now() - c.path.at < 600000 &&
            c.path.direct;
          if (path)
            return wait(
              'Possível evolução direta detectada. Forja suspensa para evitar gasto duplicado.',
            );
          c.weaponLevel =
            weapon && rank(weapon) === ceiling && thresholds[ceiling + 1]
              ? weapon.name +
                ' · ' +
                mats[ceiling + 1] +
                ' exige nível ' +
                thresholds[ceiling + 1] +
                ' (atual ' +
                level +
                ').'
              : '';
          const target = needs[0]||[weapon, ...slots].find((t) => t && rank(t) >= 0 && rank(t) < ceiling);
          const next = thresholds[ceiling + 1];
          const locked = next
            ? 'Nível ' + level + '/' + next + ' para ' + mats[ceiling + 1] + '.'
            : 'Último material conhecido.';
          if (!target) return wait('Sem material superior liberado. ' + locked);
          const label = weaponName(target) + ' de ' + mats[ceiling];
          const feeHint = [0, 1510, 3300, 7970][ceiling];
          if (funds.economy?.paused&&!capital)
            return wait('Caça sem margem após as poções. Gastos opcionais pausados.');
          if (!budget)
            return wait(
              feeHint
                ? 'Estimativa · ' + shortage(label, feeHint)
                : label + ' · sem saldo livre após reservas e limite por hora.',
            );
          let reason = '',
            reasonRank = -1;
          function reject(t, kind, i, why) {
            const weight = (t === target ? 100 : 0) + i * 2 + (kind === weaponName(t) ? 1 : 0);
            if (weight > reasonRank) {
              reasonRank = weight;
              reason = kind + ' de ' + mats[i] + ' · ' + why;
            }
          }
          wait('Aguardando acesso à bancada de Forjar.');
          return visitBench((p) => {
            const get = (a) => p.querySelector('[data-a=' + a + '].on');
            const active = (a) => (a === 'fti' ? get(a)?.dataset.i : get(a)?.dataset.k);
            const orig = ['ft', 'fti', 'fc'].map(active);
            if (orig.some((v) => v == null)) return msg('forge', 'Aguardando a bancada de Forjar.');
            const select = (a, v) => {
              v = String(v);
              if (active(a) === v) return true;
              const b = [...p.querySelectorAll('[data-a=' + a + ']')].find(
                (el) => (a === 'fti' ? el.dataset.i : el.dataset.k) === v,
              );
              if (!ok(b) || b.innerText.includes('🔒')) return false;
              b.click();
              return active(a) === v;
            };
            const decimal = (v) =>
              Number(v?.replace(/\./g, '').replace(',', '.').replace('−', '-'));
            const options = [];
            function inspect(t, kind, i) {
              const type = kind
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase();
              const fail = (why) => reject(t, kind, i, why);
              if (!select('ft', type) || !select('fti', i) || !select('fc', ''))
                return fail('receita bloqueada ou indisponível.');
              const text = p.innerText,
                metal = t.partner&&i===0&&['Peitoral','Capacete','Botas','Calças'].includes(t.slot)?'Couro':mats[i],
                name = kind + ' de ' + metal;
              if(t.partner){
                const bench=p.querySelector('.fgbench');
                const output=bench?.querySelector('.fgout');
                const title=output?.querySelector('b')?.textContent.trim();
                const req=output?.querySelector('small')?.textContent.trim().match(/^(Nível|Mineração) ([\d.]+)$/);
                const entries=[...(bench?.querySelectorAll('.fgin .fging')||[])].map(e=>[
                  e.querySelector('small')?.textContent.trim(),e.querySelector('b')?.textContent.trim()]);
                const cost=entries.pop();
                const fee=num(cost?.[1]);
                if(!req||req[1]!== (t.slot==='Picareta'?'Mineração':'Nível')||
                  !(num(req[2])<=(t.slot==='Picareta'?state.mine:level))||
                  title!==name||cost?.[0]!=='Ouro'||!Number.isSafeInteger(fee)||fee<=0||
                  !entries.length||entries.length>2)return fail('receita ou nível sem confirmação.');
                const materials=[];
                for(const [j,[mat,amount]] of entries.entries()){
                  const expected=j?'Tábua':i===0?(metal==='Couro'?'Couro':'Tábua'):i===1?'Pedra':'Lingote de '+metal;
                  if(mat!==expected||!/^([\d.]+)\/([\d.]+)$/.test(amount))return fail('material sem confirmação.');
                  const [have,qty]=amount.split('/').map(num);
                  if(!Number.isSafeInteger(have)||!Number.isSafeInteger(qty)||qty<1||have<qty)return fail('Falta '+mat+' ('+amount+').');
                  materials.push({name:mat,have,qty});
                }
                if(funds.economy?.paused||fee>ordinary)return fail('Sem margem para a equipe.');
                const btn=p.querySelector('button[data-a=craft][data-n="1"]');
                if(!ok(btn)||btn.innerText.trim()!=='Forjar'||active('fc')!=='')return fail('Forja indisponível.');
                return {t,kind,i,name,fee,type,btn,stock:materials[0].name,before:materials[0].have,qty:materials[0].qty,
                  projection:{materials,score:i,benefit:t.partner+' · preencher '+t.slot+' vazio. Qualidade aleatória.'}};
              }
              const recipe = text
                .split('BANCADA\n')
                .at(-1)
                .split('\nCATALISADOR')[0]
                .match(
                  /^([\d.]+)\/([\d.]+)\n([^\n]+)\n\+\n(?:([\d.]+)\/([\d.]+)\nTábua\n\+\n)?([\d.]+)\nOuro\n➜\n\?\n([^\n]+)\nNível ([\d.]+)/,
                );
              if (
                !recipe ||
                recipe[7] !== name ||
                recipe[3] !== (i === 1 ? 'Pedra' : 'Lingote de ' + metal) ||
                num(recipe[8]) > level
              )
                return fail('não foi possível confirmar a receita e o nível.');
              const fee = num(recipe[6]);
              if (!(fee > 0)) return fail('custo não confirmado.');
              const missing = [];
              if (num(recipe[1]) < num(recipe[2]))
                missing.push(recipe[3] + ' ' + recipe[1] + '/' + recipe[2]);
              if (recipe[5] && num(recipe[4]) < num(recipe[5]))
                missing.push('Tábuas ' + recipe[4] + '/' + recipe[5]);
              const diamond=metal==='Diamante'&&c.adaptive284===true&&bank.enabled&&bank.mode!=='manual';
              const usable=diamond?capital:funds.economy?.paused?0:ordinary;
              if(fee>usable)missing.push('Custo '+fmt(fee)+' ouro · livre '+fmt(usable)+'.');
              if (missing.length) return fail(missing.join(' · '));
              if (!text.includes('No lugar de\n' + t.name + '\n→\n' + name + '\n'))
                return fail('comparação com ' + t.name + ' indisponível.');
              const stat =
                t.slot === 'Arma'
                  ? 'Dano por segundo'
                  : t.slot === 'Amuleto'
                    ? 'Resistência'
                    : 'Tempo até cair';
              const row = text
                .split('Chance de sair melhor\n')[1]
                ?.trim()
                .split('\n')[0]
                .split('\t');
              if (!row || row.length !== 4 || row[0] !== stat || !row[3].endsWith('%'))
                return fail('prévia de ' + stat + ' indisponível.');
              const chance = decimal(row[3].slice(0, -1)),
                delta = decimal(row[2].replace(/( s|%)$/, '')),
                typical = Math.abs(decimal(row[1].replace(/( s|% de dano)$/, '')));
              if (!(chance >= 0 && chance <= 100)) return fail('chance desconhecida.');
              const adaptive=metal==='Diamante'&&c.adaptive284===true;
              if (chance < c.chance&&!adaptive)
                return fail('chance ' + chance + '%, mínimo ' + c.chance + '%.');
              if (!((delta>0||adaptive)&&typical>0&&typical>delta))
                return fail('sem ganho previsto em ' + stat + '.');
              let gain = delta / (typical - delta);
              if (t.slot === 'Arma' && !text.includes('a fila da formação')) {
                const old = weaponRate(t, position),
                  rate = weaponRate({ name }, position);
                if (!old || !rate) return fail('posição não confirmada.');
                gain = (typical * rate) / ((typical - delta) * old) - 1;
              }

              const fragile = build?.role === 'Sobrevivência'||(adaptive&&state.mapAdvance?.ermosReason260?.includes('recuo'));
              const minimum = fragile && stat === 'Tempo até cair' ? 0.01 : 0.02;
              let trial=null;
              if(adaptive){
                if(!(hudStock()>escapeStock()+2)||mapa.inErmos260()||policy.pending)return fail('aguardando margem de poções e bancada segura.');
                const now=Date.now(),used=(c.trials284||[]).filter(r=>r.slot===t.slot&&r.at>now-86400000).length;
                const rate=supply284(c,metal,now);
                const pix=market284(now);
                if(chance<c.chance||gain+1e-10<minimum){
                  trial=series284({p:Math.min(chance/100,craftModel(name,stat,t,chance/100).chance),
                    fee,budget:usable,bars:num(recipe[1]),cost:num(recipe[2]),rate,used,fragile:fragile&&t.slot!=='Arma',gain,pix,
                    boards:recipe[5]?Math.floor(num(recipe[4])/num(recipe[5])):Infinity});
                  if(!trial)return fail('chance '+chance+'% · série sem margem ou limite diário por espaço ('+used+' usadas).');
                }else if(num(recipe[1])-num(recipe[2])<524)return fail('reserva para a próxima armadura.');
              }
              if (!Number.isFinite(gain) || (!trial&&gain + 1e-10 < minimum))
                return fail('ganho em ' + stat + ' abaixo de ' + Math.round(100 * minimum) + '%.');
              if (t.slot === 'Amuleto' && position === 'Atrás' && !/Ataque\t[\d.]+\t\+/.test(text))
                return fail('sem ganho de ataque na retaguarda.');
              const priority =
                position === 'Frente'
                  ? stat === 'Tempo até cair'
                    ? 1.5
                    : 1
                  : t.slot === 'Arma'
                    ? 1.5
                    : 1;
              const btn = p.querySelector('button[data-a=craft][data-n="1"]');
              if (
                !ok(btn) ||
                btn.innerText.trim() !== 'Forjar' ||
                active('ft') !== type ||
                active('fti') !== String(i) ||
                active('fc') !== ''
              )
                return fail('botão Forjar indisponível.');
              return {
                trial,diamond,
                attempts: Math.min(
                  trial?.count??Infinity,
                  Math.floor(usable / fee),
                  Math.floor(num(recipe[1]) / num(recipe[2])),
                  recipe[5] ? Math.floor(num(recipe[4]) / num(recipe[5])) : Infinity,
                ),
                t,
                kind,
                i,
                name,
                fee,
                chance,
                type,
                stat,
                btn,
                stock: recipe[3],
                before: num(recipe[1]),
                qty: num(recipe[2]),
                projection: forgeProjection(
                  recipe,
                  fee,
                  chance,
                  gain,
                  fragile
                    ? stat === 'Tempo até cair'
                      ? 2.5
                      : t.slot === 'Arma'
                        ? 0.8
                        : 1
                    : priority,
                  stat,t,trial,adaptive,
                ),
              };
            }
            try {
              for (const t of slots) {
                const tier = t.material === 'Couro' ? 0 : mats.indexOf(t.material);
                if (tier < 0&&!t.partner) continue;
                for (let i = mats.length - 1; i > tier; i--) {
                  if ((t.partner&&t.slot==='Picareta'?state.mine:level) < thresholds[i]) continue;
                  if(t.partner){
                    const o=inspect(t,t.name,i);
                    if(o?.projection){options.push(o);break}
                    continue;
                  }
                  const list = [];
                  for (const kind of t.slot === 'Arma' ? weapons : [t.slot]) {
                    const o = inspect(t, kind, i);
                    if (o?.projection) list.push(o);
                  }
                  if (list.length) {
                    options.push(...list);
                  }
                }
              }
              const best = options.sort(forgeOrder255)[0];
              if(!needs.length)previewCraft('Forja',options,budget,reason||locked);
              if (!best) return msg('forge', reason || locked);
              const { t, kind, i } = best,
                check = inspect(t, kind, i);
              if (
                !check ||
                check.fee !== best.fee || check.diamond!==best.diamond ||
                (check.chance!==best.chance&&(!check.diamond||Math.abs(check.chance-best.chance)>5)) ||
                check.name !== best.name ||
                !player() ||
                !c.forge ||
                q('#modal')?.offsetWidth ||
                !check.btn.isConnected ||
                !check.projection ||
                JSON.stringify(check.projection.materials) !==
                  JSON.stringify(best.projection.materials)
              )
                return wait('Prévia ou materiais mudaram. Aguardando nova leitura.');
              if (
                !simGate({
                  action: 'Forja',diamond:check.diamond,
                  item: check.name,
                  gold: check.fee,
                  materials: check.projection.materials,
                  benefit: check.projection.benefit + ' · opções viáveis ' + options.length,
                })
              )
                return wait('Aguardando margem para a forja. Consulte a simulação.');
              if (!debit('Forja', check.fee,check.diamond))
                return wait('Saldo, receita ou seleção mudou. Reavaliando no próximo ciclo.');
              c.craftAt = Date.now();
              if(check.trial){
                c.trials284=(c.trials284||[]).filter(r=>r.at>c.craftAt-86400000);
                c.trials284.push({at:c.craftAt,slot:t.slot,name:check.name,chance:check.chance,fee:check.fee,qty:check.qty,stat:check.stat});
              }
              c.craftPending = {
                partner:t.partner,prediction:t.partner?null:craftTicket(check.projection,t),
                at: c.craftAt,
                slot: t.slot,
                name: check.name,
                stock: check.stock,
                before: check.before,
                qty: check.qty,
                oldId: t.id,
                ids: state.items.map((x) => x.id),
              };
              const line = t.partner?check.name+' para '+t.partner+' · '+fmt(check.fee)+' ouro':
                check.name +
                ' · ' +
                check.chance +
                '% em ' +
                check.stat +
                ' · ' +
                fmt(check.fee) +
                ' ouro · capacidade atual: ' +
                check.attempts +
                ' tentativa(s)';
              msg('forge', line);
              notice('Forja · ' + line);
              save();
              check.btn.click();
              const tut = q('#mbody button[data-a=ftutok]');
              if (
                ok(tut) &&
                tut.innerText.trim() === 'Entendi, forjar!' &&
                q('#mbody').innerText.includes('Sua primeira forja') &&
                active('ft') === check.type &&
                active('fti') === String(i) &&
                active('fc') === '' &&
                check.btn.isConnected &&
                player()
              )
                tut.click();
              stamp = Date.now() - 23500;
              return true;
            } finally {
              if (!q('#modal')?.offsetWidth) {
                select('ft', orig[0]);
                select('fti', orig[1]);
                select('fc', orig[2]);
              }
            }
          });
        }
        function checkCraft(inv) {
          const test = c.craftPending;
          if (!test) {
            if (!c.rechecked218) {
              c.rechecked218 = true;
              if (
                !c.forge &&
                c.status.forge === 'Forja pausada · resultado incerto.' &&
                state.workshop.resumeForge === true
              ) {
                c.forge = true;
                c.craftAt = Math.max(c.craftAt || 0, Date.now() - 60000);
                msg('forge', 'Pausa antiga detectada. Reavaliando a mochila e a banca em 1 min.');
                notice('Forja · nova avaliação após pausa antiga. Débito anterior preservado.');
              }
              save();
            }
            return;
          }
          const fresh = inv.items.filter(
            (x) =>
              x.slot === test.slot &&
              x.name === test.name &&
              !test.ids.includes(x.id) &&
              x.id &&
              x.power,
          );
          let result;
          if (fresh.length === 1) {
            const item = fresh[0];
            result =
              'Forjada ' +
              item.name +
              ' · Poder ' +
              fmt(item.power) +
              (test.partner?' · para a equipe':changes.some((t) => t.id === item.id)
                ? ' · melhor peça na fila de equipar'
                : ' · sem troca automática');
          } else if (Date.now() - test.at > 20000) {
            const used = Number(inv.materials?.[test.stock]) <= test.before - test.qty;
            if (!used || fresh.length) {
              if (Date.now() - test.at < 120000) {
                msg('forge', 'Conferindo materiais e mochila antes de liberar outra tentativa.');
                return;
              }
              c.forge = false;
              result = 'Forja pausada · resultado incerto.';
            } else result = 'Materiais consumidos sem nova peça · ' + test.name;
          } else return;
          guarded('Resultado da forja',()=>compareCraft(test,inv));
          c.craftPending = null;
          msg('forge', result);
          notice(result);
          save();
        }

        const pickLevels = [1,5,15,40,80,200,500,1000,2500,6000,15000,40000,100000];
        const pickPart = i => i===0?'Tábua':i === 1 ? 'Pedra' : 'Lingote de ' + mats[i];
        function pickStock(i) {
          return state.supplies?.[pickPart(i)] ?? 0;
        }
        function forge(pick = false) {
          if (!pick || !bank.pick || bank.trial || !player()) return false;
          const waitPick = reason => { bank.reason = reason; return false; };
          const empty=emptyPick260&&!worn('Picareta'), goalTier=targetPick260();
          const tPick = worn('Picareta')||{slot:'Picareta',name:'Espaço vazio'};
          if (state.workshop.craftPending || ai.trial || ai.upgrading || policy.wait ||
              policy.pending || sales.pending || altar.pending || state.partnerWait)
            return waitPick('Aguardando confirmação da ação anterior.');
          if (!policy.equip) return waitPick('Ative Equipar para usar a nova picareta.');
          if (!empty&&(!tPick?.id || !tPick.name || state.items.filter(t => t.equipped && t.slot === 'Picareta').length !== 1))
            return waitPick('Aguardando leitura da picareta equipada.');
          if (tPick.manualLock)return waitPick('Picareta bloqueada manualmente.');
          if (changes.some(i => i.slot === 'Picareta') || state.items.some(i=>i.usablePick260&&(empty||pickTier260(i)>pickTier260(tPick)&&pickTier260(tPick)<goalTier)))
            return waitPick('Aguardando troca pela picareta da mochila.');
          if (Date.now() - (bank.lastPick || 0) < 90000)
            return waitPick('Aguardando o intervalo de 90 s entre tentativas.');
          const idx = mats.indexOf(tPick.material);
          if ((!empty&&idx < 0) || !Number.isSafeInteger(state.mine) || state.mine < 1)
            return waitPick('Aguardando material e nível de mineração.');
          if (idx + 1 >= mats.length) return waitPick('Picareta no último material conhecido.');
          const next = idx + 1, goal = 'Picareta de ' + mats[next];
          if (state.mine < pickLevels[next])
            return waitPick(goal + ' · mineração ' + fmt(state.mine) + '/' + fmt(pickLevels[next]) + '.');
          const boards = state.supplies?.['Tábua'] ?? 0;
          if (!Number.isSafeInteger(boards) || boards < 2)
            return waitPick(goal + ' · tábuas ' + fmt(boards) + '/2.');
          const eligible = i => i > idx && i < mats.length && state.mine >= pickLevels[i] && (i!==0||boards>=5) &&
            Number.isSafeInteger(pickStock(i)) && pickStock(i) >= 3;
          if (!mats.some((_, i) => eligible(i))) {
            if(empty)return waitPick('Primeira picareta · precisa de 5 tábuas ou 3 pedras e 2 tábuas no nível 5.');
            const ore = state.oficina?.stock?.[mats[next]]?.ore || 0;
            return waitPick(goal + ' · ' + pickPart(next) + ' ' + fmt(pickStock(next)) + '/3' +
              (next > 1 && ore ? ' · ' + fmt(ore) + ' minérios aguardando fundição.' : '.'));
          }
          const f = finances();
          const adaptive=next===6&&mats[next]==='Esmeralda'&&state.workshop.adaptive284===true;
          const budget = adaptive?pickBudget295(f):Math.min(f.available, Math.max(0, f.gold - f.reserve - healingBuffer()));
          if (f.settling || f.economy?.paused || !Number.isSafeInteger(budget) || budget <= 0)
            return waitPick(f.settling ? 'Aguardando atualização do saldo.' :
              'Sem ouro livre após cura, reserva e limite por hora.');
          const c = {
            budget,
            chance: Math.max(50, state.workshop.chance ?? 50)
          };
          if (!Number.isFinite(c.chance) || c.chance > 100)
            return waitPick('Confira a chance mínima na oficina.');
          bank.reason = 'Aguardando prévia segura da picareta na bancada.';
          return visitBench((p) => {
            const get = (action) => p.querySelector('[data-a=' + action + '].on');
            const original = [get('ft')?.dataset.k, get('fti')?.dataset.i, get('fc')?.dataset.k];
            if (original.some((k) => k == null))
              return msg('forge', 'Abra a aba Forjar da bancada.');
            const select = (key, id) => {
              let b = [...p.querySelectorAll('[data-a=' + key + ']')].find(
                (t) => (t.dataset.k ?? t.dataset.i) === String(id),
              );
              if (!ok(b) || b.innerText.includes('🔒')) return false;
              if (!b.classList.contains('on')) b.click();
              return (get(key)?.dataset.k ?? get(key)?.dataset.i) === String(id);
            };

            try {
              const t = tPick, tier = idx;
              if (!select('ft','picareta')) return waitPick('Aguardando acesso à receita de picareta.');
              const candidateAt = (i) => {
                if ((adaptive&&i!==next) || !eligible(i) || !select('fti', i) || !select('fc', '')) return null;
                const metal = mats[i], name = 'Picareta de ' + metal;
                const bench = p.querySelector('.fgbench'), preview = p.querySelector('.fgprev');
                if (!bench || !preview || p.querySelectorAll('.fgbench').length !== 1 ||
                    p.querySelectorAll('.fgprev').length !== 1) return null;
                const label = el => el?.textContent.trim() || '';
                const out = bench.querySelector('.fgout');
                const req = label(out?.querySelector('small')).match(/^Mineração ([\d.]+)$/);
                if (label(out?.querySelector('b')) !== name || !req ||
                    num(req[1]) !== pickLevels[i] || state.mine < num(req[1])) return null;
                const entries = [...bench.querySelectorAll('.fgin .fging')];
                if (entries.length !== (i===0?2:3) || entries.some(e => !e.classList.contains('ok')) ||
                    entries.some((e, j) => label(e.querySelector('small')) !== (i===0?['Tábua','Ouro']:[pickPart(i),'Tábua','Ouro'])[j]))
                  return null;
                const exact = s => /^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(s) ? num(s) : NaN;
                const costs=entries.map(e=>label(e.querySelector('b')));
                const [raw,wood,price]=i===0?[costs[0],costs[0],costs[1]]:costs;
                const [have, qty] = raw.split('/'), [planks, count] = wood.split('/');
                if (raw.split('/').length !== 2 || wood.split('/').length !== 2 ||
                    exact(qty) !== (i===0?5:3) || exact(count) !== (i===0?5:2) || exact(have) !== pickStock(i) ||
                    exact(planks) !== boards) return null;
                const fee = adaptive&&i===next?pickFee295(price):exact(price);
                if (!Number.isSafeInteger(fee) || fee <= 0) {
                  bank.reason = name + ' · aguardando preço exato em ouro.';
                  return null;
                }
                if (fee > c.budget) {
                  bank.reason = name + ' · faltam ' + fmt(fee-c.budget) + ' de ouro livre.';
                  return null;
                }
                if (!(lowerGold(q('#hGold')?.textContent) - fee >= finances().reserve)) return null;
                const names = [...preview.querySelectorAll('.fxvs .fxit b')].map(label);
                if (label(preview.querySelector('h4')) !== 'Prévia: peça típica contra a sua' ||
                    (empty?label(preview.querySelector('.cmp .cmph'))!=='Se equipar (espaço vazio)':names.length !== 2 || names[0] !== t.name || names[1] !== name)) return null;
                const btn = p.querySelector('button[data-a=craft][data-n="1"]');
                if (!ok(btn) || btn.innerText.trim() !== 'Forjar' ||
                    p.querySelectorAll('button[data-a=craft][data-n="1"]').length !== 1 ||
                    get('fc')?.dataset.k !== '' || get('ft')?.dataset.k !== 'picareta' ||
                    get('fti')?.dataset.i !== String(i) || bank.trial || !bank.pick ||
                    !policy.equip || t.id !== tPick.id || t.slot !== 'Picareta') return null;
                const r = [null, have, qty, pickPart(i), planks, count, price, name];
                if(empty||tier<goalTier&&!adaptive){
                  const materials=[{name:pickPart(i),have:pickStock(i),qty:i===0?5:3}];
                  if(i!==0)materials.push({name:'Tábua',have:boards,qty:2});
                  const coverage=goalTier<0?i:Math.min(i,goalTier);
                  return {i,fee,r,btn,coverage,projection:{materials,score:coverage,benefit:empty?'Primeira picareta':'Extrair até '+mats[coverage+1]+' nesta camada'}};
                }
                const rows = [...preview.querySelectorAll('.cmp table tr')].map(row =>
                  [...row.querySelectorAll('th,td')].map(label));
                if (rows[0]?.length !== 4 || rows[0][1] !== 'Peça típica' ||
                    rows[0][2] !== 'Diferença' || rows[0][3] !== 'Chance de sair melhor') return null;
                const row = rows[1];
                if (row?.length !== 4 || !['Rendimento da mina','Rendimento'].includes(row[0]) ||
                    !/^\d+(?:,\d+)?%$/.test(row[3])) return null;
                const prob = Number(row[3].slice(0,-1).replace(',', '.'));
                const typical=exact(row[1]),signed=row[2].replace(/\s/g,'').replace('−','-');
                const delta=(signed.startsWith('-')?-1:1)*exact(signed.replace(/^[+▲-]/,''));
                if(!(typical>0&&typical>delta))return null;
                const gain=delta/(typical-delta);
                if(adaptive){
                  const used=(bank.emerald295||[]).filter(e=>Date.now()-e.at<86400000).length;
                  if(!trial295({fee,budget,prob,gain,have:pickStock(i),wood:boards,used})){
                    bank.reason=name+' · chance '+row[3]+' · típica '+fmt(gain*100)+'% · tentativas '+used+'/3 · reserva protegida.';
                    return null;
                  }
                  const projection=forgeProjection(r,fee,prob,gain,1,'Rendimento da mina',t,{count:1,cumulative:prob/100},true);
                  if(!projection)return null;
                  projection.materials[1].keep=10;
                  return {i,fee,r,btn,projection};
                }
                if (!Number.isFinite(prob) || prob < c.chance || prob > 100 || gain<.02) {
                  bank.reason=name+' · chance '+row[3]+' · mínimo '+c.chance+'% e ganho típico de 2%.';
                  return null;
                }
                const projection = forgeProjection(
                  r,
                  fee,
                  prob,
                  gain,
                  1,
                  'Rendimento da mina',t,
                );
                return projection ? { i, fee, r, btn, projection } : null;
              };
              const options = [];
              for (let i = mats.length - 1; i > tier; i--) {
                const option = candidateAt(i);
                if (option) options.push(option);
              }
              const best = options.sort(
                (a, b) => b.projection.score - a.projection.score || a.fee - b.fee,
              )[0];
              if(best?.coverage==null)previewCraft('Picareta',options,c.budget,bank.reason);
              if (!best) return false;
              const checked = candidateAt(best.i);
              if (
                !checked ||
                !checked.btn.isConnected ||
                !player() ||
                q('#modal')?.offsetWidth ||
                checked.projection.model?.base!==best.projection.model?.base||checked.projection.gain!==best.projection.gain||checked.fee !== best.fee || checked.i !== best.i || checked.r[7] !== best.r[7] ||
                !bank.pick || !policy.equip || policy.pending || policy.wait ||
                finances().economy?.paused || finances().settling ||
                JSON.stringify(checked.projection.materials) !==
                  JSON.stringify(best.projection.materials)
              )
                return waitPick('Prévia alterada. Aguardando nova leitura.');
              const { r, i, fee, btn, projection } = checked;
              if (
                !simGate({
                  action: 'Picareta',emerald:adaptive,
                  item: r[7],
                  gold: fee,
                  materials: projection.materials,
                  benefit: projection.benefit + ' · opções viáveis ' + options.length,
                })
              )
                return false;
              if (!debit('Picareta', fee,false,adaptive)) return waitPick('Conferindo saldo antes de forjar.');
              bank.trial = {
                prediction:checked.coverage==null?craftTicket(projection,t):null,
                name: r[7],
                at: Date.now(),
                planks: num(r[4]),
                ids: state.items.map((o) => o.id),
              };
              bank.lastPick = Date.now();
              bank.reason = 'Última tentativa · ' + r[7] + ' · ' + fmt(fee) + ' ouro';

              const info = 'Tentativa de ' + r[7] + ' · ' + fmt(fee) + ' ouro';
              msg('forge', info);
              notice(info);
              save();
              btn.click();
              const tutorial = q('#mbody button[data-a=ftutok]');
              if (
                pick &&
                bank.trial &&
                ok(tutorial) &&
                tutorial.innerText.trim() === 'Entendi, forjar!' &&
                q('#mbody').innerText.includes('Sua primeira forja') &&
                get('ft')?.dataset.k === 'picareta' &&
                get('fti')?.dataset.i === String(i) &&
                get('fc')?.dataset.k === '' &&
                btn.isConnected && bank.pick && player()
              )
                tutorial.click();
              stamp = Date.now() - 23500;
              return true;
            } finally {
              if (!q('#modal')?.offsetWidth) {
                select('ft', original[0]);
                select('fti', original[1]);
                select('fc', original[2]);
              }
            }
          });
        }

        // A bancada consome materiais negociáveis. Não compra fragmentos nem usa
        // automaticamente a Pedra de Reforja (que sortearia os atributos de novo).
        function planMaster({ counts, finance, position, role, items, duplicates } = {}) {
          const amount = (n) => Number.isSafeInteger(n) && n >= 0;
          if (!amount(finance?.gold) || !amount(finance?.reserve) )
            return { reason: 'Aguardando saldo e reserva do personagem.' };
          if (!['Frente', 'Atrás'].includes(position) || !Array.isArray(items))
            return { reason: 'Aguardando formação e mochila.' };
          const equipped = items.filter((t) => t?.equipped === true);
          const weapon = equipped.find((t) => t.slot === 'Arma');
          if (!weapon) return { reason: 'Aguardando leitura da arma equipada.' };
          const low = finance.gold < finance.reserve;
          const floor = low ? 10 : 0;
          const fragile = role === 'Sobrevivência';
          const weakArmor = equipped.some(
            (t) =>
              ['Peitoral', 'Capacete', 'Calças', 'Botas'].includes(t.slot) &&
              Number.isFinite(t.grade) &&
              t.grade < 2,
          );
          // Ordem de preferência local quando há várias receitas disponíveis.
          // Priorizar recursos de mineração se a banca estiver abaixo da reserva.
          const order = low
            ? ['cart', 'pet', 'horse', 'bau_bb', 'reforja']
            : fragile || (position === 'Frente' && weakArmor)
              ? ['bau_bb', 'pet', 'cart', 'horse', 'reforja']
              : position === 'Atrás'
                ? ['horse', 'pet', 'bau_bb', 'cart', 'reforja']
                : ['pet', 'horse', 'cart', 'bau_bb', 'reforja'];
          const names = {
            pet: 'Mascote',
            cart: 'Carrinho de Mina',
            horse: 'Cavalo',
            bau_bb: 'Baú Brilhante',
            reforja: 'Pedra de Reforja',
          };
          const focus = low
            ? 'recompor a reserva'
            : fragile
              ? 'sobrevivência'
              : position === 'Frente'
                ? 'linha de frente'
                : 'retaguarda';
          for (const key of order) {
            // O chamador só fornece sobras de UMA raridade (Comum ou Incomum)
            // depois de preservar todos os ativos. Nunca somar raridades diferentes.
            if (
              (key === 'pet' || key === 'cart') &&
              amount(duplicates?.[key]) &&
              duplicates[key] >= 5
            )
              return {
                kind: 'merge',
                key,
                reason: 'Fundir 5 sobras iguais · ' + names[key] + ' · ' + focus,
              };
            if (amount(counts?.[key]) && counts[key] >= 10 + floor)
              return {
                kind: 'fab',
                key,
                reason:
                  'Fabricar ' +
                  names[key] +
                  ' · ' +
                  focus +
                  (low ? ' · guardando 10 fragmentos' : ''),
              };
          }
          if (low && order.some((k) => amount(counts?.[k]) && counts[k] >= 10))
            return {
              reason: 'Ouro abaixo da reserva. Guardando um lote negociável de cada receita.',
            };
          return { reason: 'Aguardando 10 fragmentos iguais ou 5 sobras iguais para fusão.' };
        }

        c.master ??= true;
        const masterRecipes = {
          reforja: ['Pedra de Reforja', 'Pó Estelar'],
          bau_bb: ['Baú Brilhante', 'Fragmento de Baú Brilhante'],
          pet: ['Mascote (raridade sorteada)', 'Fragmento de Ovo de Mascote'],
          cart: ['Carrinho de Mina (raridade sorteada)', 'Fragmento de Trilho'],
          horse: ['Cavalo (raridade sorteada)', 'Fragmento de Rédea'],
        };
        function masterExtras(){
          const extras={},rr=c.rare260??={},names={pet:'Mascotes',cart:'Carrinho de Mina',horse:'Estábulo'};
          visit('heroi',p=>{
            const root=p.querySelector('#hEst'),groups={},rows=[];
            if(!root)return false;
            for(const [kind,title] of Object.entries(names)){
              const card=[...root.querySelectorAll('.hvc')].find(x=>x.querySelector('.hvch b')?.textContent.trim()===title);
              if(!card)return false;
              const items=[...card.querySelectorAll('button.pet[data-a="'+kind+'"][data-id]')].map(btn=>{
                const label=btn.querySelector('span')?.textContent.trim(),score=btn.querySelector('small')?.textContent.trim();
                const rank=['Comum','Incomum','Rara','Mítica','Lendária'].indexOf(({Raro:'Rara',Mítico:'Mítica',Lendário:'Lendária'})[label]||label);
                const ratio=Number(score?.match(/^\+([\d,.]+)%\s+(?:XP|ritmo|caçada)$/)?.[1]?.replace(',','.'));
                return {id:btn.dataset.id,kind,label,rank,ratio,btn,on:btn.classList.contains('on')};
              });
              if(items.length!==card.querySelectorAll('button.pet').length||items.some(t=>!t.id||t.rank<0||!(t.ratio>0))||
                new Set(items.map(t=>t.id)).size!==items.length||items.filter(t=>t.on).length>(kind==='pet'?3:1))return false;
              groups[kind]=items;rows.push(...items);
              if(kind!=='horse'){
                const amounts=[0,1].map(r=>items.filter(t=>!t.on&&t.rank===r).length);
                const tier=c.masterJob?.kind==='merge'&&c.masterJob.key===kind&&[0,1].includes(c.masterJob.tier)?c.masterJob.tier:amounts.findIndex(n=>n>=5);
                extras[kind]=amounts[tier]||0;
                extras[kind+'Tier']=tier;
              }
            }
            const bests={};
            for(const [key,arr] of Object.entries(groups)){
              const active=arr.filter(t=>t.on);
              bests[key]=active.length===(key==='pet'?3:1)?Math.min(...active.map(t=>t.rank)):-1;
            }
            extras.bests=bests;
            const speed=key=>groups[key].find(x=>x.on)?.ratio||0;
            rr.team='Mascotes '+groups.pet.filter(t=>t.on).length+'/3 · Caça +'+fmt(speed('horse'))+'% · Mina +'+fmt(speed('cart'))+'%';
            if(c.masterJob||!c.master||state.ermosPrefs260?.enabled===false){if(state.ermosPrefs260?.enabled===false)rr.swap=null;return false;}
            const prev=rr.swap;
            if(prev){
              const current=rows.find(x=>x.kind===prev.kind&&x.id===prev.id);
              if(!current||current.on!==prev.want){
                if(Date.now()-prev.at<90000){c.masterNext=Date.now()+15000;extras.acted=true;return false}
                rr.swap=null;rr.pause=Date.now()+600000;
                rr.action='Troca sem confirmação. Companheiros em pausa por 10 min.';msg('master',rr.action);save();extras.acted=true;return false;
              }
              rr.swap=null;
              if(prev.want)notice('Bancada · '+prev.label+' confirmado.');
            }
            if(Date.now()<(rr.pause||0)||!policy.equip||policy.pending||policy.wait||state.partnerWait||state.armorSwap||!player()||q('#modal')?.offsetWidth)return false;
            const budget=finances(),low=budget.gold<budget.reserve;
            for(const kind of (prev?.kind==='pet'&&!prev.want?['pet']:low?['cart','horse','pet']:['horse','pet','cart'])){
              const t=rareChoice260(groups[kind],kind);
              if(!t)continue;
              if(!ok(t.btn)||!t.btn.isConnected||!root.contains(t.btn)||t.btn.dataset.a!==kind||
                t.btn.dataset.id!==t.id||t.btn.classList.contains('on')!==t.on||!player())return false;
              const label=({pet:'Mascote',cart:'Carrinho',horse:'Cavalo'})[kind]+' '+t.label;
              rr.swap={kind,id:t.id,want:!t.on,at:Date.now(),label};
              rr.action=t.on?'Trocando o mascote de menor bônus.':'Ativando '+label;
              c.masterNext=Date.now()+10000;msg('master',rr.action);save();extras.acted=true;t.btn.click();return true;
            }
            return false;
          });
          return extras;
        }
        function rarePlan260(counts,duplicates,finance){
          const rr=c.rare260??={},allowed={...counts};
          rr.counts={...counts};rr.at=Date.now();rr.advice='';
          if(state.ermosPrefs260?.enabled===false)return allowed;
          const low=finance.gold<finance.reserve;
          for(const key of ['horse','pet','cart','reforja']){
            if(counts[key]<10)continue;
            const tier=duplicates.bests?.[key]??-1;
            const value=rareQuote260(masterRecipes[key][1]);
            const capped=tier>=4,spare=key==='reforja'||tier>=2;
            if(capped||(value>0&&spare)){
              allowed[key]=0;
              if(!rr.advice)rr.advice=value?'Avaliar venda de '+masterRecipes[key][1]+' · cerca de '+fmt(value)+' ouro líquido/un. Sem anúncio.':
                'Guardar '+masterRecipes[key][1]+' · bônus máximo ativo.';
            }else if(low&&!rr.advice&&value)rr.advice='Reserva baixa · '+masterRecipes[key][1]+' vale cerca de '+fmt(value)+' ouro líquido/un.';
          }
          return allowed;
        }
        function master() {
          if (
            !player() ||
            !position ||
            holdGear() ||
            altar.pending ||
            sales.pending ||
            !clearGame() ||
            Date.now() < (c.masterNext || 0)
          )
            return false;
          c.masterNext = Date.now() + 120000;
          const duplicates = masterExtras();
          if(duplicates.acted)return true;
          if(c.masterJob?.kind==='merge'&&duplicates[c.masterJob.key]===undefined)
            return msg('master','Aguardando leitura dos companheiros.');
          return visit('forja', (p) => {
            const tab = (k) => p.querySelector('[data-a=sub][data-g=fj][data-k=' + k + ']');
            const orig = p.querySelector('[data-g=fj][aria-pressed=true]')?.dataset.k;
            if (!['forjar', 'mestre'].includes(orig) || !ok(tab('mestre')))
              return msg('master', 'Aguardando a Bancada do Mestre.');
            if (orig !== 'mestre') tab('mestre').click();
            try {
              const counts = {},
                buttons = {};
              const pause = (v) => {
                stop('master', v);
                save();
                return true;
              };
              if (
                tab('mestre')?.getAttribute('aria-pressed') !== 'true' ||
                !p.innerText.includes('Dez fragmentos iguais') ||
                /ouro|diamantes?|cristais?|comprar|\bR\$/i.test(p.innerText)
              )
                return msg('master', 'Receitas ou custos diferentes. Aguardando leitura segura.');
              for (const [key, [name, resource]] of Object.entries(masterRecipes)) {
                const b = p.querySelector('.fgfab button[data-a=fab][data-k=' + key + ']'),
                  row = b?.closest('.fgfab');
                const r = row
                  ?.querySelector('small')
                  ?.textContent.trim()
                  .match(/^(\d{1,8}|\d{1,3}(?:\.\d{3}){1,2})\/10 (.+)$/);
                if (
                  !r ||
                  r[2] !== resource ||
                  row.querySelector('b')?.textContent.trim() !== name ||
                  b.innerText.trim() !== 'Fabricar'
                )
                  return msg('master', 'Receita não reconhecida · ' + name);
                counts[key] = num(r[1]);
                buttons[key] = b;
              }
              const finance=finances(),available260=rarePlan260(counts,duplicates,finance);
              const prev = c.masterJob;
              if (prev) {
                const after = prev.kind === 'fab' ? counts[prev.key] : duplicates[prev.key];
                if (after !== prev.before - (prev.kind === 'fab' ? 10 : 5)) {
                  if (Date.now() - prev.at < 90000) {
                    c.masterNext = Date.now() + 30000;
                    return msg('master', 'Conferindo estoque · ' + prev.reason);
                  }
                  c.masterJob = null;
                  return pause('Consumo não confirmado. Bancada pausada para evitar repetir.');
                }
                c.masterJob = null;
                const result = 'Bancada · consumo confirmado · ' + prev.reason;
                c.rare260.action=result;c.masterNext=Date.now()+15000;save();
                recordDecision(result);
                notice(result);
                msg('master', result);
                return true;
              }
              const pick = planMaster({
                counts:available260,
                finance,
                position,
                role: build?.role,
                items: state.items,
                duplicates,
              });
              c.rare260.action=pick.kind?pick.reason:c.rare260.advice?'Guardando os itens.':pick.reason;
              if (!pick.kind)
                return msg(
                  'master',
                  pick.reason +
                    ' · Pó ' +
                    counts.reforja +
                    ' · Baú ' +
                    counts.bau_bb +
                    ' · Ovo ' +
                    counts.pet +
                    ' · Trilho ' +
                    counts.cart +
                    ' · Rédea ' +
                    counts.horse,
                );
              const { kind, key, reason } = pick;
              const merge = kind === 'merge';
              const b = merge
                ? p.querySelector('button[data-a=merge][data-k=' + key + ']')
                : buttons[key];
              if (!ok(b) || !b.isConnected || !player() || !c.master || q('#modal')?.offsetWidth)
                return false;
              if (
                merge &&
                (b.innerText !==
                  '5 ' + (key === 'pet' ? 'mascotes' : 'carrinhos') + ' iguais → 1 acima' ||
                  !p.innerText.includes('Funde Comum → Incomum e Incomum → Rara.'))
              )
                return false;
              const reserveBatch = finances();
              if (
                !simGate({
                  action: 'Bancada',
                  item: key,
                  benefit: reason,
                  materials: [
                    {
                      name: merge ? 'Sobras iguais' : 'Fragmentos',
                      have: merge ? duplicates[key] : counts[key],
                      qty: merge ? 5 : 10,
                      keep: !merge && reserveBatch.gold < reserveBatch.reserve ? 10 : 0,
                    },
                  ],
                })
              )
                return false;
              c.masterJob = {
                kind,
                key,
                reason,
                tier:merge?duplicates[key+'Tier']:null,
                before: merge ? duplicates[key] : counts[key],
                at: Date.now(),
              };
              c.masterNext = Date.now() + 30000;
              msg('master', reason);
              save();
              b.click();
              const ask = q('#modal #mbody .ask');
              if (ask?.offsetWidth) {
                const cancel = ask.querySelector('button[data-a=mclose]'),
                  yes = ask.querySelector('button[data-a=myes]');
                const expected = merge
                  ? 'Fundir 5 ' + (key === 'pet' ? 'mascotes' : 'carrinhos') + ' iguais?'
                  : 'Fabricar ' + masterRecipes[key][0] + ' com 10× ' + masterRecipes[key][1] + '?';
                const body = ask.innerText
                  .replace(/\s+/g, ' ')
                  .replace(/Cancelar\s*(Fabricar|Fundir|Confirmar)$/, '')
                  .trim();
                if (
                  player() &&
                  body === expected &&
                  ok(yes) &&
                  [merge ? 'Fundir' : 'Fabricar', 'Confirmar'].includes(yes.innerText)
                )
                  yes.click();
                else {
                  if (ok(cancel) && cancel.innerText === 'Cancelar') cancel.click();
                  c.masterJob = null;
                  return pause('Confirmação diferente. Bancada pausada sem confirmar.');
                }
              }
              return true;
            } finally {
              if (
                orig === 'forjar' &&
                !q('#modal')?.offsetWidth &&
                tab('mestre')?.getAttribute('aria-pressed') === 'true'
              )
                tab('forjar')?.click();
            }
          });
        }

        function finishUpgrade(inv) {
          const job = ai.upgrading;
          if (!job) return;
          const item = inv.items.find((t) => t.id === job.id && t.equipped);
          const have = state.supplies?.[job.resource] ?? 0;
          const spent = have <= job.have - job.cost && (have > 0 || job.cost === job.have);
          const improved = item?.power > job.power;
          if (!improved && !spent && Date.now() - job.at < 45000) return;
          const status = improved
            ? 'Poder ' + job.power + ' → ' + item.power
            : spent
              ? 'Recurso consumido · sem ganho de Poder confirmado'
              : 'Resultado incerto · regra pausada';
          if (!spent && !improved) c[job.rule] = false;
          ai.upgrading = null;
          const message = job.label + ' · ' + status;
          msg(job.rule, message);
          recordDecision(message);
          notice(message);
        }
        function confirmFirstRefine(t, attr, resource) {
          const box = document.querySelector('#modal #mbody .ask');
          if (!box?.offsetWidth) return false;
          const yes = box.querySelector('button[data-a=myes]');
          const cancel = box.querySelector('button[data-a=mclose]');
          const expected =
            'Refinar ' +
            attr +
            ' +1 na peça ' +
            t.name +
            '? Custa 500× ' +
            resource +
            ' e a peça fica +1. A nota não muda. O item vai para a ★ Coleção.';
          if (
            !yes?.offsetWidth ||
            yes.disabled ||
            cancel?.innerText !== 'Cancelar' ||
            yes.innerText !== 'Refinar' ||
            box.innerText
              .replace(/\s+/g, ' ')
              .replace(/Cancelar\s*Refinar$/, '')
              .trim() !== expected
          )
            return false;
          yes.click();
          return true;
        }

        function handleRefine(t, attr, resource) {
          const modal = q('#modal');
          if (!confirmFirstRefine(t, attr, resource)) {
            const ask = modal?.querySelector('#mbody .ask');
            if (
              ask?.innerText.startsWith('Refinar ') &&
              ask.querySelector('[data-a=myes]')?.innerText === 'Refinar'
            )
              ask.querySelector('[data-a=mclose]')?.click();
            ai.upgrading = null;
            stop('refine', 'Confirmação diferente da prevista. Refino pausado sem confirmar.');
            save();
            return;
          }
          // O jogo pode reabrir a ficha depois de processar a confirmação.
          const until = Date.now() + 6000;
          function cleanup() {
            if (Date.now() > until || !player()) return;
            if (!modal.offsetWidth) return setTimeout(cleanup, 150);
            const box = modal.querySelector('#mbody');
            if (
              !box?.querySelector('.ficha') ||
              !wornByPlayer(box) ||
              box.querySelector('[data-a=lock]')?.dataset.id !== t.id
            )
              return;
            box.querySelector('[data-a=mclose]')?.click();
            if (!modal.offsetWidth && q('#panel .moc')) q('.side [data-a=pclose]')?.click();
          }
          setTimeout(cleanup, 150);
        }

        // Compara uma operação com guardar o estoque. Não compra recursos.
        function simulateUpgrade(t, rule, resource, have, cost, attr, go, level = 0, auto = false) {
          const enchant = rule === 'ench',
            action = enchant ? 'Encantamento' : 'Refino';
          const profile = [build?.role, position].filter(Boolean).join(' · ') || 'perfil manual';
          const keep = enchant
            ? 0
            : Math.max(c.bars || 0, auto ? Math.max(300, Math.ceil(have * 0.35)) : 0);
          let reason = '',
            benefit = profile + ' · ' + attr;
          if (
            !t?.id ||
            worn(t.slot)?.id !== t.id ||
            changes.some((x) => x.slot === t.slot) ||
            holdGear() ||
            policy.wait ||
            ai.trial
          )
            reason = 'Aguardando confirmação da peça equipada.';
          else if (!ok(go) || !go.isConnected || !player() || !c[rule])
            reason = 'Aguardando confirmação da operação.';
          else if (
            !Number.isSafeInteger(have) ||
            !Number.isSafeInteger(cost) ||
            cost < 1 ||
            !Number.isSafeInteger(keep) ||
            keep < 0 ||
            have - cost < keep
          )
            reason = 'Estoque insuficiente para manter a reserva.';
          else if (auto && (plan?.hold || !position || !t.verified || t.manualLock || t.rare))
            reason = 'Aguardando peça estável e formação confirmada.';
          if (enchant) {
            const row = meta?.ok && meta.params?.enchant?.find((x) => x.level === level);
            const summary = go.closest?.('.engo2');
            const shown = summary?.querySelector('.enp')?.textContent?.trim();
            const match = shown?.match(/^([\d,\.]+)\s*%$/);
            const chance = match ? Number(match[1].replace(',', '.')) : row?.chance;
            if (
              !row ||
              level < 1 ||
              level > 5 ||
              row.breakPct !== 0 ||
              !(row.chance > 0 && row.chance <= 100) ||
              !(row.bonus >= 0 && row.bonus <= 100) ||
              !(chance >= row.chance && chance <= 100) ||
              (shown != null && !match) ||
              summary?.querySelector('.bad') ||
              cost !== 1 ||
              go.closest?.('#panel')?.querySelector('[data-a=enrep]') ||
              (t.name.startsWith('Grimório') && auto)
            ) {
              reason ||= 'Chance, troca de efeito ou risco de quebra sem confirmação.';
            } else {
              // Cada falha acumula bônus. Interrompe no primeiro sucesso ou no limite.
              const limit = auto ? 1 : Math.min(have, c.stones, 50);
              let fail = 1,
                expected = 0;
              if (!Number.isSafeInteger(limit) || limit < 1)
                reason ||= 'Limite de tentativas inválido.';
              else {
                for (let i = 0; i < limit; i++) {
                  expected += fail;
                  fail *= 1 - Math.min(1, (chance + i * row.bonus) / 100);
                }
                benefit +=
                  ' · ' +
                  (match ? 'chance atual ' : 'chance base ') +
                  fmt(chance) +
                  '% · sem quebra';
                if (limit > 1)
                  benefit +=
                    ' · até ' +
                    limit +
                    ' tentativas neste nível: ' +
                    fmt(Math.round((1 - fail) * 1000) / 10) +
                    '% de sucesso, média de ' +
                    fmt(Math.round(expected * 100) / 100) +
                    ' pedras.';
              }
            }
          } else {
            const n = Array.from({ length: 10 }, (_, i) => i + 1).find(
              (i) => 500 * (3 * i * i - 3 * i + 1) === cost,
            );
            if (
              !n ||
              !attr ||
              (auto ? n !== 1 : n > c.refTarget) ||
              (meta?.ok && meta.params?.refineBase !== 500)
            )
              reason ||= 'Custo ou nível do refino divergente.';
            const slot = t.slot;
            const [pct, metric] =
              slot === 'Arma'
                ? [meta?.params?.weaponPointPct, 'DPS']
                : slot === 'Picareta'
                  ? [meta?.params?.pickPointPct, 'rendimento']
                  : slot === 'Amuleto'
                    ? [null, '']
                    : [meta?.params?.armorPointPct, 'tempo até cair'];
            benefit += ' +1 · refino total +' + n + ' · nota mantida';
            if (Number.isFinite(pct) && pct > 0 && pct < 10)
              benefit +=
                ' · cerca de +' +
                String(pct).replace('.', ',') +
                '% em ' +
                metric +
                ' segundo a Wiki';
          }
          const approved = simGate({
            action,
            item: t.name,
            gold: 0,
            benefit,
            materials: [{ name: resource, have, qty: cost, keep }],
            reason,
          });
          return !reason && approved;
        }
        function autonomousUpgrade(rule) {
          const enchant = rule === 'ench';
          if (
            !meta?.ok ||
            !position ||
            !policy.equip ||
            holdGear() ||
            ai.trial ||
            changes.length ||
            altar.pending ||
            sales.pending ||
            !clearGame()
          )
            return false;
          if (policy.pending||state.partnerWait||!(hudStock()>=healPlan().low))return msg(rule,'Aguardando reposição ou troca.');
          if (plan?.hold) return msg(rule, 'Poupando para o próximo material.');
          if (Date.now() - (ai.upgradeAt || 0) < 180000) return false;
          if (enchant && !(state.supplies?.['Pedra de Encantamento'] > 0))
            return msg(rule, plan.enchant);
          const tiers = [1, 5, 15, 40, 80, 200, 500, 1000, 2500, 6000, 15000, 40000, 100000];
          const fragile = build.role === 'Sobrevivência';
          const priority = fragile
            ? ['Peitoral', 'Calças', 'Capacete', 'Botas', 'Arma', 'Amuleto', 'Picareta']
            : position === 'Frente'
              ? ['Arma', 'Peitoral', 'Calças', 'Amuleto', 'Capacete', 'Botas', 'Picareta']
              : ['Arma', 'Amuleto', 'Picareta', 'Peitoral', 'Calças', 'Capacete', 'Botas'];
          const candidates = priority.map(worn).filter((t) => {
            if (
              !t?.id ||
              !t.power ||
              !t.verified ||
              t.manualLock ||
              t.grade < 2 ||
              t.rare ||
              ai.blocked[t.id] > Date.now()
            )
              return false;
            const idx = mats.indexOf(t.material),
              level = t.slot === 'Picareta' ? latest.mine : latest.hero;
            if (idx < 2 || !level || level < tiers[idx] || level >= tiers[idx + 1] - 1)
              return false;
            if (enchant && (t.slot === 'Amuleto' || t.name.startsWith('Grimório') || t.grade < 2.5))
              return false;
            if (
              ai.used?.[rule + ':' + t.id] ||
              Date.now() - (ai.wornSince?.[t.id] || Date.now()) < 300000
            )
              return false;
            if(!enchant&&t.slot!=='Amuleto'){
              const evidence=(sales.details292||[]).filter(x=>Date.now()-x.at<600000);
              if(state.items.some(x=>!x.equipped&&x.slot===t.slot&&preserve(x)&&
                !(x.comparison?.reference===t.id&&x.comparison.delta<0)&&
                !evidence.some(row=>row.id===x.id&&row.checks?.some(z=>z.owner===account&&z.worn===t.name&&Number.isFinite(z.delta)&&z.delta<0))))return false;
              return stable295(t,state.items,Date.now(),ai.wornSince?.[t.id],ai.used?.['refine:'+t.id]);
            }
            return !state.items.some((x) => x.slot === t.slot && !x.equipped && preserve(x));
          });
          if (!candidates.length)
            return msg(
              rule,
              'Poupar · aguardando peça de metal estável por 5 min no melhor material disponível.',
            );
          const spend = (t, resource, cost, label, button, attr) => {
            const have = state.supplies?.[resource];
            if (
              !player() ||
              !ok(button) ||
              !button.isConnected ||
              !c[rule] ||
              !Number.isSafeInteger(have) ||
              have < cost
            )
              return false;
            if (
              !simulateUpgrade(t, rule, resource, have, cost, attr, button, enchant ? 1 : 0, true)
            )
              return false;
            ai.upgradeAt = Date.now();
            ai.used ??= {};
            ai.used[rule + ':' + t.id] = true;
            ai.upgrading = {
              id: t.id,
              at: ai.upgradeAt,
              rule,
              resource,
              have,
              cost,
              label,
              power: t.power,
            };
            msg(rule, label);
            notice(label);
            save();
            const selectedAttr = button.innerText.split('\n')[0].slice(8).trim();
            button.click();
            if (!enchant) handleRefine(t, selectedAttr, resource);
            stamp = Date.now() - 23500;
            return true;
          };
          if (enchant) {
            const first = meta.params.enchant?.find((x) => x.level === 1);
            if (!first || first.breakPct !== 0 || first.chance < 50)
              return msg(rule, 'Pausa · chance ou risco de quebra mudou.');
            return visit('encantamento', (p) => {
              const t = candidates[0],
                kind = weaponName(t);
              const preferred =
                t.slot === 'Picareta'
                  ? 'Fortuna'
                  : t.slot !== 'Arma'
                    ? 'Proteção'
                    : {
                        Espada: fragile ? 'Sede de Sangue' : 'Corte Duplo',
                        Machado: 'Golpe Giratório',
                        Maça: fragile ? 'Abalo' : 'Peso Pesado',
                        Lança: 'Investida',
                        Arco: 'Chuva de Setas',
                      }[kind];
              let effect=t.slot==='Arma'?effect255(kind,preferred,fragile):preferred;
              if (!effect) return false;
              const pick = () =>
                [...p.querySelectorAll('[data-a=enpickit]')].find(
                  (e) => e.dataset.id === t.id && e.title === t.name && e.innerText.includes('✓'),
                );
              if (!ok(pick())) return false;
              pick().click();
              const none = p.querySelector('[data-a=encatset][data-c=""]');
              if (!ok(none)) return false;
              if (none.getAttribute('aria-pressed') !== 'true') none.click();
              if(effect!==preferred&&![...p.querySelectorAll('[data-a=enk]')].some(b=>ok(b)&&b.innerText.split('\n')[0]===effect&&b.innerText.includes('Ainda não tem')))effect=preferred;
              const spell = [...p.querySelectorAll('[data-a=enk]')].find(
                (b) =>
                  b.innerText.split('\n')[0] === effect && b.innerText.includes('Ainda não tem'),
              );
              if (!ok(spell)) return msg(rule, 'Sem efeito de nível I disponível em ' + t.name);
              spell.click();
              const recipe = p.innerText.split('BANCADA\n').at(-1).split('CATALISADOR')[0],
                go = p.querySelector('[data-a=encgo]');
              if (
                !pick()?.classList.contains('enpk') ||
                !recipe.includes('\n' + t.name + '\n') ||
                !recipe.includes('➜\nI\n' + effect + ' I\n') ||
                !recipe.includes('Pedra de Encantamento') ||
                /Sem Pedra|trocará|substituir|quebra|diamante|ouro/i.test(
                  recipe.replace(t.name, ''),
                ) ||
                !p.querySelector('[data-a=encatset][data-c=""][aria-pressed=true]') ||
                go?.innerText !== 'Encantar'
              )
                return false;
              return spend(
                t,
                'Pedra de Encantamento',
                1,
                'Encantar ' + t.name + ' · ' + effect + ' I',
                go,
                effect + ' I',
              );
            });
          }
          if (meta.params.refineBase !== 500)
            return msg(rule, 'Pausa · custo do refino mudou na Wiki.');
          return visit('mochila', (p) => {
            const orig = p.querySelector('[data-g=moc][aria-pressed=true]')?.dataset.k;
            if (!orig) return false;
            const tab = (k) => p.querySelector('[data-g=moc][data-k="' + k + '"]');
            if (orig !== 'eq') tab('eq')?.click();
            try {
              for (const t of candidates) {
                const resource = 'Lingote de ' + t.material,
                  have = state.supplies?.[resource];
                const floor = Math.max(300, c.bars || 0, Math.ceil((have || 0) * 0.35));
                if (!(have >= 500 + floor)) continue;
                const attr =
                  t.slot === 'Picareta'
                    ? 'Velocidade'
                    : t.slot === 'Arma'
                      ? 'Ataque'
                      : t.slot === 'Amuleto'
                        ? position === 'Frente' || fragile
                          ? 'Resistência'
                          : 'Crítico'
                        : fragile
                          ? 'Vida'
                          : 'Defesa';
                const done = withFicha(t, (box) => {
                  if (
                    !wornByPlayer(box) ||
                    box.querySelector('[data-a=lock]')?.dataset.id !== t.id ||
                    !box.innerText.split('\n').includes(t.name)
                  )
                    return false;
                  const up = box.querySelector('[data-a=ftab][data-k=up]');
                  if (!ok(up)) return false;
                  up.click();
                  const r = box.innerText.match(/Custa ([\d.]+)× ([^\n(]+) \(você tem ([\d.]+)\)/);
                  if (!r || r[2].trim() !== resource || num(r[1]) !== 500 || num(r[3]) !== have)
                    return false;
                  const btn = [...box.querySelectorAll('button[data-a=refine]')].find(
                    (b) =>
                      b.dataset.id === t.id && b.innerText.split('\n')[0] === 'Refinar ' + attr,
                  );
                  if (!btn || !/^\+1$/.test(btn.innerText.split('\n').at(-1))) return false;
                  return spend(
                    t,
                    resource,
                    500,
                    'Refino · ' + t.name + ' · ' + attr + ' +1',
                    btn,
                    attr,
                  );
                });
                if (done) return true;
              }
              return msg(rule, 'Aguardando refino +1 com saldo para a reserva.');
            } finally {
              if (orig !== 'eq' && !q('#modal')?.offsetWidth) tab(orig)?.click();
            }
          });
        }

        function refine() {
          if (c.autoRefine) return autonomousUpgrade('refine');
          const t = worn(c.refSlot);
          if (!t || t.id !== c.refId) return stop('refine', 'Peça de refino mudou. Regra pausada.');
          if (mats.indexOf(t.material) < 2) return msg('refine', 'Selecione uma peça de metal.');
          return visit('mochila', (p) => {
            const active = p.querySelector('[data-g=moc][aria-pressed=true]')?.dataset.k;
            if (!active) return false;
            if (active !== 'eq') p.querySelector('[data-g=moc][data-k=eq]')?.click();
            try {
              return withFicha(t, (box) => {
                if (!wornByPlayer(box) || box.querySelector('[data-a=lock]')?.dataset.id !== t.id)
                  return false;
                const tab = box.querySelector('[data-a=ftab][data-k=up]');
                if (!ok(tab)) return false;
                tab.click();
                const r = box.innerText.match(
                  /Custa ([\d.]+)× Lingote de ([^\n(]+) \(você tem ([\d.]+)\)/,
                );
                if (!r || r[2].trim() !== t.material)
                  return msg('refine', 'Aguardando custo confirmado.');
                const cost = num(r[1]),
                  max = 500 * (3 * c.refTarget ** 2 - 3 * c.refTarget + 1);
                if (cost > max) return stop('refine', 'Meta de refino alcançada.');
                if (
                  ![500, 3500, 9500, 18500, 30500, 45500, 63500, 84500, 108500, 135500].includes(
                    cost,
                  ) ||
                  num(r[3]) - cost < c.bars
                )
                  return msg('refine', 'Aguardando lingotes suficientes.');
                const btn = box.querySelector('[data-a=refine][data-k="' + c.attr + '"]');
                if (
                  !ok(btn) ||
                  btn.dataset.id !== t.id ||
                  !btn.innerText.startsWith('Refinar ') ||
                  c.lastRef === t.id + ':' + cost
                )
                  return false;
                if (
                  !simulateUpgrade(
                    t,
                    'refine',
                    'Lingote de ' + t.material,
                    num(r[3]),
                    cost,
                    btn.innerText.split('\n')[0].slice(8).trim(),
                    btn,
                  )
                )
                  return false;
                c.lastRef = t.id + ':' + cost;
                msg('refine', btn.innerText.split('\n')[0] + ' · ' + fmt(cost) + ' lingotes');
                notice(c.status.refine);
                btn.click();
                return true;
              });
            } finally {
              if (active !== 'eq') p.querySelector('[data-g=moc][data-k=' + active + ']')?.click();
            }
          });
        }
        function enchant() {
          if (c.autoEnchant) return autonomousUpgrade('ench');
          const t = worn(c.enSlot);
          if (!t || t.id !== c.enId)
            return stop('ench', 'Peça de encantamento mudou. Regra pausada.');
          if (c.stones < 1) return stop('ench', 'Limite de pedras alcançado.');
          if (!(state.supplies?.['Pedra de Encantamento'] > 0))
            return msg('ench', 'Aguardando Pedra de Encantamento na mochila.');
          return visit('encantamento', (p) => {
            const find = () =>
              [...p.querySelectorAll('[data-a=enpickit]')].find(
                (b) => b.dataset.id === t.id && b.title === t.name && b.innerText.includes('✓'),
              );
            const b = find();
            if (!ok(b)) return msg('ench', 'Aguardando a peça equipada.');
            b.click();
            const none = p.querySelector('[data-a=encatset][data-c=""]');
            if (!ok(none)) return false;
            if (none.getAttribute('aria-pressed') !== 'true') none.click();
            const spell = [...p.querySelectorAll('button[data-a=enk]')].find(
              (b) => b.innerText.split('\n')[0] === c.effect,
            );
            if (!ok(spell)) return msg('ench', 'Efeito indisponível para esta peça.');
            spell.click();
            const result = p.innerText.split('BANCADA\n').pop().split('CATALISADOR')[0],
              next = result.match(/➜\n([IVX]+)\n([^\n]+)/);
            const lv = next ? ['', 'I', 'II', 'III', 'IV', 'V'].indexOf(next[1]) : -1;
            if (lv < 1 || lv > Math.min(c.enTarget, 5))
              return stop('ench', 'Meta atingida ou nível fora da faixa segura.');
            const go = p.querySelector('button[data-a=encgo]');
            if (
              !ok(go) ||
              go.innerText !== 'Encantar' ||
              next[2] !== c.effect + ' ' + next[1] ||
              !find()?.classList.contains('enpk') ||
              !p.querySelector('[data-a=encatset][data-c=""][aria-pressed=true]') ||
              !/chance normal/i.test(p.innerText) ||
              /Sem Pedra|trocará|substituir|quebra se falhar/i.test(result)
            )
              return false;
            if (
              !result.includes('\n' + t.name + '\n') ||
              !result.includes('Pedra de Encantamento') ||
              /diamante|ouro/i.test(result.replace(t.name, '')) ||
              !simulateUpgrade(
                t,
                'ench',
                'Pedra de Encantamento',
                state.supplies['Pedra de Encantamento'],
                1,
                next[2],
                go,
                lv,
              )
            )
              return false;
            c.stones--;
            if (!c.stones) c.ench = false;
            msg('ench', 'Tentativa de ' + next[2] + ' em ' + t.name);
            notice(c.status.ench);
            go.click();
            return true;
          });
        }
        let nextTask256=0;
        function tick() {
          if (ai.trial || !clearGame() || Date.now() - (c.last || 0) < 27500) return;
          c.last = Date.now();
          if(c.master&&(c.rare260?.swap||c.masterJob)&&Date.now()>=(c.masterNext||0))nextTask256=2;
          const tasks256=[
            ['mine', mine],
            ['pick', () => forge(true)],

            ['master', master],
            ['forge', smartForge],
            ['refine', refine],
            ['ench', enchant],
          ];let work256=0;
          for(let step=0;step<tasks256.length;step++){
            const [k,fn]=tasks256[nextTask256];nextTask256=(nextTask256+1)%tasks256.length;
            if (!(k === 'pick' ? bank.pick : c[k]) || !clearGame()) continue;
            if (k === 'mine') {
              const key = [state.mine, worn('Picareta')?.id, c.max].join('/');
              if (!c.minePending && c.mineKey === key && Date.now() - (c.mineCheck || 0) < 120000) continue;
              c.mineKey = key;
              c.mineCheck = Date.now();
            }

            let acted = false;
            try {
              acted = fn();
            } catch (e) {
              if (k === 'pick') bank.pick = false;
              c[k] = false;
              msg(k, 'Regra pausada por erro.');
              diagnose('Oficina • ' + k, e);
            }
            const badge = pane
              ?.querySelector('[data-flag=' + k + ']')
              ?.closest('details')
              ?.querySelector('[data-state]');
            if (badge) badge.textContent = c[k] ? 'Ligado' : 'Desligado';
            if (acted||++work256>=2) break;
          }
          save();
        }

        function render(container) {
          pane = document.createElement('section');
          pane.className = 'card';
          const titles = {
            mine: 'Avançar na mina',
            smelt: 'Fundir minérios',
            master: 'Bancada do Mestre',
            forge: 'Forja de equipamentos',
            refine: 'Refinar peça equipada',
            ench: 'Encantar peça equipada',
          };
          const field = (k, label, min = 0, max = 1e9) =>
            '<label>' +
            label +
            '<input type="number" name="' +
            k +
            '" value="' +
            Math.max(min, c[k] ?? min) +
            '" min="' +
            min +
            '" max="' +
            max +
            '" required></label>';
          const opts = (k, label, vals, idx = false) =>
            '<label>' +
            label +
            '<select name="' +
            k +
            '">' +
            vals
              .map(
                (v, i) =>
                  '<option value="' +
                  (idx ? i : v) +
                  '" ' +
                  ((idx ? i : v) === c[k] ? 'selected' : '') +
                  '>' +
                  v +
                  '</option>',
              )
              .join('') +
            '</select></label>';
          const equipped = gearNames.filter((k) => worn(k));
          const rules = {
            master:
              '<p>Ativa os melhores companheiros com Equipar ligado. Fabrica com 10 fragmentos iguais. Guarda sobras valiosas para avaliar venda, sem anunciar. Abaixo da reserva, guarda 10 de cada tipo. Funde apenas 5 sobras iguais identificadas. Sem compras ou uso de Pedra de Reforja.</p>',
            mine:
              opts('max', 'Camada máxima', layers, true) +
              '<p>Avança uma camada quando o jogo libera o nível e a picareta.</p>',
            smelt:
              field('min', 'Lote mínimo de minérios', 1) +
              field('coal', 'Carvão a preservar') +
              '<p>Prioriza a equipe e divide filas entre vagas livres. Lotes de cerca de 10 min ou o mínimo configurado. Sem compras.</p>',
            forge:
              opts('focus', 'Prioridade', [
                'Automático',
                ...gearNames.filter((x) => x !== 'Picareta'),
              ]) +
              field('chance', 'Chance mínima de melhoria (%)', 1, 100) +
              '<label><input type="checkbox" name="adaptive284" '+(c.adaptive284?'checked':'')+'> Diamante e picareta de esmeralda adaptativos</label><p>Esmeralda · até 3 tentativas e 320 mil de ouro em 24 h, chance mínima de 50%, sem catalisador. Preserva o ouro das poções.</p>'+
              '<p>Permite até 5 tentativas abaixo da regra normal por espaço em 24 h, com 524 lingotes reservados. A chance acumulada supõe tentativas independentes. Uma peça por vez. Intervalo mínimo de 2 minutos, sem catalisador. Usa o saldo livre da banca. Compara dano, resistência ou tempo até cair. A prévia não garante a melhoria.</p>',
            refine:
              '<label><input type="checkbox" name="autoRefine" ' +
              (c.autoRefine ? 'checked' : '') +
              '> Automático por build · +1 em metal estável. Reserva pelo menos 300 unidades e 35% do estoque.</label><p>Desmarque para usar os campos manuais.</p>' +
              opts('refSlot', 'Peça', equipped) +
              opts('attr', 'Atributo', ['Primeiro', 'Segundo', 'Terceiro'], true) +
              field('refTarget', 'Refino total desejado', 1, 10) +
              field('bars', 'Lingotes a preservar') +
              '<p>Consome lingotes do material da peça. Pausa se ela for substituída.</p>',
            ench:
              '<label><input type="checkbox" name="autoEnchant" ' +
              (c.autoEnchant ? 'checked' : '') +
              '> Automático por build · uma tentativa de nível I por peça, sem compras ou Grimório.</label><p>Desmarque para usar os campos manuais.</p>' +
              opts(
                'enSlot',
                'Peça',
                equipped.filter((s) => s !== 'Amuleto'),
              ) +
              opts('effect', 'Efeito', ['Eficiência', 'Fortuna', 'Inquebrável', 'Proteção']) +
              field('enTarget', 'Nível máximo (1 a 5)', 1, 5) +
              field('stones', 'Limite de tentativas', 1, 50) +
              '<p>Usa apenas pedras da mochila, sem comprar pedras ou catalisadores. Não tenta o nível VI.</p>',
          };
          pane.innerHTML =
            '<h2>Oficina automática</h2><p class="muted">Abra uma regra para ajustar. As mudanças só valem depois de salvar.</p>';
          for (const [k, title] of Object.entries(titles)) {
            const el = document.createElement('details');
            el.innerHTML =
              '<summary>' +
              title +
              ' · <span data-state></span></summary><form><label><input name="enabled" type="checkbox"> Ativar</label>' +
              rules[k] +
              '<button class="primary">Salvar regra</button> <button type="button">Desligar</button></form><p data-wstatus="' +
              k +
              '"></p>';
            pane.append(el);
            const form = el.querySelector('form'),
              btn = form.elements.enabled;
            btn.dataset.flag = k;
            function update() {
              btn.checked = c[k];
              el.querySelector('[data-state]').textContent = c[k] ? 'Ligado' : 'Desligado';
              msg(k, c.status[k] || 'Aguardando configuração.');
            }
            el.querySelector('button[type=button]').onclick = () => {
              c[k] = false;
              msg(k, 'Desligado.');
              save();
              update();
            };
            form.onsubmit = (e) => {
              e.preventDefault();
              let draft = {};
              for (const [name, value] of new FormData(form))
                if (name !== 'enabled')
                  draft[name] = ['effect', 'focus', 'refSlot', 'enSlot'].includes(name)
                    ? value
                    : Number(value);
              if(k==='forge')draft.adaptive284=form.elements.adaptive284.checked;
              if (k === 'refine') draft.autoRefine = form.elements.autoRefine.checked;
              if (k === 'ench') draft.autoEnchant = form.elements.autoEnchant.checked;
              if (
                btn.checked &&
                (k === 'refine' || k === 'ench') &&
                !draft.autoEnchant &&
                !draft.autoRefine
              ) {
                const prefix = k === 'ench' ? 'en' : 'ref',
                  t = worn(draft[prefix + 'Slot']);
                if (!t?.id) {
                  msg(k, 'Aguardando leitura do equipamento.');
                  return;
                }
                if (k === 'refine' && mats.indexOf(t.material) < 2) {
                  msg(k, 'Selecione uma peça de cobre ou de material superior.');
                  return;
                }
                if (
                  k === 'ench' &&
                  !(
                    { Picareta: ['Eficiência', 'Fortuna', 'Inquebrável'], Arma: ['Inquebrável'] }[
                      t.slot
                    ] || ['Proteção']
                  ).includes(draft.effect)
                ) {
                  msg(k, 'Efeito incompatível com a peça.');
                  return;
                }
                draft[prefix + 'Id'] = t.id;
              }
              Object.assign(c, draft);
              c[k] = btn.checked;
              if (k === 'master') c.masterNext = 0;
              c.last = 0;
              c.mineCheck = 0;
              wake258 = 0;
              msg(
                k,
                c[k] ? 'Regra salva. Aguardando a próxima leitura.' : 'Regra salva e desligada.',
              );
              save();
              update();
            };
            update();
          }
          container.append(pane);
        }
        return { render, tick, checkCraft, finishUpgrade, furnace258 };
      }

      // Guardar somente preços, quantidades e horários. Uma foto substitui a anterior na mesma janela.
      // Um recorte por vez. Nunca somar vendas de janelas sobrepostas.
      const watchKey = 'gigi:radar268:' + encodeURIComponent(account);
      const watchCats = ['arma','arm','picareta','amuleto','s'];
      let watchBook = {next:0, slices:{}, trend:[]}, watchDue = Date.now()+8000;
      try {
        const prev = JSON.parse(GM_getValue(watchKey,''));
        if(prev?.slices && Array.isArray(prev.trend) && Number.isInteger(prev.next)) watchBook=prev;
      } catch {}
      // Mesmo negócio reaparece no histórico com idade arredondada. Uma linha por
      // negócio observado, com correspondência um a um por intervalo de tempo.
      function party270(text){
        if(!text)return '';
        let n=2166136261;
        for(const ch of account+'|'+text)n=Math.imul(n^ch.charCodeAt(0),16777619);
        return (n>>>0).toString(36);
      }
      function record270(sample){
        const now=sample.at, log=(watchBook.deals270||[]).filter(x=>now-x.hi<7*86400000);
        const used=new Set();
        for(const r of sample.sales.rows){
          const parts=[...r.age.matchAll(/(\d+)\s*(min|d|h|s)\b/g)];
          if(!parts.length||!r.buyer||!Number.isSafeInteger(r.qty)||!Number.isSafeInteger(r.price)||r.price<1)continue;
          const secs=parts.reduce((v,m)=>v+Number(m[1])*({d:86400,h:3600,min:60,s:1})[m[2]],0);
          if(secs>=604800)continue;
          const width=secs>=86400?3600:secs>=3600?60:1;
          const lo=now-(secs+width+2)*1000,hi=secs<=60?now:now-(secs-3)*1000;
          const old=log.find(x=>!used.has(x)&&x.cur===sample.cur&&x.name===r.name&&
            x.buyer===r.buyer&&x.seller===r.seller&&x.qty===r.qty&&x.price===r.price&&lo<=x.hi&&hi>=x.lo);
          if(old){
            old.lo=Math.max(old.lo,lo);old.hi=Math.min(old.hi,hi);used.add(old);
          }else{
            const {name,price,qty,buyer,seller}=r;
            const row={cur:sample.cur,name,price,qty,buyer,seller,lo,hi};
            log.push(row);used.add(row);
          }
        }
        watchBook.deals270=log.sort((a,b)=>b.hi-a.hi).slice(0,1800);
      }
      function demand270(now,span,cur){
        const groups=new Map();
        for(const x of watchBook.deals270||[]){
          if(x.cur!==cur||x.hi<now-span||x.hi>now+3000)continue;
          if(!groups.has(x.name))groups.set(x.name,[]);
          groups.get(x.name).push(x);
        }
        return [...groups].map(([name,rows])=>{
          let qty=0,bursts=0,prev=-Infinity;
          const users=new Map();
          for(const x of rows.sort((a,b)=>a.hi-b.hi)){
            if(x.hi-prev>=3600000)bursts++;
            prev=x.hi;qty+=x.qty;users.set(x.buyer,(users.get(x.buyer)||0)+x.qty);
          }
          const pct=Math.round(100*Math.max(...users.values())/qty);
          let sum=0;
          const price=rows.sort((a,b)=>a.price-b.price).find(x=>(sum+=x.qty)>=qty/2).price;
          const recurring=users.size>=2&&bursts>=2&&rows.length>=3;
          return {name,qty,n:rows.length,people:users.size,bursts,pct,price,recurring};
        }).sort((a,b)=>Number(b.recurring)-Number(a.recurring)||b.people-a.people||b.n-a.n);
      }
      function quote280(r,floor,complete){
        if(!complete||!r.recurring||!Number.isSafeInteger(r.price)||r.price<1)return;
        const unit=Math.min(r.price,Number.isFinite(floor)?floor:r.price);
        if(!Number.isSafeInteger(unit)||unit<1||unit<r.price*.85)return;
        const qty=r.cur==='brl'?Math.ceil(500/unit):1;
        if(r.cur==='brl'&&unit*qty>100000)return;
        return {unit,qty,limited:r.pct>=70};
      }
      function market270(now){
        const day=86400000,gold=demand270(now,day,'ouro'),week=demand270(now,7*day,'ouro');
        const pix=demand270(now,7*day,'brl'),fmt=n=>n.toLocaleString('pt-BR');
        const brl=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
        const fresh=k=>{const s=watchBook.slices[k];return s&&now-s.at<1800000?s:null};
        const g=fresh('souro'),p=fresh('sbrl');
        const offers=(s,name)=>s?.asks.rows.filter(r=>r.name===name)||[];
        const floor=(s,name)=>Math.min(...offers(s,name).map(x=>x.price));
        const row=r=>r.name+' · '+fmt(r.qty)+' un. · '+r.n+' vendas · '+r.people+' compradores · maior '+r.pct+'% · mediana '+fmt(r.price)+' ouro'+(r.pct>=70?' · concentrada':'');
        const list=dayRows=>dayRows.map(r=>(r.recurring?'Recorrente · ':'Pontual · ')+row(r)).join('\n')||'Sem registros identificados.';
        const chances=pix.map(r=>{
          const low=floor(p,r.name),min=Math.ceil(500/r.price);
          const price=r.price*min, valid=price<=100000;
          const status=!p?'Atualizar vitrine':p.asks.partial||p.sales.partial?'Amostra parcial':!valid||!r.recurring||r.pct>=70?'Amostra fraca':
            low<r.price?'Concorrência abaixo da mediana':'Avaliar venda';
          const q=quote280({...r,cur:'brl'},low,p&&!p.asks.partial&&!p.sales.partial);
          return status+' · '+r.name+(q?' · simular '+q.qty+' por '+brl(q.qty*q.unit):'')+' · '+r.n+' vendas · '+r.people+' compradores · mediana '+brl(r.price)+
            (p&&Number.isFinite(low)?' · oferta '+brl(low):'')+(valid?' · '+min+' un. por '+brl(price)+' · '+brl(price-Math.round(price*.10))+' antes da tarifa Pix':' · fora da faixa');
        });
        if(p)for(const r of gold.filter(x=>x.recurring&&!pix.some(y=>y.name===x.name))){
          const value=floor(p,r.name);
          chances.push('Só ouro confirmado · '+r.name+' · '+(Number.isFinite(value)?'pedido Pix '+brl(value):'sem oferta Pix visível')+' · sem venda em reais observada');
        }
        const lines=gold.filter(x=>x.recurring).map(r=>{
          const low=floor(g,r.name);
          const q=quote280(r,low,g&&!g.asks.partial&&!g.sales.partial);
          return row(r)+(g?(Number.isFinite(low)?' · oferta '+fmt(low):' · sem concorrente visível'):'')+
            (q?' · simular '+fmt(q.unit)+' ouro/un.'+(q.limited?' em lote pequeno':''):' · aguardar confirmação');
        });
        const view=(id,t)=>{const el=shadow.querySelector('#'+id);if(el)el.textContent=t};
        view('gold270',lines.join('\n')||'Aguardando demanda recorrente em ouro.');
        view('pix270',(!p?'Leitura de Pix pendente ou antiga. ':!pix.length?'Nenhuma venda Pix de material observada. ':'')+chances.join('\n'));
        view('history270','Últimas 24 h\n'+list(gold)+'\n\nÚltimos 7 dias observados\n'+list(week));
        view('coverage270',[['Ouro',g],['Pix',p]].map(([name,x])=>name+' · '+(x?new Date(x.at).toLocaleTimeString('pt-BR')+' · '+x.sales.rows.length+'/'+x.sales.total+' vendas'+(x.sales.partial||x.asks.partial?' · parcial':''):'aguardando')).join('\n'));
        host.dataset.globalSales=String(gold.reduce((n,x)=>n+x.n,0));
        host.dataset.recurrent=String(lines.length);
        host.dataset.pixSales=String(pix.reduce((n,x)=>n+x.n,0));
        host.dataset.pixRead=p?'ok':'pendente';
      }
      let frame272=-Infinity,waiting272=false;
      function canRoll272(){
        if(performance.now()-frame272<8000)return true;
        if(!waiting272){
          waiting272=true;
          requestAnimationFrame(()=>{
            waiting272=false;frame272=performance.now();
            if(!signal.aborted&&player())bagDue270=Date.now();
          });
        }
        return false;
      }
      let bagWindow271=0,bagDue270=Date.now()+5000, pending270=null;
      function series284({p,fee,budget,bars,cost,boards,rate,used,fragile,gain,pix}){
        if(![fee,budget,bars,cost,used].every(Number.isSafeInteger)||fee<=0||cost<=0||used<0||
           !(p>=.35&&p<=1)||!(gain>=-.20)||!Number.isFinite(gain))return null;
        const free=bars-524;
        const cap=pix?2:free>=5*cost&&(rate>=cost||free>=12*cost)?5:3;
        const count=Math.min(cap-used,Math.floor(free/cost),Math.floor(budget/fee),boards);
        if(!Number.isSafeInteger(count)||count<1)return null;
        const goal=pix ? .90 : fragile ? .78 : .82;
        const cumulative=1-(1-p)**count;
        if(1-(1-p)**(used+count)<goal)return null;
        return {count,cumulative,cap,keep:524};
      }
      function supply284(w,metal,now){
        const q=w?.production275;
        if(!q||q.stalled||!(now>=q.at&&now-q.at<180000)||!Array.isArray(q.queue))return 0;
        return q.queue.reduce((n,r)=>n+(r.metal===metal&&r.seconds>0&&r.qty>0?
          Math.min(r.qty,3600/r.seconds):0),0);
      }
      function market284(now){
        const s=watchBook.slices.sbrl;
        if(!s||!(now>=s.at&&now-s.at<1800000)||s.asks.partial||s.sales.partial)return true;
        return demand270(now,604800000,'brl').some(x=>x.name==='Lingote de Diamante'&&x.recurring);
      }

      function score282(x,w){
        const keep=Math.max(0,w.keep),pix=Math.max(0,w.pix),xp=Math.max(0,w.xp);
        const excess=Math.max(0,x.stock-x.reserve),need=x.need;
        const r=x.sales,unit=r&&Number.isFinite(r.price)?Math.floor(Math.min(r.price,x.floor??Infinity)):0;
        const lot=unit>0?(x.gear?1:Math.ceil(500/unit)):0;
        const gross=lot*unit,net=gross-Math.round(gross*x.fee/100);
        const tradable=!!(x.complete&&r?.recurring&&r.people>=2&&r.pct<80&&unit>=.85*r.price&&
          gross>=500&&gross<=100000&&lot<=excess&&r.qty>=lot&&net>0);
        const canOffer=!!(x.fresh&&need>0&&excess>=need&&x.hours>0&&!x.blocked&&!x.alternative);
        const liquidity=tradable?Math.min(1,r.n/6)*.3+Math.min(1,r.people/4)*.3+
          (1-r.pct/100)*.2+Math.min(1,net/1000)*.2:0;
        const scarcity=1-Math.min(1,excess/Math.max(1,(need||1)*3));
        const abundant=x.name==='Lingote de Ferro'&&x.complete&&!r?.recurring&&excess>=need&&need>0;
        const profit=tradable&&!x.blocked&&x.fresh?pix*liquidity:0;
        const progress=canOffer?xp*(.55+.25*Math.min(1,x.hours/24)+.2*x.activity)*
          (x.valuable ? (abundant ? .90 : .65) : 1):0;
        const reserve=keep*(.4+.4*scarcity+.2*(!x.complete||!r?.recurring?1:0));
        const scores=[reserve,profit,progress].map(Math.round);
        const rank=[0,1,2].sort((a,b)=>scores[b]-scores[a]);
        const close=scores[rank[0]]-scores[rank[1]]<3;
        const decision=x.blocked||!x.fresh||close?'Guardar':['Guardar','Pix','Altar'][rank[0]];
        const reason=x.blocked||(!x.fresh?'leitura do altar vencida':excess<1?'estoque reservado':
          close?'diferença menor que 3 pontos':decision==='Pix'?'vendas recorrentes e margem após comissão':
          decision==='Altar'?'completa o próximo bônus':x.alternative?'priorizar ferro disponível ou em produção':
          x.valuable?'demanda em ouro':!canOffer?'não completa o próximo bônus':'reserva prioritária');
        return {decision,reason,scores,excess,lot,net,tradable};
      }
      function weights282(){
        const values=watchBook.weights282||{};
        return Object.fromEntries(Object.entries({pix:45,xp:35,keep:20}).map(([k,d])=>
          [k,Number.isInteger(values[k])&&values[k]>=0&&values[k]<=100?values[k]:d]));
      }
      function studyRows282(now){
        const a=watchBook.altar270;
        if(!a?.study)return [];
        const fresh=now>=a.at&&now-a.at<600000,weights=weights282(),rows=[];
        const recent=progress275.filter(p=>p.start===watch255.start&&p.at<=now).at(-1);
        const elapsed=recent?.fight+recent?.idle+recent?.manual+recent?.gap;
        const activity=elapsed>0?Math.min(1,recent.fight/elapsed):0;
        const sales=demand270(now,604800000,'brl'),gold=demand270(now,86400000,'ouro');
        const fee=watchBook.fee282>0&&watchBook.fee282<100?watchBook.fee282:10;
        function add(x,t){
          const s=watchBook.slices[x.cat+'brl'];
          const complete=s&&now>=s.at&&now-s.at<1800000&&!s.sales.partial&&!s.asks.partial;
          const similar=r=>r.name===x.name&&(!t||(!r.bright&&!r.relic&&t.forge&&r.forge===t.forge&&
            r.grade>0&&Math.abs(r.grade-t.grade)<=.151));
          const asks=s?.asks.rows.filter(similar)||[];
          const floor=asks.length?Math.min(...asks.map(v=>v.price)):null;
          let r=sales.find(v=>v.name===x.name);
          if(t){
            const deals=(s?.sales.rows||[]).filter(similar).sort((a,b)=>a.price-b.price);
            const buyers=new Set(deals.map(d=>d.buyer).filter(Boolean)),n=deals.length;
            r=n?{n,qty:n,people:buyers.size,price:deals[Math.floor((n-1)/2)].price,
              pct:100*Math.max(...[...buyers].map(b=>deals.filter(d=>d.buyer===b).length),0)/n,
              recurring:n>=3&&buyers.size>=2&&deals.every(d=>d.buyer)}:null;
          }
          const market=!t&&gold.find(v=>v.name===x.name&&v.recurring);
          const facts={...x,activity,fee,complete,fresh,sales:r,floor,valuable:!!market};
          if(!t){
            if(x.name!=='Lingote de Ferro')facts.blocked='preservar materiais para forja e mercado';
            else if(altar.last283?.confirmed>now-8*3600000||document.querySelector('#rBoost [data-bk="altm"]'))
              facts.blocked='bônus de mineração ainda ativo';
            else if(!complete)facts.blocked='aguardando mercado Pix completo';
            else if(supply284(state.workshop,'Ferro',now)>0)facts.activity=Math.max(.5,activity);
          }
          const result=score282(facts,weights);
          const money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
          const detail=[x.label||x.name+' ×'+x.stock,result.reason,
            r?r.n+' vendas Pix · '+r.people+' compradores · mediana '+money(r.price):'sem vendas Pix comparáveis',
            complete?(floor?'concorrência desde '+money(floor):'sem oferta concorrente'):'vitrine parcial ou antiga',
            result.tradable?result.lot+' un. · '+money(result.net)+' após '+fee+'% e antes da tarifa Pix':'sem cotação segura',
            market?'mediana '+market.price+' ouro/un.':'',
            x.need?x.need+' un. para +20% XP '+(t?'do herói':'de mineração')+' por '+x.hours+'h':'',
            !t?'reserva '+x.reserve+' · livre '+result.excess:''].filter(Boolean).join(' · ');
          rows.push({...result,name:x.name,id:t?.id,points:x.points,before:a.points,detail,
            stock:x.stock,reserve:x.reserve,need:x.need,mining:a.mining,complete:!!complete});
        }
        const step=[[200,8],[500,24],[1000,60],[2000,144],[4000,336]].find(([n])=>n>a.mining);
        const need=step?step[0]-a.mining:0;
        const iron=a.stock.find(v=>v.name==='Ferro')?.qty||0;
        const queued=state.workshop?.production275;
        const producing=queued&&!queued.stalled&&now>=queued.at&&now-queued.at<600000&&
          queued.queue.some(r=>r.metal==='Ferro'&&r.qty>0);
        for(const {name,qty} of a.stock){
          const next=altarMats[altarTier()+1]===name;
          add({name:'Lingote de '+name,cat:'s',stock:qty,reserve:500+(next?24:0),
            need,hours:step?.[1]||0,alternative:name!=='Ferro'&&(iron>=500+need||producing)});
        }
        const tier=[[50,8],[125,24],[250,60],[500,144],[1000,336]].find(([n])=>n>a.points);
        const equipment=state.items||[];
        for(const t of equipment){
          if(t.equipped||!(t.grade>=3.5||t.forge==='Forja V'))continue;
          const points=a.study.pieces?.find(v=>v.id===t.id)?.points||0;
          const offer={id:t.id,name:t.name,power:t.power,grade:t.grade,points};
          const protectedItem=!t.verified||t.protected!==false||t.locked||t.manualLock||t.rare!==false||
            t.shiny268||t.relic268||t.refined||t.enchanted||t.rune||teamKeeps(t);
          const can=!protectedItem&&tier&&points>=tier[0]-a.points&&altarCandidates(equipment,[offer],altarMats,a.study.materials).length===1;
          add({name:t.name,gear:true,points,label:t.name+' · nota '+t.grade+' · '+points+' pts',
            cat:({Arma:'arma',Picareta:'picareta',Amuleto:'amuleto'})[t.slot]||'arm',stock:1,reserve:0,
            blocked:protectedItem?'peça protegida ou ainda não verificada':'',need:can?1:0,hours:tier?.[1]||0},t);
        }
        return rows;
      }
      function paint282(){
        const out=shadow.querySelector('#choices282');
        if(!out)return;
        const rows=studyRows282(Date.now());
        state.advisor282={at:Date.now(),weights:weights282(),rows:rows.map(({name,decision,scores,reason})=>
          ({name,decision,scores,reason}))};
        const lines=rows.map(r=>r.decision+' · '+r.scores.join(' / ')+'\n'+r.detail);
        out.textContent=lines.join('\n\n')||'Aguardando leitura de itens e altares.';
        host.dataset.decisions=String(rows.length);
        host.dataset.keepCount=String(rows.filter(r=>r.decision==='Guardar').length);
        host.dataset.pixCount=String(rows.filter(r=>r.decision==='Pix').length);
        host.dataset.offerCount=String(rows.filter(r=>r.decision==='Altar').length);
      }
      function controls282(box){
        const block=document.createElement('details');
        block.innerHTML='<summary>Guardar, vender por Pix ou oferecer ao altar</summary><p>Pesos de 0 a 100. Cada nota é o peso multiplicado pela força dos sinais dessa opção. Diferença menor que 3 favorece guardar.</p>';
        for(const [key,title] of [['keep','Reserva'],['pix','Pix'],['xp','Evolução']]){
          const label=document.createElement('label'),input=document.createElement('input'),n=document.createElement('b');
          label.textContent=title+' ';input.type='range';input.min=0;input.max=100;input.value=weights282()[key];n.textContent=input.value;
          input.oninput=()=>{n.textContent=input.value;watchBook.weights282={...weights282(),[key]:Number(input.value)};paint282()};
          input.onchange=()=>GM_setValue(watchKey,JSON.stringify(watchBook));
          label.append(input,n);block.append(label);
        }
        block.insertAdjacentHTML('beforeend','<p>Notas na ordem Guardar / Pix / Altar. O cálculo considera estoque, atividade, bônus e vendas. A comissão padrão é 10% até a leitura da taxa do jogo. A tarifa variável de saque fica fora da estimativa. O estudo não anuncia nem consome itens.</p><div id="choices282" style="white-space:pre-line;line-height:1.45"></div>');
        box.prepend(block);
        block.ontoggle=()=>{if(block.open)paint282()};
      }
      function iron280(a,now,bars){
        if(!a||!(now>=a.at&&now-a.at<600000)||!Number.isInteger(a.mining)||a.mining<0||
          !/aceita lingotes de Ferro pra cima/i.test(a.study?.rule||'')||!Number.isSafeInteger(bars)||bars<0)return;
        const next=[200,500,1000,2000,4000].find(x=>x>a.mining);
        if(!next)return;
        const goal=500+next-a.mining;
        return {goal,missing:Math.max(0,goal-bars),offer:next-a.mining};
      }
      function equipment280(level,items,stock){
        if(!Number.isSafeInteger(level)||level<1)return '';
        const i=altarLevels.findLastIndex(n=>n<=level),next=altarMats[i+1];
        const armor={Capacete:5,Peitoral:8,'Calças':7,Botas:4};
        const worn=items.filter(t=>t.equipped&&armor[t.slot]);
        const gap=worn.filter(t=>altarMats.includes(t.material)&&altarMats.indexOf(t.material)<i);
        const plan=gap.length?'Comparar '+gap.map(t=>t.slot).join(', ')+' de '+altarMats[i]+
          ' · '+gap.reduce((n,t)=>n+armor[t.slot],0)+' lingotes para uma tentativa por peça. ':'';
        return plan+(next?'Nv '+altarLevels[i+1]+' · '+next+' · faltam '+Math.max(0,24-(stock?.[next]?.bars||0))+
          ' lingotes para uma tentativa de cada peça de armadura.':'Último material mapeado.');
      }
      function bagPaint270(){
        guarded('Estudo de valor',paint282);
        const a=watchBook.altar270, box=shadow.querySelector('#mining270'), c=shadow.querySelector('#chests270');
        if(c)c.textContent=(watchBook.chests270||'Aguardando mochila')+(watchBook.prize270?' · Último prêmio '+watchBook.prize270:'');
        if(!a)return;
        host.dataset.altarPoints=String(a.points);
        host.dataset.miningPoints=String(a.mining);
        host.dataset.chests=String(a.chests);
        host.dataset.opened=String(watchBook.opened270||0);
        const steps=[[200,8],[500,24],[1000,60],[2000,144],[4000,336]];
        const basic=[50,125,250,500,1000].find(x=>x>a.points);
        const line='Altar de equipamento · '+a.points+'/1.000 pontos'+(basic?' · faltam '+(basic-a.points)+' para '+basic:'');
        const levels=steps.map(([n,h])=>n+' → '+h+'h').join(' · ');
        const stock=a.stock.map(x=>x.name+' '+x.qty).join(' · ');
        const iron=iron280(a,Date.now(),a.stock.find(x=>x.name==='Ferro')?.qty??0);
        const price=demand270(Date.now(),86400000,'ouro').find(x=>x.name==='Lingote de Ferro'&&x.recurring)?.price;
        const full=a.stock.find(x=>x.qty>=4500-a.mining);
        const alternative=full&&a.mining<4000?'\nPara 336h, '+(4000-a.mining)+' de '+full.name+' com reserva de 500.':'';
        const tip=a.mining===4000?'Barra cheia. Confira a duração antes do resgate.':!iron?'Aguardando leitura do ferro.':
          (iron.missing?'Faltam '+iron.missing+' de ferro':'Ferro disponível')+' para oferecer '+iron.offer+' e preservar 500.'+
          (price?' Valor bruto pela mediana de vendas: '+fmt(price*iron.offer)+' ouro.':'');
        const potential=a.points+(a.study?.eligible||[]).reduce((s,n)=>s+n,0);
        const gap=basic?'\nContando inclusive peças protegidas, '+(potential>=basic?'há pontos suficientes.':'faltam '+(basic-potential)+' pontos para '+basic+'.'):'';
        const study=a.study?'\nPeças disponíveis · '+a.study.eligible.length+' (+'+a.study.eligible.reduce((s,n)=>s+n,0)+' pontos) · Ossos: '+(a.study.bones??'?'):'';
        if(box)box.textContent=line+study+gap+'\nMineração · '+a.mining+'/4.000 · +20% de XP\n'+stock+'\n'+tip+
          alternative+'\n'+levels+'\nOferta de lingotes apenas simulada.\n'+equipment280(latest?.hero||state.hero,state.items||[],state.oficina?.stock);
      }
      function withoutStock271(){
        return document.querySelector('#hud .tl b')?.textContent.trim()==='Sem poções'&&
          !!document.querySelector('#hud button[data-a=why]')&&
          !/lutando/i.test(document.querySelector('#rFight')?.textContent||'');
      }
      function inspect270(){
        const now=Date.now();
        if(now<bagDue270||!player()||now-lastMove<5000||backgroundStale()||paused266())return;
        // O Viewer pode iniciar sem desenhar a barra de vida na aba inativa.
        // Só dispensar o aviso de estoque confirmado. Não inferir vida ou saldo.
        if(withoutStock271()&&hudStock()===null&&watchBook.autoChest270!==false){
          const m=document.querySelector('#modal #mbody'),b=m?.querySelector('button[data-a=mclose]');
          if(b?.offsetWidth&&!b.disabled&&b.textContent.trim()==='Fechar'&&
            m.querySelector('h2')?.textContent.trim()==='Seu herói desmaiou e parou'&&
            /acabaram as poções/i.test(m.querySelector('.callout.bad')?.textContent||'')&&
            m.querySelector('button[data-a=whygo][data-k=npc]')){
            b.click();return;
          }
        }
        if(!clearGame()||
          policy.pending||policy.wait||sales.pending||altar.pending||state.partnerWait||ownedFormation||
          state.workshop.craftPending||ai.trial||bank.trial||mapa.inErmos260()||
          ['retreat','return'].includes(state.mapAdvance?.retreatState?.phase))return;
        const fight=/lutando/i.test(document.querySelector('#rFight')?.textContent||'');
        const v=mapa.vitals260();
        const safe=withoutStock271()||(!fight&&document.querySelector('#hud .tl b')?.textContent.trim()==='Acampamento')||v&&now-v.at<4000&&v.percent>=75&&!v.risk&&!v.down&&hudStock()>escapeStock()+4;
        const tab=document.querySelector('.tab[data-a=tab][data-k=mochila]'),p=document.querySelector('#panel');
        if(!tab||!p||fight&&v?.down)return;
        bagDue270=now+120000;
        const sub=k=>p.querySelector('button[data-a=sub][data-g=moc][data-k="'+k+'"]');
        const select=k=>{
          if(sub(k)?.getAttribute('aria-pressed')==='false')sub(k).click();
          return sub(k)?.getAttribute('aria-pressed')==='true';
        };
        const before=document.activeElement;
        tab.click();
        const orig=p.querySelector('[data-g=moc][aria-pressed=true]')?.dataset.k;
        let sent=false;
        try{
          if(!['eq','mat','rar','bst','baus','altar'].includes(orig)||!select('altar'))return;
          const text=el=>el?.textContent.trim()||'';
          const number=el=>/^\d[\d.]*$/.test(text(el))?Number(text(el).replace(/\./g,'')):null;
          const points=number(p.querySelector('.altbar + p b'));
          const mining=number(p.querySelector('.altm .altbar + p b'));
          const eligible=[...p.querySelectorAll('button[data-a=altpick]:not(:disabled) .pts')]
            .map(el=>Number(text(el).match(/^\+([\d.]+)$/)?.[1]?.replaceAll('.',''))).filter(n=>n>0&&n<=1000);
          const bones=text(p.querySelector('[data-a=altbone]')).match(/\(([\d.]+)\)/)?.[1];
          const pieces=[...p.querySelectorAll('button[data-a=altpick]:not(:disabled)')].map(el=>({
            id:el.dataset.id,points:Number(text(el.querySelector('.pts')).match(/^\+([\d.]+)$/)?.[1]?.replaceAll('.',''))
          })).filter(x=>x.id&&x.points>=10&&x.points<=1000);
          const study={eligible,pieces,bones:bones?Number(bones.replaceAll('.','')):null,
            materials:allowedAtAltar(),rule:text(p.querySelector('.altm p')).slice(0,240)};
          const stock=[...p.querySelectorAll('.altm [data-a=altmpick]')].map(b=>({
            name:text(b.querySelector('span')),qty:number(b.querySelector('small'))
          })).filter(x=>altarMats.includes(x.name)&&x.qty>0).sort((a,b)=>altarMats.indexOf(a.name)-altarMats.indexOf(b.name));
          if(!select('baus'))return;
          const chests=[];
          for(const row of p.querySelectorAll('.mosub .ritem')){
            const b=row.querySelector('button[data-a=bopen][data-n="1"]');
            const label=text(row.querySelector('b')),n=Number(label.match(/×\s*([\d.]+)/)?.[1].replace(/\./g,''));
            if(!b||!/^bau_(p2|p3|p4|bb)$/.test(b.dataset.k)||!/^Baú/i.test(label)||!Number.isSafeInteger(n))continue;
            chests.push({b,n,label});
          }
          const vault=p.querySelector('.mosub button[data-a=vopenall]');
          const vaultCount=Number(text(vault).match(/^Abrir os ([\d.]+) do cofre$/)?.[1].replace(/\./g,''))||0;
          const count=chests.reduce((n,x)=>n+x.n,0)+vaultCount;
          if(points!=null&&mining!=null&&mining<=4000&&points<=1000)
            watchBook.altar270={at:now,points,mining,stock,study,chests:chests.length?count:-1};
          watchBook.chests270=chests.length?count+' baú(s) na mochila':'Não foi possível conferir os baús';
          if(count>0&&watchBook.autoChest270!==false&&now>bagWindow271+120000)bagWindow271=now+55000;
          const choice=chests.find(x=>x.n>0&&!x.b.disabled&&text(x.b)==='Abrir'&&x.b.offsetWidth)||
            (vaultCount&&vault.offsetWidth&&!vault.disabled?{b:vault,label:text(vault)}:null);
          if(choice&&watchBook.autoChest270!==false&&safe&&player()&&!document.querySelector('#modal')?.offsetWidth){
            const {b,label}=choice;
            if(b!==vault&&/comprar|pagar|diamantes|chave|custo/i.test(b.closest('.ritem').textContent))return;
            if(!canRoll272()){
              watchBook.chests270=count+' baú(s) · aguardando animação da aba';
              bagDue270=now+30000;return;
            }
            pending270={at:now,key:b.dataset.k,label,orig,vault:b===vault?vaultCount:0};
            sent=true;watchBook.chests270='Aguardando prêmio · '+label;
            b.click();
          }else if(count>0)bagDue270=now+10000;
        }finally{
          if(!sent&&p.querySelector('.moc')&&player()){
            if(orig)select(orig);
            document.querySelector('.side [data-a=pclose]')?.click();
            before?.focus?.({preventScroll:true});
          }
          bagPaint270();GM_setValue(watchKey,JSON.stringify(watchBook));
        }
      }
      function finish270(){
        const job=pending270,now=Date.now();
        if(!job||!player())return;
        const box=document.querySelector('#modal #rlBox');
        if(now-job.at>30000&&box&&lastMove<=job.at&&!box.querySelector('.rl-res button[data-a=mclose]')){
          if(!canRoll272()){job.at=now;return}
        }
        if(now-job.at>30000||lastMove>job.at){
          pending270=null;bagDue270=now+120000;
          watchBook.chests270='Conferir resultado do baú';bagPaint270();return;
        }
        if(!box||(!job.vault&&box.querySelector('[data-a=bauinfo]')?.dataset.k!==job.key))return;
        const done=box.querySelector('.rl-res button[data-a=mclose]');
        if(!done){
          if(job.skip!==box&&box.querySelector('#rlSkip')?.textContent.trim()==='Pular'){
            job.skip=box;box.querySelector('#rlSkip').click();
          }
          return;
        }
        const prize=box.querySelector('.rl-res h3')?.textContent.trim();
        if(!prize||done.textContent.trim()!=='Guardar'||!done.offsetWidth)return;
        pending270=null;
        done.click();
        const p=document.querySelector('#panel');
        if(p?.querySelector('.moc [data-g=moc][data-k=baus][aria-pressed=true]')){
          if(job.orig!=='baus')p.querySelector('[data-g=moc][data-k="'+job.orig+'"]')?.click();
          document.querySelector('.side [data-a=pclose]')?.click();
        }
        watchBook.opened270=(watchBook.opened270||0)+(job.vault||1);
        watchBook.prize270=prize;watchBook.chests270='Prêmio guardado';
        bagDue270=now+10000;stamp=0;
        notice('Baú · '+prize);bagPaint270();GM_setValue(watchKey,JSON.stringify(watchBook));
      }


      function watchRead(p, cat, cur, history) {
        const text = el => el?.textContent?.trim() || '';
        const count = text(p.querySelector(history?'.hs-cnt b':'.mc-cnt')).match(/[\d.]+/);
        if(!count)return;
        const total=Number(count[0].replace(/\./g,'')), rows=[];
        const icon=p.querySelector('.mc-wal .nw img')?.src;
        const cards=p.querySelectorAll(history?'.hs-row':'.mc-card');
        if(total && !cards.length)return;
        let skipped=0;
        for(const card of cards){
          const q=s=>card.querySelector(s);
          if(history ? card.matches('.me') || [...card.querySelectorAll('.hs-who .nt')].some(n=>text(n)===account)
                     : !q('[data-a=mkbuy]') || q('[data-a=mkbuy]').disabled || text(q('.mc-sel .nt'))===account)continue;
          const tag=q(history?'.hs-p b .nw':'.mc-pr .nw'), raw=text(tag);
          const name=text(q(history?'.hs-it b':'.mc-nm'));
          const info=text(q(history?'.hs-it small':'.mc-n'));
          const qty=Number((info.match(/×\s*([\d.]+)/)?.[1]||'1').replace(/\./g,''));
          const grade=Number(info.match(/\bN(?:ota)?\s*:?\s*(\d+[,.]?\d*)/i)?.[1].replace(',','.'))||0;
          const bright=card.matches('.shine') || info.includes('✨');
          const forge=(history?info:text(q('.mc-bd'))).match(/Forja\s+[IVX]+/)?.[0]||'';
          const relic=/Relíquia/.test(text(q('.mc-bd'))) || info.includes('∞');
          const valid=cur==='brl'?tag?.matches('.brl')&&/^R\$\s*[\d.]+,\d\d$/.test(raw):
            icon && tag?.querySelector('img')?.src===icon && /^[\d.]+$/.test(raw);
          const amount=Number(raw.replace(/\D/g,''));
          if(!valid||!name||!Number.isSafeInteger(amount)||amount<=0||!(qty>0)){skipped++;continue}
          const price=history?amount/qty:amount;
          const age=history?info.split('·')[0].trim():'';
          const row={name,price,qty,grade,bright,forge,relic,age};
          if(history){
            const ids=[...card.querySelectorAll('.hs-who .nt')].map(el=>party270(text(el)));
            if(ids.length===2){row.seller=ids[0];row.buyer=ids[1]}
          }
          rows.push(row);
        }
        return {total,rows,partial:cards.length!==total||skipped>0};
      }
      function watchScan(cat,cur) {
        const p=document.querySelector('#panel'), tab=document.querySelector('.tab[data-a=tab][data-k=rmt]');
        if(!tab||!p||!clearGame())return;
        const before=document.activeElement;
        const q=s=>p.querySelector(s);
        const sub='button[data-a=sub][data-g=rm]';
        const undo=[];
        function select(selector,k){
          const current=q(selector+'.on')?.dataset.k;
          if(current===k)return true;
          const target=q(selector+'[data-k="'+k+'"]');
          if(current==null||!target||target.disabled||!player())return false;
          undo.push(()=>[...p.querySelectorAll(selector)].find(x=>x.dataset.k===current)?.click());
          target.click();
          return q(selector+'.on')?.dataset.k===k;
        }
        tab.click();
        try{
          if(!q(sub)||!['vit','prec','reg','meus'].includes(q(sub+'.on')?.dataset.k))return;
          if(!select(sub,'vit')||q('#mq')?.value?.trim())return;
          if(!select('button[data-a=rmcat]',cat)||!select('button[data-a=rmcur]',cur))return;
          const asks=watchRead(p,cat,cur,false);
          if(!asks||!select(sub,'prec'))return;
          const hf='button[data-a=hsf][data-f=';
          if(!select(hf+'v]','g')||[...p.querySelectorAll('[data-ch=hfq],[data-ch=hft],[data-ch=hfn],[data-ch=hfd]')].some(x=>x.value))return;
          if(!select(hf+'k]',cat)||!select(hf+'c]',cur))return;
          const sales=watchRead(p,cat,cur,true);
          if(sales)return {at:Date.now(),cat,cur,asks,sales};
        }finally{
          if(player()&&document.querySelector('.tab[data-k=rmt][aria-pressed=true],#panel .mc-top')){
            try{while(undo.length)undo.pop()()}
            finally{document.querySelector('.side [data-a=pclose]')?.click();before?.focus?.({preventScroll:true})}
          }
        }
      }
      function watchReport(now){
        const tips=[], summary=[];
        for(const cur of ['ouro','brl']){
          const all=Object.values(watchBook.slices).filter(x=>x.cur===cur);
          const fresh=all.filter(x=>now-x.at<1800000);
          const count=k=>fresh.reduce((n,x)=>n+x[k].rows.length,0);
          const label=cur==='ouro'?'Ouro':'Pix';
          summary.push(label+' · '+fresh.length+'/5 · '+count('asks')+' ofertas · '+count('sales')+' vendas'+
            (fresh.some(x=>x.asks.partial||x.sales.partial)?' · parcial':''));
          const money=n=>cur==='ouro'?n.toLocaleString('pt-BR')+' ouro':(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
          for(const t of state.items||[]){
            if(t.equipped||t.manualLock||t.shiny268||t.relic268||!(t.grade>=3.5||t.forge==='Forja V'))continue;
            const cat=({Arma:'arma',Picareta:'picareta',Amuleto:'amuleto'})[t.slot]||'arm';
            const s=fresh.find(x=>x.cat===cat);
            if(!s||!t.grade||!t.forge)continue;
            const similar=r=>r.name===t.name&&!r.bright&&!r.relic&&r.grade>0&&Math.abs(r.grade-t.grade)<=0.151;
            const offers=s.asks.rows.filter(r=>similar(r)&&r.forge===t.forge);
            if(!offers.length)continue;
            const deals=s.sales.rows.filter(similar).map(r=>r.price).sort((a,b)=>a-b);
            const low=Math.min(...offers.map(r=>r.price)), mid=Math.floor(deals.length/2);
            const median=deals.length?Math.round((deals[mid]+deals[deals.length-1-mid])/2):0;
            const price=Math.max(low-1,cur==='brl'?500:1);
            const usable=deals.length>=3&&!s.asks.partial&&!s.sales.partial&&price>=median*.9&&price<=median*1.2;
            tips.push({usable,line:t.name+' · N '+t.grade+' · '+t.forge+' · '+offers.length+' ofertas desde '+money(low)+
              ' · '+deals.length+' vendas por nota'+(median?' · mediana '+money(median):'')+
              (usable?' · referência '+money(price):' · revisar')});
          }
        }
        return [...summary,...[...new Set(tips.sort((a,b)=>Number(b.usable)-Number(a.usable)).map(x=>x.line))].slice(0,8)];
      }
      function watchPaint(){
        const now=Date.now(), lines=watchReport(now);
        market270(now);bagPaint270();
        const detail=shadow.querySelector('#high268');
        if(detail){
          const high=[];
          for(const cur of ['ouro','brl']){
            const candidates=[];
            for(const sample of Object.values(watchBook.slices)){
              if(sample.cur!==cur||sample.cat==='s'||now-sample.at>=1800000)continue;
              const money=n=>cur==='ouro'?n.toLocaleString('pt-BR')+' ouro':(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
              for(const r of sample.sales.rows){
                const similar=a=>a.name===r.name&&a.bright===r.bright&&a.grade&&r.grade&&Math.abs(a.grade-r.grade)<=0.151;
                const offers=sample.asks.rows.filter(similar);
                const tags=(r.bright?' ✨':'')+(r.grade?' N '+r.grade:'');
                candidates.push({price:r.price,line:r.name+tags+' · '+money(r.price)+' · '+r.age+
                  (offers.length?' · '+offers.length+' ofertas desde '+money(Math.min(...offers.map(a=>a.price))):' · sem comparação na amostra')});
              }
            }
            high.push(...candidates.sort((a,b)=>b.price-a.price).slice(0,4).map(x=>x.line));
          }
          detail.textContent=high.join('\n')||'Aguardando vendas de equipamentos.';
        }
        const box=shadow.querySelector('#watch268');
        if(box)box.textContent=lines.join('\n')+'\n'+(watchBook.last?'Última leitura '+new Date(watchBook.last).toLocaleTimeString('pt-BR'):'Aguardando leitura')+
          (lines.length===2?' · Sem peça comparável na mochila':' · Valores brutos. Confira os atributos.');
        host.dataset.radar=watchBook.trend.length?'ativo':'aguardando';
        for(const cur of ['ouro','brl']){
          const slices=Object.values(watchBook.slices).filter(x=>x.cur===cur&&now-x.at<1800000);
          host.dataset[cur+'268']=String(slices.length);
          host.dataset[cur+'Ofertas']=String(slices.reduce((n,x)=>n+x.asks.rows.length,0));
          host.dataset[cur+'Vendas']=String(slices.reduce((n,x)=>n+x.sales.rows.length,0));
        }
      }
      // O relógio só agenda a consulta. A autorização do resgate vem da tela do jogo.
      let passDue273=Date.now()+12000;
      const passDay273=t=>Math.floor((t-10800000)/86400000);
      function passPaint273(){
        const el=shadow.querySelector('#pass273'),p=watchBook.pass273;
        const enabled=watchBook.autoPass273!==false;
        host.dataset.passState=enabled?(p?.day===passDay273(Date.now())?p.status:'waiting'):'off';
        if(el)el.textContent=!enabled?'Resgate automático desligado.':host.dataset.passState==='waiting'?
          'Aguardando conferência do passe.':p.text;
      }
      function passTick273(){
        const now=Date.now(),day=passDay273(now),cfg=state.mapAdvance;
        if(now<passDue273||watchBook.autoPass273===false)return;
        passPaint273();
        const prior=watchBook.pass273;
        if(prior?.day===day&&prior.status==='done'){
          passDue273=(day+1)*86400000+10815000;return;
        }
        if(!clearGame()||backgroundStale()||now-lastMove<5000||pending270||policy.pending||policy.wait||
          sales.pending||altar.pending||state.partnerWait||ownedFormation||ai.trial||ai.upgrading||bank.trial||
          state.workshop.craftPending||state.workshop.smeltPending||cfg?.manualCamp||cfg?.pending||
          ['retreat','return'].includes(cfg?.retreatState?.phase)||mapa.inErmos260())return;
        const fight=document.querySelector('#rFight')?.textContent||'';
        if(/lutando/i.test(fight)){
          const v=mapa.vitals260();
          if(!v||now-v.at>4000||v.down||v.risk||!(v.percent>=70)||!(hudStock()>escapeStock()+4))return;
        }else if(document.querySelector('#hud .tl b')?.textContent.trim()!=='Acampamento'||!/parado/i.test(fight))return;
        const tab=document.querySelector('.tab[data-a=tab][data-k=passe]'),panel=document.querySelector('#panel');
        if(!tab?.offsetWidth||tab.disabled||!panel)return;
        // renderTabs substitui todos os botões ao abrir o passe.
        const active=()=>!!document.querySelector('.tab[data-a=tab][data-k=passe][aria-pressed=true]');
        const before=document.activeElement;
        passDue273=now+120000;
        const record=(status,text,attempt=prior?.attempt)=>{
          watchBook.pass273={day,status,text,attempt};
          GM_setValue(watchKey,JSON.stringify(watchBook));passPaint273();
        };
        try{
          tab.click();
          const head=panel.querySelector('.pbhd'),btn=head?.querySelector('.pbcta button[data-a=pbclaim]');
          if(!player()||!active()||!btn?.offsetWidth||
            head.querySelector('h2')?.textContent.trim()!=='Passe de Batalha')return;
          const label=btn.textContent.trim(),tier=head.querySelector('.pbpon')?'Premium':'Grátis';
          if(btn.disabled&&label==='Resgatado hoje'){
            record('done',tier+' · resgatado hoje. Próxima conferência após 0h de Brasília.');
            return;
          }
          const n=Number(head.querySelector('.pbpl b')?.textContent.trim().match(/^Dia (\d{1,2})\s*de 30$/)?.[1]);
          if(!n||n>30||btn.disabled||label!=='Resgatar o dia '+n||
            head.querySelector('.pbpl .ok')?.textContent.trim()!=='resgate disponível'||
            document.querySelector('#modal')?.offsetWidth||passDay273(Date.now())!==day)return;
          if(prior?.attempt&&now-prior.attempt<300000){
            passDue273=prior.attempt+300000;return;
          }
          record('pending',tier+' · dia '+n+' solicitado. Aguardando confirmação.',now);
          passDue273=now+10000;
          btn.click();
        }finally{
          if(player()&&active()&&panel.querySelector('.pbhd')){
            document.querySelector('.side [data-a=pclose]')?.click();
            before?.focus?.({preventScroll:true});
          }
        }
        return true;
      }
      // Métricas de sessão. Lacunas do Viewer e transições não são tempo parado.
      const session273={fight:0,idle:0,manual:0,gap:0,used:0,refills:0,eco:0};
      let last273=null,statsAt273=0;
      function production275(info,now){
        if(!info||now-info.at>180000||now<info.at)return 'Fornalha · aguardando leitura recente';
        const {queue,free,coal,queued,stalled}=info;
        const cap=queue.reduce((n,x)=>n+3600/x.seconds,0);
        const label='Fornalhas '+queue.length+'/'+(free+queue.length)+' · '+queued+' minérios na fila';
        if(stalled||queued>coal*2)return label+' · conferir carvão';
        if(!queue.length)return label+' · livres';
        return label+' · capacidade nominal '+Math.floor(cap)+' lingotes/h · '+
          queue.map(x=>x.metal+' ×'+x.qty).join(', ')+ ' · leitura há '+Math.floor((now-info.at)/1000)+'s';
      }
      function step273(t,a,b){
        if(!a||b.at<=a.at)return;
        const ms=b.at-a.at;
        if(ms>8000||!a.kind||a.kind!==b.kind){t.gap+=ms;return}
        t[b.kind]+=ms;
        if(a.eco&&b.eco)t.eco+=ms;
        if(a.kind!=='fight'||a.area!==b.area||!Number.isSafeInteger(a.pots)||!Number.isSafeInteger(b.pots))return;
        if(b.pots>a.pots)t.refills++;
        else t.used+=a.pots-b.pots;
      }
      const progressKey275='gigi:progresso275:'+encodeURIComponent(account);
      let progress275=[],nextProgress275=0;
      try{
        const list=JSON.parse(GM_getValue(progressKey275,'[]'));
        if(Array.isArray(list))progress275=list.slice(-119);
      }catch{}
      let spend276=0,uncertain276=false,normal276=null;
      function paid276(order){
        if(policy.lastBuy<watch255.start)return;
        if(Number.isSafeInteger(order?.paid276)&&order.paid276>0){
          spend276+=order.paid276;
          const last=bank.ledger.at(-1);
          if(last?.kind==='Poções'&&last.time===order.debitAt&&last.cost===order.paid276)last.confirmed=true;
        }
        else uncertain276=true;
      }
      function ecoRate276(text){
        const m=text?.trim().match(/^([\d.]+(?:,\d+)?)\s*(mil|mi|bi|tri)?$/);
        if(!m)return null;
        const n=Number(m[1].replace(/\./g,'').replace(',','.'))*({mil:1e3,mi:1e6,bi:1e9,tri:1e12}[m[2]]||1);
        return Number.isFinite(n)?n:null;
      }
      function cash276(at,clock,rate){
        const age=(at-watch255.start)/1000;
        if(!clock||clock.sec<90||!Number.isFinite(rate)||uncertain276||policy.pending||
          Math.abs(clock.sec-age)>clock.span+10)return null;
        return Math.round(rate-spend276*3600/age);
      }
      function recordProgress275(t,point,team,same,rates){
        const {at,area,kind,eco,pots}=point;
        if(!eco&&kind&&!backgroundStale()){
          const clock=huntClock255(document.querySelector('#cSess h4 small')?.textContent||'');
          if(clock&&Number.isFinite(latest?.gold)&&Number.isFinite(latest?.xp)){
            normal276={at,xp:latest.xp,gold:latest.gold,kills:latest.kills,blocks:latest.blocks,
              net:cash276(at,clock,latest.gold),paid:spend276,boosts:boostSignature275(),
              dps:sheetValue276(at),hero:latest.hero,mine:latest.mine,area};
          }
        }
        if(at<nextProgress275)return;
        nextProgress275=at+60000;
        const production=state.workshop.production275;
        const fresh=production&&at>=production.at&&at-production.at<180000;
        const nominal=fresh&&!production.stalled&&production.coal*2>=production.queued?
          production.queue.reduce((n,x)=>n+3600/x.seconds,0):null;
        const e=eco||kind!=='fight'?null:finances().economy;
        const reliable=same&&rates.confidence;
        const sample={
          at,start:watch255.start,area,kind,eco,pots,used:t.used,refills:t.refills,
          fight:t.fight,idle:t.idle,manual:t.manual,gap:t.gap,ecoTime:t.eco,
          hero:latest?.hero,mine:latest?.mine,
          sessionXP:eco?null:latest?.xp,sessionGold:eco?null:latest?.gold,sessionKills:eco?null:latest?.kills,sessionBlocks:eco?null:latest?.blocks,
          ermos:status260,forecast:point.forecast,paid:spend276,sessionNet:normal276?.at===at?normal276.net:null,
          lastNormal:normal276&&at-normal276.at<180000?normal276:null,
          zoneXP:same&&rates.stable?rates.xp:null,zoneNet:reliable?rates.net:null,
          recentCost:e?.ready?e.cost:null,recentSeconds:e?.seconds,
          dps:sheetValue276(at)??(team?.measured?Math.round(team.members.reduce((s,x)=>s+x.dps,0)):null),
          boosts:eco?null:boostSignature275(),pass:host.dataset.passState,
          ovens:fresh?production.queue.length+production.free:null,nominal,queued:fresh?production.queued:null
        };
        progress275=progress275.filter(x=>x?.at>at-7200000&&x.at<at).slice(-119);
        progress275.push(sample);GM_setValue(progressKey275,JSON.stringify(progress275));
      }
      function monitor273(){
        const at=Date.now();
        if(at-statsAt273<950)return;
        statsAt273=at;
        const eco=economic266(),v=eco?readEco266():null;
        const label=eco?v.fight:document.querySelector('#rFight')?.textContent;
        const area=eco?v.area:document.querySelector('#hud .tl b')?.textContent;
        const pots=eco?v.pots:hudStock();
        const fresh=!backgroundStale()&&!ultra266()&&Number.isSafeInteger(pots);
        const kind=!fresh?null:/lutando/i.test(label)?'fight':/parado/i.test(label)?
          (state.mapAdvance?.manualCamp?'manual':'idle'):null;
        const point={at,area,kind,eco,pots,forecast:v?.forecast},t=session273;
        step273(t,last273,point);last273=point;
        const el=shadow.querySelector('#progress273');
        if(at-(t.display||0)<10000)return;
        t.display=at;
        const duration=ms=>Math.floor(ms/60000)+'min '+Math.floor(ms/1000%60)+'s';
        const pct=t.fight+t.idle?Math.round(100*t.fight/(t.fight+t.idle))+'%':'em avaliação';
        const rates=state.hunt255,team=rowStats();
        const sheetDps=sheetValue276(at);
        const dps=sheetDps?fmt(sheetDps):team?.measured?fmt(Math.round(team.members.reduce((s,x)=>s+x.dps,0))):'aguardando ficha da equipe';
        const same=rates&&at>=rates.at&&at-rates.at<600000&&rates.zone&&rates.zone===latest?.zone&&
          rates.context275===JSON.stringify([latest?.hero,boostSignature275()]);
        recordProgress275(t,point,team,same,rates);
        if(!el)return;
        const xp=same&&rates.stable?'≈ '+fmt(rates.xp):'em avaliação';
        const net=same&&rates.confidence?'≈ '+fmt(rates.net):'em avaliação';
        const blocks=eco?(Number.isFinite(v.forecast.blocksMinute)?'projeção '+fmt(v.forecast.blocksMinute*60):'em avaliação'):Number.isFinite(latest?.blocks)?fmt(latest.blocks):'em avaliação';
        const cash=eco?null:cash276(at,huntClock255(document.querySelector('#cSess h4 small')?.textContent||''),latest?.gold);
        el.textContent=[
          'Caça '+duration(t.fight)+' · parada '+duration(t.idle)+' · atividade '+pct,
          'Pausa manual '+duration(t.manual)+' · sem medição '+duration(t.gap)+' · econômico '+duration(t.eco),
          'Poções consumidas (mínimo observado) '+fmt(t.used)+' · aumentos de estoque '+t.refills,
          'Última janela desta área · XP/h '+xp+' · ouro/h após poções '+net,
          'Reposições confirmadas '+fmt(spend276)+' ouro'+(cash!=null?' · sessão após compras de poções ≈ '+fmt(cash)+' ouro/h':''),
          'DPS da equipe pela ficha '+dps+' · blocos/h '+blocks,
          production275(state.workshop.production275,at)
        ].join('\n');
        host.dataset.huntSeconds=String(Math.floor(t.fight/1000));
        host.dataset.idleSeconds=String(Math.floor(t.idle/1000));
      }
      function watchCard(){
        const box=document.createElement('section');box.className='card';
        box.innerHTML='<strong>Radar de mercado · somente leitura</strong><p id="watch268" style="white-space:pre-line;line-height:1.55"></p><small>5 categorias por moeda · amostra dos últimos 30 min · vendas sem confirmação de forja</small><details><summary>Maiores vendas de equipamentos por moeda</summary><p id="high268" style="white-space:pre-line;line-height:1.5"></p></details>';
        box.insertAdjacentHTML('beforeend','<div style="white-space:pre-line;line-height:1.55"><h3>Demanda recorrente · 24 h</h3><p id="gold270"></p><h3>Pix · 7 dias observados</h3><p id="pix270"></p><details><summary>Todos os materiais em ouro</summary><p id="history270"></p></details><small id="coverage270"></small><h3>Altares · simulação</h3><p id="mining270">Aguardando mochila</p><label><input type="checkbox" id="open270"> Abrir baús gratuitos da mochila</label><p id="chests270"></p></div>');
        box.insertAdjacentHTML('beforeend','<label><input type="checkbox" id="daily273"> Resgatar o passe diário sem comprar Premium</label><p id="pass273"></p><h3>Progresso desde a abertura da Gigi</h3><p id="progress273" style="white-space:pre-line;line-height:1.55">Medindo a sessão…</p>');
        const daily=box.querySelector('#daily273');
        daily.checked=watchBook.autoPass273!==false;
        daily.onchange=()=>{
          watchBook.autoPass273=daily.checked;passDue273=0;
          GM_setValue(watchKey,JSON.stringify(watchBook));passPaint273();
        };
        queueMicrotask(passPaint273);
        const toggle=box.querySelector('#open270');
        toggle.checked=watchBook.autoChest270!==false;
        toggle.onchange=()=>{watchBook.autoChest270=toggle.checked;bagDue270=0;GM_setValue(watchKey,JSON.stringify(watchBook))};
        controls282(box);
        queueMicrotask(watchPaint);
        return box;
      }
      function watchTick(){
        const now=Date.now();
        if(now<watchDue||now-lastMove<5000||!clearGame()||backgroundStale()||policy.pending||policy.wait||
           sales.pending||altar.pending||ownedFormation||ai.trial||ai.upgrading||bank.trial||state.workshop.craftPending||
           ['retreat','return'].includes(state.mapAdvance?.retreatState?.phase)||mapa.inErmos260())return;
        if(/lutando/i.test(document.querySelector('#rFight')?.textContent||'')){
          const v=mapa.vitals260();
          if(!v||now-v.at>4000||v.down||!(v.percent>=65)||v.risk||!(hudStock()>escapeStock()+2))return;
        }
        watchDue=now+35000;
        // Revisar materiais entre as categorias de equipamentos, sem somar janelas repetidas.
        const order=[8,9,0,1,2,3,8,9,4,5,6,7];
        const pos=watchBook.pos270||0,i=order[pos],cat=watchCats[Math.floor(i/2)],cur=i%2?'brl':'ouro';
        watchBook.pos270=(pos+1)%order.length;
        const sample=watchScan(cat,cur);
        host.dataset.watchStep=cat+'-'+cur+(sample?'-ok':'-pendente');
        if(sample){
          watchBook.slices[cat+cur]=sample;
          if(cat==='s')record270(sample);
          watchBook.last=sample.at;
          // Guardar resumos por leitura, sem nomes de compradores ou vendedores.
          const top=part=>{
            const groups=new Map();
            for(const r of part.rows){
              const k=JSON.stringify([r.name,r.grade,r.bright,r.forge,r.relic]);
              const a=groups.get(k)||[k,0,r.price,0];
              a[1]++;a[2]=Math.min(a[2],r.price);a[3]+=r.price;groups.set(k,a);
            }
            return [...groups.values()];
          };
          watchBook.trend.push([sample.at,cat,cur,top(sample.asks),top(sample.sales)]);
          watchBook.trend=watchBook.trend.filter(x=>now-x[0]<604800000).slice(-360);
          while(JSON.stringify(watchBook.trend).length>550000)watchBook.trend.splice(0,20);
          GM_setValue(watchKey,JSON.stringify(watchBook));
        }
        watchPaint();
      }


      function readOffers(panel, icon, own, blocked, now = Date.now()) {
        const q = s => panel.querySelector(s);
        const text = el => el?.textContent?.trim() || '';
        const parse = s => Number(s.replace(/\D/g, ''));
        const cards = [...panel.querySelectorAll('.mc-card')];
        const count = text(q('.mc-cnt')).match(/[\d.]+/);
        if (!icon || !count || !q('[data-g=rm][data-k=vit].on')) return;
        const category = q('[data-a=rmcat].on')?.dataset.k;
        const currency = q('[data-a=rmcur].on')?.dataset.k;
        const search = q('#mq')?.value?.trim();
        let partial = (category !== '' && category !== 's') || currency !== '' || !!search ||
          parse(count[0]) !== cards.length;
        const rows = [];
        for (const card of cards) {
          const tag = card.querySelector('.mc-pr .nw');
          const btn = card.querySelector('[data-a=mkbuy]');
          const label = text(card.querySelector('.mc-n'));
          if (!btn || btn.disabled || !label.startsWith('×') || !tag || tag.matches('.usd')) continue;
          const seller = text(card.querySelector('.mc-sel .nt')) || text(card.querySelector('.mc-sel'));
          if (!seller || seller === own || blocked?.includes(seller)) continue;
          const cur = tag.matches('.brl') && /R\$/.test(text(tag)) ? 'brl' :
            tag.querySelector('img')?.src === icon ? 'ouro' : '';
          if (!cur) continue;
          const name = text(card.querySelector('.mc-nm'));
          const qty = parse(label), price = parse(text(tag));
          if (!name || !(qty > 0 && price > 0 && Number.isSafeInteger(qty * price))) { partial = true; continue; }
          rows.push({ name, cur, qty, price: price / (cur === 'brl' ? 100 : 1) });
        }
        return { at: now, rows, partial };
      }
      function archiveMarket(book) {
        if (!book || book.rows.length !== book.total || !book.total) return;
        const bucket = Math.floor(book.at / 21600000);
        const rows = groupedMarket({at:book.at,rows:book.rows.filter(x=>!x.me&&!x.ownBuy)},86400)
          .filter(g=>g.material && g.people>=2 && g.unitMedian>0)
          .slice(0,100).map(g=>[g.name,g.cur,g.unitMedian,g.qty,g.people]);
        state.marketTrend = (state.marketTrend || []).filter(t=>t.bucket<bucket && t.bucket>=bucket-28);
        state.marketTrend.push({at:book.at,bucket,rows});
      }
      function pastMarket(book) {
        const past = new Map();
        const day = 86400000;
        let best;
        for (const t of state.marketTrend || []) {
          const gap = book.at - t.at;
          if (gap < day || gap > day + 21600000 || (best && best.at >= t.at)) continue;
          best = t;
        }
        if (best) for (const [name,cur,price] of best.rows) past.set(cur + '|' + name,price);
        return past;
      }
      function profitBudget(){
        const b = finances();
        return Math.max(0,Math.floor(Math.min(b.available,b.gold-b.reserve-healingBuffer(),b.income/100)));
      }
      // Só compara materiais conhecidos. Preços internos em ouro inteiro ou centavos de real.
      function marketInsights(book, offers, opts = {}) {
        const recipes = { Cobre: 3, Ferro: 4, Ouro: 6, Diamante: 9, Esmeralda: 13, Obsidiana: 18,
          Ametista: 25, Rubi: 34, Abissal: 45, Celestial: 60, Primordial: 80 };
        const now = opts.now ?? Date.now(), source = Array.isArray(book?.rows) ? book.rows : [];
        const elapsed = (now - book?.at) / 1000;
        const stale = !Number.isFinite(elapsed) || elapsed < 0 || elapsed > 900;
        const incomplete = book?.total !== source.length;
        const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format;
        const reais = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
        const rows = [], sales = new Map(), asks = new Map();
        const materials = new Set(['Carvão']);
        for (const metal of Object.keys(recipes)) {
          materials.add('Minério de ' + metal);
          materials.add('Lingote de ' + metal);
        }
        const valid = x => x && !x.me && !x.ownBuy && !x.mine && !x.disabled && materials.has(x.name) &&
          (!x.grade || /^×/.test(x.grade)) && (x.cur === 'ouro' || x.cur === 'brl') &&
          Number.isSafeInteger(x.qty) && x.qty > 0;
        const units = (v, scale) => {
          const u = Math.round(v * scale);
          return Number.isFinite(v) && Number.isSafeInteger(u) && u > 0 && Math.abs(v * scale - u) < 1e-6 ? u : 0;
        };
        function add(map, x, price, extra) {
          const key = x.cur + x.name;
          if (!map.has(key)) map.set(key, []);
          map.get(key).push({ price, qty: x.qty, ...extra });
        }
        for (const x of Array.isArray(offers) ? offers : []) {
          if (!valid(x)) continue;
          const price = units(x.price, x.cur === 'ouro' ? 1 : 100);
          if (price) add(asks, x, price);
        }
        for (const x of source) {
          if (!valid(x) || !Number.isFinite(x.age) || x.age < 0) continue;
          if (x.time && !/\d+\s*(?:d|h|min|s)/.test(x.time)) continue;
          const age = x.age + Math.max(0, elapsed);
          const total = units(x.value, x.cur === 'ouro' ? 1 : 100);
          if (age < 86400 && total && total % x.qty === 0)
            add(sales, x, total / x.qty, { age, buyer: x.buyer > 0 ? x.buyer : 0 });
        }
        for (const map of [asks, sales])
          for (const entries of map.values()) entries.sort((a,b) => a.price - b.price);
      
        for (const cur of ['ouro', 'brl']) {
          const brl = cur === 'brl', scale = brl ? 100 : 1;
          const money = n => brl ? 'R$ ' + reais(n / 100) : fmt(n) + ' ouro';
          const fee = opts[cur] ?? (brl ? 10 : 15);
          const pix = brl && Number.isFinite(opts.pix) && opts.pix >= 0 && opts.pix <= 89 ? opts.pix : null;
          if (!Number.isFinite(fee) || fee < 0 || fee >= 100) continue;
          const min = brl ? units(opts.minPix, 100) || 500 : 1;
          const max = brl ? units(opts.maxPix, 100) || Infinity : Infinity;
          const within = n => Number.isSafeInteger(n) && n >= min && n <= max;
          const cut = gross => brl ? Math.round(gross * fee / 100) : Math.ceil(gross * fee / 100);
          const tariff = gross => brl && pix != null ? Math.round(gross * pix / 100) : 0;
          const fuel = [...(asks.get(cur + 'Carvão') || [])];
          if (!brl) {
            fuel.push({ price: 8, qty: 9999, npc: true });
            fuel.sort((a,b) => a.price - b.price);
          }
          for (const [metal, seconds] of Object.entries(recipes)) {
            const name = 'Lingote de ' + metal;
            const bars = asks.get(cur + name) || [], ore = asks.get(cur + 'Minério de ' + metal) || [];
            const sold = sales.get(cur + name) || [];
            if (!bars.length && !ore.length && !sold.length) continue;
            const label = metal + (brl ? ' · R$' : ' · Ouro');
            const count = list => list.reduce((n, x) => n + x.qty, 0);
            const volume = count(sold);
            const pending = reason => rows.push({ name, cur, eligible: false, reason, volume, summary: label + ' · ' + reason,
              detail: fmt(volume) + ' un. vendidas em 24 h · ' + (bars.length ? 'Anúncio a ' + money(bars[0].price) : 'Sem anúncio de lingote') });
            if (!sold.length) { pending('Sem vendas em 24 h'); continue; }
            if (!ore.length || !fuel.length) { pending(!ore.length ? 'Falta anúncio de minério' : 'Falta carvão em reais'); continue; }
            // Limitar pela mediana inferior por venda e por unidade evita depender de um único lote caro.
            let acc = 0;
            const median = sold.find(x => (acc += x.qty) * 2 >= volume).price;
            const ask = bars[0]?.price;
            const price = Math.min(median, sold[(sold.length - 1) >> 1].price, ask ?? Infinity);
            const near = sold.filter(x => x.price >= price && x.price <= price * 2);
            const demand = count(near), ahead = count(bars.filter(x => x.price <= price));
            const people = new Map();
            let last = Infinity, largest = 0;
            for (const x of near) {
              last = Math.min(last, x.age);
              const n = (people.get(x.buyer) || 0) + x.qty;
              people.set(x.buyer, n);
              largest = Math.max(largest, n);
            }
            const buyers = people.size - Number(people.has(0));
            const share = demand ? largest / demand : 0;
            // Lote pequeno, até 10% do volume próximo ao preço. Compra de cada insumo em uma única oferta.
            const cap = Math.min(100, Math.max(1, Math.floor(demand / 10)), opts.lot ?? 100);
            let best = null, unaffordable = false;
            for (let qty = 1; qty <= cap; qty++) {
              const coal = Math.ceil(qty / 2), gross = price * qty;
              if (!within(gross)) continue;
              const a = ore.find(x => x.qty >= qty && within(x.price * qty));
              const b = fuel.find(x => x.qty >= coal && within(x.price * coal));
              if (!a || !b) continue;
              const cost = a.price * qty + b.price * coal;
              if (!Number.isSafeInteger(cost)) continue;
              if (!brl && opts.available != null && !(cost <= opts.available)) { unaffordable = true; continue; }
              const tax = cut(gross), pixFee = tariff(gross);
              const net = gross - tax - pixFee, profit = net - cost;
              if (!best || profit > best.profit)
                best = { qty, coal, gross, tax, pixFee, cost, net, profit, orePrice: a.price, coalPrice: b.price, npc: !!b.npc };
            }
            if (!best) {
              pending(unaffordable ? 'Saldo livre insuficiente' : brl ? 'Lote fora dos limites do Pix' : 'Sem lote disponível');
              continue;
            }
            const { qty, coal, gross, tax, pixFee, cost, net, profit, orePrice, coalPrice, npc } = best;
            const margin = profit / gross * 100;
            const splitProfit = qty * (price - cut(price)) - cost;
            const reason = stale ? 'Histórico desatualizado' : incomplete ? 'Histórico parcial' :
              opts.partial ? 'Vitrine parcial' : !ask ? 'Sem anúncio de lingote' :
              brl && pix == null ? 'Tarifa Pix desconhecida' : profit <= 0 ? 'Sem lucro' :
              !brl && splitProfit <= 0 ? 'Risco em vendas separadas' :
              people.has(0) ? 'Comprador não identificado' : buyers < 2 ? 'Poucos compradores' : share > 0.7 ? 'Demanda concentrada' :
              last > 21600 ? 'Última venda há mais de 6 h' :
              ahead >= demand ? 'Muita oferta no mesmo preço' :
              brl && (!opts.minPix || !opts.maxPix) ? 'Confira os limites Pix' : '';
            const eligible = !reason;
            const prefix = profit > 0 ? '+' : '';
            const summary = qty + '× ' + metal + ' · ' + prefix + money(profit) +
              (brl && pix == null ? ' antes do Pix' : '') + ' (' + fmt(margin) + '%)' + (reason ? ' · ' + reason : '');
            const floor = brl ? null : Math.ceil(cost * 100 / ((100 - fee) * qty));
            const detail = qty + (qty === 1 ? ' minério × ' : ' minérios × ') + money(orePrice) + ' + ' + coal + ' carvão × ' + money(coalPrice) +
              (npc ? ' (NPC)' : '') + ' = ' + money(cost) + ' · ' + fmt(qty * seconds) + ' s de forno' +
              ' · Venda a ' + money(price) + '/un. · Comissão ' + money(tax) + (brl && pix != null ? ' · Pix ' + money(pixFee) : '') +
              ' · Recebe ' + money(net) + (brl && pix == null ? ' antes do Pix' : '') +
              (brl ? '' : ' · Para cobrir o custo, ' + money(floor) + '/un.') +
              ' · Em 24 h, ' + fmt(volume) + ' un. vendidas, ' + fmt(demand) + ' perto do preço, ' + buyers + ' compradores' +
              (buyers && !people.has(0) ? ' (maior ' + fmt(share * 100) + '%)' : '') + ' · ' + fmt(ahead) + ' un. anunciadas até esse preço';
            rows.push({ name, cur, eligible, reason, summary, detail, volume, demand, buyers, share, ahead, margin,
              floor, ask: ask == null ? null : ask / scale, price: price / scale, qty, seconds: qty * seconds,
              net: net / scale, profit: profit / scale, cost: cost / scale, tax: tax / scale, pixFee: brl && pix == null ? null : pixFee / scale });
          }
        }
        rows.sort((a,b) => Number(b.eligible) - Number(a.eligible) ||
          Number(b.profit != null) - Number(a.profit != null) ||
          (a.cur === b.cur ? (b.profit ?? 0) - (a.profit ?? 0) : a.cur === 'ouro' ? -1 : 1));
        const n = rows.filter(x => x.eligible).length;
        const summary = !source.length ? 'Aguardando histórico de vendas' : stale ? 'Atualize o histórico de vendas' :
          n ? n === 1 ? '1 lote com margem estimada' : n + ' lotes com margem estimada' : 'Nenhum lote com margem confiável';
        const note = 'Simulação de uma venda por lote, sem garantia de comprador. Só lingotes livres podem ser anunciados. Automação de ferro em ouro configurada à parte.';
        return { summary, rows, note };
      }
      function createRealView({ state, save, signal }) {
        // Preços em centavos ou ouro inteiro. Nunca mistura equipamentos com materiais.
        const pref = (state.realView ??= {}),
          cache = new Map(),
          owned = new Set();
        const money = (c) =>
          (c / 100).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            maximumFractionDigits: Math.abs(c) < 1 && c !== 0 ? 6 : 2,
          });
        const fmt = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 }),
          gold = (n) => fmt(n) + ' ouro';
        const txt = (n) => n?.textContent.trim() || '',
          one = (p, s) => p?.querySelector(s);
        const int = (s) => Number(String(s).replace(/\D/g, ''));
        const median = (xs) => {
          const a = xs.slice().sort((x, y) => x - y),
            i = a.length >> 1;
          return a.length % 2 ? a[i] : (a[i - 1] + a[i]) / 2;
        };
        const opts = { brl: 10, ouro: 15, daily: 1000 };
        function quote(data) {
          // Não usar preços pedidos, lotes próprios ou uma única contraparte como câmbio.
          const h = state.globalBook, age = Date.now() - h?.at;
          const trusted = h && age >= 0 && age < 900000 && h.total === h.rows?.length;
          const groups = new Map();
          if (trusted) {
            for (const g of groupedMarket({at:h.at,rows:h.rows.filter(x=>!x.me&&!x.ownBuy&&!x.grade)},86400)) {
              if (!g.material || !['ouro','brl'].includes(g.cur) || g.people < 2 || g.big > g.qty * .7) continue;
              if (!groups.has(g.name)) groups.set(g.name,{});
              groups.get(g.name)[g.cur] = g.unitMedian;
            }
          }
          const sales=[];
          for(const [name,g] of groups) if(g.ouro>0 && g.brl>0)
            sales.push({name,rate:100*g.brl/g.ouro});
          const mid = sales.length ? median(sales.map(x=>x.rate)) : 0;
          const stable = sales.filter(x=>x.rate>=mid*.65 && x.rate<=mid*1.35);
          if (stable.length >= 2 && Math.max(...stable.map(x=>x.rate)) <= 1.6*Math.min(...stable.map(x=>x.rate)))
            return {kind:'vendas', rate:median(stable.map(x=>x.rate)), pairs:stable};
          if (sales.length) return {kind:'vendas',rate:0,pairs:sales};
          const asks = new Map();
          for(const x of data) if (x.kind === 'ofertas' && x.price>0) {
            if (!asks.has(x.name)) asks.set(x.name,{});
            const a=asks.get(x.name);
            a[x.cur]=Math.min(x.price,a[x.cur]??Infinity);
          }
          const pairs=[];
          for(const [name,a] of asks) if(a.ouro&&a.brl) pairs.push({name,rate:a.brl/a.ouro});
          return {kind:'ofertas',rate:0,pairs};
        }
        function sale(cur, total, pix) {
          const fee =
            cur === 'ouro' ? Math.ceil(total * (opts.ouro / 100)) : Math.round((total * opts.brl) / 100);
          const tariff = cur === 'brl' && pix != null ? Math.round((total * pix) / 100) : 0;
          return { fee, tariff, net: total - fee - tariff };
        }
        function targetPrice(cur, qty, cost, margin, pix) {
          // Preço unitário para uma venda única do lote inteiro.
          if (!(cost > 0 && qty > 0 && margin >= 0 && margin < 100)) return null;
          const enough = (p) => sale(cur, p * qty, pix).net + 1e-8 >= cost + p * qty * (margin / 100);
          let lo = 1,
            hi = 1;
          while (hi * qty < 1e14 && !enough(hi)) hi *= 2;
          if (hi * qty >= 1e14 || !enough(hi)) return null;
          while (lo < hi) {
            const mid = Math.floor((lo + hi) / 2);
            if (enough(mid)) hi = mid;
            else lo = mid + 1;
          }
          return lo;
        }
        let panel,
          bar,
          ui,
          observer,
          scheduled,
          opened = false;
        const field = k => one(ui,'#'+k);
        function currency(el, icon) {
          if (!el || el.matches('.usd')) return null;
          if (el.matches('.brl') && /R\$/.test(txt(el))) return 'brl';
          return icon && one(el, 'img')?.src === icon ? 'ouro' : null;
        }
        function collect(icon) {
          const rows = [],
            samples = new Map(),
            now = Date.now();
          for (const node of panel.querySelectorAll('.mc-card,.hs-row,.my-card')) {
            const hist = node.matches('.hs-row'),
              mine = node.matches('.my-card');
            const place = one(node, hist ? '.hs-p' : mine ? '.my-pr' : '.mc-pr');
            const tag = one(place, hist || mine ? 'b .nw' : '.nw'),
              cur = currency(tag, icon);
            if (!cur) continue;
            const label = txt(one(node, hist ? '.hs-it small' : '.mc-n'));
            const qty = int(label.match(/×\s*([\d.,\s]+)/)?.[1] || 1) || 1;
            const total = int(txt(tag)) * (hist ? 1 : qty);
            if (!Number.isSafeInteger(total) || total <= 0) continue;
            rows.push({ place, cur, total, qty, hist, mine,lid:node.dataset.lid,priceText:txt(tag),badge:label });
            if (mine || (!hist && (!label.startsWith('×') || !one(node, '[data-a="mkbuy"]:not(:disabled)'))))
              continue;
            if (
              hist &&
              (node.matches('.me') ||
                (/(\d+)d/.test(label) && Number(label.match(/(\d+)d/)[1]) >= 7) ||
                (qty === 1 && !one(panel, '[data-a="hsf"].on[data-f="k"][data-k="s"]')))
            )
              continue;
            const name = txt(one(node, hist ? '.hs-it b' : '.mc-nm'));
            if (!name) continue;
            const kind = hist ? 'vendas' : 'ofertas',
              key = JSON.stringify([kind, name, cur]);
            if (!samples.has(key)) samples.set(key, { name, cur, kind, at: now, prices: [] });
            samples.get(key).prices.push(total / qty);
          }
          // Uma leitura por material/moeda/fonte. Reler a tela não multiplica vendas.
          const active = one(panel, '[data-a="sub"][data-g="rm"].on')?.dataset.k;
          if (
            active === 'vit' &&
            !one(panel, '#mq')?.value &&
            !one(panel, '[data-a="rmcat"].on')?.dataset.k &&
            !one(panel, '[data-a="rmcur"].on')?.dataset.k &&
            int(txt(one(panel, '.mc-cnt'))) <= 80
          )
            for (const [key, s] of cache) if (s.kind === 'ofertas') cache.delete(key);
          for (const [key, s] of samples) cache.set(key, s);
          for (const [key, s] of cache) if (now - s.at > 15 * 60e3) cache.delete(key);
          while (cache.size > 500) cache.delete(cache.keys().next().value);
          return {
            rows,
            ref: quote(Array.from(cache.values()).flatMap((s) => s.prices.map((price) => ({ ...s, price })))),
          };
        }
        function mount(tabs) {
          if(bar){if(tabs.nextElementSibling!==bar)tabs.after(bar);return}
          bar?.remove();
          bar = document.createElement('div');
          bar.dataset.gigiReal = '1';
          ui = bar.attachShadow({ mode: 'open' });
          ui.innerHTML = `
            <style>
            :host{display:block;margin:8px 0;background:#29241e;color:#fff;border:2px solid #090805;box-shadow:inset 0 0 0 2px #685b48;font:16px/1.4 CIDig,system-ui,sans-serif;padding:10px}
            summary{cursor:pointer;color:#ffdc80;font-weight:bold}small,p,label{color:#e0d7c9;font-size:14px}p{margin:6px 0}
            .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr));gap:7px}
            input,select{width:100%;box-sizing:border-box;background:#171410;border:2px solid #655948;color:white;line-height:1.4;font-family:inherit;font-size:17px;padding:5px}
            #net{font-size:17px;color:#b9ec90;font-weight:700}#calc{margin-top:6px}#note{color:#ffdb84}div[hidden]{display:none}
            </style>
            <details><summary id="headline"></summary><p id="evidence"></p>
            <p id="fees"></p>
            </details><div id="calc"><div id="net"></div><div id="profit"></div><div id="goal"></div><div id="note"></div></div><style>
          #foundry{font:16px/1.4 system-ui,sans-serif;font-variant-numeric:tabular-nums}
          #foundry [data-tone=green]{--tone:#99eb83}
          #foundry [data-tone=yellow]{--tone:#ffdf67}
          #foundry [data-tone=orange]{--tone:#ffab58}
          #foundry [data-tone=red]{--tone:#ff8580}
          #foundryHead,.fundBadge,.fundMore strong{color:var(--tone,#ffdf67)}
          #foundryRows{max-height:290px;overflow:auto;container-type:inline-size;margin-top:6px}
          .fundLimit,.fundLabels{color:#e0d5c3;font-size:14px;padding:4px 0}
          .fundLine{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(115px,.9fr);gap:8px;align-items:center}
          .fundLine>*{overflow-wrap:anywhere}
          .fundLine>*:nth-child(2){text-align:right}
          .fundLine>*:last-child{justify-self:end}
          .fundRow{border-top:1px solid #574b3f}
          .fundRow summary{padding:7px 0;color:#fff;font-weight:600}
          .fundRow summary:hover,.fundRow summary:focus-visible{background:#3a322a}
          .fundName:before{content:'▸ ';color:#e4c99e}
          .fundRow[open] .fundName:before{content:'▾ '}
          .fundBadge{font-size:14px;padding:2px 6px;background:#1a1612;border-left:3px solid currentColor}
          [data-tone=red] .fundProfit,[data-tone=green] .fundProfit{color:var(--tone)}
          .fundMore{color:#e2dacd;font-size:14px;line-height:1.55;padding:3px 10px 10px}
          .fundMore>div:first-of-type{font-size:15px;color:white}
          @container(max-width:420px){.fundLabels{display:none}.fundLine:not(.fundLabels){grid-template-columns:1fr auto;gap:2px}.fundProfit{grid-row:2;grid-column:1;text-align:left!important}.fundBadge{grid-column:2;grid-row:1/3}}
          </style><details id="foundry" style="border-top:1px solid #615447;margin-top:6px;padding-top:6px"><summary id="foundryHead">Fundição</summary><div id="foundryRows"></div></details>`;
          const fold = one(ui,'details');
          fold.open = opened;
          fold.ontoggle = () => { opened = fold.open; };
          const foundry = field('foundry');
          foundry.open = !!pref.foundryOpen;
          foundry.ontoggle = () => {
            if (!!pref.foundryOpen === foundry.open) return;
            pref.foundryOpen = foundry.open;
            save();
          };
          tabs.after(bar);
        }
      
        let live;
        // Estimativa de reposição sem catalisador. O bônus individual não aparece na vitrine.
        const tiers='Madeira Pedra Cobre Ferro Ouro Diamante Esmeralda Obsidiana Ametista Rubi Abissal Celestial Primordial'.split(' ');
        const parts={Espada:[2,1,1.5,.45],Machado:[3,2,2,.3],Maça:[4,1,1.5,.45],Lança:[2,3,1.5,.45],Arco:[1,4,1.75,.38],Grimório:[2,3,1.6,.42],Picareta:[3,2],Capacete:[5,0],Peitoral:[8,0],Calças:[7,0],Botas:[4,0],Amuleto:[3,0]};
        const priceMemo=new Map();
        function* replacementOdds(tier,crit,ivCrit,n,q,minF){
          const key=[tier,crit,ivCrit,n,q,minF].join('/');
          if(priceMemo.has(key))return priceMemo.get(key);
          const weights=[8,10,38,18,9,9,5.5,2,0,.38,.12];
          const mean=p=>weights.reduce((v,w,i)=>v+w*(i===10?1.8**p:(((9+i)/10)**(p+1)-((8+i)/10)**(p+1))*10/(p+1)),0);
          const d=[31,33.98077,36.45529,82.07692,62.84835,103.3751,114.61572,157.10209,294.98265,219.49091,355.11112,550.09751,504.68527][tier];
          const attack=([20,30,45,65,80,110,145,190,250,330,430,560,730][tier]+33)*mean(.8)/mean(.4);
          const norm=v=>(v-16.5)/15.5;
          const speed=(y,z)=>(1+.078*norm(y))*(1+(.05+.1*z/32)*(crit-1+ivCrit*norm(z)));
          function anchor(v,quality,f){
            const a=attack*f*(1+.063*norm(v))*quality**.4;
            return a*a/(a+d)*speed(v,v);
          }
          const low=anchor(1,.8,1),mid=anchor(23,1.526,1),high=anchor(32,1.8,2);
          const target=n<3.5?low*(mid/low)**(n/3.5):mid*(high/mid)**((n-3.5)/2.874);
          const tail=new Float64Array(1802);
          weights.forEach((w,i)=>{
            const p=w*(i<5?1+17*.175/83:.825)/100;
            if(i===10)tail[1800]+=p;
            else for(let j=0;j<=100;j++)tail[800+i*100+j]+=p*(j===0||j===100?.005:.01);
          });
          for(let i=1799;i>=0;i--)tail[i]+=tail[i+1];
          const gradeOdds=[1-.25505*.825,.165,.04125,.004125,.00004125];
          const minQ=Math.max(800,Math.round(q*1000)-5);
          let success=0;
          for(let j=minF-1;j<5;j++){
            let rejectable=0,above=0,below=0;
            const base=attack*[1,1.05,1.1,1.25,2][j];
            for(let y=1;y<=32;y++)for(let z=1;z<=32;z++){
              if(z===1&&y%4===1)yield;
              const factor=speed(y,z);
              const need=v=>{const t=v/factor;return (t+Math.sqrt(t*t+4*t*d))/(2*base)};
              const a=need(mid),b=need(target);
              for(let x=1;x<=32;x++){
                const k=1+.063*norm(x);
                const u=a/k,v=b/k;
                const boundary=Math.min(1801,Math.ceil(1000*u*u*Math.sqrt(u)-1e-8));
                const level=Math.min(1801,Math.max(minQ,Math.ceil(1000*v*v*Math.sqrt(v)-1e-8)));
                const rare=tail[Math.max(boundary,level)];
                rejectable+=tail[boundary];above+=rare;below+=tail[level]-rare;
              }
            }
            const reject=j===4?0:.961*rejectable/32768;
            const repeats=(1-reject**60)/(1-reject);
            success+=gradeOdds[j]*(below*(repeats+reject**60)+above*((j===4?1:.039)*repeats+reject**60))/32768;
          }
          const attempts=1.17077283654/(success*(1-1/24000));
          if(priceMemo.size>=800)priceMemo.clear();
          priceMemo.set(key,attempts);
          return attempts;
        }
        let bookRef,priceAt=0,unitPrices=new Map();
        const queue=new Map(),finished=new Map();
        let frame=0,lastPaint=0;
        function writePrice(chip,line,title,value){
          const label=[line,value[0]].filter(Boolean).join('\n'),info=title+'\n'+value[1];
          if(chip.textContent!==label)chip.textContent=label;
          if(chip.title!==info)chip.title=info;
        }
        function drain(){
          frame=0;
          if(signal.aborted||!panel?.querySelector('.mc-card')){queue.clear();return}
          const end=performance.now()+3;
          while(queue.size&&performance.now()<end){
            const [key,j]=queue.entries().next().value;
            let r;
            try{r=j.iterator.next()}catch(e){queue.delete(key);guarded('Custo da forja',()=>{throw e});continue}
            if(!r.done)continue;
            queue.delete(key);
            if(finished.size>=400)finished.clear();
            finished.set(key,r.value);
            for(const chip of j.chips)if(chip.isConnected&&chip.dataset.gigiKey===key)writePrice(chip,j.line,j.title,r.value);
          }
          if(queue.size)frame=setTimeout(drain,8);
        }
        function materialPrice(name){
          const h=state.globalBook;
          if(h?.rows&&Date.now()-h.at<3600000){
            if(h!==bookRef||Date.now()-priceAt>60000){
              bookRef=h;priceAt=Date.now();
              unitPrices=new Map(groupedMarket(h,86400).filter(x=>x.cur==='ouro'&&x.material).map(x=>[x.name,x]));
            }
            const group=unitPrices.get(name);
            if(group?.unitMedian>0)return {price:group.unitMedian,source:'vendas 24 h'};
          }
          const bids=cache.get(JSON.stringify(['ofertas',name,'ouro']));
          if(bids?.prices.length)return {price:Math.min(...bids.prices),source:'oferta'};
          return null;
        }
        function* craftLabel(card,ask){
          const name=txt(one(card,'.mc-nm'));
          const [kind,metal]=name.split(' de '),part=Object.hasOwn(parts,kind)&&parts[kind];
          const i=metal==='Couro'?0:tiers.indexOf(metal);
          if(!part||i<0||name!==kind+' de '+metal)return ['Receita não identificada',''];
          const lv=[1,5,15,40,80,200,500,1000,2500,6000,15000,40000,100000][i];
          const fee=Math.round(Math.round(15*(lv+4)**1.05)*10*(i===12?.60:i===11?.85:1));
          const inputs=new Map([[i>1?'Lingote de '+metal:metal==='Madeira'?'Tábua':metal,part[0]]]);
          if(part[1])inputs.set('Tábua',(inputs.get('Tábua')||0)+part[1]);
          let cost=fee,missing=[];
          const detail=['Por tentativa · '+gold(fee)];
          for(const [mat,count] of inputs){
            const r=materialPrice(mat);
            if(r)cost+=r.price*count;else missing.push(mat);
            detail.push(count+' × '+mat+(r?' · '+gold(r.price)+'/un. ('+r.source+')':' · sem preço'));
          }
          const label=txt(one(card,'.mc-n')),tags=txt(one(card,'.mc-bd'));
          const n=Number(label.match(/^N\s*(\d+(?:[,.]\d+)?)/)?.[1]?.replace(',','.'));
          const q=Number(tags.match(/Q\s*(\d+[,.]\d+)/)?.[1]?.replace(',','.'));
          const f=['','I','II','III','IV','V'].indexOf(tags.match(/Forja\s*([IV]+)/)?.[1]);
          const compact=v=>v.toLocaleString('pt-BR',{notation:'compact',maximumFractionDigits:2});
          if(!part[2]||!(n>=0&&n<=6.37&&q>=.8&&q<=1.8&&f>0)||/Brilhante|Relíquia/.test(tags)||card.matches('.shine'))
            return ['Tentativa '+(missing.length?'≥ ':'≈ ')+compact(cost)+' ouro\nChance desconhecida',detail.join('\n')];
          const tries=yield* replacementOdds(i,part[2],part[3],n,q,f),avg=cost*tries;
          if(!Number.isFinite(avg))return ['Sem estimativa confiável',detail.join('\n')];
          detail.push('Mesmo tipo e material. Nota, Q exibida e Forja iguais ou maiores.',
            'Média de '+fmt(Math.round(tries))+' tentativas, com quebras. Sem bônus ou catalisador.',
            'Sem exigir IVs idênticos. Sem refino, encantamento ou revenda das sobras.',
            (missing.length?'Falta preço de '+missing.join(', '):'Custo médio bruto · '+gold(Math.round(avg))));
          const cmp=missing.length?'Falta preço de '+missing.join(', '):ask>0?(ask<avg?'Preço menor que o custo de forjar':ask>avg?'Preço maior que o custo de forjar':'Preço igual ao custo de forjar'):'';
          return ['Forjar similar '+(missing.length?'≥ ':'≈ ')+compact(avg)+' ouro\n'+(cmp||'~'+compact(tries)+' tentativas'),detail.join('\n')];
        }

        let lastRadar = '', seenOffers, radarMarkup;
        function showRadar(pix) {
          const now = Date.now(), book = state.globalBook, saved = state.marketOffers;
          const fresh = sample => sample?.at <= now && now - sample.at <= 900000;
          const sample = fresh(seenOffers) && !seenOffers.partial ? seenOffers :
            fresh(saved) && !saved.partial ? saved : fresh(seenOffers) ? seenOffers : fresh(saved) ? saved : null;
          const available = profitBudget();
          const key = [book?.at, sample?.at,!!sample, available, opts.ouro, opts.brl, pix, Math.floor(now / 60000)].join('/');
          if (key === lastRadar) return;
          const box = field('foundry');
          if (!box) return;
          lastRadar = key;
          const result = marketInsights(book, sample?.rows, {...opts, now, pix, available, partial:!!sample?.partial});
          const mark = JSON.stringify([available, result, !!sample, sample?.partial]);
          if (mark === radarMarkup) return;
          radarMarkup = mark;
          drawFoundry(result,book,sample,available);
        }
        function drawFoundry(result, book, sample, available) {
          const rows = result.rows;
          const labels = { green:'Vale a pena', red:'Prejuízo', orange:'Arriscado', yellow:'Faltam dados' };
          const color = x => {
            if (x.profit < 0) return 'red';
            if (x.eligible && x.profit > 0) return 'green';
            if (/Saldo livre|concentrada|Poucos compradores|Muita oferta|Risco em|Última venda|Sem lucro/.test(x.reason)) return 'orange';
            return 'yellow';
          };
          const amount = (n,c) => c==='brl' ? money(Math.round(n*100)) : gold(n);
          const item = x => (x.qty ? x.qty+'× ' : '') + x.name.replace(/^Lingote de /,'');
          const profit = x => x.profit==null ? '—' :
            (x.profit>0?'+':'') + amount(x.profit,x.cur) + (x.cur==='brl' && x.pixFee==null?' antes do Pix':'');
          const best = rows.find(x=>color(x)==='green');
          const complete = book?.rows?.length>0 && book.rows.length===book.total;
          let tone='yellow', message='Aguarde mais dados';
          if (!sample) message='Aguardando preços';
          else if (!complete) message='Espere · faltam dados de vendas';
          else if (sample.partial) message='Espere · faltam preços';
          else if (best) {
            tone='green';
            message=item(best)+' · lucro estimado '+profit(best);
          } else if (rows.length && rows.every(x=>color(x)==='red')) {
            tone='red';message='Não fabrique · prejuízo estimado';
          } else if (rows.some(x=>x.reason==='Saldo livre insuficiente') && !rows.some(x=>x.profit>0)) {
            tone='orange';message='Saldo livre insuficiente';
          } else if (rows.some(x=>color(x)==='orange')) {
            tone='orange';message='Melhor esperar · risco alto';
          }
          const head=field('foundryHead'), pane=field('foundryRows'), top=pane.scrollTop;
          head.dataset.tone=tone;
          head.textContent='Fundição · '+message;head.title='Ver detalhes';
          const expanded=new Set([...pane.querySelectorAll('details[open]')].map(d=>d.dataset.key));
          const frag=document.createDocumentFragment();
          function add(parent,tag,text,cls){
            const el=document.createElement(tag);
            if(cls)el.className=cls;
            if(text)el.textContent=text;
            parent.append(el);
            return el;
          }
          add(frag,'div','Disponível para fabricar · '+gold(available),'fundLimit');
          if (!sample) add(frag,'div','Preços pendentes · sem recomendação de compra.','fundLimit');
          {
            const title=add(frag,'div','','fundLine fundLabels');
            for(const v of ['Metal','Lucro estimado','Decisão'])add(title,'span',v);
            const visible = [...(sample?rows:[]),...tiers.slice(2).filter(m=>!sample||!rows.some(x=>x.name==='Lingote de '+m)).map(m=>({name:'Lingote de '+m,cur:'ouro',reason:'Aguardando preços atuais'}))];
            for (const x of visible) {
              const row=add(frag,'details','','fundRow');
              row.dataset.key=x.cur+'|'+x.name;
              row.open=expanded.has(row.dataset.key);
              const line=add(row,'summary','','fundLine');
              const tone=color(x);
              line.dataset.tone=tone;
              line.title='Ver detalhes';add(line,'span',item(x)+(x.cur==='brl'?' (R$)':''),'fundName');
              add(line,'span',profit(x),'fundProfit');
              const reason=x.reason==='Saldo livre insuficiente'?'Sem saldo':x.profit===0?'Sem lucro':labels[tone];
              add(line,'span',reason,'fundBadge');
              const more=add(row,'div','','fundMore');more.dataset.tone=tone;
              if(x.reason) add(more,'strong',x.reason);
              if (x.qty) add(more,'div','Custo '+amount(x.cost,x.cur)+' · Recebe '+amount(x.net,x.cur)+(x.cur==='brl'&&x.pixFee==null?' antes do Pix':''));
              add(more,'div',x.detail);
            }
          }
          pane.replaceChildren(frag);
          pane.scrollTop=top;
        }
        function paint() {
          if (!live || signal?.aborted) return;
          const { rows, ref } = live,
            rate = ref.rate,
            pix = null;
          guarded('Fundição no RMT',()=>showRadar(pix));
          const val = (c, n) => (c === 'ouro' ? gold(n) : money(n));
          const as = (c, n) =>
            c === 'ouro'
              ? gold(n) + (rate ? ' ≈ ' + money(n * rate) : '')
              : money(n) + (rate ? ' ≈ ' + gold(Math.round(n / rate)) : '');
          const out = (id, s) => {
            if (field(id).textContent !== s) field(id).textContent = s;
          };
          out('headline',rate ? 'Gigi · 1 milhão de ouro ≈ '+money(1e6*rate) : 'Gigi · Aguardando vendas para converter ouro em reais');
          out('evidence',rate ? 'Estimativa pelas vendas de '+ref.pairs.length+' materiais nas últimas 24 h.' : 'A conversão aparece quando houver vendas comparáveis em ouro e reais.');
          out('fees','Na venda, o jogo desconta '+opts.ouro+'% em ouro ou '+opts.brl+'% em reais. A tarifa do Pix varia e não está incluída. Vitrine de equipamento · '+gold(opts.daily)+'/dia.');
          for (const row of rows) {
            const { place, cur, total, qty, hist }=row;
            let chip = one(place, '[data-gigi-price]');
            if (!chip) {
              chip = document.createElement('span');
              chip.dataset.gigiPrice = '1';
              chip.style.cssText =
                'display:block;color:#bfe996;line-height:1.25;font-size:14px;white-space:normal;overflow-wrap:anywhere';
              place.append(chip);
              owned.add(chip);
            }
            row.chip=chip;
            const s = sale(cur, total, pix),
              each = total / qty;
            const hint = rate
              ? '≈ ' +
                (cur === 'ouro' ? money(each * rate) : gold(each / rate)) +
                (qty > 1 ? '/un.' : '') +
                ' · '
              : '';
            const card=place.closest('.mc-card');
            const line = row.mine
              ? 'Sua venda após comissão · '+val(cur,s.net)+(cur==='brl'?' (sem descontar Pix)':'')
              : hist ? 'Venda registrada · '+as(cur,total)
              : qty>1 ? 'Lote de '+fmt(qty)+' · '+as(cur,total)
              : hint.replace(/ · $/,'');
            const title = row.mine ? 'Comissão de '+val(cur,s.fee)+' · Sem descontar vitrine nem produção'
              : (hist?'Total da venda · ':'Preço de compra · ')+as(cur,total);
            if(card&&one(card,'.mc-ped[data-a=lficha]')){
              if(!chip.style.minHeight){chip.style.whiteSpace='pre-line';chip.style.minHeight='4em';chip.textContent=line;chip.title=title}
              const key=[txt(one(card,'.mc-nm')),txt(one(card,'.mc-n')),txt(one(card,'.mc-bd')),line,cur,each,state.globalBook?.at,Math.floor(Date.now()/60000)].join('|');
              chip.dataset.gigiKey=key;
              if(finished.has(key))writePrice(chip,line,title,finished.get(key));
              else{
                if(!queue.has(key))queue.set(key,{chips:new Set(),iterator:craftLabel(card,cur==='ouro'?each:0)});
                const j=queue.get(key);j.line=line;j.title=title;
                for(const old of j.chips)if(!old.isConnected)j.chips.delete(old);
                j.chips.add(chip);
                if(!frame)frame=setTimeout(drain,1);
              }
            }else{
              if(chip.textContent!==line)chip.textContent=line;
              if(chip.title!==title)chip.title=title;
            }
          }
          for (const c of owned) if (!c.isConnected) owned.delete(c);
          const form = one(panel, '.lform [data-ch="acur"]')?.closest('.lform');
          for(const k of ['net','profit','goal','note'])out(k,'');
          if(!form)return;
          const cur=one(form,'[data-ch=acur]').value;
          if(!['ouro','brl'].includes(cur))return out('note','Simulação disponível em ouro e reais.');
          const qty=Number(one(form,'[data-ch=aq]')?.value??1);
          const days=Number(one(form,'[data-ch=ad]')?.value??0);
          const material=one(panel,'[data-ch=akey] option:checked');
          const selected=one(panel,'[data-a=apick] .sel')?.closest('[data-a=apick]');
          const name=selected?txt(one(selected,'.in b')):txt(material).replace(/\s*\([\d., ]+ livres\)$/i,'');
          const raw=Number(one(form,'[data-ch=apr],[data-ch=aprb]')?.value);
          const h=state.globalBook;
          const group=name && h?.rows && Date.now()-h.at<900000 && h.total===h.rows.length
            ? groupedMarket({at:h.at,rows:h.rows.filter(x=>!x.me&&!x.ownBuy&&x.name===name&&!!x.material===!selected)},86400).find(g=>g.name===name&&g.cur===cur&&g.people>=2) : null;
          const scale=cur==='brl'?100:1;
          const offer=!selected&&cache.get(JSON.stringify(['ofertas',name,cur]));
          const benchmark=group?.unitMedian ? Math.round(group.unitMedian*scale) :
            offer?.prices.length ? Math.min(...offer.prices) : 0;
          if(selected&&group&&!raw)out('note','Referência pelo nome. As peças vendidas podem ter outras notas e bônus.');
          const price=raw>0?Math.round(raw*scale):benchmark,total=qty*price;
          if(!price)return out('note','Ainda sem preço para simular esta venda.');
          const ore=name.startsWith('Lingote de ')?materialPrice(name.replace('Lingote','Minério')):null;
          const cost=ore&&qty>0?(ore.price*qty+Math.min(8,materialPrice('Carvão')?.price??8)*Math.ceil(qty/2))/qty:null;
          const unit='ouro',margin=0;
          const convert = (v, from) =>
            !v || from === cur ? v : rate ? (from === 'ouro' ? v * rate : v / rate) : NaN;
          const paid =
            convert(days * opts.daily, 'ouro') + convert((cost ?? 0) * qty * (unit === 'brl' ? 100 : 1), unit);
          const before = cur === 'brl' ? ' (sem descontar Pix)' : '';
          for (const k of ['net', 'profit', 'goal', 'note']) out(k, '');
          if (!['ouro', 'brl'].includes(cur)) return out('note', 'Selecione ouro ou reais para calcular.');
          if (!Number.isSafeInteger(qty) || qty < 1 || !Number.isInteger(days) || days < 0 || days > 30)
            return out('note', 'Verifique a quantidade e os dias de vitrine.');
          if (!Number.isFinite(paid))
            out('note', 'Falta a cotação do ouro para descontar o custo ou a vitrine.');
          else if (cost != null && paid > 0) {
            const target = targetPrice(cur, qty, paid, margin, pix);
            out(
              'goal',
              target
                ? 'Para cobrir a fundição'+before+' · '+val(cur,target)+' por unidade'
                : 'Margem inviável com essas taxas.',
            );
          }
          if (!Number.isSafeInteger(price) || price < 1 || !Number.isSafeInteger(total)) return;
          const s = sale(cur, total, pix);
          out('net',(raw>0?'Preço do anúncio':group?'Simulação pela mediana de vendas':'Simulação pela menor oferta')+' · '+as(cur,total)+' · Após comissão '+as(cur,s.net)+before);
          const desc =
            'Comissão ' +
            val(cur, s.fee) +
            (cur === 'brl' && pix != null ? ' · Pix estimado ' + money(s.tariff) : '') +
            (days ? ' · Vitrine ' + gold(days * opts.daily) : '');
          const profit = s.net - paid;
          out(
            'profit',
            desc +
              (cost != null && Number.isFinite(paid)
                ? ' · Margem estimada da fundição'+before+' '+as(cur,profit)+' ('+fmt(100*profit/total)+'%)'
                : ' · Custo de produção desconhecido.'),
          );
          if (form && cur === 'brl') {
            const limits = [...txt(one(form, 'p.muted')).matchAll(/R\$\s*([\d.,]+)/g)].map((x) => int(x[1]));
            if (limits.length === 2 && (total < limits[0] || total > limits[1]))
              out('note', 'Fora do limite por Pix de ' + money(limits[0]) + ' a ' + money(limits[1]) + '.');
          }
        }
        function tick() {
          if (signal?.aborted) return;
          const p = document.querySelector('#panel');
          if (p !== panel) {
            observer?.disconnect();
            panel?.style.removeProperty('--gigi-list-space');
            panel = p;
            if (p && signal) {
              observer = new MutationObserver((changes) => {
                if (
                  changes.some((m) =>
                    [...m.addedNodes].some(
                      (n) =>
                        n.nodeType === 1 &&
                        !n.matches('[data-gigi-price],[data-gigi-real]') &&
                        (n.matches('.mc-top,.ptabs,.lform,.mc-card,.hs-row,.my-card') ||
                          one(n, '[data-g="rm"]')),
                    ),
                  )
                )
                  guarded('Vitrine',refreshPanel);
              });
              observer.observe(p, { childList: true, subtree: true });
              // Entre o redesenho do jogo e a reposição dos preços, preserve a área rolável.
              const spacer = document.createElement('style');
              spacer.textContent = '#panel:has(.mc-top):has([data-g=rm][data-k=vit].on):not(:has([data-gigi-real]))::after{content:"";display:block;height:var(--gigi-list-space,0px);flex-shrink:0;pointer-events:none}';
              document.head.append(spacer);
              signal.addEventListener('abort',()=>{spacer.remove();p.style.removeProperty('--gigi-list-space')},{once:true});
              p.addEventListener(
                'input',
                (e) => {
                  if (e.target.closest('.lform')) schedule();
                },
                { signal },
              );
            }
          }
          const tabs = one(p, '[data-a="sub"][data-g="rm"]')?.closest('.ptabs');
          if (!tabs || !p.offsetWidth || !one(p, '.mc-top')) {
            p?.style.removeProperty('--gigi-list-space');
            bar?.remove();
            owned.clear();
            live = null;
            return;
          }
          if(bar?.isConnected&&tabs.nextElementSibling===bar&&live?.rows.length&&
             live.rows[0].place.isConnected&&live.rows.at(-1).place.isConnected&&
             !one(p,'.lform')&&Date.now()-lastPaint<15000)return;
          lastPaint=Date.now();
          const icon = one(p, '.mc-wal .nw img')?.src;
          for (const row of p.querySelectorAll('table.tbl tr')) {
            const name = txt(row.cells[0]),
              v = txt(row.cells[1]),
              n = int(v.match(/^[\d.]+/)?.[0] || 0);
            if (n > 0 && n < 100 && v.includes('%')) {
              if (name === 'Anúncio em reais') {opts.brl = n;watchBook.fee282=n}
              if (name === 'Anúncio em Ouro') opts.ouro = n;
            }
            if (n > 0 && name === 'Vitrine de equipamento') opts.daily = n;
          }
          visibleHistory258(p,account);
          const sample = readOffers(p,icon,account,state.blockedSellers);
          if(sample&&!sample.partial&&(!state.marketOffers||sample.at-state.marketOffers.at>15000))state.marketOffers=sample;
          if(sample && (!sample.partial || !seenOffers || seenOffers.partial || Date.now()-seenOffers.at>900000)) seenOffers=sample;
          live = collect(icon);
          mount(tabs);
          paint();
          if(p.querySelector('[data-g=rm][data-k=vit].on'))
            p.style.setProperty('--gigi-list-space',p.scrollHeight+'px');
          else p.style.removeProperty('--gigi-list-space');
        }
        // O jogo troca o conteúdo de #panel. Recolocar os mesmos nós antes do próximo quadro.
        function refreshPanel(){
          if(signal.aborted)return;
          const tabs=panel.querySelector('[data-a=sub][data-g=rm]')?.closest('.ptabs');
          if(!tabs||!panel.offsetWidth||!panel.querySelector('.mc-top'))return;
          if(bar){
            mount(tabs);
            marketDisplay();
            const cards=panel.querySelectorAll('.mc-card');
            if(cards.length&&live?.rows.length===cards.length&&Date.now()-lastPaint<15000){
              let same=true;
              for(let i=0;i<cards.length;i++){
                const old=live.rows[i],card=cards[i],place=card.querySelector('.mc-pr');
                if(!old.chip||!place||!card.dataset.lid||card.dataset.lid!==old.lid||
                   old.priceText!==txt(place.querySelector('.nw'))||old.badge!==txt(card.querySelector('.mc-n'))){
                  same=false;break;
                }
                if(old.chip.parentNode!==place)place.append(old.chip);
                old.place=place;
              }
              if(same)return;lastPaint=0;
            }
          }
          tick();
          marketDisplay();
        }
        function schedule(delay=80) {
          if (!scheduled)
            scheduled = setTimeout(() => {
              scheduled = 0;
              tick();
            }, typeof delay==='number'?delay:80);
        }
        signal?.addEventListener(
          'abort',
          () => {
            observer?.disconnect();
            clearTimeout(scheduled);clearTimeout(frame);queue.clear();finished.clear();
            bar?.remove();
            for (const x of owned) x.remove();
            owned.clear();
          },
          { once: true },
        );
        return { tick };
      }
      
      function visibleHistory258(p,own){
        const q=s=>p.querySelector(s),all=s=>[...p.querySelectorAll(s)],txt=e=>e?.textContent.trim()||'',num=e=>Number(txt(e).replace(/\D/g,''));
        if(!q('[data-g=rm][data-k=prec].on')||!q('[data-a=hsf][data-f=v][data-k=g].on')||
          all('[data-a=hsf].on').some(b=>['k','c','s'].includes(b.dataset.f)&&b.dataset.k)||
          all('[data-ch^=hf]').some(el=>['hft','hfn','hfd','hfq'].includes(el.dataset.ch)&&el.value))return;
        const buyers = new Map();
        const buyerId = (e) => {
          const b = txt(e.querySelectorAll('.hs-who .nt')[1]);
          if (!b) return 0;
          if (!buyers.has(b)) buyers.set(b, buyers.size + 1);
          return buyers.get(b);
        };
        const icon = q('.mc-wal .nw img')?.src,
          count = () => num(q('.hs-cnt b'));
        function read(material) {
          return all('.hs-row')
            .map((e) => {
              const g = (s) => e.querySelector(s),
                tag = g('.hs-p b .nw'),
                desc = txt(g('.hs-it small')),
                name = txt(g('.hs-it b')),
                qty = Number((desc.match(/×\s*([\d.]+)/)?.[1] || '1').replace(/\./g, '')),
                cur = tag?.matches('.usd')
                  ? 'usdc'
                  : tag?.matches('.brl')
                    ? 'brl'
                    : icon && g('.hs-p b .nw img')?.src === icon
                      ? 'ouro'
                      : '';
              const time = desc.split('·')[0].trim(),
                age = [...time.matchAll(/(\d+)\s*(min|h|d|s)/g)].reduce(
                  (a, x) => a + Number(x[1]) * { min: 60, h: 3600, d: 86400, s: 1 }[x[2]],
                  0,
                );
              const value =
                cur === 'ouro'
                  ? num(tag)
                  : Number(
                      txt(tag)
                        .replace(/[^\d.,]/g, '')
                        .replace(/\./g, '')
                        .replace(',', '.'),
                    );
              return {
                buyer: buyerId(e),
                name,
                cur,
                qty,
                value,
                age,
                time,
                material: material || qty > 1 || /^(?:Lingote de |Minério de |Carvão$|Pedra$|Tábua$|Madeira$|Couro$)/.test(name),
                me: txt(g('.hs-who .nt')) === own,
                ownBuy: txt(e.querySelectorAll('.hs-who .nt')[1]) === own,
                grade: txt(g('.mc-n')),
              };
            })
            .filter((r) => r.name && r.qty > 0 && r.value > 0 && r.cur);
        }
        const total=count(),rows=read(false);
        if(!total||!rows.length||rows.length>total)return;
        const now=Date.now();
        if(globalBook&&now-globalBook.at<15000&&globalBook.total===total&&globalBook.rows.length>=rows.length)return;
        if(rows.length<total&&globalBook?.rows.length===globalBook?.total&&globalBook&&now-globalBook.at<900000)return;
        globalBook=state.globalBook={rows,total,at:now};
        archiveMarket(globalBook);mods.save();
      }
      function groupedMarket(data, seconds = Infinity) {
        const groups = new Map();
        for (const x of data.rows) {
          if (x.age + (Date.now() - data.at) / 1000 >= seconds) continue;
          const key = x.name + '|' + x.cur;
          if (!groups.has(key))
            groups.set(key, {
              name: x.name,
              cur: x.cur,
              material: x.material,
              buyers: new Set(),
              big: 0,
              n: 0,
              qty: 0,
              sum: 0,
              prices: [],lots:[],
              age: Infinity,
            });
          const r = groups.get(key);
          if (x.buyer) r.buyers.add(x.buyer);
          r.big = Math.max(r.big, x.qty);
          r.n++;
          r.qty += x.qty;
          r.sum += x.value;
          r.prices.push(x.value / x.qty);r.lots.push([x.value/x.qty,x.qty]);
          r.age = Math.min(r.age, x.age);
        }
        return [...groups.values()]
          .map((r) => {
            const a = r.prices.sort((a, b) => a - b),
              n = a.length;
            return {
              ...r,
              unitMedian:(()=>{
                let n=0,lo=null;
                for(const [p,q] of r.lots.sort((x,y)=>x[0]-y[0])){
                  n+=q;if(n>=r.qty/2&&lo===null)lo=p;
                  if(n>r.qty/2)return (lo+p)/2;
                }
              })(),
              people: r.buyers.size,
              median: (a[Math.floor(n / 2)] + a[Math.floor((n - 1) / 2)]) / 2,
              avg: r.sum / r.qty,
            };
          })
          .sort((a, b) => b.n - a.n || b.qty - a.qty);
      }
      const realView = createRealView({ state, save: mods.save, signal });
      let globalBook = state.globalBook,

        bookOpen = false,
        dayOnly = true,
        bookTop = 0;
      const iron = (state.ironTrade ??= {
        enabled: false,
        phase: 'idle', price: 0, cost: 0, started: 0, reason: 'Desligado',
      });
      iron.enabled=false;
      let savedVolume=null,volumeBook=null;
      function marketDisplay() {
        const line = root.querySelector('#ironWhy');
        if (line && line.textContent !== iron.reason) line.textContent = iron.reason;
        const p = document.querySelector('#panel'),
          bar = p?.querySelector('[data-gigi-real]');
        if (bar && globalBook && volumeBook!==globalBook && savedVolume?.isConnected) savedVolume.remove();
        if (bar && !globalBook && !bar.nextElementSibling?.hasAttribute('data-volume-gigi')) {
          if(savedVolume&&!volumeBook){bar.after(savedVolume);return}
          const wait = document.createElement('small');
          savedVolume=wait;volumeBook=null;
          wait.dataset.volumeGigi = '';
          wait.textContent = 'Gigi · Abra o histórico global sem filtros para atualizar as vendas.';
          bar.after(wait);
        }
        if (!bar || !globalBook || bar.nextElementSibling?.hasAttribute('data-volume-gigi')) return;
        if(savedVolume&&volumeBook===globalBook){bar.after(savedVolume);return}
        const w = document.createElement('div');
        savedVolume=w;volumeBook=globalBook;
        w.dataset.volumeGigi = '';
        bar.after(w);
        const ui = w.attachShadow({ mode: 'open' });
        ui.innerHTML =
          '<style>:host{display:block;color:#fff;font:16px/1.45 system-ui;background:#211c17;margin:6px 0}summary{color:#ffda78;cursor:pointer;padding:6px;font-weight:700}div{max-height:305px;overflow:auto}table{border-collapse:collapse;width:100%;text-align:right;font-variant-numeric:tabular-nums}td,th{padding:5px;border-bottom:1px solid #594d40}td:first-child,th:first-child{text-align:left}th{position:sticky;top:0;background:#382f25}button{background:#526e33;color:white;font:inherit;cursor:pointer}small{font-size:14px;color:#ded3bd}</style><details><summary>Gigi · O que vendeu?</summary><button type="button"></button> <small></small><div><table><thead><tr><th>Item</th><th>Compras</th><th>Compradores</th><th>Unidades</th><th>Mediana/un.</th><th>Há 24 h</th><th>Mediana por compra</th><th>Última</th><th>Maior lote</th></tr></thead><tbody></tbody></table></div><small>Variação da mediana por unidade frente à amostra de 24 a 30 h atrás, sem suas vendas. Exige ao menos dois compradores por período. Por compra, cada lote conta uma vez. Maior lote em % das unidades. Equipamentos agrupados por nome, com notas diferentes. Sem registro não significa sem procura.</small></details>';
        const f = (s) => ui.querySelector(s),
          d = f('details');
        d.open = bookOpen;
        d.ontoggle = () => {
          if (w.isConnected) bookOpen = d.open;
        };
        f('div').onscroll = () => (bookTop = f('div').scrollTop);
        function draw() {
          const rows = groupedMarket(globalBook, dayOnly ? 86400 : Infinity),
            t = f('tbody');
          t.replaceChildren();
          f('button').textContent = dayOnly ? '24 horas · Ver tudo' : 'Tudo · Ver 24 horas';
          f('small').textContent =
            rows.reduce((v,r)=>v+r.n,0)+' no filtro · '+globalBook.rows.length +
            ' de ' +
            globalBook.total +
            ' registros disponíveis · ' +
            new Date(globalBook.at).toLocaleTimeString('pt-BR') +
            (globalBook.rows.length !== globalBook.total ? ' · parcial' : '');
          const past=pastMarket(globalBook), current=new Map();
          if(dayOnly && past.size && globalBook.total===globalBook.rows.length)
            for(const g of groupedMarket({at:globalBook.at,rows:globalBook.rows.filter(x=>!x.me&&!x.ownBuy)},86400))
              if(g.material && g.people>=2)current.set(g.cur+'|'+g.name,g.unitMedian);
          for (const x of rows) {
            const key=x.cur+'|'+x.name, delta=100*(current.get(key)/past.get(key)-1);
            const tr = t.insertRow(),
              age = Math.floor((x.age + (Date.now() - globalBook.at) / 1000) / 60);
            for (const v of [
              x.name,
              fmt(x.n),
              fmt(x.people),
              fmt(x.qty),
              x.unitMedian.toLocaleString('pt-BR',{maximumFractionDigits:6})+' '+{ouro:'ouro',brl:'R$',usdc:'USDC'}[x.cur],
              Number.isFinite(delta) ? delta.toLocaleString('pt-BR',{maximumFractionDigits:1,signDisplay:'exceptZero'})+'%' : '—',
              x.median.toLocaleString('pt-BR', { maximumFractionDigits: 6 }) +
                ' ' +
                { ouro: 'ouro', brl: 'R$', usdc: 'USDC' }[x.cur],
              age < 60 ? age + ' min' : Math.floor(age / 60) + ' h',
              Math.round((100 * x.big) / x.qty) + '%',
            ])
              tr.insertCell().textContent = v;
          }
          f('div').scrollTop = bookTop;
        }
        f('button').onclick = () => {
          dayOnly = !dayOnly;
          bookTop = 0;
          draw();
        };
        draw();
      }
      const marketWatcher = new MutationObserver(() => {
        if (!signal.aborted && document.querySelector('#panel [data-gigi-real]')) marketDisplay();
      });
      if (document.querySelector('#panel'))
        marketWatcher.observe(document.querySelector('#panel'), { childList: true });
      signal.addEventListener(
        'abort',
        () => {
          marketWatcher.disconnect();
          document.querySelector('[data-volume-gigi]')?.remove();
        },
        { once: true },
      );
      const workshop = createWorkshop({
        state,
        save: mods.save,
        notice,
        clearGame,
        lowerGold,
        withFicha,
        fmt,
      });
      // O HUD gráfico congela no modo econômico. Leia somente os números do jogo.
      const eco266={since:0,next:Date.now()+20000,review:Date.now()+600000,refresh:0,status:'Normal · observando a equipe',hold:0};
      function economic266(){return document.body?.classList.contains('eco')||!!document.querySelector('#eco:not([hidden]) .ecog')}
      function ultra266(){return document.body?.classList.contains('eco2')||!!document.querySelector('#ultra:not([hidden]) .ulin')}
      function paused266(){return economic266()||ultra266()||Date.now()<eco266.hold}
      function ecoInfo266(text){
        eco266.status=text;
        const el=$('#ecoInfo266');
        if(el&&el.textContent!==text)el.textContent=text;
        const btn=$('#ecoToggle266'),on=state.ecoAuto266!==false;
        if(btn&&btn.getAttribute('aria-checked')!==String(on)){btn.textContent=on?'Auto':'Não';btn.setAttribute('aria-checked',String(on))}
      }
      function ecoCard266(){
        const el=document.createElement('section');el.className='card';
        el.innerHTML='<div class="directRow"><strong>Modo econômico</strong><button type="button" id="ecoToggle266" class="directSwitch" role="switch" aria-label="Alternar modo econômico automaticamente"></button></div><p id="ecoInfo266" style="margin:5px 0;color:#c9fa88"></p>';
        const b=el.querySelector('button');
        b.textContent=state.ecoAuto266===false?'Não':'Auto';
        b.setAttribute('aria-checked',String(state.ecoAuto266!==false));
        el.querySelector('p').textContent=eco266.status;
        b.onclick=()=>{
          state.ecoAuto266=state.ecoAuto266===false;mods.save();
          if(!state.ecoAuto266&&economic266())return normal266('automação de economia desligada');
          eco266.next=Date.now()+5000;
          ecoInfo266(state.ecoAuto266?'Auto · aguardando caça estável':'Alternância desligada');
        };
        return el;
      }
      function readEco266(){
        const rows={};
        for(const row of document.querySelectorAll('#ecoBody .ecog .ecos > div')){
          const label=row.querySelector('span')?.textContent.trim();
          if(label)rows[label]=row.querySelector('b')?.textContent.trim()||'';
        }
        const number=s=>s?Number(s.replace(/\./g,'')):NaN;
        const lv=s=>number(s?.match(/^[\d.]+/)?.[0]);
        const hp=rows.Vida?.match(/([\d.,]+)\s*(mil|mi|bi)?\s*\/\s*([\d.,]+)\s*(mil|mi|bi)?/i);
        const value=(a,b)=>mapa.goldRange(a+(b||''))?.low;
        const life=hp?100*value(hp[1],hp[2])/value(hp[3],hp[4]):NaN;
        const up=rows['De pé']?.match(/(\d+)\s+de\s+(\d+)/);
        return {life,forecast:{xp:ecoRate276(rows['XP por hora']),gold:ecoRate276(rows['Ouro por hora']),
          killsMinute:ecoRate276(rows['Abates por minuto']),blocksMinute:ecoRate276(rows['Blocos por minuto']),
          mineXP:ecoRate276(rows['XP de mineração por hora'])},pots:number(rows['Poções']),up:!rows['De pé']||!!up&&up[1]===up[2],
          hero:lv(rows['Nível']),mine:lv(rows['Mineração']),area:rows['Área'],fight:rows['Situação'],
          loot:!!document.querySelector('#ecoBody [data-a=pick]'),alert:!!document.querySelector('#ecoBody .ecoa .bad,#ecoBody .ecoa .rr')};
      }
      function normal266(reason){
        if(ultra266())return;
        const b=document.querySelector('#eco [data-a=eco]');
        if(!b||b.disabled||!player())return;
        const now=Date.now();
        eco266.hold=now+750;
        b.click();
        if(economic266())return;
        eco266.since=0;eco266.next=now+18000;eco266.ready=0;
        if(now>=eco266.review){eco266.next=now+165000;eco266.review=now+600000}
        lastRead259=-Infinity;lastTick259=-Infinity;lastSample=null;huntPrev=null;
        if(reason!=='pausa manual')stamp=0;
        ecoInfo266('Normal · '+reason);
        notice('Modo normal · '+reason);
        setTimeout(pulse259,850);
      }
      function pollEco266(){
        if(!player()||ultra266()||!economic266()||state.ecoAuto266===false)return;
        const now=Date.now();
        if(now<eco266.refresh)return;
        eco266.refresh=now+1000;
        const v=readEco266();
        if(!eco266.since){eco266.since=now;eco266.base=v}
        if(!v.fight&&now-eco266.since<4000)return;
        let why='';
        if(!v.fight||!Number.isFinite(v.life)||!Number.isSafeInteger(v.pots))why='conferir vida e estoque';
        else if(!/^lutando$/i.test(v.fight))why='retomar a caça';
        else if(!v.up||v.life<58||v.alert)why='verificar a equipe';
        else if(v.pots<=Math.max(healPlan().low,escapeStock()+3))why='repor poções';
        else if(v.loot&&policy.loot)why='coletar item';
        else if(v.hero>eco266.base.hero||v.mine>eco266.base.mine)why='nível novo · revisar equipamento e produção';
        else if(v.area!==eco266.base.area||/Ermos|Chefe|Arena|Guardião/i.test(v.area||''))why='reavaliar a área';
        else if(now-eco266.since>=120000||now>=eco266.review)why='revisar estratégia, mapa e oficina';
        if(why)return normal266(why);
        ecoInfo266('Econômico · vida '+Math.floor(v.life)+'% · '+v.pots+' poções · revisão em '+Math.ceil((120000-now+eco266.since)/1000)+' s');
        const stock=$('#potsNow');if(stock)stock.textContent=fmt(v.pots);
      }
      function enterEco266(){
        const now=Date.now(),cfg=state.mapAdvance;
        if(watchBook.autoChest270!==false&&watchBook.altar270?.chests>0&&now<bagWindow271)return;
        if(state.ecoAuto266===false||paused266()||now<eco266.next||now-lastMove<5000||(!sheet.hidden&&shadow.activeElement?.matches("input,textarea,select"))||
           !cfg?.enabled||!cfg.rescue||cfg.manualCamp||cfg.pending||cfg.ermosSent260||
           cfg.retreatState?.phase&&cfg.retreatState.phase!=='idle'||!clearGame()||
           policy.pending||policy.wait||state.partnerWait||state.armorSwap||sales.pending||altar.pending||
           ai.trial||ai.upgrading||bank.trial||state.workshop.craftPending||ownedFormation||
           (stamp&&now-stamp<1400)||document.querySelector('#loot')?.children.length||mapa.inErmos260())return;
        const hp=mapa.vitals260(),stock=hudStock(),area=document.querySelector('#hud .tl')?.textContent||'';
        if(!hp||now-hp.at>3500||hp.down||!(hp.percent>=75)||hp.risk||
           !Number.isSafeInteger(stock)||stock<Math.max(healPlan().low+3,escapeStock()+6)||
           !/Combate\s*lutando/i.test(document.querySelector('#rFight')?.textContent||'')||
           !/Nv\.?\s*[\d.]+\s*·/.test(area)||/Ermos|Chefe|Raid|Lenda|Arena|Guardião|Dark/i.test(area)||
           backgroundStale()||!nativeCheck('autopot')?.checked)return;
        if(now>=eco266.review){eco266.review=now+600000;eco266.next=now+165000;return}
        const b=[...document.querySelectorAll('[data-a=eco]')].find(x=>!x.closest('#eco,#ultra')&&x.offsetWidth&&!x.disabled);
        if(!b)return;
        eco266.next=now+15000;
        b.click();
        if(!economic266())return;
        eco266.since=now;eco266.base=readEco266();eco266.refresh=now+1200;
        bagJob256++;huntPrev=null;lastSample=null;
        ecoInfo266('Econômico · monitorando a caça');
      }
      document.addEventListener('click',e=>{
        if(!e.isTrusted||!e.target.closest?.('[data-a=eco],[data-a=eco1],[data-a=eco2]'))return;
        eco266.since=0;eco266.next=Date.now()+120000;
        if(economic266())ecoInfo266('Normal · controle manual por 2 min');
      },{capture:true,signal});

      function createMapHelper({ state, save, notice, clearGame }) {
        const cfg = (state.mapAdvance ??= { enabled: false, limit: 159000 });
        const riskNames = ['Baixo', 'Médio', 'Alto'];
        if (![0, 1, 2].includes(cfg.risk)) cfg.risk = 0;
        const levels = [
          1, 4, 8, 13, 18, 24, 30, 35, 40, 47, 56, 66, 77, 91, 110, 125, 150, 175, 205, 235, 275,
          320, 370, 430, 500, 545, 595, 650, 705, 770, 840, 915, 1000, 1150, 1300, 1500, 1750, 2000,
          2300, 2600, 3000, 3500, 4050, 4700, 5500, 6350, 7400, 8600, 10000, 11000, 12500, 14000,
          16000, 17500, 20000, 22500, 25000, 26500, 28000, 30000, 31500, 33500, 35500, 37500, 40000,
          43500, 47000, 50500, 55000, 59000, 64000, 69500, 75000, 77500, 80500, 83500, 86500, 90000,
          93000, 96500, 100000, 107000, 114000, 122000, 130500, 139500, 149000, 159000,
        ];
        const regions = [
          'Campos Verdes',
          'Bosque Sombrio',
          'Dunas Escaldantes',
          'Pântano Fétido',
          'Picos Gelados',
          'Selva Esmeralda',
          'Cavernas Profundas',
          'Mar Abissal',
          'Forja do Mundo',
          'Ilhas do Céu',
          'Vazio Primordial',
        ];
        const regionAt = (i) => regions[Math.floor(i / 8)];
        const fmt = (n) => n.toLocaleString('pt-BR');
        const num = (s) => Number(s?.replace(/\./g, ''));
        const q = (s) => document.querySelector(s);
        let card, hold;
        // O HUD abrevia a vida atual e a máxima na mesma unidade. Usar a razão
        // evita misturar dígitos do nome do herói ou arredondar milhões para zero.
        function mapLife(bar) {
          const text = bar?.querySelector?.('.hv')?.textContent || bar?.textContent || '';
          const m = text.match(/([\d.]+(?:,\d+)?)\s*(mil|mi|bi|tri|qa|qi)?\s*\/\s*([\d.]+(?:,\d+)?)\s*(mil|mi|bi|tri|qa|qi)?(?=\s|Poções|$)/i);
          if (!m || m[2] !== m[4]) return;
          const value = (v) => Math.round(Number(v.replace(/\./g, '').replace(',', '.')) * (m[2] ? 100 : 1));
          const hp = value(m[1]), maxHp = value(m[3]);
          if (Number.isSafeInteger(hp) && Number.isSafeInteger(maxHp) && maxHp > 0 && hp >= 0 && hp <= maxHp + 1)
            return { hp, maxHp };
        }

        // Limites da renda exibida. O jogo trunca o valor e omite zeros finais.
        function goldRange(raw) {
          const m = raw?.trim().match(/^((?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?)\s*(mil|mi|bi|tri)?$/i);
          if (!m) return;
          const n = Number(m[1].replace(/\./g, '').replace(',', '.'));
          const unit = {mil:1e3,mi:1e6,bi:1e9,tri:1e12}[m[2]?.toLowerCase()] || 1;
          const step = unit === 1 ? 1 : unit / (n >= 100 ? 1 : n >= 10 ? 10 : 100);
          const low = Math.round(n * unit);
          if (Number.isSafeInteger(low + step)) return { low, high: low + step };
        }
        function huntTotals() {
          const elapsed = q('#cSess h4 small')?.textContent.trim()
            .match(/^(?:(\d+)d\s*)?(?:(\d+)h\s*)?(?:(\d+)min\s*)?(?:(\d+)s)?$/);
          const kv = q('#cSess .kv')?.children;
          const rate = kv?.[2]?.textContent.trim() === 'Ouro/h' && goldRange(kv[3]?.textContent);
          if (!elapsed?.[0] || !rate) return;
          const sec = [86400,3600,60,1].reduce((sum,n,i) => sum + n * Number(elapsed[i+1] || 0), 0);
          const span = elapsed[1] ? 3600 : elapsed[2] ? 60 : 1;
          // A sessão do jogo usa no mínimo 1 min e passa a ocultar os segundos após 1 h.
          return { sec, low: rate.low * Math.max(60, sec-1) / 3600,
            high: rate.high * Math.max(60, sec+span-1) / 3600 };
        }
        let samples = [];
        function observe() {
          const p = huntPrev;
          if (!cfg.enabled || !p?.active || cfg.manualCamp || retreatState.phase !== 'idle' ||
              backgroundStale() || Date.now() - p.at > 1000) {
            samples = [];
            return;
          }
          const lines = q('#rFight .ar')?.querySelectorAll('small');
          const place = lines?.[0]?.textContent.trim() || '';
          const rate = lines?.[1]?.textContent || '';
          const area = num(place.match(/^Nv\.?\s*([\d.]+)\s*·/)?.[1]);
          const i = levels.indexOf(area);
          const risk = riskNames.findIndex(name => rate.toLowerCase().includes('risco ' + name.toLowerCase()));
          const gold = goldRange(rate.match(/(?:^|[·\s])([\d.,]+(?:\s*(?:mil|mi|bi|tri))?)\s*ouro\s*\/\s*h\b/i)?.[1]);
          const totals = huntTotals();
          const deaths = num(q('#cSess')?.textContent.match(/Mortes\s*([\d.]+)/i)?.[1]);
          if (i < 0 || !place.endsWith('· ' + regionAt(i)) || risk < 0 || !gold || !totals ||
              !Number.isSafeInteger(deaths) || !prices[p.type]) {
            samples = [];
            return;
          }
          const prev = samples.at(-1), row = huntSamples.at(-1);
          if (!prev || prev.area !== area || prev.type !== p.type || prev.deaths !== deaths ||
              prev.totals.sec > totals.sec || row?.start !== prev.at || row.start + row.elapsed !== p.at)
            samples = [];
          const used = (samples.at(-1)?.used || 0) + (samples.length ? row.used : 0);
          samples.push({at:p.at, area, type:p.type, deaths, totals, risk, gold, used});
          while (samples.length && p.at - samples[0].at > 210000) samples.shift();
        }
        function huntWindow(end) {
          const start = samples.findLastIndex(s => end.at - s.at >= 90000);
          if (start < 0) return;
          const first = samples[start], factor = 3600000 / (end.at - first.at);
          const used = end.used - first.used, perHour = used * factor, unit = prices[end.type];
          const cost = Math.ceil(perHour * unit);
          // Só usar a diferença da sessão se a precisão permite decidir. Quando
          // o intervalo cruza o custo, recorrer à previsão da própria área.
          const low = Math.max(0, end.totals.low - first.totals.high) * factor;
          const high = (end.totals.high - first.totals.low) * factor;
          if (!Number.isFinite(high) || high < low) return;
          const paused = used > 0 && (high <= cost || (low <= cost && end.gold.low <= cost));
          const exposed = samples.slice(start+1).filter(s => s.at <= end.at);
          const danger = end.risk > 0 && exposed.filter(s => s.risk > 0).length * 2 >= exposed.length;
          const loss = paused && used >= 2 && cost > end.gold.high * 1.1 && danger;
          return { first, ready:true, unit, perHour, cost, paused, loss, risk:end.risk, area:end.area };
        }
        // O chamador mede a vida e valida a identidade, a caça comum e a ação visível.
        // Guardar o estado por personagem. Um acampamento manual nunca inicia a volta.
        function emergencyStep(prev, sample = {}) {
          const { now, mode, hp, maxHp, potions, ready, enabled, area } = sample;
          const idle = { phase: 'idle' };
          const old = prev || idle;
          const result = (state, reason, action = null) => ({ state, reason, action });
          if (enabled !== true) return result(idle, 'Recuo desligado.');
          if (!Number.isSafeInteger(now) || now < 0) return result(idle, 'Horário inválido.');
          const valid =
            Number.isSafeInteger(hp) &&
            Number.isSafeInteger(maxHp) &&
            maxHp > 0 &&
            hp > 0 &&
            hp <= maxHp + 1;
          const known = area != null && String(area).trim().length > 0;
          const threshold = Number.isFinite(sample.threshold)
            ? Math.max(1, Math.min(60, sample.threshold))
            : 22;
          const origin = old.area != null && String(old.area).trim().length > 0;
          const pending =
            origin &&
            ['retreat', 'rest', 'return'].includes(old.phase) &&
            Number.isSafeInteger(old.at) &&
            old.at <= now &&
            now - old.at <= 86400000;
          if (mode === 'hunt') {
            if (pending && old.phase === 'retreat' && old.area === area && now - old.at < 3500) {
              return result(old, 'Aguardando confirmação do recuo.');
            }
            if (!valid || !known) return result(idle, 'Aguardando vida e área de caça.');
            const lastReturn = pending && old.phase === 'return' ? old.sent : old.lastReturn;
            const normal =
              Number.isSafeInteger(lastReturn) && now >= lastReturn && now - lastReturn < 60000
                ? { ...idle, lastReturn }
                : idle;
            if (!sample.shortage && hp * 100 > maxHp * threshold)
              return result(normal, 'Vida acima do limite de recuo.');
            if (ready !== true)
              return result(normal, 'Vida baixa. Aguardando acesso seguro ao acampamento.');
            return result(
              { phase: 'retreat', area, at: now, restMs: 250 },
              (sample.shortage
                ? 'Estoque crítico · ' + potions + ' poções'
                : 'Vida em ' + Math.ceil((hp * 100) / maxHp) + '%') +
                '. Recuando para o acampamento.',
              'retreat',
            );
          }
          if (!pending) return result(idle, 'Nenhum recuo automático pendente.');
          if (mode !== 'camp') {
            return result(
              now - old.at < 120000 || old.phase === 'rest' ? old : idle,
              'Aguardando confirmação do acampamento.',
            );
          }
          if (old.phase === 'return') {
            if (now - old.sent < 5000) return result(old, 'Aguardando confirmação da caça.');
            return result(
              { ...old, phase: 'rest', retryAt: now + 1000 },
              'Retorno não confirmado. Conferindo a rota.',
            );
          }
          const state = old.phase === 'retreat' ? { ...old, phase: 'rest', arrived: now } : old;
          if (!valid || hp < maxHp) return result(state, 'Descansando até a vida encher.');
          if (!Number.isSafeInteger(potions) || potions < safeReturnStock())
            return result(state, 'Aguardando estoque seguro para voltar.');
          if (!Number.isSafeInteger(state.arrived) || now - state.arrived < 250)
            return result(state, 'Vida cheia. Aguardando retorno seguro.');
          if (ready !== true) return result(state, 'Aguardando acesso à área anterior.');
          return result(
            { ...state, phase: 'return', sent: now },
            'Vida cheia. Retomando a caça na área ' + fmt(state.area) + '.',
            'return',
          );
        }

        cfg.rescue ??= true;
        if (!Number.isInteger(cfg.hpLimit) || cfg.hpLimit < 5 || cfg.hpLimit > 50) cfg.hpLimit = 22;
        let retreatState = cfg.retreatState || { phase: 'idle' };
        if(retreatState.phase==='rest'){
          retreatState.retryAt=Math.min(retreatState.retryAt||0,Date.now()+1000);
          if(!Number.isSafeInteger(retreatState.arrived))retreatState.arrived=Date.now();
        }
        let lastAttempt = 0;

        let lastRecoveryCheck = 0;
        document.addEventListener(
          'click',
          (e) => {
            if (
              !e.isTrusted ||
              !player() ||
              !e.target.closest?.('button[data-a=camp],button[data-a=whunt],button[data-a=hunt],button[data-a=ghunt]')
            )
              return;
            cfg.lowLifeTrips=[];cfg.saferUntil=0;cfg.ermosSent260=0;exit260="";
            samples = [];
            cfg.pending = null;
            if (cfg.enabled) pause(600000, 'Rota manual preservada.');
            cfg.manualCamp = !!e.target.closest('button[data-a=camp]');
            cfg.autoStop = false;
            cfg.manualAt = Date.now();
            cfg.retreatState = retreatState = { phase: 'idle' };
            save();
          },
          { capture: true, signal },
        );
        let nextReasonCheck = 0, campSince265 = 0;
        function startCamp265(hud, stock, now){
          if(!cfg.enabled||!cfg.rescue||cfg.manualCamp||!player())return;
          const wait=reason=>rescueStatus('Acampamento · '+reason);
          if(policy.pending||!Number.isSafeInteger(stock)||stock<safeReturnStock())return wait('aguardando reposição de poções');
          if(backgroundStale())return wait('aguardando sincronização');
          if(policy.wait||now-lastMove<1800||!clearGame())return wait('aguardando interface livre');
          if(!q('.tab[data-k=mapa]')?.offsetWidth)return wait('aguardando mapa');
          if(!campSince265)campSince265=now;
          if(now-campSince265<4000)return wait('confirmando parada');
          if(cfg.pending&&now-campSince265>=10000)cfg.pending=null;
          if(cfg.pending)return wait('aguardando confirmação do mapa');
          if(cfg.manualAt&&now-cfg.manualAt<600000&&now<cfg.until)return wait('rota manual recente');
          const profile=q('.prof'), level=profile&&heroLevel(profile);
          if(!Number.isSafeInteger(level)||level<1)return wait('nível não confirmado');
          const prior=[cfg.lastHunt,cfg.lastArea].find(x=>levels.includes(x));
          const cap=Math.min(cfg.limit,level,prior||Math.max(1,Math.floor(level*2/3)),
            (now<cfg.saferUntil||now-(lineupCfg.lastWipe||0)<600000)?125:Infinity);
          const area=levels.filter(x=>x<=cap).at(-1);
          if(!area)return;
          cfg.retreatState=retreatState={phase:'rest',area,at:now,arrived:now,restMs:250,start265:true};
          notice('Acampamento · conferindo vida, poções e risco para caçar na área '+fmt(area)+'.');
        }
        function defeatRoute(text) {
          if (!/Seu herói desmaiou e parou/i.test(text) ||
              !/Por que ele não voltou:\s*acabaram as poções/i.test(text)) return null;
          const found = text.match(/Ele lutava em\s+([^()\n]+?)\s*·\s*([^()\n]+?)\s*\(nível\s*([\d.]+)\)/i);
          if(found&&found[1].trim()==='Ermos'&&num(found[3])===150)return route260(true);
          if (!found || /Ermos|Arena|Chefe|Dark|Raid|Guardião|Lenda/i.test(found[1])) return null;
          const idx = levels.indexOf(num(found[3]));
          if (idx < 0 || found[2].trim() !== regionAt(idx)) return null;
          // Uma área abaixo da derrota, ainda sujeita ao risco exibido pelo mapa.
          const limit = Math.min(cfg.limit, levels[Math.max(0,idx-1)]);
          return levels.filter(level => level <= limit).at(-1) || null;
        }
        function restoreAfterStock(hud, stock) {
          const now = Date.now();
          if (!cfg.rescue || !Number.isSafeInteger(stock) || now - lastRecoveryCheck < 1000) return;
          lastRecoveryCheck = now;
          if (cfg.manualCamp || (cfg.manualAt && cfg.manualCamp == null &&
              !(cfg.lastHuntAt > cfg.manualAt))) return rescueStatus('Pausa manual preservada.');
          const why = hud.querySelector('button[data-a=why]');
          // O botão de explicação pode persistir depois da compra ou ficar oculto.
          if(!why||(!q('#modal')?.offsetWidth&&stock>=safeReturnStock()&&
              (hud.querySelector('.tl b')?.textContent.trim()==='Acampamento'||!why.offsetWidth||why.disabled||now<nextReasonCheck)))
            return startCamp265(hud,stock,now);
          if (!why.offsetWidth || why.disabled || why.innerText.trim() !== 'Por que parei?') return startCamp265(hud,stock,now);
          if (now - lastMove < 1800 || !player() || backgroundStale()) return;
          // O aviso do estoque bloqueia o Mercado. Só fechar o motivo confirmado pelo jogo.
          const opened = !q('#modal')?.offsetWidth;
          if (opened) {
            if (now < nextReasonCheck || !clearGame()) return;
            nextReasonCheck = now + 30000;
            why.click();
          }
          const body = q('#mbody'), close = body?.querySelector('button[data-a=mclose]');
          if (!close?.offsetWidth || !q('#modal')?.offsetWidth) return;
          const shortage = body.querySelector('h2')?.textContent.trim() === 'Seu herói desmaiou e parou' &&
            /acabaram as poções/i.test(body.querySelector('.callout.bad')?.textContent || '') &&
            body.querySelector('button[data-a=whygo][data-k=npc]');
          if (!opened && !shortage) return;
          const route = shortage && defeatRoute(body.innerText || '');
          if (!player()) return;
          close.click();
          if(!player())return;
          if(!route){
            if(shortage)cfg.saferUntil=Math.max(cfg.saferUntil||0,now+1800000);
            return startCamp265(hud,stock,now);
          }
          cfg.saferUntil = Math.max(cfg.saferUntil || 0, now + 1800000);
          cfg.inErmos260 = false;
          exit260 = '';
          cfg.autoStop = true;
          cfg.retreatState = retreatState = {
            phase:'rest', area:route, at:now, arrived:now, restMs:250, afterStop:true
          };
          cfg.pending = null;
          save();
          notice('Conferindo estoque e rota de risco baixo até o nível ' + fmt(route) + '.');
        }

        function renderRescue() {
          const label = document.createElement('section');
          label.innerHTML =
            '<label><input name="rescue" type="checkbox"> Recuar para o acampamento</label><label>Vida para recuar (%)<input type="number" name="hpLimit" min="5" max="50" step="1" required></label><p class="muted">Caça comum · recua também com ' +
            escapeStock() +
            ' poções ou menos. Volta com vida cheia e pelo menos ' +
            safeReturnStock() +
            ' poções. Retoma após desmaio sem poções e reposição. Após 2 recuos por vida baixa em 10 min na mesma área, desce uma área e segura o avanço por 30 min. Preserva pausas manuais. Com a aba oculta, o limite de recuo sobe para 45% se for menor. A Gigi antecipa as poções no modo adaptativo e pausa o avanço. Se a aba for suspensa, a Gigi também para.</p><p class="good" data-rescue></p>';
          const mini=document.createElement('button');
          mini.type='button';mini.textContent='Abrir miniplayer do jogo';
          mini.onclick=()=>{
            const native=q('#miniB[data-a=mini]');
            if(!native||native.disabled||!player())return notice('Miniplayer indisponível neste navegador.');
            native.click();
          };
          label.append(mini);
          card.append(label);
          const check = label.querySelector('[name=rescue]'),
            limit = label.querySelector('[name=hpLimit]');
          check.checked = cfg.rescue;
          limit.value = cfg.hpLimit;
          label.querySelector('[data-rescue]').textContent =
            cfg.rescueMessage || 'Aguardando a caçada.';
          check.onchange = () => {
            cfg.rescue = check.checked;
            cfg.autoStop = false;
            cfg.manualAt = Date.now();
            cfg.retreatState = retreatState = { phase: 'idle' };
            rescueStatus(cfg.rescue ? 'Monitorando vida.' : 'Recuo desligado.');
            save();
          };
          limit.onchange = () => {
            if (!limit.reportValidity()) {
              limit.value = cfg.hpLimit;
              return;
            }
            cfg.hpLimit = Number(limit.value);
            save();
          };
        }
        function rescueStatus(message) {
          cfg.rescueMessage = message;
          host.dataset.rescue=message;
          const line = card?.querySelector('[data-rescue]');
          if (line) line.textContent = message;
        }
        function confirmedRest(cfg,route,now){
          const i=levels.indexOf(route.area);
          if(i<0||cfg.manualCamp||!cfg.rescue||!route.healthRetreat)return;
          const times=(cfg.lowLifeTrips||[]).filter(x=>x.area===route.area&&now-x.at>=0&&now-x.at<=600000);
          times.push({area:route.area,at:now});
          cfg.lowLifeTrips=times.slice(-2);
          if(times.length<2||i===0)return;
          const next=levels.slice(0,i).filter(x=>x<=cfg.limit).at(-1);
          if(!next)return;
          cfg.lowLifeTrips=[];
          cfg.saferUntil=now+1800000;
          route.area=next;
          route.safer=true;
          return 'Dois recuos por vida baixa em 10 min. Voltando ao nível '+fmt(next)+' por pelo menos 30 min.';
        }
        let lastVitals, deathCount, lastCheck=0, lastCamp=0, lastLine='';
        // O HUD não informa quem sofreu Ferida. Em áreas elegíveis só aumentamos
        // a margem depois de dano observado, sem afirmar que o efeito está ativo.
        function forecast255(previous,rates,area,now,limit,poison){
          const same=previous?.area===area && previous.rates?.length===rates.length &&
            now>=previous.at && now-previous.at<2500;
          const old=same?previous:null;
          const venomUntil=poison?now+4000:(old?.venomUntil||0);
          const hits=rates.map((v,i)=>old?Math.max(0,old.rates[i]-v):0);
          const bleedUntil=hits.map((hit,i)=>area>100 && hit>=1?now+10000:(old?.bleedUntil[i]||0));
          // Quedas sucessivas em intervalos curtos podem ser pequenas por atualização.
          const history=(old?.history||[]).filter(v=>now-v.at<=1400);
          if(!history.length||now-history.at(-1).at>=100)history.push({at:now,rates});
          const drops=rates.map((v,i)=>Math.max(hits[i],...history.map(t=>t.rates[i]-v)));
          const bursts=drops.map((drop,i)=>drop>=12?
            Math.max(Math.ceil(drop),old?.until[i]>now?old.bursts[i]:0):
            old?.until[i]>now?old.bursts[i]:0);
          const until=drops.map((d,i)=>d>=12?now+1800:(old?.until[i]||0));
          let danger=limit, risk='';
          for(const [i,pct] of rates.entries()){
            const wound=bleedUntil[i]>now, venom=venomUntil>now;
            const margin=Math.min(60,limit+bursts[i]+(wound?4:0)+(venom?6:0));
            if(pct<=margin&&margin>=danger){
              danger=margin;
              risk=venom?'risco de veneno':wound?'risco de Ferida':bursts[i]?'queda rápida de vida':'';
            }
          }
          return {area,at:now,rates,history,venomUntil,bleedUntil,bursts,until,danger,risk};
        }
        function teamLife(bar,health,area,now,limit){
          const bars=[...bar.querySelectorAll('.htm > i')];
          const rates=bars.map(el=>{
            if(el.classList.contains('dn'))return 0;
            const raw=el.querySelector('b')?.style.height;
            return /^\d+(?:\.\d+)?%$/.test(raw)?parseFloat(raw):NaN;
          });
          const valid=rates.length>=2&&rates.length<=4&&rates.every(v=>v>=0&&v<=100);
          const main=health?.maxHp>0?100*health.hp/health.maxHp:NaN;
          if(!valid&&!Number.isFinite(main))return;
          const percent=valid?Math.min(...rates,Number.isFinite(main)?main:100):main;
          const selected=bars.findIndex(el=>el.classList.contains('sel'));
          if(valid&&selected>=0&&Number.isFinite(main))rates[selected]=Math.min(rates[selected],main);
          const forecast=forecast255(lastVitals,valid?rates:[main],area,now,limit,
            !!q('#rFight .tg .sty.veneno'));
          traceHeal256(bar,valid?rates:[main],area,now,forecast);
          const down=valid&&rates.some(v=>v===0);
          lastVitals={...forecast,percent,
            stock:hudStock(),hidden:document.hidden,down};
          return {hp:Math.max(1,Math.round(percent*100)),maxHp:10000,limit:forecast.danger,risk:forecast.risk,down};
        }
        function checkDeath(now){
          if(now-lastCheck<900)return;
          lastCheck=now;
          const raw=q('#cSess')?.textContent.match(/Mortes\s*([\d.]+)/)?.[1];
          if(!raw)return;
          const count=num(raw),prev=deathCount;
          if(!Number.isSafeInteger(count))return;
          deathCount=count;
          if(prev==null&&count>0&&lineupCfg.seenDeaths!==count)lineupCfg.lastWipe=now;
          lineupCfg.seenDeaths=count;
          if(prev==null||count<=prev)return;
          lineupCfg.lastWipe=now;lineupCfg.next=0;
          if(inErmos260()||cfg.inErmos260){cooldown260('Desmaio nos Ermos. Voltando à caça comum.',3600000);exit260=cfg.ermosReason260;save()}
          const v=lastVitals;
          const detail=v&&now-v.at<30000?'Última leitura · '+Math.ceil(v.percent)+'% de vida mínima · '+(v.stock??'?')+' poções · '+(v.hidden?'aba oculta':'aba visível'):'Sem leitura recente de vida';
          const step=lastAttempt&&now-lastAttempt<30000?(lastCamp>=lastAttempt?'último recuo confirmado':'recuo pedido sem confirmação'):'sem pedido recente de recuo';
          notice('Morte registrada · '+detail+' · '+step+'.');
        }
        // O nível 150 comum e os Ermos têm o mesmo número. Identificar pelo nome.
        function ermosName263(){
          // Só a identificação da luta, nunca o seletor de dificuldade ou o chat.
          const node=q('#hud .tl');
          if(!node)return '';
          const clean=x=>(x||'').replace(/\s+/g,' ').trim();
          const title=clean(node.querySelector('b')?.textContent);
          const sub=clean(node.querySelector('span')?.textContent);
          if(/Acampamento|Arena|Chefe|Guardião|Raid|Lenda/i.test(title+' '+sub))return '';
          const region=sub.replace(/^Nv\.?\s*[\d.]+\s*[·•–-]\s*/i,'');
          let legacy='';
          for(const name of [title,region]){
            const m=name.match(/^Ermos(?:\s*(?:[·•#–-]\s*)?(?:Nv\.?|Nível|Dificuldade)?\s*(\d+|I+))?(?:\s*[·•–-]\s*Drops raros)?$/i);
            if(m?.[1])return 'Ermos '+m[1].toUpperCase();
            if(m)legacy='Ermos';
          }
          return legacy;
        }
        function inErmos260(){return !!ermosName263()}
        function route260(danger){
          const n=[cfg.ermosOrigin260,cfg.lastHunt,cfg.lastArea].find(x=>levels.includes(x))||125;
          return levels.filter(x=>x<=Math.min(cfg.limit,n,danger?125:Infinity)).at(-1);
        }
        function cooldown260(reason,ms=1800000){
          cfg.ermosCooldown260=Math.max(cfg.ermosCooldown260||0,Date.now()+ms);
          cfg.ermosReason260=reason;
        }
        let exit260='',retry260=0;
        function enterErmos260(){
          const now=Date.now();
          const stop=why=>{cfg.ermosReason260=why;return false};
          if(inErmos260())return false;
          if(cfg.ermosSent260){
            if(now-cfg.ermosSent260<15000)return true;
            cfg.ermosSent260=0;
            cooldown260('Entrada nos Ermos sem confirmação.',300000);save();return false;
          }
          if(!canProbe278()||!player()||!cfg.enabled||!cfg.rescue||!clearGame()||!host.isConnected||
              cfg.pending||cfg.manualCamp||now-lastMove<1800||now<cfg.until||now<cfg.saferUntil||
              now<cfg.ermosCooldown260||now<retry260||retreatState.phase!=='idle'||
              policy.pending||policy.wait||backgroundStale()||now-lineupCfg.lastWipe<600000)
            return stop('Aguardando condições seguras para entrar.');
          const hud=q('#hud'),area=num(hud?.querySelector('.tl span')?.textContent.match(/^Nv\.?\s*([\d.]+)\s*·/)?.[1]);
          const idx=levels.indexOf(area),fight=q('#rFight')?.textContent||'',profile=q('.prof');
          if(!profile||!(heroLevel(profile)>=150)||idx<0||area>cfg.limit||
            !hud.textContent.includes('· '+regionAt(idx))||!/Combate\s*lutando/i.test(fight)||
            !/risco\s*:?\s*baixo/i.test(fight)||!hud.querySelector('button[data-a=camp]')?.offsetWidth)
            return stop('Aguardando uma caça comum com risco baixo.');
          const hp=lastVitals;
          if(!hp||hp.area!==area||now-hp.at>2500||hp.down||!(hp.percent>=90)||
            hp.rates.length<(party?.members?.length||0)+1||hp.bursts.some(n=>n>=12)||
            !(hudStock()>=Math.max(12,safeReturnStock(),escapeStock()+5)))
            return stop('Aguardando equipe com 90% de vida e estoque de cura seguro.');
          const panel=q('#panel'),tab=q('.tab[data-k=mapa]');
          const can=el=>!!el?.offsetWidth&&!el.disabled&&!el.classList.contains('lock')&&el.getAttribute('aria-disabled')!=='true';
          if(!can(tab)||!panel)return stop('Mapa indisponível.');
          retry260=now+60000;
          let close;
          tab.click();
          try{
            const pin=panel.querySelector('button.wpe[data-a=wreg][data-i=e]');
            if(!can(pin)||pin.querySelector('b')?.textContent.trim()!=='Ermos')return stop('Ermos bloqueados ou mapa não reconhecido.');
            pin.click();
            const body=q('#mbody');
            if(!body||!q('#modal')?.offsetWidth)return stop('Mapa dos Ermos indisponível.');
            const label=(body.innerText||body.textContent||'').replace(/\s+/g,' ').trim();
            const legacy=/^Ermos\b.*\b150\b/.test(body.querySelector('h3')?.textContent.trim()||'');
            const current=/\bErmos\s+Monstros de nível 150\b/i.test(label);
            if(!legacy&&!current&&!/\bErmos\b/.test(label))return stop('Janela diferente dos Ermos. Entrada pausada.');
            close=body.querySelector('[data-a=mclose]');
            if(!close){
              const cancel=[...body.querySelectorAll('button')].filter(el=>el.textContent.trim()==='Fechar');
              if(cancel.length===1)close=cancel[0];
            }
            if(!legacy&&!(current&&/\bErmos 1\s+Selo\b/i.test(label))){
              retry260=now+600000;
              return stop('Ermos sem dificuldade inicial confirmada. Mantendo a caça comum.');
            }
            const buttons=body.querySelectorAll('button[data-a=whunt][data-e="0"]'),b=buttons[0];
            if(!can(close)||buttons.length!==1||!can(b)||b.textContent.trim()!=='Caçar aqui'||!player()||
              !canProbe278()||policy.pending||!policy.buy||!nativeCheck('autopot')?.checked||
              !(hudStock()>=Math.max(12,safeReturnStock(),escapeStock()+5))||
              !simGate({action:'Mapa',item:'Ermos',benefit:'Caça comum com risco baixo · recuo protegido'}))
              return stop('Aguardando confirmação da rota dos Ermos.');
            cfg.ermosOrigin260=area;cfg.ermosSent260=now;exit260='';samples=[];
            cfg.ermosReason260='Entrada nos Ermos solicitada.';save();b.click();return true;
          }finally{
            if(close&&q('#modal')?.offsetWidth&&q('#mbody')?.contains(close))close.click();
            if(panel.offsetWidth&&panel.querySelector('[data-a=wreg]'))q('.side [data-a=pclose]')?.click();
          }
        }
        function leaveErmos260(reason){
          if(!cfg.rescue||!player()||!inErmos260())return false;
          if(retreatState.phase!=='idle')return true;
          exit260=String(reason||'Retomando a caça comum.');
          rescue();
          return retreatState.phase!=='idle'||!!exit260;
        }
        function rescue(freezing=false) {
          if(paused266())return;
          if (!cfg.rescue || !player() || !host.isConnected) return;
          checkDeath(Date.now());
          const hud = q('#hud'),
            bar = q('#hpw'),
            fight = q('#rFight')?.textContent || '';
          if (!hud || !bar) return;
          const text = hud.textContent,
            area = num(text.match(/Nv\s*([\d.]+)\s*·/)?.[1]),
            idx = levels.indexOf(area);
          const wild=inErmos260();
          const hunt =
            (wild||idx >= 0 &&
            text.includes('· ' + regionAt(idx)) &&
            !/Ermos|Arena|Lenda|Chefe|Dark|Raid|Guardião/i.test(text)) &&
            /Combate\s*lutando/i.test(fight);
          const title = hud.querySelector('.tl b')?.textContent.trim()||hud.querySelector('.tl')?.innerText?.trim().split('\n')[0];
          const empty = title === 'Sem poções';
          const camp =
            (empty || title === 'Acampamento') &&
            /Combate\s*parado/i.test(fight);
          if (hunt) {
            if(wild&&(!cfg.inErmos260||cfg.ermosSent260)){
              cfg.inErmos260=true;cfg.ermosSent260=0;cfg.manualCamp=false;
              cfg.ermosReason260='Caçando nos Ermos.';notice(cfg.ermosReason260);save();
            }else if(!wild&&cfg.inErmos260){cfg.inErmos260=false;exit260='';save()}
            if (!wild && (cfg.lastHunt !== area || !cfg.lastHuntAt || cfg.lastHuntAt <= cfg.manualAt)) {
              cfg.manualCamp = false;
              cfg.lastHunt = area;
              cfg.lastHuntAt = Date.now();
              save();
            }
            if (!wild && retreatState.phase === 'return') {
              cfg.resumedAt = Date.now();
              cfg.autoStop = false;
              cfg.retreatState = retreatState = { phase: 'idle', lastReturn: Date.now() };
              notice(
                'Caça retomada · ' +
                  regionAt(idx) +
                  ' · nível ' +
                  fmt(area) +
                  ' · ' +
                  hudStock() +
                  ' poções.',
              );
            }
          }
          if(!camp)campSince265=0;
          if(camp&&(!cfg.camp294||cfg.camp294.left)){
            cfg.camp294={at:Date.now()};save();
          }else if(hunt&&cfg.camp294&&!cfg.camp294.left){
            cfg.camp294.left=Date.now();save();
          }
          if((retreatState.start265&&!cfg.enabled)||((retreatState.start265||retreatState.afterStop)&&cfg.manualCamp)){
            cfg.retreatState=retreatState={phase:'idle'};save();return;
          }
          if(camp&&cfg.inErmos260&&!cfg.manualCamp&&retreatState.phase==='idle'&&exit260){cfg.retreatState=retreatState={phase:'rest',area:route260(true),at:Date.now(),arrived:Date.now(),restMs:250,safer:true};exit260='';save()}
          if (camp && (retreatState.phase === 'idle' || (empty && !retreatState.afterStop && !retreatState.start265)))
            restoreAfterStock(hud, hudStock());
          if (camp && ((empty&&!(hudStock()>=safeReturnStock())) || policy.pending || cfg.manualCamp)) return;
          if (!hunt && retreatState.phase === 'idle') return;
          let health = mapLife(bar),
            potions = num(bar.textContent.match(/Poções:\s*([\d.]+)/)?.[1]);
          const now=Date.now();
          let threshold=document.hidden?Math.max(45,cfg.hpLimit):cfg.hpLimit;
          if(hunt){
            if(wild)threshold=Math.max(threshold,document.hidden?60:50);
            const life=teamLife(bar,health,wild?150.5:area,now,threshold);
            if(life){health=life;threshold=life.limit}
          }else if(camp){
            lastVitals=undefined;
            if(health&&[...bar.querySelectorAll('.htm > i')].some(e=>e.classList.contains('dn')||parseFloat(e.querySelector('b')?.style.height)<100))health={hp:1,maxHp:2};
          }
          if(!health)return;
          const {hp,maxHp}=health;
          const unsafe=freezing===true||backgroundStale();
          if(camp&&unsafe){rescueStatus('Aguardando dados recentes antes de voltar.');return}
          const critical260=unsafe||!Number.isSafeInteger(potions)||potions<=Math.max(escapeStock()+2,5)||hp*100<=threshold*maxHp;
          const shortage = unsafe || (wild ? (critical260||!!exit260) : Number.isSafeInteger(potions) && potions <= escapeStock());
          if (hunt && retreatState.phase === 'idle' && !shortage && hp * 100 > threshold * maxHp)
            return;
          const buttons = hunt
            ? [...hud.querySelectorAll('button[data-a=camp]')].filter(
                (b) =>
                  b.offsetWidth &&
                  !b.disabled &&
                  b.getAttribute('aria-disabled') !== 'true' &&
                  b.innerText.trim() === 'Acampamento' &&
                  !b.closest('#panel,#modal'),
              )
            : [];
          if(camp&&retreatState.phase==='rest'&&retreatState.area>cfg.limit){
            const bounded=levels.filter(x=>x<=cfg.limit).at(-1);
            if(bounded){retreatState.area=bounded;retreatState.safer=true}
          }
          const index = levels.indexOf(retreatState.area);
          const ready = hunt
            ? buttons.length === 1 && now - lastAttempt > 3500
            : camp &&
              index >= 0 &&
              now >= (retreatState.retryAt || 0) &&
              levels[index] <= cfg.limit &&
              clearGame() &&
              now - lastMove > 1800;
          const result = emergencyStep(retreatState, {
            now,
            hp,
            maxHp,
            potions,
            mode: hunt ? 'hunt' : camp ? 'camp' : 'other',
            area: hunt ? (wild?'ermos':area) : null,
            enabled: cfg.rescue,
            ready,
            threshold,
            shortage,
          });
          if(result.action==='retreat'){
            result.state.healthRetreat=hp*100<=threshold*maxHp;
            if(health.down)result.reason='Aliado caído ou com vida crítica. Recuando.';
            else if(!shortage)result.reason='Recuo · vida mínima da equipe em '+Math.ceil(hp*100/maxHp)+'%'+
              (health.risk?' · '+health.risk:'')+'.';
            if(unsafe)result.reason='Recuo preventivo · '+(freezing===true?'aba entrando em suspensão.':'sem atualização recente do jogo.');
          }
          if(wild&&result.action==='retreat'){
            result.state.ermos260=true;
            result.state.fallback260=route260(critical260);
            result.reason=critical260?'Ermos · recuo preventivo · vida mínima '+Math.ceil(hp*100/maxHp)+'% · '+(potions||0)+' poções.':'Ermos · '+exit260;
            cooldown260(result.reason,critical260?1800000:600000);save();
          }
          if(camp&&retreatState.phase==='rest'&&now<retreatState.retryAt&&result.reason==='Aguardando acesso à área anterior.')return;
          if(camp&&retreatState.phase==='retreat'&&result.state.phase==='rest'){
            if(result.state.ermos260){
              result.state.area=result.state.fallback260||route260(true);
              result.state.safer=true;cfg.inErmos260=false;exit260='';cfg.saferUntil=cfg.ermosCooldown260;
              notice('Retorno pela caça comum · nível '+fmt(result.state.area)+'.');
            }
            lastCamp=now;
            if(result.state.healthRetreat){watch255.retreats++;lineupCfg.lastWipe=now;lineupCfg.next=0}
            notice('Recuo confirmado · equipe no acampamento.');
            const lower=!result.state.ermos260&&confirmedRest(cfg,result.state,now);
            if(lower){notice(lower);result.reason=lower}
          }
          const changed = retreatState.phase !== result.state.phase;
          retreatState = cfg.retreatState = result.state;
          const waitingOnFormation = camp && result.reason === 'Aguardando acesso à área anterior.' &&
            q('#fpan:not([hidden])');
          rescueStatus(waitingOnFormation ? 'Aguardando fechar a Formação para retomar a caça.' : result.reason);
          if (result.action === 'retreat') {
            lastAttempt = now;
            cfg.pending = null;
            cfg.lastArea = wild?result.state.fallback260:area;
            cfg.until = now + 600000;
            buttons[0].click();
            if(wild)save();
            notice(result.reason);
            return;
          }
          if (result.action === 'return') {
            hold = '';
            if (!advance(index, true)) {
              const lower=index>0&&(/acima do limite/.test(hold)||(retreatState.start265||retreatState.afterStop)&&!hold&&retreatState.misses>=1);
              if (lower) {
                retreatState.safer=true;
                cfg.saferUntil=Math.max(cfg.saferUntil||0,now+600000);
                retreatState.area = levels[index - 1];
                hold += ' Tentando a área anterior.';
              }
              cfg.retreatState = retreatState = {
                ...retreatState,
                phase: 'rest',
                misses:lower?0:(retreatState.misses||0)+1,
                retryAt: now + (lower?500:Math.min(15000,1500*2**Math.min(4,retreatState.misses||0))),
              };
              rescueStatus(hold || 'Área indisponível. Conferindo a rota.');
            } else {
              cfg.lastArea = levels[index];
              cfg.until = now + 600000;
            }
            notice(cfg.rescueMessage);
          }
          if (changed) save();
        }

        function status(txt) {
          cfg.message = txt;
          if (card) card.querySelector('[data-status]').textContent = txt;
        }
        function render(container) {
          card = document.createElement('section');
          card.className = 'card';
          card.innerHTML =
            '<h2>Mapa</h2><label><input type="checkbox" name="autoMap"> Avançar na caça</label><label>Risco ' +
            'máximo<select name="maxRisk"><option value="0">Baixo</option><option value="1">Médio</option>' +
            '<option value="2">Alto</option></select></label><p class="muted" data-risk></p><label>Nível ' +
            'máximo da área<input type="number" min="1" max="159000" step="1" required name="maxArea">' +
            '</label><p class="good" data-status></p><p class="muted">Avança uma área por vez, com pelo ' +
            'menos 2 min entre trocas e 50% de vida. Pausa após morte, sem poções ou ao mudar a rota ' +
            'manualmente. A cada área mede pelo menos 90 s de consumo. Sem margem para repor poções, ' +
            'segura o avanço. Com recuo ativo, duas perdas seguidas de 90 s sob risco permitem descer ' +
            'uma área de risco menor e manter a proteção por 30 min.</p>';
          renderRescue();
          const enabled = card.querySelector('[name=autoMap]'),
            limit = card.querySelector('[name=maxArea]');
          const risk = card.querySelector('[name=maxRisk]');
          const explain = () => {
            risk.value = String(cfg.risk);
            card.querySelector('[data-risk]').textContent = [
              'Só risco baixo.',
              'Aceita risco baixo ou médio.',
              'Aceita risco baixo, médio ou alto. A chance de desmaiar e perder XP pode aumentar.',
            ][cfg.risk];
          };
          risk.onchange = () => {
            if (!['0', '1', '2'].includes(risk.value)) return;
            cfg.risk = Number(risk.value);
            explain();
            if (cfg.enabled && !cfg.pending && !(Date.now() < cfg.until))
              status('Limite salvo. Aguardando a próxima leitura.');
            save();
          };
          explain();
          enabled.checked = cfg.enabled;
          limit.value = cfg.limit;
          function reset() {
            samples = [];
            cfg.pending = null;
            cfg.lastArea = null;
            cfg.until = 0;
            cfg.deaths = null;
            status(cfg.enabled ? 'Aguardando a próxima leitura da caça.' : 'Avanço desligado.');
            save();
          }
          enabled.onchange = () => {
            cfg.enabled = enabled.checked;
            reset();
          };
          limit.onchange = () => {
            if (!limit.reportValidity()) {
              limit.value = cfg.limit;
              return;
            }
            cfg.limit = Number(limit.value);
            reset();
          };
          status(
            cfg.enabled
              ? cfg.message || 'Aguardando a primeira leitura da caça.'
              : 'Avanço desligado.',
          );
          const before = container.querySelector('#potForm')?.closest('section');
          if (before) before.before(card);
          else container.append(card);
        }
        function pause(ms, message) {
          cfg.until = Date.now() + ms;
          status(message + ' Até ' + new Date(cfg.until).toLocaleTimeString('pt-BR') + '.');
          notice('Mapa · ' + cfg.message);
        }
        function tick() {
          if(cfg.ermosSent260 && Date.now()-cfg.ermosSent260<15000)return;
          if (document.hidden||ai.trial || !cfg.enabled || !clearGame() || retreatState.phase !== 'idle') return;
          const now = Date.now(),
            profile = q('.prof'),
            fight = q('#rFight')?.textContent || '';
          if (!profile || !player() || !/Combate\s*lutando/i.test(fight)) return;
          const hud = q('#hud')?.textContent || '',
            hp = q('#hpw')?.textContent || '';
          const area = num(hud.match(/Nv\s*([\d.]+)\s*·/)?.[1]),
            i = levels.indexOf(area);
          if (
            i < 0 ||
            !hud.includes('· ' + regionAt(i)) ||
            /Ermos|Arena|Lenda|Chefe|Dark|Raid|Guardião/i.test(hud)
          )
            return;
          const deaths = num(q('#cSess')?.textContent?.match(/Mortes\s*([\d.]+)/i)?.[1]);
          const pots = num(hp.match(/Poções:\s*([\d.]+)/)?.[1]);
          const latestSample = samples.at(-1);
          if (!Number.isFinite(deaths)) return status('Aguardando o contador de mortes.');
          const died = cfg.deaths != null && deaths > cfg.deaths;
          cfg.deaths = deaths;
          if (died) {
            cfg.pending = null;
            cfg.lastArea = area;
            return pause(15 * 60000, 'Morte detectada. Avanço pausado.');
          }
          if (cfg.pending) {
            const target = cfg.pending;
            if (area === target) {
              cfg.pending = null;
              cfg.lastArea = area;
              status('Caçando em ' + regionAt(i) + ' · nível ' + fmt(area) + '.');
              notice('Mapa · ' + cfg.message);
              return;
            }
            if (now < cfg.until) return;
            cfg.pending = null;
            cfg.lastArea = area;
            cfg.enabled = false;
            if (card) card.querySelector('[name=autoMap]').checked = false;
            status('Troca não confirmada. Confira o mapa e reative o avanço.');
            return notice('Mapa · ' + cfg.message);
          }
          if (cfg.lastArea != null && cfg.lastArea !== area) {
            cfg.lastArea = area;
            return pause(10 * 60000, 'Mudança de área detectada. Rota preservada.');
          }
          cfg.lastArea = area;
          if(now<cfg.saferUntil)return status('Proteção da caça · manter área até '+new Date(cfg.saferUntil).toLocaleTimeString('pt-BR'));
          if (now < cfg.until) return;
          if (cfg.manualCamp || policy.pending || policy.wait) return;
          if (!(pots >= safeReturnStock())) return status('Aguardando estoque seguro de poções.');
          const health = mapLife(q('#hpw'));
          if (!health || health.hp < 0.5 * health.maxHp)
            return status('Aguardando pelo menos 50% de vida.');
          const hero = heroLevel(profile);
          if (!Number.isSafeInteger(hero) || hero <= 0)
            return status('Aguardando o nível do herói.');
          const current = latestSample?.area === area && latestSample.type === purchase256() &&
            latestSample.deaths === deaths && now >= latestSample.at && now - latestSample.at <= 10000 &&
            huntWindow(latestSample);
          if (!current) return status('Aguardando 90 s de dados da área ' + fmt(area) + '.');
          const down = cfg.rescue && i > 0 && current.loss && huntWindow(current.first)?.loss;
          if (current.paused && !down)
            return status('Sem margem para repor as poções na área ' + fmt(area) + '. Reavaliando a caça.');
          const target = down ? i - 1 : i + 1;
          const next = levels[target];
          if (!next || next > cfg.limit)
            return status('Limite alcançado na área ' + fmt(area) + '.');
          if (next > hero)
            return status('Área ' + fmt(area) + ' · próxima no nível ' + fmt(next) + '.');
          hold = '';
          if (!advance(target, false, current))
            return status(hold || 'Aguardando a área ' + fmt(next) + ' ficar disponível.');
          cfg.pending = next;
          cfg.until = now + 120000;
          if (down) {
            cfg.saferUntil = now + 1800000;
            notice('Duas perdas seguidas com risco. Buscando o nível ' + fmt(next) + ' por 30 min.');
          }
          samples = [];
          status('Confirmando a área ' + fmt(next) + ' em ' + regionAt(target) + '.');
          save();
        }
        function heroLevel(profile) {
          return num(profile.querySelector('.lvn')?.textContent.trim());
        }
        function forecastArea(txt, rank, index, e) {
          // A prévia da própria área já pondera o equipamento, a formação e o risco.
          // O custo de cura no destino é desconhecido. Use o consumo observado como cenário.
          const b = finances();
          const amounts = [
            ...txt.matchAll(
              /(?:^|[\s·])((?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?(?:\s*(?:mil|mi|bi))?)\s*ouro\s*\/\s*h\b/gi,
            ),
          ];
          const gross = amounts.length === 1 ? lowerGold(amounts[0][1]) : null;
          const item = regionAt(index) + ' · Nv ' + fmt(levels[index]);
          const risk = riskNames[rank].toLowerCase();
          const role = solo ? 'solo' : position || 'equipe';
          const base = 'Risco ' + risk + ' · ' + role;
          const send = (benefit, reason = '') => {
            const ok = simGate({ action: 'Mapa', item, gold: 0, benefit, reason });
            if (reason || !ok) hold = reason || 'Aguardando margem para avançar.';
            return !reason && !!ok;
          };
          if (!Number.isSafeInteger(gross))
            return send(base, 'Sem previsão de ouro/h para a próxima área.');
          if (!e?.ready || !Number.isFinite(e.cost) || !(e.unit > 0))
            return send(
              base + ' · ' + fmt(gross) + ' ouro/h brutos',
              'Aguardando 90 s de combate e custo das poções.',
            );
          const margin = gross - e.cost;
          const result =
            base +
            ' · ' +
            fmt(gross) +
            ' brutos − ' +
            fmt(e.cost) +
            ' de cura = ' +
            fmt(margin) +
            ' ouro/h se o consumo continuar igual.';
          const down = levels[index] < e.area;
          if (down && (!cfg.rescue || !e.loss || rank >= e.risk || gross <= 0))
            return send(result, 'A área anterior precisa ter risco menor e renda positiva.');
          if (!down && (margin <= 0 || e.paused))
            return send(
              result,
              'Próxima área sem margem após a cura (' + fmt(margin) + ' ouro/h).',
            );
          // Verifica a reposição para o primeiro minuto sem tocar nas reservas do perfil.
          const currentStock = hudStock();
          if (!Number.isSafeInteger(currentStock) || !Number.isFinite(e.perHour))
            return send(result, 'Aguardando leitura do estoque de cura.');
          const deficit = Math.max(0, Math.ceil(e.perHour / 60) + escapeStock() - currentStock);
          const refill = deficit * e.unit;
          if (refill > 0 && (!policy.buy || refill > potionFunds(b)))
            return send(
              result,
              'Sem cobertura para 1 min de cura. Faltam ' +
                fmt(deficit) +
                ' poções (' +
                fmt(refill) +
                ' ouro).',
            );
          return send(result);
        }
        function advance(index, returning = false, current) {
          const r = Math.floor(index / 8),
            i = index % 8,
            s = r === 0 ? 0 : Math.floor(i / 3);
          const panel = q('#panel'),
            tab = q('.tab[data-k=mapa]');
          if (!clearGame() || !panel || !tab?.offsetWidth || tab.disabled) return false;
          tab.click();
          let close;
          try {
            const part = panel.querySelector(
              '[data-a=wpart][data-i="' + r + '"][data-s="' + s + '"]',
            );
            if (
              !part?.offsetWidth ||
              part.disabled ||
              part.classList.contains('lock') ||
              part.getAttribute('aria-disabled') === 'true'
            )
              return false;
            part.click();
            const body = q('#mbody');
            if (!body || !q('#modal')?.offsetWidth) return false;
            close = body.querySelector('[data-a=mclose]');
            const choices = body.querySelectorAll(
              'button[data-a=whunt][data-r="' + r + '"][data-i="' + i + '"]',
            );
            const target = choices[0];
            if (
              !close ||
              choices.length !== 1 ||
              !target.offsetWidth ||
              target.disabled ||
              target.classList.contains('lock') ||
              target.getAttribute('aria-disabled') === 'true' ||
              target.innerText.trim() !== 'Caçar'
            )
              return false;
            let safe = false;
            for (let el = target.parentElement; el && el !== body; el = el.parentElement) {
              const txt = el.innerText || '';
              const matches = [...txt.matchAll(/\bNv\.?\s*([\d.]+)\s*·/gi)];
              if (!matches.length) continue;
              if (
                matches.length !== 1 ||
                num(matches[0][1]) !== levels[index] ||
                /Ermos|Arena|Chefe|Dark|Guardião|Selo|Diamantes|Comprar/i.test(txt)
              )
                return false;
              if (!/risco/i.test(txt)) continue;
              const labels = [...txt.matchAll(/\brisco\s*:?\s+([a-záéíóúãêç-]+)/gi)];
              const rank = ['baixo', 'medio', 'alto'].indexOf(
                labels[0]?.[1]
                  ?.normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .toLowerCase(),
              );
              if (labels.length !== 1 || rank < 0) {
                hold = 'Área ' + fmt(levels[index]) + ' sem risco reconhecido. Aguardando.';
                return false;
              }
              const maxRisk = retreatState.start265 || retreatState.afterStop ? 0 : cfg.risk;
              if (rank > maxRisk) {
                hold =
                  'Área ' +
                  fmt(levels[index]) +
                  ' · risco ' +
                  riskNames[rank].toLowerCase() +
                  ' acima do limite ' +
                  riskNames[maxRisk].toLowerCase() +
                  '.';
                return false;
              }
              // A retomada da mesma área não depende de renda medida durante a pausa.
              if (returning) {
                if (retreatState.phase !== 'return' || retreatState.area !== levels[index]) return false;
              } else if (!cfg.enabled || !forecastArea(txt, rank, index, current)) return false;
              safe = true;
              break;
            }
            if (!safe) return false;
            target.click();
            return true;
          } finally {
            if (close && q('#modal')?.offsetWidth && q('#mbody [data-a=mclose]') === close)
              close.click();
            if (panel.offsetWidth && panel.querySelector('[data-a=wpart]'))
              q('.side [data-a=pclose]')?.click();
          }
        }
        return { tick, render, rescue, observe, ermosName263, goldRange, inErmos260, enterErmos260, leaveErmos260, vitals260:()=>lastVitals };
      }

      const mapa = createMapHelper({ state, save: mods.save, notice, clearGame });
      // Só compara o que foi observado no personagem atual. A estimativa de raros
      // não paga poções e nunca entra no saldo nem na margem de segurança.
      // Registro independente da janela mínima usada pelo piloto para decidir a rota.
      let visit263=null,lastSave263=0;
      function point263(){
        const clock=huntClock255(document.querySelector('#cSess h4 small')?.textContent||'');
        const cells=[...document.querySelectorAll('#cSess .kv > *')].map(x=>x.textContent.trim());
        function total(label){
          const i=cells.indexOf(label),v=i>=0&&mapa.goldRange(cells[i+1]);
          if(!clock||!v)return null;
          return [v.low*Math.max(60,clock.sec-1)/3600,v.high*Math.max(60,clock.sec+clock.span)/3600];
        }
        const profile=document.querySelector('.prof');
        const xp=(document.querySelector('#rBars')||profile)?.textContent.match(/%\s*([\d.]+)\s*\/\s*([\d.]+)\s*XP/i);
        const val=t=>Number(t?.replace(/\./g,''));
        return {at:Date.now(),level:val(profile?.querySelector('.lvn')?.textContent),
          xp:val(xp?.[1]),cap:val(xp?.[2]),sec:clock?.sec,span:clock?.span,
          gold:total('Ouro/h'),kills:total('Abates/h'),spent:watch255.spent,
          elapsed:watch255.elapsed,breaks:watch255.breaks};
      }
      function visitText263(v){
        const range=x=>!x?'sem precisão':x[0]===x[1]?'≈ '+fmt(x[0]):'≈ '+fmt(x[0])+' a '+fmt(x[1]);
        return v.name+' · '+new Date(v.start).toLocaleTimeString('pt-BR')+' · '+v.seconds+' s observados · '+
          (v.xp==null?'XP indisponível':fmt(v.xp)+' XP')+' · ouro bruto '+range(v.gold)+
          ' · abates '+range(v.kills)+(v.cost==null?'':' · custo estimado de poções '+fmt(v.cost)+' ouro');
      }
      function capture263(){
        const name=mapa.ermosName263();
        const fighting=/Combate\s*lutando/i.test(document.querySelector('#rFight')?.textContent||'');
        if(visit263&&(!fighting||visit263.name!==name||Date.now()-visit263.last.at>15000)){
          visit263=null;
          notice('Fim da leitura · '+visitText263(state.lastErmos263));
        }
        if(!name||!fighting)return;
        const p=point263(),first=!visit263;
        if(first)visit263={name,base:p,last:p,xp:0};
        const a=visit263.base,l=visit263.last,seconds=(p.at-a.at)/1000;
        const dx=p.level===l.level&&p.cap===l.cap?p.xp-l.xp:
          p.level===l.level+1?l.cap-l.xp+p.xp:NaN;
        if(!Number.isSafeInteger(dx)||!(p.cap>0)||!(p.level>0))visit263.xp=null;
        else if(visit263.xp!=null)visit263.xp+=dx;
        if(p.sec<l.sec||p.sec==null||p.sec-a.sec>seconds+a.span+3||
           seconds>p.sec-a.sec+p.span+3)visit263.reset=true;
        function diff(k){
          if(visit263.reset||!a[k]||!p[k])return null;
          const lo=p[k][0]-a[k][1],hi=p[k][1]-a[k][0];
          if(lo<=0||hi<lo)return null;
          return [Math.floor(lo),Math.ceil(hi)];
        }
        visit263.last=p;
        const v=state.lastErmos263={name,start:a.at,seconds:Math.floor(seconds),
          xp:seconds>=1?visit263.xp:null,gold:diff('gold'),kills:diff('kills'),
          cost:seconds>=1&&p.breaks===a.breaks&&p.elapsed-a.elapsed>=seconds*900?p.spent-a.spent:null};
        if(first||p.at-lastSave263>=10000){lastSave263=p.at;mods.save()}
      }
      // Uma troca de bônus invalida a amostra anterior, mas a contagem regressiva não.
      function boostSignature275(){
        const box=document.querySelector('#rBoost');
        if(!box)return null;
        const parts=[...box.querySelectorAll('.bt[data-bk],.bs[data-bk]')].map(el=>
          el.dataset.bk+'='+ (el.querySelector('.x,b')?.textContent.trim()||''));
        // A família identifica o ciclo do mapa. O multiplicador só vale para inimigos dela.
        const family=document.querySelector('#rBoost .bfam:not(.off) b')?.textContent?.trim();
        const event=document.querySelector('#evBar:not([hidden]) b')?.textContent?.trim();
        if(family)parts.push('familia='+family);
        if(event)parts.push('evento='+event);
        return parts.sort().join('|');
      }
      function viewer278(){
        const manifest=globalThis.chrome?.runtime?.getManifest?.();
        return manifest?.name==='Gigi'&&manifest.content_scripts?.some(s=>s.js?.includes('viewer.js'));
      }
      function canProbe278(){
        if(!document.hidden)return true;
        return !!viewer278()&&
          !backgroundStale()&&!paused266()&&lastGood259>0&&performance.now()-lastGood259<12000&&
          syncClock.status>=200&&syncClock.status<300;
      }
      function createRadar260(){
        const memo=state.ermos260??={};
        // Descartar apenas a pausa estatística da versão anterior, nunca o recuo do mapa.
        if(memo.pauseReason==='Teste encerrado. Sem referência precisa para prolongar os Ermos.'){
          memo.until=0;memo.pauseReason='';
        }
        let paidUntil297=0,anchor,prev,baseline,entered=0,stableAfter=0,choice={action:'stay',reason:'Medindo a caça atual.'};
        const minute=60000,finite=Number.isFinite;
        const curve=(level,rows)=>{
          const i=rows.findIndex(r=>r[0]>=level);
          if(i===0)return rows[0][1];
          const j=i<0?rows.length-1:i,[a,x]=rows[j-1],[b,y]=rows[j];
          return x+(y-x)*(level-a)/(b-a);
        };
        function expected(level,mult=1){
          if(!finite(level)||level<150||!finite(mult)||mult<=0)return {seal:0,fragment:0,any:0};
          const tier=level<1000?level:1000+250*Math.floor((level-1000)/250);
          const rate=curve(tier,[[150,1],[500,1.1],[750,1.15],[1000,1.25],[1500,1.5],[2250,2],[5000,3],[10000,4],[14000,5],[40000,10],[65000,20]]);
          const frag=level>=1000?.775*(1+.04*Math.floor((level-1000)/250)):
            curve(level,[[150,1],[175,.8],[200,.66],[250,.625],[300,.605],[350,.592],[400,.59],[500,.595],[600,.625],[750,.675],[1000,.775]]);
          const seal=Math.min(1,Math.round(rate*10000)/10000*mult/35000),fragment=Math.min(1,frag*mult/250000);
          return {seal,fragment,any:1-(1-seal)*(1-fragment)**5};
        }
        const cooldown=()=>Math.max(memo.until||0,state.mapAdvance?.ermosCooldown260||0);
        function decide(action,reason){
          choice={action,reason,target:memo.home};
          return choice;
        }
        function pause(reason='Pausa de segurança',ms=30*minute){
          memo.until=Math.max(memo.until||0,Date.now()+ms);
          memo.pauseReason=reason;
          anchor=null;
          return decide('stay',reason);
        }
        function observe(o={}){
          const now=Date.now(),cfg=state.mapAdvance||{},er=o.ermos===true,key=er?'ermos':'normal';
          const stay=reason=>decide('stay',reason);
          const leave=(reason,delay=30*minute)=>{
            if(!er)return stay(reason);
            if(now>=(memo.until||0))pause(reason,delay);
            return decide('leave',reason);
          };
          const level=latest?.hero||state.hero,fin=o.finance||{},econ=fin.economy||{};
          const validLevel=Number.isSafeInteger(level)&&level>=150;
          if(!o.active||o.stale||!validLevel){
            anchor=null;
            if(!o.active)prev=null;
            return stay(!validLevel?'Ermos liberam no nível 150.':o.stale?'Aguardando sincronização.':'Aguardando caça ativa.');
          }
          const equipped=(state.items||[]).filter(t=>t.equipped);
          const signature=JSON.stringify([level,boostSignature275(),position,ai.revision,equipped.map(t=>t.id+'@'+t.power).sort(),
            (party?.members||[]).map(m=>[m.id,m.line,...Object.values(m.worn||{}).map(t=>t?.id+'@'+t?.power)])]);
          const p={...watch255,at:now,area:o.area,er,signature,sec:o.clock?.sec,span:o.clock?.span,
            xp:latest?.xp,left:latest?.left,kills:latest?.kills,gold:latest?.gold,deaths:latest?.deaths,hp:o.hp};
          const last=prev;
          prev=p;
          if(er&&(!last?.er||last.area!==o.area))entered=now;
          if(!er&&last?.er&&cooldown()<=now)pause('Aguardando nova comparação.',15*minute);
          const changed=!anchor||anchor.er!==er||anchor.signature!==signature||anchor.area!==o.area||
            anchor.start!==p.start||anchor.sec>p.sec||now<anchor.at||now-anchor.at>600000||
            p.deaths<anchor.deaths||!last||now-last.at>40000;
          if(changed)anchor=p;
          const hit=last&&last.er===er&&now-last.at<6000&&last.hp-p.hp>=25;
          if(last&&(p.deaths>last.deaths||p.retreats>last.retreats)){
            pause('Morte ou recuo recente.',45*minute);
            return er?decide('leave',memo.pauseReason):stay(memo.pauseReason);
          }
          if(!er&&Number.isSafeInteger(o.area)&&o.area>0&&o.risk===0)memo.home=o.area;
          if(cfg.enabled===false||cfg.rescue===false||cfg.manualCamp||cfg.ermos===false)return stay('Caça automática ou recuo desligado.');
          if(cooldown()>now){
            const reason=(memo.pauseReason||'Pausa de segurança')+' Nova avaliação em '+Math.ceil((cooldown()-now)/minute)+' min.';
            return er?decide('leave',reason):stay(reason);
          }
          if(![p.hp,p.deaths,o.stock,o.minimum].every(finite))return er?leave('Sem leitura segura da equipe.'):stay('Conferindo a equipe.');
          if(er&&(p.hp<50||hit&&p.hp<65||o.stock<=o.minimum||o.risk>cfg.risk))
            return leave('Vida, poções ou risco fora do limite.');
          if(!er&&(p.hp<55||hit))stableAfter=now+10000;
          if(!er&&now<stableAfter)return stay('Aguardando a equipe estabilizar.');
          const funded=[fin.gold,fin.reserve,o.unit].every(finite)&&o.unit>0&&fin.gold-fin.reserve>=o.unit*Math.max(6,o.minimum);
          if(!funded||econ.paused||econ.ready&&econ.net<=0){
            if(!er)return stay('Sem margem para testar os Ermos.');
            const why=!funded?'Saldo livre insuficiente para o lote de cura.':'Renda da sessão não cobre as poções.';
            memo.lastBudget={at:now,gold:fin.gold,reserve:fin.reserve,unit:o.unit,income:fin.income,cost:econ.cost,net:econ.net};
            return leave(why);
          }
          const seconds=(now-anchor.at)/1000;
          if(seconds>=150&&[p.xp,p.kills,p.gold].every(finite)){
            const delta=huntDelta255(anchor,p);
            // Uma referência provisória não autoriza entrar nos Ermos;
            // nunca usar uma média misturada das áreas para decretar vitória nos Ermos.
            if(delta?.stable&&delta.confidence||!er&&seconds>=360){
              const accurate=!!(delta?.stable&&delta.confidence);
              const r=accurate?delta:{xp:p.xp,gold:p.gold,kills:p.kills,potionCost:econ.cost,net:p.gold-econ.cost};
              if([r.xp,r.gold,r.kills,r.potionCost,r.net].every(finite)&&r.kills>0&&r.xp>0){
                const rare=er&&finite(o.rareGold)&&o.rareGold>0?Math.round(o.rareGold*r.kills):0;
                memo[key]={area:p.area,at:now,seconds:Math.round(seconds),signature,
                  xp:r.xp,gold:r.gold,kills:r.kills,potionCost:r.potionCost,net:r.net,rare,confidence:accurate,score:null};
                if(accurate)anchor=p;
              }
            }
          }
          const fresh=r=>r&&r.signature===signature&&now>=r.at&&now-r.at<60*minute;
          const home=memo.normal,test=memo.ermos;
          // XP restante é exato dentro do mesmo nível. O ouro da sessão só valida
          // a capacidade de pagar um teste, nunca o ganho relativo das áreas.
          const measured=fresh(home)&&home.confidence&&home.area===o.area&&home.net>0;
          const probe=!er&&!measured&&o.viewer&&seconds>=90&&p.elapsed-anchor.elapsed>=seconds*900&&
            Number.isSafeInteger(p.left)&&p.left>=0&&Number.isSafeInteger(anchor.left)&&anchor.left>p.left&&
            finite(p.sec)&&finite(anchor.sec)&&p.sec>=anchor.sec&&Math.abs(p.sec-anchor.sec-seconds)<=Math.max(p.span,anchor.span)+5&&
            econ.ready&&econ.seconds>=90&&econ.net>econ.cost&&fin.gold-fin.reserve>=o.unit*Math.max(50,3*o.minimum);
          const priority=o.viewer&&o.priority297===true;
          if(priority&&econ.ready&&econ.net>0)paidUntil297=now+120000;
          if(!er){
            if(o.hidden&&!o.viewer)return stay('Aguardando aba visível ou Viewer sincronizado.');
            if(!party?.valid||!equipped.some(t=>t.slot==='Arma'&&t.power>0)||!position||ai.trial||build?.role==='Sobrevivência')
              return stay('Estabilizando equipamentos e formação.');
            if(!Number.isSafeInteger(o.area)||o.area<=0||o.area>cfg.limit||o.risk!==0)return stay('Aguardando uma caça comum com risco baixo.');
            if(o.hp<90||o.stock<Math.max(o.minimum+4,12))return stay('Teste exige 90% de vida e poções de sobra.');
            const fundedTrial=priority&&econ.seconds>=90&&econ.net>econ.cost&&fin.gold-fin.reserve>=o.unit*Math.max(50,3*o.minimum)&&
              finite(p.kills)&&p.kills>0&&finite(p.xp)&&p.xp>0;
            if(!econ.ready||!(econ.net>0)||(fin.settling&&!fin.confirmedPotion)||(!measured&&!probe&&!fundedTrial))
              return stay('Medindo o rendimento seguro na caça comum.');
            if(!priority&&fresh(test)&&test.at>(home?.at||0)&&test.score!=null&&test.score<1.06)return stay('A caça comum ainda rende mais.');
            baseline=probe?{at:now,signature,xp:(anchor.left-p.left)*3600/seconds}:null;
            return decide('enter',fundedTrial&&!measured&&!probe?'Ermos 1 · cura coberta e caça comum estável.':probe?'Teste curto dos Ermos 1 com XP observado.':'Comparar os Ermos com a caça atual.');
          }
          // A sessão precisa pagar a cura. A comparação com a área anterior é secundária.
          if(o.priority297&&/^Ermos(?: (?:1|I))?$/i.test(o.area)){
            if(!priority||!o.autoHeal297||now>paidUntil297||fin.gold-fin.reserve<o.unit*Math.max(50,3*o.minimum)){
              if(now-entered<180000||o.restock297&&o.stock>o.minimum+2&&now-entered<240000)return stay('Conferindo sincronização e reposição nos Ermos.');
              return leave('Sem confirmação recente de sincronização, saldo ou cura automática.');
            }
            const v=o.visit;
            const current=v&&v.start>=entered-10000&&v.seconds>=150&&
              Math.abs(v.start+v.seconds*1000-now)<10000;
            if((current&&finite(v.cost)&&finite(v.gold?.[1])&&v.cost>0&&v.gold[1]<=v.cost)||
               fresh(test)&&test.area===o.area&&test.at>=entered&&test.confidence&&test.net<=0)
              return leave('Poções consumindo o ganho dos Ermos.');
            return stay('Ermos 1 · prioridade ativa. Monitorando vida, poções e saldo da sessão.');
          }
          if((!fresh(home)||!home.confidence)&&now-entered>=180000){
            const v=o.visit;
            const proven=baseline?.signature===signature&&entered>=baseline.at&&entered-baseline.at<15000&&
              v&&Math.abs(v.start-entered)<10000&&v.seconds>=150&&v.seconds<600&&
              Math.abs(v.start+1000*v.seconds-now)<10000&&finite(v.xp)&&v.xp*3600/v.seconds>=baseline.xp*1.06&&
              finite(v.cost)&&v.cost>=0&&finite(v.gold?.[0])&&v.gold[0]>v.cost&&
              econ.ready&&econ.net>0&&o.stock>o.minimum+2&&now-entered<600000;
            if(proven)return stay('Ermos 1 · XP superior à origem e saldo positivo. Reavaliando a cada leitura.');
            return leave('Teste encerrado. Sem referência precisa para prolongar os Ermos.');
          }
          if(!fresh(home)||home.net<=0){
            if(now-entered>6*minute)return leave('Voltar para medir a caça comum com esta equipe.');
            return stay('Medindo os Ermos com a nova equipe.');
          }
          if(!fresh(test)||test.area!==o.area||test.at<entered){
            if(now-entered>=8*minute)return leave('Amostra dos Ermos insuficiente.');
            return stay('Medindo XP, ouro e poções nos Ermos.');
          }
          if(!test.confidence||!home.confidence)return leave('Comparação imprecisa. Manter a caça comum.',45*minute);
          if(test.net<=0)return leave('Poções consumindo o ganho dos Ermos.');
          // Banca curta dá peso maior ao ouro garantido. Valor de revenda é só desempate.
          const short=fin.gold-fin.reserve<Math.max(1,fin.reserve/4,o.unit*60);
          const goldWeight=short?.62:.38;
          const xpRatio=test.xp/Math.max(1,home.xp),netRatio=test.net/Math.max(1,home.net);
          const gain=Math.min(.08,test.rare/Math.max(1,home.net)*.25);
          test.score=(1-goldWeight)*Math.min(2,xpRatio)+goldWeight*Math.min(2,netRatio)+gain;
          if(xpRatio<.7||short&&netRatio<.95||test.score<1.06)return leave('Caça comum compensa mais após as poções.');
          return stay('Ermos rendendo mais com a equipe atual.');
        }
        return {observe,pause,expected,summary:()=>choice.reason,stats:()=>({...choice,cooldown:cooldown(),normal:memo.normal||null,ermos:memo.ermos||null})};
      }

      const radar260=createRadar260(),pref260=state.ermosPrefs260??{enabled:true};
      state.ermosPrefs260=pref260;
      const rares260=['Selo de Chefe','Fragmento de Ovo de Mascote','Fragmento de Rédea','Fragmento de Trilho','Pó Estelar','Osso do Altar'];
      let quoteBook260,quoteAt260=0,values260={},status260='Medindo a caça',lastDecision260=0,uiAt260=0,lastMode260=null;
      function logRare260(text,at){
        const found=text.match(/Drop raro:\s*(.+)/i);
        if(!found||!mapa.inErmos260())return;
        const name=rares260.find(n=>found[1].trim()===n);
        if(!name)return;
        const log=state.ermosDrops260??={counts:{},last:[]};
        log.counts[name]=(log.counts[name]||0)+1;
        log.last.unshift({at,name});log.last.length=Math.min(20,log.last.length);
      }
      function rareGold260(prob,now){
        if(!globalBook||!globalBook.total||globalBook.total!==globalBook.rows.length||now-globalBook.at>900000)return 0;
        if(quoteBook260!==globalBook||now-quoteAt260>60000){
          quoteBook260=globalBook;quoteAt260=now;values260={};
          const rows=globalBook.rows.filter(r=>r.cur==='ouro'&&!r.me&&!r.ownBuy&&r.buyer>0&&rares260.includes(r.name));
          for(const r of groupedMarket({at:globalBook.at,rows},86400)){
            if(r.people>=3&&r.n>=4&&r.big<=r.qty*.5&&r.unitMedian>0)
              values260[r.name]=Math.floor(Math.min(r.median,r.unitMedian)*.85);
          }
        }
        return rares260.reduce((n,name,i)=>n+(values260[name]||0)*(i?prob.fragment:prob.seal),0);
      }
      function ermosCard260(){
        const card=document.createElement('section');card.className='card';card.id='ermos260';
        card.innerHTML='<div class="directRow"><strong>Ermos · nível 150</strong><button type="button" class="directSwitch" role="switch" aria-label="Escolher os Ermos automaticamente"></button></div><p id="mine260" style="margin:5px 0;color:#ffdb81"></p><p id="camp261" style="margin:5px 0;color:#c9fa88"></p><p id="oven261" style="margin:5px 0;color:#ffdb81"></p><p id="where260" style="margin:5px 0"></p><details><summary>Comparar caças e ver raros</summary><div style="white-space:pre-line"></div></details>';
        card.querySelector('button').onclick=()=>{
          pref260.enabled=pref260.enabled===false;mods.save();
          status260=pref260.enabled?'Medindo a caça':'Escolha automática desligada';
          paint260(true);
        };
        card.querySelector('details').ontoggle=()=>paint260(true);
        return card;
      }
      function paint260(force=false){
        if(document.hidden||sheet.hidden||current!==0||(!force&&Date.now()-uiAt260<2000))return;
        const card=$('#ermos260');if(!card)return;
        uiAt260=Date.now();
        const lv=latest?.hero||state.hero||0,btn=card.querySelector('button'),on=pref260.enabled!==false;
        const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
        if(btn.getAttribute('aria-checked')!==String(on))btn.setAttribute('aria-checked',String(on));
        set(btn,on?'Auto':'Não');
        const pk=state.items.find(t=>t.equipped&&t.slot==='Picareta'),required=targetPick260();
        const recovery=$('#camp261'),route=state.mapAdvance;
        recovery.hidden=!route?.rescue||!['retreat','rest','return'].includes(route.retreatState?.phase);
        if(!recovery.hidden)set(recovery,route.rescueMessage||'Conferindo a volta à caça.');
        const oven=$('#oven261');
        oven.hidden=!(required>pickTier260(pk)&&required>=2);
        if(!oven.hidden)set(oven,'Fornalha · '+(state.workshop.smelt?state.workshop.status?.smelt||'Conferindo a fila':'Desligada'));
        set($('#mine260'),'⛏ '+(pk?.name||(emptyPick260?'Sem picareta':'Lendo picareta'))+
          (required>pickTier260(pk)?' · Para extrair tudo, use '+pickMats260[required]:'')+
          ' · '+(bank.pick?bank.reason||'Avaliando a mina':bank.reason?.includes('sem confirmação')?bank.reason:'Forja de picareta desligada'));
        const er=mapa.inErmos260(),line=$('#where260');
        line.style.color=!on||lv<150?'#ffd773':er?'#a8eb77':'#ffbc71';
        set(line,!on?'Escolha automática desligada':lv<150?'Libera no nível 150. Atual · '+fmt(lv): (er?'Ermos':document.querySelector('#hud .tl b')?.textContent==='Acampamento'?'Acampamento':'Caça comum')+' · '+status260);
        if(er&&visit263&&state.lastErmos263) set(line,visitText263(state.lastErmos263)+' · '+(on?status260:'Escolha automática desligada'));
        if(!card.querySelector('details').open)return;
        const {normal,ermos}=radar260.stats(),p=radar260.expected(Math.max(150,lv)),log=state.ermosDrops260;
        const row=(label,r)=>label+' · '+(r?fmt(Math.round(r.xp))+' XP/h · '+fmt(Math.round(r.net))+' ouro/h após poções · '+fmt(Math.round(r.kills))+' abates/h':'sem amostra');
        const lines=[row('Comum',normal),row('Ermos por hora',ermos),'Raros por hora em ouro · '+(ermos?.rare>0?'≈ '+fmt(Math.round(ermos.rare))+' (estimativa, fora do saldo)':'sem preço confiável'),
          'Média base · 1 raro a cada '+fmt(Math.round(1/p.any))+' abates. Sem garantia.'];
        if(state.lastErmos263)lines.unshift((visit263?'Agora · ':'Última passagem · ')+visitText263(state.lastErmos263));
        for(const [name,n] of Object.entries(log?.counts||{}))lines.push(name+' · '+fmt(n));
        if(log?.last?.[0])lines.push('Último aviso · '+new Date(log.last[0].at).toLocaleTimeString('pt-BR')+' · '+log.last[0].name);
        else lines.push('Nenhum aviso de raro registrado nos Ermos.');
        lines.push(resumoRaros260());
        set(card.querySelector('details div'),lines.filter(Boolean).join('\n'));
      }
      function decide260(idle){
        const now=Date.now(),cfg=state.mapAdvance,er=mapa.inErmos260(),level=latest?.hero||state.hero||0;
        if(pref260.enabled===false||level<150)return false;
        if(!cfg.enabled||!cfg.rescue){status260='Ative Mapa e Recuo.';return false}
        const hud=document.querySelector('#hud .tl'),place=hud?.querySelector('span')?.textContent?.trim()||'';
        const reg=place.match(/^Nv\.?\s*([\d.]+)\s*·\s*(.+)$/);
        const area=er?mapa.ermosName263():Number(reg?.[1]?.replace(/\./g,''));
        const fight=document.querySelector('#rFight')?.textContent||'';
        const active=!!((er||reg)&&/Combate\s*lutando/i.test(fight)&&!hud.querySelector('.warn')&&
          (er||!/Ermos|Chefe|Guardião|Arena|Lenda|Raid|Dark/i.test(hud.textContent)));
        const risk=['baixo','médio','alto'].findIndex(k=>new RegExp('risco\\s*:?\\s*'+k,'i').test(document.querySelector('#rFight .ar')?.textContent||''));
        const vital=mapa.vitals260(),fresh=vital&&now-vital.at<3500&&Number.isFinite(vital.percent);
        const stale=!lastGood259||performance.now()-lastGood259>40000||syncClock.status>=400||!fresh;
        const hp=fresh?vital.percent:0;
        const stock=hudStock(),minimum=escapeStock();
        const p=radar260.expected(level),unit=prices[purchase256()];
        const viewer=!!viewer278()&&canProbe278();
        if(viewer&&active&&!er&&!stale&&risk===0&&!cfg.manualCamp&&now<watch255.start+240000)
          eco266.next=Math.max(eco266.next,watch255.start+240000);
        const finance=finances();
        const choice=radar260.observe({ermos:er,area,active,viewer,priority297:!!viewer278(),
          restock297:!!policy.pending,autoHeal297:!!(er&&policy.buy&&nativeCheck('autopot')?.checked&&potionFunds(finance)>=unit),clock:huntClock255(document.querySelector('#cSess h4 small')?.textContent||''),
          hp,stock,minimum,finance,unit,visit:er&&visit263?state.lastErmos263:null,risk:er&&risk<0?0:risk,stale,rareGold:rareGold260(p,now),hidden:document.hidden});
        if(lastMode260!==er){lastMode260=er;lastDecision260=0}
        status260=choice?.reason||radar260.summary();
        state.check278={at:now,viewer,active,stale,risk,hp,stock,minimum,low:healPlan().low,
          ready:finance.economy.seconds,action:choice?.action,reason:status260};
        if(!active||stale||!idle||!choice||choice.action==='stay'||now-lastDecision260<6000||
           !player()||!clearGame()||cfg.pending||cfg.manualCamp||cfg.retreatState?.phase&&cfg.retreatState.phase!=='idle'||
           ai.upgrading||bank.trial||policy.pending||policy.wait||state.partnerWait||state.armorSwap||state.workshop.craftPending||
           sales.pending||altar.pending||document.querySelector('#loot')?.children.length)return false;
        if(er&&choice.action==='leave'){
          lastDecision260=now;
          return mapa.leaveErmos260(choice.reason);
        }
        if(er||choice.action!=='enter'||!party?.valid||!stamp||now-stamp>45000||ai.trial||!canProbe278())return false;
        if(!(stock>=Math.max(12,safeReturnStock(),minimum+5))||selectedStock256()<healPlan().low||
           potionFunds(finance)<unit){status260='Reposição de poções antes dos Ermos.';return false}
        if(!policy.buy||!nativeCheck('autopot')?.checked){
          status260='Ative compra e uso automático de poções.';return false;
        }
        if(risk!==0||!Number.isSafeInteger(area)||area<=0||hp<90||vital.down||!(stock>minimum)||cfg.ermosCooldown260>now)return false;
        lastDecision260=now;
        const acted=mapa.enterErmos260();
        if(!acted&&cfg.ermosReason260)status260=cfg.ermosReason260;
        return acted;
      }
      function controls() {
        const check = (k, title) =>
          '<label><input type="checkbox" name="' +
          k +
          '" ' +
          (policy[k] ? 'checked' : '') +
          '> ' +
          title +
          '</label>';
        root.innerHTML =
          '<section class="card"><h2>Equipamento e coleta</h2><p>Na tela de caça, com a aba carregada e os ' +
          'menus livres. Ações executadas pelos controles do jogo.</p>' +
          check('equip', 'Equipar herói e parceiros') +
          check('loot', 'Coletar itens do chão') +
          ('<p class="muted">Armas usam o dano da ficha ajustado pela posição quando disponível. Em empate, mantém a equipada.</p><div id="lootCount"></div>' +
            '</section><section class="card"><h2>Poções do NPC</h2><form id="potForm">') +
          check('buy', 'Ativar compras com ouro') +
          check('adaptive', 'Ajustar o estoque ao consumo') +
          check('smartHeal','Escolher a cura pelo dano recebido') + '<p class="good" id="heal256"></p><p id="healPlan"></p>' +
          '<label>Poção no modo fixo<select name="type">' +
          Object.keys(prices)
            .map(
              (n) =>
                '<option ' +
                (n === policy.type ? 'selected' : '') +
                ' value="' +
                n +
                '">' +
                n +
                ' · ' +
                fmt(prices[n]) +
                ' ouro</option>',
            )
            .join('') +
          '</select></label><div class="grid">' +
          Object.entries({
            low: 'Comprar abaixo de (modo fixo)',
            goal: 'Máximo de poções',
            cap: 'Máximo por compra',
            budget: 'Teto por hora (modo fixo)',
          })
            .map(
              ([k, v]) =>
                '<label>' +
                v +
                '<input type="number" required min="' +
                1 +
                '" max="' +
                (['low', 'goal'].includes(k) ? 9999 : 999999999999) +
                '" name="' +
                k +
                '" value="' +
                policy[k] +
                '"></label>',
            )
            .join('') +
          ('</div><p id="preview" class="muted"></p><button class="primary">Salvar regra</button> <button ' +
            'type="button" id="stopBuy">Parar compras</button><p class="warn" id="cfgMsg"></p></form><p>Ouro ' +
            'em poções nos últimos 60 min · ') +
          fmt(potionSpent()) +
          ('. Cura dinâmica prioriza o estoque necessário acima da reserva e respeita o máximo por compra. O teto por hora só vale no modo fixo.</p>' +
            '</section><section class="card"><h3>Últimas ações</h3><div style="white-space:pre-line" ' +
            'id="glog"></div></section>');
        for (const k of ['equip', 'loot'])
          root.querySelector('[name=' + k + ']').onchange = (e) => {
            policy[k] = e.target.checked;
            mods.save();
            stamp = 0;
          };
        const form = $('#potForm'),
          msg = $('#cfgMsg');
        const values = () => {
          let v = Object.fromEntries(new FormData(form));
          for (let k of ['low', 'goal', 'cap', 'budget']) v[k] = Number(v[k]);
          v.buy = !!v.buy;
          v.adaptive = !!v.adaptive;
          v.smartHeal = !!v.smartHeal;
          return v;
        };
        function preview() {
          const v = values();
          if(v.smartHeal&&v.adaptive&&v.buy){$('#preview').textContent='Escolha automática por dano e custo. O teto por compra e a reserva continuam valendo.';return}
          $('#preview').textContent =
            'Preço unitário de ' +
            fmt(prices[v.type]) +
            ' ouro. Até ' +
            fmt(
              Math.max(
                0,
                Math.floor(
                  Math.min(v.cap, v.adaptive ? v.cap : v.budget - potionSpent()) / prices[v.type],
                ),
              ),
            ) +
            ' por compra. A reserva fica em Ouro e reserva.';
        }
        form.oninput = () => {
          preview();
          msg.textContent = 'Alterações ainda não salvas.';
        };
        form.onsubmit = (e) => {
          e.preventDefault();
          const v = values();
          if (
            (!v.adaptive && v.goal < v.low) ||
            v.cap < prices[v.type] ||
            (v.buy && !v.adaptive && v.budget < prices[v.type])
          ) {
            msg.textContent = 'Confira a meta, o teto e o saldo do orçamento.';
            return;
          }
          Object.assign(policy, v);
          heal256.selected=null;heal256.hold=0;heal256.manual=0;
          bankDisplay();
          mods.save();
          msg.textContent = policy.buy ? 'Compras ligadas.' : 'Compras desligadas.';
          stamp = 0;
        };
        $('#stopBuy').onclick = () => {
          policy.buy = false;
          mods.save();
          controls();
        };
        $('#glog').textContent = (state.history || []).join('\n') || 'Sem ações registradas.';
        preview();
        countLoot();
        mapa.render(root);
        renderSales();
        bankUI();
        altarUI();
        workshop.render(root);

        presetControls();
        easyMenu();
      }

      function player() {
        return !signal.aborted && activeName() === account;
      }
      function wornByPlayer(box) {
        return (
          player() &&
          box.innerText.split(/\r?\n/).some((line) => line.trim() === 'Em uso por ' + account)
        );
      }
      function clearGame() {
        return (
          !paused266() &&
          player() &&
          !document.querySelector('.tab[aria-pressed=true],dialog[open],#fpan:not([hidden])') &&
          !document.querySelector('#modal')?.offsetWidth &&
          !document.querySelector('.side')?.offsetWidth &&
          !document.activeElement?.matches('input,textarea,select,[contenteditable=true]')
        );
      }
      function armorSlot(slot){return ['Capacete','Peitoral','Calças','Botas'].includes(slot)}
      // As fichas de amuleto mostram variação de atributos, não DPS.
      function charmCard(box,t,w){
        const table=box.querySelector('.fxp[data-k=cmp]:not([hidden]) .cmp.fxc');
        if(!w?.id||!table)return;
        const names=[...table.querySelectorAll('.cmph .fxvs .fxit b')].map(x=>x.textContent.trim());
        if(names.length!==2||names[0]!==w.name||names[1]!==t.name)return;
        const delta=(label,percent)=>{
          const rows=[...table.querySelectorAll('tr')].filter(r=>r.cells[0]?.textContent.trim()===label);
          if(rows.length!==1||rows[0].cells.length!==3)return;
          const raw=rows[0].cells[2].textContent.trim();
          if(raw==='—')return 0;
          const match=raw.match(/^([+−-])\s*(.+)$/);
          if(!match)return;
          const v=percent?(/^(\d+)(,\d+)?\s*%$/.test(match[2])?Number(match[2].replace('%','').replace(',','.')):NaN)
            : cardDamageNumber(match[2])?.value;
          return Number.isFinite(v)?v*(match[1]==='+'?1:-1):undefined;
        };
        const attack=delta('Ataque'),crit=delta('Chance de crítico',true),res=delta('Resistência',true);
        if([attack,crit,res].every(Number.isFinite)&&Math.abs(crit)<=100&&Math.abs(res)<=100)
          return {attack,crit,res,reference:w.id};
      }
      function charmGain(c,w){
        if(!c||!w||w.manualLock||c.reference!==w.id)return NaN;
        if(c.res<0||c.attack<0||c.crit<0)return c.res<=0&&c.attack<=0&&c.crit<=0?-1:NaN;
        return c.attack||c.crit||c.res;
      }
      function assignCharms(list){
        const worn=list.find(t=>t.equipped&&t.slot==='Amuleto');
        const free=list.filter(t=>t.equipped===false&&t.slot==='Amuleto'&&t.id&&t.power>0&&
          !t.manualLock&&t.id!==policy.skip&&!(ai.blocked[t.id]>Date.now())&&!(state.partnerBlocked?.[t.id]>Date.now()));
        if(worn)changes=changes.filter(x=>x.slot!=='Amuleto');
        const options=[];
        for(const m of party.members)m.bestCharm=null;
        for(const t of free){
          if(changes.some(x=>x.id===t.id))continue;
          for(const m of [null,...party.members]){
            if(m&&!m.options.Amuleto?.some(o=>o.id===t.id&&o.name===t.name&&o.power===t.power))continue;
            const w=m?m.worn.Amuleto:worn,c=m?m.charms?.[t.id]:t.charm;
            if(m&&w===null){options.push({m,t,empty:true});continue}
            if(w&&!w.manualLock&&(!m||!w.special)&&charmGain(c,w)>0)
              options.push({m,t,c,front:(m?m.line:position)==='Frente'});
          }
        }
        const protect=build?.role==='Sobrevivência';
        const defense=o=>o.front?o.c.res:0;
        options.sort((a,b)=>Number(!!b.empty)-Number(!!a.empty)||(a.empty?b.t.power-a.t.power:
          (protect?defense(b)-defense(a):0)||b.c.attack-a.c.attack||b.c.crit-a.c.crit||defense(b)-defense(a)||b.c.res-a.c.res));
        const used=new Set(),owners=new Set();
        for(const {m,t,c} of options){
          if(used.has(t.id)||owners.has(m))continue;
          used.add(t.id);owners.add(m);
          if(m)m.bestCharm=t.id;
          else changes.unshift({...t,reference:worn.id,gain:charmGain(c,worn),
            reason:'Amuleto · '+(c.attack?'+'+fmt(c.attack)+' de ataque':c.crit?'+'+fmt(c.crit)+' p.p. de crítico':'+'+fmt(c.res)+' p.p. de resistência')});
        }
      }

      function frontDefense(list){
        if(!party?.valid||!position||!party.members.length||holdGear()||ai.trial||changes.some(t=>t.rollback))return;
        assignCharms(list);
        const free=list.filter(t=>armorSlot(t.slot)&&t.equipped===false&&t.id&&t.power&&!t.manualLock&&
          t.id!==policy.skip&&!(ai.blocked[t.id]>Date.now())&&!(state.partnerBlocked?.[t.id]>Date.now()));
        const choices=[];
        for(const t of free){
          if(position==='Frente'){
            const w=list.find(x=>x.equipped&&x.slot===t.slot),c=t.comparison;
            if(w&&c?.reference===w.id&&c.metric==='Tempo até cair'&&c.delta>0)choices.push({t,c});
          }
          for(const m of party.members){
            if(m.line!=='Frente')continue;
            const w=m.worn[t.slot], c=m.defense?.[t.id];
            if(!m.options[t.slot]?.some(x=>x.id===t.id&&x.power===t.power&&x.name===t.name))continue;
            if(!w)choices.push({t,m,c:{delta:Infinity}});
            else if((!w.special||w.star)&&c?.reference===w.id&&c.delta>0)choices.push({t,m,c});
          }
        }
        choices.sort((a,b)=>b.c.delta-a.c.delta||b.t.power-a.t.power);
        const used=new Set(),slots=new Set();
        for(const {t,m,c} of choices){
          const key=(m?.id??'-1')+t.slot;
          if(used.has(t.id)||slots.has(key))continue;
          slots.add(key);used.add(t.id);
          changes=changes.filter(x=>x.id!==t.id&&(m||x.slot!==t.slot));
          if(m)(m.priorityArmor??={})[t.slot]=t.id;
          else changes.unshift({...t,gain:c.delta,reference:c.reference,metric:c.metric,reason:'Linha de frente · +'+fmt(c.delta)+' s de sobrevivência'});
        }
      }
      function readTeamDps(box,t,squad,items){
        if(t.equipped||(!armorSlot(t.slot)&&t.slot!=='Arma'&&t.slot!=='Amuleto'&&t.slot!=='Picareta')||!squad?.valid||!squad.members.length)return;
        const selected=()=>box.querySelector('[data-a=fcmp].on');
        const pick=id=>box.querySelector('[data-a=fcmp][data-h="'+id+'"]');
        if(selected()?.dataset.h!=='-1')return;
        if(t.slot==='Amuleto')t.charm=charmCard(box,t,items.find(w=>w.equipped&&w.slot==='Amuleto'));
        try{
          for(const m of squad.members){
            const w=m.worn[t.slot];
            if((!w&&t.slot!=='Arma')||!m.options[t.slot].some(x=>x.id===t.id))continue;
            const b=pick(m.id);
            if(!b?.offsetWidth||b.disabled||b.textContent.trim()!==m.name)continue;
            b.click();
            if(selected()?.dataset.h!==m.id||selected().textContent.trim()!==m.name)continue;
            if(t.slot==='Amuleto'){
              const c=charmCard(box,t,w);
              if(c)(m.charms??={})[t.id]=c;
              continue;
            }
            if(!w){
              const c=cardDamage(box,t,null,m.name);
              if(c?.delta>0)(m.dps??={})[t.id]=c;
              continue;
            }
            const copy={...t,comparison:null};
            readComparison(copy,box,[{...w,equipped:true,slot:t.slot}]);
            const c=copy.comparison;
            if(c?.metric==='Rendimento da mina'&&t.slot==='Picareta')(m.yields??={})[t.id]=c;
            if(c?.metric==='Tempo até cair')(m.defense??={})[t.id]=c;
            if(c?.metric==='Dano por segundo'&&c.includesPosition)(m.dps??={})[t.id]=c;
          }
        }finally{if(selected()?.dataset.h!=='-1')pick('-1')?.click()}
      }

      function metaFit(t,line){
        const value=metaFit255(weaponName(t),line);
        return Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
      }
      // A leitura de venda só ordena as fichas. Cada troca usa DPS medido novamente nesta visita.
      const reads293=new Map();
      function refreshWeapons293(items,squad){
        if(!policy.equip||!squad?.valid||!squad.members.length||policy.pending||policy.wait||
          state.partnerWait||sales.pending||altar.pending||holdGear()||ai.trial||!(hudStock()>escapeStock()+3))return;
        const start=Date.now(),main=items.find(t=>t.slot==='Arma'&&t.equipped);
        if(!main)return;
        const bag=items.filter(t=>t.slot==='Arma'&&t.equipped===false&&t.power>0&&t.id&&
          !t.manualLock&&t.id!==policy.skip&&!(ai.blocked[t.id]>start)&&!(state.partnerBlocked?.[t.id]>start));
        const ids=new Set(bag.map(t=>t.id));
        for(const id of reads293.keys())if(!ids.has(id))reads293.delete(id);
        const hints=new Map((sales.details292||[]).map(x=>[x.id,x]));
        const first=new Set();
        for(const m of [{name:account,line:position,worn:{Arma:main}},...squad.members]){
          const gain=t=>{
            const prev=reads293.get(t.id),hint=hints.get(t.id);
            const row=(prev&&(!hint||prev.at>=hint.at)?prev:hint)?.checks?.find(c=>c.owner===m.name&&c.worn===m.worn.Arma?.name);
            return row?.delta||0;
          };
          const best=bag.filter(t=>gain(t)>0).sort((a,b)=>gain(b)-gain(a))[0];
          if(best)first.add(best);
        }
        const oldest=t=>reads293.get(t.id)?.at||0;
        bag.sort((a,b)=>oldest(a)-oldest(b)||b.power-a.power);
        const picks=[...new Set([...first,...bag])].slice(0,6);
        for(const t of picks){
          if(Date.now()-start>850||!(hudStock()>escapeStock()+3))break;
          const checks=[];
          reads293.set(t.id,{at:Date.now(),checks});
          t.comparison=null;
          for(const m of squad.members)if(m.dps)delete m.dps[t.id];
          withFicha(t,box=>{
            if(box.querySelector('[data-a=lock]')?.dataset.id!==t.id||
               Number(box.querySelector('.pwc')?.textContent.match(/⚔\s*([\d.]+)/)?.[1]?.replaceAll('.',''))!==t.power)return;
            readComparison(t,box,items);
            readTeamDps(box,t,squad,items);
            checks.push({owner:account,worn:main.name,delta:t.comparison?.delta});
            for(const m of squad.members)checks.push({owner:m.name,worn:m.worn.Arma?.name,delta:m.dps?.[t.id]?.delta});
            t.read293=start;
          });
        }
        squad.read293=start;
      }
      function damagePlan(list){
        if(!party?.valid||!position||!party.members.length||ai.trial||changes.some(x=>x.rollback))return;
        const main=list.find(t=>t.slot==='Arma'&&t.equipped);
        if(!main)return;
        const owners=[{id:'-1',name:account,worn:{Arma:main},line:position},...party.members];
        const plan=state.weapon293={at:Date.now(),current:owners.map(m=>[m.name,m.line,m.worn.Arma?.name,m.worn.Arma?.id]),read:0,moves:[]};
        if(!party.read293||Date.now()-party.read293>10000){
          changes=changes.filter(t=>t.slot!=='Arma');return;
        }
        const dp=new Map([[0,{score:0,fit:0,filled:0,moves:[]}]]);
        for(const t of list){
          if(t.slot!=='Arma'||t.equipped!==false||!t.power||!t.id||t.manualLock||t.id===policy.skip||
            ai.blocked[t.id]>Date.now()||state.partnerBlocked?.[t.id]>Date.now())continue;
          if(t.read293!==party.read293)continue;
          plan.read++;
          const prev=[...dp];
          for(const [i,m] of owners.entries()){
            const w=m.worn.Arma, c=i?m.dps?.[t.id]:t.comparison;
            if(!['Frente','Atrás'].includes(m.line)||!c?.includesPosition||c.metric!=='Dano por segundo'||
              !Number.isFinite(c.delta)||!(c.delta>0)||!Number.isFinite(c.estimate)||!(c.estimate>0)||
              (w?(c.reference!==w.id||c.estimate<=c.delta||w.manualLock):(w!==null||!c.firstFit||c.reference!==null))||
              (i&&!m.options.Arma.some(x=>x.id===t.id&&x.power===t.power&&x.name===t.name)))continue;
            for(const [mask,r] of prev){
              const dest=mask|(1<<i);

              const score=r.score+c.delta,fit=r.fit+metaFit(t,m.line),old=dp.get(dest);
              if(dest===mask||(old&&(old.score>score||old.score===score&&old.fit>=fit)))continue;
              dp.set(dest,{score,fit,filled:r.filled+Number(!w),moves:[...r.moves,{m,t,c}]});
            }
          }
        }
        // Primeiro maximiza o número de aliados armados, depois o ganho da equipe.
        const best=[...dp.values()].sort((x,y)=>y.filled-x.filled||y.score-x.score||y.fit-x.fit)[0];
        changes=changes.filter(t=>t.slot!=='Arma');
        for(const m of party.members)m.bestWeapon=null;
        for(const {m,t,c} of best.moves){
          plan.moves.push({owner:m.name,weapon:t.name,id:t.id,delta:c.delta,estimate:c.estimate});
          if(m.id!=='-1'){m.bestWeapon=t.id;continue}
          changes.unshift({...t,reference:main.id,gain:c.delta,metric:c.metric,percent:Math.round(1000*c.delta/(c.estimate-c.delta))/10,reason:'Equipe · +'+fmt(c.delta)+' de dano/s'});
        }
      }
      function missingTeam(){
        if(!party?.valid||state.partnerWait||!policy.equip)return [];
        const needs=[];
        for(const m of party.members){
          if(!['Frente','Atrás'].includes(m.line))continue;
          for(const slot of ['Arma','Peitoral','Capacete','Calças','Botas','Amuleto','Picareta']){
            if(m.worn[slot]!==null||m.options[slot]?.length!==0||
              state.items.some(t=>t.slot===slot&&!t.equipped&&!t.manualLock)||
              (slot==='Picareta'&&!bank.pick))continue;
            const kind=slot==='Arma'?(m.line==='Atrás'?'Arco':'Espada'):slot;
            needs.push({partner:m.name,seat:m.id,line:m.line,slot,name:kind,material:'',id:null});
          }
        }
        return needs;
      }
      let party = null;
      // Até quatro personagens. Uma mudança nativa por vez e sempre com alguém na frente.
      function area296(name,hud){
        if(/Acampamento|Arena|Lenda|Chefe|Dark|Raid|Guardião/i.test(hud))return false;
        if(name)return /^Ermos (1|I)$/i.test(name)||name==='Ermos'&&/Nv\.?\s*150\s*·/i.test(hud);
        return !/Ermos/i.test(hud)&&/Nv\.?\s*[\d.]+\s*·/i.test(hud);
      }
      function ready296(stock,selected,low,reserve,busy){
        return !busy&&Number.isFinite(stock)&&Number.isFinite(selected)&&stock>reserve&&selected>=low&&stock>=low;
      }
      function supplies296(){
        return ready296(hudStock(),selectedStock256(),healPlan().low,escapeStock(),
          policy.pending||policy.wait||state.mapAdvance.pending||state.mapAdvance.ermosSent260||
          state.mapAdvance.manualCamp||state.workshop?.craftPending||bank.trial||ai.upgrading);
      }
      let sample296,nextRows297=0;
      function pressure296(now,zone,hp,burn,low,stock,risky){
        const old=sample296;
        const safe=!risky&&hp>=78&&Number.isFinite(burn)&&burn>=0&&burn<=Math.max(2,low/3)&&stock>=low;
        const same=old&&old.zone===zone&&now>=old.at&&now-old.at<=15000;
        const unchanged=same&&old.stock===stock&&safe?old.unchanged:now;
        sample296={zone,at:now,stock,unchanged,since:safe?(same?old.since??now:now):null};
        sample296.strong=safe&&hp>=85&&burn<=2?(same?old.strong??now:now):null;
        return safe&&now-sample296.since>=30000;
      }
      // O consumo arredondado pela cura pode permanecer em 1 mesmo após um minuto sem gasto.
      // Só descontar essa margem na análise de posição; a compra segue seu plano normal.
      function reserve299(now,stock,low,escape,burn){
        const flat=sample296&&sample296.stock===stock&&now-sample296.at<=15000&&
          now-sample296.unchanged>=60000&&sample296.strong!=null&&now-sample296.strong>=60000;
        return stock>=Math.max(escape+10,low+(flat&&burn===1?0:5*burn));
      }
      function planRows(layout,team,careful,emergency=false,attack=false,strong=true,proven=false){
        // A linha única exige resistência medida. Com índices relativos, manter dois na frente.
        const advance=attack&&!emergency;
        const single=strong&&team.every(t=>t.lifeMeasured&&t.dpsMeasured);
        const viable=(s,n)=>n>=2||advance&&single&&(s>=35||proven&&s>=4);
        const count=team.length;
        if(count<2||count>4||!team.every(t=>[t.front,t.back,t.life].every(n=>Number.isFinite(n)&&n>0)))return;
        const key=f=>f.k+'|'+f.seats.join(',');
        const score=f=>{
          const front=f.seats.slice(0,+f.k[0]).filter(i=>i>=0);
          const n=front.length, back=count-n;
          if(!n||proven&&n===1&&!front.includes(0))return;
          let damage=0,safety=Infinity;
          for(const [i,t] of team.entries()){
            const tank=front.includes(i);
            const share=tank?(back ? .85 : 1)/n:.15/back;
            damage+=tank?t.front:t.back;
            // A distribuição média não garante que o monstro troque de alvo.
            safety=Math.min(safety,t.life/share);
          }
          return {damage,safety,n};
        };
        const origin=score(layout);
        if(!origin)return;

        // Até 72 estados. Primeiro classifica todos os destinos, depois procura uma
        // rota segura. Nunca executa uma etapa perigosa para chegar a um destino bom.
        const universe=new Map();
        const fits=team.map(t=>[metaFit(t.weapon,'Frente'),metaFit(t.weapon,'Atrás')]);
        function enumerate(prefix,left){
          if(left.length){
            const tried=new Set();
            for(const [i,h] of left.entries()){
              if(tried.has(h))continue;
              tried.add(h);enumerate([...prefix,h],left.filter((_,j)=>j!==i));
            }
            return;
          }
          for(const k of ['13','22','31']){
            const f={k,seats:prefix},s=score(f);
            if(!s)continue;
            const fit=prefix.reduce((n,h,i)=>n+(h<0?0:fits[h][i<+k[0]?0:1]),0);
            universe.set(key(f),{...f,...s,fit});
          }
        }
        if(layout.seats.length!==4||!team.every((_,i)=>layout.seats.includes(i))||
          layout.seats.filter(i=>i!==-1).length!==count)return;
        enumerate([],layout.seats);
        const base=universe.get(key(layout));
        if(!base)return;
        base.steps=[];
        const queue=[base],seen=new Set([key(base)]);
        for(const f of queue){
          function add(k,seats,action){
            const id=key({k,seats}),next=universe.get(id);
            if(!next||seen.has(id)||!viable(next.safety,next.n)||next.safety<origin.safety*(advance ? (next.n===1 ? .38 : .74) : careful ? .98 : .90)||
               next.damage<origin.damage*(emergency ? .90 : .995))return;
            seen.add(id);
            next.steps=f.steps.concat({k,seats,action});
            queue.push(next);
          }
          for(let j=0;j<4;j++)for(let h=0;h<count;h++){
            const seats=f.seats.slice(),from=seats.indexOf(h);
            if(from===j||from<0)continue;
            [seats[j],seats[from]]=[h,seats[j]];
            add(f.k,seats,{slot:j,hero:h});
          }
          for(const k of ['13','22','31'])if(k!==f.k)add(k,f.seats,{shape:k});
        }
        const safest=Math.max(...queue.map(f=>f.safety));
        const pool=queue.filter(f=>f.safety>=safest*(emergency ? .97 : advance ? (f.n===1 ? .38 : .74) : careful ? .93 : .75));
        const best=pool.sort((a,b)=>b.damage-a.damage||b.safety-a.safety||b.fit-a.fit||a.steps.length-b.steps.length||(+a.k[0]-a.n)-(+b.k[0]-b.n))[0];
        if(!best?.steps.length)return;
        const gain=best.damage/origin.damage-1, guard=best.safety/origin.safety-1;
        if(gain<.005&&guard<.08)return;
        if(gain<0&&!emergency)return;
        if(best.steps.length>1){
          // A primeira ação precisa melhorar o resultado por si ou preparar uma troca sem piorá-lo.
          const step=score(best.steps[0]);
          if(step.damage<origin.damage*(emergency ? .90 : .995)||step.safety<origin.safety*(advance ? .74 : .98))return;
        }
        return {step:best.steps[0],gain,guard,more:best.steps.length>1};
      }
      function rowStats(){
        if(!party?.valid||!party.members.length||!position||solo)return;
        const mine=Object.fromEntries(state.items.filter(t=>t.equipped).map(t=>[t.slot,t]));
        const people=[{id:'-1',name:account,worn:mine,line:position},...party.members];
        const members=[];
        for(const m of people){
          const id=Number(m.id)+1,w=m.worn.Arma;
          if(!Number.isInteger(id)||id<0||id>=people.length||members[id]||!w?.power||
             !['Frente','Atrás'].includes(m.line)||!weaponRate(w,m.line))return;
          const cmp=id===0?state.items.map(x=>x.comparison):[...Object.values(m.dps||{}),...Object.values(m.defense||{})];
          const baseline=(metric,ids)=>{
            const values=cmp.filter(c=>c?.metric===metric&&ids.includes(c.reference)&&
              (metric!=='Dano por segundo'||c.includesPosition)).map(c=>c.estimate-c.delta)
              .filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);
            return values[Math.floor(values.length/2)];
          };
          const defense=Object.entries(m.worn).filter(([slot,t])=>armorSlot(slot)&&t?.id&&t.power>0);
          const life=baseline('Tempo até cair',defense.map(([,t])=>t.id));
          const dps=baseline('Dano por segundo',[w.id]);

          // Não confundir o índice de armadura com segundos medidos na ficha.
          const armor=defense.reduce((sum,[,t])=>sum+t.power,0);
          members[id]={name:m.name,line:m.line,weapon:w,armor,life,dps,
            lifeMeasured:life>0,dpsMeasured:dps>0};
        }
        const measured=members.every(m=>m.dps>0),resistance=members.every(m=>m.life>0);

        // Escala relativa dos aliados medidos nesta mesma caçada. Se não houver
        // referência, usa índices de Poder sem anunciar um valor em DPS ou segundos.
        const ratio=values=>{
          const sorted=values.filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);
          return sorted.length?sorted[Math.floor((sorted.length-1)/2)]:1;
        };
        const lifeScale=ratio(members.map(t=>t.life/t.armor));
        const damageScale=ratio(members.map(t=>t.dps*100/weaponRate(t.weapon,t.line)/t.weapon.power));
        for(const t of members){
          const base=t.dpsMeasured?t.dps*100/weaponRate(t.weapon,t.line):t.weapon.power*damageScale;
          t.front=base*weaponRate(t.weapon,'Frente')/100;
          t.back=base*weaponRate(t.weapon,'Atrás')/100;
          if(!t.lifeMeasured)t.life=t.armor*lifeScale;
        }
        return {members,measured,resistance};
      }
      function inspectRows(panel,people,cached=false){
        if(!panel||(!cached&&(panel.hidden||!panel.offsetWidth)))return;
        const k=panel.querySelector('[data-a=fk].on')?.dataset.k;
        const aim=panel.querySelector('select[data-ch=faim]')?.value;
        const fields=[...panel.querySelectorAll('.frow select[data-ch=fslot]')];
        if(!['13','22','31'].includes(k)||!aim||fields.length!==4)return;
        const seats=[];
        for(const [j,el] of fields.entries()){
          const [seat,who]=el.value.split(':').map(Number);
          if(el.disabled||seat!==j||!Number.isInteger(who)||who< -1||who>=people.length||
             el.closest('.frow')?.querySelector('.frl b')?.textContent.trim()!==(j<+k[0]?'Frente':'Atrás'))return;
          if(who>=0){
            if(seats.includes(who)||el.selectedOptions[0]?.textContent.trim()!==people[who].name)return;
            const kind=el.closest('.fslot')?.querySelector('small i')?.textContent.trim();
            if(kind!==weaponName(people[who].weapon))return;
          }
          seats.push(who);
        }
        if(!people.every((t,i)=>seats.includes(i))||!seats.slice(0,+k[0]).some(i=>i>=0))return;
        return {k,seats,fields,aim};
      }
      const lineupCfg=(state.lineup??={enabled:policy.equip===true});
      function createPublicMeta({state,save,signal,clearGame}){
        // Somente botões de leitura do jogo. Nada da mochila e nenhum nome salvo.
        const pref=state.publicMeta??={};
        const weapons=['Espada','Machado','Maça','Lança','Arco','Grimório'];
        const q=(s,r=document)=>r?.querySelector(s);
        const all=(s,r=document)=>Array.from(r?.querySelectorAll(s)||[]);
        const digits=s=>Number((s||'').replace(/\D/g,''));
        const text=e=>e?.textContent.trim()||'';
        const type=s=>weapons.find(k=>s===k||s?.startsWith(k+' de '));
        const level=()=>Number(state.hero)||0;
        const team=()=>party?.valid?party.members.length+1:solo?1:0;
        const band=n=>[1,5,15,40,50,80,200,250,500,1000,2500,6000,15000,40000,100000].filter(v=>v<=n).length;
        const cohort=()=>[band(level()),team(),ai.revision||0].join('/');
        const comparable=n=>level()>0&&n>0&&band(n)===band(level())&&Math.abs(n-level())<=Math.max(5,.25*level());
        const hour=3600000;
        let next=Date.now()+45000, pending=null, batch=null;
        const useful=()=>pref.enabled!==false&&pref.result?.cohort===cohort()&&
          comparable(pref.result.level)&&Date.now()>=pref.result.at&&Date.now()-pref.result.at<6*hour&&pref.result.n>=4;
        function score(name,line){
          const w=type(name);
          if(!w||!useful())return 0;
          // A ficha não revela a posição. Aplicar apenas a regra local de alcance.
          const factor=team()===1?1:line==='Frente'&&['Arco','Grimório'].includes(w) ? 0.92 : 
            line==='Atrás'&&['Espada','Machado','Maça'].includes(w) ? 0.7 : 1;
          return Math.min(1,(pref.result.counts[w]||0)/pref.result.n)*factor;
        }
        function effect(name){
          const w=type(name);
          if(!w||!useful()||!(pref.result.counts[w]>=4))return '';
          const votes=Object.entries(pref.result.enchants||{}).filter(([k])=>k.startsWith(w+'|'))
            .sort((a,b)=>b[1]-a[1]);
          if(!votes.length||votes[0][1]<3||votes[0][1]*2<=pref.result.counts[w]||
            votes[0][1]===(votes[1]?.[1]||0))return '';
          return votes[0][0].split('|')[1];
        }
        function summary(){
          if(pref.enabled===false)return 'Ranking desligado';
          if(!useful())return 'Ranking · '+(batch?.n||0)+'/4 equipes parecidas para comparar';
          const top=weapons.slice().sort((a,b)=>score(b)-score(a))[0];
          return 'Ranking · '+(pref.result.counts[top]||0)+' de '+pref.result.n+' equipes usam '+top+' · só para desempate';
        }
        function readBuild(box,job){
          const lv=digits(text(q('.hero.insp p b',box)));
          const tabs=all('[data-a=insh]',box);
          if(!comparable(lv)||job.cohort!==cohort()||job.batch!==batch||
            (tabs.length||1)!==team()||tabs.length>4||tabs.length===1)return;
          const found=new Set(),enchants=new Set();
          for(let i=-1;i<team()-1;i++){
            if(i>=0){
              const btn=q('[data-a=insh][data-h="'+i+'"]',box);
              if(!btn||btn.disabled)return;
              btn.click();
              if(!q('[data-a=insh].on[data-h="'+i+'"]',box))return;
            }
            const items=all('.slots .slot .icard[data-a=insf]',box);
            const item=items.find(e=>type(text(q('.in b',e)).replace(/^“.*”\s*/,'')));
            if(!item)return;
            const w=type(text(q('.in b',item)).replace(/^“.*”\s*/,''));
            found.add(w);
            for(const tag of all('.enc',item)){
              const en=text(tag).replace(/\s+[IVX]+$/,'');
              if(/^[A-Za-zÀ-ÿ ]{2,32}$/.test(en))enchants.add(w+'|'+en);
            }
          }
          if(!found.size)return;
          for(const name of found)batch.counts[name]=(batch.counts[name]||0)+1;
          for(const key of enchants)batch.enchants[key]=(batch.enchants[key]||0)+1;
          batch.n++;
          if(job.guild)batch.guilds++;
          if(batch.n>=4){
            pref.result={at:Date.now(),cohort:job.cohort,level:level(),n:batch.n,
              withGuild:batch.guilds,counts:{...batch.counts},enchants:{...batch.enchants}};
            save();
          }
        }
        function cancel(){
          if(!pending)return;
          pending.observer.disconnect();
          clearTimeout(pending.timer);
          pending=null;
        }
        signal.addEventListener('abort',cancel,{once:true});
        document.addEventListener('click',e=>{
          if(e.isTrusted&&e.target.closest?.('[data-a=insp],[data-a=grkf],.prk-ft,.grk-fi,.hero.insp'))cancel();
        },{capture:true,signal});
        function observe(box,btn){
          const name=btn.dataset.n;
          if(!name||name===account)return;
          const job={cohort:cohort(),batch,guild:!!q(".prk-fic .prk-fgl",box)};
          job.observer=new MutationObserver(()=>{
            if(pending!==job||signal.aborted||!player())return cancel();
            const hero=q('.hero.insp',box);
            if(!hero||text(q('h3 .nt',hero))!==name||q('h3 small',hero))return;
            cancel();
            try{
              if(Date.now()<job.until&&pref.enabled!==false)guarded('Ficha pública',()=>readBuild(box,job));
            }finally{
              if(q('.hero.insp',box))q('button[data-a=mclose]',box)?.click();
            }
          });
          job.until=Date.now()+12000;
          job.timer=setTimeout(cancel,45000);
          pending=job;
          job.observer.observe(box,{childList:true});
          btn.click();
        }
        function guildProfile(btn,box){
          const name=text(q('.nm .nt,.who .n.nt',btn));
          if(!name||btn.disabled||btn.dataset.a!=='grkf')return;
          const job={};
          job.observer=new MutationObserver(()=>{
            if(signal.aborted||!player()||pending!==job)return cancel();
            const card=q('.grk-fi',box);
            if(!card||text(q('.fh .t h3 .nt',card))!==name)return;
            cancel();
            try{if(pref.enabled!==false)guarded('Comparar guildas',observeGuild255)}
            finally{q('.fft button[data-a=mclose]',card)?.click()}
          });
          job.timer=setTimeout(cancel,20000);
          pending=job;job.observer.observe(box,{childList:true});btn.click();
        }
        function tick(){
          const now=Date.now();
          if(pref.enabled===false||pending||now<next||signal.aborted||document.hidden||
            !level()||!team()||!policy.equip||now-lastMove<5000||!clearGame()||
            ai.trial||state.partnerWait||state.armorSwap||state.mapAdvance?.pending||
            q('#loot')?.children.length||shadow.activeElement?.matches('input,textarea,select'))return;
          const lives=all('#hpw .htm > i');
          if(!/Combate\s*lutando/i.test(text(q('#rFight')))||!(hudStock()>escapeStock())||
            (team()>1&&lives.length!==team())||lives.some(e=>e.classList.contains('dn')||!(parseFloat(q('b',e)?.style.height)>=70)))return;
          const tab=q('.tab[data-a=tab][data-k=ranks]'),p=q('#panel'),box=q('#mbody'),modal=q('#modal');
          const close=q('.side [data-a=pclose]');
          if(window.scrollY>1||!tab?.offsetWidth||tab.disabled||!box||!p||!modal||!close)return;
          if(!batch||batch.cohort!==cohort()||now-batch.start>=hour){
            if(!batch&&useful()&&now-pref.result.at<hour)return;
            batch={cohort:cohort(),start:now,ids:new Set(),n:0,guilds:0,attempts:0,counts:{},enchants:{}};
          }
          if(batch.n>=10||batch.attempts>=16)return;
          next=now+90000;
          batch.attempts++;
          let previous='',filter='',profile;
          const active=()=>q('[data-g=rk].on',p)?.dataset.k;
          const select=k=>all('[data-g=rk][data-a=sub]',p).find(b=>b.dataset.k===k)?.click();
          tab.click();
          try{
            previous=active();
            if(!previous)return;
            const guildRound=batch.attempts%4===3&&q('[data-g=rk][data-k=gd]',p);
            const target=guildRound?'gd':batch.attempts%2?'pow':'boss';
            if(previous!==target)select(target);
            if(active()!==target)return;
            if(guildRound){
              const guilds=all('button[data-a=grkf]',p);
              const mine=guilds.find(b=>b.classList.contains('me')||q('.grk-me',b));
              const picks=[mine,...guilds.filter(b=>b!==mine)].filter(Boolean);
              const guild=picks.find(b=>!batch.ids.has('guild/'+b.dataset.id));
              if(guild){batch.ids.add('guild/'+guild.dataset.id);guildProfile(guild,box)}
              return;
            }
            filter=q('[data-a=prkflt].on',p)?.dataset.k;
            if(!filter)return;
            if(filter!=='all')q('[data-a=prkflt][data-k=all]',p)?.click();
            if(!q('[data-a=prkflt][data-k=all].on',p))return;
            // Até 200 posições públicas. Buscar níveis próximos além do pódio.
            let peer;
            for(let i=0;i<7;i++){
              peer=all('.prk-row[data-a=prkf],.prk-pc[data-a=prkf]',p).find(e=>
                e.dataset.id&&e.dataset.id!=='me'&&!e.classList.contains('me')&&!q('.grk-me',e)&&
                !batch.ids.has(e.dataset.id)&&comparable(digits(text(q('.chip[title="Nível"] b',e)||q('.chip b',e)))));
              if(peer)break;
              const more=q('[data-a=prkmore]',p);
              if(!more||more.disabled||i===6)break;
              more.click();
            }
            if(!peer){next=now+150000;return}
            batch.ids.add(peer.dataset.id);
            peer.click();
            profile=q('.prk-fic',box);
            if(!profile)return;
            const btn=q('.prk-ft button[data-a=insp]',profile);
            if(btn&&!btn.disabled)observe(box,btn);
          }finally{
            if(profile&&q('.prk-fic',box)===profile)modal.click();
            if(active()){
              if(filter&&filter!=='all')all('[data-a=prkflt]',p).find(b=>b.dataset.k===filter)?.click();
              if(previous&&active()!==previous)select(previous);
              if(active()&&!modal.offsetWidth)close.click();
            }else if(q('.tab[data-k=ranks]')?.getAttribute('aria-pressed')==='true'&&!modal.offsetWidth)close.click();
          }
          return !!pending;
        }
        return {tick,summary,score,effect};
      }

      // Compara alvos em caçadas equivalentes, sem misturar uma troca de peça com a de alvo.
      const aimNames255 = {foco:'Foco',fraco:'Menos vida',perto:'Mais perto',forte:'Mais vida',espalha:'Separados'};
      function learnAim255(layout,team,danger,careful,now){
        const mode=layout.aim;
        if(!Object.hasOwn(aimNames255,mode)||!latest?.zone||!ai.anchor||lineupCfg.learnAim===false)return;
        const cfg=lineupCfg, a=ai.anchor;
        const key=JSON.stringify([a.area,a.signature,layout.k,layout.seats,ai.revision,state.guild255?.own?.values]);
        let trial=cfg.aimStudy;
        if(!trial||trial.key!==key||now-trial.at>2700000){
          trial=cfg.aimStudy={key,at:now,base:mode,from:now,seen:[]};
        }
        if(trial.done&&now<(cfg.nextAimTest||trial.at+1800000))return;
        if(trial.done){cfg.aimStudy=null;return}
        const change=(to,reason)=>to!==mode&&Object.hasOwn(aimNames255,to)?{to,reason}:undefined;
        const loss=danger||finances().economy?.paused||(state.hunt255?.confidence&&state.hunt255.zone===latest.zone&&now-state.hunt255.at<600000&&state.hunt255.net< -state.hunt255.goldError);
        const hp=[...document.querySelectorAll('#hpw .htm > i')];
        const h=state.hunt255;
        const robust=h?.confidence&&h.stable&&!h.retreats&&!h.deaths&&h.net>h.goldError&&
          h.zone===latest.zone&&now-h.at<360000&&hp.length===team.length&&
          hp.every(b=>!b.classList.contains('dn')&&parseFloat(b.querySelector('b')?.style.height)>=85)&&
          !/risco (alto|médio)/i.test(document.querySelector('#rFight')?.textContent||'');
        const cautious=careful&&!robust;
        if(trial.test&&mode===trial.test&&(loss||now-trial.from>900000)){
          return change(trial.base,'Voltar ao alvo estável');
        }
        if(loss||cautious||ai.trial||changes.length||!cfg.enabled||cfg.learnAim===false)return;
        if(mode!==trial.base&&mode!==trial.test)return;
        const samples=ai.memory.filter(r=>r.area===a.area&&r.signature===a.signature&&
          r.at-r.seconds*1000>=trial.from-2000&&r.seconds>=145&&r.xp>0&&r.kills>0&&
          r.aim255===mode&&r.stable&&r.deaths===0&&!r.retreats).slice(0,2);
        if(samples.length<2)return;
        const avg=k=>(samples[0][k]+samples[1][k])/2;
        const stats={xp:avg('xp'),kills:avg('kills'),gold:avg('gold'),net:samples.every(x=>x.confidence)?avg('net'):null};
        if(trial.test){
          if(mode!==trial.test||!trial.before)return;
          const before=trial.before;
          if(stats.xp>=before.xp*1.03&&stats.kills>=before.kills*.98&&stats.gold>=before.gold*.95&&(before.net==null||stats.net!=null&&stats.net>=Math.max(0,before.net*.95))){
            trial.done=true;
            recordDecision('Manter alvo '+aimNames255[mode]+' · XP/h +'+Math.round(100*(stats.xp/before.xp-1))+'%');
            return;
          }
          return change(trial.base,'Voltar ao alvo com melhor rendimento');
        }
        if(now<(cfg.nextAimTest||0)||team.some(t=>!(t.life>0)))return;
        const targets=['fraco','foco','perto','espalha','forte'].filter(x=>x!==mode);
        const to=targets[(cfg.aimRound||0)%targets.length];
        return {...change(to,'Comparar XP e abates'),stats};
      }
      function changeAim255(panel,layout,test,now,owner){
        const el=panel.querySelector('select[data-ch=faim]');
        if(!el?.isConnected||!el.offsetWidth||el.disabled||el.value!==layout.aim||
           !Array.from(el.options).some(o=>o.value===test.to&&!o.disabled)||
           !player()||formationInput!==owner||!lineupCfg.enabled||lineupCfg.learnAim===false)return false;
        const trial=lineupCfg.aimStudy;
        if(!trial||!simGate({action:'Formação',item:'Alvo · '+aimNames255[test.to],benefit:test.reason}))return false;
        if(test.stats){
          trial.before=test.stats;trial.test=test.to;
          lineupCfg.aimRound=(lineupCfg.aimRound||0)+1;
          lineupCfg.nextAimTest=now+1800000;
        }else trial.done=true;
        trial.from=now;
        lineupCfg.aimPending={from:layout.aim,to:test.to,at:now};
        actionAt=now;stamp=now-22500;formationSeen=0;
        ai.anchor=null;
        mods.save();
        el.value=test.to;el.dispatchEvent(new Event('change',{bubbles:true}));
        return true;
      }
      function observeGuild255(){
        const chips=document.querySelectorAll('.gl-top .gl-chips .gl-chip');
        const other=document.querySelector('.grk-fi .tree');
        if(chips.length!==4&&!other)return;
        const g=state.guild255??={};
        const now=Date.now();
        const capture=(key,nodes)=>{
          const values={};
          for(const el of nodes){
            const text=el.textContent.trim(),k=text.match(/Mineração|Drops|Ouro|XP/)?.[0],v=text.match(/\+(\d+)%/);
            if(k&&v&&+v[1]<=100)values[k]=+v[1];
          }
          if(Object.keys(values).length===4&&(!g[key]||now-g[key].at>600000||
             JSON.stringify(g[key].values)!==JSON.stringify(values))){
            g[key]={at:now,values};mods.save();
          }
        };
        if(chips.length)capture('own',chips);
        if(other)capture(other.closest('.grk-fi')?.querySelector('[data-a=grkmine]')?'own':'other',other.children);
      }
      function guildNote255(){
        const g=state.guild255,now=Date.now();
        const own=now-g?.own?.at<3600000?g.own.values:null;
        const other=now-g?.other?.at<3600000?g.other.values:null;
        const metric=state.hunt255?.net<0||finances().economy?.paused?'Ouro':'XP';
        const view=v=>Object.entries(v).map(([k,n])=>k+' +'+n+'%').join(' · ');
        if(!own&&!other)return 'Aguardando bônus visíveis da guilda.';
        const lines=[];
        if(own)lines.push('Sua guilda · '+view(own));
        if(other)lines.push('Última ficha pública · '+view(other));
        if(own&&other)lines.push(metric+' · diferença de '+(other[metric]-own[metric])+' pontos percentuais.');
        return lines.join('\n');
      }
      function metaFit255(kind,line){
        if(lineupCfg.study===false||!lineupCfg.enabled||!policy.equip)return 0;
        const s=publicMeta.score(kind,line);
        return Number.isFinite(s)?Math.max(0,Math.min(1,s)):0;
      }
      function forgeOrder255(a,b){
        const diff=b.projection.score-a.projection.score;
        if(!a.t||!b.t||a.t.slot!=='Arma'||b.t.slot!=='Arma'||a.t.id!==b.t.id||
           !(a.projection.score>0&&b.projection.score>0)||build?.role==='Sobrevivência')return diff||a.fee-b.fee;
        const value=x=>x.projection.score*(1+.015*metaFit255(x.kind,position));
        return value(b)-value(a)||diff||a.fee-b.fee;
      }
      function effect255(kind,preferred,fragile){
        if(fragile||!metaFit255(kind,position))return preferred;
        const allowed={Espada:['Corte Duplo','Lâmina Repulsora'],Machado:['Golpe Giratório','Executor','Fúria'],
          Maça:['Peso Pesado','Esmagador'],Lança:['Investida','Raio Cortante','Perfuração'],Arco:['Chuva de Setas','Flecha Ígnea']};
        const effect=publicMeta.effect?.(kind);
        return allowed[kind]?.includes(effect)?effect:preferred;
      }

      const publicMeta=createPublicMeta({state,save:mods.save,signal,clearGame});
      function lineupText(message){
        lineupCfg.status=message;
        const label=$('#lineupState');
        if(label&&label.textContent!==message)label.textContent=message;
      }
      function rowsAvailable297(){
        return !document.hidden||canProbe278();
      }
      function observeRows296(){
        const hud=document.querySelector('#hud .tl')?.textContent||'';
        const fight=document.querySelector('#rFight')?.textContent||'';
        const bars=[...document.querySelectorAll('#hpw .htm > i')];
        if(!lineupCfg.enabled||!rowsAvailable297()||!party?.valid||bars.length!==party.members.length+1||
          !/Combate\s*lutando/i.test(fight)||!area296(mapa.ermosName263(),hud)||!supplies296()){
          sample296=null;return;
        }
        const hp=Math.min(...bars.map(i=>i.classList.contains('dn')?0:parseFloat(i.querySelector('b')?.style.height)));
        pressure296(Date.now(),hud,hp,policy.burn,healPlan().low,selectedStock256(),/risco\s*:?\s*(alto|médio)/i.test(fight));
      }
      function lineupTick(){
        const now=Date.now(),cfg=lineupCfg,map=state.mapAdvance;
        if(!cfg.enabled||!player()||!clearGame()||!rowsAvailable297()||holdGear()||state.partnerWait||
          state.armorSwap||ai.trial||policy.wait||policy.pending||sales.pending||altar.pending||
          map.pending||map.manualCamp||map.retreatState?.phase&&map.retreatState.phase!=='idle'||
          now-actionAt<4000||now-lastMove<1800)return false;
        if(now<cfg.manualUntil||now<cfg.next)return false;
        if(syncClock.last&&(performance.now()-syncClock.last>45000||syncClock.status>=400))return false;
        if(!party?.valid||!party.members.length){lineupText('Aguardando uma equipe com dois ou mais heróis.');return false}
        const f=document.querySelector('#rFight')?.textContent||'';
        const zone=()=>document.querySelector('#hud .tl')?.textContent||'';
        const hud=zone(),wild=mapa.ermosName263();
        if(!/Combate\s*lutando/i.test(f)||!area296(wild,hud)||!supplies296()||
          document.querySelector('#hud .tl .warn'))return false;
        const stats=rowStats();
        if(!stats){lineupText('Aguardando leitura das armas e posições.');return false}
        const team=stats.members;
        const lives=[...document.querySelectorAll('#hpw .htm > i')];
        if(lives.length!==team.length||lives.some(i=>i.classList.contains('dn')||
          !(parseFloat(i.querySelector('b')?.style.height)>=Math.max(52,(map.hpLimit||22)+10)))||
          !(hudStock()>escapeStock())){
          lineupText('Esperando a equipe se recuperar e repor poções.');return false;
        }
        const danger=mapa.vitals260?.()?.bursts?.some(x=>x>=12)||lives.some(i=>parseFloat(i.querySelector('b')?.style.height)<75)||now-cfg.lastWipe<600000||now<map.saferUntil||
          map.lowLifeTrips?.some(x=>now-x.at<600000)||/risco\s*:?\s*alto/i.test(f)||policy.burn>Math.max(2,healPlan().low/3);
        const careful=danger||!/risco baixo/i.test(f)||finances().economy?.paused||
          !stats.resistance||!stats.measured||team.some(m=>m.life<12);
        const minHp=()=>Math.min(...[...document.querySelectorAll('#hpw .htm > i')].map(i=>
          i.classList.contains('dn')?0:parseFloat(i.querySelector('b')?.style.height)));
        const attack=pressure296(now,hud,minHp(),policy.burn,healPlan().low,selectedStock256(),
          danger||finances().economy?.paused||/risco\s*:?\s*(alto|médio)/i.test(f)||team.some(m=>m.lifeMeasured&&m.life<2));
        const strong=attack&&sample296.strong!=null&&now-sample296.strong>=60000;
        cfg.check297={at:now,hidden:document.hidden,hud,attack,strong,danger,hp:minHp(),burn:policy.burn,
          measured:stats.measured,resistance:stats.resistance};
        const plan=layout=>{
          const front=layout.seats.slice(0,+layout.k[0]).filter(i=>i>=0);
          // Só testar frente única depois de observar a dupla estável.
          const proven=strong&&team.length===3&&front.length===2&&front.includes(0)&&
            team[0].front>=team[0].back&&team.slice(1).every(t=>t.back>t.front)&&
            team[0].lifeMeasured&&team[0].life>=3.4&&minHp()>=95&&policy.burn<=1&&
            reserve299(now,selectedStock256(),healPlan().low,escapeStock(),policy.burn)&&now-(cfg.lastPlan296?.at||0)>=60000&&
            mapa.vitals260?.()?.bursts?.every(x=>x<12)===true;
          return planRows(layout,team,careful,danger,attack,strong,proven);
        };
        const aim=layout=>!document.hidden&&!wild&&learnAim255(layout,team,danger,careful,now);
        if(ownedFormation)return true;
        if(!cfg.pending&&!cfg.aimPending&&now-formationSeen<=120000){
          const cached=inspectRows(document.querySelector('#fpan'),team,true);
          if(cached&&team.every((m,i)=>m.line===(cached.seats.indexOf(i)<+cached.k[0]?'Frente':'Atrás'))&&
             !plan(cached)&&!aim(cached)){
            cfg.lastAim=cached.aim;
            lineupText(team.map(t=>t.name+' · '+t.line).join(' / ') + (attack?' · DPS adaptativo.':careful?' · Proteção reforçada.':' · Sem troca vantajosa.'));
            return false;
          }
        }
        const owner=formationInput,button=document.querySelector('.fgbt[data-a=fopen]');
        let action;
        const started=inspectFormation(button,panel=>{action=applyRow(panel)});
        return !!started&&(action!==false||!!ownedFormation);
        function applyRow(panel){
          if(!cfg.enabled||!rowsAvailable297()||Date.now()-now>1500||Date.now()-lastMove<1800||
             !/Combate\s*lutando/i.test(document.querySelector('#rFight')?.textContent||'')||
             (map.retreatState?.phase&&map.retreatState.phase!=='idle'))return false;
          if(zone()!==hud||mapa.ermosName263()!==wild||!supplies296()||
             document.querySelector('#hud .tl .warn')||document.querySelectorAll('#hpw .htm > i').length!==team.length||
             !(minHp()>=(strong?85:attack?78:Math.max(52,(map.hpLimit||22)+10))))return false;
          const layout=inspectRows(panel,team);
          if(!layout||formationInput!==owner||!player()){
            lineupText('Aguardando confirmação das posições pelo jogo.');return false;
          }
          const names=team.map(m=>m.name);
          const current=JSON.stringify([layout.k,layout.seats,layout.aim,names]);
          cfg.lastAim=layout.aim;
          if(cfg.aimPending){
            const sent=cfg.aimPending;
            if(layout.aim!==sent.to&&now-sent.at<18000){stamp=now-25000;return true}
            cfg.aimPending=null;
            if(layout.aim!==sent.to){cfg.aimStudy=null;cfg.nextAimTest=now+1800000}
            recordDecision(layout.aim===sent.to?'Alvo confirmado · '+aimNames255[layout.aim]:'Alvo não confirmado. Teste pausado.');
            return true;
          }
          if(cfg.pending){
            const sent=cfg.pending;
            if(current!==sent.expected&&now-sent.at<18000){stamp=now-25500;return true}
            cfg.pending=null;
            const ok=sent.expected===current;
            cfg.next=now+(ok?(sent.more?15000:8000):300000);
            const text=ok?'Formação confirmada · '+sent.detail:'Troca de posição não confirmada. Nova análise em 5 min.';
            lineupText(text);notice(text);
            formationSeen=0;
            if(ok&&sent.more)stamp=now-14000;
            return true;
          }
          if(team.some((m,i)=>m.line!==(layout.seats.indexOf(i)<+layout.k[0]?'Frente':'Atrás'))){
            formationSeen=0;stamp=now-24500;return true;
          }
          const decision=plan(layout);
          const describe=r=>{
            const group=ids=>ids.filter(i=>i>=0).map(i=>team[i].name).join(', ')||'—';
            return 'Frente · '+group(r.seats.slice(0,+r.k[0]))+' | Atrás · '+group(r.seats.slice(+r.k[0]));
          };
          if(!decision){
            const test=aim(layout);
            if(test&&changeAim255(panel,layout,test,now,owner))return true;
            const base=stats.resistance&&stats.measured?'Fichas da equipe':'Estimativa pelo equipamento';
            lineupText(describe(layout)+' · '+base+(attack?' · DPS adaptativo.':careful?' · Proteção reforçada.':' · Sem troca vantajosa.'));
            return false;
          }
          const {step,gain,more}=decision,act=step.action;
          const control=act.shape?panel.querySelector('[data-a=fk][data-k="'+act.shape+'"]'):layout.fields[act.slot];
          const value=act.slot+':'+act.hero;
          if(!control?.isConnected||!control.offsetWidth||control.disabled||(!act.shape&&
             ![...control.options].some(o=>o.value===value&&!o.disabled&&o.textContent.trim()===team[act.hero].name)))return false;
          const detail=describe(step);
          const benefit=more?'Ajustando as filas por etapas':gain>=.005&&stats.measured?
            'Dano estimado +'+(gain*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':
            gain>=.005?'Melhor aproveitamento das armas':'Menor risco estimado';
          if(!simGate({action:'Formação',item:detail,benefit})||owner!==formationInput||!player()||!cfg.enabled)return false;
          if(!rowsAvailable297()||!supplies296()||zone()!==hud||attack&&/risco\s*:?\s*(alto|médio)/i.test(document.querySelector('#rFight')?.textContent||''))return false;
          sample296=null;
          cfg.lastPlan296={at:now,hud,attack,gain,detail,measured:stats.measured,burn:policy.burn};
          cfg.pending={expected:JSON.stringify([step.k,step.seats,layout.aim,names]),at:now,detail,more};
          actionAt=now;stamp=now-23000;formationSeen=0;
          lineupText('Conferindo posições · '+benefit);
          mods.save();
          if(act.shape)control.click();
          else{control.value=value;control.dispatchEvent(new Event('change',{bubbles:true}))}
          return true;
        }
      }

      function effectiveGear(t,line){
        if(!t)return 0;
        if(t.slot!=='Arma')return t.power;
        if(!['Frente','Atrás'].includes(line))return NaN;
        const reach=/^(Arco|Grimório|Lança) de /.test(t.name);
        if(!/^(Arco|Grimório|Lança|Machado|Maça|Espada) de /.test(t.name))return NaN;
        return t.power*(line==='Atrás'?(reach?100:70):/^(Arco|Grimório) de /.test(t.name)?92:100)/100;
      }
      function partnerGain(m,t){
        const old=m.worn[t.slot];
        if(!Object.hasOwn(m.worn,t.slot)||!m.options[t.slot]?.some(x=>x.id===t.id&&t.power===x.power&&t.name===x.name))return NaN;
        if(t.slot==='Picareta'&&old){
          const row=m.yields?.[t.id],tier=x=>pickMats260.findIndex(v=>x.name==='Picareta de '+v);
          if(tier(old)<0||tier(t)<tier(old)||row?.reference!==old.id||row.metric!=='Rendimento da mina'||
            !Number.isFinite(row.estimate)||row.estimate<=row.delta||row.estimate<=0)return NaN;
          return row.delta;
        }
        if(t.slot==='Amuleto'&&old)return charmGain(m.charms?.[t.id],old);
        if(armorSlot(t.slot)&&old){
          const c=m.defense?.[t.id];
          return c?.reference===old.id?c.delta:NaN;
        }
        if(t.slot==='Arma'&&old){
          const c=m.dps?.[t.id];
          return c?.reference===old.id&&c.includesPosition?c.delta:NaN;
        }
        return effectiveGear(t,m.line)-effectiveGear(old&&{...old,slot:t.slot},m.line);
      }
      function teamKeeps(t){
        if(state.armorSwap||!party?.valid||!t||state.teamProtected?.includes(t.id)||state.partnerWait||state.partnerBlocked?.[t.id]>Date.now())return true;
        return party.members.some(m=>{
          const gain=partnerGain(m,t);
          return !Number.isFinite(gain)||gain>=0||!m.worn[t.slot]||t.power>=m.worn[t.slot].power;
        });
      }
      function projectTeam(){
        if(!party?.valid)return [];
        const moves=[];
        for(const m of party.members)for(const t of state.items){
          if(t.equipped!==false||t.manualLock||!t.id||!t.power||t.id===ai.trial?.old||
             ai.blocked[t.id]>Date.now()||state.partnerBlocked?.[t.id]>Date.now()||
             !names[t.slot]||changes.some(x=>x.id===t.id))continue;
          if(t.slot==='Arma'&&(!m.line||(m.worn.Arma||m.bestWeapon)&&m.bestWeapon!==t.id||
            party.members.some(other=>other!==m&&other.bestWeapon===t.id)))continue;
          if(t.slot==='Amuleto'&&m.bestCharm!==t.id)continue;
          const front=m.priorityArmor?.[t.slot]===t.id;
          if(armorSlot(t.slot)&&(!m.line||party.members.some(x=>x!==m&&x.priorityArmor?.[t.slot]===t.id)))continue;
          const old=m.worn[t.slot], gain=partnerGain(m,t);
          if(!Number.isFinite(gain)||gain<=0||(old?.special&&!(front&&old.star)&&!(t.slot==='Arma'&&m.bestWeapon===t.id&&m.dps?.[t.id]?.delta>0)))continue;
          moves.push({front,member:m.id,owner:m.name,line:m.line,slot:t.slot,id:t.id,name:t.name,power:t.power,
            old:old?.id||null,gain,empty:!old});
        }
        return moves.sort((a,b)=>Number(b.front)-Number(a.front)||Number(b.empty)-Number(a.empty)||b.gain-a.gain);
      }
      function teamInfo(){
        const el=$('#partnerInfo');if(!el)return;
        el.replaceChildren();
        if(!party?.valid){el.textContent='Lendo a equipe. Venda e Altar aguardam a conferência.';return}
        const size=1+party.members.length,summary=document.createElement('p');
        summary.textContent='Equipe '+size+'/4 · '+(size>=3?'Terceira vaga ocupada.':'Confira Herói → Equipe → Vaga livre → Recrutar. Escolha o nome e o visual.')+' ★ Coleção protege a peça. Refino +1 melhora um atributo e mantém a nota.';
        el.append(summary);
        if(!party.members.length)return;
        for(const m of party.members){
          const h=document.createElement('h3');h.textContent=m.name+' · '+(m.line||'posição pendente')+' · '+Object.values(m.worn).filter(Boolean).length+'/7';el.append(h);
          for(const [slot,it] of Object.entries(m.worn)){
            const row=document.createElement('div');row.className='quick';
            const label=document.createElement('span');label.textContent=it?(it.star?'★ ':'')+it.name:slot;
            if(slot==='Arma'&&it&&m.dps){
              const sample=Object.values(m.dps)[0];
              if(sample)label.textContent+=' · ≈ '+fmt(sample.estimate-sample.delta)+' dano/s';
            }
            const val=document.createElement('b');val.textContent=it?'⚔ '+fmt(it.power)+(slot==='Arma'&&m.line?' · '+weaponRate(it,m.line)+'%':''):'Vazio';
            val.className=it?'good':'muted';row.append(label,val);el.append(row);
          }
        }
        const note=document.createElement('p');
        note.textContent=!policy.equip?'Equipamento automático desligado.':projectTeam().length?'Usar primeiro as peças da mochila.':missingTeam().length?
          (!state.workshop.forge?'Ative Forjar para preencher os espaços vazios.':'Forja · '+(state.workshop.status?.forge||'Consultando materiais e saldo.')):'';
        el.append(note);
        const rule=document.createElement('p');rule.textContent='Armaduras · compara as duas filas e troca as peças se a frente resistir mais sem comprometer a retaguarda.';el.append(rule);
        const weapons=document.createElement('p');
        weapons.textContent='Armas · maior dano da equipe com proteção na frente. Amuletos · compara ataque, crítico e resistência de cada integrante.';
        el.append(weapons);
      }
      function swapCard(p,source,dest,slot,send){
        return partyPicker(p,select=>{
          if(!select(source.id))return;
          const from=source.worn[slot],to=dest.worn[slot],key=names[slot];
          const open=p.querySelector('[data-a=tpick][data-h="'+source.id+'"][data-s="'+key+'"]');
          if(!open?.offsetWidth||open.disabled)return;
          open.click();
          const box=document.querySelector('#mbody');
          try{
            if(box.querySelector('h2 .nt')?.textContent.trim()!==source.name)return;
            const current=box.querySelector('.icard[data-a=ficha]');
            if(!current?.offsetWidth||current.dataset.id!==from.id)return;
            if(slot==='Arma'&&(current.disabled||current.matches('.shine,.glitch')||
              current.querySelector('.dur.br,.brl,.f4,.f5')||
              current.querySelector('.in b')?.textContent.trim()!==from.name||
              Number(current.querySelector('.pwc')?.textContent.match(/⚔\s*([\d.]+)$/)?.[1]?.replace(/\./g,''))!==from.power))return;
            current.click();
            const who=id=>box.querySelector('[data-a=fcmp][data-h="'+id+'"]');
            const b=who(dest.id);
            if(!b?.offsetWidth||b.textContent.trim()!==dest.name)return;
            if(!b.classList.contains('on'))b.click();
            const active=who(dest.id);
            if(!active?.classList.contains('on')||active.textContent.trim()!==dest.name)return;
            const button=box.querySelector('button[data-a=eqto][data-h="'+dest.id+'"]');
            if(!button?.offsetWidth||button.disabled||button.textContent.trim()!=='Trocar'||button.dataset.id!==from.id)return;
            if(slot==='Arma'){
              if(box.querySelector('.fxverd.eq .nt')?.textContent.trim()!==source.name||
                box.querySelector('.fxttl h2')?.textContent.trim()!==from.name||
                box.querySelector('[data-a=lock]')?.dataset.id!==from.id||
                button.closest('.pbr')?.querySelector('b')?.textContent.trim()!==dest.name)return;
              const c=cardDamage(box,from,to);
              if(c)return send(button,c,box);
              return;
            }
            const t={id:from.id,name:from.name,slot};
            readComparison(t,box,[{...to,slot,equipped:true}]);
            return send(button,t.comparison,box);
          }finally{
            if(box.querySelector('.ficha,.icard'))box.querySelector('[data-a=mclose]')?.click();
          }
        });
      }
      let checkedPairs=new Map();
      function armorTradeScore(front,rear){
        if(front?.metric!=='Tempo até cair'||rear?.metric!==front.metric||!(front.delta>0)||
          !(front.estimate>front.delta)||!(rear.estimate>0)||!(rear.estimate>rear.delta))return 0;
        // Compara o tempo de sobrevivência proporcional à exposição de cada fila.
        const score=.85*front.delta/(front.estimate-front.delta)+.15*rear.delta/(rear.estimate-rear.delta);
        const floor=Math.min(12,rear.estimate-rear.delta);
        return score>0&&rear.estimate>=Math.max(floor,.9*(rear.estimate-rear.delta))?score:0;
      }
      function weaponPairs(roster,now){
        if(solo||changes.some(t=>t.slot==='Arma'||t.rollback)||party.members.some(m=>m.bestWeapon)||
          state.mapAdvance?.pending||roster.length>4||roster.some(m=>!['Frente','Atrás'].includes(m.line)))return [];
        const ids=roster.map(m=>m.worn.Arma?.id).filter(Boolean);
        if(new Set(ids).size!==ids.length)return [];
        const usable=w=>w?.id&&w.power>0&&weaponRate(w,'Frente')>0&&!w.manualLock&&w.id!==policy.skip&&
          !(ai.blocked[w.id]>now)&&!(state.partnerBlocked?.[w.id]>now);
        const pairs=[];
        // A permuta conserva todas as armas e a quantidade de cada tipo da equipe.
        for(let i=0;i<roster.length;i++)for(let j=i+1;j<roster.length;j++){
          const a=roster[i],b=roster[j],x=a.worn.Arma,y=b.worn.Arma;
          if(!usable(x)||!usable(y))continue;
          const key=JSON.stringify(['Arma',latest.zone,state.hero,ids.length,...[a,b].map(m=>[
            m.id,m.line,m.worn.Arma.id,m.worn.Arma.power,m.worn.Amuleto?.id,m.worn.Amuleto?.power])]);
          if(!(checkedPairs.get(key)>now))pairs.push({a,b,key});
        }
        return pairs;
      }
      function weaponTradeGain(a,b,first,second){
        const valid=(c,m)=>c?.reference===m.worn.Arma.id&&c.metric==='Dano por segundo'&&
          c.includesPosition&&Number.isFinite(c.estimate)&&Number.isFinite(c.delta)&&
          Number.isFinite(c.uncertainty)&&c.uncertainty>=0&&c.estimate>0&&c.estimate>c.delta;
        if(!valid(first,a)||!valid(second,b))return 0;
        const net=first.delta+second.delta;
        return net>=1+first.uncertainty+second.uncertainty?net:0;
      }
      function swapWeapons(panel,pairs,now){
        const read=(from,to)=>swapCard(panel,from,to,'Arma',(button,c)=>c);
        let best;
        for(const {a,b,key} of pairs){
          checkedPairs.set(key,now+60000);
          const first=read(b,a);
          if(!first)continue;
          const second=read(a,b);
          const net=weaponTradeGain(a,b,first,second);
          if(net>(best?.net||0))best={a,b,first,second,net};
        }
        if(!best)return false;
        const {a,b,first,second,net}=best;
        const same=(c,d)=>c?.reference===d.reference&&c.delta===d.delta&&c.estimate===d.estimate&&c.uncertainty===d.uncertainty;
        const check=read(a,b);
        if(!same(check,second))return false;
        return !!swapCard(panel,b,a,'Arma',(button,c)=>{
          if(!same(c,first)||weaponTradeGain(a,b,c,check)!==net||!player()||!policy.equip||
            !button.isConnected||holdGear()||ai.trial||policy.wait||policy.pending||state.partnerWait||
            state.armorSwap||sales.pending||altar.pending||state.mapAdvance?.pending)return false;
          const detail=(owner,change)=>owner.name+' '+(change.delta>0?'+':'')+fmt(change.delta);
          const benefit='Equipe ≈ +'+fmt(net)+' dano/s · '+detail(a,c)+' · '+detail(b,check);
          if(!simGate({action:'Equipar',item:'Troca de armas',benefit}))return false;
          const owner=m=>({id:m.id,name:m.name});
          // Reutiliza a trava da troca de armaduras até confirmar os dois IDs invertidos.
          state.armorSwap={at:now,front:owner(a),rear:owner(b),slot:'Arma',wasFront:a.worn.Arma.id,wasRear:b.worn.Arma.id,gain:net};
          actionAt=now;stamp=now-24500;mods.save();
          button.click();
          notice('Trocando armas · '+benefit);
          return true;
        });
      }
      function swapEquipment(){
        const pending=state.armorSwap;
        const now=Date.now();
        const main={id:'-1',name:account,line:position,worn:Object.fromEntries(state.items.filter(x=>x.equipped).map(x=>[x.slot,x]))};
        const roster=[main,...(party?.members||[])];
        if(pending){
          const {slot,front,rear,wasFront,wasRear}=pending;
          const equipped=(owner)=>roster.find(m=>m.name===owner.name&&m.id===owner.id)?.worn[slot]?.id;
          const ok=party?.valid&&equipped(front)===wasRear&&equipped(rear)===wasFront;
          if(!ok&&now-pending.at<25000){stamp=now-24500;return true}
          state.armorSwap=null;
          if(!ok)state.swapPause=now+300000;
          notice(ok?'Troca confirmada · '+slot+' · '+front.name+' e '+rear.name+
            (slot==='Arma'?' · equipe ≈ +'+fmt(pending.gain)+' dano/s':' · frente +'+fmt(pending.gain)+' s'):
            'Troca de '+slot+' sem confirmação. Aguardando 5 min para conferir de novo.');
          mods.save();return true;
        }
        if(!policy.equip||!party?.valid||roster.length<2||!position||!clearGame()||holdGear()||ai.trial||
           policy.wait||policy.pending||state.partnerWait||altar.pending||sales.pending||state.swapPause>now||
           now-actionAt<4000||state.mapAdvance?.retreatState?.phase&&state.mapAdvance.retreatState.phase!=='idle')return false;
        const pairs=[];
        for(const front of roster.filter(m=>m.line==='Frente'))for(const rear of roster.filter(m=>m.line==='Atrás'))
          for(const slot of ['Peitoral','Calças','Capacete','Botas']){
            const a=front.worn[slot],b=rear.worn[slot];
            if(!a?.id||!b?.id||a.id===b.id||a.manualLock||b.manualLock||a.special||b.special||a.rare||b.rare||
              changes.some(x=>x.slot===slot))continue;
            const key=JSON.stringify([front.id,rear.id,slot,a.id,b.id,a.power,b.power,state.hero]);
            if(checkedPairs.get(key)>now)continue;
            pairs.push({front,rear,slot,key});
          }
        const weapons=weaponPairs(roster,now);
        if(!pairs.length&&!weapons.length)return false;
        if(checkedPairs.size>150)checkedPairs.clear();
        const p=document.querySelector('#panel'),tab=document.querySelector('.tab[data-k=mochila]');
        if(!tab?.offsetWidth||!p)return false;
        tab.click();
        const sub=k=>p.querySelector('[data-g=moc][data-k='+k+']'),orig=p.querySelector('[data-g=moc][aria-pressed=true]')?.dataset.k;
        try{
          if(!orig||!sub('eq'))return false;
          if(orig!=='eq')sub('eq').click();
          const read=(a,b,k)=>swapCard(p,a,b,k,(button,c)=>c);
          for(const {front,rear,slot,key} of pairs.slice(0,2)){
            checkedPairs.set(key,now+60000);
            const gain=read(rear,front,slot);
            if(!gain||gain.delta<=0)continue;
            const loss=read(front,rear,slot);
            if(!armorTradeScore(gain,loss))continue;
            const sent=swapCard(p,rear,front,slot,(button,c)=>{
              if(!player()||!policy.equip||!button.isConnected||!armorTradeScore(c,loss)||
                c.delta!==gain.delta||c.estimate!==gain.estimate||button.closest('.pbr')?.querySelector('b')?.textContent.trim()!==front.name)return false;
              const benefit=front.name+' +'+fmt(c.delta)+' s · '+rear.name+' '+(loss.delta>0?'+':'')+fmt(loss.delta)+' s';
              if(!simGate({action:'Equipar',item:slot,benefit}))return false;
              const owner=m=>({id:m.id,name:m.name});
              state.armorSwap={at:now,front:owner(front),rear:owner(rear),slot,wasRear:rear.worn[slot].id,wasFront:front.worn[slot].id,gain:c.delta};
              actionAt=now;stamp=now-24500;mods.save();
              button.click();
              notice('Trocando '+slot+' · '+benefit);
              return true;
            });
            if(sent)return true;
          }
          return weapons.length?swapWeapons(p,weapons,now):false;
        }finally{
          if(orig&&orig!=='eq')sub(orig)?.click();
          if(p.offsetWidth&&p.querySelector('.moc'))document.querySelector('.side [data-a=pclose]')?.click();
        }
      }
      function partnerTick(){
        const wait=state.partnerWait;
        if(wait){
          const found=party?.members.find(m=>m.id===wait.member&&m.name===wait.owner);
          if(found?.worn[wait.slot]?.id===wait.id){
            if(wait.slot==='Arma')state.lastWeapon293={at:Date.now(),owner:wait.owner,weapon:wait.name,gain:wait.gain,id:wait.id};
            notice(wait.owner+' equipou '+wait.name+' · '+fmt(wait.power)+' de poder');}
          else if(Date.now()-wait.at<20000){stamp=Date.now()-24500;return true}
          else{
            (state.partnerBlocked??={})[wait.id]=Date.now()+300000;
            notice('Troca de '+wait.owner+' sem confirmação. Peça em espera.');
          }
          state.partnerWait=null;mods.save();
        }
        if(!policy.equip||!party?.valid||!party.members.length||!clearGame()||holdGear()||
           altar.pending||sales.pending||policy.wait||policy.pending||ai.trial||Date.now()-actionAt<4000)return false;
        const move=projectTeam()[0];
        if(move?.slot==='Arma'&&(!(hudStock()>escapeStock()+3)||Date.now()-party.read293>10000))return false;
        if(!move||!simGate({action:'Equipar',item:move.name,benefit:move.owner+' · '+move.line+(armorSlot(move.slot)&&!move.empty?' · +'+fmt(move.gain)+' s de sobrevivência':' · ganho '+fmt(move.gain))}))return false;
        const p=document.querySelector('#panel'),tab=document.querySelector('.tab[data-k=mochila]');
        if(!tab?.offsetWidth||!p)return false;
        tab.click();
        const sub=k=>p.querySelector('[data-g=moc][data-k='+k+']'),orig=p.querySelector('[data-g=moc][aria-pressed=true]')?.dataset.k;
        try{
          if(!orig||!sub('eq'))return false;
          if(orig!=='eq')sub('eq').click();
          return !!partyPicker(p,select=>{
            const who=p.querySelector('.mowho [data-a=mhsel][data-h="'+move.member+'"]');
            if(who?.textContent.trim()!==move.owner||!select(move.member))return false;
            const btn=p.querySelector('[data-a=tpick][data-h="'+move.member+'"][data-s="'+names[move.slot]+'"]');
            if(!btn?.offsetWidth||btn.disabled)return false;
            btn.click();
            const box=document.querySelector('#mbody');
            let sent=false;
            try{
              if(box?.querySelector('h2 .nt')?.textContent.trim()!==move.owner)return false;
              box.querySelector('[data-a=tpmore]')?.click();
              const current=box.querySelector('.icard[data-a=ficha]');
              if((current?.dataset.id||null)!==move.old||(!current&&!btn.classList.contains('em')))return false;
              const picks=[...box.querySelectorAll('button.icard[data-a=tpickdo]')].filter(e=>e.dataset.id===move.id);
              const item=picks[0];
              if(picks.length!==1||!item.offsetWidth||item.disabled||!player()||!policy.equip||
                 item.innerText.split('\n')[0].trim()!==move.name||
                 Number(item.innerText.match(/⚔\s*([\d.]+)/)?.[1]?.replace(/\./g,''))!==move.power)return false;
              if(move.old&&(current?.innerText.includes('★')||move.slot==='Arma'&&party.members.find(m=>m.id===move.member)?.worn.Arma?.special)){
                state.teamProtected=[...new Set([...(state.teamProtected||[]),move.old])];
              }
              state.partnerWait={...move,at:Date.now()};actionAt=Date.now();stamp=Date.now()-24500;mods.save();
              item.click();sent=true;
              notice('Equipando '+move.owner+' · '+move.name);
              return true;
            }finally{if(!sent)box?.querySelector('[data-a=mclose]')?.click()}
          });
        }finally{
          if(orig&&orig!=='eq')sub(orig)?.click();
          if(p.offsetWidth&&p.querySelector('.moc'))document.querySelector('.side [data-a=pclose]')?.click();
        }
      }

      function equipOne(t) {
        if (!clearGame() || !names[t.slot] || !t.id || !t.power) return false;
        const p = document.querySelector('#panel');
        document.querySelector('.tab[data-a=tab][data-k=mochila]')?.click();
        try {
          const eq = p.querySelector('[data-a=sub][data-g=moc][data-k=eq]');
          if (!eq) return false;
          const original = p.querySelector('[data-a=sub][data-g=moc][aria-pressed=true]')?.dataset
            .k;
          if (!['eq', 'mat', 'rar', 'bst', 'baus', 'altar'].includes(original)) return false;
          if (original !== 'eq') eq.click();
          const seat=p.querySelector('.moside[data-h]')?.dataset.h;
          if(seat&&seat!=='-1')p.querySelector('.mowho [data-a=mhsel][data-h="-1"]')?.click();
          try {
            const b = p.querySelector('[data-a=tpick][data-h="-1"][data-s=' + names[t.slot] + ']');
            if (!b || !b.offsetWidth) return false;
            b.click();
            const box = document.querySelector('#mbody');
            const button = [...box.querySelectorAll('button.icard[data-a=tpickdo]')].find(
              (e) => e.dataset.id === t.id,
            );
            const pow = (b) => Number(b?.innerText.match(/⚔\s*([\d.]+)/)?.[1]?.replace(/\./g, ''));
            const worn = pow(box.querySelector('.icard[data-a=ficha]'));
            if (
              !button ||
              button.disabled ||
              !button.offsetWidth ||
              pow(button) !== t.power ||
              box.querySelector('h2 .nt')?.textContent.trim()!==account ||
              (t.firstFit ? (!b.classList.contains('em')||box.querySelector('.icard[data-a=ficha]')||
                state.items.some(i=>i.equipped&&i.slot===t.slot)) :
                (!Number.isFinite(worn)||worn !== state.items.find((i) => i.equipped && i.slot === t.slot)?.power)) ||
              box.querySelector('.icard[data-a=ficha]')?.dataset.id !== t.reference ||
              !changes.some((x) => x.id === t.id && x.reference === t.reference) ||
              !button.innerText.startsWith(t.name + '\n')
            )
              return false;
            button.click();
            return true;
          } finally {
            const box = document.querySelector('#mbody');
            if (box.querySelector('.icard[data-a=tpickdo], [data-a=dolluneq]'))
              box.querySelector('[data-a=mclose]')?.click();
            if(seat&&seat!=='-1')p.querySelector('.mowho [data-a=mhsel][data-h="'+seat+'"]')?.click();
            if (original !== 'eq')
              p.querySelector('[data-a=sub][data-g=moc][data-k=' + original + ']')?.click();
          }
        } finally {
          if (p.querySelector('.moc') && p.offsetWidth)
            document.querySelector('.side [data-a=pclose]')?.click();
        }
      }
      function lowerGold(str) {
        const m = str
          ?.trim()
          .toLowerCase()
          .match(/^([\d.]+)(?:,(\d+))?\s*(mil|mi|bi)?$/);
        if (!m) return 0;
        const scale = { mil: 1e3, mi: 1e6, bi: 1e9 }[m[3]] || 1;
        // O jogo trunca a parte fracionária e oculta zeros finais.
        // "1 mi" já é o piso, não há outra unidade inteira a descontar.
        const decimals=m[2]||'';
        if(decimals.length>2||!/^\d+$|^\d{1,3}(?:\.\d{3})+$/.test(m[1]))return 0;
        const value=Number(m[1].replaceAll('.',''))*scale+
          Math.floor(Number(decimals)*scale/10**decimals.length);
        return Number.isSafeInteger(value)?value:0;
      }
      function quantity(have, gold, c) {
        const cost = prices[c.type];
        if (
          !c.buy ||
          !cost ||
          !Number.isSafeInteger(have) ||
          have < 0 ||
          have >= c.low ||
          c.goal < c.low
        )
          return 0;
        const qty = Math.min(
          9999,
          c.goal - have,
          Math.floor(
            Math.min(c.cap, dynamicHeal() ? c.cap : c.budget - potionSpent(), gold - finances().reserve) /
              cost,
          ),
        );
        return Number.isSafeInteger(qty) && qty > 0 ? qty : 0;
      }
      function replenish() {
        if (
          !clearGame() ||
          !policy.buy ||
          policy.pending ||
          Date.now() - (policy.lastBuy || 0) < 8000 ||
          Date.now() - lastPotionCheck < 5000
        )
          return;
        lastPotionCheck = Date.now();
        if (potionFunds(finances()) < prices[purchase256()]) {
          noteBlock(potionBlock(finances()));
          return;
        }
        const p = document.querySelector('#panel'),
          name = purchase256(),
          cost = prices[name];
        document.querySelector('.tab[data-a=tab][data-k=npc]')?.click();
        try {
          if (!p.innerText.includes('Mercado (NPC)')) return;
          const buttons = () =>
            [...p.querySelectorAll('button')].filter((b) => b.offsetWidth && !b.disabled);
          buttons()
            .find((b) => b.dataset.a === 'mkcat' && b.innerText.trim() === 'Poções')
            ?.click();
          const item = buttons().find(
            (b) =>
              b.dataset.a === 'mksel' &&
              b.innerText.split('\n').includes(name) &&
              b.innerText.split('\n').at(-1).replace(/\./g, '') === String(cost),
          );
          if (!item) return;
          item.click();
          const detail = () => p.innerText.split('\n' + name + '\n').at(-1);
          const have = Number(
            detail()
              .match(/Você tem\s*([\d.]+)/)?.[1]
              ?.replace(/\./g, ''),
          );
          const n = Math.min(
            smart256()&&cost>40?Math.max(1,Math.ceil(Math.min(healPlan().goal,Math.max(3,(policy.burn||15)/4))),Math.floor(finances().income/120/cost)):Infinity,
            Math.floor(potionFunds(finances()) / cost),
            Math.max(0,policy.goal-(dynamicHeal()?hudStock()??policy.goal:have)),
            quantity(
              dynamicHeal() ? Math.max(have, selectedStock256() ?? 0) : have,
              lowerGold(document.querySelector('#hGold')?.textContent),
              { ...policy, type:name, ...healPlan() },
            ),
          );
          const input = p.querySelector('#mkqi');
          if (!n || !input || !p.innerText.includes('\n' + name + '\n')) return;
          input.value = String(n);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          if (input.isConnected) input.dispatchEvent(new Event('change', { bubbles: true }));
          const pay = buttons().find(
            (b) =>
              b.dataset.a === 'buy' &&
              b.dataset.k === item.dataset.k &&
              Number(b.dataset.q) === n &&
              b.innerText.trim() === 'Comprar ' + n,
          );
          const total = Number(
            detail()
              .match(/Total\s*([\d.]+)/)?.[1]
              ?.replace(/\./g, ''),
          );
          if (
            !pay ||
            total !== n * cost ||
            Number(p.querySelector('#mkqi')?.value) !== n ||
            !detail().includes('Você tem') ||
            !p.innerText.includes('\n' + name + '\n')
          )
            return;
          const burn = finances().economy;
          if (
            !simGate({
              action: 'Poções',
              item: name,
              gold: total,
              benefit:
                'Estoque ' +
                fmt(have) +
                ' → ' +
                fmt(have + n) +
                (burn.ready && burn.type === name && burn.perHour > 0
                  ? ' · cerca de ' +
                    fmt(Math.floor((60 * (have + n)) / burn.perHour)) +
                    ' min de cura'
                  : '') +
                ' · reposição prioritária',
            })
          )
            return;
          if (!debit('Poções', total)) return;
          policy.pending = { name, have, n, initialHud: hudStock(), paid276:total,debitAt:bank.ledger.at(-1)?.time };
          policy.spent = potionSpent();
          lastBlock = '';
          policy.lastBuy = Date.now();
          mods.save();
          pay.click();
          notice('Pedido no NPC · ' + n + ' × ' + name + ' · ' + fmt(total) + ' ouro');
        } finally {
          if (p.innerText.includes('Mercado (NPC)') && p.offsetWidth)
            document.querySelector('.side [data-a=pclose]')?.click();
        }
      }
      function runActions(inv) {
        if (!clearGame()) return;
        if (policy.pending) {
          const { name, have, n } = policy.pending;
          if ((inv.consumables[name] || 0) > have) {
            paid276(policy.pending);notice('Estoque aumentado · ' + name);
            policy.pending = null;
            mods.save();
          } else if (Date.now() - policy.lastBuy > 60000) {
            uncertain276=true;
            policy.pending = null;
            policy.lastBuy = Date.now();
            notice('Compra não confirmada. Nova leitura do NPC antes de tentar novamente.');
          }
        }
        if (policy.wait) {
          const t = policy.wait;
          policy.wait = null;
          if (inv.items.some((i) => i.id === t.id && i.equipped)) {
            if(t.reference)ai.blocked[t.reference] = Date.now() + 900000;
            if (t.reference && t.baseline && !t.rollback && t.slot !== 'Picareta')
              ai.trial = { id: t.id, old: t.reference, before: t.baseline, at: Date.now() };
            recordDecision('Equipado · ' + t.name + ' · ' + t.reason);
            notice('Equipado · ' + t.name + ' · ' + t.reason);
          } else {
            ai.blocked[t.id] = Date.now() + 600000;
            policy.skip = null;
            notice('Troca não confirmada · ' + t.name);
          }
          mods.save();
        }
        const t = changes.find((i) => i.id !== policy.skip);
        if (
          policy.equip &&
          !holdGear() &&
          t &&
          (t.slot!=='Arma'||t.rollback||!t.read293||(Date.now()-t.read293<=10000&&hudStock()>escapeStock()+3))&&
          Date.now() - actionAt > 4000 &&
          simGate({
            action: 'Equipar',
            item: t.name,
            benefit: t.reason || 'Troca pela comparação da build',
          }) &&
          equipOne(t)
        ) {
          policy.wait = { ...t, baseline: ai.baseline };
          actionAt = Date.now();
          notice('Troca solicitada · ' + t.name);
          stamp = Date.now() - 24500;
          return;
        }
        if (
          policy.buy &&
          (inv.consumables[purchase256()] || 0) < healPlan().low &&
          (!dynamicHeal() || (selectedStock256() ?? 0) < healPlan().low)
        )
          replenish();
      }

      let clicks = 0,
        lootStatus = 'Verificando o chão…';
      function countLoot(status) {
        if (status) lootStatus = status;
        const box = $('#lootCount');
        if (!box) return;
        const confirmed = [...sessionGround].filter((e) => e.collected).length;
        const text =
          lootStatus +
          '\nNesta página · ' +
          sessionGround.size +
          ' no chão · ' +
          clicks +
          (clicks === 1 ? ' clique' : ' cliques') +
          ' · ' +
          confirmed +
          (confirmed === 1 ? ' coleta confirmada' : ' coletas confirmadas') +
          ' na mochila';
        if (box.textContent !== text) {
          box.style.whiteSpace = 'pre-line';
          box.textContent = text;
        }
      }
      const seen = new WeakMap(),
        triesById = new Map();
      function collect() {
        if(!signal.aborted&&paused266())return;
        if (!host.isConnected) {
          clearInterval(pickTimer);
          return;
        }
        const ground = document.querySelector('.scene #loot');
        if(document.hidden&&backgroundStale())return;
        if (!policy.loot) return countLoot('Coleta desligada');
        if (nativeCheck('autoloot')?.checked)
          return countLoot('Aguardando desligar a coleta do jogo.');
        if (!player() || !ground) return countLoot('Aguardando a tela de caça');
        if (!ground.children.length) return countLoot('Coleta ligada · aguardando item no chão');
        // A coleta usa apenas o botão nativo do drop, sem mover o cursor ou abrir menus.
        if(document.querySelector('dialog[open]')||document.querySelector('#modal')?.offsetWidth)
          return countLoot('Item no chão · aguardando fechar a confirmação');
        let reason = 'Item detectado · aguardando ficar clicável';
        for (const el of [...ground.children].sort((a,b)=>Number(b.classList.contains('fim'))-Number(a.classList.contains('fim')))) {
          if(!el.matches('button.lootb[data-a=pick][data-id]')||!el.dataset.id||el.disabled||el.hidden||
             el.getAttribute('aria-disabled')==='true'||el.form||el.querySelector('a,input,form'))continue;
          const record = groundEntry(el),
            attempt = record.id ? triesById.get(record.id) : seen.get(el);
          if (attempt?.n >= 3) {
            reason = 'Três cliques sem confirmação · veja o histórico';
            continue;
          }
          if (attempt && Date.now() - attempt.at < 3000) {
            reason = 'Aguardando resposta da coleta';
            continue;
          }
          if(!player()||!el.isConnected||el.parentNode!==ground||record.id!==el.dataset.id||
             !policy.loot||nativeCheck('autoloot')?.checked)return;
          const next = { at: Date.now(), n: (attempt?.n || 0) + 1 };
          if(triesById.size>400)for(const [id,x] of triesById)if(next.at-x.at>120000)triesById.delete(id);
          if (record.id) triesById.set(record.id, next);
          else seen.set(el, next);
          noteChange(record, { tries: (record.tries || 0) + 1 });
          el.click();
          clicks++;
          countLoot('Clique enviado · aguardando a mochila');
          return;
        }
        countLoot(reason);
      }
      const pickTimer = setInterval(() => guarded('Coleta', collect), 650);

      // Dados e agendamento são locais à aba e ao personagem. Nenhuma sondagem de rede.
      const hud259=new Map(),views259=new Map();
      let lastRead259=-Infinity,lastTick259=-Infinity,lastGood259=0,queued259=false,seenPanel259=null;
      let lastGroups259=[],gearRev259=0,buildKey259='',baseBuild259=null;
      function changed259(name,values,ttl=Infinity){
        const now=performance.now(),key=JSON.stringify(values),row=views259.get(name);
        if(row&&key===row.key&&now-row.at<ttl)return false;
        views259.set(name,{key,at:now});return true;
      }
      function measure259(){
        lastRead259=performance.now();
        const dirty=[],next=read(hud259,dirty);
        if(!next){latest={};hud259.clear();lastGroups259=[];return}
        latest=next;
        if(latest.hero>=state.goal){
          state.goal=latest.hero+1;
          if(current===0&&$('#goal'))$('#goal').value=state.goal;
        }
        for(const k of ['xp','gold','kills','blocks','mine','hero','left','pots','deaths']){
          if(!Number.isFinite(next[k])||shadow.activeElement?.id===k)continue;
          state[k]=next[k];
          const input=current===0&&$('#'+k);
          if(input&&input.value!==String(next[k]))input.value=next[k];
        }
        lastGroups259=dirty;seenPanel259=document.querySelector('.tab[aria-pressed=true]')?.dataset.k||'';
      }
      function paint259(){
        if(document.hidden||sheet.hidden)return;
        const v=latest||{};
        paint260();
        const clock=$('#simClock');
        if(clock){
          const title=lastGroups259.length?'Última leitura · '+lastGroups259.join(', '):'Última leitura · sem mudanças nos indicadores';
          if(clock.title!==title)clock.title=title;
          const label=syncLabel();if(clock.textContent!==label)clock.textContent=label;
        }
        if(changed259('sim',[current,simLog[0]?.text,simLog.length,craftLab.records.length,stamp],15000))renderSim();
        if(changed259('bank',[current,document.querySelector('#hGold')?.textContent,v.gold,v.pots,purchase256(),heal256.reason,bank.reason,bank.floor,policy.pending?.n,stamp],7500))bankDisplay();
        if(current===0){
          if(changed259('xp',[state.hero,state.left,state.goal,state.xp,state.kills,state.mine,gearRev259]))calc();
          if(changed259('home',[v.zone,v.layer,v.xp,v.gold,v.kills,v.pots,stamp,gearRev259,position,build?.summary,plan?.next],10000))display();
        }else if(current===7&&changed259('plan',[stamp,v.hero,v.mine,v.deaths,v.zone,position,build?.summary,plan?.next],10000))renderBrain();
        else if(current===2&&$('#forgeWhy')&&changed259('forge',[stamp,v.hero,v.mine,bank.reason],10000))$('#forgeWhy').textContent=forgeWarning();
      }
      function pulse259(){
        if(signal.aborted||!host.isConnected||!player())return;
        const now=performance.now();
        if(now-lastTick259<2450)return;
        lastTick259=now;
        guarded('Sessão',monitor273);
        if(paused266())return;
        if(pending270){guarded('Resultado do baú',finish270);return}
        guarded('Leitura e automação',tick);
        if(guarded('Passe diário',passTick273))return;
        guarded('Altar e baús',inspect270);
        if(pending270)return;
        guarded('Radar de mercado',watchTick);
        guarded('Modo econômico',enterEco266);
      }
      function synced259(){
        lastGood259=syncClock.last;
        if(paused266())return;
        if(queued259)return;
        queued259=true;
        // Esperar o jogo aplicar a resposta. Leituras atrasadas se juntam numa só.
        setTimeout(()=>{
          queued259=false;
          if(paused266())return;
          if(signal.aborted||!host.isConnected||!player())return;
          guarded('Dados do jogo',measure259);
          if(document.hidden)backgroundPulse();
          else guarded('Painel',paint259);
          if(document.hidden||!document.hasFocus())pulse259();
        },80);
      }
      let bagJob256=0;
      function stage256(task,token){
        if(paused266())return;
        if(document.hidden)return task()?.catch?.(err=>diagnose('Ciclo da mochila',err));
        setTimeout(()=>{
          if(paused266()||signal.aborted||!host.isConnected||token!==bagJob256||!player()||Date.now()-lastMove<1400||!clearGame())return;
          guarded('Ciclo da mochila',task)?.catch?.(err=>diagnose('Ciclo da mochila',err));
        },65);
      }
      function tick() {
        if (!host.isConnected) {
          clearInterval(timer);
          window.removeEventListener('error', ownError);
          window.removeEventListener('unhandledrejection', ownError);
          return;
        }
        if (!player()) return;
        const panel259=document.querySelector('.tab[aria-pressed=true]')?.dataset.k||'';
        if(panel259==='mochila')mark();
        if(panel259==='rmt'||seenPanel259==='rmt'||seenPanel259===null)
          guarded('Mercado RMT',()=>{realView.tick();marketDisplay()});
        if(panel259==='guilda'||panel259==='ranks'||document.querySelector('#panel .gl-top,#panel .grk-fi'))
          guarded('Bônus de guilda',observeGuild255);
        if(!latest||performance.now()-lastRead259>=4500||panel259!==seenPanel259||
           policy.pending||hudStock()!==latest.pots)measure259();
        seenPanel259=panel259;
        if(document.hidden&&backgroundStale()){backgroundPulse();return}
        guarded('Automação nativa', syncNative);
        guarded('Rentabilidade', sampleEconomy);
        guarded('Registro dos Ermos',capture263);
        guarded('Rendimento da área', mapa.observe);
        guarded('Painel',paint259);
        if(document.hidden){
          backgroundPulse();
          if(backgroundStale()||['retreat','return'].includes(state.mapAdvance?.retreatState?.phase))return;
        }else guarded('Reposição prioritária', priorityHeal);
        const idle = Date.now() - lastMove > 1800;
        guarded('Estabilidade da formação',observeRows296);
        if(guarded('Escolha dos Ermos',()=>decide260(idle)))return;
        if(idle&&(document.hidden||viewer278())&&lineupCfg.enabled&&stamp&&Date.now()-stamp<45000&&
           Date.now()>=nextRows297&&rowsAvailable297()&&!ownedFormation){
          nextRows297=Date.now()+8000;
          if(guarded('Formação em segundo plano',lineupTick))return;
        }
        if(idle&&lineupCfg.enabled&&lineupCfg.study!==false&&!holdGear()&&!sales.pending&&!altar.pending&&
           !policy.wait&&!policy.pending&&!ownedFormation&&
           (!state.mapAdvance?.retreatState?.phase||state.mapAdvance.retreatState.phase==='idle')&&
           guarded('Ranking público',publicMeta.tick))return;
        if(idle&&Date.now()-stamp>1600&&Date.now()-stamp<90000&&guarded('Fornalhas',workshop.furnace258))return;
        if(idle&&Date.now()-stamp<28500)guarded('Fichas em espera',continueCards256);
        if (
          idle &&
          Date.now() - stamp > 30000 &&
          (sheet.hidden || !shadow.activeElement?.matches('input:not([type=checkbox]),textarea')) &&
          !root.querySelector('#ci-item-form')
        ) {
          if (document.querySelector('#fpan:not([hidden])')) {
            if(party?.valid){position=readPosition();teamInfo()}
            return;
          }
          if(Date.now()>=wikiNext&&clearGame()&&!document.querySelector('#loot')?.children.length){guarded('Wiki', refreshMeta);if(wikiNext>Date.now())return;}
          const inv = scanBag(collectCards256);
          if (inv) {const token=++bagJob256;stage256(()=>{
            sync(inv);
            workshop.checkCraft(inv);
            workshop.finishUpgrade(inv);
            if (ai.upgrading) return;
            if (state.workshop.craftPending) return;
            if (bank.trial) {
              const test = bank.trial,
                found = inv.items.find(
                  (t) => t.slot === 'Picareta' && !test.ids.includes(t.id) && t.name === test.name,
                );
              if (found) {
                bank.reason = 'Forjada ' + found.name + ' · Poder ' + found.power;
                guarded('Resultado da picareta',()=>compareCraft(test,inv));
                notice(bank.reason);
                bank.trial = null;
              } else if (Date.now() - test.at > 20000) {
                const used = Number(inv.materials?.['Tábua']) < test.planks;
                bank.reason = used
                  ? 'Não saiu picareta nova. Tentativa descontada.'
                  : 'Forja sem confirmação. Próxima tentativa pausada.';
                if (!used) bank.pick = false;
                bank.trial = null;
                notice(bank.reason);
              }
            }
            mods.save();
            stage256(()=>{
            if(state.armorSwap&&swapEquipment())return;
            if(state.partnerWait&&partnerTick())return;
            if(guarded('Formação automática',lineupTick))return;
            runActions(inv);
            if(!policy.pending&&!policy.wait&&partnerTick())return;
            if(swapEquipment())return;
            if (!policy.wait && !policy.pending && clearGame()) {
              const last = bank.lastPick;
              const wasPending = !!sales.pending;
              if (wasPending) guarded("Confirmar lote NPC",saleCycle);
              stage256(()=>{
              if (!state.mapAdvance.pending) {
                guarded('Oficina', workshop.tick);
              }
              stage256(()=>{
              if (
                bank.lastPick === last &&
                !ai.upgrading &&
                !bank.trial &&
                !state.workshop.craftPending &&
                clearGame()
              ) {
                let acted = false;
                if (!wasPending && !sales.pending)
                  guarded('Altar', () => {
                    acted = altarTick(inv);
                  });
                if (acted) return;
                if (!wasPending && !sales.pending) guarded("Lote NPC",saleCycle);
                if (!sales.pending) guarded('Mapa', mapa.tick);
              }
              },token);},token);
            }
            },token);},token);
          }
        }
      }

      function guide() {
        const sections = [
          ['Modo econômico','Auto alterna entre caça econômica e modo normal. A Gigi volta ao normal para cuidar da vida e das poções, coletar itens, rever a equipe e evoluir. Nos Ermos e em lutas especiais fica no normal. O modo Ultra é manual.'],
          ['Build automática', 'Em Formação, ligue o estudo do ranking para comparar armas e encantamentos de equipes parecidas. A Gigi só usa o ranking com quatro fichas ou mais. O alvo só muda após medir a caça e pode voltar ao anterior. Em Equipamento, veja como a decisão foi tomada.'],
          ['Como usar', 'Alt + G abre e fecha o painel. No Início, toque em Ouro para mudar a reserva, em Poções para ajustar a compra ou no tempo para mudar a meta de nível. Histórico mostra o que caiu, o que foi coletado e o que foi vendido.'],
          [
            'O que roda localmente',
            'O navegador mostra a interface, cenas, barras, som e animações. O painel calcula comparações, ' +
              'custos, probabilidade, tempo e prioridades no dispositivo. Salva só neste navegador. A versão ' +
              'em arquivo funciona sem o jogo.',
          ],
          [
            'O que usa o servidor',
            'O histórico de recursos da aba mostrou comunicação para autenticação, contas, apelido, ' +
              'personagem, sincronização, mercado e histórico, rankings, arena, chat e suporte, amigos, ' +
              'comunidade, resgates e castelos. A presença de uma chamada não mostra quais fórmulas são ' +
              'validadas remotamente.',
          ],
          [
            'Sistemas compartilhados e incertos',
            'Guilda, raid, guerra, grupo Dark, torneios e compras dependem de dados compartilhados. A Wiki ' +
              'não informa onde são calculados dano, sorteios, XP, drops, inventário, venda ao NPC, refino, ' +
              'forja, encantamento, fornalha, bônus, stamina ou progresso offline. Trate qualquer mudança de ' +
              'conta como potencialmente sincronizada.',
          ],
          [
            'Ações automáticas',
            'Em Início, toque no nome da função para ajustar ou em Sim / Não para alternar. As ações na interface ' +
              'podem ser sincronizadas pelo jogo.',
          ],
          [
            'Combate e equipe',
            'O ataque passa pela defesa do alvo e varia entre 85% e 100% do dano calculado. Lança, arco e ' +
              'Grimório mantêm o dano atrás. Espada, maça e machado caem para 70% atrás. A frente recebe a ' +
              'maior parte dos golpes. Parceiros gratuitos nos níveis 50, 250 e 1.000. A família diária começa ' +
              'no 80 e muda às 18h de Brasília.',
          ],
          [
            'Mapa, lendas e chefes',
            'Novas regiões em 1, 40, 150, 500, 1.000, 3.000, 10.000, 25.000, 40.000, 75.000 e 100.000. Ermos ' +
              'a partir de 150 favorecem ouro com menor taxa de equipamento. Lendas aparecem em média 3 vezes ' +
              'por 24 h de caça. Primeiro chefe no 300, material Ouro, um selo e 3 min. A Arena Ancestral ' +
              'exige chave e concede Relíquia na vitória.',
          ],
          [
            'Itens, Altar e mascotes',
            'Material, qualidade, grau de forja e atributos influem na peça. Compare o Poder por espaço. A ' +
              'nota de nascimento permanece após refino e encantamento. Altar aceita 3,5+ dentro da faixa de ' +
              'materiais e dá +20% de XP por tempo limitado. Até 3 mascotes ativos. Cavalos aceleram a caça e ' +
              'carrinhos aceleram a mina.',
          ],
          [
            'Offline e passe',
            'VIP armazena 2 minutos para cada minuto de caça, até 12 h. Três quedas em 10 min podem causar ' +
              'recuo. Sem poções a equipe para. Fornalha, cofres e boosts seguem o relógio. Passe diário vira ' +
              'à meia-noite de Brasília. Bônus de voto duram 12 h.',
          ],
          [
            'Guildas e modos competitivos',
            'Arena no nível 20. Domínio é 5 contra 5. Copa aos sábados às 20h e raid às quartas às 20h de ' +
              'Brasília. Castelos dão XP à guilda por áreas. Continente Dark começa com média 500 e 2 a 4 ' +
              'amigos, só com o jogo aberto.',
          ],
          [
            'Limites do assistente',
            'Fonte principal: as 24 seções da Wiki e os painéis observados no jogo. A mochila é lida na ' +
              'tela de caça. A venda usa a identificação, o preço do NPC, a nota e o Poder de cada ficha. ' +
              'Dados incompletos mantêm a peça guardada. A automação altera a partida. O jogo proíbe trapaça e ' +
              'comércio externo.',
          ],
        ];
        root.innerHTML =
          '<h2>Ajuda</h2>' +
          sections
            .map(
              ([h, p], i) =>
                '<details ' +
                (i === 0 ? 'open' : '') +
                '><summary>' +
                h +
                '</summary><p>' +
                p +
                '</p></details>',
            )
            .join('');
      }
      const ui = document.createElement('style');
      ui.textContent = `
:host{--txt:17px;--num:22px;--big:26px}
:host([data-grande]){--txt:20px;--num:25px;--big:29px}
.sheet,#toggle{font-family:"Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums;line-height:1.4;font-size:var(--txt)}
.sheet{scrollbar-color:#8c806e #201d19;scrollbar-width:thin;padding:12px!important}
.sheet header{position:sticky;top:-12px;z-index:3;background:#1b1815;padding-top:8px}
.sheet h1,.sheet h2{font-size:1.2em}.sheet h3{font-size:1.06em}
.sheet header .row{gap:6px}.sheet header h1{flex:1;margin:0}
.sheet button,.sheet label,.sheet summary,.sheet .muted,.sheet footer,.sheet small{font:inherit;letter-spacing:normal}
.sheet button,.sheet summary{font-weight:600;cursor:pointer}
.sheet button,.sheet summary,.sheet select,.sheet input:not([type=checkbox]){min-height:44px;padding:7px}
.sheet input:not([type=checkbox]),.sheet select{font:600 var(--txt)/1.3 "Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums}
.sheet input[type=number],.sheet input[inputmode=decimal],.sheet input[inputmode=numeric],.sheet .card b,.sheet strong{font-size:var(--num);color:#ffdf91;font-variant-numeric:tabular-nums}
.sheet :focus-visible,#toggle:focus-visible{outline:3px solid #ffdd79;outline-offset:1px}
.sheet label:has(input[type=checkbox]){display:flex;gap:12px;align-items:center;padding:10px 2px;min-height:48px;cursor:pointer;border-bottom:1px solid #65594a;color:#fff}
.sheet input[type=checkbox]{flex:none;width:24px;height:24px;accent-color:#a9de6a}
.sheet nav,.subnav{display:grid;grid-template-columns:1fr 1fr 1.15fr 1.42fr;gap:5px;margin:9px 0 12px;padding-bottom:8px}
.sheet nav button,.subnav button{padding:5px 2px}
.sheet .card,.sheet details{padding:12px}
.sheet details summary{color:#b8ee88}
.sheet .grid,#live{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#live>div{background:#191815;padding:8px 12px;color:#e5d8c7;box-shadow:inset 2px 2px #110f0c}
.sheet .metric,#live strong{display:block;font-size:var(--big);font-weight:700;line-height:1.3}
#live strong{color:#fff0ba}#live{margin:10px 0}
#import{font-size:var(--txt);color:#c6eda3}
.sheet .muted,.sheet label,.sheet footer{color:#e0d5c6}
.sheet footer{padding-bottom:10px}
.sheet .quick{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 0;border-bottom:1px solid #534b40}
.quick span{margin-right:auto}.quick em{font-style:normal;font-weight:700}
.sheet .grow{width:100%;margin-top:12px}
.sheet .easyGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}
.sheet .easyGrid>div{padding:9px;background:#191815;color:#e5d8c7;overflow-wrap:anywhere;border:2px solid #100e0c}
.sheet .easyGrid strong{display:block;font-size:var(--num);line-height:1.35}
.sheet .simpleFold{margin:10px 0;padding:6px 10px}
.sheet .simpleFold>summary{display:list-item;line-height:1.5}
.sheet .simpleFold>.card{padding:4px 0;border:none;margin:0;box-shadow:none}
.sheet .simpleFold .simpleFold{background:#201e1b;border:1px solid #675944}
.sheet .simpleFold summary,.sheet .simpleFold p,.sheet .simpleFold label{overflow-wrap:anywhere}
#craftForecast p,#craftHistory p{white-space:pre-line;border-top:1px solid #675944;padding-top:8px}
#simpleProfit.warn strong{color:#ffbb86}
#simpleProfit:not(.easyGrid){display:block}
.sheet table,.sheet tbody,.sheet tr{display:block}
.sheet thead{display:none}.sheet tr{border-top:2px solid #73644e;padding:7px 0}
.sheet td{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:var(--txt);font-weight:700;border:none}
.sheet td:before{content:attr(data-title);color:#e0d5c6;font-weight:400}
#toggle{font-weight:700;font-size:var(--txt);min-height:44px}
@container(max-width:450px){.sheet nav,.subnav{grid-template-columns:1fr 1fr}.sheet header{position:static;padding:0}.sheet .card{padding:10px}}
@container(max-width:345px){.sheet .grid{grid-template-columns:1fr}#live>div{padding:6px}#live strong{font-size:22px}.sheet header h1{font-size:1em}}
:host([data-grande]) .sheet nav,:host([data-grande]) .subnav{grid-template-columns:1fr 1fr}
`;
      ui.textContent +=
        '.sheet #gigiAlerts{padding:0 10px;margin:0 0 12px;overflow-wrap:anywhere;background:#25221e}\n.sheet #gigiAlerts summary{padding:8px 2px;color:#ffda71}\n#alertsCount{color:#b8ee88}\n#alertsPreview{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:#fff;font-weight:400;line-height:1.36;margin-top:4px}\n#gigiAlerts[open] #alertsPreview{display:none}\n#alertsList{list-style:none;padding:0;margin:4px 0 10px;overflow:auto;max-height:min(38dvh,340px);overscroll-behavior:contain;overflow-anchor:none;scrollbar-color:#94806b #191714}\n#alertsList li{border-top:1px solid #625442;padding:8px 4px;color:#fff;line-height:1.4}\n#alertsList li b{color:#b8ee88;font-size:.94em}\n#alertsList li[data-kind=Jogo] b{color:#9fd7ff}\n#alertsList li[data-kind=Erro] b{color:#ff9d86}\n#gigiAlerts .alertsHint{color:#e0d5c6;font-size:.94em}\r\n';
      ui.textContent += "\n.sheet main [hidden]{display:none!important}\n.sheet #dash238{padding:1px 0}\n.sheet #status{font-size:1em;color:#ffe0a1;white-space:normal;overflow-wrap:anywhere;margin:2px 0 8px}\n.directStats,.directLinks,.directTools,#quick{display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr))}\n.directStats{grid-template-columns:1fr .82fr 1.3fr}\n.directLinks{grid-template-columns:1.3fr 1fr .9fr;margin-top:5px}\n.sheet .directStats button{background:#28241f;text-align:left;padding:8px;border:2px solid #0b0907;color:#eadcc9;font-size:15px;line-height:1.35;overflow-wrap:anywhere}\n.sheet .directStats strong{display:block;font-size:1.34em;color:#ffdb7c;line-height:1.32}\n.sheet .directStats #potsNow{color:#bcf08d}\n.sheet .directLinks button,.sheet .directTools button{font-size:15px;padding:6px 3px;min-height:37px;line-height:1.25}\n.directIntro,.directBar{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:14px 0 0}\n.directIntro b,.directBar strong{font-size:1.12em;color:#ffdb7c}\n.directBar{justify-content:start;gap:12px;margin:3px 0 8px}\n#easySummary{color:#b6e785}\n.sheet #dash238 small{font-size:14px;color:#d3c8b9;display:block;margin:3px 0 4px}\n#quick h3{grid-column:1/-1;margin:6px 0 0;color:#dacbb5;font-size:15px}\n.directRow{display:flex;align-items:stretch;min-height:44px}\n.sheet .directEdit{flex:1;text-align:left;padding:6px 8px;border-right:0;color:#f5eee4;background:#3b352f;display:flex;align-items:center;justify-content:space-between;gap:3px;font-size:16px;line-height:1.2;overflow-wrap:anywhere}\n.sheet .directEdit:after{content:'›';color:#dfc7a7;font-size:20px}\n.sheet .directSwitch{flex:none;width:61px;padding:4px;font-weight:bold;font-size:16px;background:#56453e;color:#ffe0d4}\n.sheet .directSwitch[aria-checked=true]{background:#446825;color:#f1ffde}\n.sheet .directSwitch:hover,.sheet .directEdit:hover,.sheet .directStats button:hover{filter:brightness(1.22)}\n.sheet .directAll{font-size:16px}\n.directTools{margin-top:16px;padding-top:12px;border-top:2px solid #534b40}\n.sheet .directBar+section{margin-top:0}\n:host([data-grande]) .sheet #dash238 button{font-size:19px}\n:host([data-grande]) .sheet #quick{grid-template-columns:1fr}\n@container(max-width:405px){#quick,.directTools{grid-template-columns:1fr}.directStats{grid-template-columns:1fr 1fr}.directStats button:last-child{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between}.directLinks{grid-template-columns:1fr 1fr}.directLinks button:last-child{grid-column:1/-1}.sheet .directEdit{font-size:17px}}\n";
      ui.textContent += '.sheet{overflow-anchor:none;scroll-behavior:auto;scrollbar-gutter:stable}.sheet #alertsPreview{height:2.72em}.sheet #status{min-height:2.7em}';
      shadow.append(ui);
      const head = shadow.querySelector('header .row');
      head.innerHTML =
        '<h1>Gigi • Assistente</h1><button id="fontSize" aria-label="Alternar tamanho da fonte"></button>' +
        '<button id="help">Ajuda</button>';
      function resizeFont() {
        host.toggleAttribute('data-grande', !!state.large);
        $('#fontSize').textContent = state.large ? 'A−' : 'A+';
        $('#fontSize').setAttribute('aria-pressed', String(!!state.large));
      }
      resizeFont();
      $('#fontSize').onclick = () => {
        state.large = !state.large;
        resizeFont();
        mods.save();
      };
      if (state.errors?.length) $('#help').textContent = 'Erros (' + state.errors.length + ')';
      $('#help').onclick = () => show(5);
      function show(i) {
        views259.clear();
        const previousTop = current === i ? sheet.scrollTop : 0;
        current = i;
        root.replaceChildren();
        shadow.querySelectorAll('nav button').forEach((b) => {
          const active = +b.dataset.page === (i === 3 ? 2 : i === 4 ? 0 : i);
          b.classList.toggle('on', active);
          b.setAttribute('aria-pressed', String(active));
        });
        [home, catalog.render, mods.oficina, mods.encanto, controls, guide, logPage, brainPage][i](
          root,
          state,
        );
        if (i === 5) renderErrors();
        if (i === 2 || i === 3) {
          const row = document.createElement('div');
          row.className = 'subnav';
          for (const [mode, title] of Object.entries({
            forge: 'Forja',
            smelt: 'Fornalha',
            refine: 'Refino',
            ench: 'Encantar',
          })) {
            const b = document.createElement('button');
            b.textContent = title;
            b.classList.toggle('primary', mode === (i === 3 ? 'ench' : state.oficina.mode));
            b.onclick = () => {
              if (mode === 'ench') return show(3);
              state.oficina ??= {};
              state.oficina.mode = mode;
              mods.save();
              show(2);
            };
            row.append(b);
          }
          const auto = document.createElement('button');
          auto.className = 'grow';
          auto.textContent = 'Ajustar automação';
          auto.onclick = () => openRule(i===3?'ench':(state.oficina.mode||'forge'));
          const warning = document.createElement('p');
          warning.id = 'forgeWhy';
          warning.className = 'warn';
          warning.textContent = forgeWarning();
          root.prepend(warning);
          foldPanel(warning,'O que falta para melhorar?');
          root.prepend(auto);
          root.prepend(row);
        }
        sheet.scrollTop = previousTop;
      }
      for (const [i, title] of [
        [0, 'Início'],
        [1, 'Itens'],
        [2, 'Oficina'],
        [6, 'Histórico'],
      ]) {
        const b = document.createElement('button');
        b.textContent = title;
        b.dataset.page = i;
        b.onclick = () => show(i);
        $('nav').append(b);
      }

      if (!state.workshop.smart170) {
        Object.assign(state.workshop, {
          smart170: true,

          focus: 'Automático',
          chance: 70,
          forge: false,
        });
        mods.save();
      }
      if (!ai.initialized) {
        ai.initialized = true;
        policy.skip = null;
        mods.save();
      }
      // A versão pública 2.3.3 gravava as opções desligadas na primeira visita.
      // Migra apenas o conjunto original. Recarregar não reativa uma escolha posterior.
      function oldPublicDefaults() {
        const w = state.workshop, map = state.mapAdvance;
        return [policy.equip, policy.loot, policy.buy, bank.pick, sales.enabled, altar.enabled,
          iron.enabled, w.mine, w.smelt, w.forge, w.refine, w.ench].every(v => v === false)
          && bank.enabled && bank.floor === 500000 && !bank.reserveMinutes && bank.share === 25
          && policy.reserve === 100000 && policy.type === 'Poção Pequena' && policy.adaptive
          && policy.low === 50 && policy.goal === 200 && policy.cap === 10000 && policy.budget === 50000
          && typeof map.enabled === 'boolean' && map.risk === 0 && map.rescue && w.master && sales.threshold === 3.5
          && w.autoRefine == null && w.autoEnchant == null && w.focus === 'Automático'
          && !bank.ledger.length && !bank.trial && !policy.pending && !sales.pending && !altar.pending
          && !w.craftPending && !w.smeltPending && !ai.upgrading && iron.phase === 'idle'
          && !Object.values(w.status || {}).some(v => /erro|pausad|incert/i.test(String(v)));
      }
      function applyAutomationDefaults(initial) {
        const w = state.workshop;
        lineupCfg.enabled=true;
        Object.assign(policy, {equip:true, loot:true, buy:true, adaptive:true});
        Object.assign(bank, {enabled:true, pick:true});
        if (initial) {
          Object.assign(bank, {floor:5000, reserveMinutes:10, share:25});
          policy.reserve = 0;
        }
        Object.assign(state.mapAdvance, {enabled:true, risk:0, rescue:true});
        Object.assign(sales, {enabled:true, threshold:3.5});
        altar.enabled = true;
        Object.assign(w, {mine:true, smelt:true, master:true, forge:true, focus:'Automático',
          refine:true, ench:true, autoRefine:true, autoEnchant:true, bars:Math.max(300,w.bars||0)});
        iron.enabled = false;

      }
      function presetControls(){
        const card = document.createElement('section');
        card.className = 'card';
        card.innerHTML = '<h2>Automação completa</h2><p>Ativa caça com risco baixo, poções, equipamentos, oficina, Altar, venda ao NPC abaixo de 3,5 e comércio de ferro em ouro. Mantém sua reserva. Sem gastos em reais ou diamantes.</p><button type="button">Ativar conjunto</button>';
        card.querySelector('button').id='fullPreset';
        card.querySelector('button').onclick = () => {
          if (!player()) return;
          applyAutomationDefaults(false);
          mods.save();
          notice('Automação ligada · risco baixo e reserva preservada.');
          goHome();
        };
        root.append(card);
      }
      if (!state.defaults234) {
        const automatic = !savedProfile || oldPublicDefaults();
        if (automatic) applyAutomationDefaults(!savedProfile || !state.mapAdvance.enabled);
        state.defaults234 = automatic ? 'automatic' : 'preserved';
        mods.save();
        if (automatic) notice('Automação ativa · ajustes na tela inicial.');
        else notice('Preferências mantidas · veja os controles em Início.');
      }
      // Migração única. Os valores de fábrica antigos não são escolhas manuais.
      if (!['auto','manual'].includes(bank.mode)) {
        const previous = Number.isSafeInteger(bank.floor) && bank.floor >= 0 ? bank.floor : 0;
        const customFloor = ![500000,5000].includes(previous);
        const extra = Number.isSafeInteger(policy.reserve) && policy.reserve > 0 && policy.reserve !== 100000
          ? policy.reserve : 0;
        bank.hasManual = customFloor || extra > 0;
        bank.floor = Math.max(customFloor ? previous : 0, extra);
        bank.mode = bank.hasManual ? 'manual' : 'auto';
        delete bank.reserveMinutes;
        delete policy.reserve;
        delete state.workshop.reserve;
        mods.save();
      }
      installAlerts();
      show(0);
      toggle.onclick = () => {
        sheet.hidden = !sheet.hidden;
        toggle.textContent = sheet.hidden ? toggle.dataset.caption || 'Gigi' : '× Fechar';
        views259.clear();
        if (!sheet.hidden){display();paint259()}
      };
      // Permite reabrir o painel sem depender da posição do botão.
      document.addEventListener('keydown', (ev) => {
        if (!ev.altKey || ev.ctrlKey || ev.metaKey || ev.repeat || ev.code !== 'KeyG' ||
            ev.target?.closest?.('input,textarea,select,[contenteditable=true]') || !player()) return;
        ev.preventDefault();
        toggle.click();
      }, {capture:true,signal});
      if (!GM_getValue(key + ':opened233', false)) {
        if (sheet.hidden) toggle.click();
        if (!sheet.hidden) GM_setValue(key + ':opened233', true);
      }
      let hiddenAt=document.hidden?performance.now():null,lastPulse=0;
      function backgroundStale(){
        if(!document.hidden||hiddenAt===null)return false;
        return performance.now()-(lastGood259||hiddenAt)>40000||
          (syncClock.last>=hiddenAt&&syncClock.status>0&&(syncClock.status<200||syncClock.status>=300));
      }
      function backgroundPulse(force=false){
        if(paused266())return;
        if(signal.aborted||!host.isConnected||!player())return;
        guarded('Recuo',mapa.rescue);
        const now=Date.now();
        if((!force&&now-lastPulse<1800)||backgroundStale())return;
        lastPulse=now;
        if(!['retreat','return'].includes(state.mapAdvance?.retreatState?.phase))
          guarded('Reposição prioritária',priorityHeal);
      }
      function visibility(){
        hiddenAt=document.hidden?performance.now():null;
        views259.clear();lastRead259=-Infinity;
        backgroundPulse(true);
        if(!document.hidden)pulse259();
      }
      document.addEventListener('visibilitychange',visibility,{signal});
      document.addEventListener('freeze',()=>{if(document.hidden)guarded('Recuo',()=>mapa.rescue(true))},{signal});
      document.addEventListener('resume',()=>backgroundPulse(true),{signal});
      let lastRecheck256=-Infinity;
      const hpObserver = new MutationObserver(() => {
        const now=performance.now();if(now-lastRecheck256<85)return;lastRecheck256=now;
        if (document.hidden)backgroundPulse();
        else if (!signal.aborted && host.isConnected) guarded('Recuo', mapa.rescue);
      });
      let hpNode;
      function trackHealth(){
        const next=document.querySelector('#hpw');
        if(next===hpNode)return;
        hpObserver.disconnect();hpNode=next;
        if(next)hpObserver.observe(next,{childList:true,characterData:true,subtree:true});
      }
      trackHealth();
      signal.addEventListener('abort', () => hpObserver.disconnect(), { once: true });
      const rescueTimer = setInterval(() => {
        if (signal.aborted || !host.isConnected) return clearInterval(rescueTimer);
        if(pending270){guarded('Resultado do baú',finish270);return}
        if(paused266()){guarded('Leitura econômica',pollEco266);return}
        trackHealth();
        if(document.hidden)backgroundPulse();else guarded('Recuo', mapa.rescue);
      }, 250);
      const timer = setInterval(pulse259,2500);
      signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
      setTimeout(pulse259,500);
    })();
  }
})();
