/* Mis apps entre sistemas
   Datos: data/<sección>.json, un registro por línea:
     id, name, cat, kind (gui|cli|both), lic (foss|freemium|premium), desc, web, size (L|M|P, estimado), mb (medido), icon (ruta opcional a una imagen propia)
     off (true: desactivada)
   dev (true: lenguaje, compilador o librería; oculto por defecto)
   repo (código fuente)
     pkg     {win, mac, arch, fedora, debian, suse, nixos, flatpak, snap}: "gestor:identificador"
     status  {win, linux, mac, ios}: k disponible (por defecto en win), p a medias, x no disponible, r por revisar
     info    {linux|mac|ios: {note|alt}}   keep {how: critical|config|login, what}
     android, appstore, noplay (móvil)     image (servidor)
   La página es de solo lectura: se cambia editando los JSON. En el navegador
   solo se guardan preferencias de vista (sección, sistema, orden).
   Añadir un sistema: una línea en SYS y su clave en pkg. Añadir una sección: una línea en SEC y su JSON. */
{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const SEC={
 d:{n:'PC y servidor',f:'desktop',sys:'win'},
 m:{n:'Móvil y tablet',f:'mobile',sys:'android'},
 v:{n:'Servidor',f:'server',sys:'srv',tab:false}};
const SYS={ // st: clave de status; sin st, todo está disponible
 win:{n:'Windows',s:'d',st:'win',def:'k'},
 mac:{n:'macOS',s:'d',st:'mac',tip:'Necesita Homebrew.'},
 arch:{pm:'pacman · yay',n:'Arch',s:'d',st:'linux',lx:1,tip:'yay cubre los repositorios oficiales y AUR.',flat:'sudo pacman -S --needed flatpak'},
 fedora:{pm:'dnf',n:'Fedora',s:'d',st:'linux',lx:1,tip:'Usa los repositorios de Fedora y RPM Fusion.',flat:'sudo dnf install https://mirrors.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm https://mirrors.rpmfusion.org/nonfree/fedora/rpmfusion-nonfree-release-$(rpm -E %fedora).noarch.rpm'},
 debian:{pm:'apt',n:'Debian',s:'d',st:'linux',lx:1,tip:'Usa apt. En Ubuntu, cambia firefox-esr por firefox.',flat:'sudo apt install flatpak'},
 suse:{pm:'zypper',n:'openSUSE',s:'d',st:'linux',lx:1,tip:'Usa zypper.',flat:'sudo zypper install flatpak'},
 nixos:{pm:'nix',n:'NixOS',s:'d',st:'linux',lx:1,tip:'Va en configuration.nix; después, sudo nixos-rebuild switch. Docker, VirtualBox, Steam y KDE Connect funcionan mejor activando su módulo.'},
 android:{n:'Android',s:'m'},ios:{n:'iOS',s:'m',st:'ios'},srv:{n:'Servidor',s:'d'}};
const MGR=[ // orden en que salen en el comando: [gestor, varios, uno]
 ['winget','winget install -e '],['dnf','sudo dnf install --skip-unavailable ','sudo dnf install '],['apt','sudo apt install '],['zypper','sudo zypper --ignore-unknown install ','sudo zypper install '],
 ['pacman','sudo pacman -S --needed '],['aur','yay -S --needed '],['flatpak','flatpak install flathub '],['brew','brew install '],['cask','brew install --cask '],['nix','NIXPKGS_ALLOW_UNFREE=1 nix profile install --impure '],['snap','sudo snap install ']];
const REMOTE='flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo';
// Con qué instalar en Linux. Lo que no esté ahí cae al gestor de la distro y después a Flatpak
const SRC={native:{n:'La distro'},flatpak:{n:'Flatpak'},snap:{n:'Snap',pre:{arch:'yay -S --needed snapd && sudo systemctl enable --now snapd.socket',fedora:'sudo dnf install snapd && sudo ln -s /var/lib/snapd/snap /snap',debian:'sudo apt install snapd',suse:'# Snap en openSUSE: sigue https://snapcraft.io/docs/installing-snap-on-opensuse'}},
 nix:{n:'Nix',pre:'sh <(curl -L https://nixos.org/nix/install) --daemon'}};
const ST={k:'Disponible',p:'A medias',x:'No disponible',r:'Por revisar'},SG={k:'_k',p:'_p',x:'_off',r:'_r'};
const KIND={gui:'Gráfica',cli:'Terminal',both:'Gráfica y terminal'},SIZE={L:'Ligera',M:'Media',P:'Pesada'},BY={az:'Nombre',c:'Categoría',p:'Peso'};
const LIC={foss:'FOSS',freemium:'Freemium',premium:'Premium'},LG={foss:'_foss',freemium:'_free',premium:'_paid'};
const LX=Object.keys(SYS).filter(k=>SYS[k].lx),DARK=['kudu','zed','m-chess-com'];
const opts=o=>Object.entries(o);
const ls=(k,v)=>{try{if(v===undefined)return localStorage[k];localStorage[k]=v}catch{}};
const ok=(v,o,d)=>v in o?v:d;
let IC,ITEMS=[];
let sec=ok(ls('sec'),SEC,'d'),last={d:ok(ls('to'),SYS,'win'),m:ok(ls('mo'),SYS,'android'),v:'srv'},to=last[sec],distro=LX.includes(ls('ds'))?ls('ds'):'fedora';
let dir=ls('dir')=='-1'?-1:1,src=ok(ls('src'),SRC,'native'),lxo=false,by=ok(ls('by'),BY,'az'),fl=ok(ls('lic'),LIC,''),fs='',fc='',cur='',menu='';

/* ---------- Modelo ---------- */
const same=(a,b)=>a.localeCompare(b,'es',{sensitivity:'base'});
const norm=r=>({...r,kind:r.kind??'gui',web:r.web,off:!!r.off,mb:+r.mb||0,status:r.status||{},pkg:r.pkg||{}});
const S=()=>SYS[to];
const stat=o=>{const k=S().st;if(!k)return'k';const s=o.status[k]||S().def;return ST[s]?s:'r'};
const size=o=>o.mb?(o.mb<100?'L':o.mb<=1000?'M':'P'):SIZE[o.size]?o.size:'L';
const viaSrc=o=>src=='nix'?o.pkg.nixos:o.pkg[src];
const pkg=(o,s=to)=>{const x=SYS[s];if(s=='srv')return'';return x.lx&&s!='nixos'?(src!='native'&&viaSrc(o))||o.pkg[s]||o.pkg.flatpak||'':o.pkg[s]||''};
const info=o=>{const i=S().st&&o.info?.[S().st]||{};return i.alt?'Alternativa: '+i.alt:/^En Fedora/.test(i.note||'')&&to!='fedora'?'':i.note||''};
const group=()=>sec=='d'&&to=='srv'?'v':sec;
let dev=ls('dev')=='1';
const inGroup=()=>ITEMS.filter(o=>o.sec==group());
// Lenguajes y librerías no salen salvo con el interruptor o al buscar
const inSec=()=>inGroup().filter(o=>dev||!o.dev||$('q').value.trim());
const cats=()=>[...new Set(inSec().map(o=>o.cat))].filter(Boolean).sort(same);
// Un solo filtro; skip permite contar cada opción sin aplicarse a sí misma
function hit(o,skip){const q=$('q').value.trim().toLowerCase();
 const f=skip=='s'?'':fs;if(o.off!=(f=='off'))return false;
 return(!q||[o.name,o.cat,o.desc].join(' ').toLowerCase().includes(q))&&(skip=='l'||!fl||o.lic==fl)&&(!f||f=='off'||stat(o)==f)&&(skip=='c'||!fc||o.cat==fc)}
const shown=()=>inSec().filter(o=>hit(o)).sort((a,b)=>dir*same(a.name,b.name));

/* ---------- Dibujo ---------- */
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC.glyph[k]||IC.glyph._all}</svg>`;
function ico(id,cat,badge='',img){const i=IC.at[id],own=/^[\w./-]+$/.test(img||'');
 return`<span class="i${DARK.includes(id)?' dk':''}">${own?`<s style="background:url(${img}) center/contain no-repeat"></s>`:i>=0?`<s style="background-position:${i%IC.cols/(IC.cols-1)*100}% ${(i/IC.cols|0)/(IC.rows-1)*100}%"></s>`:svg(cat)}${badge}</span>`}
const seg=(k,g,t,on,a,n)=>`<button data-${a}="${k}" aria-pressed="${on}">${svg(g)}<span>${t}</span>${n===undefined?'':` <b>${n}</b>`}</button>`;
const cell=o=>{const s=stat(o);return`<button class="a ${s=='r'?'q':s}" data-i="${E(o.id)}" aria-label="${E(o.name)}, ${ST[s]}">${ico(o.id,o.cat,s=='p'||s=='r'?`<em>${svg(SG[s])}</em>`:'',o.icon)}<span>${E(o.name)}</span></button>`};
function draw(){
 if(!IC)return;const L=inSec(),v=shown(),g=group(),d=sec=='d',num=(k,f)=>L.filter(o=>hit(o,k)&&f(o)).length;
 if(!d&&by=='p')by='az';
 $('sec').innerHTML=opts(SEC).filter(([,x])=>x.tab!==false).map(([k,x])=>seg(k,'_'+k,x.n,k==sec,'sec')).join('');
 $('kd').innerHTML=[['','_all','Todas'],...opts(LIC).map(([k,x])=>[k,LG[k],x])].map(([k,g,x])=>seg(k,g,x,k==fl,'kd',num('l',o=>!k||o.lic==k))).join('');
 $('cmd').hidden=$('bag').hidden=g=='v';
 const hid=inGroup().filter(o=>o.dev).length;$('dv').hidden=!hid;$('dvn').textContent=hid;$('dvc').checked=dev;
 const idle=L.filter(o=>o.off).length;if(fs=='off'&&!idle)fs='';
 $('fs').hidden=g=='v';
 $('fs').innerHTML=seg('','_all','Todas',!fs,'st',num('s',()=>1))+seg('k','_k','Disponibles',fs=='k','st',num('s',o=>stat(o)=='k'))+(idle?seg('off','_pause','Desactivadas',fs=='off','st',idle):'');
 const pick=(m,g,t,x,on)=>`<button data-m="${m}"${on?' data-on':''}>${svg(g)}<span><small>${t}</small>${E(x)}</span>${m=='o'?'':svg('_c')}</button>`;
 $('pk').innerHTML=pick('c',fc||'_all','Categoría',fc||'Todas',fc)+pick('b','_g','Orden',BY[g=='v'&&by=='p'?'az':by])+`<button class="dir" data-m="o" aria-label="Orden ${dir>0?'ascendente':'descendente'}: invertir">${svg(dir>0?'_up':'_dn')}</button>`;
 const dk=(k,n,on,i)=>`<button data-to="${k}" aria-pressed="${on}">${ico('_'+i)}${n}${SYS[k].pm?`<small>${SYS[k].pm}</small>`:''}</button>`;
 $('dk').innerHTML=opts(SYS).filter(([,x])=>x.s==sec&&!x.lx).map(([k,x])=>dk(k,x.n,k==to,k)).join('')+(d?`<button data-lx aria-pressed="${!!S().lx}" aria-expanded="${lxo}" aria-controls="lx" aria-label="Linux: ${SYS[distro].n}. Elegir distribución">${ico('_'+(S().lx?distro:'linux'))}<span class="lbl">${S().lx?SYS[distro].n:'Linux'}${svg(lxo?'_c':'_up2')}</span></button>`:'');
 const lx=$('lx'),up=lx.matches(':popover-open');if(lxo&&!up)lx.showPopover();if(!lxo&&up)lx.hidePopover();if(lxo)$('lx').innerHTML=`<div class="lxh"><h2>Distribución de Linux</h2><button data-close aria-label="Cerrar">${svg('_x')}</button></div><div class="di">${LX.map(k=>dk(k,SYS[k].n,k==to,k)).join('')}</div>`+sources();
 const live=L.filter(o=>!o.off),av=live.filter(o=>stat(o)=='k').length;
 $('sub').textContent=g=='v'?'Alojamiento, y lo que probaría en un servidor o NAS':`${av} de ${live.length} en ${S().n}`;
 $('n').textContent=v.length+(v.length==1?' app':' apps');
 const G={az:[['','',()=>1]],c:cats().map(c=>[c,c,o=>o.cat==c]),p:Object.keys(SIZE).map(k=>['_'+k,SIZE[k],o=>size(o)==k])}[by];
 if(dir<0)G.reverse();
 let h=G.map(([g,t,f])=>{const l=v.filter(f);if(by=='p')l.sort((a,b)=>dir*(a.mb-b.mb));return l.length?(t?`<h2>${svg(g)}${E(t)}</h2>`:'')+`<div class="g">${l.map(cell).join('')}</div>`:''}).join('')||'<p>Ninguna app coincide con los filtros.</p>';
 $('list').innerHTML=h}

const sources=()=>to=='nixos'?'':`<h2>Instalar con</h2><div class="src">${opts(SRC).map(([k,x])=>`<button data-src="${k}" aria-pressed="${k==src}">${k=='native'?S().pm:x.n}</button>`).join('')}</div><p>${src=='native'?'Usa los paquetes de '+S().n+'. Lo que falte, con Flatpak.':`Primero ${SRC[src].n}. Lo que falte, con los paquetes de ${S().n} o Flatpak.`}</p>`;

/* ---------- Comandos ---------- */
const one=p=>{const[m,...r]=p.split(':'),n=r.join(':'),g=MGR.find(x=>x[0]==m);return m=='nix'?(to=='nixos'?'nix profile install nixpkgs#':'NIXPKGS_ALLOW_UNFREE=1 nix profile install --impure nixpkgs#')+n:m=='snap-classic'?'sudo snap install --classic '+n:(g[2]||g[1])+n};
function command(){const g={},man=[];let skip=0,n=0;
 for(const o of shown()){if(o.off||stat(o)!='k'){skip++;continue}const[m,...r]=pkg(o).split(':'),id=r.join(':');if(!/^[\w.+@\/-]+$/.test(id))man.push(o.name);else{(g[m]??=new Set).add(id);n++}}
 if(g.aur&&g.pacman){g.aur=new Set([...g.pacman,...g.aur]);delete g.pacman}
 const c=g.nix&&to=='nixos'?`nixpkgs.config.allowUnfree = true;\nenvironment.systemPackages = with pkgs; [\n  ${[...g.nix].join(' ')}\n];`:MGR.filter(x=>g[x[0]]).map(x=>x[1]+[...g[x[0]]].map(n=>x[0]=='nix'?'nixpkgs#'+n:n).join(' ')).concat([...g['snap-classic']||[]].map(n=>'sudo snap install --classic '+n)).join(' && ');
 return{c,man,skip,n}}
const https=u=>/^https:\/\//.test(u||'')?u:'';
const play=o=>/^[\w.]+$/.test(o.android||'')&&!o.noplay?'https://play.google.com/store/apps/details?id='+o.android:'',apple=o=>/^[\w./-]+$/.test(o.appstore||'')?'https://apps.apple.com/app/'+o.appstore:'';
function links(){const l=[],no=[];for(const o of shown())if(!o.off&&stat(o)=='k'){const u=to=='ios'?apple(o):play(o)||https(o.web);u?l.push(o.name+': '+u):no.push(o.name)}return{c:l.join('\n'),man:no,skip:0,n:l.length}}
const what=()=>sec=='m'?links():command();
const prep=()=>{const x=SYS[to],p=SRC[src].pre;return x.flat&&sec=='d'?[...(to!='arch'||src=='flatpak'?[x.flat,REMOTE]:[]),typeof p=='string'?p:p?.[to]].filter(Boolean).join('\n'):''};
function install(){const r=what(),m=sec=='m',pre=prep();
 $('ct').textContent=(m?'Enlaces para ':'Instalar en ')+S().n;
 $('ci').textContent=`${r.n} de las apps que ves con los filtros puestos. ${S().tip||''}`;
 $('srcd').innerHTML=S().lx?sources():'';$('pr').hidden=!pre;$('prc').textContent=pre;
 $('code').textContent=r.c||'Nada con estos filtros';$('cp').hidden=!r.c;$('cp').textContent=m?'Copiar enlaces':'Copiar comando';
 $('man').textContent=(r.man.length?`${m?'Sin enlace':'A mano'} (${r.man.length}): ${r.man.join(', ')}. `:'')+(r.skip?`Fuera del comando por su estado: ${r.skip}.`:'')}

/* ---------- Ficha ---------- */
const row=(id,t,x)=>`<li>${ico('_'+id)}<span>${t}: ${x}</span></li>`;
function detail(){const o=ITEMS.find(x=>x.id==cur);if(!o){$('da').close();return}
 const s=stat(o),n=info(o),p=group()=='d'&&s=='k'?pkg(o):'',a=(u,t,g)=>u?`<a href="${E(u)}" target="_blank" rel="noopener">${svg(g)}${t}</a>`:'',ms=(o.pkg.win||'').slice(7);
 const box=(t,c)=>`<h3>${t}</h3><div class="cmd"><code>${E(c)}</code><button data-cp="${E(c)}" aria-label="Copiar">${svg('_cp')}</button></div>`;
 const other=group()!='d'?'':opts(SYS).filter(([k,x])=>x.s=='d'&&k!=to).map(([k,x])=>{const z=x.st?o.status[x.st]||x.def||'r':'k',q=pkg(o,k).split(':');return row(k,x.n,z!='k'?ST[z].toLowerCase():q[1]?`${q[0]=='cask'?'brew cask':q[0]} <code>${E(q.slice(1).join(':'))}</code>`:'instalación manual')}).join('');
 $('det').innerHTML=`<div class="hd">${ico(o.id,o.cat,'',o.icon)}<h2>${E(o.name)}<small>${E(o.cat)} · ${LIC[o.lic]} · ${KIND[o.kind]}${group()=='d'?' · '+(o.mb?o.mb.toLocaleString('es')+' MB':SIZE[size(o)]+' (estimado)'):''}</small></h2><button class="r" data-x aria-label="Cerrar">${svg('_x')}</button></div>
${o.desc?`<p>${E(o.desc)}</p>`:''}<div class="go">${a(https(o.web),'Web oficial','_web')}${a(https(o.repo),'Código','Desarrollo')}${sec=='m'?a(play(o),'Google Play','_shop')+a(apple(o),'App Store','_shop'):''}${/^9[A-Z0-9]{11}$/.test(ms)?a('https://apps.microsoft.com/detail/'+ms,'Microsoft Store','_shop'):''}</div>
${s!='k'||n?`<p>${s!='k'?`<b>${ST[s]} en ${S().n}.</b> `:''}${E(n)}</p>`:''}
${p?box('Instalar en '+S().n,one(p)):o.image?box('Descargar con Docker','docker pull '+o.image):group()=='d'&&s=='k'?`<p>En ${S().n} se instala a mano desde su web.</p>`:''}
${o.keep?`<h3>${group()=='v'?'Si cambias de proveedor o cuenta':'Al cambiar de equipo'}</h3><div class="kp">${svg(o.keep.how=='login'?'_cloud':'_file')}<span>${{login:'Se recupera al iniciar sesión. ',critical:'Sin copia se pierde. ',config:'Configuración que conservar. '}[o.keep.how]||''}${E(o.keep.what)}</span></div>`:''}
${other?`<details><summary>Otros sistemas</summary><ul class="os">${other}</ul></details>`:''}
<div class="st" role="status"></div>`}

const say=t=>document.querySelectorAll('.st').forEach(e=>e.textContent=t);
const copy=async t=>{try{await navigator.clipboard.writeText(t);say('Copiado')}catch{say('No se pudo copiar. Selecciona el texto a mano.')}};

/* ---------- Eventos ---------- */
const near=(e,a)=>e.target.closest(`[data-${a}]`)?.dataset[a];
const redo=q=>{draw();document.querySelector(q)?.focus({preventScroll:true})};
$('sec').onclick=e=>{const k=near(e,'sec');if(!k)return;sec=k;to=last[k];fs=fc='';lxo=false;ls('sec',k);redo(`[data-sec=${k}]`);scrollTo(0,0)};
$('kd').onclick=e=>{const k=near(e,'kd');if(k===undefined)return;fl=k;ls('lic',k);redo(`[data-kd="${k}"]`)};
$('fs').onclick=e=>{const k=near(e,'st');if(k===undefined)return;fs=fs==k?'':k;redo(`[data-st="${k}"]`)};
const goTo=t=>{to=last[sec]=t;if(SYS[t].lx){distro=t;ls('ds',t)}ls(sec=='m'?'mo':'to',t)};
const shut=()=>{if(lxo){lxo=false;redo('[data-lx]')}};
$('dock').onclick=e=>{const t=near(e,'to');if(t){lxo=false;if(fs!='off')fs='';goTo(t);redo(`#dk [data-to=${t}]`)}else if(e.target.closest('[data-lx]')){const on=S().lx;if(!on){if(fs!='off')fs='';goTo(distro)}lxo=!on||!lxo;redo('[data-lx]')}};
const pickSrc=e=>{const k=near(e,'src');if(!k)return false;src=k;ls('src',k);return true};
$('lx').onclick=e=>{const t=near(e,'to');if(t){goTo(t);lxo=false;redo('[data-lx]')}else if(e.target.closest('[data-close]'))shut();else if(pickSrc(e))redo(`#lx [data-src=${src}]`)};
$('srcd').onclick=e=>{if(pickSrc(e)){draw();install();$('srcd').querySelector(`[data-src=${src}]`).focus()}};
document.addEventListener('pointerdown',e=>{if(lxo&&!e.target.closest('#lx,#dock')){lxo=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key=='Escape')shut()});
$('q').addEventListener('input',draw);
$('dvc').onchange=e=>{dev=e.target.checked;ls('dev',dev?'1':'0');fc='';draw()};
$('pk').onclick=e=>{const m=near(e,'m');if(!m)return;if(m=='o'){dir=-dir;ls('dir',dir);redo('[data-m=o]');return}
 menu=m;const L=inSec(),n=(k,f)=>L.filter(o=>hit(o,k)&&f(o)).length,it=(v,g,t,on,c)=>`<button data-v="${E(v)}" aria-pressed="${on}">${svg(g)}<span>${E(t)}</span>${c===undefined?'':`<b>${c}</b>`}</button>`;
 $('mt').textContent={c:'Categoría',b:'Ordenar por'}[m];
 $('mn').innerHTML=m=='c'?it('','_all','Todas',!fc,n('c',()=>1))+cats().map(x=>[x,n('c',o=>o.cat==x)]).filter(([x,c])=>c||x==fc).map(([x,c])=>it(x,x,x,fc==x,c)).join(''):opts(BY).filter(([k])=>k!='p'||group()=='d').map(([k,x])=>it(k,{az:'_az',c:'_all',p:'_P'}[k],x,by==k)).join('');
 $('dm').showModal()};
$('mn').onclick=e=>{const v=near(e,'v');if(v===undefined)return;if(menu=='c')fc=v;else{by=v;ls('by',by)}$('dm').close();redo(`[data-m=${menu}]`)};
$('list').onclick=e=>{const i=near(e,'i');if(!i)return;cur=i;detail();$('da').showModal()};
$('det').onclick=e=>{const c=near(e,'cp');if(c)copy(c)};
$('cmd').onclick=()=>{say('');install();$('dc').showModal()};
$('cp').onclick=()=>copy(what().c);$('cpr').onclick=()=>copy($('prc').textContent);
$('md').onclick=()=>copy(`# ${SEC[sec].n}: ${S().n}\n`+['x','p','r','k'].map(k=>{const l=shown().filter(o=>stat(o)==k);return l.length?`\n## ${ST[k]} (${l.length})\n`+l.map(o=>`- ${o.name}${info(o)?': '+info(o):''}${https(o.web)?` <${o.web}>`:''}`).join('\n')+'\n':''}).join(''));
const bag=h=>inSec().filter(o=>o.keep?.how==h&&!o.off).sort((a,b)=>same(a.name,b.name));
const KEEP=[['critical','Sin copia se pierde','_file'],['config','Configuración que quiero conservar','_file'],['login','Basta con iniciar sesión','_cloud']];
const SYNC='<p>Para sincronizar las copias con el PC, sin nube: <a href="https://syncthing.net/" target="_blank" rel="noopener">Syncthing</a> (en Android, Syncthing-Fork). Guarda ahí las copias que exportes.</p>';
$('bag').onclick=()=>{say('');$('bl').innerHTML=KEEP.map(([h,t,g])=>{const l=bag(h);return l.length?`<h3>${t} (${l.length})</h3>`+(h=='login'?`<p>${l.map(o=>E(o.name)).join(', ')}.</p>`:l.map(o=>`<div class="kp">${svg(g)}<span><b>${E(o.name)}</b><br>${E(o.keep.what)}</span></div>`).join('')):''}).join('')+(sec=='m'?SYNC:'');$('db').showModal()};
$('bc').onclick=()=>copy(KEEP.map(([h,t])=>bag(h).length?`# ${t}\n${bag(h).map(o=>`- [ ] ${o.name}${o.keep.what?': '+o.keep.what:''}`).join('\n')}`:'').filter(Boolean).join('\n\n'));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target==d||e.target.closest('[data-x]'))d.close()}));
$('da').addEventListener('close',()=>{const i=cur;cur='';[...document.querySelectorAll('[data-i]')].find(b=>b.dataset.i==i)?.focus({preventScroll:true})});

/* ---------- Arranque ---------- */
const P=d=>`<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const GLYPH={_foss:P('M8 7l-5 5 5 5M16 7l5 5-5 5'),_free:P('M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z'),_paid:P('M5 9h14l-1 11H6zM9 9V7a3 3 0 016 0v2')};
async function boot(){
 try{const j=async f=>{const r=await fetch(f);if(!r.ok)throw f;return r.json()};
  const[ic,...L]=await Promise.all(['data/icons.json',...Object.values(SEC).map(s=>`data/${s.f}.json`)].map(j));
  Object.assign(ic.glyph,GLYPH);IC={...ic,at:Object.fromEntries(ic.sprite.map((k,i)=>[k,i]))};ITEMS=Object.keys(SEC).flatMap((k,i)=>L[i].map(r=>norm({...r,sec:k})))
 }catch{$('list').innerHTML='<p>No se pudo cargar la lista. Recarga la página.</p>';return}
 $('gs').innerHTML=svg('_s');$('cmd').innerHTML=svg('Terminal');$('bag').innerHTML=svg('_bag');document.querySelectorAll('.hd [data-x]').forEach(b=>b.innerHTML=svg('_x'));
 draw()}
boot();
}
