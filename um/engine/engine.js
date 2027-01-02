const esco=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Every listener added while a system runs is tied to that run, so switching systems leaves nothing behind. */
const _addEL=EventTarget.prototype.addEventListener;
let BOOT=null;
EventTarget.prototype.addEventListener=function(t,f,o){
  if(BOOT&&BOOT.ac){const opt=(o&&typeof o==='object')?Object.assign({},o):{capture:!!o};if(!opt.signal)opt.signal=BOOT.ac.signal;return _addEL.call(this,t,f,opt)}
  return _addEL.call(this,t,f,o);
};
let CURSYS=null, lastTouchNav=0;
function hubHash(id){
  if(id==='world')return '/finance';
  if(id==='art')return '/art';
  if(id==='health')return '/sante';
  if(id==='sports')return '/sport';
  if(id==='travel-us')return '/travel';
  return id;
}
/* rev. 23.18 — the entry point of the drill-down (Éric, 15 Nov. 2026): a switch keeps the entry while it goes down the
   floors under it (UM_FLOOR_BY); any other switch makes the new system its own entry. Art and Sports, beside Finance, start their
   own descent. Without floors, every system is opened alone. */
window.UM_MEASURE=window.UM_MEASURE||{};
function umEntryFor(id){
  const by=window.UM_FLOOR_BY,E=window.UM_ENTRY;
  if(!by||!E||E===id||!by[id])return id;
  let f=by[id],n=0;
  while(f&&f.parent&&n++<32){
    if(f.level==='silo')return id; /* Art and Sports sit beside Finance, not under it: their descent starts with them */
    if(f.parent===E)return E;f=by[f.parent]}
  return id;
}
function switchSys(id,keep){
  const SYSn=LIB.find(x=>x.id===id&&x.data);if(!SYSn)return;
  window.UM_ENTRY=umEntryFor(id);
  CURSYS=id;$o('sys').value=id;
  try{const want=hubHash(id);if(location.hash.slice(1)!==want)location.hash=want}catch(e){}
  boot(SYSn,keep||{});
}
function boot(SYS,keep){
if(BOOT)BOOT.destroy();
BOOT={ac:new AbortController(),destroy:()=>{}};
(function(){
window.__umAggSys=function(){return SYS.id;};
const DATA = SYS.data;
const HK=SYS.kind==='hockey',GC=SYS.kind==='cols',UN=HK?'joueurs':GC?(DATA.unit||'objets'):'titres'; /* GC: column system (rev. 23.15) */
const GCSNAP=GC&&!DATA.two; /* v20.85: a column system is a single snapshot unless it declares two real takes (football) */
document.getElementById('srcText').innerHTML=SYS.source;
const PHI=(1+Math.sqrt(5))/2, TAU=Math.sqrt(PHI*PHI+5);
const F=DATA.dates.length, TK=DATA.t, N1=TK.length;
const TEN=F===2&&!!DATA.ten; /* 1 Jan 2027 (Éric, voice, 11 h 53: « there is still no data from Yahoo in Finance »): the top Finance floor keeps its two takes, and carries the ten analyses at both, measured on the Yahoo daily series (world-daily.js) */
const TWO=F===2; /* a system delivered as two sessions only: each take is built from its own file */
const WL=TWO?'tv1':'tv20'; /* weight of a cardinal's members */
const ZN=['Ω','φ⁻','Σ','φ⁺','α'], ZNL=['Ω Oméga','φ⁻ phi moins','Σ Sigma','φ⁺ phi plus','α Alpha'];
/* v21.47 (Éric, voice, 7 Dec 2026, 15 h): many people are colour-blind; the two commonly accepted colour-blind-safe charts are
   offered in the Colour attribute window, beside the standard one. Okabe–Ito (Color Universal Design, 2008) and Paul Tol
   (« sunset », diverging, pale at Σ). Same order everywhere: Ω warm, Σ in the middle, α cool, as in the standard chart.
   The chart is the zone language of the whole interface (objects, zone bars, Gaussian window, legend, Fiche); it changes no
   measure. Kept for the viewer (localStorage um.palette) and across universes (window.__umPalId). */
const ZPAL={
  std:{name:'Standard',col:['#ff5c5c','#ffb347','#5fd690','#4fa7ff','#b388ff'],lv:['rouge','jaune','vert','bleu','violet']},
  oi:{name:'Okabe–Ito · daltonisme',col:['#D55E00','#E69F00','#009E73','#56B4E9','#CC79A7'],lv:['vermillon','orange','vert bleuté','bleu ciel','pourpre rosé']},
  tol:{name:'Paul Tol · daltonisme',col:['#DD3D2D','#FDB366','#EAECCC','#98CAE1','#4A7BB7'],lv:['rouge','orange clair','crème','bleu clair','bleu']}
};
const PALID=(()=>{let id=window.__umPalId;if(!id){try{id=localStorage.getItem('um.palette')}catch(e){}}return ZPAL[id]?id:'std'})();
window.__umPalId=PALID;
const ZCOL=ZPAL[PALID].col.slice();
const KN=[-1,-.6,-.2,.2,.6,1];
const zoneOf=v=>v<-.6?0:v<-.2?1:v<.2?2:v<.6?3:4;
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SECCOL={'Technology':'#4fa7ff','Healthcare':'#5fd690','Financial Services':'#e8c872','Consumer Cyclical':'#ff8a5c','Industrials':'#9fb0c6','Communication Services':'#b388ff','Consumer Defensive':'#5fd6c8','Energy':'#ff5c5c','Utilities':'#ffd84a','Real Estate':'#e48fc0','Basic Materials':'#c9a06e'};
const secCol=x=>SECCOL[x]||'#8b98ad';

/* ---------------- LNH (Éric, 9 Nov., 22 h 14; YB1's deposit) ----------------
   The same body read on hockey: two takes = two seasons (T₀ 2024-25, T₁ 2025-26); Class 1 = the 1 187 players;
   Class 2 = YB1's 99 super-instanciateurs; Class 4 = the league. A player stays the same object: when he changes club,
   only the logo inside his object changes (the club's sigle; no official logo, no portrait). */
const HKC=HK?DATA.cols:[],HKI={};HKC.forEach((c,k)=>HKI[c]=k);
const HKLINES=[
  {id:'pts',label:'Points',fmt:'int'},
  {id:'gp',label:'Matchs joués',fmt:'int'},
  {id:'toi',label:'Temps de glace par match',fmt:'toi'},
  {id:'g',label:'Buts',fmt:'int'},
  {id:'a',label:'Passes',fmt:'int'},
  {id:'pm',label:'Plus-moins (patineurs)',fmt:'sint'},
  {id:'ppg',label:'Points par match (patineurs)',fmt:'dec2'},
  {id:'shots',label:'Tirs (patineurs)',fmt:'int'},
  {id:'shpct',label:'Pourcentage de réussite (patineurs)',fmt:'pctf'},
  {id:'evp',label:'Points à forces égales (patineurs)',fmt:'int'},
  {id:'ppp',label:'Points en avantage numérique (patineurs)',fmt:'int'},
  {id:'gwg',label:'Buts gagnants (patineurs)',fmt:'int'},
  {id:'fow',label:'Mises au jeu gagnées (patineurs)',fmt:'pctf'},
  {id:'pim',label:'Minutes de pénalité',fmt:'int'},
  {id:'age',label:'Âge au 1er octobre de la saison',fmt:'yrs'},
  {id:'ht',label:'Taille',fmt:'cm'},
  {id:'wt',label:'Poids',fmt:'kg'},
  {id:'dov',label:'Rang au repêchage (non repêché : n/d)',fmt:'int'},
  {id:'sv',label:"Pourcentage d'arrêts (gardiens)",fmt:'dec3'},
  {id:'gaa',label:'Moyenne de buts alloués (gardiens)',fmt:'dec2'},
  {id:'w',label:'Victoires (gardiens)',fmt:'int'},
  {id:'so',label:'Blanchissages (gardiens)',fmt:'int'}
];
const HKCTYPE={conf:{label:'Conférence'},div:{label:'Division'},club:{label:'Club'},nat:{label:'Nationalité'},pos:{label:'Position'},drnd:{label:'Ronde de repêchage'},dyr:{label:'Cohorte de repêchage'},age:{label:"Bande d'âge"},hand:{label:'Tir'}};
const HKLAY=[['c1','Classe 1 · joueurs'],['conf','Classe 2 · conférences'],['div','Classe 2 · divisions'],['club','Classe 2 · clubs'],['nat','Classe 2 · nationalités'],['pos','Classe 2 · positions'],['drnd','Classe 2 · rondes de repêchage'],['dyr','Classe 2 · cohortes de repêchage'],['age',"Classe 2 · bandes d'âge"],['hand','Classe 2 · tir'],['c3','Classe 3 · conteneurs'],['c4','Classe 4 · objet central'],['bounds','Bornes et cadran'],['trails','Traînées des cardinaux'],['xfer','Liens club ↔ club · mouvements T₀ → T₁'],['ptrail','Traînée du transfert (joueur qui change de club)'],['tlabels',"Logo du club dans l'objet (Classe 1)"],['labels','Étiquettes'],['spacing','Espacement (canon des tailles)'],['z0','Fil Z0 · moyenne de tout'],['z0c2','Z0 compte la Classe 2'],['z0c3','Z0 compte la Classe 3']];
const HKLEG=`<span class="brk"></span><span>logo dans l'objet : sigle du club, le dernier de la saison ; anneau bleu : Association de l'Est, ambre : de l'Ouest · liens club ↔ club : un trait par mouvement d'intersaison, de l'ancien club (ambre) au nouveau (bleu) · traînée du transfert : le joueur reste le même objet, seul son logo change, et sa traînée de T₀ reste visible</span>`;
const HKCL=HK?DATA.clubs:{};
const POSL={C:'centre',L:'ailier gauche',R:'ailier droit',D:'défenseur',G:'gardien'};
const PIX={};if(HK)TK.forEach((t,i)=>PIX[t.id]=i);
const clubAt=(i,d)=>{const c=TK[i].cl&&TK[i].cl[d];return c?c[c.length-1]:null};
function hkAge(bd,y){return (Date.UTC(y,9,1)-Date.parse(bd+'T00:00:00Z'))/(365.2425*864e5)}
function hkFill(){
  TK.forEach((t,i)=>{for(let d=0;d<F;d++){const s=t.st[d];if(!s)continue;const j=i*F+d;
    HKC.forEach((c,k)=>{if(LN[c]&&s[k]!=null)LN[c][j]=s[k]});
    LN.age[j]=hkAge(t.bd,+DATA.dates[d].slice(0,4));
    if(t.ht!=null)LN.ht[j]=t.ht;if(t.wt!=null)LN.wt[j]=t.wt;if(t.do!=null)LN.dov[j]=t.do}});
}
/* rev. 23.15 — column systems: each object carries its columns (one array per take; a single snapshot serves both takes)
   and the indices of its Class 2 cards. Members all weigh the same. */
function gcFill(){TK.forEach((t,i)=>{for(let d=0;d<F;d++){const s=t.st[Math.min(d,t.st.length-1)];if(!s)continue;const j=i*F+d;
  DATA.cols.forEach((c,k)=>{if(LN[c]&&s[k]!=null)LN[c][j]=s[k]})}})}
function gcCards(){const mem=DATA.c2.map(()=>[]);TK.forEach((t,i)=>t.c2.forEach(ci=>mem[ci].push(i)));
  DATA.c2.forEach((c,ci)=>CARDS.push({ty:c.ty,name:c.name,short:c.short,cid:c.id,members:mem[ci],mset:new Set(mem[ci]),agg:c.agg||null}))}
function hkCards(){
  const IX={};DATA.c2.forEach((c,ci)=>IX[c.id]=ci);
  const ids=t=>{const a=['nat:'+t.nat,'pos:'+t.pos,'draft_round:'+(t.dr==null?'undrafted':t.dr),'age:'+t.ab,'shoots:'+t.sh];if(t.dy!=null)a.push('draft_year:'+t.dy);return a};
  const mem=DATA.c2.map(()=>[]),tk=DATA.c2.map(c=>(c.ty==='conf'||c.ty==='div'||c.ty==='club')?new Uint8Array(NF):null);
  TK.forEach((t,i)=>{
    ids(t).forEach(id=>{const ci=IX[id];if(ci!=null)mem[ci].push(i)});
    for(let d=0;d<F;d++){const cl=t.cl[d];if(!cl)continue;
      cl.forEach(ab=>{const cc=HKCL[ab];['club:'+ab,'div:'+cc.div,'conf:'+cc.conf].forEach(id=>{const ci=IX[id];if(ci!=null)tk[ci][i*F+d]=1})})}
  });
  DATA.c2.forEach((c,ci)=>{let m=mem[ci];
    if(tk[ci]){m=[];for(let i=0;i<N1;i++){let on=0;for(let d=0;d<F;d++)on|=tk[ci][i*F+d];if(on)m.push(i)}}
    CARDS.push({ty:c.ty,name:c.name,short:c.short,cid:c.id,members:m,mset:new Set(m),tk:tk[ci]})});
}
function hkPhoto(t){const p=HKPH[t.id];
  if(!p||!p.src)return `<div class="ph" title="Photo de source libre seulement (Wikimedia Commons), licence et auteur indiqués ; aucun portrait officiel de la LNH. Aucune image n'est encore déposée."><span>Photo libre<br>Wikimedia Commons</span><b>[INCOMPLET]</b></div>`;
  return `<figure class="phf"><img src="${p.src}" alt="${esc(t.s)}"><figcaption>${p.page?`<a href="${esc(p.page)}" target="_blank" rel="noopener">Commons</a>`:'Commons'} · ${p.licUrl?`<a href="${esc(p.licUrl)}" target="_blank" rel="noopener">${esc(p.lic||'')}</a>`:esc(p.lic||'licence ?')} · ${esc(p.author||'auteur ?')}</figcaption></figure>`}
/* the logo: one texture per club, shared by every player of that club */
const BTX={};
function badgeTex(ab){
  if(BTX[ab])return BTX[ab];
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),east=HKCL[ab]&&HKCL[ab].conf==='east';
  /* ring and sigle only, no fill: the object's own shape and colour stay readable through its logo */
  g.beginPath();g.arc(64,64,56,0,Math.PI*2);g.lineWidth=6;g.strokeStyle=east?'#a6dcff':'#ffcf8a';g.globalAlpha=.85;g.stroke();g.globalAlpha=1;
  g.font='600 40px "IBM Plex Mono", ui-monospace, monospace';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=9;g.strokeStyle='rgba(5,8,13,.85)';g.strokeText(ab||'',64,67);g.fillStyle='#ffffff';g.fillText(ab||'',64,67);
  const tx=new THREE.CanvasTexture(c);tx.minFilter=THREE.LinearFilter;return BTX[ab]=tx;
}
/* Photo pipeline (one skeleton for every sport and market): HKPH[player_id] = {src, file, page, lic, licUrl, author}.
   Free images only (Wikimedia Commons), licence and author kept in the fiche; no official NHL portrait.
   The photo sits inside the head object, with the club sigle; ghosts never carry it. Empty until YB1's deposit. */
const HKPH={};
const PTX={},PIMG={};
function photoImg(id){const p=HKPH[id];if(!p||!p.src)return null;if(PIMG[id])return PIMG[id];const im=new Image();im.onload=()=>{for(const k in PTX)if(k.startsWith(id+'|')){PTX[k].userData.draw();PTX[k].needsUpdate=true}dirty=true};im.src=p.src;return PIMG[id]=im}
function objTex(i,ab){
  const id=TK[i].id,im=photoImg(id);if(!im)return badgeTex(ab);
  const key=id+'|'+ab;if(PTX[key])return PTX[key];
  const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d'),east=HKCL[ab]&&HKCL[ab].conf==='east';
  const tx=new THREE.CanvasTexture(c);tx.minFilter=THREE.LinearFilter;
  tx.userData={draw(){g.clearRect(0,0,192,192);
    if(im.complete&&im.naturalWidth){g.save();g.beginPath();g.arc(96,96,80,0,Math.PI*2);g.clip();const s=Math.max(160/im.naturalWidth,160/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;g.globalAlpha=.92;g.drawImage(im,96-w/2,96-h*.42,w,h);g.restore()}
    g.globalAlpha=1;g.beginPath();g.arc(96,96,82,0,Math.PI*2);g.lineWidth=7;g.strokeStyle=east?'#a6dcff':'#ffcf8a';g.stroke();
    g.font='600 30px "IBM Plex Mono", ui-monospace, monospace';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=8;g.strokeStyle='rgba(5,8,13,.9)';g.strokeText(ab||'',96,160);g.fillStyle='#ffffff';g.fillText(ab||'',96,160)}};
  tx.userData.draw();return PTX[key]=tx;
}
function sigSprite(i,o){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:badgeTex(TK[i].sg),transparent:true,depthWrite:false}));sp.scale.set(o.R*1.1,o.R*1.1,1);return sp} /* v20.85: generated sigle (football clubs), no crest */
function badgeSprite(i,o){const ab=clubAt(i,TK[i].cl[F-1]?F-1:0);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:objTex(i,ab),transparent:true,depthWrite:false}));sp.scale.set(o.R*1.1,o.R*1.1,1);sp.userData.ab=ab;return sp}
/* zoom descendant (YB1, 22 h 11): each click rewrites the system at that level; the rest stays visible as Class 2 */
function hkParents(ci){
  const c=CARDS[ci];if(!c)return [];
  if(c.ty==='club'){const cc=HKCL[c.short];return [CIX['conf:'+cc.conf],CIX['div:'+cc.div],ci]}
  if(c.ty==='div'){const dv=c.cid.split(':')[1],cc=Object.values(HKCL).find(x=>x.div===dv);return [CIX['conf:'+cc.conf],ci]}
  return [ci];
}
function setScope(ci){
  if(ci==null||ci<0||!CARDS[ci]){SCOPE=null;SCOPEC=-1}
  else{const c=CARDS[ci];SCOPE=new Uint8Array(NF);for(const i of c.members)for(let d=0;d<F;d++){const j=i*F+d;SCOPE[j]=c.tk?c.tk[j]:1}SCOPEC=ci}
  S.focus=null;S.plan=false;$('banner').style.display='none';
  rebuild();select({kind:4});drawGauss();
}
/* small formatters */
const nf=(x,dg)=>Number.isFinite(x)?x.toFixed(dg==null?0:dg).replace('.',','):'—';
const sgI=x=>Number.isFinite(x)?(x>0?'+':x<0?'−':'')+nf(Math.abs(x)):'—';
const bdg=ab=>ab?`<span class="bdg ${HKCL[ab]&&HKCL[ab].conf==='east'?'e':'w'}">${esc(ab)}</span>`:'';
const chP=(i,extra)=>i==null?'':`<button type="button" data-sel="1:${i}">${esc(TK[i].s)}${extra?' '+esc(extra):''}</button>`;
const chC=(ci,txt)=>ci==null||ci<0?esc(txt||''):`<button type="button" data-sel="2:${ci}">${esc(txt||CARDS[ci].short)}</button>`;
const cCI=ab=>CIX['club:'+ab];
const stv=(i,d,c)=>{const s=TK[i].st[d];return s?s[HKI[c]]:null};
function hkFmtStat(c,x){
  if(x==null||!Number.isFinite(+x))return '—';
  if(c==='ppg'||c==='gaa')return nf(x,2);if(c==='sv')return nf(x,3);if(c==='shpct'||c==='fow')return nf(x*100,1)+' %';
  if(c==='toi'){const m=Math.floor(x/60),z=Math.floor(x-m*60);return m+':'+String(z).padStart(2,'0')}
  if(c==='pm')return sgI(x);return String(x);
}
function hkTipLine(i){const t=TK[i],a=clubAt(i,S.T0),b=clubAt(i,S.T1),nat=CARDS[CIX['nat:'+t.nat]];
  return esc([t.n!=null?'#'+t.n:null,POSL[t.pos],(a||'·')+' → '+(b||'·'),nat?nat.name:t.nat].filter(Boolean).join(' · '))}
function hkCardLines(i){
  const t=TK[i],d=PRES[i*F+S.T1]?S.T1:S.T0,ab=clubAt(i,d),s=t.st[d];
  const col=HKCL[ab]&&HKCL[ab].conf==='east'?'#a6dcff':'#ffcf8a';
  const l3=s?DATA.dates[d]+' · '+(t.pos==='G'?s[HKI.w]+' victoires · '+nf(s[HKI.sv],3)+' arrêts':s[HKI.pts]+' points en '+s[HKI.gp]+' matchs'):'';
  return [[t.s,[t.n!=null?'#'+t.n:null,POSL[t.pos],ab].filter(Boolean).join(' · '),l3],col];
}
function hkSortMembers(m){const p=i=>{const a=stv(i,1,'pts'),b=stv(i,0,'pts');return a!=null?a+1e4:(b!=null?b:0)};return m.slice().sort((x,y)=>p(y)-p(x))}
const FWHY={single_season:'une seule saison dans les données',low_gp:'moins de 10 matchs dans une des deux saisons',goalie_no_ppg:'gardien : pas de points par match'};
const FLV=f=>f===1?'+1 · forte hausse':f===.5?'+0,5 · hausse':f===0?'0 · stable':f===-.5?'−0,5 · baisse':f===-1?'−1 · forte baisse':'—';
function hkFiche1(s){
  const i=s.idx,t=TK[i],j0=i*F+S.T0,j1=i*F+S.T1,v0=vals(s,S.T0),v1=vals(s,S.T1);
  const c0=t.cl[S.T0],c1=t.cl[S.T1],e0=c0?c0[c0.length-1]:null,s1=c1?c1[0]:null,e1=c1?c1[c1.length-1]:null;
  const nat=CARDS[CIX['nat:'+t.nat]];
  const meta=[t.n!=null?'#'+t.n:'dossard non renseigné',POSL[t.pos],nat?nat.name:t.nat,t.age+' ans au 9 nov. 2026',t.sh==='L'?'tire à gauche':t.sh==='R'?'tire à droite':'tir non renseigné',
    (t.ht?nf(t.ht)+' cm':'')+(t.wt?' · '+nf(t.wt,1)+' kg':''),t.dy?`repêché en ${t.dy}, ronde ${t.dr}, ${t.do}${t.do===1?'er':'e'} au total`:'non repêché',`né à ${t.city}${t.reg?' ('+t.reg+')':''}, ${t.bc}`].filter(Boolean).map(esc).join(' · ');
  let logo;
  if(c0&&c1){const moved=e0!==s1,changed=e0!==e1;
    logo=`${bdg(e0)}<i>→</i>${bdg(e1)}<span class="tx">${!changed&&!moved?'même club aux deux saisons : même objet, même logo':'même objet, le logo change : nouvelle appartenance'}${moved?` · à l'intersaison, le lien avec ${esc(e0)} se brise et le lien avec ${esc(s1)} se crée`:''}${c0.length>1?` · 2024-25 : ${esc(c0.join(' → '))}`:''}${c1.length>1?` · 2025-26 : ${esc(c1.join(' → '))}`:''}</span>`}
  else if(c0)logo=`${bdg(e0)}<i>→</i><span class="tx">seulement en 2024-25 : il quitte le champ à T₁${c0.length>1?' · '+esc(c0.join(' → ')):''}</span>`;
  else logo=`<i>→</i>${bdg(e1)}<span class="tx">seulement en 2025-26 : il entre dans le champ à T₁${c1.length>1?' · '+esc(c1.join(' → ')):''}</span>`;
  const ST=t.pos==='G'?[['Matchs','gp'],['Départs','gs'],['Victoires','w'],["% d'arrêts",'sv'],['Moyenne','gaa'],['Blanchissages','so'],['Points','pts']]
    :[['Matchs','gp'],['Buts','g'],['Passes','a'],['Points','pts'],['Points par match','ppg'],['Plus-moins','pm'],['Temps de glace','toi'],['Tirs','shots'],['% de réussite','shpct']];
  const tab=`<table class="zt"><tr><th></th><th>2024-25</th><th>2025-26</th></tr>${ST.map(([l,c])=>`<tr><td>${esc(l)}</td><td>${hkFmtStat(c,stv(i,0,c))}</td><td>${hkFmtStat(c,stv(i,1,c))}</td></tr>`).join('')}</table>`;
  const Fv=t.pos==='G'?t.Fsv:t.F,Fm=t.pos==='G'?"pourcentage d'arrêts, seuils ±0,008 et ±0,02":'points par match, seuils ±0,10 et ±0,25';
  const Ftxt=Fv!=null?`<b>${FLV(Fv)}</b> · ${Fm}, au moins 10 matchs par saison`:`[INCOMPLET] ${esc(FWHY[t.Fw]||t.Fw||'non calculable')}`;
  const cl=e1||e0,cc=cl?HKCL[cl]:null,dC=k=>CIX[k];
  const chips=[
    ...(c0?c0.map(ab=>[cCI(ab),HKCL[ab].name,'Classe 2 · club · 2024-25']):[]),
    ...(c1?c1.map(ab=>[cCI(ab),HKCL[ab].name,'Classe 2 · club · 2025-26']):[]),
    cc?[dC('div:'+cc.div),CARDS[dC('div:'+cc.div)].name,'Classe 2 · division']:null,
    cc?[dC('conf:'+cc.conf),CARDS[dC('conf:'+cc.conf)].name,'Classe 2 · conférence']:null,
    [dC('nat:'+t.nat),nat?nat.name:t.nat,'Classe 2 · nationalité'],
    [dC('pos:'+t.pos),POSL[t.pos],'Classe 2 · position'],
    [dC('draft_round:'+(t.dr==null?'undrafted':t.dr)),t.dr==null?'Non repêché':'Ronde '+t.dr,'Classe 2 · ronde'],
    t.dy!=null?[dC('draft_year:'+t.dy),'Cohorte '+t.dy,'Classe 2 · cohorte']:null,
    [dC('age:'+t.ab),t.ab+' ans','Classe 2 · âge'],
    [dC('shoots:'+t.sh),t.sh==='L'?'Gaucher':t.sh==='R'?'Droitier':'Tir inconnu','Classe 2 · tir']
  ].filter(x=>x&&x[0]!=null).map(([ci,nm,em])=>`<button class="chip" type="button" data-sel="2:${ci}"><span>${esc(nm)}</span><em>${esc(em)}</em></button>`).join('');
  const vz=v1||v0,z0=vz?boxOf(vz[0],vz[1],vz[2]):2;
  let h=`<div class="cls">Classe 1 · joueur</div><h3>${esc(t.s)}</h3><div class="meta">${meta}</div>
  <div class="chain">${chips}
    <button class="chip" type="button" data-sel="3:${z0}"><span style="color:${ZCOL[z0]}">${C3ON[z0]?esc(ZNL[z0]):'champ '+ZN[z0]+' ouvert · '+C3SYM[z0]+' non activé'}</span><em>${C3ON[z0]?'Classe 3 · conteneur à T₁':'Classe 3 · aucun'}</em></button>
    <button class="chip" type="button" data-sel="4:0"><span>${esc(SYS.name)}</span><em>Classe 4 · système</em></button></div>
  <!-- v22.04 (Éric, voix, 21 déc. 2026, ~22 h 27) : les boutons Classe 2 du joueur passent juste sous son nom, comme dans les autres univers ; ils étaient sous la photo, les logos et le tableau des statistiques, hors de la partie visible du bloc de statut. -->
  <div class="hkid">${hkPhoto(t)}</div><!-- v21.66: the rink moved into the hover card (Éric, voix, 12 déc. 2026, 18 h 41) -->
  <div class="hklogo">${logo}</div>${tab}
  <p class="note">Échelle F : ${Ftxt}.</p>
`;
  if(!v0&&!v1)h+=`<p class="note">Hors du champ aux deux prises${SCOPE?' du niveau affiché':''}.</p>`;
  else{
    const e0=PRES[j0]?VI[j0]-ZZ[S.T0]:null,e1=PRES[j1]?VI[j1]-ZZ[S.T1]:null,rel=e0!=null&&e1!=null?e1-e0:null;
    const r0=PRES[j0]?k2=>fmt(eff(k2),LN[eff(k2)][j0]):null,r1=PRES[j1]?k2=>fmt(eff(k2),LN[eff(k2)][j1]):null;
    h+=`<dl class="kv"><dt>D₄ vertical (÷ 9)</dt><dd>${PRES[j0]?f8(VI[j0]):'—'} → ${PRES[j1]?f8(VI[j1]):'—'}</dd>
    <dt>Mouvement relatif</dt><dd class="big">${rel!=null?((rel>=0?'+':'')+rel.toFixed(8)):'—'}</dd></dl>${relRow1(s.idx)}
    <p class="note">${rel!=null?(rel>=0?'Il gagne contre son propre système entre les deux saisons.':'Il perd contre son propre système entre les deux saisons.')+' ':''}${curveTxt(v0,v1)}</p>
    <div class="rows">${attrRows(v0,v1,r0,r1)}</div>`;
  }
  return h;
}
/* the diagnostics of a Class 2 object (club, division, conference) */
function hkFiche2(ci){
  const c=CARDS[ci],par=hkParents(ci).filter(x=>x!==ci&&x!=null);
  let h=`<div class="chain">${par.map(p=>`<button class="chip" type="button" data-sel="2:${p}"><span>${esc(CARDS[p].name)}</span><em>Classe 2 · ${esc(CTYPE[CARDS[p].ty].label.toLowerCase())}</em></button>`).join('')}
    <button class="chip hkz" type="button" data-scope="${SCOPEC===ci?(par.length?par[par.length-1]:-1):ci}"><span>${SCOPEC===ci?'Remonter d\'un niveau':'Réécrire le système à ce niveau'}</span><em>zoom descendant</em></button></div>`;
  return h+hkC2Diag(ci);
}
function hkC2Diag(ci){
  const c=CARDS[ci];
  if(c.ty==='club'){const ab=c.short,d=DATA.diag.club[ab],cl=HKCL[ab],dp=cl.pts[1]-cl.pts[0];
    const out=d.out.map(id=>{const i=PIX[id];return chP(i,'→ '+TK[i].cl[1][0])}).join(''),inn=d.in.map(id=>{const i=PIX[id];return chP(i,'← '+TK[i].cl[0][TK[i].cl[0].length-1])}).join('');
    return `<h2 style="margin-top:10px">Diagnostics du club <span>calculés depuis les CSV</span></h2>
    <dl class="kv"><dt>Points d'équipe</dt><dd>${cl.pts[0]} → ${cl.pts[1]} (${sgI(dp)})</dd>
    <dt>Continuité d'alignement</dt><dd>${nf(d.cont,2)} % (${d.kept} / ${d.n0})</dd>
    <dt>Fin T₀ → début T₁</dt><dd>${d.cont_edge!=null?nf(d.cont_edge,2)+' %':'—'}</dd>
    <dt>Partis · arrivés (apparitions)</dt><dd>${d.left} · ${d.came}</dd>
    <dt>Âge moyen au 1er oct.</dt><dd>${nf(d.age[0],2)} → ${nf(d.age[1],2)} ans</dd>
    <dt>Part du top 3 dans les points</dt><dd>${d.top3[0]!=null?nf(d.top3[0],2)+' %':'—'} → ${d.top3[1]!=null?nf(d.top3[1],2)+' %':'—'}</dd></dl>
    <p class="note">Top 3 en 2025-26 : ${d.top3ids[1].map(id=>chP(PIX[id])).join(' ')}${d.excl[1]?` · ${d.excl[1]} joueurs à plusieurs clubs exclus (points non ventilés)`:''}. Continuité : apparitions dans le champ team des deux saisons, pas l'alignement de 23. Âge en années révolues, club = premier sigle.</p>
    <h2 style="margin-top:10px">Liens brisés et créés à l'intersaison <span>${d.out.length} départs · ${d.in.length} arrivées</span></h2>
    <p class="note">Dernier club de 2024-25 contre premier club de 2025-26. Le joueur reste le même objet ; son logo change. Dans la chambre, ses liens club ↔ club s'allument quand le club est choisi.</p>
    <div class="members">${out}</div><div class="members">${inn}</div>`}
  if(c.ty==='div'){const dv=c.cid.split(':')[1],r=DATA.diag.div[dv],nats=Object.keys(r[1].nat).slice(0,5);
    return `<h2 style="margin-top:10px">Composition nationale <span>club = dernier sigle T₀, premier sigle T₁</span></h2>
    <table class="zt"><tr><th>nationalité</th><th>2024-25</th><th>2025-26</th></tr>${nats.map(n=>{const a=r[0].nat[n]||0,b=r[1].nat[n]||0,nm=CARDS[CIX['nat:'+n]];return `<tr><td>${chC(CIX['nat:'+n],nm?nm.name:n)}</td><td>${a} · ${nf(100*a/r[0].n,2)} %</td><td>${b} · ${nf(100*b/r[1].n,2)} %</td></tr>`}).join('')}<tr><td>joueurs</td><td>${r[0].n}</td><td>${r[1].n}</td></tr></table>
    <p class="note">Clubs : ${Object.keys(HKCL).filter(a=>HKCL[a].div===dv).sort().map(a=>chC(cCI(a),a)).join(' ')}</p>`}
  if(c.ty==='conf'){const cf=c.cid.split(':')[1];
    return `<p class="note">Divisions : ${['atlantic','metropolitan','central','pacific'].filter(dv=>Object.values(HKCL).some(x=>x.div===dv&&x.conf===cf)).map(dv=>chC(CIX['div:'+dv],CARDS[CIX['div:'+dv]].name)).join(' ')} · clubs : ${Object.keys(HKCL).filter(a=>HKCL[a].conf===cf).sort().map(a=>chC(cCI(a),a)).join(' ')}</p>`}
  return '';
}
/* the Class 4 reading: YB1's eight diagnostics, recomputed from the CSV, and one live reading of the engine */
let HKD6=null;
function hkD6(){
  if(HKD6)return HKD6;const r=[];
  TK.forEach((t,i)=>{if(t.pos==='G')return;const a=stv(i,0,'ppg'),b=stv(i,1,'ppg'),g0=stv(i,0,'gp'),g1=stv(i,1,'gp');if(a==null||b==null||g0<10||g1<10)return;r.push([i,b-a,a,b])});
  r.sort((x,y)=>y[1]-x[1]);return HKD6={up:r.slice(0,5),down:r.slice(-5).reverse(),n:r.length};
}
function hkRel(){
  const r=[];CARDS.forEach((c,ci)=>{if(c.ty!=='club')return;const q0=ci*F+S.T0,q1=ci*F+S.T1;if(!CP[q0]||!CP[q1])return;
    const m=q=>{let s=0;for(let k=0;k<9;k++)s+=CV[q*10+k];return TAU*(1+s/9)};const cl=HKCL[c.short];
    r.push({ci,ab:c.short,rel:(m(q1)-ZZ[S.T1])-(m(q0)-ZZ[S.T0]),dp:cl.pts[1]-cl.pts[0]})});
  const rk=key=>{const s=r.map((x,i)=>[x[key],i]).sort((p,q)=>p[0]-q[0]),R=new Array(r.length);let k=0;while(k<s.length){let e=k;while(e+1<s.length&&s[e+1][0]===s[k][0])e++;for(let z=k;z<=e;z++)R[s[z][1]]=(k+e)/2+1;k=e+1}return R};
  const n=r.length;let rho=NaN;
  if(n>2){const A=rk('rel'),B=rk('dp');let ma=0,mb=0;for(let i=0;i<n;i++){ma+=A[i];mb+=B[i]}ma/=n;mb/=n;let ab=0,aa=0,bb=0;for(let i=0;i<n;i++){const a=A[i]-ma,b=B[i]-mb;ab+=a*b;aa+=a*a;bb+=b*b}rho=ab/Math.sqrt(aa*bb)}
  return {rows:r.sort((a,b)=>b.rel-a.rel),rho,n};
}
function hkMeta4(){
  const cnt=ty=>CARDS.filter(c=>c.ty===ty).length,n=d=>{let k=0;for(let i=0;i<N1;i++)if(PRES[i*F+d])k++;return k};
  return `${n(S.T0).toLocaleString('fr-CA')} → ${n(S.T1).toLocaleString('fr-CA')} joueurs dans le champ (1 187 en tout) · ${cnt('conf')} conférences · ${cnt('div')} divisions · ${cnt('club')} clubs · ${cnt('nat')} nationalités · ${cnt('pos')} positions · ${cnt('drnd')} rondes · ${cnt('dyr')} cohortes · ${cnt('age')} bandes d'âge · ${cnt('hand')} tirs`;
}
function hkBlock4(){
  let h='';
  if(SCOPEC>=0){const p=hkParents(SCOPEC);
    h+=`<h2 style="margin-top:12px">Système réécrit à ce niveau <span>zoom descendant</span></h2>
    <div class="chain"><button class="chip hkz" type="button" data-scope="-1"><span>LNH entière</span><em>Classe 4 · remonter</em></button>${p.map(ci=>`<button class="chip${ci===SCOPEC?'':' hkz'}" type="button" ${ci===SCOPEC?`data-sel="2:${ci}"`:`data-scope="${ci}"`}><span>${esc(CARDS[ci].name)}</span><em>${ci===SCOPEC?'niveau affiché · ouvrir':'remonter à ce niveau'}</em></button>`).join('')}</div>
    <p class="note">Seuls les joueurs de ce niveau sont en Classe 1 ; les bornes, Z-ZERO et le fil Z0 sont recalculés sur eux. Le reste de la ligue demeure visible par ses objets de Classe 2.</p>`+hkC2Diag(SCOPEC);
  }
  return h+hkDiag4();
}
function hkDiag4(){
  const L=DATA.diag.league,C=DATA.diag.club,DV=DATA.diag.div,AB=Object.keys(C);
  const by=(f,asc)=>AB.filter(a=>Number.isFinite(f(a))).sort((x,y)=>asc?f(x)-f(y):f(y)-f(x));
  const cl=(arr,f)=>arr.map(a=>`<button type="button" data-sel="2:${cCI(a)}">${esc(a)} ${f(a)}</button>`).join('');
  const cont=a=>C[a].cont,dp=a=>HKCL[a].pts[1]-HKCL[a].pts[0],age1=a=>C[a].age[1],top=a=>C[a].top3[1];
  const pc=x=>nf(x,2)+' %';
  const fd=L.fdist,fs=L.fsv,FL=[['1','+1'],['0.5','+0,5'],['0','0'],['-0.5','−0,5'],['-1','−1']];
  const d6=hkD6(),nat=n=>{const c=CARDS[CIX['nat:'+n]];return c?c.name:n};
  const third=(r)=>{const k=Object.keys(r.nat).filter(n=>n!=='CAN'&&n!=='USA')[0];return k};
  const divRows=['atlantic','metropolitan','central','pacific'].map(dv=>{const r=DV[dv],t3=third(r[1]),f=(t,n)=>nf(100*(r[t].nat[n]||0)/r[t].n,2),g=n=>`${f(0,n)} → ${f(1,n)}`;
    return `<tr><td>${chC(CIX['div:'+dv],CARDS[CIX['div:'+dv]].name.slice(0,5)+'.')}</td><td>${g('CAN')}</td><td>${g('USA')}</td><td>${esc(nat(t3))}<br>${g(t3)}</td></tr>`}).join('');
  const PSH={C:'centre',L:'ailier g.',R:'ailier d.',D:'défense',G:'gardien'};
  const shp=['C','L','R','D','G'].map(p=>{const l=L.sh[p+':L']||0,r=L.sh[p+':R']||0,u=L.sh[p+':UNK']||0;return `<tr><td>${chC(CIX['pos:'+p],PSH[p])}</td><td>${l+r+u}</td><td>${l}</td><td>${r}${u?'*':''}</td><td>${nf(100*l/(l+r+u),1)}</td></tr>`}).join('');
  const rel=hkRel();
  const row=(a,big,n)=>`<div class="row"><span class="a">${a}</span><span class="big">${big}</span><span class="n">${n}</span></div>`;
  return `<h2 style="margin-top:12px">Diagnostics LNH T₀ → T₁ <span>depuis les CSV</span></h2>
  <div class="rows hkd">
  ${row('D1 · Mouvements à l\'intersaison',L.moves,`sur ${L.both} joueurs présents aux deux saisons ; ${L.stayed} restent (${pc(100*L.stayed/L.both)}). ${L.scope.inter_conf} changent de conférence, ${L.scope.intra_conf} de division dans la conférence, ${L.scope.intra_div} restent dans la division. ${L.pairs} paires de clubs ; aucune n'a plus de 2 joueurs. En cours de saison : ${L.mid0} joueurs à plusieurs clubs en T₀, ${L.mid1} en T₁. ${L.only0} seulement en T₀, ${L.only1} seulement en T₁. Dans la chambre, un trait par mouvement, de l'ancien club (ambre) au nouveau (bleu).`)}
  ${row('D2 · Continuité d\'alignement',`${pc(C.SJS.cont)} → ${pc(C.TBL.cont)}`,`les moins continus : ${cl(by(cont,true).slice(0,5),a=>pc(cont(a)))}<br>les plus continus : ${cl(by(cont).slice(0,5),a=>pc(cont(a)))}<br>apparitions des deux saisons ÷ apparitions de T₀ (pas l'alignement de 23)`)}
  <div class="row"><span class="a">D3 · Nationalités par division</span><span class="big"></span><span class="n"><table class="zt"><tr><th>div.</th><th>Canada %</th><th>États-Unis %</th><th>3ᵉ %</th></tr>${divRows}</table>T₀ → T₁ ; club = dernier sigle en T₀, premier sigle en T₁ ; ligue : Canada ${pc(100*L.nat[0].CAN/L.nat[0].n)} → ${pc(100*L.nat[1].CAN/L.nat[1].n)}, États-Unis ${pc(100*L.nat[0].USA/L.nat[0].n)} → ${pc(100*L.nat[1].USA/L.nat[1].n)}</span></div>
  ${row('D4 · Âges des clubs en T₁',`${nf(age1(by(age1,true)[0]),3)} → ${nf(age1(by(age1)[0]),3)}`,`plus jeunes : ${cl(by(age1,true).slice(0,3),a=>nf(age1(a),3))} · plus âgés : ${cl(by(age1).slice(0,3),a=>nf(age1(a),3))}<br>âge en années révolues au 1er octobre, club = premier sigle`)}
  ${row('D5 · Concentration des points en T₁',pc(top(by(top)[0])),`part des trois meilleurs, joueurs à un seul club : ${cl(by(top).slice(0,5),a=>pc(top(a)))}<br>${chP(PIX[8478402])} 138 points ; les points des joueurs à plusieurs clubs ne sont pas ventilés [INCOMPLET]`)}
  ${row('D6 · Échelle F des points par match',d6.n,`${FL.map(([k,l])=>`${l} : ${fd[k]||0}`).join(' · ')} (seuils ±0,10 et ±0,25 ; au moins 10 matchs par saison)<br>hausses : ${d6.up.map(x=>chP(x[0],nf(x[2],2)+' → '+nf(x[3],2))).join(' ')}<br>baisses : ${d6.down.map(x=>chP(x[0],nf(x[2],2)+' → '+nf(x[3],2))).join(' ')}<br>gardiens, sur le pourcentage d'arrêts : ${FL.map(([k,l])=>`${l} : ${fs[k]||0}`).join(' · ')} ; [INCOMPLET] pour 541 joueurs (gardiens, une seule saison, ou moins de 10 matchs)`)}
  <div class="row"><span class="a">D7 · Positions et tir</span><span class="big"></span><span class="n"><table class="zt"><tr><th>position</th><th>N</th><th>gauch.</th><th>droit.</th><th>% gauch.</th></tr>${shp}</table>un joueur, une fiche (dernière saison présente) ; * plus un défenseur au tir non renseigné</span></div>
  ${row('D8 · Points d\'équipe et continuité',`${sgI(dp(by(dp)[0]))} · ${sgI(dp(by(dp,true)[0]))}`,`hausses : ${cl(by(dp).slice(0,5),a=>sgI(dp(a))+' · '+pc(cont(a)))}<br>baisses : ${cl(by(dp,true).slice(0,5),a=>sgI(dp(a))+' · '+pc(cont(a)))}<br>San Jose renouvelle le plus et gagne le plus ; Winnipeg garde ses joueurs, concentre ses points et perd le plus.`)}
  ${row('D9 · Le moteur : clubs contre leur système',Number.isFinite(rel.rho)?'ρ '+nf(rel.rho,2):'—',`mouvement relatif de chaque club (Classe 2, D₄ − Z-ZERO, de T₀ à T₁) comparé à la variation de ses points d'équipe ; ρ de Spearman sur ${rel.n} clubs, avec les dix attributs en cours<br>gagnent le plus : ${rel.rows.slice(0,4).map(x=>`<button type="button" data-sel="2:${x.ci}">${esc(x.ab)} ${x.rel>=0?'+':''}${x.rel.toFixed(3)}</button>`).join('')}<br>perdent le plus : ${rel.rows.slice(-4).reverse().map(x=>`<button type="button" data-sel="2:${x.ci}">${esc(x.ab)} ${x.rel>=0?'+':''}${x.rel.toFixed(3)}</button>`).join('')}<br>PROPOSED : lecture de la règle, pas une prévision ; le chiffre change avec les attributs et les bornes choisis`)}
  </div>
  <p class="note">[INCOMPLET] photos libres (aucune déposée) ; équipe de repêchage absente du CSV (produit maison contre acquis impossible) ; colonne age vide (âges tirés de birth_date) ; matchs joués au-delà de 82 sur 8 lignes de joueurs à plusieurs clubs (anomalie de source, non corrigée).</p>`;
}
function hkStatus(){
  return `<li><span class="st g">GOVERNANCE</span>LNH (Éric, 9 nov., 22 h 14) : un seul système, les 1 187 joueurs en Classe 1, les 99 objets de Classe 2 de YB1 intégrés comme super-instanciateurs (conférences, divisions, clubs, nationalités, positions, rondes et cohortes de repêchage, bandes d'âge, tir), la LNH en Classe 4. T₀ = 2024-25, T₁ = 2025-26. Le joueur reste le même objet ; quand il change de club, seul le logo change dans son objet. Les liens club ↔ club sont les 154 mouvements d'intersaison. Le silo hockey reste étanche vis-à-vis de la finance.</li>
  <li><span class="st g">GOVERNANCE</span>Zoom descendant : chaque clic réécrit le système à ce niveau (ligue, conférence, division, club ou tout autre objet de Classe 2) ; le reste demeure visible comme super-instanciateurs de Classe 2. Fiche du joueur : patinoire schématique, point lumineux à la position nominale officielle (pas un suivi en match).</li>
  <li><span class="st p">PROPOSED</span>Poids des membres d'une Classe 2 et des conteneurs : matchs joués. Club d'une saison : chaque club inscrit dans le champ team (apparitions). Logo : le dernier club de la saison. Bornes calculées sur les joueurs du niveau affiché, aux deux saisons. Attributs par défaut : X points, Y matchs joués, Z temps de glace par match ; forme buts, étirement passes, couleur plus-moins, avant-arrière points par match, rotation tirs, centre-extérieur âge ; saturation, le collapse.</li>
  <li><span class="st o">OPEN</span>[INCOMPLET] Photos : seulement des images libres (Wikimedia Commons), licence et auteur indiqués, aucun portrait officiel de la LNH. Aucune n'est déposée ; cet espace de travail ne joint pas Wikimedia et la page ne charge pas d'image externe : chaque image doit être déposée dans ÉCHANGE puis intégrée au moteur.</li>
  <li><span class="st p">PROPOSED</span>Rév. 23.3 (10 nov.) : la place de la photo est prête dans l'objet de tête (photo au centre, sigle du club dessous ; les fantômes n'en portent pas) et dans la fiche (licence, auteur, lien Commons). Une photo déposée s'affiche sans autre changement : même squelette pour tous les sports et marchés. Traînée du transfert : les 154 joueurs qui changent de club gardent leur traînée de T₀, ambre vers bleu.</li>`;
}


/* ---------------- Data lines (computed here from the raw closes and volumes) ---------------- */
const LINES=HK?HKLINES:GC?DATA.lines:[
  {id:'ytd',label:'Rendement depuis janvier',fmt:'pct'},
  {id:'vol20',label:'Volatilité 20 séances, annualisée',fmt:'pct'},
  {id:'tv20',label:'Valeur échangée, moyenne 20 séances',fmt:'usdlog'},
  {id:'tv1',label:'Valeur échangée du jour',fmt:'usdlog'},
  {id:'ret1',label:'Rendement du jour',fmt:'pct'},
  {id:'ret5',label:'Rendement 5 séances',fmt:'pct'},
  {id:'mom20',label:'Momentum 20 séances',fmt:'pct'},
  {id:'dd',label:"Recul depuis le sommet de l'année",fmt:'pct'},
  {id:'lprice',label:'Cours de clôture',fmt:'pricelog'},
  {id:'lvol',label:'Volume du jour',fmt:'qtylog'}
];
const DERIVED={
  fs0:{label:'Fourier court (5 séances) · axe X',fmt:'num'},
  fs1:{label:'Fourier court (5 séances) · axe Y',fmt:'num'},
  fs2:{label:'Fourier court (5 séances) · axe Z',fmt:'num'},
  fl0:{label:'Fourier long (63 séances) · axe X',fmt:'num'},
  fl1:{label:'Fourier long (63 séances) · axe Y',fmt:'num'},
  fl2:{label:'Fourier long (63 séances) · axe Z',fmt:'num'},
  km:{label:'Kobayashi Maru · collapse des neuf D₄ contre Z-ZERO',fmt:'num'}
};
if(TWO&&!TEN&&!HK&&!GC)LINES.find(l=>l.id==='ytd').label='Rendement depuis T₀ (nul à T₀)';
const AVAIL=(HK||GC)?LINES.map(l=>l.id):TWO&&!TEN?['lprice','lvol','tv1','ytd']:LINES.map(l=>l.id);
const LINEINFO={};LINES.forEach(l=>LINEINFO[l.id]=l);Object.keys(DERIVED).forEach(k=>LINEINFO[k]=Object.assign({id:k},DERIVED[k]));
const NF=N1*F;
const LN={};
[...LINES.map(l=>l.id),...Object.keys(DERIVED)].forEach(id=>LN[id]=new Float64Array(NF).fill(NaN));
if(HK)hkFill();else if(GC)gcFill();else TK.forEach((t,i)=>{
  const o=t.o,n=t.c.length,c=d=>t.c[d-o],v=d=>t.v[d-o];
  let hi=-Infinity;
  for(let d=o;d<o+n;d++){
    const j=i*F+d,cd=c(d);hi=Math.max(hi,cd);
    LN.ytd[j]=cd/c(o)-1;
    LN.ret1[j]=d>o?cd/c(d-1)-1:0;
    LN.ret5[j]=cd/c(Math.max(o,d-5))-1;
    LN.mom20[j]=cd/c(Math.max(o,d-20))-1;
    LN.dd[j]=cd/hi-1;
    LN.lprice[j]=Math.log10(cd);
    LN.lvol[j]=Math.log10(Math.max(1,v(d)));
    LN.tv1[j]=Math.log10(Math.max(1,cd*v(d)));
    let s=0,k=0;for(let e=Math.max(o,d-19);e<=d;e++){s+=c(e)*v(e);k++}
    LN.tv20[j]=Math.log10(Math.max(1,s/k));
    const rs=[];for(let e=Math.max(o+1,d-19);e<=d;e++)rs.push(Math.log(c(e)/c(e-1)));
    if(rs.length>=2){const m=rs.reduce((a,b)=>a+b,0)/rs.length;const vv=rs.reduce((a,b)=>a+(b-m)*(b-m),0)/(rs.length-1);LN.vol20[j]=Math.sqrt(vv*252)}
  }
});
if(TEN&&!HK&&!GC)TK.forEach((t,i)=>{for(let d=0;d<2;d++)LINES.forEach((l,q)=>{const x=t.x&&t.x[d]?t.x[d][q]:null; /* LINES order = the order written in world-ten.js */
  if(t.x)LN[l.id][i*F+d]=x==null?NaN:x;else if(l.id!=='ytd'&&l.id!=='tv1'&&l.id!=='lprice'&&l.id!=='lvol')LN[l.id][i*F+d]=NaN})}); /* no daily series: the six windowed analyses stay absent, nothing filled */
/* Ghost v19 (5 Nov., Éric, by voice): the universal rule. A ghost runs from the start point to the end point.
   The chosen column (volume first) only sets how often ghosts appear between the two: one ghost at each equal step of
   the column's cumulative amount, one step = the stock's own median session. Never one ghost per session.
   The column never touches the size or the brightness of anything: every ghost has the same size. Two ghosts never overlap.
   Ruler pinned at both ends: edge to edge (x1) at the tightest spot in the system, up to the longest gap reached in the system.
   CLK[id][j]: the column on session j divided by the stock's median over the period (0 when absent). RVOL = CLK.vol (fiche). */
const GCLK=[
  {id:'vol',label:'Volume du jour'},
  {id:'tv',label:'Valeur échangée du jour'},
  {id:'aret',label:'|Rendement du jour|'},
  {id:'vol20',label:'Volatilité 20 séances'},
  {id:'sess',label:'Séance (horloge du calendrier, témoin)'}
];
const GCLKL={};GCLK.forEach(c=>GCLKL[c.id]=c.label);
const CLK={};GCLK.forEach(c=>CLK[c.id]=new Float32Array(NF));
/* v20 (5 Nov., aligned with Grok's prototype v19, 20 h 15): the step is the stock's standard median (mean of the two middle
   values when the count is even), over the trail's own window [the stock's T0 = first session from T0 where it has a position, T1].
   Recomputed in place by buildGhost whenever T0 or T1 moves, so the clock is measured over the same span as the trail. */
const CLKMED={};GCLK.forEach(c=>CLKMED[c.id]=new Float64Array(TK.length));
const CLKZERO={vol:false,tv:false,aret:true,vol20:true,sess:false};
const median=xs=>{if(!xs.length)return 1;xs.sort((a,b)=>a-b);const h=xs.length>>1;return xs.length%2?xs[h]:(xs[h-1]+xs[h])/2};
function buildClk(T0,T1,usePres){
  TK.forEach((t,i)=>{
    const o=t.o,n=t.c.length;
    const raw={vol:k=>t.v[k],tv:k=>t.c[k]*t.v[k],aret:k=>k>0?Math.abs(Math.log(t.c[k]/t.c[k-1])):NaN,vol20:k=>LN.vol20[i*F+o+k],sess:()=>1};
    let d0=Math.max(T0,o);if(usePres)while(d0<=T1&&!PRES[i*F+d0])d0++;
    const k0=d0-o,k1=Math.min(n-1,T1-o);
    GCLK.forEach(c=>{
      /* a zero volume means no data and stays out; a flat session (|log return| = 0) is a real value and enters the median */
      const f=raw[c.id],z=CLKZERO[c.id],ok=x=>Number.isFinite(x)&&(x>0||(z&&x===0)),xs=[];
      for(let k=k0;k<=k1;k++){const x=f(k);if(ok(x))xs.push(x)}
      const med=median(xs)||1,A=CLK[c.id];CLKMED[c.id][i]=med;
      for(let k=0;k<n;k++){const x=f(k);A[i*F+o+k]=ok(x)&&x>0?x/med:0}
    });
  });
  CLK.win=[T0,T1];
}
if(!HK&&!GC)buildClk(0,F-1,false);
const RVOL=CLK.vol;
const wOf=HK?(j=>Math.max(1,LN.gp[j]||0)):GC?(j=>1):(j=>Math.pow(10,LN[WL][j])); /* weight of a member: traded value; for the LNH, games played */

/* ---------------- Attributes ---------------- */
/* Order fixed by Éric (6 Nov.): X, Y, Z ; shape, stretch-squash, colour ; the three triangular moments (forward-back on X,
   rotation on Y, centre-outside on Z) ; saturation. Each layer follows its axis. */
const ATTR=[
  {name:'X',tag:'position · la diagonale',levels:ZNL,desc:'La diagonale du bas vers le haut à droite. Sur le cadran : azimut horaire, 0 à 6 h, frontière de phase à midi.'},
  {name:'Y',tag:"position · l'altitude",levels:ZNL,desc:"L'altitude, la ligne verticale : −1 à +1."},
  {name:'Z',tag:'position · distance au centre',levels:ZNL,desc:"La distance au centre, sur la ligne horizontale : +1 à l'intérieur (rayon 1), −1 à l'extérieur (rayon 3)."},
  {name:'Forme',tag:'physique · axe X',levels:['merkaba','octaèdre','cube','tétraèdre','dodécaèdre']},
  {name:'Étirement-écrasement',tag:'physique · axe Y',levels:['écrasé','court','neutre','long','élancé']},
  {name:'Couleur',tag:'physique · axe Z',levels:ZPAL[PALID].lv.slice()}, /* v21.47: the names follow the chosen chart (standard: rouge, jaune, vert, bleu, violet) */
  {name:'Avant-arrière',tag:'angulaire · moment triangulaire X',levels:['recule fort','recule','droit','penche en avant','plonge en avant']},
  {name:'Rotation',tag:'angulaire · moment triangulaire Y',levels:['contre-horaire rapide','contre-horaire','immobile','horaire','horaire rapide']},
  {name:'Centre-extérieur',tag:'angulaire · moment triangulaire Z',levels:['vers le centre fort','vers le centre','droit',"vers l'extérieur","vers l'extérieur fort"]},
  {name:'Saturation',tag:'complément · 10ᵉ · collapse',levels:['gris','délavé','mi-saturé','vif','saturé']}
];
const FOURIER_LINES=['fs0','fs1','fs2','fl0','fl1','fl2'];
const S={
  mode:TWO?'free':'fourier',km:false,
  assign:HK?['pts','gp','toi','g','a','pm','ppg','shots','age','km']:GC?DATA.assign.slice():TWO&&!TEN?['lprice','lvol','tv1','ytd','ytd','lvol','ytd','lprice','tv1','km']:['ytd','vol20','tv20','dd','mom20','lvol','ret1','ret5','lprice','km'],
  cut:ATTR.map((_,k)=>({auto:true,line:null,c:[0,0,0,0],lo:0,hi:1,pol:(window.__umPol&&window.__umPol[k]===-1)?-1:1})), /* v21.47: pol = sense of the attribute (+1: the highest value expresses α; −1: the lowest one does) */
  open:0,session:null,records:[],
  prog:0,playing:false,dur:60,exp:(window.__umExp||(()=>{try{return Math.max(.05,Math.min(1000,+localStorage.getItem('um.volume')||1))}catch(e){return 1}})()),
  sel:{kind:4},pickSet:new Set(['4:0']),focus:null,plan:false,gmode:'D',trapZ:3, /* v21.50: A / B / C / D window mode; the λ that B sets */
  T0:0,T1:F-1,
  ghost:!TWO&&(window.__umGhost!=null?window.__umGhost:(()=>{try{return localStorage.getItem('um.fantome')!=='0'}catch(e){return true}})()),
  sghost:TWO&&(()=>{try{return localStorage.getItem('um.fantomeCourt')!=='0'}catch(e){return true}})(), /* v20.75 short ghost */
  gCount:(()=>{const clamp=v=>{const n=Math.round(+v);return Number.isFinite(n)?Math.max(0,Math.min(10,n)):5};
    if(window.__umGhostCount!=null)return clamp(window.__umGhostCount);
    try{if(localStorage.getItem('um.fantomeCount')==='0')return 0}catch(e){} /* v22.19: no count slider any more; 5 copies, or none (button Fantôme) */
    try{if(TWO&&localStorage.getItem('um.fantomeCourt')==='0')return 0;if(!TWO&&localStorage.getItem('um.fantome')==='0')return 0}catch(e){}
    return 5})(),
  gCountPrev:5,
  gclk:window.__umGclk||'vol',gtau:0,
  layers:{c1:true,sec:true,cty:true,ind:false,genre:true,region:true,key:false,mode:false,expl:false,tsig:false,conf:true,assoc:true,league:true,lvl:false,mv:false,div:true,club:true,nat:true,pos:true,drnd:false,dyr:false,age:false,hand:false,xfer:false,ptrail:false,c3:true,c4:true,bounds:true,trails:false,ghost:true,gpaths:false,tlabels:true,links:true,labels:true,spacing:true,z0:false,z0c2:true,z0c3:true,c4v:false,c3d:false,micro:true,c4gh:true}, /* rev. 23.12 (Éric, 11 Nov., 13 h 38): on opening, no line between the objects; each one is a layer to switch on. Rev. 23.13: the LNH transfer trail too. Rev. 23.19: the central object's trajectory ghost is a layer, silent when no drift applies. */
  thr:0,thrW:'tv', /* v22.19 (Éric, voice, 29 Dec 2026): « Lancer », its weight, « Mémoire » and the second ghost slider are erased from the top bar; the throw ahead is off */
  gvol:window.__umGvol||1,gvolI:{},gvolK:{1:1,2:1,4:1},gHostK:{1:true,2:true,4:true}, /* #gvol stays the master. gvolK is the per-class density. */
  volScope:'all',volAll:1,volC1:1,volC2:1,volC3:1,volC4:1,gSize:1,lumAll:1,lumC1:1,lumC2:1,lumC3:1,lumC4:1,selLum:1, /* v22.22 (Éric, voix, 31 déc. 2026, 12 h 06 – 12 h 08): size and brightness, each target on its own */
  gScope:'all',gAll:1,gC1:1,gC2:1,gPick:{},gOn:{},zoneThr:{0:0,1:0,2:0},
  obsC2:null,obsC3:null, /* v21.48: the control object (Class 3) whose population the right panel lists */
  selVol:1,selGhost:1,restI:1, /* v21.53: intensity of what is not selected */ /* v21.27 (Éric, 30 Nov, voice): volume and ghost of the Class 2 selection, observation mode */
};
S.layers.mine=true; /* v21.56: my creations are drawn from the opening */
S.layers.cardw=true; /* v21.89: the called cardinals are drawn as soon as they are called */
if(SYS.sportClass2){S.layers.ind=true;S.layers.sec=false;S.layers.cty=false} /* v21.49: the six sports are shown from the opening of the Sport floor. v21.48 consolidated (Éric, voice, 7 Dec 2026, 20 h 01: « the Class 4 object is called Sports, and inside the galaxy we just have the various ones »): the envelopes « Sport » and « Sports » are off at the opening, kept in Couches (nothing removed) */
/* v21.44: a column system may name the Class 2 families shown at entry (Voyage · routes: the airports, so a selection can call the routes) */
if(GC&&Array.isArray(DATA.layersOn))DATA.layersOn.forEach(k=>{S.layers[k]=true});
const eff=k=>{
  if(S.mode==='fourier'&&k>=3&&k<=8)return FOURIER_LINES[k-3];
  if(k===9&&S.mode==='fourier')return 'km';
  return S.assign[k];
};

/* ---------------- Pipeline ---------------- */
const PRES0=new Uint8Array(NF),PRES=new Uint8Array(NF), V=new Float32Array(NF*10), VI=new Float64Array(NF), ZZ=new Float64Array(F);
const POOL=new Array(10);
/* v21.50 (Éric, voice, 7 Dec 2026, 20 h 42 – 20 h 50): the λ are traps. A λ is defined by the two Benchmark (B) thresholds set on
   the Gaussian curves of X, Y and Z. Whatever falls inside the three bands at a take is caught: it is contained in the λ and
   physically absent from the system at that take, so the whole population is renormalized without it (pools, thresholds 20/40/60/80,
   Class 2, Class 3, Z0 recomputed), and the λ counts as one object, like the other control objects. Until its three axes are set,
   a λ stays the placeholder it was. TRAP[z][k] = {lo, hi, line} on the raw values of the line the axis reads (another line = not set). */
const TRAP={1:[null,null,null],3:[null,null,null]},TRAPZ=new Int8Array(NF).fill(-1);
const trapAxis=(z,k)=>{const b=TRAP[z]&&TRAP[z][k];return b&&b.line===eff(k)?b:null};
const trapOn=z=>!!(TRAP[z]&&[0,1,2].every(k=>trapAxis(z,k)));
function applyTraps(){
  TRAPZ.fill(-1);
  for(const z of [1,3]){if(!trapOn(z))continue;const T=[0,1,2].map(k=>trapAxis(z,k)),ax=[0,1,2].map(k=>LN[eff(k)]);
    for(let j=0;j<NF;j++){if(!PRES[j]||TRAPZ[j]>=0)continue;let inn=true;for(let k=0;k<3;k++){const x=ax[k][j];if(!(x>=T[k].lo&&x<=T[k].hi)){inn=false;break}}if(inn){TRAPZ[j]=z}}} /* v21.66 (Éric, voix, 12 déc. 2026, 18 h 41): a caught take stays present and visible (PRES) inside its trap; RN() keeps it out of the renormalisation */
}
/* the control object that holds take j: a set trap holds what it caught; α, Σ, Ω and an unset λ hold by their box; the field of a set λ holds nothing else */
function memberOf(j){if(TRAPZ[j]>=0)return TRAPZ[j];if(!PRES[j])return -1;const b=boxOf(V[j*10],V[j*10+1],V[j*10+2]);return b===1||b===3?-1:b} /* v21.66 (Éric, 18 h 55): an unarmed λ is empty (holds nothing, traps nothing); an armed λ holds only what it caught */
/* v21.66: two flags in this one area. PRES = present (drawn, listed, held by its container); RN = counted in the renormalisation
   (pools, cuts and bounds, Z-ZERO, Z0, relative population). What an armed λ holds is present and not counted; the λ counts as one element. */
const RN=j=>PRES[j]&&TRAPZ[j]<0?1:0;
const lamEmpty=z=>(z===1||z===3)&&!!C3ON[z]&&!trapOn(z); /* v21.66: an unarmed λ: present, empty, one element */
let SCOPE=null,SCOPEC=-1; /* zoom descendant (LNH): the players of the level shown; null = the whole system */
const quant=(P,q)=>{if(!P.length)return 0;const p=(P.length-1)*q,a=Math.floor(p),b=Math.ceil(p);return P[a]+(P[b]-P[a])*(p-a)};
function normFn(cu){
  const xs=[cu.lo,...cu.c,cu.hi];
  const f=x=>{
    if(!Number.isFinite(x))return 0;
    if(x<=xs[0])return -1; if(x>=xs[5])return 1;
    for(let z=0;z<5;z++){if(x<xs[z+1]){const w=xs[z+1]-xs[z];return KN[z]+(w>0?(x-xs[z])/w:.5)*.4}}
    return 1;
  };
  /* v21.47 (Éric, voice, 7 Dec 2026): « sometimes the best result is the smallest one, sometimes the biggest one ». The ± switch
     beside the Gaussian curve swaps its two ends: with −1 the lowest value expresses α and the highest Ω. The curve, its four
     thresholds and the data stay where they are; only the reading in the language of the metaphor is mirrored, and everything
     built on it (Fourier lines, collapse, Class 2, Class 3, Z-ZERO, relative reading) follows. */
  return cu.pol===-1?(x=>-f(x)):f;
}
function fixOrder(cu){
  const span=Math.max(1e-9,Math.abs(cu.hi-cu.lo))*1e-4;
  for(let z=1;z<4;z++)if(cu.c[z]<=cu.c[z-1])cu.c[z]=cu.c[z-1]+span;
  if(cu.lo>=cu.c[0])cu.lo=cu.c[0]-span;
  if(cu.hi<=cu.c[3])cu.hi=cu.c[3]+span;
}
function normalizeAttr(k){
  const id=eff(k),raw=LN[id],P=[];
  for(let i=0;i<N1;i++)for(const d of (TWO&&(id==='ytd'||(TEN&&id==='dd'))?[S.T1]:[S.T0,S.T1])){const j=i*F+d;if(RN(j)&&!(TK[i]&&TK[i].nz0)&&Number.isFinite(raw[j]))P.push(raw[j])}
  P.sort((a,b)=>a-b);POOL[k]=P;
  const cu=S.cut[k];
  if(!S.session&&(cu.auto||cu.line!==id)){cu.c=[.2,.4,.6,.8].map(q=>quant(P,q));cu.auto=true}
  if(!S.session){cu.lo=quant(P,.005);cu.hi=quant(P,.995)}
  cu.line=id;fixOrder(cu);
  const f=normFn(cu);
  for(let j=0;j<NF;j++)V[j*10+k]=PRES0[j]?f(raw[j]):0;
}
const SINT=[];for(let n=0;n<=64;n++){SINT[n]=new Float64Array(n);for(let m=0;m<n;m++)SINT[n][m]=Math.sin(2*Math.PI*m/n)}
function fourier(){
  const W=[5,63];
  for(let ax=0;ax<3;ax++)for(let w=0;w<2;w++){
    const out=LN[(w?'fl':'fs')+ax],Wn=W[w];out.fill(NaN);
    for(let i=0;i<N1;i++){
      const u=[];
      for(let d=0;d<F;d++){
        const j=i*F+d;
        if(!PRES[j]){u.length=0;continue}
        u.push(V[j*10+ax]);if(u.length>Wn)u.shift();
        if(!S.ghost&&d!==S.T0&&d!==S.T1)continue; /* only the two takes are read; every session in ghost mode */
        const n=u.length;if(n<3){out[j]=0;continue}
        let im=0;const sn=SINT[n];for(let m=0;m<n;m++)im-=u[m]*sn[m];
        out[j]=2*im/n;
      }
    }
  }
}
function collapse(){
  for(let d=0;d<F;d++){
    let s=0,n=0;
    for(let i=0;i<N1;i++){
      const j=i*F+d;if(!PRES0[j]){VI[j]=NaN;continue}
      let m=0;for(let k=0;k<9;k++)m+=TAU*(1+V[j*10+k]);
      VI[j]=m/9;if(RN(j)&&!(TK[i]&&TK[i].nz0)){s+=VI[j];n++}
    }
    ZZ[d]=n?s/n:NaN;
  }
  const km=LN.km;
  for(let i=0;i<N1;i++)for(let d=0;d<F;d++){const j=i*F+d;km[j]=PRES0[j]?VI[j]-ZZ[d]:NaN}
}
/* Cardinals (Class 2): qualitative memberships, weighted by 20-session traded value */
const CTYPE=Object.assign({},HK?HKCTYPE:GC?DATA.ctype:{sec:{label:'Secteur',key:'sec'},cty:{label:'Pays',key:'cty'},ind:{label:SYS.sportClass2?'Sport':'Industrie',key:'ind'}}); /* v21.49: on the Sport floor, the « ind » cards are the sports. v21.56: a copy, so « mine » never leaks into the data */
/* v21.56 (Éric, voice, 9 Dec 2026, 14 h 23): a Class 2 one creates (dream team in Sport, portfolio in Finance) has to manifest in
   the system like any other Class 2: the collapse of all its members (same weighting as every card), present in the scene, among
   the environment, read through the same cuts (renormalized). The creations are read here, at boot, from the browser store
   (um.myClass2.v1); each one with members on this floor becomes one more card of type « mine ». Members: Class 1 by stable id
   (t.id, else t.s), else by name, else by the stored index; a Class 2 part brings all its members. Nothing invented: a part that
   is not on this floor is simply not counted here. */
/* v21.81 (Éric, voix, 15 déc. 2026, 20 h 02) : chaque composite / sous-groupe créé par Éric (« Mes créations », um.myClass2.v1) appartient à son champ d'origine
   et ne se montre que là. Champ d'origine : c.home (noté à la création depuis v21.81) ; sinon le seul étage de ses composants (p.sys) ; sinon « nhl » pour
   « Patat » seulement ; sinon aucun champ connu : montré nulle part. Même règle dans hub-nav.js (window.__umMineHome). */
window.__umMineHome=function(c){ if(!c) return ''; if(c.home) return String(c.home);
  const ss=[...new Set((c.parts||[]).map(p=>p&&p.sys).filter(Boolean))]; if(ss.length===1) return String(ss[0]);
  if(/^patat$/i.test(String(c.name||'').trim())) return 'nhl'; return ''; };
const MINE=(()=>{let a=[];try{a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]')}catch(e){a=[]}return Array.isArray(a)?a:[]})();
if(MINE.length)CTYPE.mine={label:'Ma création',plural:'mes créations',key:null};
/* v21.89 (Éric, voix, 17 déc. 2026, 21 h 58 – 22 h 01) : « by no means there is a way to observe them, to identify them » ; « we have to be able to
   single them out just like the Class 2 objects, or the Class 1 objects, or any subgroup » ; « cut in the fair middle … 50 % might be done by 3 % and
   50 % the other by 97 % … that's what we need to see » ; « you will be able to call a cardinal for every class ». The two cardinals called by the ⚖
   window (hub-v2187.js) manifest here like every Class 2: one card of type « cardw » per half of the weight, the collapse of its members, present in
   the scene among the environment, read through the same cuts, selectable by the same click. Read at boot from window.__umCardSpec (this page only,
   nothing stored: never generated on their own). Members by index and symbol (the symbol when the index no longer matches); nothing invented. */
const CARDSPEC=(()=>{const a=window.__umCardSpec&&window.__umCardSpec[SYS.id];return Array.isArray(a)?a:[]})();
if(CARDSPEC.length)CTYPE.cardw={label:'⚖ juste milieu',plural:'cardinaux ⚖',key:null}; /* every Class 2 card already reads « Classe 2 · cardinal … »: the type names the rule, the cut at the fair middle of the weight */
const CTYS=Object.keys(CTYPE);
const CARDS=[];
if(HK)hkCards();else if(GC)gcCards();else ['sec','cty','ind'].forEach(ty=>{
  const g={};TK.forEach((t,i)=>{(g[t[CTYPE[ty].key]]=g[t[CTYPE[ty].key]]||[]).push(i)});
  Object.keys(g).sort((a,b)=>g[b].length-g[a].length||a.localeCompare(b)).forEach(nm=>CARDS.push({ty,name:nm,members:g[nm],mset:new Set(g[nm])}));
});
(function mineCards(){
  /* v21.90 pilote Fourier (YB1, 18 déc. 2026) : héritage par delta sur les deux étages pilotes seulement (ndx100, sp500y). Une création légère
     { id, name, parentId, delta:{ add:[…], remove:[…], weights?:{…} }, seqId?, stepIndex?, subDate? } hérite des membres de son parent (une Classe 2 de base :
     cid, « ty:nom » ou nom ; ou une création antérieure : id ou « mine:id »), puis applique add / remove. Chaînes résolues récursivement, avec protection
     contre les cycles ; la limite CARDS.slice(0, base) est levée ici (une partie Classe 2 peut être une création antérieure). Tout autre étage exécute
     exactement le code v21.89 ci-dessous (branche else), sans aucun effet du pilote. */
  const PILOT_MINE=SYS.id==='ndx100'||SYS.id==='sp500y';
  if(PILOT_MINE){
  if(!MINE.length)return;
  const byKey={},byName={};TK.forEach((t,i)=>{const k=t.id!=null?String(t.id):t.s;if(k!=null&&byKey[k]==null)byKey[k]=i;if(t.s!=null&&byName[t.s]==null)byName[t.s]=i});
  const base=CARDS.length;
  const partIdx=p=>{if(!p||(p.sys&&p.sys!==SYS.id))return null;
      if(p.kind===1||p.kind==null){let i=p.key!=null&&byKey[p.key]!=null?byKey[p.key]:p.name!=null&&byName[p.name]!=null?byName[p.name]:null;
        if(i==null&&Number.isInteger(p.idx)&&TK[p.idx]&&(p.name==null||TK[p.idx].s===p.name))i=p.idx;return i}
      return null};
  const mineById={};MINE.forEach(c=>{if(c&&c.id)mineById[c.id]=c});
  const done={};const info={};
  function baseCard(ref){ref=String(ref);return CARDS.slice(0,base).find(x=>(x.cid&&x.cid===ref)||(x.ty+':'+x.name)===ref||x.name===ref)||null}
  function resolve(c,stack){
    if(!c||!c.id)return null;if(done[c.id])return done[c.id];
    if(stack.indexOf(c.id)>=0){info[c.id]={cycle:true,chain:stack.concat([c.id])};return new Set()} /* cycle : rien n'est hérité par ce chemin */
    if(window.__umMineHome(c)!==SYS.id)return null;
    const st=stack.concat([c.id]);const m=new Set();const w={};
    if(c.parentId!=null){const ref=String(c.parentId);const pid=ref.indexOf('mine:')===0?ref.slice(5):ref;const pc=mineById[pid];
      if(pc){const pm=resolve(pc,st);if(pm)pm.forEach(i=>m.add(i));if(info[pc.id]&&info[pc.id].cycle)info[c.id]=Object.assign(info[c.id]||{},{cycle:true})}
      else{const bc=baseCard(ref);if(bc)bc.members.forEach(i=>m.add(i));else info[c.id]=Object.assign(info[c.id]||{},{missingParent:ref})}}
    if(Array.isArray(c.parts))c.parts.forEach(p=>{if(!p||(p.sys&&p.sys!==SYS.id))return;
      if(p.kind===1){const i=partIdx(p);if(i!=null)m.add(i)}
      else if(p.kind===2){let k=null;const cid=p.cid?String(p.cid):'';
        if(cid.indexOf('mine:')===0&&mineById[cid.slice(5)]){const pm=resolve(mineById[cid.slice(5)],st);if(pm)pm.forEach(i=>m.add(i));return}
        k=CARDS.find(x=>x.ty!=='cardw'&&((p.cid&&x.cid===p.cid)||x.name===p.name));if(!k&&p.name)k=CARDS.find(x=>x.ty!=='cardw'&&x.name==='✦ '+p.name);if(k)k.members.forEach(i=>m.add(i))}});
    const dl=c.delta&&typeof c.delta==='object'?c.delta:null;
    if(dl){const ref=x=>typeof x==='string'?{kind:1,name:x,key:x}:x;
      (Array.isArray(dl.add)?dl.add:[]).forEach(x=>{x=ref(x);if(!x)return;if(x.kind===2){const k=CARDS.find(y=>y.ty!=='cardw'&&((x.cid&&y.cid===x.cid)||y.name===x.name));if(k)k.members.forEach(i=>m.add(i));return}const i=partIdx(Object.assign({kind:1},x));if(i!=null)m.add(i)});
      (Array.isArray(dl.remove)?dl.remove:[]).forEach(x=>{x=ref(x);if(!x)return;if(x.kind===2){const k=CARDS.find(y=>y.ty!=='cardw'&&((x.cid&&y.cid===x.cid)||y.name===x.name));if(k)k.members.forEach(i=>m.delete(i));return}const i=partIdx(Object.assign({kind:1},x));if(i!=null)m.delete(i)});
      if(dl.weights&&typeof dl.weights==='object')Object.keys(dl.weights).forEach(key=>{const i=byKey[key]!=null?byKey[key]:byName[key]!=null?byName[key]:null;const v=+dl.weights[key];if(i!=null&&Number.isFinite(v)){if(v<=0)m.delete(i);else w[i]=v}})}
    done[c.id]=m;if(Object.keys(w).length)(info[c.id]=info[c.id]||{}).weights=w;return m}
  MINE.forEach(c=>{if(!c||!c.id||!c.name)return;if(!Array.isArray(c.parts)&&c.parentId==null)return;if(window.__umMineHome(c)!==SYS.id)return;
    const m=resolve(c,[]);if(!m||!m.size)return;const mem=[...m].sort((a,b)=>a-b);
    const card={ty:'mine',name:'✦ '+c.name,short:'✦ '+c.name.slice(0,14),cid:'mine:'+c.id,members:mem,mset:new Set(mem),mine:c.id,kindName:c.kindName||null};
    if(c.parentId!=null||c.delta){card.pilotDelta={parentId:c.parentId==null?null:c.parentId,seqId:c.seqId||null,stepIndex:Number.isInteger(c.stepIndex)?c.stepIndex:null,subDate:c.subDate||null,weights:(info[c.id]&&info[c.id].weights)||null,cycle:!!(info[c.id]&&info[c.id].cycle)}}
    CARDS.push(card)});
  window.__umPilotMineInfo=info;
  } else {
if(!MINE.length)return;
  const byKey={},byName={};TK.forEach((t,i)=>{const k=t.id!=null?String(t.id):t.s;if(k!=null&&byKey[k]==null)byKey[k]=i;if(t.s!=null&&byName[t.s]==null)byName[t.s]=i});
  const base=CARDS.length;
  MINE.forEach(c=>{if(!c||!c.id||!c.name||!Array.isArray(c.parts))return;if(window.__umMineHome(c)!==SYS.id)return; /* v21.81: only in its home field */ const m=new Set();
    c.parts.forEach(p=>{if(!p||(p.sys&&p.sys!==SYS.id))return;
      if(p.kind===1){let i=p.key!=null&&byKey[p.key]!=null?byKey[p.key]:p.name!=null&&byName[p.name]!=null?byName[p.name]:null;
        if(i==null&&Number.isInteger(p.idx)&&TK[p.idx]&&(p.name==null||TK[p.idx].s===p.name))i=p.idx;if(i!=null)m.add(i)}
      else if(p.kind===2){const k=CARDS.slice(0,base).find(x=>(p.cid&&x.cid===p.cid)||x.name===p.name);if(k)k.members.forEach(i=>m.add(i))}});
    if(!m.size)return;const mem=[...m].sort((a,b)=>a-b);
    CARDS.push({ty:'mine',name:'✦ '+c.name,short:'✦ '+c.name.slice(0,14),cid:'mine:'+c.id,members:mem,mset:new Set(mem),mine:c.id,kindName:c.kindName||null})});
  }
})();
(function cardwCards(){if(!CARDSPEC.length)return;
  const byName={};TK.forEach((t,i)=>{if(t&&t.s!=null&&byName[t.s]==null)byName[t.s]=i}); /* members as [index, symbol]: the index when its symbol matches, else the symbol */
  CARDSPEC.forEach(set=>{if(!set||!Array.isArray(set.families))return;set.families.forEach(f=>{const m=new Set();
    (f.m||[]).forEach(x=>{if(!Array.isArray(x))return;const ix=x[0],k=x[1];const i=TK[ix]&&TK[ix].s===k?ix:(byName[k]!=null?byName[k]:null);if(i!=null)m.add(i)});
    if(!m.size)return;const mem=[...m].sort((a,b)=>a-b);
    CARDS.push({ty:'cardw',name:f.tag+' · '+set.target,short:f.tag,cid:'cardw:'+set.key+':'+f.side,members:mem,mset:new Set(mem),
      cardw:{tag:f.tag,side:f.side,set:set.key,target:set.target,level:set.level,n:mem.length,N:set.nv||mem.length,share:f.share,attr:set.attr,analysis:set.analysis,date:set.date}})})});
})();
const NC=CARDS.length,CV=new Float32Array(NC*F*10),CP=new Uint8Array(NC*F),CW=new Float64Array(NC*F),CN=new Uint16Array(NC*F);
const cardOf=(i,ty)=>CARDS.findIndex(c=>c.ty===ty&&c.mset.has(i));
const CI=(HK||GC)?{}:{sec:TK.map((t,i)=>cardOf(i,'sec')),cty:TK.map((t,i)=>cardOf(i,'cty')),ind:TK.map((t,i)=>cardOf(i,'ind'))};
const CIX={};CARDS.forEach((c,ci)=>{if(c.cid)CIX[c.cid]=ci});
function cardinals(){
  const acc=new Float64Array(10);
  /* v21.38 (Éric, voice, 4 Dec 2026: the ratio applied to the Class 2): when a column system gives a Class 2 its own weighted
     value for a take (c.agg, e.g. Σ paid ÷ Σ passengers), the Class 2 stands at that value, read through the same cuts as the
     Class 1; attributes without such a value keep the collapse of the members. */
  const NFN=GC?[...Array(10)].map((_,k)=>normFn(S.cut[k])):null;
  CARDS.forEach((c,ci)=>{for(let d=0;d<F;d++){
    acc.fill(0);let W=0,n=0;
    for(const i of c.members){const j=i*F+d;if(!PRES0[j]||(c.tk&&!c.tk[j])||(TK[i]&&TK[i].nz0))continue;const w=wOf(j);W+=w;n++;for(let k=0;k<10;k++)acc[k]+=w*V[j*10+k]}
    const q=ci*F+d;CP[q]=n?1:0;CW[q]=W;CN[q]=n;
    for(let k=0;k<10;k++)CV[q*10+k]=n?acc[k]/W:0;
    const ag=GC&&c.agg&&F===2?c.agg[d===0?'t0':'t1']:null;
    if(ag&&n)for(let k=0;k<9;k++){const v=ag[eff(k)];if(Number.isFinite(v))CV[q*10+k]=NFN[k](v)}
  }});
}
/* Class 3: each active container manifests the collapse of what it contains (same weighting as the cardinals) */
const C3V=new Float32Array(5*2*10),C3N=new Uint16Array(10);
const c3v=(z,ti)=>C3N[z*2+ti]?Array.from(C3V.subarray((z*2+ti)*10,(z*2+ti)*10+10)):null;
function containers(){
  C3V.fill(0);C3N.fill(0);
  [S.T0,S.T1].forEach((d,ti)=>{for(let z=0;z<5;z++){if(!C3ON[z])continue;const acc=new Float64Array(10);let W=0,n=0;
    for(let i=0;i<N1;i++){const j=i*F+d;if((TK[i]&&TK[i].nz0)||memberOf(j)!==z)continue;const w=wOf(j);W+=w;n++;for(let k=0;k<10;k++)acc[k]+=w*V[j*10+k]}
    C3N[z*2+ti]=n;for(let k=0;k<10;k++)C3V[(z*2+ti)*10+k]=n?acc[k]/W:0}});
}
/* Class 4 vivante (Éric, 10 Nov., 18 h 30, via YB1 v20.21: « in the core, everywhere »): one shared path for every system.
   rev. 23.9 — one set, one collapse (canon Z0, Éric 5 Nov.: « la moyenne de tout, calculée comme un seul ensemble »): the central
   object's ten attributes are the plain mean over the very set that gives its place, Z0 (Class 1 present; Class 2 of the active
   levels when « Z0 compte la Classe 2 » is ticked; the active, inhabited Class 3 containers when « Z0 compte la Classe 3 » is ticked).
   Its X, Y, Z are therefore Z0 itself: the body says what its place says. Before 23.9 the body used a traded-value weighting on
   Class 1 alone and could stand in Σ while showing φ⁻. Drift Δ = Z0(T₁) − Z0(T₀); centre-extérieur = mean distance of Class 1 to Z0. */
const C4V=new Float32Array(2*10),C4N=new Uint16Array(2),C4CE=new Float64Array(2);
function c4live(){
  C4V.fill(0);C4N.fill(0);C4CE.fill(NaN);
  [S.T0,S.T1].forEach((d,ti)=>{const acc=new Float64Array(10);let m=0,n=0,ce=0;const Z=ti?Z0B:Z0A;
    for(let i=0;i<N1;i++){const j=i*F+d;if(!RN(j)||(TK[i]&&TK[i].nz0))continue;n++;m++;for(let k=0;k<10;k++)acc[k]+=V[j*10+k];
      ce+=Math.hypot(V[j*10]-Z[0],V[j*10+1]-Z[1],V[j*10+2]-Z[2])}
    if(S.layers.z0c2)for(let c=0;c<NC;c++){if(!S.layers[CARDS[c].ty])continue;const q=c*F+d;if(!CP[q])continue;m++;for(let k=0;k<10;k++)acc[k]+=CV[q*10+k]}
    if(S.layers.z0c3)for(let z=0;z<5;z++){if(!(C3ON[z]&&C3N[z*2+ti]))continue;m++;for(let k=0;k<10;k++)acc[k]+=k<3?C3T[z]:C3V[(z*2+ti)*10+k]}
    let e=0;if(S.layers.z0c3)for(const z of [1,3])if(lamEmpty(z)){e++;for(let k=0;k<3;k++)acc[k]+=C3T[z]} /* v21.66: the unarmed λ counts in X, Y, Z (its place) so the body still says what Z0 says; it has no other value, none is invented */
    C4N[ti]=n;for(let k=0;k<10;k++)C4V[ti*10+k]=k<3?(m+e?acc[k]/(m+e):0):(m?acc[k]/m:0);C4CE[ti]=n?ce/n:NaN});
}
function rebuild(){
  const ax=[0,1,2].map(k=>LN[eff(k)]);
  for(let j=0;j<NF;j++){PRES0[j]=(Number.isFinite(ax[0][j])&&Number.isFinite(ax[1][j])&&Number.isFinite(ax[2][j]))?1:0;PRES[j]=PRES0[j]&&(!SCOPE||SCOPE[j])?1:0}
  applyTraps(); /* v21.50: what a λ caught leaves the system before anything is normalized */
  for(let k=0;k<3;k++)normalizeAttr(k);
  if(S.mode==='fourier')fourier();
  for(let k=3;k<9;k++)normalizeAttr(k);
  collapse();
  normalizeAttr(9);
  cardinals();
  containers();
  z0Compute();
  c4live();
  buildSmoothPaths(); /* YB-230 */
  spacingTakes();
  relCompute();microSpacing();
  buildTrail();
  buildGhost();buildShortGhost();
  buildThrowWin();THR.d=-1;
  if(typeof moveSync==='function')moveSync(); /* v21.50 */
  dirty=true;
}

/* ---------------- Formatting ---------------- */
const CUR=SYS.cur||'$'; /* display unit only: '$' for the Americas, '¥' for Tokyo */
function usd(x){return x>=1e9?(x/1e9).toFixed(2)+' G'+CUR:x>=1e6?(x/1e6).toFixed(1)+' M'+CUR:x.toFixed(0)+' '+CUR}
function qty(x){return x>=1e9?(x/1e9).toFixed(2)+' G':x>=1e6?(x/1e6).toFixed(2)+' M':x>=1e3?(x/1e3).toFixed(1)+' k':x.toFixed(0)}
function fmt(id,x){
  if(!Number.isFinite(x))return 'n/d';
  switch(LINEINFO[id].fmt){
    case 'pct':return (x*100).toFixed(2)+' %';
    case 'usdlog':return usd(Math.pow(10,x));
    case 'pricelog':return Math.pow(10,x).toFixed(2)+' '+CUR;
    case 'qtylog':return qty(Math.pow(10,x))+' titres';
    case 'int':return Math.round(x).toLocaleString('fr-CA');
    case 'sint':return (x>0?'+':x<0?'−':'')+Math.abs(Math.round(x));
    case 'dec2':return x.toFixed(2).replace('.',',');
    case 'dec3':return x.toFixed(3).replace('.',',');
    case 'pctf':return (x*100).toFixed(1).replace('.',',')+' %';
    case 'toi':{const m=Math.floor(x/60),z=Math.floor(x-m*60);return m+' min '+String(z).padStart(2,'0')+' s'}
    case 'yrs':return x.toFixed(1).replace('.',',')+' ans';
    case 'cm':return x.toFixed(0)+' cm';
    case 'kg':return x.toFixed(1).replace('.',',')+' kg';
    case 'db':return x.toFixed(1).replace('.',',').replace('-','−')+' dB';
    case 'bpm':return Math.round(x)+' BPM';
    default:return (x>=0?'+':'')+x.toFixed(5);
  }
}
const f8=x=>Number.isFinite(x)?x.toFixed(8):'—';
const sgn=x=>(x>=0?'+':'')+x.toFixed(3);

/* ---------------- Scene ---------------- */
const stage=$('stage');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setClearColor(0x05080d,1);
stage.insertBefore(renderer.domElement,stage.firstChild);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x05080d,10,24);
const WORLD=new THREE.Group();scene.add(WORLD); /* everything positional lives here; the Volume knob scales it */
scene.add(new THREE.AmbientLight(0xffffff,.55));{const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(3,7,5);scene.add(dl);const dl2=new THREE.DirectionalLight(0xa6dcff,.25);dl2.position.set(-4,-3,-5);scene.add(dl2);}
const camera=new THREE.PerspectiveCamera(40,1,.05,100);
const HOME={p:new THREE.Vector3(0,5.7,8.9),t:new THREE.Vector3(0,-.2,0)};
camera.position.copy(HOME.p);
const controls=new THREE.OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.08;controls.target.copy(HOME.t);controls.minDistance=.8;controls.maxDistance=20;
/* A click or a double-tap must not orbit, and must not zoom the page.
   Rotation starts only after the pointer has actually moved. */
renderer.domElement.style.touchAction='none';
{
  let arm=null;
  renderer.domElement.addEventListener('pointerdown',e=>{
    if(e.button===0||e.pointerType==='touch') arm=[e.clientX,e.clientY,e.pointerId];
  },true);
  renderer.domElement.addEventListener('pointermove',e=>{
    if(!arm||e.pointerId!==arm[2]) return;
    if(e.pointerType!=='touch'&&e.buttons===0){arm=null;return}
    if(Math.hypot(e.clientX-arm[0],e.clientY-arm[1])<10) e.stopImmediatePropagation();
  },true);
  const clear=()=>{arm=null};
  renderer.domElement.addEventListener('pointerup',clear,true);
  renderer.domElement.addEventListener('pointercancel',clear,true);
  renderer.domElement.addEventListener('contextmenu',e=>{e.preventDefault()});
}
/* v21.51 (design, H15): on a narrow stage (phone), widen the vertical field so the horizontal field never drops below that of a
   1.25 aspect; the side labels (« Basketball · [INCOMPLET] ») stay inside the frame. Wide screens keep the 40° camera exactly. */
function resize(){const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);const a=r.width/Math.max(1,r.height);camera.aspect=a;camera.fov=a<1.25?Math.min(64,2*Math.atan(Math.tan(20*Math.PI/180)*1.25/a)*180/Math.PI):40;camera.updateProjectionMatrix()}
const ro=new ResizeObserver(resize);ro.observe(stage);resize();

const W3=(a,r,y)=>new THREE.Vector3(r*Math.sin(a),y,-r*Math.cos(a));
const DMIN=2*Math.PI/720; /* one minute of the 12-hour dial: +1 sits at 11:59, −1 at 12:01, noon is the phase boundary */
const AZ=X=>Math.PI+X*(Math.PI-DMIN);
const C3T=[-1,-.5,0,.5,1]; /* v21.66 (Éric, voix, 12 déc. 2026, 18 h 55): each λ sits exactly halfway in its φ field, the median boundary between Σ (0) and the end container: φ⁻ at −0,5 (Ω side), φ⁺ at +0,5 (α side); was ±0,4 */ /* Class 3 containers on the diagonal X = Y = Z: Ω (−1,−1,−1), φ⁻, Σ (0,0,0), φ⁺, α (+1,+1,+1) */
const c3xyz=z=>{const t=C3T[z],f=v=>(v>0?'+':v<0?'−':'')+String(Math.abs(v)).replace('.',',');return '('+f(t)+', '+f(t)+', '+f(t)+')'};
const boxOf=(X,Y,Z)=>zoneOf((X+Y+Z)/3);
/* φ⁻ lies between Ω (−1) and Σ (0); φ⁺ lies between Σ (0) and α (+1), on X, Y and Z.
   Each field is an array of λ so another trap can be pushed later. The demonstration ships one active λ per field. */
const LAMBDA={'φ⁻':[{id:'λ⁻',field:'φ⁻',on:true}],'φ⁺':[{id:'λ⁺',field:'φ⁺',on:true}]};
const C3ROLE=['queue du serpent','entre Ω (−1) et Σ (0), champ φ⁻','ventre du système','entre Σ (0) et α (+1), champ φ⁺','tête du serpent'];
const C3ON=[true,LAMBDA['φ⁻'].some(l=>l.on),true,LAMBDA['φ⁺'].some(l=>l.on),true],C3SYM=['Ω',LAMBDA['φ⁻'][0].id,'Σ',LAMBDA['φ⁺'][0].id,'α'];
function ring(r,y,col,op,dashed){
  const pts=[];for(let s=0;s<=192;s++)pts.push(W3(s/192*Math.PI*2,r,y));
  const g=new THREE.BufferGeometry().setFromPoints(pts);
  const m=dashed?new THREE.LineDashedMaterial({color:col,transparent:true,opacity:op,dashSize:.06,gapSize:.06}):new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op});
  const l=new THREE.Line(g,m);if(dashed)l.computeLineDistances();return l;
}
/* Éric, 15 nov 2026. Every ring is the same silver #C8CCD2, hair-thin (tube ≤ R×0,014).
   Two rings (horizontal + vertical) = a door: two clicks dive into another system (v20.81).
   One horizontal ring = focus: the click stays in this system and focuses the object.
   The ring sits just outside the object (radius R×1,22) and scales with its class size.
   The colour argument is ignored. No coloured halo.
   The LNH conference ring stays on the player badge (blue East, amber West); players do not dive. */
const RINGGEO={};
const RINGSILVER=0xC8CCD2;
function makeRings(R, door, color){
  const key=R.toFixed(5);
  const tube=Math.min(R*0.014, Math.max(0.0006, R*0.010));
  if(!RINGGEO[key]) RINGGEO[key]=new THREE.TorusGeometry(R*1.22, tube, 8, 48);
  const geo=RINGGEO[key];
  const mat=()=>new THREE.MeshStandardMaterial({color:RINGSILVER, metalness:.45, roughness:.38, emissive:0x000000, transparent:true, opacity:.95, depthWrite:false, side:THREE.DoubleSide});
  const h=new THREE.Mesh(geo, mat());
  h.rotation.x=Math.PI/2; /* torus is born vertical (XY); this lays it flat */
  h.name='um-ring-h'; h.renderOrder=4;
  let v=null;
  if(door){ v=new THREE.Mesh(geo, mat()); v.name='um-ring-v'; v.renderOrder=4; }
  return {h:h, v:v, door:!!door};
}
function addRings(parent, rings){ parent.add(rings.h); if(rings.v) parent.add(rings.v); return rings; }
function syncRings(o, op){
  if(!o.rings) return;
  const a=op==null?.95:op, on=a>0.02;
  o.rings.h.material.color.setHex(RINGSILVER); o.rings.h.material.opacity=a; o.rings.h.visible=on;
  if(o.rings.v){ o.rings.v.material.color.setHex(RINGSILVER); o.rings.v.material.opacity=a; o.rings.v.visible=on; }
}
function seg(pts,col,op){return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op}))}
function label(text,col,h,weight){
  const c=document.createElement('canvas'),g=c.getContext('2d'),fs=48;
  g.font=`${weight||500} ${fs}px "IBM Plex Mono", ui-monospace, monospace`;
  const w=Math.ceil(g.measureText(text).width)+16;c.width=w;c.height=fs+18;
  g.font=`${weight||500} ${fs}px "IBM Plex Mono", ui-monospace, monospace`;g.fillStyle=col;g.textBaseline='middle';g.fillText(text,8,c.height/2+2);
  const tx=new THREE.CanvasTexture(c);tx.minFilter=THREE.LinearFilter;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
  sp.scale.set(h*c.width/c.height,h,1);sp.renderOrder=5;return sp;
}

/* Boundaries of the cuboidal toroid */
const G={bounds:new THREE.Group(),c3:new THREE.Group(),c4:new THREE.Group(),trails:new THREE.Group(),links:new THREE.Group()};
Object.values(G).forEach(g=>WORLD.add(g));
[[1,1],[1,-1],[3,1],[3,-1]].forEach(([r,y])=>G.bounds.add(ring(r,y,0x3a5272,.75)));
G.bounds.add(ring(2,0,0x2b4466,.55));G.bounds.add(ring(2,1,0x1c2a3c,.5));G.bounds.add(ring(2,-1,0x1c2a3c,.5));
[-.6,-.2,.2,.6].forEach(y=>{G.bounds.add(ring(1,y,0x223349,.55,true));G.bounds.add(ring(3,y,0x223349,.55,true))});
[1.4,1.8,2.2,2.6].forEach(r=>G.bounds.add(ring(r,-1,0x223349,.55,true)));
function wall(X,col,op,aAbs){const a=aAbs!=null?aAbs:AZ(X);G.bounds.add(seg([W3(a,1,-1),W3(a,3,-1),W3(a,3,1),W3(a,1,1),W3(a,1,-1)],col,op))}
[-.6,-.2,.2,.6].forEach(X=>wall(X,0x2b4466,.7));
wall(0,0xe8c872,.9,0);
/* v20.73 (Éric, 16 Nov 2026): the dial numbers 1 to 12 are removed; the twelve ticks stay, ready for the chronometric bezel. */
for(let h=1;h<=12;h++){const a=h/12*Math.PI*2;
  G.bounds.add(seg([W3(a,3.02,-1),W3(a,3.16,-1)],0x3a5272,.8));}
{

 const p=W3(Math.PI,2,0),s=.09;
 G.bounds.add(seg([p.clone().add(new THREE.Vector3(-s,0,0)),p.clone().add(new THREE.Vector3(s,0,0))],0xa6dcff,.9));
 G.bounds.add(seg([p.clone().add(new THREE.Vector3(0,-s,0)),p.clone().add(new THREE.Vector3(0,s,0))],0xa6dcff,.9));
 G.bounds.add(seg([p.clone().add(new THREE.Vector3(0,0,-s)),p.clone().add(new THREE.Vector3(0,0,s))],0xa6dcff,.9));}

/* Hit material: invisible but pickable */
const HITMAT=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});HITMAT.colorWrite=false;
const HITS=[];
function hitSphere(r,ref){const m=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),HITMAT);m.userData.ref=ref;HITS.push(m);return m}

/* Class 4 — the central object (Éric, 10 Nov., 22 h 51: « we were supposed to create the central object »; YB1 v20.21:
   « push it everywhere, it has to be in the core »). Rev. 23.10 (Éric, 10 Nov., 23 h 17: « so far, we did not establish the position
   in space for our central object. It only reacts to the collapse of the physical and angular attributes »): it stays in its reserved
   space, the hollow centre of the chamber (radius < 1, where no Class 1, 2 or 3 object can go), carries Z-ZERO, and only reacts.
   Éric, 23 h 20: the reserved space is a microcosm of the entire space; a provisional space will be projected from it — not yet.
   Size 0,4 (canon). One path in the core: every anchor, every future floor. */
const core=new THREE.Group();G.c4.add(core);
/* rev. 23.11 (Éric, 11 Nov., 5 h 32: « the central object I see still has a shape around it. Correct it. Make sure it has four times
   the size of a class one object. Push it to the top »): no cage, no envelope. The body that manifests the collapse IS the central
   object; its size is four times that of a Class 1 object (set below, once the Class 1 size is known); it is drawn over everything. */
/* rev. 23.8 (Éric, 11 Nov.: « make sure you have it for the central object everywhere, pushed to the top »): the central object
   is drawn last, in its own pass after the depth is cleared, so nothing in the chamber (Σ, containers, objects) can hide it. Same path on every floor.
   Its hit sphere stays on layer 0 so the pointer still finds it. */
function coreTop(){
  core.traverse(o=>{if(o.material!==HITMAT)o.layers.set(1)});
  if(typeof C4GH!=='undefined')C4GH.traverse(o=>o.layers.set(1));
  if(typeof SING!=='undefined')SING.traverse(o=>o.layers.set(1));
  camera.layers.set(0);renderer.render(scene,camera);
  if(G.c4.visible){const ac=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();camera.layers.set(1);renderer.render(scene,camera);renderer.autoClear=ac;camera.layers.set(0)}
}
const C4O=(()=>{const orient=new THREE.Group(),spin=new THREE.Group(),body=new THREE.Group();core.add(orient);orient.add(spin);spin.add(body);
  return {kind:4,idx:0,R:.2,root:core,orient,spin,body,a:0,shape:-1,spinA:0,
    faceMat:new THREE.MeshBasicMaterial({color:0xe8c872,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}),
    edgeMat:new THREE.LineBasicMaterial({color:0xe8c872,transparent:true,opacity:.95})}})();


/* Class 3 — the five fixed containers, on the diagonal X = Y = Z (Ω at −1,−1,−1 · Σ at 0,0,0 · α at +1,+1,+1) */
/* rev. 23.18 — Microcosm, relative reading (Éric, 15 Nov. 2026, by voice; ÉCHANGE 1_LXb3tb… and 1MPbr6Uk…).
   « When you do the drill down, you want to know the relativeness, but from the point where you're starting to drill down. »
   The reference is the entry point of the drill-down (UM_ENTRY): opened from World, everything reads against World; opened from
   Europe, Europe is the zero. A system opened alone is its own entry. The top-down reading holds only where the same measure runs
   everywhere: if the entry's lines are not this system's lines, the system stands on its own (lecture indépendante).
   Relative reading = the element read with the entry's measure (its lines and its five-zone cuts); relative Z-ZERO = that collapse
   / the entry's Z-ZERO (ratio). The entry's thresholds tune it. The absolute Z-ZERO of this system is untouched.
   The microcosm carries the relative reading, the outer chamber the absolute one: side by side they show the tensions.
   Every element of the microcosm manifests its ten attributes. Class 4 takes a place in its microcosm: the collapse (one set,
   one mean, the set of Z0) of the clash micro − macro, around Σ. Objects only in the microcosm: no line. */
const MICRO=new THREE.Group();G.c4.add(MICRO);MICRO.visible=false;
const mR=r=>.5+(r-1)*.12,mY=y=>y*.3,MS=.24; /* radius 1 → 3 folded to 0,50 → 0,74 (inside the hollow centre, clear of the central object and of the inner wall); height × 0,3; sizes × 0,24 */
const mpos=(X,Y,Z,q)=>{const a=AZ(X),r=mR(2-Z);q.x=r*Math.sin(a);q.y=mY(Y);q.z=-r*Math.cos(a);return q};
/* rev. 23.19 — the central object's motion (Z0 path, drift, clash, spacing) stays inside its microcosm.
   Canon 8, fractal/telescopic: one gain on the whole displacement, so the path keeps its shape.
   Canon 9, entropy reduction: excess amplitude is absorbed, never spilled into the chamber (radius ≥ 1).
   The body is included. Scale drops only when the body itself is larger than the reserved volume. */
/* rev. 23.20 — the Z0 progression (T₀ → T₁) is transposed into the microcosm. The chamber anchor stays at
   [0, 0, 0]. The central object inside the microcosm rides that folded path: its relative position changes
   with τ, together with its physical attributes (colour, shape, stretch, squash, angles). The same sens
   gain keeps the skin inside the microcosm wall (0,74 < 1). The trajectory ghost follows this live position. */
let MCG={scale:1,sens:1,er:0,wall:1};
function mcMotionGain(er){
  const wall=Math.min(mR(3),1-1e-3),yWall=1-1e-3;
  let scale=1;
  if(er>wall*0.92)scale=Math.min(scale,(wall*0.92)/er);
  if(er>yWall*0.92)scale=Math.min(scale,(yWall*0.92)/er);
  const rRoom=Math.max(1e-4,wall-er*scale),yRoom=Math.max(1e-4,yWall-er*scale);
  const rWorst=mR(3),yWorst=Math.abs(mY(1));
  let need=1;
  if(rWorst>rRoom)need=Math.max(need,rWorst/rRoom);
  if(yWorst>yRoom)need=Math.max(need,yWorst/yRoom);
  return {scale,sens:1/need,er,wall};
}
/* Short ghost of the central object (v21.20). Same recipe as Class 1 and Class 2:
   8 copies, 35 % of the straight T₀→T₁ move, behind T₁, tau 0. T₀ and T₁ markers stay.
   Hidden when the layer is off or drift ≤ 1e-4. */
let C4G_MODE='B';
let c4GhostState=null;
const C4GH=new THREE.Group();G.c4.add(C4GH);C4GH.visible=false;C4GH.renderOrder=9;
const C4G_N=48,C4G_F=16,C4GOLD=[1,224/255,138/255];
function c4gLine(){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((C4G_N+1)*3),3));
  g.setAttribute('color',new THREE.BufferAttribute(new Float32Array((C4G_N+1)*3),3));
  g.setDrawRange(0,0);
  const l=new THREE.Line(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.82,depthTest:false,depthWrite:false}));
  l.frustumCulled=false;l.renderOrder=9;l.visible=false;C4GH.add(l);return l;
}
const c4gPast=c4gLine(),c4gFwd=c4gLine();
c4gPast.material.opacity=.7;c4gFwd.material.opacity=.9;
function c4DotTex(){const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,1,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.55,'#ffe08a');r.addColorStop(1,'rgba(255,224,138,0)');g.fillStyle=r;g.fillRect(0,0,32,32);const t=new THREE.CanvasTexture(c);t.needsUpdate=true;return t}
const c4gDots=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({map:c4DotTex(),color:0xffe08a,size:5,sizeAttenuation:false,transparent:true,opacity:.85,depthTest:false,depthWrite:false}));
c4gDots.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(5*3),3));
c4gDots.frustumCulled=false;c4gDots.renderOrder=9;c4gDots.visible=false;C4GH.add(c4gDots);
const c4gEnds=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({map:c4DotTex(),color:0xffe08a,size:10,sizeAttenuation:false,transparent:true,opacity:.95,depthTest:false,depthWrite:false}));
c4gEnds.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(2*3),3));
c4gEnds.frustumCulled=false;c4gEnds.renderOrder=10;c4gEnds.visible=false;C4GH.add(c4gEnds);
const c4gZGeo=new THREE.BufferGeometry();
c4gZGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array((C4G_N+1)*3),3));
c4gZGeo.setDrawRange(0,0);
const c4gZ=new THREE.Line(c4gZGeo,new THREE.LineDashedMaterial({color:0xffe08a,transparent:true,opacity:.75,dashSize:.016,gapSize:.011,depthTest:false,depthWrite:false}));
c4gZ.frustumCulled=false;c4gZ.renderOrder=8;c4gZ.visible=false;C4GH.add(c4gZ);
function c4SingTex(dark){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  if(dark){r.addColorStop(0,'rgba(8,6,4,1)');r.addColorStop(.42,'rgba(10,8,6,1)');r.addColorStop(.55,'rgba(8,6,4,0)');r.addColorStop(1,'rgba(0,0,0,0)');}
  else{r.addColorStop(0,'rgba(255,224,138,0)');r.addColorStop(.28,'rgba(255,224,138,0)');r.addColorStop(.40,'rgba(255,236,180,1)');r.addColorStop(.55,'rgba(255,196,90,.45)');r.addColorStop(1,'rgba(255,196,90,0)');}
  g.fillStyle=r;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.needsUpdate=true;return t}
function c4SingSprite(dark,order){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:c4SingTex(dark),transparent:true,depthTest:false,depthWrite:false,blending:dark?THREE.NormalBlending:THREE.AdditiveBlending,sizeAttenuation:false}));sp.frustumCulled=false;sp.renderOrder=order;sp.name='singularité';return sp}
const SING=new THREE.Group();SING.name='singularité';SING.position.set(0,0,0);
const SINGh=c4SingSprite(false,11),SINGc=c4SingSprite(true,12);SING.add(SINGh);SING.add(SINGc);G.c4.add(SING);
const MCGQ=new THREE.Vector3();
[[1,1],[1,-1],[3,1],[3,-1]].forEach(([r,y])=>G.bounds.add(ring(mR(r),mY(y),0x8a7434,.45))); /* the microcosm's walls belong to the environment */
const VR=new Float32Array(N1*20),VIR=new Float64Array(N1*2),CVR=new Float32Array(NC*20),C3VR=new Float32Array(100),C3NR=new Uint16Array(10),MC4=new Float32Array(20);
const REL={entry:SYS.id,name:SYS.name,own:true,indep:false,miss:[],zz:[NaN,NaN],ezz:[NaN,NaN],ratio:[1,1],n4:[0,0]};
let MEAS0=null; /* this system's own measure, unscoped: the entry of an inner zoom */
const FOUR=/^f[sl][012]$/;
const NZ=i=>!!(TK[i]&&TK[i].nz0);
function measureNow(){return {id:SYS.id,name:SYS.name,kind:SYS.kind||'finance',eff:ATTR.map((_,k)=>eff(k)),cuts:S.cut.map(c=>({lo:c.lo,hi:c.hi,c:c.c.slice(),pol:c.pol===-1?-1:1})),zz:[ZZ[S.T0],ZZ[S.T1]],dates:[DATA.dates[S.T0],DATA.dates[S.T1]]}}
function relFour(E,fn){ /* the entry's Fourier lines, read on this system's axes measured with the entry's cuts (same windows 5 / 63) */
  const out={},W=[5,63];['fs0','fs1','fs2','fl0','fl1','fl2'].forEach(id=>out[id]=new Float64Array(N1*2).fill(NaN));
  for(let ax=0;ax<3;ax++){const raw=LN[E.eff[ax]],f=fn[ax];if(!raw)continue;
    for(let i=0;i<N1;i++)[S.T0,S.T1].forEach((d,ti)=>{if(!PRES[i*F+d])return;
      for(let w=0;w<2;w++){const u=[];for(let e=d;e>=0&&u.length<W[w];e--){const j=i*F+e;if(!PRES[j])break;u.unshift(PRES0[j]?Math.fround(f(raw[j])):0)}
        const n=u.length;let im=0;if(n>=3){for(let m=0;m<n;m++)im-=u[m]*Math.sin(2*Math.PI*m/n)}
        out[(w?'fl':'fs')+ax][i*2+ti]=n<3?0:2*im/n}})}
  return out;
}
function relCompute(){
  const own=measureNow();window.UM_MEASURE=window.UM_MEASURE||{};
  if(!SCOPE){MEAS0=own;window.UM_MEASURE[SYS.id]=own}
  const ent=window.UM_ENTRY;let E=null;
  if(ent&&ent!==SYS.id&&window.UM_MEASURE[ent])E=window.UM_MEASURE[ent];
  const okLine=id=>id==='km'||(FOUR.test(id)?true:!!(LN[id]&&LINEINFO[id]));
  let miss=E?E.eff.map((id,k)=>okLine(id)?-1:k).filter(k=>k>=0):[];
  if(E&&E.eff.some(id=>FOUR.test(id))&&[0,1,2].some(k=>!okLine(E.eff[k])))miss=[...new Set(miss.concat([3,4,5,6,7,8].filter(k=>FOUR.test(E.eff[k]))))];
  const indep=!!(E&&miss.length);
  if(indep||!E){if(SCOPE&&MEAS0)E=MEAS0;else E=null}
  REL.own=!E;REL.indep=indep;REL.miss=indep?miss.map(k=>ATTR[k].name):[];
  REL.entry=E?E.id:SYS.id;REL.name=E?(E.id===SYS.id?SYS.name+' · avant le zoom':E.name):SYS.name;
  const takes=[S.T0,S.T1],fn=E?E.cuts.map(c=>normFn({lo:c.lo,hi:c.hi,c:c.c,pol:c.pol})):null,R4=E&&E.eff.some(id=>FOUR.test(id))?relFour(E,fn):null;
  takes.forEach((d,ti)=>{let s=0,n=0;
    for(let i=0;i<N1;i++){const j=i*F+d,b=(i*2+ti)*10;
      if(!E){for(let k=0;k<10;k++)VR[b+k]=V[j*10+k];VIR[i*2+ti]=VI[j]}
      else{let m=0;
        for(let k=0;k<9;k++){const id=E.eff[k];VR[b+k]=!PRES0[j]?0:FOUR.test(id)?fn[k](R4[id][i*2+ti]):fn[k](LN[id][j]);m+=TAU*(1+VR[b+k])}
        VIR[i*2+ti]=PRES0[j]?m/9:NaN;
        const id9=E.eff[9];VR[b+9]=!PRES0[j]?0:id9==='km'?fn[9](VIR[i*2+ti]-E.zz[ti]):fn[9](LN[id9][j])}
      if(RN(j)&&!NZ(i)&&Number.isFinite(VIR[i*2+ti])){s+=VIR[i*2+ti];n++}}
    REL.zz[ti]=n?s/n:NaN;REL.ezz[ti]=E?E.zz[ti]:ZZ[d];REL.ratio[ti]=E?REL.zz[ti]/REL.ezz[ti]:1;
    /* Class 2, relative: the same members and the same weights as the cardinals */
    const acc=new Float64Array(10);
    CARDS.forEach((c,ci)=>{acc.fill(0);let W=0,nn=0;
      for(const i of c.members){const j=i*F+d;if(!PRES0[j]||(c.tk&&!c.tk[j])||NZ(i))continue;const w=wOf(j);W+=w;nn++;const b=(i*2+ti)*10;for(let k=0;k<10;k++)acc[k]+=w*VR[b+k]}
      const b=(ci*2+ti)*10;for(let k=0;k<10;k++)CVR[b+k]=nn?acc[k]/W:0});
    /* Class 3, relative: what each active container holds when read with the entry's measure */
    for(let z=0;z<5;z++){acc.fill(0);let W=0,nn=0;
      if(C3ON[z])for(let i=0;i<N1;i++){const j=i*F+d,b=(i*2+ti)*10;if(!RN(j)||NZ(i)||boxOf(VR[b],VR[b+1],VR[b+2])!==z)continue;const w=wOf(j);W+=w;nn++;for(let k=0;k<10;k++)acc[k]+=w*VR[b+k]}
      C3NR[z*2+ti]=nn;for(let k=0;k<10;k++)C3VR[(z*2+ti)*10+k]=nn?acc[k]/W:0}
    /* Class 4 in its microcosm: the collapse of the clash micro − macro, over the set of Z0 (one set, one mean) */
    acc.fill(0);let m=0;
    for(let i=0;i<N1;i++){const j=i*F+d;if(!RN(j)||NZ(i))continue;m++;const b=(i*2+ti)*10;for(let k=0;k<10;k++)acc[k]+=VR[b+k]-V[j*10+k]}
    if(S.layers.z0c2)for(let c=0;c<NC;c++){if(!S.layers[CARDS[c].ty])continue;const q=c*F+d;if(!CP[q])continue;m++;const b=(c*2+ti)*10;for(let k=0;k<10;k++)acc[k]+=CVR[b+k]-CV[q*10+k]}
    if(S.layers.z0c3)for(let z=0;z<5;z++){if(!(C3ON[z]&&C3N[z*2+ti]&&C3NR[z*2+ti]))continue;m++;for(let k=3;k<10;k++)acc[k]+=C3VR[(z*2+ti)*10+k]-C3V[(z*2+ti)*10+k]}
    REL.n4[ti]=m;for(let k=0;k<10;k++)MC4[ti*10+k]=m?clamp1(acc[k]/m):0;
  });
}
/* Spacing canon in the microcosm too: class sizes × 0,24, never overlapping; the central object, the containers and the
   objects of the outer chamber that reach into the hollow centre are fixed obstacles. */
const MOFF1=new Float32Array(N1*6),MOFF2=new Float32Array(NC*6),MOFF4=new Float32Array(6);
function microSpacing(){
  MOFF1.fill(0);MOFF2.fill(0);MOFF4.fill(0);const q=new THREE.Vector3();
  [S.T0,S.T1].forEach((d,ti)=>{
    const P=[],R=[],M=[],ref=[];
    for(let i=0;i<N1;i++){const j=i*F+d;if(!PRES[j])continue;if(LAZY1&&!lazyOn(i))continue;const b=(i*2+ti)*10;mpos(VR[b],VR[b+1],VR[b+2],q);P.push({x:q.x,y:q.y,z:q.z});R.push(.1*MS*DENS/S.exp);M.push(1);ref.push([MOFF1,i,q.clone()])}
    for(let c=0;c<NC;c++){if(!CP[c*F+d])continue;const b=(c*2+ti)*10;mpos(CVR[b],CVR[b+1],CVR[b+2],q);P.push({x:q.x,y:q.y,z:q.z});R.push(.2*MS*DENS/S.exp);M.push(8);ref.push([MOFF2,c,q.clone()])}
    if(REL.n4[ti]){const b=ti*10;mpos(MC4[b],MC4[b+1],MC4[b+2],q);P.push({x:q.x,y:q.y,z:q.z});R.push(C4O.R*MS/S.exp);M.push(64);ref.push([MOFF4,0,q.clone()])}
    const nd=P.length;
    for(let z=0;z<5;z++){if(!C3ON[z])continue;const t=C3T[z];mpos(t,t,t,q);P.push({x:q.x,y:q.y,z:q.z});R.push(.3*MS/S.exp);M.push(0)}
    P.push({x:0,y:0,z:0});R.push(C4O.R/S.exp);M.push(0);
    const lim=mR(3)+.1;
    for(let i=0;i<N1;i++){const j=i*F+d;if(!PRES[j])continue;if(LAZY1&&!lazyOn(i))continue;const p=posOf(V,j),b=(i*2+ti)*3,x=p[0]+OFF1[b],z=p[2]+OFF1[b+2],rr=.1*DENS/S.exp;if(Math.hypot(x,z)-rr<lim){P.push({x,y:p[1]+OFF1[b+1],z});R.push(rr);M.push(0)}}
    for(let c=0;c<NC;c++){const qd=c*F+d;if(!CP[qd])continue;const p=posOf(CV,qd),b=(c*2+ti)*3,x=p[0]+OFF2[b],z=p[2]+OFF2[b+2],rr=.2*DENS/S.exp;if(Math.hypot(x,z)-rr<lim){P.push({x,y:p[1]+OFF2[b+1],z});R.push(rr);M.push(0)}}
    relaxPts(P,R,M,nd,S.exp>=1?30:6,{inner:true,r1:mR(3),y1:Math.abs(mY(1))}); /* rev. 23.19: stay inside the microcosm; do not push out to the chamber wall */
    for(let k=0;k<nd;k++){const [OF,idx,p]=ref[k],b=(idx*2+ti)*3;OF[b]=P[k].x-p.x;OF[b+1]=P[k].y-p.y;OF[b+2]=P[k].z-p.z}
  });
}
/* Rendering: one instanced mesh per class and per shape; faces only (no edge, no line) */
function mGeo(z){const g=geo(z,1);if(g.faces.length===1)return g.faces[0];
  const pos=[],nor=[];g.faces.forEach(f0=>{const f=f0.index?f0.toNonIndexed():f0,p=f.attributes.position.array,nn=f.attributes.normal.array;for(let i=0;i<p.length;i++){pos.push(p[i]);nor.push(nn[i])}});
  const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));m.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return m}
function mMesh(kind,z,cap){
  const mat=kind===1?new THREE.MeshStandardMaterial({color:0xffffff,flatShading:true,metalness:.05,roughness:.55})
    :new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:kind===4?.7:kind===3?.38:.45,depthWrite:false,side:THREE.DoubleSide});
  const m=new THREE.InstancedMesh(mGeo(z),mat,cap);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  m.count=0;m.frustumCulled=false;if(kind===4)m.renderOrder=4;MICRO.add(m);return m}
let MB1=null,MB2=null,MB3=null,MB4=null,MBALL=[]; /* built on the first frame: the shape geometries are declared further down */
function mBuild(){if(MB1)return;const Z5=[0,1,2,3,4];MB1=Z5.map(z=>mMesh(1,z,Math.max(1,N1)));MB2=Z5.map(z=>mMesh(2,z,Math.max(1,NC)));MB3=Z5.map(z=>mMesh(3,z,5));MB4=Z5.map(z=>mMesh(4,z,1));MBALL=[...MB1,...MB2,...MB3,...MB4]}
const MSP1=new Float32Array(N1).map(()=>Math.random()*6.28),MSP2=new Float32Array(NC).map(()=>Math.random()*6.28),MSP3=new Float32Array(5),MSP4=new Float32Array(1);
const MQ=new THREE.Vector3(),MM=new THREE.Matrix4(),MRo=new THREE.Matrix4(),MSp=new THREE.Matrix4(),MSc=new THREE.Matrix4(),ME=new THREE.Euler(),MCc=new THREE.Color();
function mObj(VV,A,B,OF,oa,ob,t,R,SP,si,dt,MB,fix,at){
  const X=fix!=null?fix:CY(VV[A],VV[B],t),Y=fix!=null?fix:CY(VV[A+1],VV[B+1],t),Z=fix!=null?fix:CY(VV[A+2],VV[B+2],t);
  if(at)MQ.set(at[0],at[1],at[2]); /* rev. 23.20: a position already folded and gained (the transposed Z0 path) */
  else{mpos(X,Y,Z,MQ);
  if(OF&&S.layers.spacing){const u=1-t;MQ.x+=OF[oa]*u+OF[ob]*t;MQ.y+=OF[oa+1]*u+OF[ob+1]*t;MQ.z+=OF[oa+2]*u+OF[ob+2]*t}
  {const r=Math.hypot(MQ.x,MQ.z),rHi=mR(3),yHi=Math.abs(mY(1));if(r>rHi&&r>1e-9){const k=rHi/r;MQ.x*=k;MQ.z*=k}if(MQ.y>yHi)MQ.y=yHi;else if(MQ.y<-yHi)MQ.y=-yHi}
  const gs=MCG.sens;MQ.x*=gs;MQ.y*=gs;MQ.z*=gs;} /* rev. 23.19: fold back to the microcosm wall, then one gain so the body stays inside */
  const za=k=>zoneOf(VV[A+k]),zb=k=>zoneOf(VV[B+k]),L=(arr,k)=>CY(arr[za(k)],arr[zb(k)],t);
  const zs=t<.5?za(3):zb(3),st=L(LV.stretch,4),pit=L(LV.pitch,6),om=L(LV.spin,7),rol=L(LV.roll,8);
  SP[si]-=om*dt*(REDUCED?.25:1);
  ME.set(pit,Math.PI/2-AZ(X),-rol,'YXZ');MRo.makeRotationFromEuler(ME);MSp.makeRotationY(SP[si]);const Rs=R*MCG.scale;MSc.makeScale(Rs,Rs*st,Rs);
  MM.makeTranslation(MQ.x,MQ.y,MQ.z).multiply(MRo).multiply(MSp).multiply(MSc);
  const P=satRGB(za(5),LV.sat[za(9)]),Q=satRGB(zb(5),LV.sat[zb(9)]);MCc.setRGB(CY(P[0],Q[0],t),CY(P[1],Q[1],t),CY(P[2],Q[2],t));
  const m=MB[zs],n=m.count;if(n>=m.instanceMatrix.count)return;m.setMatrixAt(n,MM);m.setColorAt(n,MCc);m.count=n+1;
}
{const zn=document.getElementById('zzNow');if(zn&&zn.parentNode&&!document.getElementById('zzRel')){const sp=document.createElement('span');sp.className='ro';sp.id='zzRelRo';sp.innerHTML='Relatif <b id="zzRel">—</b>';zn.parentNode.after(sp)}}
const f8r=x=>Number.isFinite(x)?x.toFixed(8):'—';
function c4AttrAt(t){
  const n0=C4N[0],n1=C4N[1];if(!n0&&!n1)return null;
  const A=(n0?0:1)*10,B=(n1?1:0)*10,tt=Math.max(0,Math.min(1,+t||0));
  const za=k=>zoneOf(C4V[A+k]),zb=k=>zoneOf(C4V[B+k]),L=(arr,k)=>CY(arr[za(k)],arr[zb(k)],tt);
  const zs=tt<.5?za(3):zb(3),P=satRGB(za(5),LV.sat[za(9)]),Q=satRGB(zb(5),LV.sat[zb(9)]);
  return {shape:zs,stretch:+L(LV.stretch,4).toFixed(4),pitch:+L(LV.pitch,6).toFixed(4),roll:+L(LV.roll,8).toFixed(4),spin:+L(LV.spin,7).toFixed(4),
    color:[+CY(P[0],Q[0],tt).toFixed(4),+CY(P[1],Q[1],tt).toFixed(4),+CY(P[2],Q[2],tt).toFixed(4)]};
}
function c4Skin(p,stretch){
  const body=MCG.er*MCG.scale,st=Math.max(1,+stretch||1);
  const rad=Math.hypot(p[0],p[2]),skin=Math.max(rad+body,Math.abs(p[1])+body*(st/Math.max(LV.stretch[LV.stretch.length-1],1e-6)));
  return {radial:+rad.toFixed(5),skin:+skin.toFixed(5),inside:skin<=MCG.wall+1e-4&&skin<1?1:0};
}
function microFrame(t,dt){
  t=Math.max(0,Math.min(1,+t||0));dt=+dt||0;
  mBuild();
  MICRO.visible=!!(S.layers.micro&&S.layers.c4);
  MBALL.forEach(m=>m.count=0);
  let n1=0,n2=0,n3=0,orbit=null;
  if(MICRO.visible){const aV=S.volAll||1,cV=aV*(S.volC2||1);
    for(let i=0;i<N1;i++){if(!O1[i].root.visible)continue;const p0=PRES[i*F+S.T0],p1=PRES[i*F+S.T1];if(!p0&&!p1)continue;
      const a=i*2+(p0?0:1),b=i*2+(p1?1:0);mObj(VR,a*10,b*10,MOFF1,a*3,b*3,t,.1*MS*DENS*aV,MSP1,i,dt,MB1);n1++}
    for(let c=0;c<NC;c++){if(!O2[c].root.visible)continue;const p0=CP[c*F+S.T0],p1=CP[c*F+S.T1];if(!p0&&!p1)continue;
      const a=c*2+(p0?0:1),b=c*2+(p1?1:0);mObj(CVR,a*10,b*10,MOFF2,a*3,b*3,t,.2*MS*DENS*cV,MSP2,c,dt,MB2);n2++}
    if(S.layers.c3)for(let z=0;z<5;z++){if(!C3ON[z])continue;const h0=C3NR[z*2],h1=C3NR[z*2+1];if(!h0&&!h1)continue;
      mObj(C3VR,(z*2+(h0?0:1))*10,(z*2+(h1?1:0))*10,null,0,0,t,.3*MS*aV,MSP3,z,dt,MB3,C3T[z]);n3++}
    /* v21.23: the small Class 4 stand-in is not drawn. The real body orbits in c4Frame. */
    orbit=c4Path||c4Orbit();
  }
  MBALL.forEach(m=>{if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}});
  const zr=document.getElementById('zzRel');
  if(zr)zr.textContent=REL.own?(REL.indep?'indépendant':document.documentElement.lang==='en'?'1 · own':'1 · propre'):f8r(CY(REL.ratio[0],REL.ratio[1],t))+' / '+REL.name;
  if(window.__C4LIVE){const path=c4Path||orbit,live=path?path.at(t):[core.position.x,core.position.y,core.position.z],attr=c4AttrAt(t),skin=c4Skin(live,attr&&attr.stretch);
    let mesh=null;if(attr&&MB4[attr.shape]&&MB4[attr.shape].count){const e=new THREE.Matrix4();MB4[attr.shape].getMatrixAt(MB4[attr.shape].count-1,e);mesh=[+e.elements[12].toFixed(5),+e.elements[13].toFixed(5),+e.elements[14].toFixed(5)];}
    window.__C4LIVE.anchor=[0,0,0];
    window.__C4LIVE.micro={n1,n2,n3,c4:(C4N[0]||C4N[1])?1:0,inst:MBALL.reduce((s,m)=>s+m.count,0)};
    window.__C4LIVE.contain={sens:+MCG.sens.toFixed(4),scale:+MCG.scale.toFixed(4),er:+MCG.er.toFixed(4),wall:+MCG.wall.toFixed(4),radial:skin.radial,skin:skin.skin,inside:skin.inside};
    window.__C4LIVE.attr=attr;
    window.__C4LIVE.z0pos=live.map(x=>+x.toFixed(5));
    window.__C4LIVE.pos=window.__C4LIVE.z0pos;
    window.__C4LIVE.standIn=MB4?MB4.reduce((s,m)=>s+m.count,0):0;
    window.__C4LIVE.placeMicro='orbite réelle · micro(Z0(τ)) − micro(Z0(T₀))';
    window.__C4LIVE.rel={entry:REL.entry,name:REL.name,own:REL.own,indep:REL.indep,miss:REL.miss.slice(),zz:REL.zz.map(x=>+(+x).toFixed(8)),ezz:REL.ezz.map(x=>+(+x).toFixed(8)),ratio:REL.ratio.map(x=>+(+x).toFixed(8)),
      c4clash:[Array.from(MC4.subarray(0,10)).map(x=>+x.toFixed(6)),Array.from(MC4.subarray(10,20)).map(x=>+x.toFixed(6))],c4micro:live.map(x=>+x.toFixed(5)),live:live.map(x=>+x.toFixed(5)),mesh};}
  c4GhostFrame(t,c4Path||orbit);
}
function c4Hold(u,A,B,lin,inset){
  let ax;
  if(u<=1){const tt=Math.max(0,Math.min(1,u));ax=lin?[A[0]+(B[0]-A[0])*tt,A[1]+(B[1]-A[1])*tt,A[2]+(B[2]-A[2])*tt]:[CY(A[0],B[0],tt),CY(A[1],B[1],tt),CY(A[2],B[2],tt)];}
  else{const w=Math.min(1,u-1);ax=[0,1,2].map(k=>clamp1(B[k]+CY(0,B[k]-A[k],w)));}
  mpos(ax[0],ax[1],ax[2],MCGQ);const s=MCG.sens*(inset==null?1:inset);return [MCGQ.x*s,MCGQ.y*s,MCGQ.z*s];
}
function c4Write(line,pts,fade){
  const g=line.geometry,P=g.attributes.position.array,C=g.attributes.color.array,n=Math.min(pts.length,P.length/3);
  for(let i=0;i<n;i++){P[i*3]=pts[i][0];P[i*3+1]=pts[i][1];P[i*3+2]=pts[i][2];const f=fade(i,Math.max(1,n-1));C[i*3]=C4GOLD[0]*f;C[i*3+1]=C4GOLD[1]*f;C[i*3+2]=C4GOLD[2]*f;}
  g.setDrawRange(0,n);g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;line.visible=n>1;
}
function c4ClearOf(tau,dir,A,B,lin){
  const c=c4Hold(tau,A,B,lin,1),er=Math.max(MCG.er,1e-3);
  for(let k=1;k<=24;k++){const u=tau+dir*k*0.02;if(u<0||u>2.001)return dir<0?0:2;const p=c4Hold(u,A,B,lin,.9);if(Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])>=er)return Math.max(0,Math.min(2,u));}
  return Math.max(0,Math.min(2,tau+dir*.4));
}
function c4Mean(pts){const c=[0,0,0];pts.forEach(p=>{c[0]+=p[0];c[1]+=p[1];c[2]+=p[2]});const n=Math.max(1,pts.length);return [c[0]/n,c[1]/n,c[2]/n]}
function c4Sample(pts,u){const n=pts.length-1,x=Math.max(0,Math.min(1,u))*n,i=Math.min(n-1,Math.floor(x)),f=x-i,a=pts[i],b=pts[i+1]||a;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}
/* v21.23 — position = micro(Z0(τ)) − micro(Z0(T₀)), relative to the singularity.
   The fold is the transposed Z0 path. One gain keeps the real body inside the wall.
   The path is not recentred on its centroid, so it does not travel through the singularity. */
function c4Fold(u){
  const tt=Math.max(0,Math.min(1,+u||0));
  const ax=[Z0A[0]+(Z0B[0]-Z0A[0])*tt,Z0A[1]+(Z0B[1]-Z0A[1])*tt,Z0A[2]+(Z0B[2]-Z0A[2])*tt];
  mpos(ax[0],ax[1],ax[2],MCGQ);
  return [MCGQ.x,MCGQ.y,MCGQ.z];
}
let c4Path=null;
function c4Orbit(){
  const t0=c4Fold(0);
  const raw=[];for(let i=0;i<=C4G_N;i++)raw.push(c4Fold(i/C4G_N));
  let pts=raw.map(p=>[p[0]-t0[0],p[1]-t0[1],p[2]-t0[2]]);
  let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]);
  let maxR=0;pts.forEach(p=>{maxR=Math.max(maxR,Math.hypot(p[0],p[1],p[2]))});
  const bodyR=C4O.R*(MCG.scale||1);
  const room=Math.max(1e-4,(MCG.wall||.74)-bodyR-0.02);
  const k=maxR>room?room/maxR:1;
  if(k!==1)pts=pts.map(p=>[p[0]*k,p[1]*k,p[2]*k]);
  const pub={ref:'t0',k:+k.toFixed(4),len:+len.toFixed(5),maxR:+maxR.toFixed(5),mode:'orbit',singularity:[0,0,0],t0:[0,0,0]};
  window.__UM_C4ORBIT=pub;
  return {pts,raw,t0,k,at:u=>c4Sample(pts,u),pub};
}
function c4Mode(orbit,tau){
  const obj=orbit.at(tau),pivot=C4G_MODE==='B'?orbit.pts[0]:obj;
  const pts=orbit.pts.map(p=>[obj[0]+p[0]-pivot[0],obj[1]+p[1]-pivot[1],obj[2]+p[2]-pivot[2]]);
  return {obj,pts};
}
function c4Px(px){const h=Math.max(1,renderer.domElement.clientHeight||1),fov=camera.fov*Math.PI/360;return px*2*Math.tan(fov)/h}
const C4SG=[];
function c4EnsureCopies(){
  if(C4SG.length)return;
  for(let i=0;i<10;i++){
    const faceMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,depthTest:false});
    const edgeMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthTest:false});
    const root=new THREE.Group(),body=new THREE.Group();
    root.add(body);root.visible=false;root.renderOrder=9;C4GH.add(root);
    C4SG.push({root,body,faceMat,edgeMat,shape:-1});
  }
}
function c4SetCopyShape(c,z){
  if(c.shape===z)return;c.shape=z;
  while(c.body.children.length)c.body.remove(c.body.children[0]);
  const g=geo(z,1);
  g.faces.forEach(f=>{const m=new THREE.Mesh(f,c.faceMat);m.renderOrder=9;c.body.add(m)});
  g.edges.forEach(e=>{const m=new THREE.LineSegments(e,c.edgeMat);m.renderOrder=10;c.body.add(m)});
}
function c4HeadX(u){
  const n0=C4N[0],n1=C4N[1],A=(n0?0:1)*10,B=(n1?1:0)*10,tt=Math.max(0,Math.min(1,+u||0));
  return CY(C4V[A],C4V[B],tt);
}
/* Proposed addition (Éric, voice, 31 Dec 2026, 1 h 35, 2 h 13 and 2 h 14; « every modification is always applicable everywhere »):
   the Class 4 central object gets the same living ghosts as Class 1 and Class 2 (sgSlotTimes).
   Ghosts sit at equal steps of time on the object's own path (the orbit is sampled at equal time, so their spacing follows the cycloid:
   a gain starts fast and lands softly, a loss starts slowly and accelerates). Trail length, measured along that path:
   minimum = each ghost overlaps half of the next (n gaps of half the object's size), maximum = the span of 10 objects; the ghost volume
   (Fantôme, S.gAll) places it in that range on its logarithmic slider (×0.25 → minimum, ×16 → maximum, ×1 → 1/3), never before T₀.
   Ghost k takes its attributes at the moment play·(1 − k/n): the tail (oldest) ghost keeps every attribute of the object at T₀.
   Replaces, for the central object only, the fixed 5 copies over 22.5 % kept on 27 Dec 2026 (v22.14b); the count rule (0 / 5 / 10) is unchanged. */
const C4_LIVE=true;
const C4_FULL_RUN=true; /* 31 Dec 2026, 17:13 (see LG_FULL_RUN): the ghosts cover the whole run T₀ → now, the tail is the starting object */
function c4LiveStep(orbit,obj,play,n){
  const size=2*C4O.R*(core.scale.x||1),Lmin=n*0.5*size,Lmax=10*size;
  const gv=S.gAll||1,f=Math.max(0,Math.min(1,(Math.log2(Math.max(gv,1e-6))+2)/6)),L=Lmin+(Lmax-Lmin)*f;
  const M=48,ts=new Array(M+1),cum=new Array(M+1);let prev=null,total=0;
  for(let m=0;m<=M;m++){const t=play*m/M,p=orbit.at(t);ts[m]=t;if(prev)total+=Math.hypot(p[0]-prev[0],p[1]-prev[1],p[2]-prev[2]);cum[m]=total;prev=p}
  let tb=0;
  const Lc=C4_FULL_RUN?Lmax:L; /* 1 Jan 2027: whole run, capped at 10 object lengths */
  if(total>Lc){const target=total-Lc;let m=M;while(m>0&&cum[m]>target)m--;
    if(m>=M)tb=ts[M];else{const seg=cum[m+1]-cum[m],fr=seg>1e-12?(target-cum[m])/seg:0;tb=ts[m]+(ts[m+1]-ts[m])*Math.max(0,Math.min(1,fr))}}
  tb=Math.max(0,Math.min(play,tb));
  const span=play-tb,copies=[];
  for(let k=1;k<=n;k++){const tk=play-span*(k/n),ta=Math.max(0,play*(1-k/n));copies.push({k,f:play-tk,u:ta,day:tk,pos:orbit.at(tk)})}
  return {obj:obj,play:play,copies,markers:[orbit.pts[0],orbit.pts[orbit.pts.length-1]],sideLine:false,tau:0,n:n,len:span,span:span,
    live:1,lenMin:Lmin,lenMax:Lmax,lenTarget:L,path:total};
}
function c4GhostFrame(tau,orbit){
  const microOn=!!(S.layers.c4gh&&G.c4.visible);
  const zD=Math.hypot(Z0B[0]-Z0A[0],Z0B[1]-Z0A[1],Z0B[2]-Z0A[2]);
  const has=zD>1e-4;
  const thread=!!(S.layers.micro&&S.layers.c4&&S.layers.z0&&has);
  const play=Math.max(0,Math.min(1,+tau||0));
  SING.visible=!!G.c4.visible;
  const ps=c4Px(8),ph=c4Px(16);SINGc.scale.set(ps,ps,1);SINGh.scale.set(ph,ph,1);
  if(!orbit)orbit=c4Orbit();
  c4gPast.visible=c4gFwd.visible=c4gDots.visible=c4gEnds.visible=false;
  c4gFwd.geometry.setDrawRange(0,0);c4gDots.geometry.setDrawRange(0,0);
  if(thread){const P=c4gZGeo.attributes.position.array,b=orbit.pts;
    for(let i=0;i<b.length;i++){P[i*3]=b[i][0];P[i*3+1]=b[i][1];P[i*3+2]=b[i][2];}
    c4gZGeo.setDrawRange(0,b.length);c4gZGeo.attributes.position.needsUpdate=true;c4gZ.computeLineDistances();c4gZ.visible=true;}
  else c4gZ.visible=false;
  c4EnsureCopies();
  let shown=0,step=null;
  const c4Count=Math.max(0,Math.min(10,S.gCount|0));
  if(microOn&&has&&c4Count>0&&play>1e-4){
    const obj=orbit.at(play);
    const api=window.UM_C4_GHOST;
    step=C4_LIVE?c4LiveStep(orbit,obj,play,c4Count):(api&&api.c4GhostStep?api.c4GhostStep(c4GhostState,{obj:obj,path:orbit.pts,play:play,n:c4Count}):null);
    if(!step){
      const span=Math.min(play,c4Count*SG.step),copies=[];
      for(let k=1;k<=c4Count;k++){const tk=Math.max(0,play-span*(k/c4Count));copies.push({k,f:play-tk,u:tk,day:tk,pos:orbit.at(tk)})}
      step={obj:obj,play:play,copies,markers:[orbit.pts[0],orbit.pts[orbit.pts.length-1]],sideLine:false,tau:0,n:c4Count,len:span,span:span};
    }
    c4GhostState=step;
    const gain=sgGain(N1),R=C4O.R*(core.scale.x||1)*(S.volC4||1)*(S.gSize||1); /* v22.22: the Class 4 ghost keeps its object's size, and Fantôme › Taille */
    step.copies.forEach((cp,i)=>{
      const c=C4SG[i];if(!c)return;
      const g=api&&api.shade?api.shade(cp.day,play,step.span):(play-cp.day<-1e-4?0:(()=>{const org=Math.max(0,play-step.span)-SG.orgPad,sp=Math.max(.001,play-org),t=Math.max(0,Math.min(1,(cp.day-org)/sp));return .1*(1-t)+t})());
      if(!(g>0)){c.root.visible=false;return}
      const attr=c4AttrAt(cp.u);if(!attr){c.root.visible=false;return}
      c4SetCopyShape(c,attr.shape);
      const lum=ghostLum(),tone=(0.35+0.65*g)*Math.min(2,Math.max(1,lum)),a=Math.min(1,gain*g*lum); /* v22.02: ghost volume = luminous intensity */
      c.faceMat.color.setRGB(attr.color[0]*tone,attr.color[1]*tone,attr.color[2]*tone);
      c.edgeMat.color.copy(c.faceMat.color);
      c.faceMat.opacity=a;c.edgeMat.opacity=a;
      c.root.position.set(cp.pos[0],cp.pos[1],cp.pos[2]);
      c.root.rotation.order='YXZ';
      c.root.rotation.set(attr.pitch,Math.PI/2-AZ(c4HeadX(cp.u)),-attr.roll);
      c.root.scale.set(R,R*attr.stretch,R);
      c.root.visible=true;shown++;
    });
    for(let i=step.copies.length;i<C4SG.length;i++)C4SG[i].root.visible=false;
    const E=c4gEnds.geometry.attributes.position.array,a=step.markers[0],b=step.markers[1];
    E[0]=a[0];E[1]=a[1];E[2]=a[2];E[3]=b[0];E[4]=b[1];E[5]=b[2];
    c4gEnds.geometry.setDrawRange(0,2);c4gEnds.geometry.attributes.position.needsUpdate=true;c4gEnds.visible=true;
    window.__UM_C4ORBIT.obj=step.obj.map(x=>+x.toFixed(5));
    window.__UM_C4ORBIT.sideLine=0;
    window.__UM_C4ORBIT.moved=step.moved?1:0;
    window.__UM_C4ORBIT.mode=step.live?'live':'short';
    window.__UM_C4ORBIT.copies=step.n;
    window.__UM_C4ORBIT.len=step.len;
    window.__UM_C4ORBIT.tau=step.tau;
  }else C4SG.forEach(c=>c.root.visible=false);
  C4GH.visible=!!(microOn&&has&&(c4gEnds.visible||shown));
  if(window.__C4LIVE){const live=orbit.at(play);
    window.__C4LIVE.ghost={on:C4GH.visible?1:0,drift:+(has?zD:0).toFixed(5),fwd:0,dots:0,line:0,copies:shown,n:c4Count,len:+(step&&step.span||0).toFixed(4),tau:0,markers:c4gEnds.visible?1:0,sens:+MCG.sens.toFixed(4),path:step&&step.live?'live':'court',mode:step&&step.live?'live':'short',lenMin:+(step&&step.lenMin||0).toFixed(5),lenMax:+(step&&step.lenMax||0).toFixed(5),singularite:[0,0,0],live:live.map(x=>+x.toFixed(5)),sideLine:0};
    window.__C4LIVE.z0pos=live.map(x=>+x.toFixed(5));}
}
function relBlock(){
  const r=REL;
  if(r.own)return `<dl class="kv"><dt>Lecture relative</dt><dd>${r.indep?'indépendante':'ouvert seul · ratio 1'}</dd></dl><p class="note">${r.indep?`Le point d'entrée du drill-down ne mesure pas ce système avec les mêmes lignes (${esc(r.miss.join(', '))}) : il se lit seul, avec son propre Z-ZERO (Éric, 15 nov.).`:`Ce système est son propre point d'entrée : micro et macro se lisent de la même façon. Dans le microcosme, l'objet central parcourt la progression Z0 transposée.`}</p>`;
  return `<dl class="kv"><dt>Point d'entrée du drill-down</dt><dd>${esc(r.name)}</dd><dt>Z-ZERO relatif(T₀)</dt><dd>${f8r(r.zz[0])} / ${f8r(r.ezz[0])}</dd><dt>Z-ZERO relatif(T₁)</dt><dd>${f8r(r.zz[1])} / ${f8r(r.ezz[1])}</dd><dt>Ratio T₀ → T₁</dt><dd class="big">${f8r(r.ratio[0])} → ${f8r(r.ratio[1])}</dd></dl>
    <p class="note">Ce système lu avec la mesure de ${esc(r.name)} (ses lignes et ses seuils à cinq zones), divisé par le Z-ZERO de ${esc(r.name)} (Éric, 15 nov.). Déplacer les seuils au point d'entrée règle ce ratio. Le microcosme porte cette lecture ; la chambre extérieure, la lecture absolue. Le choc micro − macro reste la lecture : x ${f8r(MC4[0])} → ${f8r(MC4[10])}, y ${f8r(MC4[1])} → ${f8r(MC4[11])}, z ${f8r(MC4[2])} → ${f8r(MC4[12])}. La position relative vivante de l'objet central suit la progression Z0 transposée.</p>`;
}
function relRow1(i){
  const p0=PRES[i*F+S.T0],p1=PRES[i*F+S.T1];
  return `<dl class="kv"><dt>Lecture relative · ${esc(REL.name)}</dt><dd>${p0?f8r(VIR[i*2]/REL.ezz[0]):'—'} → ${p1?f8r(VIR[i*2+1]/REL.ezz[1]):'—'}</dd></dl>`;
}
const C3=[],C3O=[],C3LB=[]; /* v21.47: C3LB keeps each container's name tag so a new colour chart can repaint it */
let C3DIAG=null; /* rev. 23.12: the dashed diagonal Ω–Σ–α is a line between objects: its own layer, off on opening */
{const pts=[];for(let s=0;s<=240;s++){const t=-1+2*s/240;pts.push(W3(AZ(t),2-t,t))}
 const g=new THREE.BufferGeometry().setFromPoints(pts),l=C3DIAG=new THREE.Line(g,new THREE.LineDashedMaterial({color:0xa6dcff,transparent:true,opacity:.45,dashSize:.05,gapSize:.05}));l.computeLineDistances();G.c3.add(l);}
for(let z=0;z<5;z++){
  const t=C3T[z],p=W3(AZ(t),2-t,t),g=new THREE.Group();g.position.copy(p);
  if(C3ON[z]){
    const orient=new THREE.Group(),spin=new THREE.Group(),body=new THREE.Group();g.add(orient);orient.add(spin);spin.add(body);
    C3O[z]={kind:3,idx:z,R:.3,root:g,orient,spin,body,a:AZ(t),shape:-1,spinA:0,
      faceMat:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide}),
      edgeMat:new THREE.LineBasicMaterial({color:ZCOL[z],transparent:true,opacity:.85})};
    /* A container leads to no other system: one horizontal ring, in its own colour. */
    C3O[z].rings=addRings(g, makeRings(C3O[z].R, false, ZCOL[z]));
  } else {const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(.3,1)),new THREE.LineDashedMaterial({color:0x8b98ad,transparent:true,opacity:.35,dashSize:.025,gapSize:.03}));e.computeLineDistances();g.add(e);}
  const lb=label(C3SYM[z],C3ON[z]?ZCOL[z]:'#8b98ad',C3ON[z]?.2:.16);lb.position.set(0,0,0);g.add(lb);C3LB[z]=lb;
  g.add(hitSphere(.33,{kind:3,idx:z}));
  G.c3.add(g);C3.push(g);
}

/* Shapes by zone: Ω merkaba, φ⁻ octahedron, Σ cube, φ⁺ tetrahedron, α dodecahedron */
const GEO={};
const VTXM=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,1,1).normalize(),new THREE.Vector3(0,1,0)));
function geo(z,R){
  const key=z+':'+R;if(GEO[key])return GEO[key];
  let faces;
  if(z===0){const a=new THREE.TetrahedronGeometry(R),b=new THREE.TetrahedronGeometry(R);b.rotateZ(Math.PI/2);faces=[a,b]}
  else if(z===1)faces=[new THREE.OctahedronGeometry(R)];
  else if(z===2){const s=2*R/Math.sqrt(3);faces=[new THREE.BoxGeometry(s,s,s)]}
  else if(z===3)faces=[new THREE.TetrahedronGeometry(R)];
  else faces=[new THREE.DodecahedronGeometry(R)];
  /* Rotation axis (Éric, v20.2): through the vertices, never the faces. Dodecahedron α vertex to opposite vertex; merkaba Ω tip to tip;
     tetrahedron φ⁺ vertex up, rolling on its base; octahedron φ⁻ already vertex to vertex; cube Σ alone sits flat on a face. */
  if(z===0||z===3||z===4)faces.forEach(f=>f.applyMatrix4(VTXM));
  return GEO[key]={faces,edges:faces.map(f=>new THREE.EdgesGeometry(f))};
}
const LV={stretch:[.55,.78,1,1.28,1.6],pitch:[-32,-16,0,16,32].map(x=>x*Math.PI/180),roll:[-32,-16,0,16,32].map(x=>x*Math.PI/180),spin:[-2.4,-1,0,1,2.4],sat:[.06,.3,.55,.8,1]};
const DENS=(N1+NC+5)>1234?Math.sqrt(1234/(N1+NC+5)):1;
C4O.R=4*(.1*DENS); /* rev. 23.11: the central object = four times a Class 1 object (Class 1 = 0,1 × DENS) */
core.add(hitSphere(C4O.R*1.15,{kind:4}));
/* Central Class 4 carries one horizontal ring on every floor, including the Hub.
   Two clicks still climb a bloom layer, or leave for the parent floor. */
C4O.rings=addRings(core, makeRings(C4O.R, false, 0xe8c872));
/* Finance stays the opening Class 4. Art and Sports are siblings beside the
   galaxy: they are not members, so they never enter its aggregate or its drift. */
/* v21.09 — Finance, Art, Santé and Sport are the top bar, not objects in the scene. */
window.__umSides=[];
window.__umUniverseObjects=0;
/* v21.46 (Éric, voice, 6 Dec 2026, 16 h 58 – 16 h 59: « when we open Sport, the two options [FIFA and the NHL] must be much easier
   to see and to tell apart; right now they are nearly invisible in the galaxy »). On the Sport floor only, each Class 1 that is a door
   (LNH, Football) is drawn SPORTDOOR (4) times larger, the size of the central Class 4, and carries its own name tag above it, in its own colour. Canon sizes (R) unchanged:
   display only. Every other floor is untouched. */
const SPORTSYS=SYS.id==='sports',SPORTDOOR=4,SPORTTAG=['#a6dcff','#9be39b','#7fe0d0','#e6a6ff','#ffb347']; /* v21.54: a third visible sport (NFL) gets its own colour, distinct from the placeholders'; v21.55: the fourth (MLB) takes the colour the Baseball placeholder had */
/* v21.49 (Éric, 7 Dec 2026, 17 h 17 – 17 h 20, YB1 version 3): on the Sport floor every object but the central Class 4 is a Class 2.
   Each sport (LNH, FIFA, cricket, baseball, basketball, rugby) is one Class 2 of the same size: SPORTC2 × the Class 2 radius, which is
   the size the v21.46–v21.47 Sport objects already had (0,4 × DENS), so they stay as easy to see. The sports with data (LNH, FIFA)
   are the « ind » cards of this floor (silos.js), doors to their floor; their Class 1 rows still carry the measure but are not drawn
   (no Class 1 until the whole of the players is available). The envelopes « Sport » and « Sports » stay at the canon size. */
const SPORTC2SYS=SPORTSYS&&!!SYS.sportClass2,SPORTC2=2;
const sportCard=idx=>SPORTC2SYS&&CARDS[idx]&&CARDS[idx].ty==='ind';
function makeObj(kind,idx){
  const R=(kind===1?.1:.2)*DENS;
  const root=new THREE.Group(),orient=new THREE.Group(),spin=new THREE.Group(),body=new THREE.Group();
  root.add(orient);orient.add(spin);spin.add(body);
  const faceMat=kind===1?new THREE.MeshStandardMaterial({color:0xffffff,flatShading:true,metalness:.05,roughness:.55,transparent:true,opacity:1})
    :new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide});
  const edgeMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:1});
  const hit=hitSphere(R*1.55,{kind,idx});root.add(hit);
  const o={kind,idx,R,root,orient,spin,body,faceMat,edgeMat,hit,shape:-1,spinA:Math.random()*6.28,cur:null};
  const door=(kind===1&&!!(TK[idx]&&TK[idx].floor))||(kind===2&&!!class2Floor(idx));
  o.rings=addRings(root, makeRings(R, door));
  if(kind===2){
    const c=CARDS[idx];
    /* the identifier sits inside the object, not beside it (règle commune 1) */
    const star=c.ty==='mine'; /* v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 15): a gathered Class 2 wears a five-point star, never its name */
    const cw=c.ty==='cardw'?c.cardw:null; /* v21.89: a cardinal wears ⚖ and its side (⚖+ green, ⚖− red; ⚖++ … when a cardinal is cut again) */
    const ltx=star?'★':cw?cw.tag:(HK||GC)?c.short:(c.ty==='sec'?'':c.ty==='cty'?'◇ ':'· ')+c.name;
    const lb=label(ltx,star?'#ffd54a':cw?(cw.side==='+'?'#5fd690':'#ff6b6b'):'#e6f2ff',.1,(star||cw)?700:500),asp=lb.scale.x/lb.scale.y,hh=Math.min(R*.36,1.8*R/asp);
    lb.scale.set(hh*asp,hh,1);lb.position.set(0,0,0);lb.material.depthTest=false;lb.renderOrder=8;lb.userData.txt=ltx;o.label=lb;root.add(lb);
  }
  WORLD.add(root);return o;
}
function setShape(o,z){
  if(o.shape===z)return;o.shape=z;
  while(o.body.children.length)o.body.remove(o.body.children[0]);
  const g=geo(z,o.R);
  g.faces.forEach(f=>o.body.add(new THREE.Mesh(f,o.faceMat)));
  g.edges.forEach(e=>o.body.add(new THREE.LineSegments(e,o.edgeMat)));
}
const O1=TK.map((t,i)=>makeObj(1,i));
const O2=CARDS.map((c,i)=>makeObj(2,i));
if(SPORTSYS&&!SPORTC2SYS){let k=0;O1.forEach((o,i)=>{if(!(TK[i]&&TK[i].floor))return;const col=SPORTTAG[k++%SPORTTAG.length];
  const sp=label(TK[i].s,col,.1,700),asp=sp.scale.x/sp.scale.y,hh=o.R*.62;sp.scale.set(hh*asp,hh,1);sp.position.set(0,o.R*1.75,0);
  sp.material.depthTest=false;sp.renderOrder=10;o.ntag=sp;o.ntagCol=col;o.root.add(sp);o.edgeMat.color.set(col)});} /* v21.46 Sport: one tag per door */
if(SPORTC2SYS){let k=0;O2.forEach((o,i)=>{if(!sportCard(i))return;const col=SPORTTAG[k++%SPORTTAG.length];
  const sp=label(CARDS[i].name,col,.1,700),asp=sp.scale.x/sp.scale.y,hh=o.R*.62;sp.scale.set(hh*asp,hh,1);sp.position.set(0,o.R*1.75,0);
  sp.material.depthTest=false;sp.renderOrder=10;o.ntag=sp;o.ntagCol=col;o.root.add(sp);o.edgeMat.color.set(col)});} /* v21.49 Sport: one tag per sport */
/* v21.47 (Éric, voice, 7 Dec 2026, 16 h 21): Sport placeholder sports — each one a single VISIBLE object (body, one horizontal ring,
   its name and « [INCOMPLET] » above it), no Class 2 subdivision, no data, outside every aggregate, placed at random in the galaxy
   (fixed seed: same place on every opening) until real data fills it. Sport floor only. */
const SPORTPH=SPORTSYS&&Array.isArray(SYS.placeholders)?SYS.placeholders:[];
const SPH=new THREE.Group();SPH.name='sport-placeholders';WORLD.add(SPH);
const SPHO=[];
const SPHPOS={cricket:[2.2,-.7,.2],baseball:[-.3,-.85,2.6],basketball:[-2.0,-.5,1.6],rugby:[-1.3,.9,-2.5]}; /* v21.47: random draws (fixed seed) kept clear of LNH, FIFA and the containers */
(function(){if(!SPORTPH.length)return;
  let seed=2147;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
  const R=.1*DENS,cols=['#ffb347','#e6a6ff','#ff8f8f','#f2e08a'],taken=[];
  O1.forEach(o=>taken.push(o.root.position.clone()));O2.forEach(o=>taken.push(o.root.position.clone()));C3.forEach(g=>taken.push(g.position.clone()));
  SPORTPH.forEach((p,i)=>{const col=cols[({cricket:0,baseball:1,basketball:2,rugby:3})[p.id]??(i%cols.length)]; /* v21.55: each placeholder keeps its own colour when Baseball leaves the list */
    const root=new THREE.Group(),body=new THREE.Group();root.add(body);
    const faceMat=SPORTC2SYS?new THREE.MeshBasicMaterial({color:0xdfe6f0,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}) /* v21.49: a Class 2, same look as the others */
      :new THREE.MeshStandardMaterial({color:0xdfe6f0,flatShading:true,metalness:.05,roughness:.55,transparent:true,opacity:.8});
    const edgeMat=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:1});
    const g=geo(1,R);g.faces.forEach(f=>body.add(new THREE.Mesh(f,faceMat)));g.edges.forEach(e=>body.add(new THREE.LineSegments(e,edgeMat)));
    addRings(root,makeRings(R,false));
    const sp=label(p.name+' · [INCOMPLET]',col,.1,700),asp=sp.scale.x/sp.scale.y,hh=R*.62;sp.scale.set(hh*asp,hh,1);sp.position.set(0,R*1.75,0);
    sp.material.depthTest=false;sp.renderOrder=10;root.add(sp);
    root.scale.setScalar(SPORTDOOR);
    let best=null,bd=-1;
    for(let t=0;t<60;t++){const r=1.25+rnd()*1.55,an=rnd()*Math.PI*2,y=(rnd()*2-1)*.75,c=new THREE.Vector3(r*Math.sin(an),y,-r*Math.cos(an));
      let d=1e9;taken.forEach(q=>{d=Math.min(d,q.distanceTo(c))});d=Math.min(d,c.length()+0);if(d>bd){bd=d;best=c}if(d>.9)break}
    if(SPHPOS[p.id])best=new THREE.Vector3(...SPHPOS[p.id]);
    root.position.copy(best);taken.push(best.clone());
    SPH.add(root);SPHO.push({id:p.id,name:p.name,col,root,body})});
})();
window.__umTypeLabel=ty=>ty==='cardw'?'cardinaux ⚖':SYS.sportClass2&&ty==='ind'?'sports':null; /* v21.89: the called cardinals */ /* v21.49: the right panel names the Sport floor's « ind » cards « sports » */
window.__umSportC2=function(){return {on:SPORTC2SYS,sports:O2.filter(o=>sportCard(o.idx)).map(o=>({idx:o.idx,name:CARDS[o.idx].name,floor:class2Floor(o.idx),shown:!!o.root.visible,
  door:!!(o.rings&&o.rings.v),r:+(o.R*o.root.scale.x/(S.volAll*(S.volC2||1))).toFixed(4)})),c1shown:O1.filter(o=>o.root.visible).length,
  placeholders:SPHO.map(o=>({id:o.id,r:+(.1*DENS*o.root.scale.x).toFixed(4)}))}}; /* v21.49 test hook */
window.__umSportPlaceholders=function(){return {visible:(SPORTSYS&&SYS.visibleSports)||[],placeholders:SPHO.map(o=>({id:o.id,name:o.name,col:o.col,
  inScene:!!(o.root.parent&&SPH.visible&&o.root.visible),body:o.body.children.length>0,ring:o.root.children.some(c=>c.name==='um-ring-h'),
  door:o.root.children.some(c=>c.name==='um-ring-v'),scale:+o.root.scale.x.toFixed(3),pos:o.root.position.toArray().map(x=>+x.toFixed(3))}))}}; /* v21.47 test hook */

/* Cardinal trails (they lead the dance) */
const TRL=48;
const trails=CARDS.map(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TRL*3),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xa6dcff,transparent:true,opacity:.12}));G.trails.add(l);return l});
/* Links: chain from a selection to its cardinals or members */
const LCAP=(HK||GC)?Math.max(260,(N1+NC)*2+4):260;
const linkGeo=new THREE.BufferGeometry();linkGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(LCAP*3),3));
const links=new THREE.LineSegments(linkGeo,new THREE.LineBasicMaterial({color:0xe8c872,transparent:true,opacity:.4}));G.links.add(links);
/* LNH: club ↔ club links, one per off-season move (last club of T₀ → first club of T₁), from the old club (amber) to the new (blue) */
const XF=[];if(HK)TK.forEach((t,i)=>{if(t.cl[0]&&t.cl[1]){const a=t.cl[0][t.cl[0].length-1],b=t.cl[1][0];if(a!==b)XF.push({i,a:CIX['club:'+a],b:CIX['club:'+b]})}});
const xGeo=new THREE.BufferGeometry();xGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(Math.max(2,XF.length*2)*3),3));
{const col=new Float32Array(Math.max(2,XF.length*2)*3),A=new THREE.Color('#ffb347'),B=new THREE.Color('#a6dcff');for(let k=0;k<XF.length;k++){col.set([A.r,A.g,A.b],k*6);col.set([B.r,B.g,B.b],k*6+3)}xGeo.setAttribute('color',new THREE.BufferAttribute(col,3))}
const xhGeo=xGeo.clone();
const xLines=new THREE.LineSegments(xGeo,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.22,depthWrite:false}));xLines.visible=false;G.links.add(xLines);
const xHi=new THREE.LineSegments(xhGeo,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.95,depthWrite:false}));xHi.visible=false;G.links.add(xHi);
function applyXfer(){
  if(!HK||!S.layers.xfer){xLines.visible=xHi.visible=false;return}
  const P=xGeo.attributes.position.array,Ph=xhGeo.attributes.position.array,s=S.sel;let n=0,m=0;
  for(const x of XF){const oa=O2[x.a],ob=O2[x.b];if(!oa.root.visible||!ob.root.visible)continue;
    const hi=s&&((s.kind===2&&(s.idx===x.a||s.idx===x.b))||(s.kind===1&&s.idx===x.i)),pa=oa.root.position,pb=ob.root.position,A=hi?Ph:P,k=hi?m++:n++;
    A[k*6]=pa.x;A[k*6+1]=pa.y;A[k*6+2]=pa.z;A[k*6+3]=pb.x;A[k*6+4]=pb.y;A[k*6+5]=pb.z}
  xGeo.setDrawRange(0,n*2);xhGeo.setDrawRange(0,m*2);xGeo.attributes.position.needsUpdate=true;xhGeo.attributes.position.needsUpdate=true;
  xLines.visible=n>0;xHi.visible=m>0;xLines.material.opacity=s&&(s.kind===1||s.kind===2)?.08:.22;
}
/* LNH: the transfer trail (Éric, 10 Nov.). A player who changes club stays the same object; only the logo inside it changes,
   and his trail from T₀ stays drawn behind him, amber at the old club's take, blue toward the new one. */
const PTS=14,PTR=XF.map(x=>x.i),PTC=XF.map(x=>[x.a,x.b]);
function ptMake(op){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(Math.max(1,PTR.length)*PTS*6),3));
  const col=new Float32Array(Math.max(1,PTR.length)*PTS*6),A=new THREE.Color('#ffb347'),B=new THREE.Color('#a6dcff'),c=new THREE.Color();
  for(let k=0;k<PTR.length;k++)for(let s=0;s<PTS;s++){c.copy(A).lerp(B,s/PTS);col.set([c.r,c.g,c.b],(k*PTS+s)*6);c.copy(A).lerp(B,(s+1)/PTS);col.set([c.r,c.g,c.b],(k*PTS+s)*6+3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:op,depthWrite:false}));l.visible=false;G.links.add(l);return l}
const ptLines=ptMake(.16),ptHi=ptMake(.6); /* rev. 23.17: temporal trail faded */
const _pp={x:0,y:0,z:0};
function hkPosAt(i,d0,d1,u,out){const b=i*F;if(!PRES[b+d0]||!PRES[b+d1])return false;const A=(b+d0)*10,B=(b+d1)*10;
  const X=zp(V,A,B,d0,d1,u,0),Y=zp(V,A,B,d0,d1,u,1),Z=zp(V,A,B,d0,d1,u,2),a=AZ(X),r=2-Z;out.x=r*Math.sin(a);out.y=Y;out.z=-r*Math.cos(a);
  if(S.layers.spacing&&!S.ghost){const q=i*6;out.x+=OFF1[q]*(1-u)+OFF1[q+3]*u;out.y+=OFF1[q+1]*(1-u)+OFF1[q+4]*u;out.z+=OFF1[q+2]*(1-u)+OFF1[q+5]*u}return true}
function applyPTrail(){
  if(!HK||!S.layers.ptrail||!PTR.length){ptLines.visible=ptHi.visible=false;return}
  const d0=S.T0,d1=S.T1,t=S.ghost?Math.max(0,Math.min(1,gCur()-d0)):S.prog,s=S.sel;
  const P=ptLines.geometry.attributes.position.array,Q=ptHi.geometry.attributes.position.array;let n=0,m=0;
  if(t>0)for(let k=0;k<PTR.length;k++){const i=PTR[k],o=O1[i];if(!o.root.visible)continue;
    const hi=s&&((s.kind===1&&s.idx===i)||(s.kind===2&&(s.idx===PTC[k][0]||s.idx===PTC[k][1])));
    const A=hi?Q:P;let q=hi?m:n,ok=true,px,py,pz;
    for(let j=0;j<=PTS&&ok;j++){ok=hkPosAt(i,d0,d1,t*j/PTS,_pp);if(!ok)break;
      if(j===PTS){_pp.x=o.root.position.x;_pp.y=o.root.position.y;_pp.z=o.root.position.z}
      if(j>0){const b=(q*PTS+j-1)*6;A[b]=px;A[b+1]=py;A[b+2]=pz;A[b+3]=_pp.x;A[b+4]=_pp.y;A[b+5]=_pp.z}px=_pp.x;py=_pp.y;pz=_pp.z}
    if(ok){if(hi)m++;else n++}}
  ptLines.geometry.setDrawRange(0,n*PTS*2);ptHi.geometry.setDrawRange(0,m*PTS*2);
  ptLines.geometry.attributes.position.needsUpdate=ptHi.geometry.attributes.position.needsUpdate=true;
  ptLines.visible=n>0;ptHi.visible=m>0;ptLines.material.opacity=s&&(s.kind===1||s.kind===2)?.12:.42;
}
/* Year path of the selection */
const pathGeo=new THREE.BufferGeometry();pathGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(F*3),3));
const yearPath=new THREE.Line(pathGeo,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.14}));WORLD.add(yearPath);
let pathN=0,pathD0=0;
/* Ghost (Fantôme) v19: ghosts laid at equal steps of the clock column's cumulative amount, all of one size; cardinal trails drawn session by session. */
const GHOST={};
{
  const g=new THREE.BufferGeometry();
  GHOST.cap=0;
  g.setDrawRange(0,0);
  const m=new THREE.ShaderMaterial({
    uniforms:{uCur:{value:0},uT0:{value:0},uTau:{value:0},uGain:{value:.5},uScale:{value:600},uSel:{value:-1},uD:{value:.01},uPx:{value:1.6}},
    vertexShader:`attribute float aDay;attribute vec3 aCol;attribute float aTk;attribute float aOut;
uniform float uCur;uniform float uT0;uniform float uTau;uniform float uGain;uniform float uScale;uniform float uSel;uniform float uD;uniform float uPx;
varying vec3 vCol;varying float vA;varying float vPs;varying float vOut;
void main(){
  float age=uCur-aDay;vCol=aCol;vOut=aOut;
  if(age<-0.0001||aDay<uT0-0.0001){gl_Position=vec4(2.0,2.0,2.0,1.0);gl_PointSize=0.0;vA=0.0;vPs=0.0;return;}
  float a=uGain*(uTau>0.0?exp(-age/uTau):1.0);
  if(uSel>-0.5){a=abs(aTk-uSel)<0.5?min(1.0,max(a,0.08)*2.2):a*0.22;}
  vA=a;
  vec4 mv=modelViewMatrix*vec4(position,1.0);
  gl_Position=projectionMatrix*mv;
  float ps=max(uPx,uD*uScale/max(0.001,-mv.z));
  gl_PointSize=ps;vPs=ps;
}`,
    fragmentShader:`varying vec3 vCol;varying float vA;varying float vPs;varying float vOut;
void main(){vec2 p=gl_PointCoord*2.0-1.0;float r=length(p);if(r>1.0||vA<0.002)discard;
  float aa=min(0.5,2.0/max(1.0,vPs));float e=1.0-smoothstep(1.0-aa,1.0,r);
  float b=0.62+0.38*(1.0-r*r);
  if(vOut>0.5){float w=max(0.34,1.6/max(1.0,vPs));b=smoothstep(1.0-w-aa,1.0-w,r);} /* outside the law: hollow */
  gl_FragColor=vec4(vCol,clamp(vA*e*b,0.0,1.0));}`,
    transparent:true,depthWrite:false,blending:THREE.NormalBlending});
  GHOST.pts=new THREE.Points(g,m);GHOST.pts.frustumCulled=false;GHOST.pts.visible=false;GHOST.pts.renderOrder=2;WORLD.add(GHOST.pts);
  const ns=Math.max(2,NC*Math.max(0,F-1)*2),tg=new THREE.BufferGeometry();
  [['position',3],['aOther',3],['aDay',1],['aOD',1],['aCol',3],['aTy',1],['aCi',1]].forEach(([k,w])=>tg.setAttribute(k,new THREE.BufferAttribute(new Float32Array(ns*w),w)));
  tg.setDrawRange(0,0);
  const tm=new THREE.ShaderMaterial({
    uniforms:{uCur:{value:0},uT0:{value:0},uTau:{value:20},uOp:{value:.3},uTy:{value:new THREE.Vector3(1,1,0)},uSel:{value:-1}},
    vertexShader:`attribute vec3 aOther;attribute float aDay;attribute float aOD;attribute vec3 aCol;attribute float aTy;attribute float aCi;
uniform float uCur;uniform float uT0;uniform float uTau;uniform float uOp;uniform vec3 uTy;uniform float uSel;
varying vec3 vCol;varying float vA;
void main(){
  vec3 p=position;float a=uOp;float lo=min(aDay,aOD);vCol=aCol;
  if(lo<uT0-0.5||lo>uCur){a=0.0;}
  else if(aDay>uCur){p=mix(aOther,position,clamp((uCur-aOD)/max(0.001,aDay-aOD),0.0,1.0));}
  float age=max(0.0,uCur-min(aDay,uCur));
  float fade=uTau>0.0?max(0.16,exp(-age/(uTau*2.0))):1.0;
  float on=aTy<0.5?uTy.x:(aTy<1.5?uTy.y:uTy.z);
  a*=fade*on;
  if(uSel>-0.5){a*=abs(aCi-uSel)<0.5?1.6:0.25;}
  vA=a;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
}`,
    fragmentShader:`varying vec3 vCol;varying float vA;
void main(){if(vA<0.003)discard;gl_FragColor=vec4(vCol,min(1.0,vA));}`,
    transparent:true,depthWrite:false});
  GHOST.trl=new THREE.LineSegments(tg,tm);GHOST.trl.frustumCulled=false;GHOST.trl.visible=false;GHOST.trl.renderOrder=1;WORLD.add(GHOST.trl);
}
/* Real ghosts (Éric, 9 Nov.): a ghost is a faint copy of the object itself — its shape, colour, saturation, stretch and tilts
   at that point of its path — at the canon size of the object. The clock column (volume first) sets only how densely the
   copies appear along the line. Ghosts carry no symbol and no information: those stay with the leading object.
   Thrown ghosts (the throw ahead) are drawn hollow: edges only. */
function makeReps(){
  const U={uCur:{value:0},uT0:{value:0},uTau:{value:0},uGain:{value:.5},uSel:{value:-1},uSize:{value:1},uAll:{value:0},uMulti:{value:0},uRest:{value:1},uLum:{value:1}}; /* v21.53: uRest = intensity of what is not selected */
  const VS=`attribute vec3 iPos;attribute vec4 iQ;attribute float iS;attribute vec3 iCol;attribute float aDay;attribute float aTk;attribute float aOut;attribute float aOrg;attribute float aVol;attribute float aScale;attribute float aPick;
uniform float uCur;uniform float uT0;uniform float uTau;uniform float uGain;uniform float uSel;uniform float uSize;uniform float uFace;uniform float uAll;uniform float uMulti;uniform float uRest;uniform float uLum;
varying vec3 vCol;varying float vA;
vec3 qrot(vec4 q,vec3 v){return v+2.0*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){
  float age=uCur-aDay;
  bool hide=(uAll<0.5&&(age<-0.0001||aDay<uT0-0.0001))||(uFace>0.5&&aOut>0.5);
  if(hide){gl_Position=vec4(2.0,2.0,2.0,1.0);vA=0.0;vCol=vec3(0.0);return;}
  float a=uGain*((uAll<0.5&&uTau>0.0)?exp(-age/uTau):1.0);
  /* Gradient (Grok spec, 9 Nov.): the head is the brightest, the light fades back to the origin, the faintest mark that is still visible.
     If the trail fades correctly from head to origin, the Z0 transposition is coherent: the gradient is the built-in check. */
  float g=1.0;if(uAll<0.5){float span=max(0.001,uCur-aOrg);g=mix(0.1,1.0,clamp((aDay-aOrg)/span,0.0,1.0));}
  a*=g*aVol;
  if(uMulti>0.5){a=aPick>0.5?min(1.0,max(a,0.12)*2.2):a*0.22*uRest;}
  else if(uSel>-0.5){a=abs(aTk-uSel)<0.5?min(1.0,max(a,0.12)*2.2):a*0.22*uRest;}
  vA=a*(uFace>0.5?0.3:1.0)*uLum;vCol=iCol*(0.35+0.65*g)*min(2.0,max(1.0,uLum)); /* v22.02: uLum = ghost luminous intensity (Volume > Fantome), size untouched */
  vec3 p=position*uSize*aScale;p.y*=iS;p=qrot(iQ,p)+iPos;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
}`;
  const FS=`varying vec3 vCol;varying float vA;void main(){if(vA<0.004)discard;gl_FragColor=vec4(vCol,min(1.0,vA));}`;
  const mf=new THREE.ShaderMaterial({uniforms:Object.assign({},U,{uFace:{value:1}}),vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const me=new THREE.ShaderMaterial({uniforms:Object.assign({},U,{uFace:{value:0}}),vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false});
  const R=.1*DENS,set={U,zones:[],group:new THREE.Group(),n:0};WORLD.add(set.group);set.group.visible=false;
  for(let z=0;z<5;z++){const g=geo(z,R),Z={objs:[]};
    const mk=(base,isFace)=>{const ig=new THREE.InstancedBufferGeometry();if(base.index)ig.setIndex(base.index);ig.setAttribute('position',base.attributes.position);ig.instanceCount=0;
      const o=isFace?new THREE.Mesh(ig,mf):new THREE.LineSegments(ig,me);o.frustumCulled=false;o.renderOrder=isFace?1:2;set.group.add(o);Z.objs.push(o)};
    g.faces.forEach(f=>mk(f,true));g.edges.forEach(e=>mk(e,false));set.zones.push(Z)}
  const AT={iPos:3,iQ:4,iS:1,iCol:3,aDay:1,aTk:1,aOut:1,aOrg:1,aVol:1,aScale:1,aPick:1};
  const ATKEYS=Object.keys(AT);
  const pools=set.zones.map(()=>({cap:0,attrs:null}));
  const scratch={pos:[0,0,0],q:[0,0,0,1],s:1,col:[1,1,1],day:0,tk:0,out:0,org:0,vol:1,sc:1,pick:0};
  const per=[[],[],[],[],[]];
  set.fill=function(list){
    for(let z=0;z<5;z++)per[z].length=0;
    for(let k=0;k<list.n;k++){const z=list.zone(k);if(z>=0&&z<5)per[z].push(k)}
    set.n=0;
    for(let z=0;z<5;z++){
      const ix=per[z],n=ix.length,P=pools[z];
      set.n+=n;
      if(n===0){
        set.zones[z].objs.forEach(ob=>{ob.geometry.instanceCount=0;ob.geometry._maxInstanceCount=0});
        continue;
      }
      if(!P.attrs||n>P.cap){
        const cap=Math.max(n,Math.ceil(n*1.25)+16);
        P.cap=cap;P.attrs={};
        ATKEYS.forEach(key=>{P.attrs[key]=new THREE.InstancedBufferAttribute(new Float32Array(cap*AT[key]),AT[key])});
        set.zones[z].objs.forEach(ob=>{const g=ob.geometry;ATKEYS.forEach(key=>g.setAttribute(key,P.attrs[key]))});
      }
      const A=P.attrs;
      for(let m=0;m<n;m++){
        scratch.sc=1;scratch.pick=0;
        list.get(ix[m],scratch);
        A.iPos.array[m*3]=scratch.pos[0];A.iPos.array[m*3+1]=scratch.pos[1];A.iPos.array[m*3+2]=scratch.pos[2];
        A.iQ.array[m*4]=scratch.q[0];A.iQ.array[m*4+1]=scratch.q[1];A.iQ.array[m*4+2]=scratch.q[2];A.iQ.array[m*4+3]=scratch.q[3];
        A.iS.array[m]=scratch.s;
        A.iCol.array[m*3]=scratch.col[0];A.iCol.array[m*3+1]=scratch.col[1];A.iCol.array[m*3+2]=scratch.col[2];
        A.aDay.array[m]=scratch.day;A.aTk.array[m]=scratch.tk;A.aOut.array[m]=scratch.out;
        A.aOrg.array[m]=scratch.org;A.aVol.array[m]=scratch.vol;A.aScale.array[m]=scratch.sc||1;A.aPick.array[m]=scratch.pick||0;
      }
      ATKEYS.forEach(key=>{A[key].needsUpdate=true});
      /* v22.01: three.js draws min(instanceCount, _maxInstanceCount); undefined made it NaN, so pooled ghost buffers were never drawn */ set.zones[z].objs.forEach(ob=>{ob.geometry.instanceCount=n;ob.geometry._maxInstanceCount=P.cap});
    }
  };
  return set;
}
const REP=makeReps(),THRREP=makeReps(),EMPTYL={n:0,zone:()=>-1,get:()=>{}};
/* v20.75 (Éric, 16 Nov 2026): the short ghost (fantôme court). A system with only T₀ and T₁ gets about 8 faint copies of
   each object, close behind it, on the general direction of its move from T₀ to T₁. One condensation rule for every object
   (the copies cover SGL of its own move), so the trails stay comparable. Same real copies as the long ghost (makeReps);
   the long ghost is unchanged when the sequence has enough sessions. Not the substitute renderer removed on 12 Nov. */
/* v20.83 (Éric, 19 Nov 2026): every two-take animation carries it, Finance (the Hub) included: there only the Class 1 objects
   the bloom has opened get copies, rebuilt at each bloom step. Copies 12 % brighter (SGK), same falloff and placement. */
/* v20.84 (Éric, 19 Nov 2026, after the 23 h 13 report): the copies follow the object on its real path (the same dial
   interpolation as applyObj, eased per axis), right behind where it is now, and are rebuilt as the run advances or the
   slider moves, so the trail shows during the whole animation and at any paused position (T₁ included). Spacing keeps the
   v20.75 rule: copy k sits k/8 of SGL of the object's own move behind it along the path, so fast phases do not stretch
   the trail (never closer than SGMIN, about one object radius, so small moves still show outside the object); an
   object that has not yet travelled that far shows only the copies it has earned. Zone cards on Finance sit still: no
   copies. One gain for every system, SGG × SGK = 0.504 (v20.83 used SGK × 0.22–0.55 by system size). Reduce Motion never
   autoplays and opens at T₁ (unchanged): the trail is now drawn there and at any slider position. */
/* v21.18 restores the short recipe from v20.75 (f533423) and v20.83 (0512164):
   8 copies, 35 % of the T₀→T₁ move, straight behind T₁, no exponential fade (tau 0),
   gain SGK × clamp(0.22, 0.55, 0.5·√(101/N)). v20.84 (d7bcd99) made the trail follow
   the whole run (24 steps, 0.09 floor) and set gain to SGK×0.45 = 0.504. */
/* v21.97 (Éric, voice, 21 Dec 2026): Bounded Multi-Attribute Ghost Trail along the cycloidal F-curve.
   Closed count control: 0 (off, zero CPU/GPU overhead), 5 (default, one behind the other), 10 (max).
   Ghosts trail continuously behind the moving object throughout T₀ → T₁ (never only at the end),
   interpolating ALL physical & angular attributes at each slot parameter t_k: position (X,Y,Z on cycloidal F-curve),
   color + saturation, shape (zone geometry), stretch/squash, and angles (pitch, heading yaw, roll, spin). */
const SGREP=makeReps();
const SG={n:5,min:0,max:10,step:.045,bright:1.12,tau:0,orgPad:.02,vol:1};
function sgGain(n1){return SG.bright*Math.max(.22,Math.min(.55,.5*Math.sqrt(101/Math.max(1,n1))))}
function clampGhostCount(n){const v=Math.round(+n);return Number.isFinite(v)?Math.max(SG.min,Math.min(SG.max,v)):SG.n}
function ghostActive(){
  if(S.T0===S.T1||GCSNAP)return false;
  if((S.gCount|0)<=0)return false;
  const aggGhost=!!(window.__umAgg&&__umAgg.any&&__umAgg.any('ghost'));
  return TWO?(!!S.sghost||aggGhost):(!!S.ghost||aggGhost);
}
function sgPosAt(kind,idx,dA,dB,u){
  const src=kind===2?CV:V,b=idx*F,A=(b+dA)*10,B=(b+dB)*10;
  let X=zp(src,A,B,dA,dB,u,0),Y=zp(src,A,B,dA,dB,u,1),Z=zp(src,A,B,dA,dB,u,2),a=AZ(X),r=2-Z;
  let px=r*Math.sin(a),py=Y,pz=-r*Math.cos(a);
  if(S.layers.spacing&&!S.ghost){
    const OF=kind===2?OFF2:OFF1,q=idx*6,w=1-u;
    px+=OF[q]*w+OF[q+3]*u;py+=OF[q+1]*w+OF[q+4]*u;pz+=OF[q+2]*w+OF[q+5]*u;
  }
  if(SYS.id==='world'){
    const bk=kind===2?bloomK(cardBloom(idx)):(TK[idx]&&TK[idx].bloom?bloomK(TK[idx].bloom):1);
    if(bk<1){px*=bk;py*=bk;pz*=bk}
  }
  if(pathReady(kind,idx)){const st=pathAt(kind,idx,dA+(dB-dA)*u);px=st[0];py=st[1];pz=st[2];a=st[3];
    if(SYS.id==='world'){const bk=kind===2?bloomK(cardBloom(idx)):(TK[idx]&&TK[idx].bloom?bloomK(TK[idx].bloom):1);if(bk<1){px*=bk;py*=bk;pz*=bk}}} /* YB-230 */
  return [px,py,pz,a];
}
function sgAt(i,t){const p=sgPosAt(1,i,S.T0,S.T1,t);return [p[0],p[1],p[2]]}
function sgCardAt(ci,t){const p=sgPosAt(2,ci,S.T0,S.T1,t);return [p[0],p[1],p[2]]}
function syncGhostGap(){}
function publishGhostMetrics(){
  const u=SGREP.U?SGREP.U.uSize.value:1;
  window.__umGhostMetrics={
    gCount:S.gCount|0,gMin:SG.min,gMax:SG.max,gDefault:SG.n,gStep:SG.step,
    prog:+(S.prog||0).toFixed(4),
    uSize:+u.toFixed(6),volAll:+(S.volAll||1).toFixed(6),volC2:+(S.volC2||1).toFixed(6),
    gAll:+(S.gAll||1).toFixed(6),gC2:+(S.gC2||1).toFixed(6),gvol:+(S.gvol||1).toFixed(6),
    c1n:SGREP.c1n|0,c2n:SGREP.c2n|0,total:SGREP.n|0,visible:!!SGREP.group.visible,
    c1Scale:+((SGREP.c1A||0)*u).toFixed(6),c2Scale:+((SGREP.c2A||0)*u).toFixed(6),
    gapC1:!!(document.getElementById('um-ghost-gap')&&!document.getElementById('um-ghost-gap').hidden&&/Classe 1/.test(document.getElementById('um-ghost-gap').textContent)),
    gapC2:!!(document.getElementById('um-ghost-gap')&&!document.getElementById('um-ghost-gap').hidden&&/Classe 2/.test(document.getElementById('um-ghost-gap').textContent))
  };
}
const _sgQ=new THREE.Quaternion(),_sgQs=new THREE.Quaternion(),_sgE=new THREE.Euler(),_sgUP=new THREE.Vector3(0,1,0);
let _sgLastL=[],_sgLastSpan=0,_sgLastOrg=0;
function sgSlotEval(kind,idx,tk,d0,d1,multiSess){
  const src=kind===2?CV:V,P=kind===2?CP:PRES,b=idx*F;
  let dA=d0,dB=d1,u=tk;
  if(multiSess){
    const ck=d0+tk*(d1-d0);
    dA=Math.min(d1,Math.floor(ck));dB=Math.min(d1,dA+1);u=ck-dA;
    if(!P[b+dA]||!P[b+dB]){
      let la=dA;while(la>d0&&!P[b+la])la--;
      let lb=dB;while(lb<d1&&!P[b+lb])lb++;
      if(P[b+la]&&P[b+lb]){dA=la;dB=lb;u=lb>la?Math.max(0,Math.min(1,(ck-la)/(lb-la))):0}
      else if(P[b+d0]&&P[b+d1]){dA=d0;dB=d1;u=tk}
      else return null;
    }
  }
  const A=(b+dA)*10,B=(b+dB)*10;
  const posA=sgPosAt(kind,idx,dA,dB,u);
  const az=posA[3];
  const shape=zoneOf(src[(u<.5?A:B)+3]);
  const Lz=(arr,kk)=>CY(arr[zoneOf(src[A+kk])],arr[zoneOf(src[B+kk])],u);
  const stretch=Lz(LV.stretch,4);
  const pit=Lz(LV.pitch,6),yaw=Math.PI/2-az,rol=Lz(LV.roll,8);
  const spin=-Lz(LV.spin,7)*tk*Math.PI*.5;
  _sgE.set(pit,yaw,-rol,'YXZ');_sgQ.setFromEuler(_sgE);
  if(Math.abs(spin)>1e-5){_sgQs.setFromAxisAngle(_sgUP,spin);_sgQ.multiply(_sgQs)}
  const ca=satRGB(zoneOf(src[A+5]),LV.sat[zoneOf(src[A+9])]),cb=satRGB(zoneOf(src[B+5]),LV.sat[zoneOf(src[B+9])]);
  let r=CY(ca[0],cb[0],u),g=CY(ca[1],cb[1],u),bl=CY(ca[2],cb[2],u);
  if(pathReady(kind,idx)){ /* YB-230 : le fantôme prend l'aspect lissé au même moment ; la queue (moment 0) garde l'objet de T0 */
    const ck=multiSess?d0+tk*(d1-d0):d0+tk*(d1-d0),st=pathAt(kind,idx,ck);
    _sgE.set(st[5],Math.PI/2-st[3],-st[6],'YXZ');_sgQ.setFromEuler(_sgE);
    const spn=-st[7]*tk*Math.PI*.5;if(Math.abs(spn)>1e-5){_sgQs.setFromAxisAngle(_sgUP,spn);_sgQ.multiply(_sgQs)}
    r=st[8];g=st[9];bl=st[10];
    return {pos:[posA[0],posA[1],posA[2]],q:[_sgQ.x,_sgQ.y,_sgQ.z,_sgQ.w],rot:[st[5],Math.PI/2-st[3],-st[6],spn],s:st[4],col:[r,g,bl],shape:zoneOf(src[(ck-d0<(d1-d0)/2?b+d0:b+d1)*10+3]),day:tk,dA,dB,u};
  }
  return {pos:[posA[0],posA[1],posA[2]],q:[_sgQ.x,_sgQ.y,_sgQ.z,_sgQ.w],rot:[pit,yaw,-rol,spin],s:stretch,col:[r,g,bl],shape,day:tk,dA,dB,u};
}
/* v22.01 (Eric: five objects, exactly one behind the other; the maximum is the length of ten objects):
   slots are spaced by arc length along the object's own cycloidal F-curve behind its current position, about one
   ghost diameter apart, so the trail is at most N object lengths long and copies sit one behind the other instead
   of collapsing inside the head when the object moves slowly. If the object has not yet travelled N lengths, the
   copies spread evenly over the path it has travelled since T0. */
const SG_CYCLOID_TIME=true; /* proposed addition, 31 Dec 2026: see sgSlotTimes */
/* Proposed addition (Éric, voice, 31 Dec 2026, 17:13): « the last ghost object, he should still carry the characteristic of the starting
   object. So we have a complete lecture. It's useless if at the end of the run we lose that distinction. So we have five objects and the
   distance between them, to express what happened during that time period, and in what intensity »; « I really want to see something else
   than straight lines in my living ghosts ».
   The n ghosts now cover the whole elapsed run, T₀ → now, at equal steps of time: ghost k is the object itself at the moment cur·(1 − k/n),
   position and every attribute, so the tail ghost is the starting object (place, shape, colour, angles) and the five read the period from
   start to now. Equal time steps on the C2 cycloid make the distance between ghosts the intensity of the move. The whole run shows the
   object's real 3D curve (per-axis C2, the Z0 thread, the cylinder); a trail cut to a short length showed only its last, almost straight piece.
   Replaces the 2 h 13 min–max length set by the ghost volume (that code stays below, behind this flag); the ghost volume keeps brightness. */
const LG_FULL_RUN=true;
const LG_MAX_OBJ=10; /* 1 Jan 2027 (Éric, voice): the trail behind the living object is at most 10 object lengths; 0 = no cap */
const SG_SAMPLES=48;
function sgDiameter(kind,idx){
  const R=(kind===2?.2:.1)*DENS;
  let sc=1;try{sc=ghostMeshAScale(kind,idx)||1}catch(e){}
  const vol=(S.volAll||1); /* v22.02: spacing follows the object's size, never the ghost intensity */
  return Math.max(1e-4,2*R*sc*vol*.92);
}
function sgSlotTimes(kind,idx,cur,nCopy,d0,d1,multiSess){
  const out=new Array(nCopy);
  /* Proposed addition (Éric, voice, 31 Dec 2026, 1 h 35 and 2 h 13): living ghosts on the cycloid timing, trail length set by the ghost volume.
     Range, measured along the object's own path (the cycloidal F-curve, each axis through the existing CY):
     minimum = each ghost overlaps half of the next, nCopy gaps of half the object's size; maximum = the span of 10 objects.
     The ghost volume (Fantôme, S.gAll and the per-object ghost factors) places the length inside that range, on its logarithmic
     slider (×0.25 → minimum, ×16 → maximum; ×1 → 1/3 of the way). The trail never goes back before T0.
     The nCopy ghosts are then laid at equal steps of time between the object and the tail, so their spacing follows the cycloid:
     a gain starts fast and lands softly (spread at the start, bunched at landing), a loss starts slowly and accelerates. */
  if(SG_CYCLOID_TIME&&LG_FULL_RUN){
    /* 1 Jan 2027 (Éric, voice, 03:14 UTC): « the entire result is the total length for the maximum length of 10 objects behind the living
       object ». The trail behind the living object is the whole run, capped at LG_MAX_OBJ object lengths measured along the object's own path.
       The five ghosts sit at equal steps of time inside it (20, 40, 60, 80, 100 % of the trail, counted back from the living object), so their
       spacing follows the cycloid; each still carries every attribute of its own 20 % mark of the run (cur·(1 − k/n), set in emit), so the
       100 % ghost is the starting state. The ghost volume does not change the length. */
    let tb=0;
    if(LG_MAX_OBJ>0){const L=LG_MAX_OBJ*sgDiameter(kind,idx),M=SG_SAMPLES,ts=new Array(M+1),cum=new Array(M+1);let prev=null,total=0,ok=true;
      for(let m=0;m<=M;m++){const t=cur*m/M;ts[m]=t;const ev=sgSlotEval(kind,idx,t,d0,d1,multiSess);if(!ev){ok=false;break}
        if(prev)total+=Math.hypot(ev.pos[0]-prev[0],ev.pos[1]-prev[1],ev.pos[2]-prev[2]);cum[m]=total;prev=ev.pos}
      if(ok&&total>L){const target=total-L;let m=M;while(m>0&&cum[m]>target)m--;
        if(m>=M)tb=ts[M];else{const seg=cum[m+1]-cum[m],fr=seg>1e-12?(target-cum[m])/seg:0;tb=ts[m]+(ts[m+1]-ts[m])*Math.max(0,Math.min(1,fr))}}
      tb=Math.max(0,Math.min(cur,tb));}
    for(let k=1;k<=nCopy;k++)out[k-1]=Math.max(0,cur-(cur-tb)*(k/nCopy));return out}
  if(SG_CYCLOID_TIME){
    const size=sgDiameter(kind,idx),Lmin=nCopy*0.5*size,Lmax=10*size;
    let gv=S.gAll||1;try{gv=(ghostFactor(kind,idx)||gv)*((S.selGhost!==1&&inSelVol(kind,idx))?S.selGhost:1)}catch(e){}
    const f=Math.max(0,Math.min(1,(Math.log2(Math.max(gv,1e-6))+2)/6)),L=Lmin+(Lmax-Lmin)*f;
    const M=SG_SAMPLES,ts=new Array(M+1),cum=new Array(M+1);let prev=null,total=0,ok=true;
    for(let m=0;m<=M;m++){const t=cur*m/M;ts[m]=t;const ev=sgSlotEval(kind,idx,t,d0,d1,multiSess);if(!ev){ok=false;break}
      if(prev)total+=Math.hypot(ev.pos[0]-prev[0],ev.pos[1]-prev[1],ev.pos[2]-prev[2]);cum[m]=total;prev=ev.pos}
    let tb=0;
    if(ok&&total>L){const target=total-L;let m=M;while(m>0&&cum[m]>target)m--;
      if(m>=M)tb=ts[M];else{const seg=cum[m+1]-cum[m],fr=seg>1e-12?(target-cum[m])/seg:0;tb=ts[m]+(ts[m+1]-ts[m])*Math.max(0,Math.min(1,fr))}}
    tb=Math.max(0,Math.min(cur,tb));
    for(let k=1;k<=nCopy;k++)out[k-1]=cur-(cur-tb)*(k/nCopy);
    return out}
  const fallback=()=>{const span=Math.min(cur,nCopy*SG.step);for(let k=1;k<=nCopy;k++)out[k-1]=Math.max(0,cur-span*(k/nCopy));return out};
  const M=SG_SAMPLES,ts=new Array(M+1),cum=new Array(M+1);
  let prev=null,total=0;
  for(let m=0;m<=M;m++){
    const t=cur*m/M;ts[m]=t;
    const ev=sgSlotEval(kind,idx,t,d0,d1,multiSess);
    if(!ev)return fallback();
    if(prev)total+=Math.hypot(ev.pos[0]-prev[0],ev.pos[1]-prev[1],ev.pos[2]-prev[2]);
    cum[m]=total;prev=ev.pos;
  }
  if(!(total>1e-6))return fallback();
  const diam=sgDiameter(kind,idx);
  const look=Math.min(total,nCopy*diam);
  for(let k=1;k<=nCopy;k++){
    const target=total-look*k/nCopy;
    let m=M;while(m>0&&cum[m]>target)m--;
    let t;
    if(m>=M)t=ts[M];
    else{const seg=cum[m+1]-cum[m],f=seg>1e-12?(target-cum[m])/seg:0;t=ts[m]+(ts[m+1]-ts[m])*Math.max(0,Math.min(1,f))}
    out[k-1]=Math.max(0,Math.min(cur,t));
  }
  return out;
}
function sgHasChange(src,A,B){
  for(let k=0;k<10;k++){if(Math.abs(src[B+k]-src[A+k])>1e-5)return true}
  return false;
}
function buildShortGhost(){
  S.sgp=S.prog;S._sgCount=S.gCount|0;
  const clear=()=>{SGREP.c1n=0;SGREP.c2n=0;SGREP.c1A=0;SGREP.c2A=0;_sgLastL=[];_sgLastSpan=0;SGREP.fill(EMPTYL);SGREP.group.visible=false};
  const nCopy=clampGhostCount(S.gCount);
  if(!ghostActive()||nCopy<=0){clear();syncGhostGap(S.T0===S.T1);publishGhostMetrics();return}
  const cur=Math.max(0,Math.min(1,S.prog||0));
  if(cur<=1e-4){clear();syncGhostGap(false);publishGhostMetrics();return}
  const L=[],d0=S.T0,d1=S.T1,HUBW=SYS.id==='world',BL=HUBW?(window.UM_BLOOM|0):0;
  const multiSess=!TWO&&!!S.ghost;
  const span=Math.min(cur,nCopy*SG.step);
  const org=Math.max(0,cur-span)-SG.orgPad;
  _sgLastSpan=span;_sgLastOrg=org;
  const copyN={1:{},2:{}};
  window.__umCopyN=function(kind,idx){const m=copyN[kind];return m&&m[idx]?m[idx]:0};
  const aggOf=(k,i)=>{try{return (window.__umAgg&&__umAgg.of)?__umAgg.of(k,i):'on'}catch(e){return 'on'}};
  const hostOn=k=>!(S.gHostK)||S.gHostK[k]!==false;
  const activeFlag=TWO?S.sghost:S.ghost;
  let c1n=0,c2n=0;
  function emit(kind,idx){
    const src=kind===2?CV:V,b=idx*F;
    if(!multiSess&&!sgHasChange(src,(b+d0)*10,(b+d1)*10))return 0;
    let added=0;
    const tks=sgSlotTimes(kind,idx,cur,nCopy,d0,d1,multiSess);
    for(let k=1;k<=nCopy;k++){
      const tk=tks[k-1];
      const ev=sgSlotEval(kind,idx,tk,d0,d1,multiSess);
      if(!ev)continue;
      /* Proposed addition (Éric, voice, 31 Dec 2026, 2 h 14): the tail (oldest) ghost keeps every attribute of the object at T0.
         Ghost k takes its attributes at the moment cur·(1 − k/nCopy): the first ghost is near the current moment, the tail is at T0,
         the ones between move back toward T0. Position stays on the trail. Same CY interpolation as sgSlotEval. */
      if(SG_CYCLOID_TIME){const ta=Math.max(0,cur*(1-k/nCopy)),ea=sgSlotEval(kind,idx,ta,d0,d1,multiSess);
        if(ea){ev.shape=ea.shape;ev.s=ea.s;ev.col=ea.col;ev.q=ea.q;ev.rot=ea.rot;ev.ta=ta}}
      ev.kind=kind;ev.idx=idx;ev.k=k;ev.org=org;ev.vol=SG.vol;
      L.push(ev);added++;
    }
    return added;
  }
  if(S.layers.c1!==false){
    for(let i=0;i<N1;i++){
      const j0=i*F+d0,j1=i*F+d1;if(!PRES[j0]||!PRES[j1])continue;
      const st=aggOf(1,i);if(st==='off'||(st!=='ghost'&&!(activeFlag&&hostOn(1))))continue;
      if(LAZY1&&!lazyOn(i))continue;
      if(HUBW&&TK[i]&&TK[i].bloom&&bloomK(TK[i].bloom)<0.02)continue; /* v22.01: no ghosts for objects the bloom keeps hidden */
      if(HUBW&&TK[i]&&TK[i].floor&&window.UM_CARDINAL&&UM_CARDINAL[TK[i].floor])continue;
      const n=emit(1,i);copyN[1][i]=n;c1n+=n;
    }
  }
  for(let ci=0;ci<NC;ci++){
    const j0=ci*F+d0,j1=ci*F+d1;if(!CP[j0]||!CP[j1])continue;
    if(!S.layers[CARDS[ci].ty])continue;
    if(HUBW&&!(window.__umShowAllC2&&window.__umShowAllC2[SYS.id])&&bloomK(cardBloom(ci))<0.02)continue; /* v22.01: no ghosts for Class 2 cards the bloom keeps hidden */
    const st=aggOf(2,ci);if(st==='off'||(st!=='ghost'&&!(activeFlag&&hostOn(2))))continue;
    const n=emit(2,ci);copyN[2][ci]=n;c2n+=n;
  }
  SGREP.c1n=c1n;SGREP.c2n=c2n;_sgLastL=L;
  let c1A=0,c2A=0;
  SGREP.fill({n:L.length,
    zone:k=>L[k].shape,
    get:(k,o)=>{
      const r=L[k];
      o.pos[0]=r.pos[0];o.pos[1]=r.pos[1];o.pos[2]=r.pos[2];
      o.q[0]=r.q[0];o.q[1]=r.q[1];o.q[2]=r.q[2];o.q[3]=r.q[3];
      o.s=r.s;
      o.col[0]=r.col[0];o.col[1]=r.col[1];o.col[2]=r.col[2];
      o.day=r.day;o.tk=r.idx;o.out=0;o.org=r.org;
      containXYZ(o.pos); /* YB-230 containment */
      o.vol=r.vol*ghostLumK(r.kind,r.idx);o.sc=ghostMeshAScale(r.kind,r.idx);
      o.pick=(S.pickSet&&S.pickSet.has(r.kind+':'+r.idx))||inSelObs(r.kind,r.idx)?1:0;
      if(r.kind===2){if(!c2A)c2A=o.sc}else if(!c1A)c1A=o.sc;
    }});
  SGREP.c1A=c1A;SGREP.c2A=c2A;
  SGREP.group.visible=L.length>0&&S.layers.ghost!==false;
  if(SGREP.U){SGREP.U.uCur.value=cur;SGREP.U.uT0.value=0;SGREP.U.uTau.value=SG.tau;SGREP.U.uSize.value=gUSize();}
  syncGhostGap(false);publishGhostMetrics();
}
function sgFrame(){
  if(LAZY1){const k=lazyKey();if(k!==lazySig){lazySig=k;scheduleSpacing(true);dirty=true}} /* v21.44: the called routes are spaced (canon: no overlap) and their trails follow the selection */
  if(!ghostActive()||(S.gCount|0)<=0){
    if(SGREP.group.visible||SGREP.n>0){SGREP.group.visible=false;if(SGREP.n>0)buildShortGhost()}
    return;
  }
  if(Math.abs(S.prog-(S.sgp==null?-1:S.sgp))>.002||(S._sgCount|0)!==(S.gCount|0))buildShortGhost();
  const on=SGREP.n>0&&S.layers.ghost!==false;
  SGREP.group.visible=on;
  if(!on)return;
  const U=SGREP.U;U.uCur.value=S.prog;U.uT0.value=0;U.uTau.value=SG.tau;U.uSize.value=gUSize();if(U.uRest)U.uRest.value=S.restI==null?1:S.restI;U.uGain.value=sgGain(N1);if(U.uLum)U.uLum.value=ghostLum();U.uSel.value=S.sel&&S.sel.kind===1?S.sel.idx:-1;U.uAll.value=0;if(U.uMulti)U.uMulti.value=pickObjects()?1:0;
  publishGhostMetrics();
}
/* Large systems: the copies unfold for the chosen stock, or for the members of the chosen Class 2 object. */
function pickObjects(){if(!S.pickSet)return false;for(const k of S.pickSet){const c=k.charAt(0);if(c==='1'||c==='2')return true}return false}
/* v21.27 — observation with a selection (Éric, 30 Nov 2026, voice): « once we are in observation mode with the selections, we can
   tweak the volume and the ghost of our multiple selections in class 2 […] distinguish better what is selected from the rest. »
   The selection is on when at least one Class 2 object is picked. It holds the picked objects and the Class 1 members of every
   picked Class 2. Its volume and ghost multiply the top-bar values for those objects only. Positions never change. */
function selC2On(){if(!S.pickSet)return false;for(const k of S.pickSet)if(k.charAt(0)==='2')return true;return false}
/* v22.19 (Éric, voice, 29 Dec 2026, 22 h 06 – 22 h 08): « when I click on the selection, I want to be able to tweak it » ; « there's only one
   value ». The selection's volume holds whatever is picked, Class 1 or Class 2 (with its members): the size and the ghosts together, one value. */
function inSelVol(kind,idx){return !!(S.pickSet&&S.pickSet.has(kind+':'+idx))||inSelObs(kind,idx)}
function inSelObs(kind,idx){
  if(!selC2On())return false;
  if(S.pickSet.has(kind+':'+idx))return true;
  if(kind===1){const f=c2PickSet();if(f&&f.has(idx))return true} /* v21.70: the picked Class 2 intersect across types (was: any picked Class 2) */
  return false;
}
/* v21.70 (Éric, voix, 13 déc. 2026, 18 h 48): filters stack by INTERSECTION, never by replacement or union. The picked Class 2 are grouped by
   their dimension (type: club, division, position, nationality, hand, cohort, league…); inside one type the picked values are a union
   (two positions = either one); across types an intersection (Russia, then Defence = the Russian defencemen only). extra = a Class 2 in
   focus that is not picked (it counts as one more value of its type). Returns null when no Class 2 is picked. */
const C2F={key:null,set:null};
function c2PickSet(extra){
  const ids=[];if(S.pickSet)S.pickSet.forEach(k=>{if(k.charAt(0)==='2')ids.push(+k.slice(2))});
  if(extra!=null&&ids.indexOf(extra)<0)ids.push(extra);
  if(!ids.length)return null;
  const key=ids.join(',')+'|'+CARDS.length;if(C2F.key===key)return C2F.set;
  const by=new Map();ids.forEach(ci=>{const c=CARDS[ci];if(!c||!c.mset)return;const t=c.ty||'?';if(!by.has(t))by.set(t,[]);by.get(t).push(c)});
  let out=null;by.forEach(cs=>{const u=new Set();cs.forEach(c=>c.mset.forEach(i=>u.add(i)));if(out==null){out=u;return}const n=new Set();out.forEach(i=>{if(u.has(i))n.add(i)});out=n});
  C2F.key=key;C2F.set=out||new Set();return C2F.set;
}
/* v21.44 (Éric, voice, 5 Dec 2026, 14 h 47): « the routes … our basic Class 1 object … only called and made obvious once the
   selection is done, because this extra layer is too heavy to be constantly displayed. » A floor marked lazyC1 (Voyage · routes)
   draws a Class 1 only when a selection calls it: the object itself picked or in focus, a picked / focused / observed Class 2
   it belongs to, the net or the dance. The mathematics is untouched: every Class 1 still counts in Classes 2, 3 and 4. */
const LAZY1=!!(GC&&DATA.lazyC1);
function lazyOn(i){
  if(S.pickSet&&S.pickSet.has('1:'+i))return true;
  if(inSelObs(1,i))return true;
  const f=S.focus;if(f){if(f.kind===1&&f.idx===i)return true;if(f.kind===2&&CARDS[f.idx]&&CARDS[f.idx].mset.has(i))return true}
  const s=S.sel;if(s&&s.kind===2&&CARDS[s.idx]&&CARDS[s.idx].mset.has(i))return true;
  if(S.obsC2!=null&&CARDS[S.obsC2]&&CARDS[S.obsC2].mset.has(i))return true;
  return NET.has(i)||ACT.has(i);
}
let lazySig='';
function lazyKey(){return [...(S.pickSet||[])].join(',')+'|'+(S.focus?S.focus.kind+':'+S.focus.idx:'')+'|'+(S.sel?S.sel.kind+':'+S.sel.idx:'')+'|'+S.obsC2+'|'+NET.size+'|'+ACT.size}
/* v21.44 (Éric, voice, 5 Dec 2026, 14 h 48): « once a selection is made, the result has to be obvious, like 30 % more obvious
   than the rest of what is displayed, so the user can observe the various airlines and routes he can move across. »
   On the Voyage floors, what is not selected stays at 1 ÷ 1.3 of the selection (it used to fall to 0.12): the selection is
   30 % more visible and the rest stays readable. The other universes keep their 0.12 (v21.27). */
const TRAVELSYS=String(SYS.id).indexOf('travel')===0;
/* v21.45 (Éric, voice, 6 Dec 2026, 16 h 39: « make sure the latest adjustments are implemented on all levels, in all
   environments »): the selection 30 % more visible now holds in every universe (Finance, Art, Santé, Sport, Voyage), not only
   on the Voyage floors. TRAVELSYS stays (nothing removed); SEL30 extends its lighting rule to every system. */
const SEL30=true;
const RESTDIM=(TRAVELSYS||SEL30)?1/1.3:.12;
/* v21.53 (Éric, voice, 8 Dec 2026, 22 h 08 – 22 h 12, applies everywhere): « we don't want to erase the selection; the volume decreases
   the intensity of everything that is not selected » — not its volume. S.restI multiplies the intensity of what is not selected
   (1 = the v21.45 rule, 1 ÷ 1.3); the selection itself keeps its size and its light. */
/* v21.54 (Éric, voice, 9 Dec 2026, 11 h 37): « volume shows only for the selected / observed Class 2; when an element is selected its
   volume appears and it stays fully visible with that volume; everything not related to the selection dims out » — dimming and
   volume are driven by ONE selection state, not two. selLitC2 says whether a Class 2 is in the selection (picked or observed);
   selLit adds the Class 1 members of every such Class 2 and the picked objects (inSelObs); selOn says whether a selection exists.
   focusDim() dims what selLit leaves out; applyObj() shows a Class 2's volume exactly when selLitC2 holds. Releasing the selection
   turns both off together. */
function selLitC2(idx){return S.obsC2===idx||!!(S.pickSet&&S.pickSet.has('2:'+idx))}
function selOn(){return selC2On()||S.obsC2!=null}
function selLit(kind,idx){
  if(kind===2)return selLitC2(idx);
  if(kind!==1)return false;
  if(inSelObs(1,idx))return true;
  const c=S.obsC2!=null?CARDS[S.obsC2]:null;return !!(c&&c.mset&&c.mset.has(idx));
}
function restDim(){return Math.min(1,RESTDIM*(S.restI==null?1:S.restI))}
/* v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 12 – 14 h 19): no lines; the relation is shown by light only. One click on an object:
   the object and its related objects (a Class 1 -> every Class 2 that holds it; a Class 2 -> its members) in the selection, all the rest
   out of it. An outer module (the roster's armed role, the full team) may set an explicit set instead (__umSetHL).
   Two volumes (14 h 19: volume = visual prominence): IN the selection (default 100 % solid) and OUT of it (default the minimum),
   each one its own layer, kept in localStorage um.hlvol. */
const HL={mode:null,c1:null,c2:null,key:'',rel:null};
function hlMin(){return .05} /* v22.11 (Éric, voix, 27 déc. 2026, ~0 h 42) : hors sélection / survol à 4–6 % (0,05), sélection / survol à 100 % */ /* v21.63.4: the minimum, on every floor (Éric, 14 h 12); v21.72: fixed, no OUT volume */
/* v21.72 (Éric, voix, 14 déc. 2026, 15 h 12 – 15 h 13, note de Claude 15 h 15): the highlight is standard, with no volume of its own —
   the selection at 100 %, all the rest at 6 %. The IN / OUT volumes, the stored um.hlvol and their hook are removed; a value a visitor stored no longer changes anything.
   S.restI no longer touches the OUT level (it still dims the ghost replicas, uRest, and restDim()). */
try{localStorage.removeItem('um.hlvol')}catch(e){}
function hlIn(){return 1}
function hlOut(){return hlMin()}
function hlNow(){
  if(HL.mode==='set')return HL;
  if(HL.mode!=='rel')return null;
  const s=S.sel;if(!s||(s.kind!==1&&s.kind!==2)||s.side)return null;
  const key=s.kind+':'+s.idx+'|'+(S.pickSet?[...S.pickSet].join(','):'');if(HL.key===key)return HL.rel;
  const c1=new Set(),c2=new Set();
  if(s.kind===1){c1.add(s.idx);CARDS.forEach((c,ci)=>{if(c.mset&&c.mset.has(s.idx))c2.add(ci)})}
  else c2.add(s.idx);
  /* what stays picked stays lit (v21.27): each picked object, and the members of the picked Class 2 — v21.70: those members are the
     INTERSECTION across types of the picked Class 2 (c2PickSet), no longer the union of every picked Class 2 */
  if(S.pickSet)S.pickSet.forEach(k=>{const q=k.split(':'),kd=+q[0],ix=+q[1];if(kd===1)c1.add(ix);else if(kd===2)c2.add(ix)});
  {const f=c2PickSet(s.kind===2?s.idx:null);if(f)f.forEach(i=>c1.add(i))}
  HL.key=key;HL.rel={c1,c2};return HL.rel;
}
function hlLit(o){const H=hlNow();return !!(H&&(o.kind===1?H.c1:H.c2).has(o.idx))}
window.__umSetHL=function(spec){if(!spec){HL.mode=null}else{HL.mode='set';HL.c1=new Set(spec.c1||[]);HL.c2=new Set(spec.c2||[])}HL.key='';dirty=true;return true};
/* v22.03 (Éric, voix, 21 déc. 2026, ~19 h 46) : survol bidirectionnel panneau de droite → 3D. Le module de survol lit l'état exact de la surbrillance
   avant de la remplacer, puis le remet tel quel à la sortie (mode rel compris), sans rien changer d'autre au chemin de surbrillance. */
window.__umHLState=function(){return {mode:HL.mode,c1:HL.c1?[...HL.c1]:null,c2:HL.c2?[...HL.c2]:null}};
window.__umHLRestore=function(st){if(!st){HL.mode=null}else{HL.mode=st.mode;if(st.mode==='set'){HL.c1=new Set(st.c1||[]);HL.c2=new Set(st.c2||[])}}HL.key='';dirty=true;return true};
window.__umHL=function(){const H=hlNow();return {mode:H?HL.mode:null,c1:H?[...H.c1]:[],c2:H?[...H.c2]:[],min:+hlMin().toFixed(4),vin:+hlIn().toFixed(4),vout:+hlOut().toFixed(4)}};
/* v21.72: the IN / OUT highlight volume hook removed */
function selVolOf(kind,idx){return S.selVol!==1&&inSelVol(kind,idx)?S.selVol:1}
function selGhostOf(kind,idx){return selVolOf(kind,idx)}
/* v22.22 (Éric, voix, 31 déc. 2026, 12 h 06 – 12 h 08): « a button for the brightness intensity … independently of the size ; and the size,
   independently of brightness » — one brightness factor per target (Tout, Classe 1 – 4, Sélection), the same law as the ghost's light:
   colour × min(2, max(1, L)), opacity × L capped at 1. ×1 everywhere = today's look. */
function lumOf(kind,idx){
  let L=(S.lumAll||1)*((kind===1?S.lumC1:kind===2?S.lumC2:kind===3?S.lumC3:kind===4?S.lumC4:1)||1);
  if(S.selLum!==1&&(kind===1||kind===2)&&inSelVol(kind,idx))L*=S.selLum;
  return Math.max(0,Math.min(8,L));
}
function lumApply(o,L,face,edge){
  const g=Math.min(2,Math.max(1,L));if(g!==1){o.faceMat.color.multiplyScalar(g);o.edgeMat.color.multiplyScalar(g)}
  if(face!=null)o.faceMat.opacity=Math.min(1,face*L);else if(L!==1)o.faceMat.opacity=Math.min(1,o.faceMat.opacity*L);
  if(edge!=null)o.edgeMat.opacity=Math.min(1,edge*L);else if(L!==1)o.edgeMat.opacity=Math.min(1,o.edgeMat.opacity*L);
}
function repAllow(){if(N1<=150)return null;const ids=new Set();if(S.pickSet){S.pickSet.forEach(k=>{const p=k.split(':'),kind=+p[0],idx=+p[1];if(kind===1)ids.add(idx)});const f=c2PickSet();if(f)f.forEach(i=>ids.add(i))} /* v21.70: picked Class 2 intersect across types */if(ids.size)return ids;const s=S.sel;return new Set(s&&s.kind===1?[s.idx]:s&&s.kind===2&&CARDS[s.idx]?CARDS[s.idx].members:[])}
/* Ghost size factor, same scopes as the objects. Classe 2 keeps the extra gC2 on every Class 1
   replica (each Class 1 sits in a Class 2). Choix uses the checked card. Tous uses gAll. */
function ghostFactor(kind,idx){
  if(S.gScope==='c2')return S.gC2||1;
  if(S.gScope==='c1')return S.gC1||1;
  if(S.gScope==='pick'){
    if(kind===2&&S.gOn[idx])return S.gPick[idx]||1;
    if(kind===1){for(let ci=0;ci<CARDS.length;ci++){if(S.gOn[ci]&&CARDS[ci].mset&&CARDS[ci].mset.has(idx))return S.gPick[ci]||1}}
  }
  return S.gAll||1;
}
function ghostMul(i){return ghostFactor(1,i)/(S.gAll||1)}
/* Class 2 copies are twice a Class 1 (canon 0.2 vs 0.1) and carry volC2, like the Class 2 object. */
function objMul(kind,idx,which){
  try{const v=window.__umAgg&&__umAgg.vol&&__umAgg.vol(kind,idx,which);if(v)return v}catch(e){}
  return 1;
}
/* v22.02 (Eric, voix, 21 dec. 2026, ~17 h 06): the ghost is always the same size as the object it relates to.
   Ghost size = the parent object's own size factors (volAll via uSize, volC1 / volC2, objMul, selection volume, sport size).
   The ghost volume (S.gAll, selection ghost, ghost scopes) is luminous intensity instead: ghostLum / ghostLumK. */
function ghostMeshAScale(kind,idx){
  const ov=objMul(kind,idx,'ov'),sv=selVolOf(kind,idx);
  if(kind===2){let sp=1;try{if(typeof sportCard==='function'&&sportCard(idx))sp=SPORTC2}catch(e){}
    return 2*(S.volC2||1)*ov*sv*sp}
  let sp=1;try{if(O1[idx]&&O1[idx].ntag)sp=SPORTDOOR}catch(e){}
  return (S.volC1||1)*ov*sv*sp;
}
/* v22.22 (Éric, voix, 31 déc. 2026, 12 h 08): « we want the ghost independent on for its size » — Fantôme › Taille (S.gSize) sizes every ghost,
   on top of the size of its object; Fantôme alone (or with Luminosité) stays the luminous intensity (S.gAll). The spacing of the ghosts keeps following the object. */
function gUSize(){return (S.volAll||1)*(S.gSize||1)}
function ghostLum(){const v=(S.gAll||1)*(S.lumAll||1);return Math.max(0,Math.min(8,v))} /* v22.22: Tout › Luminosité lights the ghosts too */
function ghostLumK(kind,idx){
  let k=1;
  const base=S.gAll||1;try{k*=(ghostFactor(kind,idx)||base)/base}catch(e){}
  try{if(S.selGhost!==1&&inSelVol(kind,idx))k*=S.selGhost}catch(e){}
  return Math.max(0,Math.min(8,k));
}
function buildReplicas(){
  const rp=GHOST.rep;if(!rp||!S.ghost){REP.fill(EMPTYL);return}
  const allow=repAllow(),q=new THREE.Quaternion(),e=new THREE.Euler();
  const ORG=new Float32Array(N1);for(let i=0;i<N1;i++){let d=S.T0;while(d<=S.T1&&!PRES[i*F+d])d++;ORG[i]=d} /* each trail's origin */
  REP.fill({n:rp.n,
    zone:k=>{if(allow&&!allow.has(rp.gt[k]))return -1;const A=rp.gr[k*4],B=rp.gr[k*4+1],u=rp.gr[k*4+2];return zoneOf(V[(u<.5?A:B)+3])},
    get:(k,o)=>{const A=rp.gr[k*4],B=rp.gr[k*4+1],u=rp.gr[k*4+2],az=rp.gr[k*4+3],L=(arr,kk)=>CY(arr[zoneOf(V[A+kk])],arr[zoneOf(V[B+kk])],u);
      e.set(L(LV.pitch,6),Math.PI/2-az,-L(LV.roll,8),'YXZ');q.setFromEuler(e);
      const ca=satRGB(zoneOf(V[A+5]),LV.sat[zoneOf(V[A+9])]),cb=satRGB(zoneOf(V[B+5]),LV.sat[zoneOf(V[B+9])]);
      o.pos[0]=rp.gp[k*3];o.pos[1]=rp.gp[k*3+1];o.pos[2]=rp.gp[k*3+2];o.q[0]=q.x;o.q[1]=q.y;o.q[2]=q.z;o.q[3]=q.w;o.s=L(LV.stretch,4);
      o.col[0]=CY(ca[0],cb[0],u);o.col[1]=CY(ca[1],cb[1],u);o.col[2]=CY(ca[2],cb[2],u);o.day=rp.gd[k];o.tk=rp.gt[k];o.out=rp.go[k];o.org=ORG[rp.gt[k]];o.vol=Math.min(1.8,Math.sqrt(S.gvol*(S.gvolI[rp.gt[k]]||1)));o.sc=ghostMul(rp.gt[k])*selGhostOf(1,rp.gt[k]);o.pick=(S.pickSet&&S.pickSet.has('1:'+rp.gt[k]))||inSelObs(1,rp.gt[k])?1:0}});
}
function buildGhost(){
  const g=GHOST.pts.geometry,t=GHOST.trl.geometry;
  /* v21.97: bounded multi-attribute ghost trail (0..10, default 5) runs through SGREP on all systems — zero historical trail bloat */
  g.setDrawRange(0,0);t.setDrawRange(0,0);GHOST.rep=null;GHOST.stk=null;GHOST.ruler=null;REP.fill(EMPTYL);REP.group.visible=false;
  buildShortGhost();
  return;
  if(!S.ghost){g.setDrawRange(0,0);t.setDrawRange(0,0);GHOST.rep=null;buildReplicas();return}
  if(!CLK.win||CLK.win[0]!==S.T0||CLK.win[1]!==S.T1||!CLK.pres){buildClk(S.T0,S.T1,true);CLK.pres=true}
  const W=CLK[S.gclk]||CLK.vol,T0=S.T0,T1=S.T1,col=new THREE.Color();
  const gp=[],gd=[],gt=[],gc=[],go=[],gr=[];let chain=0;
  const wall=x=>Math.abs(x)>=.99999; /* beyond the system's bounds (0.5 % / 99.5 %) the object sits on the wall: outside the law */
  const wallAB=(A,B,u,k)=>u<=0?wall(V[A+k]):(wall(V[A+k])&&wall(V[B+k])&&V[A+k]*V[B+k]>0);
  /* v22: between two sessions a ghost sits on the cycloidal half-arch of its offset to the Z0 thread (Éric, v20.2) */
  const put=(ja,jb,u,d,i)=>{const A=ja*10,B=jb*10,X=zp(V,A,B,d,d+1,u,0),Y=zp(V,A,B,d,d+1,u,1),Z=zp(V,A,B,d,d+1,u,2),a=AZ(X),r=2-Z;
    gr.push(A,B,u,a);gp.push(r*Math.sin(a),Y,-r*Math.cos(a));gd.push(d+u);gt.push(i);gc.push(chain);go.push(wallAB(A,B,u,0)||wallAB(A,B,u,1)||wallAB(A,B,u,2)?1:0)};
  for(let i=0;i<N1;i++){
    let d=T0;const gstep=1/(S.gvol*(S.gvolI[i]||1)*objMul(1,i,'gv')); /* ghost volume: more ghosts per median step, same rule */
    while(d<=T1){
      while(d<=T1&&!PRES[i*F+d])d++;
      if(d>T1)break;
      chain++;put(i*F+d,i*F+d,0,d,i);              /* the start point */
      let C=0,next=1;                               /* one ghost at each whole step of the cumulative column */
      while(d<T1&&PRES[i*F+d+1]){
        const ja=i*F+d,jb=ja+1,w=W[jb]>0?W[jb]:0;   /* the move d -> d+1 is made during session d+1: its column sets the step */
        while(w>0&&next<=C+w+1e-9){put(ja,jb,(next-C)/w,d,i);next+=gstep}
        C+=w;d++;
      }
      d++;
    }
  }
  const n=gd.length;
  if(GHOST.cap<n){const cap=Math.ceil(n*1.2)+64;GHOST.cap=cap;
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(cap*3),3));
    g.setAttribute('aDay',new THREE.BufferAttribute(new Float32Array(cap),1));
    g.setAttribute('aCol',new THREE.BufferAttribute(new Float32Array(cap*3),3));
    g.setAttribute('aTk',new THREE.BufferAttribute(new Float32Array(cap),1));
    g.setAttribute('aOut',new THREE.BufferAttribute(new Float32Array(cap),1))}
  const P=g.attributes.position.array,D=g.attributes.aDay.array,C3=g.attributes.aCol.array,Tk=g.attributes.aTk.array,Ou=g.attributes.aOut.array;
  P.set(gp);D.set(gd);Tk.set(gt);Ou.set(go);
  for(let k=0;k<n;k++){col.set(secCol(TK[gt[k]].sec));C3[k*3]=col.r;C3[k*3+1]=col.g;C3[k*3+2]=col.b}
  /* The ruler, inside the law. Two ghosts of the same trail never overlap: the common diameter is the shortest distance
     between any two ghosts of one trail anywhere in the system (edge to edge, x1); the widest gap is the longest step reached
     in the system. A ghost on the wall (beyond the bounds) is outside the law: it is drawn hollow, named, and never sets the ruler. */
  let dmin=Infinity,dmax=0,out=0;const ST=new Array(N1);
  for(let a=0,i0=0;a<n;a=i0){
    i0=a;while(i0<n&&gt[i0]===gt[a])i0++;
    let lmin=Infinity,lmax=0,lo=0;
    for(let p=a;p<i0;p++){if(go[p]){lo++;continue}const px=gp[p*3],py=gp[p*3+1],pz=gp[p*3+2];
      for(let q=p+1;q<i0;q++){if(go[q])continue;const dx=gp[q*3]-px,dy=gp[q*3+1]-py,dz=gp[q*3+2]-pz,dd=dx*dx+dy*dy+dz*dz;
        if(q===p+1&&gc[q]===gc[p]&&dd>lmax)lmax=dd;
        if(dd<lmin)lmin=dd}}
    ST[gt[a]]={n:i0-a,min:Math.sqrt(lmin),max:Math.sqrt(lmax),out:lo};
    if(lmin<dmin)dmin=lmin;if(lmax>dmax)dmax=lmax;out+=lo;
  }
  dmin=Math.sqrt(dmin);dmax=Math.sqrt(dmax);if(!Number.isFinite(dmin)||dmin<=0)dmin=1e-3;
  GHOST.stk=ST;GHOST.ruler={dg:dmin,max:dmax/dmin,n,out,clk:S.gclk,T0,T1};GHOST.rep={gp,gd,gt,go,gr,n};buildReplicas();
  g.setDrawRange(0,n);Object.values(g.attributes).forEach(a=>a.needsUpdate=true);
  try{drawLegend()}catch(e){}
  const A=t.attributes,TP=A.position.array,TO=A.aOther.array,TD=A.aDay.array,TOD=A.aOD.array,TC=A.aCol.array,TY=A.aTy.array,TI=A.aCi.array;let m=0;
  CARDS.forEach((c,ci)=>{
    col.set(c.ty==='sec'?secCol(c.name):c.ty==='cty'?'#a6dcff':'#7f93b0');const ty=c.ty==='sec'?0:c.ty==='cty'?1:2;
    for(let d=0;d<F-1;d++){const qa=ci*F+d,qb=qa+1;if(!CP[qa]||!CP[qb])continue;const a=posOf(CV,qa),b=posOf(CV,qb);
      for(let e=0;e<2;e++){const me=e?b:a,ot=e?a:b;TP[m*3]=me[0];TP[m*3+1]=me[1];TP[m*3+2]=me[2];TO[m*3]=ot[0];TO[m*3+1]=ot[1];TO[m*3+2]=ot[2];
        TD[m]=e?d+1:d;TOD[m]=e?d:d+1;TC[m*3]=col.r;TC[m*3+1]=col.g;TC[m*3+2]=col.b;TY[m]=ty;TI[m]=ci;m++}}
  });
  t.setDrawRange(0,m);Object.values(A).forEach(a=>a.needsUpdate=true);
}
function ghostFrame(c){
  const on=S.ghost&&(S.gCount|0)>0,u=GHOST.pts.material.uniforms,v=GHOST.trl.material.uniforms;
  GHOST.pts.visible=false;GHOST.trl.visible=false;REP.group.visible=false;
  if(!on)return;
  {const U=REP.U;if(U.uLum)U.uLum.value=ghostLum();U.uCur.value=c;U.uT0.value=S.T0;U.uTau.value=S.gtau;U.uSize.value=gUSize();if(U.uRest)U.uRest.value=S.restI==null?1:S.restI;U.uGain.value=N1>150?.6:Math.min(.55,.5*Math.sqrt(101/N1));U.uSel.value=S.sel&&S.sel.kind===1?S.sel.idx:-1;U.uAll.value=0;if(U.uMulti)U.uMulti.value=pickObjects()?1:0}
  u.uCur.value=c;u.uT0.value=S.T0;u.uTau.value=S.gtau;u.uD.value=(GHOST.ruler?GHOST.ruler.dg:.01)*S.volAll*S.gAll;u.uPx.value=1.8*Math.min(2,window.devicePixelRatio||1); /* display floor: the ruler's diameter is below one pixel at the home view */
  u.uScale.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));
  u.uGain.value=Math.min(.8,.6*Math.sqrt(101/N1));
  u.uSel.value=S.sel&&S.sel.kind===1?S.sel.idx:-1;
  v.uCur.value=c;v.uT0.value=S.T0;v.uTau.value=S.gtau;v.uTy.value.set(S.layers.sec?1:0,S.layers.cty?1:0,S.layers.ind?1:0);
  v.uSel.value=S.sel&&S.sel.kind===2?S.sel.idx:-1;
  if(S.sel&&(S.sel.kind===1||S.sel.kind===2))pathGeo.setDrawRange(0,Math.max(0,Math.min(pathN,Math.floor(c)-pathD0+1)));
}
function ensureTL(){O1.forEach((o,i)=>{if(o.tl)return;o.tl=HK?badgeSprite(i,o):(GC&&DATA.sigle&&TK[i].sg)?sigSprite(i,o):label(TK[i].s,'#ffffff',o.R*.46,500);o.tl.position.set(0,0,0);o.tl.material.depthTest=false;o.tl.renderOrder=9;o.tl.visible=false;o.root.add(o.tl);
  /* v20.72 (Éric, 16 Nov 2026): the large cardinal signs (N, E, S, W, SW) are erased from the chamber. */})
}
/* v21.54 (Éric, voice, 9 Dec 2026, 14 h 11): a system may stretch the height axis of its objects by ONE factor, DATA.yStretch (default 1), so that
   airports that sat one behind the other on the screen (SEA, RSW, MIA on the Voyage floor) stand clear. Only Y; X and Z are untouched. */
const YST=(+DATA.yStretch>0)?+DATA.yStretch:1;
function posOf(VV,q){const X=VV[q*10],Y=VV[q*10+1],Z=VV[q*10+2],a=AZ(X),r=2-Z;return [r*Math.sin(a),Y*YST,-r*Math.cos(a)]}
const NS=48;

/* ---------------- Canon Z0 (Éric, 5 Nov.; Grok v20.2) ----------------
   Z0 is the mean of everything, computed as one set: Class 1 always; the Class 2 objects of the active levels when the box is
   ticked; the active Class 3 containers that hold something when that box is ticked. One computation, one value per take.
   Placeholder: means. The true Z0 (triple collapse) is not computable today. Z0 is not Z-ZERO (scalar output of H → V → T)
   Z0 is not the place of the central object either: its position in space is not established (rev. 23.10, Éric, 10 Nov., 23 h 17).
   Z0(τ) is the anchor of the gold vectors. The Z0 thread runs straight from Z0(T₀) to Z0(T₁); every floater = thread + offset,
   and the offset follows the cycloidal half-arch, axis by axis. */
const Z0A=[0,0,0],Z0B=[0,0,0],Z0N=[0,0];
const z0lin=(a,tau)=>Z0A[a]+(Z0B[a]-Z0A[a])*tau;
const tauOf=c=>(c-S.T0)/Math.max(1,S.T1-S.T0);
/* YB-230 (Éric, voix, 2 janv. 2027, 2 h 08 et 2 h 24–2 h 25 : « one clean path compounded from time zero to time one », « under a Fourier regime ») :
   en mode Fantôme, la lecture parcourt chaque séance et chaque objet suivait ses valeurs affichées séance par séance (le tremblement des ~200 points).
   Lissage appliqué aux coordonnées AFFICHÉES finales de chaque objet (Classe 1 et Classe 2), pas aux valeurs brutes :
   position 3D (x, y, z), azimut de l'objet, étirement, tangage, roulis, vitesse de rotation, couleur RVB.
   Grille uniforme : l'indice de séance (image), pas la date du calendrier.
   Pour chaque canal : tendance droite T0 → T1 passant exactement par les deux prises ; résidu sur toutes les séances ; décomposition en sinus
   (TSD-I, sin(pi·m·n/(N−1)), nulle aux deux bouts, donc les prises restent exactes pour tout K) ; seules les harmoniques m ≤ UM_PATH_K sont gardées,
   amorties par les facteurs sigma de Lanczos (sin(x)/x, x = m/(K+1)) contre l'effet de Gibbs.
   Position : UN seul progrès commun s(t) = t (uniforme en indice de séance) pour les trois axes, P(t) = P0 + (P1 − P0)·s(t) + résidu filtré :
   avec K = 0, un seul segment droit. Espace linéaire partout : les coordonnées affichées sont signées ; aucun logarithme, donc jamais ln(0).
   Cas dégénérés : T0 = T1 (aucun intervalle) → rien n'est lissé, l'objet reste immobile ; T0 et T1 seuls (aucun intérieur) → pas de transformée,
   segment droit, la lecture anime en continu par s(t) ; un seul intérieur → au plus une harmonique. Aucune division par un nombre nul.
   Séances où l'objet est absent : traitées comme manquantes, remplies par interpolation linéaire entre les séances présentes voisines avant la transformée.
   UM_PATH_K = 0 par défaut : une constante du moteur, sans commande nouvelle. Seul l'affichage du mouvement change ; V, CV, données et analyses intacts. */
const UM_PATH_K=0;
const PD_CH=11;
let PD1=null,PD2=null,PD1OK=null,PD2OK=null;
const pathOn=()=>!TWO&&!!S.ghost&&S.T1>S.T0;
/* PATHFILTER_BEGIN */
function pathFilter(x,K){ /* x : échantillons par indice de séance, x[0] = T0, x[nS−1] = T1 */
  const nS=x.length,out=Float64Array.from(x),energy=[];
  if(nS<=2)return {out,energy,harmonics:0}; /* aucun intérieur : segment droit, pas de transformée */
  const den=nS-1,a=x[0],z=x[nS-1],r=new Float64Array(nS);
  for(let n=0;n<nS;n++)r[n]=x[n]-(a+(z-a)*n/den);
  const M=nS-2,bs=new Float64Array(M+1);
  for(let m=1;m<=M;m++){let sm=0;for(let n=1;n<nS-1;n++)sm+=r[n]*Math.sin(Math.PI*m*n/den);bs[m]=2*sm/den}
  let tot=0;for(let m=1;m<=M;m++)tot+=bs[m]*bs[m];
  for(let m=1;m<=M;m++)energy.push([m,tot>0?bs[m]*bs[m]/tot:0]);
  const Kc=Math.max(0,Math.min(M,K|0)),rec=new Float64Array(nS);
  for(let m=1;m<=Kc;m++){const xx=m/(Kc+1),sig=Math.sin(Math.PI*xx)/(Math.PI*xx);for(let n=1;n<nS-1;n++)rec[n]+=sig*bs[m]*Math.sin(Math.PI*m*n/den)}
  for(let n=1;n<nS-1;n++)out[n]=a+(z-a)*n/den+rec[n];
  out[0]=a;out[nS-1]=z;
  return {out,energy,harmonics:M};
}
/* PATHFILTER_END */
function pathDisplayed(kind,idx,d){ /* coordonnées affichées de l'objet à la séance d, lues sur les valeurs d'origine */
  const src=kind===2?CV:V,b=idx*F,A=(b+d)*10;
  const X=src[A],Y=src[A+1],Z=src[A+2],a=AZ(X),rr=2-Z;
  const st=LV.stretch[zoneOf(src[A+4])],pit=LV.pitch[zoneOf(src[A+6])],rol=LV.roll[zoneOf(src[A+8])],sp=LV.spin[zoneOf(src[A+7])];
  const c=satRGB(zoneOf(src[A+5]),LV.sat[zoneOf(src[A+9])]);
  return [rr*Math.sin(a),Y*YST,-rr*Math.cos(a),a,st,pit,rol,sp,c[0],c[1],c[2]];
}
function buildSmoothPaths(){
  PD1=null;PD2=null;
  if(!pathOn())return;
  const d0=S.T0,d1=S.T1,nS=d1-d0+1;
  const build=(kind,count,P)=>{
    const D=new Float32Array(count*F*PD_CH),OK=new Uint8Array(count);
    for(let i=0;i<count;i++){
      const b=i*F;if(!P[b+d0]||!P[b+d1])continue;
      const xs=[];for(let c=0;c<PD_CH;c++)xs.push(new Float64Array(nS));
      const pres=[];for(let n=0;n<nS;n++)pres.push(!!P[b+d0+n]);
      for(let n=0;n<nS;n++){if(!pres[n])continue;const v=pathDisplayed(kind,i,d0+n);for(let c=0;c<PD_CH;c++)xs[c][n]=v[c]}
      for(let n=1;n<nS-1;n++){if(pres[n])continue;let la=n-1;while(la>0&&!pres[la])la--;let lb=n+1;while(lb<nS-1&&!pres[lb])lb++;
        const w=lb>la?(n-la)/(lb-la):0;for(let c=0;c<PD_CH;c++)xs[c][n]=xs[c][la]+(xs[c][lb]-xs[c][la])*w}
      for(let c=0;c<PD_CH;c++){const f=pathFilter(xs[c],UM_PATH_K).out;for(let n=0;n<nS;n++)D[(b+d0+n)*PD_CH+c]=f[n]}
      OK[i]=1;
    }
    return [D,OK];
  };
  [PD1,PD1OK]=build(1,N1,PRES);
  [PD2,PD2OK]=build(2,NC,CP);
}
function pathReady(kind,idx){if(!PD1||!pathOn())return false;const OK=kind===2?PD2OK:PD1OK;return !!(OK&&OK[idx])}
function pathAt(kind,idx,c){ /* état affiché lissé à la séance continue c (indice), interpolé linéairement entre deux séances */
  const D=kind===2?PD2:PD1,b=idx*F,cc=Math.max(S.T0,Math.min(S.T1,c)),ia=Math.min(S.T1,Math.floor(cc)),ib=Math.min(S.T1,ia+1),f=cc-ia,o=new Array(PD_CH);
  for(let k=0;k<PD_CH;k++){const A=D[(b+ia)*PD_CH+k],B=D[(b+ib)*PD_CH+k];o[k]=A+(B-A)*f}
  return o;
}
function pathApplyLook(o,st,dt){
  o.orient.rotation.set(st[5],Math.PI/2-st[3],-st[6],'YXZ');
  o.spin.scale.set(1,st[4],1);
  o.faceMat.color.setRGB(st[8],st[9],st[10]);o.edgeMat.color.setRGB(st[8],st[9],st[10]);
}
window.__umPathSmooth={get K(){return UM_PATH_K},on:()=>!!(PD1&&pathOn()),filter:pathFilter,
  spectrum:(kind,idx,ch)=>{if(!pathOn())return null;const P=kind===2?CP:PRES,b=idx*F,d0=S.T0,d1=S.T1,nS=d1-d0+1;
    if(!P[b+d0]||!P[b+d1])return null;const x=new Float64Array(nS),pres=[];
    for(let n=0;n<nS;n++){pres.push(!!P[b+d0+n]);if(pres[n])x[n]=pathDisplayed(kind,idx,d0+n)[ch]}
    for(let n=1;n<nS-1;n++){if(pres[n])continue;let la=n-1;while(la>0&&!pres[la])la--;let lb=n+1;while(lb<nS-1&&!pres[lb])lb++;const w=lb>la?(n-la)/(lb-la):0;x[n]=x[la]+(x[lb]-x[la])*w}
    const f=pathFilter(x,UM_PATH_K),top=f.energy.slice().sort((p,q)=>q[1]-p[1]).slice(0,5).map(e=>({harmonic:e[0],share:+e[1].toFixed(4)}));
    const kept=f.energy.filter(e=>e[0]<=UM_PATH_K).reduce((s,e)=>s+e[1],0);
    return {kind,idx,channel:['x','y','z','azimut','étirement','tangage','roulis','rotation','R','V','B'][ch],K:UM_PATH_K,sessions:nS,harmonics:f.harmonics,top5:top,removedShare:+(1-kept).toFixed(4)}},
  rawPath:(kind,idx)=>{const P=kind===2?CP:PRES,b=idx*F;return Array.from({length:S.T1-S.T0+1},(_,n)=>P[b+S.T0+n]?pathDisplayed(kind,idx,S.T0+n).slice(0,3):null)},
  smoothPath:(kind,idx)=>pathReady(kind,idx)?Array.from({length:S.T1-S.T0+1},(_,n)=>pathAt(kind,idx,S.T0+n).slice(0,3)):null};
/* YB-230 containment (Éric, voix, 2 janv. 2027, 2 h 26–2 h 27) : aucun objet ni fantôme ne se rend au-delà de Ω ou de α sur X, Y ou Z.
   Bornes du système : X (azimut du cadran) de AZ(−1) = Ω à AZ(+1) = α ; Z du rayon 3 (Ω, extérieur) au rayon 1 (α, intérieur) ; Y de −YST à +YST.
   On borne seulement la coordonnée affichée de ce qui dépasse ; ce qui est dans les bornes ne bouge pas (aucune remise à l'échelle).
   Appliqué après le placement et la relaxation (qui peut pousser un objet hors du cadran par l'angle), aux objets et aux fantômes. */
const BOUND_EPS=1e-6;
function containXYZ(p){ /* p : {x,y,z} ou tableau [x,y,z] ; renvoie les axes corrigés */
  const arr=Array.isArray(p),gx=arr?p[0]:p.x,gy=arr?p[1]:p.y,gz=arr?p[2]:p.z;let x=gx,y=gy,z=gz;const hit=[0,0,0];
  let r=Math.hypot(x,z);
  if(r>1e-9){
    let a=Math.atan2(x,-z);if(a<0)a+=2*Math.PI;
    const aO=AZ(-1),aA=AZ(1);
    if(a<aO-BOUND_EPS||a>aA+BOUND_EPS){a=(a<Math.PI)?aO:aA;hit[0]=1}
    const rc=Math.max(1,Math.min(3,r));if(Math.abs(rc-r)>BOUND_EPS)hit[2]=1;
    if(hit[0]||hit[2]){x=rc*Math.sin(a);z=-rc*Math.cos(a)}
  } else {x=0;z=-1;hit[2]=1} /* centre : au-delà de α sur Z (rayon < 1) */
  const yb=YST;if(y>yb+BOUND_EPS){y=yb;hit[1]=1}else if(y<-yb-BOUND_EPS){y=-yb;hit[1]=1}
  if(arr){p[0]=x;p[1]=y;p[2]=z}else{p.x=x;p.y=y;p.z=z}
  return hit;
}
function containAll(){
  const put=o=>{if(o&&o.root&&o.root.visible)containXYZ(o.root.position)};
  O1.forEach(put);O2.forEach(put);
  (_sgLastL||[]).forEach(g=>{if(g&&g.pos)containXYZ(g.pos)});
}
function boundReport(){ /* lecture seule : compte les objets et fantômes hors bornes par axe, sans rien modifier */
  const chk=p=>{const x=p[0],y=p[1],z=p[2],h=[0,0,0];const r=Math.hypot(x,z);
    if(r>1e-9){let a=Math.atan2(x,-z);if(a<0)a+=2*Math.PI;if(a<AZ(-1)-BOUND_EPS||a>AZ(1)+BOUND_EPS)h[0]=1;if(r<1-BOUND_EPS||r>3+BOUND_EPS)h[2]=1}else h[2]=1;
    if(Math.abs(y)>YST+BOUND_EPS)h[1]=1;return h};
  const out={sys:SYS.id,obj:{X:0,Y:0,Z:0,n:0},ghost:{X:0,Y:0,Z:0,n:0},worst:{X:0,Y:0,Z:0}};
  const add=(k,p)=>{const h=chk(p);out[k].n++;if(h[0])out[k].X++;if(h[1])out[k].Y++;if(h[2])out[k].Z++;
    const r=Math.hypot(p[0],p[2]);let a=Math.atan2(p[0],-p[2]);if(a<0)a+=2*Math.PI;const X=(a-Math.PI)/(Math.PI-DMIN);
    out.worst.X=Math.max(out.worst.X,Math.abs(X)-1);out.worst.Y=Math.max(out.worst.Y,Math.abs(p[1])/YST-1);const Z=2-r;out.worst.Z=Math.max(out.worst.Z,Math.abs(Z)-1)};
  O1.forEach(o=>{if(o.root.visible)add('obj',o.root.position.toArray())});O2.forEach(o=>{if(o.root.visible)add('obj',o.root.position.toArray())});
  (_sgLastL||[]).forEach(g=>{if(g&&g.pos)add('ghost',g.pos)});
  return out;
}
window.__umBounds=boundReport;
function zp(VV,A,B,dA,dB,u,k){
  if(A===B)return VV[A+k];
  const ta=tauOf(dA),tb=tauOf(dB),tc=ta+(tb-ta)*u;
  return clamp1(z0lin(k,tc)+CY(VV[A+k]-z0lin(k,ta),VV[B+k]-z0lin(k,tb),u));
}
function z0Compute(){
  [S.T0,S.T1].forEach((d,ti)=>{const s=[0,0,0];let n=0;
    for(let i=0;i<N1;i++){const j=i*F+d;if(!RN(j)||(TK[i]&&TK[i].nz0))continue;s[0]+=V[j*10];s[1]+=V[j*10+1];s[2]+=V[j*10+2];n++}
    if(S.layers.z0c2)for(let c=0;c<NC;c++){if(!S.layers[CARDS[c].ty])continue;const q=c*F+d;if(!CP[q])continue;s[0]+=CV[q*10];s[1]+=CV[q*10+1];s[2]+=CV[q*10+2];n++}
    if(S.layers.z0c3)for(let z=0;z<5;z++){if(C3ON[z]&&(C3N[z*2+ti]||lamEmpty(z))){const t=C3T[z];s[0]+=t;s[1]+=t;s[2]+=t;n++}} /* v21.66: an unarmed λ, empty, counts as one element by its place (±0,5) */
    const Z=ti?Z0B:Z0A;for(let a=0;a<3;a++)Z[a]=n?s[a]/n:0;Z0N[ti]=n;
  });
  updZ0Line();
}
const w3v=(X,Y,Z)=>{const a=AZ(X),r=2-Z;return [r*Math.sin(a),Y,-r*Math.cos(a)]};
const Z0G=new THREE.Group();WORLD.add(Z0G);
const z0Geo=new THREE.BufferGeometry();z0Geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NS*3),3));
const z0Line=new THREE.Line(z0Geo,new THREE.LineDashedMaterial({color:0xe8c872,transparent:true,opacity:.95,dashSize:.05,gapSize:.035}));Z0G.add(z0Line);
const z0Mark=new THREE.Group();Z0G.add(z0Mark);
z0Mark.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(.075)),new THREE.LineBasicMaterial({color:0xe8c872})));
z0Mark.add(new THREE.Mesh(new THREE.OctahedronGeometry(.032),new THREE.MeshBasicMaterial({color:0xe8c872})));
z0Mark.add(hitSphere(.11,{kind:5}));
/* rev. 23.10: the gold marker is back on Z0(τ), the anchor of the vectors; the central object is not placed there */
const z0L0=label('Z0(T₀)','#e8c872',.075),z0L1=label('Z0(T₁)','#e8c872',.075);
[z0L0,z0L1].forEach(l=>l.userData.base=l.scale.clone());
function updZ0Line(){
  const arr=z0Geo.attributes.position.array;
  for(let s=0;s<NS;s++){const tau=s/(NS-1),p=w3v(z0lin(0,tau),z0lin(1,tau),z0lin(2,tau));arr[s*3]=p[0];arr[s*3+1]=p[1];arr[s*3+2]=p[2]}
  z0Geo.attributes.position.needsUpdate=true;z0Line.computeLineDistances();
  const a=w3v(Z0A[0],Z0A[1],Z0A[2]),b=w3v(Z0B[0],Z0B[1],Z0B[2]);z0L0.position.set(a[0],a[1]+.1,a[2]);z0L1.position.set(b[0],b[1]+.1,b[2]);
}
function z0Frame(tau){
  Z0G.visible=S.layers.z0;if(!Z0G.visible)return;
  const p=w3v(z0lin(0,tau),z0lin(1,tau),z0lin(2,tau));  z0Mark.position.set(p[0],p[1],p[2]);z0Mark.scale.setScalar(1);
  [z0L0,z0L1].forEach(l=>l.scale.set(l.userData.base.x,l.userData.base.y,1));
}
const z0txt=Z=>'('+Z.map(x=>(x>=0?'+':'')+x.toFixed(5)).join(', ')+')';

/* ---------------- Throw (lancer) ahead of the real object, weighted by Class 2 ----------------
   From the session under the cursor (d), each stock throws h ghosts ahead of itself, under the same universal rule: same size,
   one ghost per median step (an unknown future clock counts one step per session), laid on the cycloidal half-arch per axis.
   The Class 2 objects carry the weight of the throw: the displacement thrown = weighted mean of the displacements of the
   stock's own cardinals (sector, country, industry : the active levels) over the h sessions before d. Weight = the cardinal's
   traded value, or equal. Accuracy: when session d + h exists, the thrown end point is compared with where the stock really
   went, and with staying put. Skill = 1 − error ÷ stay-put error (positive: the throw beats staying put). */
const THR={d:-1,cap:0,now:null,nowR:null,win:null,winD:0};
{
  const g=new THREE.BufferGeometry();g.setDrawRange(0,0);
  const m=new THREE.ShaderMaterial({
    uniforms:{uScale:{value:600},uD:{value:.01},uPx:{value:1.8},uSel:{value:-1}},
    vertexShader:`attribute vec3 aCol;attribute float aTk;attribute float aK;
uniform float uScale;uniform float uD;uniform float uPx;uniform float uSel;
varying vec3 vCol;varying float vA;varying float vPs;
void main(){vCol=aCol;float a=0.62-0.3*aK;if(uSel>-0.5){a=abs(aTk-uSel)<0.5?1.0:a*0.16;}vA=a;
  vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;
  float ps=max(uPx*2.2,uD*uScale/max(0.001,-mv.z));gl_PointSize=ps;vPs=ps;}`,
    fragmentShader:`varying vec3 vCol;varying float vA;varying float vPs;
void main(){vec2 p=gl_PointCoord*2.0-1.0;float r=length(p);if(r>1.0)discard;
  float aa=min(0.5,2.0/max(1.0,vPs));float w=max(0.28,1.7/max(1.0,vPs));
  float b=smoothstep(1.0-w-aa,1.0-w,r)*(1.0-smoothstep(1.0-aa,1.0,r));
  gl_FragColor=vec4(mix(vCol,vec3(1.0),0.25),clamp(vA*b,0.0,1.0));}`,
    transparent:true,depthWrite:false});
  THR.pts=new THREE.Points(g,m);THR.pts.frustumCulled=false;THR.pts.visible=false;THR.pts.renderOrder=3;WORLD.add(THR.pts);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
  THR.err=new THREE.Line(lg,new THREE.LineDashedMaterial({color:0xffffff,transparent:true,opacity:.8,dashSize:.025,gapSize:.025}));THR.err.visible=false;WORLD.add(THR.err);
  THR.land=new THREE.Mesh(new THREE.OctahedronGeometry(.03),new THREE.MeshBasicMaterial({color:0xffffff}));THR.land.visible=false;WORLD.add(THR.land);
}
function thrDelta(i,d,h,out){
  out[0]=out[1]=out[2]=0;let W=0;const ws=[];
  if(d-h<0)return null;
  for(const ty of ['sec','cty','ind']){if(!S.layers[ty])continue;const c=CI[ty][i];if(c<0)continue;const qa=c*F+d-h,qb=c*F+d;if(!CP[qa]||!CP[qb])continue;
    const w=S.thrW==='eq'?1:CW[qb];if(!(w>0))continue;for(let a=0;a<3;a++)out[a]+=w*(CV[qb*10+a]-CV[qa*10+a]);W+=w;ws.push([c,w])}
  if(!(W>0))return null;for(let a=0;a<3;a++)out[a]/=W;return ws.map(x=>[x[0],x[1]/W]);
}
function thrEnd(i,d,h,D){const j=i*F+d;return [0,1,2].map(a=>clamp1(V[j*10+a]+D[a]))}
function thrScore(d,h){
  if(d-h<0||d+h>F-1)return null;const r=[],D=[0,0,0];
  for(let i=0;i<N1;i++){const j=i*F+d,jt=j+h;if(!PRES[j]||!PRES[jt])continue;if(!thrDelta(i,d,h,D))continue;
    let e=0,e0=0;for(let a=0;a<3;a++){const p=V[j*10+a],end=clamp1(p+D[a]),act=V[jt*10+a];e+=(act-end)*(act-end);e0+=(act-p)*(act-p)}
    r.push({i,e:Math.sqrt(e),e0:Math.sqrt(e0)})}
  return r;
}
const med=xs=>{if(!xs.length)return NaN;const a=xs.slice().sort((x,y)=>x-y),h=a.length>>1;return a.length%2?a[h]:(a[h-1]+a[h])/2};
function summarize(r){if(!r||!r.length)return null;const sk=[];let beat=0,se=0,se0=0;
  for(const x of r){if(x.e0>1e-9)sk.push(1-x.e/x.e0);if(x.e<x.e0)beat++;se+=x.e;se0+=x.e0}
  return {n:r.length,med:med(sk),beat:beat/r.length,err:se/r.length,err0:se0/r.length}}
function buildThrowWin(){
  THR.win=null;THR.winD=0;const h=S.thr;if(!S.ghost||!h)return;const all=[];
  for(let d=Math.max(S.T0,h);d<=Math.min(S.T1,F-1-h);d++){const r=thrScore(d,h);if(r&&r.length){THR.winD++;for(const x of r)all.push(x)}}
  THR.win=summarize(all);
}
function buildThrowFrame(d){
  THR.d=d;const h=S.thr,g=THR.pts.geometry;THR.now=null;THR.nowR=null;
  if(!S.ghost||!h){g.setDrawRange(0,0);THRREP.fill(EMPTYL);updThrSel();return}
  const items=[],D=[0,0,0],allow=repAllow(),q=new THREE.Quaternion(),e=new THREE.Euler();g.setDrawRange(0,0);const THRU=[]; /* rev. 23.17: step along the throw */
  for(let i=0;i<N1;i++){const j=i*F+d;if(!PRES[j]||!S.layers.c1)continue;if(TK[i]&&TK[i].nz0&&TK[i].bloom>bloomLevel)continue;if(allow&&!allow.has(i))continue;if(!thrDelta(i,d,h,D))continue;
    for(let k=1;k<=h;k++){const u=k/h;items.push(i,clamp1(V[j*10]+CY(0,D[0],u)),clamp1(V[j*10+1]+CY(0,D[1],u)),clamp1(V[j*10+2]+CY(0,D[2],u)));THRU.push(u)}}
  THRREP.fill({n:items.length/4,zone:k=>zoneOf(V[(items[k*4]*F+d)*10+3]),get:(k,o)=>{const i=items[k*4],j=(i*F+d)*10,X=items[k*4+1],p=w3v(X,items[k*4+2],items[k*4+3]);
    e.set(LV.pitch[zoneOf(V[j+6])],Math.PI/2-AZ(X),-LV.roll[zoneOf(V[j+8])],'YXZ');q.setFromEuler(e);const c=satRGB(zoneOf(V[j+5]),LV.sat[zoneOf(V[j+9])]);
    o.pos[0]=p[0];o.pos[1]=p[1];o.pos[2]=p[2];o.q[0]=q.x;o.q[1]=q.y;o.q[2]=q.z;o.q[3]=q.w;o.s=LV.stretch[zoneOf(V[j+4])];
    o.col[0]=.6*c[0]+.4;o.col[1]=.6*c[1]+.4;o.col[2]=.6*c[2]+.4;o.day=0;o.tk=i;o.out=1;o.org=0;o.vol=.3+.7*THRU[k]}}); /* rev. 23.17: soft → firmer toward the far end */
  THR.nowR=thrScore(d,h);THR.now=summarize(THR.nowR);
  updThrSel();
}
function thrInfo(i){
  const d=THR.d,h=S.thr;if(d<0||!h)return null;const j=i*F+d;if(!PRES[j])return null;const D=[0,0,0],ws=thrDelta(i,d,h,D);if(!ws)return null;
  const end=thrEnd(i,d,h,D),has=d+h<=F-1&&PRES[j+h];let act=null,e=null,e0=null;
  if(has){act=[0,1,2].map(a=>V[(j+h)*10+a]);e=Math.hypot(act[0]-end[0],act[1]-end[1],act[2]-end[2]);e0=Math.hypot(act[0]-V[j*10],act[1]-V[j*10+1],act[2]-V[j*10+2])}
  return {d,h,ws,D,start:[0,1,2].map(a=>V[j*10+a]),end,act,e,e0};
}
function updThrSel(){
  const s=S.sel,info=s&&s.kind===1&&S.ghost&&S.thr?thrInfo(s.idx):null;
  THR.pts.material.uniforms.uSel.value=s&&s.kind===1?s.idx:-1;
  if(!info||!info.act){THR.err.visible=false;THR.land.visible=false;return}
  const a=w3v(...info.end),b=w3v(...info.act),arr=THR.err.geometry.attributes.position.array;
  arr.set([a[0],a[1],a[2],b[0],b[1],b[2]]);THR.err.geometry.attributes.position.needsUpdate=true;THR.err.computeLineDistances();
  THR.land.position.set(b[0],b[1],b[2]);THR.land.scale.setScalar(1);THR.err.visible=THR.land.visible=true;
}
const pct=x=>Number.isFinite(x)?((x>=0?'+':'')+(x*100).toFixed(1).replace('.',',')+' %'):'—';
const pc0=x=>Number.isFinite(x)?Math.round(x*100)+' %':'—';
const v3=A=>A?'('+A.map(x=>(x>=0?'+':'')+x.toFixed(3)).join(', ')+')':'—';
function fcurve(VV,P,b,arr){ /* the cycloidal F-curve from T0 to T1: one easing per axis (G-3) */
  if(!(P[b+S.T0]&&P[b+S.T1]))return 0;
  const A=(b+S.T0)*10,B=(b+S.T1)*10;
  for(let s=0;s<NS;s++){const u=s/(NS-1),X=zp(VV,A,B,S.T0,S.T1,u,0),Y=zp(VV,A,B,S.T0,S.T1,u,1),Z=zp(VV,A,B,S.T0,S.T1,u,2),a=AZ(X),r=2-Z;arr[s*3]=r*Math.sin(a);arr[s*3+1]=Y;arr[s*3+2]=-r*Math.cos(a)}
  return NS;
}
function buildTrail(){
  const s=S.sel,arr=pathGeo.attributes.position.array;let n=0;
  pathD0=S.T0;
  if(s&&(s.kind===1||s.kind===2)){
    if(S.ghost){const P=s.kind===1?PRES:CP,VV=s.kind===1?V:CV,b=s.idx*F;let first=-1;
      if(pathReady(s.kind,s.idx)){for(let d=S.T0;d<=S.T1;d++){const q=b+d;if(!P[q]){if(first<0)continue;const k=n-1;arr[n*3]=arr[k*3];arr[n*3+1]=arr[k*3+1];arr[n*3+2]=arr[k*3+2];n++;continue}
          if(first<0)first=d;const p=pathAt(s.kind,s.idx,d);arr[n*3]=p[0];arr[n*3+1]=p[1];arr[n*3+2]=p[2];n++}
        if(first>=0)pathD0=first;} else {
      /* YB-230 : le tracé de l'année suit le chemin lissé */
      for(let d=S.T0;d<=S.T1;d++){const q=b+d;if(!P[q]){if(first<0)continue;const k=n-1;arr[n*3]=arr[k*3];arr[n*3+1]=arr[k*3+1];arr[n*3+2]=arr[k*3+2];n++;continue}
        if(first<0)first=d;const p=posOf(VV,q);arr[n*3]=p[0];arr[n*3+1]=p[1];arr[n*3+2]=p[2];n++}
      if(first>=0)pathD0=first;}}
    else n=s.kind===1?fcurve(V,PRES,s.idx*F,arr):fcurve(CV,CP,s.idx*F,arr);
  }
  pathN=n;
  pathGeo.setDrawRange(0,n);pathGeo.attributes.position.needsUpdate=true;yearPath.visible=n>1;
  CARDS.forEach((c,ci)=>{const g=trails[ci].geometry,m=fcurve(CV,CP,ci*F,g.attributes.position.array);g.setDrawRange(0,m);g.attributes.position.needsUpdate=true;trails[ci].userData.n=m});
}

/* ---------------- Per-frame application ---------------- */
/* Cycloidal half-arch, for positions and colours alike (direction settled by Éric, 31 Dec 2026, as 13 Sep / END GAME G-3):
   rise (gain) 1 − c(1 − t): starts fast, lands softly; descent (loss) c(t) = (πt − sin πt)/π: starts slowly, crashes on arrival;
   a channel or axis that does not change stays still. */
const cyc=t=>(Math.PI*t-Math.sin(Math.PI*t))/Math.PI;
const PICKGOLD=new THREE.Color(0xe8c872);
function CY(a,b,t){const D=b-a;if(D>0)return a+D*(1-cyc(1-t));if(D<0)return a+D*cyc(t);return a}
const ease=CY,EZ=CY;
const clamp1=x=>x<-1?-1:x>1?1:x;
/* Colour (attribute 6) and saturation (attribute 10): every RGB channel follows the same half-arch. */
const ZRGB=ZCOL.map(c=>{const k=new THREE.Color(c);return [k.r,k.g,k.b]});
function satRGB(z,s){const c=ZRGB[z],g=.3*c[0]+.59*c[1]+.11*c[2];return [g+(c[0]-g)*s,g+(c[1]-g)*s,g+(c[2]-g)*s]}
function paint(o,ca,cb,sa,sb,t){const A=satRGB(ca,LV.sat[sa]),B=satRGB(cb,LV.sat[sb]),r=CY(A[0],B[0],t),g=CY(A[1],B[1],t),b=CY(A[2],B[2],t);o.faceMat.color.setRGB(r,g,b);o.edgeMat.color.setRGB(r,g,b)}
const layerOn=o=>o.kind===1?S.layers.c1:S.layers[CARDS[o.idx].ty];
/* v20.76 (Éric, 16-18 Nov 2026): the net (filet) and the dance (replay with several actors).
   Net: one click on a Class 2 still steps down one floor. Two clicks on the Class 4 climb, and the net brings that floor's
   Class 1 objects back up: on the upper floor they stay lit, the others fade. The net is cumulative (each climb adds,
   never replaces); "tout le banc" brings back every Class 1 of every Class 2 present, at once; "un à un" brings back one
   family per climb (the floor just left). It lives across floors until its × empties it.
   Dance: one click on a Class 1 engages it (it stays lit), two clicks on an engaged actor disengage it; "tous" engages all. */
const NET=new Set(),ACT=new Set();
function netKey(i){const t=TK[i];return t?String(t.s):''}
function netApply(){NET.clear();const W=window.UM_NET;if(!W||!W.syms.size)return;for(let i=0;i<N1;i++)if(W.syms.has(netKey(i)))NET.add(i)}
function netAscend(){
  if(!window.UM_NET)window.UM_NET={mode:'banc',syms:new Set(),fams:[]};
  const W=window.UM_NET,syms=[];for(let i=0;i<N1;i++){let p=0;for(let d=0;d<F&&!p;d++)p=PRES[i*F+d];if(p)syms.push(netKey(i))}
  window.UM_NET_PENDING=syms.length?{from:SYS.id,name:SYS.name,syms,mode:W.mode}:null; /* v20.81: an empty chamber brings nothing up */
  /* v20.81 (Éric, 18 Nov; Claude 1AFT7v9g, 1SDM1lTC): the climb brings the subsystem with all its cousins. Arriving on
     Finance, the bloom opens at the depth of the floor just left, so the same category level, extracted from every
     containing system, stands in Finance. From the top of a silo (Art, Sports, Santé) the climb lands on the HUB home. */
  const by=window.UM_FLOOR_BY||{},me=by[SYS.id],par=me&&me.parent;
  if(!par||par==='world'){let d=0,f=me,n=0;while(f&&f.id!=='world'&&n++<16){if(f.level==='silo'){d=0;break}d++;f=by[f.parent]}
    window.UM_BLOOM_HOLD=Math.min(d,window.UM_BLOOM_FLOORMAX||0);}
  goParent();
}
function netArrive(){
  const P=window.UM_NET_PENDING;window.UM_NET_PENDING=null;if(!P||P.from===SYS.id)return;const W=window.UM_NET;
  if(P.mode==='banc'){CARDS.forEach(c=>c.members.forEach(i=>W.syms.add(netKey(i))));P.syms.forEach(k=>W.syms.add(k));W.fams.push(P.name+' · tout le banc')}
  else{P.syms.forEach(k=>W.syms.add(k));W.fams.push(P.name)}
}
function netUI(){
  let bar=document.getElementById('umNetBar');
  if(!bar){bar=document.createElement('span');bar.id='umNetBar';bar.style.cssText='display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap';
    bar.innerHTML='<button type="button" id="umNetMode" title="Filet : ce que deux clics sur la Classe 4 ramènent au niveau supérieur"></button><span id="umNetInfo"></span><button type="button" id="umNetClr" title="Vider le filet">×</button><button type="button" id="umActAll" title="Danse : engager tous les acteurs (clic = engager, double-clic = désengager)">Acteurs : tous</button><span id="umActInfo"></span><button type="button" id="umActClr" title="Désengager tous les acteurs">×</button>';
    gBtn.insertAdjacentElement('afterend',bar);
    bar.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&window.__umNetApi)window.__umNetApi(b.id)})}
  const W=window.UM_NET||{mode:'banc',syms:new Set(),fams:[]};
  $('umNetMode').textContent='Filet : '+(W.mode==='un'?'un à un':'tout le banc');
  $('umNetInfo').textContent=W.fams.length?W.fams.length+(W.fams.length>1?' prises · ':' prise · ')+NET.size+' ici':'';
  $('umNetInfo').title=W.fams.join(' + ');$('umNetClr').hidden=!W.fams.length;
  $('umActInfo').textContent=ACT.size?ACT.size+(ACT.size>1?' acteurs engagés':' acteur engagé'):'';$('umActClr').hidden=!ACT.size;
}
window.__umNetApi=id=>{
  if(!window.UM_NET)window.UM_NET={mode:'banc',syms:new Set(),fams:[]};const W=window.UM_NET;
  if(id==='umNetMode')W.mode=W.mode==='un'?'banc':'un';
  else if(id==='umNetClr'){W.syms.clear();W.fams.length=0;netApply()}
  else if(id==='umActAll'){for(let i=0;i<N1;i++)if(PRES[i*F+S.T0]||PRES[i*F+S.T1])ACT.add(i)}
  else if(id==='umActClr')ACT.clear();
  netUI();dirty=true;
};
function focusDim(o){
  if(o.kind===1||o.kind===2){const H=hlNow();if(H)return (o.kind===1?H.c1:H.c2).has(o.idx)?hlIn():hlOut()} /* v21.63.4 */
  let d=focusDim0(o);
  if(o.kind===1){
    if(ACT.size)d=ACT.has(o.idx)?1:Math.min(d,restDim());
    else if(NET.size&&!S.focus)d=NET.has(o.idx)?1:((TRAVELSYS||SEL30)?restDim():.16);
  }
  if(o.kind!==1&&o.kind!==2)return d;
  /* v21.27: every selected object and its members stay lit; v21.54: the same state (selOn / selLit) also shows the volume */
  if(!selOn())return d;
  return selLit(o.kind,o.idx)?d:Math.min(d,restDim());
}
function focusDim0(o){
  if(!S.focus)return 1;
  const f=S.focus;
  if(f.kind===o.kind&&f.idx===o.idx)return 1;
  if(f.kind===2&&o.kind===1&&CARDS[f.idx].mset.has(o.idx))return (TRAVELSYS||SEL30)?1:.8;
  if(f.kind===1&&o.kind===2&&CARDS[o.idx].mset.has(f.idx))return (TRAVELSYS||SEL30)?1:.8;
  return restDim();
}
let bloomLevel=0,bloomPrev=0,bloomT0=0;
function bloomK(depth){
  const u=Math.min(1,(performance.now()-bloomT0)/800),e=u*u*(3-2*u);
  if(depth>bloomPrev&&depth<=bloomLevel) return e;
  if(depth<=bloomPrev&&depth>bloomLevel) return 1-e;
  return depth<=bloomLevel?1:0;
}
if(SYS.id==='world'){
  let bloomGhostTimer=null;
  window.__umSetBloom=function(level){
    bloomPrev=bloomLevel;bloomLevel=level;bloomT0=performance.now();dirty=true;
    if(TWO&&S.sghost)buildShortGhost(); /* v20.83: the short ghost follows the opened layers */
    clearTimeout(bloomGhostTimer);
    /* v22.21 (Éric, 31 Dec 2026, 1 h 40): rebuild Finance ghosts once the objects are fully open, even while paused */
    bloomGhostTimer=setTimeout(()=>{bloomGhostTimer=null;if(alive&&TWO&&S.sghost){buildShortGhost();dirty=true}},810);
  };
  window.__umBloomInfo=function(){
    const layers={}, floors=[];
    let vis=0;
    O1.forEach(o=>{
      if(!o.root.visible) return;
      vis++;
      const d=(TK[o.idx]&&TK[o.idx].bloom)||0;
      layers[d]=(layers[d]||0)+1;
      if(floors.length<8) floors.push(TK[o.idx]&&TK[o.idx].floor);
    });
    let c2=0; O2.forEach(o=>{ if(o.root.visible) c2++; });
    return {level:bloomLevel, vis:vis, c2:c2, layers:layers, n1:N1, floors:floors, max:window.UM_BLOOM_MAX||0};
  };
}
function cardBloom(idx){
  const c=CARDS[idx];
  if(!c) return 1;
  if(c._bd!=null) return c._bd;
  let m=0;
  c.members.forEach(i=>{const b=TK[i]&&TK[i].bloom; if(b&&(!m||b<m)) m=b});
  c._bd=m||1;
  return c._bd;
}
function applyObj(o,d0,d1,t,dt){
  const isC=o.kind===2,P=isC?CP:PRES,VV=isC?CV:V,b=o.idx*F;
  const p0=P[b+d0],p1=P[b+d1];
  const forced=isC&&window.__umShowAllC2&&window.__umShowAllC2[SYS.id];
  if(!(p0||p1)||(!forced&&!layerOn(o))){o.root.visible=false;o.cur=null;return}
  const aggSt=window.__umAgg&&__umAgg.of?__umAgg.of(o.kind,o.idx):'on';
  if(aggSt==='off'||aggSt==='ghost'){o.root.visible=false;o.cur=null;return}
  if(LAZY1&&!isC&&!lazyOn(o.idx)){o.root.visible=false;o.cur=null;return} /* v21.44: drawn only once a selection calls it */
  if(SPORTC2SYS&&!isC){o.root.visible=false;o.cur=null;return} /* v21.49: no Class 1 on the Sport floor until the whole of the players is available [INCOMPLET] */
  let bk=1;
  if(SYS.id==='world'&&isC){ if(!forced) bk=bloomK(cardBloom(o.idx)); }
  else if(SYS.id==='world'&&TK[o.idx]&&TK[o.idx].bloom) bk=bloomK(TK[o.idx].bloom);
  if(bk<0.02){o.root.visible=false;o.cur=null;return}
  o.root.visible=true;
  const da=p0?d0:d1,db=p1?d1:d0,A=(b+da)*10,B=(b+db)*10;
  const v=k=>zp(VV,A,B,d0,d1,t,k);
  const X=v(0),Y=v(1),Z=v(2),a=AZ(X),r=2-Z;
  let heading=a;
  o.root.position.set(r*Math.sin(a),Y,-r*Math.cos(a));
  let zoneCard=!isC&&SYS.id==='world'&&TK[o.idx]&&TK[o.idx].floor&&window.UM_CARDINAL&&UM_CARDINAL[TK[o.idx].floor];
  if(!zoneCard&&isC&&SYS.id==='world'&&window.UM_FLOORS){
    const z=UM_FLOORS.find(f=>f.level==='zone'&&f.name===CARDS[o.idx].name);
    if(z&&UM_CARDINAL[z.id]) zoneCard=UM_CARDINAL[z.id];
  }
  if(S.layers.spacing&&!S.ghost&&!zoneCard){const OF=isC?OFF2:OFF1,q0=o.idx*6,w=p0&&p1?t:(p0?0:1),u=1-w;o.root.position.x+=OF[q0]*u+OF[q0+3]*w;o.root.position.y+=OF[q0+1]*u+OF[q0+4]*w;o.root.position.z+=OF[q0+2]*u+OF[q0+5]*w}
  if(zoneCard){heading=zoneCard.a;const R=isC?1.35:2.15;o.root.position.set(R*Math.sin(heading),isC?-.05:.42,-R*Math.cos(heading))}
  if(bk<1)o.root.position.multiplyScalar(bk);
  const za=k=>zoneOf(VV[A+k]),zb=k=>zoneOf(VV[B+k]),zd=k=>t<.5?za(k):zb(k);
  setShape(o,zd(3));
  if(isC){const show=selLitC2(o.idx)||hlLit(o); /* v21.54: the volume shows for every Class 2 of the selection, from the same state as the dimming */for(let ci=0;ci<o.body.children.length;ci++){const ch=o.body.children[ci];if(ch.isMesh)ch.visible=show}}
  const L=(arr,k)=>CY(arr[za(k)],arr[zb(k)],t);
  const st=L(LV.stretch,4),pit=L(LV.pitch,6),om=L(LV.spin,7),rol=L(LV.roll,8);
  o.orient.rotation.set(pit,Math.PI/2-heading,-rol,'YXZ');
  o.spinA-=om*dt*(REDUCED?.25:1);o.spin.rotation.y=o.spinA;o.spin.scale.set(1,st,1);
  paint(o,za(5),zb(5),za(9),zb(9),t);
  if(S.ghost&&pathReady(o.kind,o.idx)){ /* YB-230 : chemin composé droit T0 → T1 sur les coordonnées affichées */
    const pc=d0+(d1-d0)*t,st=pathAt(o.kind,o.idx,pc);
    if(!zoneCard){o.root.position.set(st[0],st[1],st[2]);if(bk<1)o.root.position.multiplyScalar(bk);heading=st[3]}
    pathApplyLook(o,st,dt);
    const pp=(pc-S.T0)/Math.max(1,S.T1-S.T0),VV0=isC?CV:V;setShape(o,zoneOf(VV0[(b+(pp<.5?S.T0:S.T1))*10+3]));
  }
  const dim=focusDim(o);
  const pf=(p0&&p1?1:(p0?1-t:t))*bk;
  let kmOp=1;
  if(S.km){let s=0;for(let k=0;k<9;k++)s+=(v(k)+1)*.5;kmOp=s/9}
  /* rev. 23.17 (Éric via Grok, 27 Nov.): the object of consideration and the system's objects must be evident — edges raised */
  if(o.kind===1){const fo=dim*pf*kmOp;o.faceMat.opacity=fo;o.faceMat.depthWrite=fo>.97;o.edgeMat.opacity=.95*fo}
  else{o.edgeMat.opacity=Math.min(1,dim*pf*kmOp);o.faceMat.opacity=(hlLit(o)?1:.45)*dim*pf*kmOp} /* v21.63.4: a lit Class 2 is solid */
  if(S.pickSet&&S.pickSet.has(o.kind+':'+o.idx)){o.edgeMat.color.lerp(PICKGOLD,.55);o.edgeMat.opacity=hlNow()&&!hlLit(o)?Math.max(o.edgeMat.opacity,hlOut()):1} /* v21.63.4: out of the highlight, the OUT volume rules */
  if(!isC&&MOVE&&MOVE.has(o.idx)){o.edgeMat.color.lerp(MOVE.get(o.idx)>0?MOVE.col:MOVEOUT,.75);o.edgeMat.opacity=1} /* v21.50: entering / exiting the observed control */
  const LUM=lumOf(o.kind,o.idx); /* v22.22 */
  syncRings(o, Math.min(1,.95*dim*pf*kmOp*LUM));
  if(o.label)o.label.visible=S.layers.labels&&dim>.5&&!o.card;
  if(HK&&o.tl){const ab=clubAt(o.idx,t<.5?da:db);if(ab&&o.tl.userData.ab!==ab){o.tl.material.map=objTex(o.idx,ab);o.tl.material.needsUpdate=true;o.tl.userData.ab=ab}} /* the logo changes, the object stays */
  if(o.tl){const sh=S.layers.tlabels&&dim>.5&&!o.card;o.tl.visible=sh;if(sh)o.tl.material.opacity=.95*pf}
  if(o.ntag){o.ntag.visible=!o.card;o.ntag.material.opacity=dim*pf;if(!(S.pickSet&&S.pickSet.has(o.kind+':'+o.idx)))o.edgeMat.color.set(o.ntagCol)} /* v21.46 Sport; v21.49: a sport Class 2 too */
  if(LUM!==1){lumApply(o,LUM);if(o.kind===1)o.faceMat.depthWrite=o.faceMat.opacity>.97} /* v22.22: brightness, after every colour and light rule */
  o.cur={d:t<.5?da:db,p:o.root.position};
}
function applyC3(t,dt){
  C3O.forEach((o,z)=>{if(!o)return;
    const n0=C3N[z*2],n1=C3N[z*2+1];
    if(!n0&&!n1){o.body.visible=false;syncRings(o,0);return}o.body.visible=true;
    const A=(z*2+(n0?0:1))*10,B=(z*2+(n1?1:0))*10;
    const za=k=>zoneOf(C3V[A+k]),zb=k=>zoneOf(C3V[B+k]),zd=k=>t<.5?za(k):zb(k);
    setShape(o,zd(3));
    const L=(arr,k)=>CY(arr[za(k)],arr[zb(k)],t);
    o.orient.rotation.set(L(LV.pitch,6),Math.PI/2-o.a,-L(LV.roll,8),'YXZ');
    o.spinA-=L(LV.spin,7)*dt*(REDUCED?.25:1);o.spin.rotation.y=o.spinA;o.spin.scale.set(1,L(LV.stretch,4),1);
    paint(o,za(5),zb(5),za(9),zb(9),t);
    const LUM=lumOf(3,z);lumApply(o,LUM,.14,.85); /* v22.22: Classe 3 brightness (opacities of the canon, × 1 by default) */
    syncRings(o, Math.min(1,.9*LUM));
  });
}
/* v21.23 — Éric, 30 Nov 2026, 01:11 Toronto: the real central object orbits the singularity
   along the transposed Z0 path. position = micro(Z0(τ)) − micro(Z0(T₀)). The smaller stand-in is not drawn. */
function c4Frame(tau){
  const X=z0lin(0,tau),Y=z0lin(1,tau),Z=z0lin(2,tau);
  const tt=Math.max(0,Math.min(1,+tau||0));
  MCG=mcMotionGain(C4O.R*(LV.stretch[LV.stretch.length-1]||1));
  c4Path=c4Orbit();
  const p=c4Path.at(tt);
  core.position.set(p[0],p[1],p[2]);
  core.scale.setScalar(MCG.scale<1?MCG.scale:1);
  C4O.a=Math.atan2(p[0],-p[2]);
  const stand=MB4?MB4.reduce((s,m)=>s+m.count,0):0;
  window.__C4LIVE={sys:SYS.id,tau:Math.round(tt*1e4)/1e4,z0:[X,Y,Z],anchor:[0,0,0],pos:[+p[0].toFixed(5),+p[1].toFixed(5),+p[2].toFixed(5)],z0pos:[+p[0].toFixed(5),+p[1].toFixed(5),+p[2].toFixed(5)],place:'orbite · micro(Z0(τ)) − micro(Z0(T₀))',standIn:stand,size:{c4:C4O.R,c1:.1*DENS,ratio:C4O.R/(.1*DENS)},parts:core.children.length,drift:[Z0B[0]-Z0A[0],Z0B[1]-Z0A[1],Z0B[2]-Z0A[2]],n:[C4N[0],C4N[1]]};
}
function applyC4(t,dt){
  const o=C4O,n0=C4N[0],n1=C4N[1];
  const c4st=window.__umAgg&&__umAgg.of?__umAgg.of(4,0):'on';
  if(c4st==='off'||c4st==='ghost'){o.body.visible=false;syncRings(o,0);return}
  if(!n0&&!n1){o.body.visible=false;syncRings(o,0);return}o.body.visible=true;
  const A=(n0?0:1)*10,B=(n1?1:0)*10;
  const za=k=>zoneOf(C4V[A+k]),zb=k=>zoneOf(C4V[B+k]),zd=k=>t<.5?za(k):zb(k);
  setShape(o,zd(3));
  const L=(arr,k)=>CY(arr[za(k)],arr[zb(k)],t);
  o.orient.rotation.set(L(LV.pitch,6),Math.PI/2-o.a,-L(LV.roll,8),'YXZ'); /* same configuration everywhere: it faces the dial at its own X */
  o.spinA-=L(LV.spin,7)*dt*(REDUCED?.25:1);o.spin.rotation.y=o.spinA;o.spin.scale.set(1,L(LV.stretch,4),1);
  paint(o,za(5),zb(5),za(9),zb(9),t);
  const LUM=lumOf(4,0);lumApply(o,LUM,.5,.95); /* v22.22: Classe 4 brightness */
  syncRings(o, Math.min(1,.95*LUM));
}
/* Vectors from Z0(τ), the moving mean (gold marker), to every rendered object (Class 1 and Class 2); they follow its drift.
   Rev. 23.10: they do not start from the central object, whose position in space is not established. */
const VECG=new THREE.Group();WORLD.add(VECG);
const vecGeo=new THREE.BufferGeometry();vecGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array((N1+NC)*6),3));
const vecLines=new THREE.LineSegments(vecGeo,new THREE.LineBasicMaterial({color:0xe8c872,transparent:true,opacity:N1>400?.07:.14,depthWrite:false}));VECG.add(vecLines);
function vecFrame(tau){
  VECG.visible=!!S.layers.c4v;if(!VECG.visible)return;
  const p=w3v(z0lin(0,tau),z0lin(1,tau),z0lin(2,tau)),arr=vecGeo.attributes.position.array;let m=0;
  const put=o=>{if(!o.root.visible)return;const q=o.root.position;arr[m++]=p[0];arr[m++]=p[1];arr[m++]=p[2];arr[m++]=q.x;arr[m++]=q.y;arr[m++]=q.z};
  O1.forEach(put);O2.forEach(put);
  vecGeo.setDrawRange(0,m/3);vecGeo.attributes.position.needsUpdate=true;
  if(window.__C4LIVE)window.__C4LIVE.vecFrom=[p[0],p[1],p[2]];
}
/* Spacing canon (spec of 12 Sept.): objects keep their class sizes (0,1 · 0,2 · 0,3 · 0,4) and never overlap.
   Shown positions are pushed apart by the least amount; cardinals (heavier) move less; containers do not move. */
const PAD=1.06;
function relaxPts(P,R,M,nd,its,box){ /* P: points {x,y,z}; the first nd move; M = 0 marks a fixed obstacle. box.inner: microcosm, no push out to radius 1 */
  const n=P.length,key=(x,y,z)=>((x+4096)*8192+(y+4096))*8192+(z+4096);
  let rmax=0;for(let i=0;i<n;i++)if(R[i]>rmax)rmax=R[i];const CELL=Math.max(.02,2*rmax*PAD);
  for(let it=0;it<its;it++){
    let moved=false;const grid=new Map();
    for(let i=0;i<n;i++){const p=P[i],k=key(Math.floor(p.x/CELL),Math.floor(p.y/CELL),Math.floor(p.z/CELL));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i)}
    for(let i=0;i<nd;i++){
      const p=P[i],cx=Math.floor(p.x/CELL),cy=Math.floor(p.y/CELL),cz=Math.floor(p.z/CELL);
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){
        const a=grid.get(key(cx+dx,cy+dy,cz+dz));if(!a)continue;
        for(const j of a){
          if(j===i||(j<nd&&j<i))continue;
          const q=P[j];let ex=p.x-q.x,ey=p.y-q.y,ez=p.z-q.z,d=Math.hypot(ex,ey,ez);const m=(R[i]+R[j])*PAD;
          if(d>=m)continue;moved=true;
          if(d<1e-6){ex=Math.cos(i*2.399);ey=Math.sin(i*1.7)*.3;ez=Math.sin(i*2.399);d=Math.hypot(ex,ey,ez)}
          const ov=(m-d)/d,mi=M[i],mj=M[j],wi=mj===0?1:mj/(mi+mj),wj=mj===0?0:mi/(mi+mj);
          p.x+=ex*ov*wi;p.y+=ey*ov*wi;p.z+=ez*ov*wi;
          if(wj){q.x-=ex*ov*wj;q.y-=ey*ov*wj;q.z-=ez*ov*wj}
        }
      }
    }
    const rLo=box&&!box.inner?box.r0:1,rHi=box?box.r1:3,yHi=box?box.y1:1;
    for(let i=0;i<nd;i++){const p=P[i],r=Math.hypot(p.x,p.z),rc=box&&box.inner?Math.min(rHi,r):Math.max(rLo,Math.min(rHi,r));if(r>1e-9&&rc!==r){p.x*=rc/r;p.z*=rc/r}if(p.y>yHi)p.y=yHi;else if(p.y<-yHi)p.y=-yHi}
    if(!moved)break;
  }
}
/* Spacing is resolved once per take (each take is a complete state); each object keeps a small offset from its data position. */
const OFF1=new Float32Array(N1*6),OFF2=new Float32Array(NC*6);
function spacingTakes(){
  OFF1.fill(0);OFF2.fill(0);
  [S.T0,S.T1].forEach((d,ti)=>{
    const P=[],R=[],M=[],ref=[];
    const gap=SYS.id==='world'?1.7:1; /* World doors must clear each other's hit sphere from the opening angle */
    for(let i=0;i<N1;i++){const j=i*F+d;if(!PRES[j])continue;if(LAZY1&&!lazyOn(i))continue; /* v21.44: a route not called is not drawn, so it is not spaced */
      const p=posOf(V,j);P.push({x:p[0],y:p[1],z:p[2]});R.push(.1*DENS*gap);M.push(1);ref.push([OFF1,i,p])}
    for(let c=0;c<NC;c++){const q=c*F+d;if(!CP[q])continue;const p=posOf(CV,q);P.push({x:p[0],y:p[1],z:p[2]});R.push(.2*DENS*gap);M.push(8);ref.push([OFF2,c,p])}
    const nd=P.length;
    C3.forEach(g=>{P.push({x:g.position.x,y:g.position.y,z:g.position.z});R.push(.3);M.push(0)});
    P.push({x:0,y:0,z:0});R.push(C4O.R);M.push(0); /* the central object in its reserved space (hollow centre): fixed, nothing overlaps it */
    relaxPts(P,R,M,nd,S.exp>=1?30:6); /* contracted below ×1 the field cannot hold every object apart: a short pass only */
    for(let k=0;k<nd;k++){const [OF,idx,p]=ref[k],b=(idx*2+ti)*3;OF[b]=P[k].x-p[0];OF[b+1]=P[k].y-p[1];OF[b+2]=P[k].z-p[2]}
  });
}
/* During the movement, one light pass keeps passing objects from overlapping. */
function relax(){
  if(!S.layers.spacing)return;
  const P=[],R=[],M=[];
  O1.forEach(o=>{if(o.root.visible){P.push(o.root.position);R.push(o.R);M.push(1)}});
  O2.forEach(o=>{if(o.root.visible){P.push(o.root.position);R.push(o.R);M.push(8)}});
  const nd=P.length;
  if(S.layers.c3)C3.forEach(g=>{P.push({x:g.position.x,y:g.position.y,z:g.position.z});R.push(.3);M.push(0)});
  if(S.layers.c4){P.push({x:core.position.x,y:core.position.y,z:core.position.z});R.push(C4O.R);M.push(0)}
  relaxPts(P,R,M,nd,1);
}
function applyTrails(){
  CARDS.forEach((c,ci)=>{const l=trails[ci],o=O2[ci];l.visible=!S.ghost&&S.layers.trails&&o.root.visible&&(l.userData.n||0)>1;if(l.visible)l.material.opacity=.12*focusDim(o)});
}
function applyLinks(){
  const s=S.sel,arr=linkGeo.attributes.position.array;let n=0;
  const push=(a,b)=>{if(n>=LCAP-2)return;arr[n*3]=a.x;arr[n*3+1]=a.y;arr[n*3+2]=a.z;n++;arr[n*3]=b.x;arr[n*3+1]=b.y;arr[n*3+2]=b.z;n++};
  if(false&&S.layers.links&&s){ /* v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 12): no relation lines at all — the highlight carries the relation */
    if(s.kind===2&&O2[s.idx].root.visible){const c=O2[s.idx].root.position,cc=CARDS[s.idx],dn=curD();cc.members.forEach(i=>{if(O1[i].root.visible&&(!cc.tk||cc.tk[i*F+dn]))push(c,O1[i].root.position)})}
    if(s.kind===1&&O1[s.idx].root.visible){const p=O1[s.idx].root.position,dn=curD();O2.forEach((o,ci)=>{const cc=CARDS[ci];if(o.root.visible&&cc.mset.has(s.idx)&&(!cc.tk||cc.tk[s.idx*F+dn]))push(p,o.root.position)})}
  }
  linkGeo.setDrawRange(0,n);linkGeo.attributes.position.needsUpdate=true;
}

/* ---------------- UI: attribute rack ---------------- */
const rack=$('rack');rack.innerHTML='';
function lineOptions(k){
  const seen={};
  let h=LINES.filter(l=>AVAIL.includes(l.id)&&!seen[l.id]&&(seen[l.id]=1)).map(l=>`<option value="${l.id}">${esc(l.label)}</option>`).join('');
  return h;
}
/* Icon tiles (Éric, 9 and 10 Nov.): the strip stays on the extreme left; a click on an icon develops, to its right, the choice
   of its analysis and its Gaussian curve with draggable thresholds, without scrolling. A second click on the same icon folds it. */
const APPEL=document.querySelector('.app');
function setGOpen(on){APPEL.classList.toggle('gOpen',!!on);[...rack.children].forEach((b,k)=>b.setAttribute('aria-expanded',on&&S.open===k?'true':'false'));if(on)placeFly()}
/* rev. 23.10: the window stands to the right of the clicked icon, level with it, kept inside the height of the window. */
const FLY={moved:false,x:0,y:0}; /* rev. 23.14: where the viewer moved the Gaussian window */
function placeFly(){
  if(!APPEL.classList.contains('gOpen'))return;
  const P=$('left').lastElementChild,t=rack.children[S.open];if(!P||!t)return;
  const h=P.offsetHeight,w=P.offsetWidth,H=window.innerHeight,Wd=window.innerWidth;
  if(FLY.moved){ /* rev. 23.14: where the viewer put it, kept inside the window */
    P.style.left=Math.round(Math.max(4,Math.min(Wd-w-4,FLY.x)))+'px';P.style.top=Math.round(Math.max(4,Math.min(H-Math.min(h,60)-4,FLY.y)))+'px';return}
  const r=t.getBoundingClientRect();P.style.left='';
  P.style.top=Math.round(Math.max(8,Math.min(H-h-8,r.top+r.height/2-46)))+'px';
}
addEventListener('resize',placeFly);rack.parentElement.addEventListener('scroll',placeFly,{passive:true});
/* rev. 23.14 (Éric, 11 Nov., 15 h 14): the Gaussian window moves by its title bar so it never hides the chamber;
   a double click on the bar puts it back beside its icon. */
(()=>{const P=$('left').lastElementChild,bar=P.querySelector('h2');let d=null;
  bar.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;const r=P.getBoundingClientRect();
    d={dx:e.clientX-r.left,dy:e.clientY-r.top,id:e.pointerId};bar.setPointerCapture(e.pointerId);P.classList.add('drag');e.preventDefault()});
  bar.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;FLY.moved=true;FLY.x=e.clientX-d.dx;FLY.y=e.clientY-d.dy;placeFly()});
  const end=e=>{if(!d)return;d=null;P.classList.remove('drag');try{bar.releasePointerCapture(e.pointerId)}catch(_){}};
  bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
  bar.addEventListener('dblclick',e=>{if(e.target.closest('button'))return;FLY.moved=false;placeFly()});
})();
/* v20.82 (Éric, 19 Nov 2026): the ten glyphs are crisp vectors; a resting icon is dim silver, the selected one bright, the activated one (window open) lit. */
(function(){const s=document.createElement("style");s.textContent=".tile img.ico{opacity:.6;transition:opacity .15s,filter .15s}.tile:hover img.ico{opacity:.85}.tile[aria-pressed=\"true\"] img.ico{opacity:1}.tile[aria-expanded=\"true\"] img.ico{opacity:1;filter:drop-shadow(0 0 1.5px rgba(166,220,255,.95)) drop-shadow(0 0 5px rgba(166,220,255,.5))}";document.head.appendChild(s)})();
ATTR.forEach((A,k)=>{
  const d=document.createElement('button');d.type='button';d.className='tile';d.dataset.k=k;
  d.title=(k+1)+'. '+A.name+' · '+A.tag+(A.desc?' · '+A.desc:'');d.setAttribute('aria-label',(k+1)+'. '+A.name);
  d.innerHTML=`<img class="ico" src="${ICO[k]}" alt=""><span class="tn">${esc(A.name)}</span><span class="zbar" id="zb${k}">${ZCOL.map(c=>`<i style="background:${c};width:20%"></i>`).join('')}</span>`;
  rack.appendChild(d);
  d.setAttribute('aria-expanded','false');
  d.addEventListener('click',()=>{if(APPEL.classList.contains('gOpen')&&S.open===k){setGOpen(false);return}
    S.open=k;refreshRack();setGOpen(true);drawGauss();placeFly();renderFiche()});
});
$('asel').addEventListener('change',e=>{const k=S.open;S.assign[k]=e.target.value;S.cut[k].auto=true;rebuild();syncControls();drawGauss();renderFiche();hoverAnaRefresh()});
/* v22.21 (Éric, voice, 31 Dec 2026, 0 h 38): « when my list is open, I would like to be able to scroll there instead of clicking ».
   Over an analysis list (A: #asel, C: #gCmp) the wheel steps to the next or previous analysis and applies it at once, as a click does;
   ArrowUp / ArrowDown do the same while the list has the focus. One step per wheel notch; a click still works. UM_WHEEL_PICK_BEGIN */
(function(){const SEL='#asel,#gCmp';let acc=0,last=0;
  function step(sel,d){if(!sel||sel.disabled)return false;const o=sel.options,n=o.length;let i=sel.selectedIndex;
    for(;;){i+=d;if(i<0||i>=n)return false;if(!o[i].disabled&&o[i].value!=='')break}
    sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}));return true}
  document.addEventListener('wheel',e=>{const s=e.target&&e.target.closest?e.target.closest(SEL):null;if(!s)return;e.preventDefault();
    const now=Date.now();if(now-last>400)acc=0;last=now;acc+=e.deltaMode===1?e.deltaY*33:e.deltaY;
    while(Math.abs(acc)>=50){const d=acc>0?1:-1;acc-=d*100;if(Math.abs(acc)<50)acc=0;step(s,d)}},{passive:false});
  document.addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;const s=e.target&&e.target.closest?e.target.closest(SEL):null;if(!s)return;
    e.preventDefault();step(s,e.key==='ArrowDown'?1:-1)});
  window.__umWheelPick=step;})();
/* UM_WHEEL_PICK_END */
function refreshRack(){
  ATTR.forEach((A,k)=>rack.children[k].setAttribute('aria-pressed',S.open===k?'true':'false'));
  const k=S.open,id=eff(k),sel=$('asel');
  sel.innerHTML=lineOptions(k);
  if(!sel.querySelector(`option[value="${id}"]`)){const o=document.createElement('option');o.value=id;o.textContent=LINEINFO[id].label;sel.appendChild(o)}
  sel.value=id;
  sel.disabled=S.mode==='fourier'&&k>=3;
  sel.title=sel.disabled?'Mode Fourier : cet attribut reçoit sa ligne dérivée ; passer en mode Libre pour choisir':'';
}
function zoneCounts(k,d){const c=[0,0,0,0,0];for(let i=0;i<N1;i++){const j=i*F+d;if(PRES[j])c[zoneOf(V[j*10+k])]++}return c}
function refreshZbars(d){
  for(let k=0;k<10;k++){const c=zoneCounts(k,d),n=c.reduce((a,b)=>a+b,0)||1;const bar=$('zb'+k);c.forEach((x,z)=>bar.children[z].style.width=(x/n*100)+'%')}
}

/* ---------------- UI: Gaussian window ---------------- */
const gc=$('gauss'),gx=gc.getContext('2d');
let gGeom=null,drag=-1,dragT=0;
function drawGauss(){
  const k=S.open,id=eff(k),cu=S.cut[k],P=POOL[k]||[];
  $('gk').innerHTML=`<img src="${ICO[k]}" alt="">${k+1} / 10`;$('gtitle').textContent=ATTR[k].name;
  $('gline').textContent=LINEINFO[id].label+(S.mode==='fourier'&&k>=3&&k<=8?' · dérivé (PROPOSED)':'');
  const dpr=Math.min(2,window.devicePixelRatio||1),Wc=gc.clientWidth,Hc=gc.clientHeight;
  gc.width=Wc*dpr;gc.height=Hc*dpr;gx.setTransform(dpr,0,0,dpr,0,0);gx.clearRect(0,0,Wc,Hc);
  const L=10,R=10,T=48,B=72,w=Wc-L-R,h=Hc-T-B; /* v21.51 design: 14 px labels, three staggered bottom rows */
  const span=cu.hi-cu.lo||1,x0=cu.lo-span*.04,x1=cu.hi+span*.04;
  /* v21.48 (Éric, voice, 7 Dec 2026, 20 h 01): the right end of the curve is always the best (+). Sense − mirrors the axis: the
     smallest values come to the right and become the best. Data, thresholds and zone counts do not move. */
  const NEG=cu.pol===-1,X=x=>L+(NEG?(x1-x)/(x1-x0):(x-x0)/(x1-x0))*w;gGeom={X,inv:px=>NEG?x1-(px-L)/w*(x1-x0):x0+(px-L)/w*(x1-x0),T,B,L,w,h};
  const edges=[x0,...cu.c,x1];
  const zx=z=>cu.pol===-1?4-z:z; /* v21.47: with the sense −, the band left of the first threshold expresses α, the right one Ω */
  for(let z=0;z<5;z++){const a=X(edges[z]),b=X(edges[z+1]);gx.fillStyle=ZCOL[zx(z)]+'1c';gx.fillRect(Math.min(a,b),T,Math.abs(b-a),h)}
  const NB=46,bins=new Array(NB).fill(0);let below=0,above=0,inN=0,mu=0,m2=0;
  for(const x of P){if(x<cu.lo){below++;continue}if(x>cu.hi){above++;continue}const b=Math.min(NB-1,Math.floor((x-cu.lo)/span*NB));bins[b]++;inN++;mu+=x;m2+=x*x}
  mu=inN?mu/inN:0;const sd=inN?Math.sqrt(Math.max(1e-18,m2/inN-mu*mu)):1;
  const mx=Math.max(1,...bins),bw=w*(span/(x1-x0))/NB;
  gx.fillStyle='#4a5a74';
  bins.forEach((c,b)=>{const hh=c/mx*h,xa=Math.min(X(cu.lo+span*b/NB),X(cu.lo+span*(b+1)/NB));gx.fillRect(xa+.5,T+h-hh,Math.max(1,bw-1),hh)});
  gx.strokeStyle='#dbe3ee';gx.globalAlpha=.75;gx.lineWidth=1.3;gx.beginPath();
  const pdfScale=inN*(span/NB);
  for(let s=0;s<=120;s++){const x=cu.lo+span*s/120,y=pdfScale*Math.exp(-.5*((x-mu)/sd)**2)/(sd*Math.sqrt(2*Math.PI));const py=T+h-Math.min(h,y/mx*h);s?gx.lineTo(X(x),py):gx.moveTo(X(x),py)}
  gx.stroke();gx.globalAlpha=1;
  gx.font='600 14px system-ui, sans-serif';gx.textBaseline='alphabetic';
  const pRow=[-1e9,-1e9]; /* v21.51: the four % labels take a second row when they would touch */
  cu.c.forEach((c,z)=>{
    const px=X(c);gx.strokeStyle='#e9eef6';gx.lineWidth=1.2;gx.beginPath();gx.moveTo(px,T-4);gx.lineTo(px,T+h);gx.stroke();
    gx.beginPath();gx.arc(px,T-8,4.5,0,Math.PI*2);gx.fillStyle=S.session?'#05080d':'#e9eef6';gx.fill();gx.strokeStyle='#e9eef6';gx.stroke();
    let below=0;for(const x of P){if(x<c)below++;else break}
    const pct=P.length?Math.round(below/P.length*100):0;gx.fillStyle='#8FA3C2';gx.textAlign='center';const pt=(NEG?100-pct:pct)+' %',pw=gx.measureText(pt).width,row=px-pw/2>pRow[0]+4?0:1;pRow[row]=px+pw/2;gx.fillText(pt,px,row?30:14);
  });
  gx.textAlign='center';
  for(let z=0;z<5;z++){gx.fillStyle=ZCOL[zx(z)];gx.font='700 14px system-ui, sans-serif';gx.fillText(ZN[zx(z)],(X(edges[z])+X(edges[z+1]))/2,T+16)}
  const raw=LN[id],cl=x=>Math.max(x0,Math.min(x1,x));
  [[S.T0,'#5c6a82',T+h+3],[S.T1,'#a6dcff',T+h+9]].forEach(([d,c,y])=>{gx.strokeStyle=c;gx.lineWidth=1;for(let i=0;i<N1;i++){const j=i*F+d;if(!PRES[j])continue;const px=X(cl(raw[j]));gx.beginPath();gx.moveTo(px,y);gx.lineTo(px,y+5);gx.stroke()}});
  if(S.sel&&S.sel.kind===1){const a=S.sel.idx*F+S.T0,b=S.sel.idx*F+S.T1,ym=T+h*.5;gx.strokeStyle='#ffffff';gx.lineWidth=1.6;
    if(PRES[a]){const px=X(cl(raw[a]));gx.setLineDash([3,3]);gx.beginPath();gx.moveTo(px,T);gx.lineTo(px,T+h+8);gx.stroke();gx.setLineDash([])}
    if(PRES[b]){const px=X(cl(raw[b]));gx.beginPath();gx.moveTo(px,T);gx.lineTo(px,T+h+14);gx.stroke()}
    if(PRES[a]&&PRES[b]){const pa=X(cl(raw[a])),pb=X(cl(raw[b])),dx=pb>=pa?5:-5;gx.beginPath();gx.moveTo(pa,ym);gx.lineTo(pb,ym);gx.moveTo(pb,ym);gx.lineTo(pb-dx,ym-4);gx.moveTo(pb,ym);gx.lineTo(pb-dx,ym+4);gx.stroke()}}
  gx.font='500 14px system-ui, sans-serif';gx.fillStyle='#8FA3C2';
  const lo=(below?'‹ '+below+'  ':'')+fmt(id,cu.lo),hi=fmt(id,cu.hi)+(above?'  '+above+' ›':'');
  gx.textAlign='left';gx.fillText(NEG?hi:lo,L,Hc-42);
  gx.textAlign='center';gx.fillText('μ '+fmt(id,mu),L+w/2,Hc-24);
  gx.textAlign='right';gx.fillText(NEG?lo:hi,L+w,Hc-6);
  const c0=zoneCounts(k,S.T0),cy=zoneCounts(k,S.T1);
  const yr=[0,0,0,0,0];for(const x of P)yr[x<cu.c[0]?0:x<cu.c[1]?1:x<cu.c[2]?2:x<cu.c[3]?3:4]++;
  const bounds=[`< ${fmt(id,cu.c[0])}`,`${fmt(id,cu.c[0])} → ${fmt(id,cu.c[1])}`,`${fmt(id,cu.c[1])} → ${fmt(id,cu.c[2])}`,`${fmt(id,cu.c[2])} → ${fmt(id,cu.c[3])}`,`≥ ${fmt(id,cu.c[3])}`];
  /* v21.51 (design): the zone glyph is written in the panel's text colour (Ω red on dark was 6.3:1, under 7:1); its zone colour is the swatch before it */
  $('ztab').innerHTML=`<tr><th>zone</th><th>T₀</th><th>T₁</th><th>expression</th></tr>`+
    [4,3,2,1,0].map(z=>`<tr title="${esc(bounds[zx(z)])}"><td><i class="zsw" style="background:${ZCOL[z]}"></i>${ZN[z]}</td><td>${c0[z]}</td><td>${cy[z]}</td><td style="color:var(--muted)">${esc(ATTR[k].levels[z])}</td></tr>`).join('');
  $('lockmsg').textContent=S.session?'Session ouverte : bornes fixées':(S.cut[k].auto?'Bornes 20 / 40 / 60 / 80 · déplaçables':'Bornes déplacées · non fixées');
  $('resetCut').disabled=!!S.session||S.cut[k].auto;
  gc.style.cursor=S.session?'default':'ew-resize';
  benchDraw();cmpDraw();gmodePaint();
  polPaint();palPaint();
}
function gPick(e){const r=gc.getBoundingClientRect();return e.clientX-r.left}
gc.addEventListener('pointerdown',e=>{
  if(S.session||!gGeom)return;const px=gPick(e),cu=S.cut[S.open];
  let best=-1,bd=10;cu.c.forEach((c,z)=>{const dd=Math.abs(gGeom.X(c)-px);if(dd<bd){bd=dd;best=z}});
  if(best>=0){drag=best;gc.setPointerCapture(e.pointerId)}
});
gc.addEventListener('pointermove',e=>{
  if(drag<0)return;const cu=S.cut[S.open],v=gGeom.inv(gPick(e)),span=(cu.hi-cu.lo)*1e-3;
  const lo=drag?cu.c[drag-1]+span:cu.lo+span,hi=drag<3?cu.c[drag+1]-span:cu.hi-span;
  cu.c[drag]=Math.max(lo,Math.min(hi,v));cu.auto=false;
  const now=performance.now();if(now-dragT>70){dragT=now;rebuild()}drawGauss();
});
const endDrag=()=>{if(drag<0)return;drag=-1;rebuild();drawGauss();renderFiche()};
gc.addEventListener('pointerup',endDrag);gc.addEventListener('pointercancel',endDrag);
$('resetCut').addEventListener('click',()=>{S.cut[S.open].auto=true;rebuild();drawGauss();renderFiche()});

/* ---------------- v21.47 (Éric, voice, 7 Dec 2026, 15 h, Toronto) ----------------
   1. « Sometimes the best result is the smallest one, and sometimes the biggest one. » Beside the Gaussian curve of every
      attribute, a ± switch swaps its two ends: + at the right (the highest value expresses α, default) or + at the left (the
      lowest value expresses α). The data, the curve and the four thresholds do not move; the reading is mirrored (normFn).
      The sense is fixed with the bounds when a session is open, kept per attribute across universes during the visit
      (window.__umPol), and a tile whose sense is − carries a small −.
   2. « Lots of people are colour-blind. » The Colour attribute window offers the two commonly accepted colour-blind-safe
      charts (Okabe–Ito, Paul Tol) beside the standard one. The chart repaints the whole zone language at once. */
(function(){if(document.getElementById('um2148css'))return;const st=document.createElement('style');st.id='um2148css';st.textContent=
 '.gpol{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:3px 0 3px}'+
 '.gpol .pe{flex:0 0 auto;min-width:30px;text-align:center;font:700 15px/22px "IBM Plex Mono",ui-monospace,monospace;border:1px solid #2a3a52;border-radius:6px;background:#0b121c;cursor:pointer;padding:0 6px}'+
 '.gpol .pe[aria-pressed="true"]{border-color:#a6dcff}'+
 '.gpol .pe:disabled{opacity:.5;cursor:default}'+
 '.gpol .gpolc{flex:1 1 auto;min-width:0;text-align:center;font:500 10px "IBM Plex Mono",ui-monospace,monospace;color:#8b98ad;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.gpal[hidden]{display:none!important}'+
 '.tile[data-pol="-1"]{position:relative}'+
 '.tile[data-pol="-1"]::after{content:"−";position:absolute;top:0;right:3px;font:700 12px/14px "IBM Plex Mono",ui-monospace,monospace;color:#a6dcff;pointer-events:none}';
 document.head.appendChild(st)})();
function umEnsure(id,html,before){let e=$(id);if(!e&&before&&before.parentNode){const t=document.createElement('div');t.innerHTML=html;e=t.firstElementChild;before.parentNode.insertBefore(e,before)}return e}
/* v21.48 consolidated (Éric, voice, 7 Dec 2026, 20 h 01): « two buttons at the end of the Gaussian curve with a plus and minus, by
   default plus on the right; we can switch it so the smallest will come to the right and become the best; for every attribute ».
   Two buttons sit under the two ends of the curve: − at the left end, + at the right end. A click on either switches the sense. */
(function(){const g=$('gauss');if(!g||$('gPolRow'))return;const t=document.createElement('div');
  t.innerHTML='<div class="gpol" id="gPolRow" role="group" aria-label="Sens de l’attribut : le bout droit de la courbe est le meilleur"><button type="button" class="pe" id="gPolL">−</button><span class="gpolc" id="gPol" role="status" aria-pressed="false"></span><button type="button" class="pe" id="gPolR">+</button></div>';
  g.parentNode.insertBefore(t.firstElementChild,g.nextSibling)})();
umEnsure('gPalRow','<label class="asel gpal" id="gPalRow" hidden><span>Palette</span><select id="gPal" aria-label="Palette de couleurs des cinq zones, dont deux conçues pour le daltonisme" title="Okabe–Ito et Paul Tol restent lisibles en protanopie, deutéranopie et tritanopie"></select></label>',$('gline'));
if($('gPal'))$('gPal').innerHTML=Object.keys(ZPAL).map(id=>`<option value="${id}">${esc(ZPAL[id].name)}</option>`).join('');
function polPaint(){
  const b=$('gPol'),L=$('gPolL'),R=$('gPolR');
  ATTR.forEach((A,kk)=>{const t=rack.children[kk];if(t)t.dataset.pol=S.cut[kk].pol===-1?'-1':'1'});
  if(!b||!L||!R)return;const k=S.open,neg=S.cut[k].pol===-1;
  L.textContent='−';R.textContent='+';L.style.color=ZCOL[0];R.style.color=ZCOL[4];
  b.textContent=neg?'à droite : le plus petit = meilleur':'à droite : le plus grand = meilleur';
  b.setAttribute('aria-pressed',neg?'true':'false');
  const tt=S.session?'Session ouverte : le sens est fixé avec les bornes':'Inverser le sens de '+ATTR[k].name+' : le plus '+(neg?'grand':'petit')+' viendra à droite et sera le meilleur';
  [L,R].forEach(x=>{x.disabled=!!S.session;x.title=tt;x.setAttribute('aria-pressed',neg?'true':'false')});
  L.title=(neg?'Bout gauche : valeurs les plus grandes, − (Ω). ':'Bout gauche : valeurs les plus petites, − (Ω). ')+tt;
  R.title=(neg?'Bout droit : valeurs les plus petites, + (α). ':'Bout droit : valeurs les plus grandes, + (α). ')+tt;
}
function setPol(k,p){if(S.session)return false;const cu=S.cut[k];cu.pol=p===-1?-1:1;window.__umPol=window.__umPol||[];window.__umPol[k]=cu.pol;rebuild();syncControls();drawGauss();renderFiche();return true}
['gPolL','gPolR'].forEach(id=>{if($(id))$(id).addEventListener('click',()=>{const k=S.open;setPol(k,S.cut[k].pol===-1?1:-1)})});
function palPaint(){const r=$('gPalRow'),sel=$('gPal');if(!r||!sel)return;r.hidden=S.open!==5;if(sel.value!==window.__umPalId)sel.value=window.__umPalId}
function applyPal(id){
  if(!ZPAL[id])return false;const p=ZPAL[id];window.__umPalId=id;try{localStorage.setItem('um.palette',id)}catch(e){}
  for(let z=0;z<5;z++){ZCOL[z]=p.col[z];const c=new THREE.Color(p.col[z]);ZRGB[z][0]=c.r;ZRGB[z][1]=c.g;ZRGB[z][2]=c.b}
  ATTR[5].levels=p.lv.slice();
  [...rack.children].forEach(t=>{const bar=t.querySelector('.zbar');if(bar)[...bar.children].forEach((i,z)=>{i.style.background=ZCOL[z]})});
  C3O.forEach((o,z)=>{if(o&&o.edgeMat)o.edgeMat.color.set(ZCOL[z])});
  C3LB.forEach((lb,z)=>{if(!lb||!C3ON[z]||!lb.parent)return;const g=lb.parent,nl=label(C3SYM[z],ZCOL[z],.2);nl.position.copy(lb.position);nl.visible=lb.visible;g.remove(lb);if(lb.material.map)lb.material.map.dispose();lb.material.dispose();g.add(nl);C3LB[z]=nl});
  drawLegend();drawGauss();renderFiche();dirty=true;return true;
}
if($('gPal'))$('gPal').addEventListener('change',e=>applyPal(e.target.value));
/* ---------------- v21.50 (Éric, voice, 7 Dec 2026, 20 h 45 – 20 h 49): A · B · C · D at the very top of the attribute panel ----------------
   A · Analyse : opens the window where the analysis (the data line) of the attribute is chosen.
   B · Benchmark : two thresholds on the Gaussian curve bound a target. On X, Y and Z they define the λ trap (TRAP above).
   C · Comparative : another analysis window to compare (same analysis on another time frame, or other) — placeholder [INCOMPLET].
   D · Discriminant : what the window already was — four thresholds that squeeze the middle and define the sides (five zones).
   A click on λ⁻ or λ⁺ opens the attribute panel in B on X for that λ. */
(function(){if(document.getElementById('um2150css'))return;const st=document.createElement('style');st.id='um2150css';st.textContent=
 '#gModes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:4px 0 6px}'+
 '#gModes button{min-width:0;font:700 14px/26px "IBM Plex Mono",ui-monospace,monospace;color:#dbe3ee;background:#0b121c;border:1px solid #2a3a52;border-radius:6px;cursor:pointer;padding:0}'+
 '#gModes button[aria-pressed="true"]{border-color:#e8c872;color:#e8c872;background:#1a1608}'+
 '#gModeBox{font:500 14px/1.45 system-ui,"Segoe UI",sans-serif;color:#b8c3d4;margin:2px 0 4px}'+
 '#gModeBox:empty{display:none}#gModeBox .gm-row{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:3px}'+
 '#gModeBox button{font:600 10.5px "IBM Plex Mono",ui-monospace,monospace;color:#dbe3ee;background:#101a28;border:1px solid #2a3a52;border-radius:5px;padding:2px 7px;cursor:pointer}'+
 '#gModeBox button[aria-pressed="true"]{border-color:#ffd166;color:#ffd166}#gModeBox button:disabled{opacity:.5;cursor:default}'+
 '#gModeBox .inc{color:#ff9f6b}#gModeBox b{color:#ffd166;font-weight:600}'+
 '.app.gmA #asel{outline:2px solid #e8c872;outline-offset:1px}';document.head.appendChild(st)})();
(function(){const L=$('left');if(!L)return;if(!$('gModes')){const d=document.createElement('div');d.id='gModes';d.setAttribute('role','group');d.setAttribute('aria-label','Mode de la fenêtre de l’attribut');
  [['A','Analyse : choisir l’analyse (la ligne de données) de l’attribut'],['B','Benchmark : deux bornes sur la courbe délimitent une cible ; sur X, Y, Z elles règlent le piège λ'],['C','Comparative : une autre analyse à comparer (autre fenêtre de temps…) [INCOMPLET]'],['D','Discriminant : quatre bornes qui serrent le milieu et définissent les côtés']].forEach(([m,t])=>{
    const b=document.createElement('button');b.type='button';b.dataset.gmode=m;b.textContent=m;b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-pressed',m==='D'?'true':'false');
    d.appendChild(b)});
  /* v21.51 (Éric, voice, 8 Dec 2026, 0 h 15): « not on top of the attribute symbols — in every window where you control the Gaussian
     curve; in every one of them you choose your A, B, C, D, and you can have none ». In the window, under its title row. */
  const gt=$('gtitle');gt.parentNode.insertBefore(d,gt);
  const g=$('gauss');if(g&&!$('gModeBox')){const x=document.createElement('div');x.id='gModeBox';x.setAttribute('aria-live','polite');g.parentNode.insertBefore(x,g)}}
/* v22.22 (Grok, 31 déc. 2026) : #gModes reste dans la page d’un étage à l’autre, mais boot() annule les écouteurs de l’exécution précédente
   (BOOT.ac.abort) ; ses boutons A · B · C · D perdaient donc leur clic dès le premier changement d’étage. Le clic est relié à chaque boot. */
document.querySelectorAll('#gModes [data-gmode]').forEach(b=>b.addEventListener('click',()=>setGMode(b.dataset.gmode)))})();
function setGMode(m,opts){
  if(m!==null&&!/^[ABCD]$/.test(m))return false;
  if(m!==null&&m===S.gmode&&!(opts&&opts.force))m=null; /* v21.51: a click on the active mode leaves it: no mode (the window only reads) */
  S.gmode=m;
  if(m==='B'&&S.open>2)S.open=0;
  if(opts&&opts.k!=null)S.open=opts.k;
  document.querySelectorAll('#gModes [data-gmode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gmode===m?'true':'false'));
  APPEL.classList.toggle('gmA',m==='A');
  refreshRack();setGOpen(true);drawGauss();placeFly();renderFiche();
  if(m==='A'){const a=$('asel');if(a){try{a.focus()}catch(e){}try{if(a.showPicker)a.showPicker()}catch(e){}}}
  return true;
}
const BENCHCOL='#ffd166';let bGeom=null,bDrag=-1;
/* v21.51 add-on: C draws the chosen analysis over the curve (its own range, the same width: outline in light blue) and compares the
   two lines over the objects present at T₁: n, medians, Spearman's rank correlation. */
/* v22.19 (Éric, voice, 29 Dec 2026): « Horloge » leaves the top bar. Its columns are the preset comparatives of C, in every attribute
   window, when the data file holds them ; the full analysis list of the file stays below them. Choosing a clock column still sets the
   spacing of the ghosts, as the top-bar control did. Two-take markets hold only volume and traded value; the other files, their own list. */
const CMPSRC={vol:'lvol',tv:'tv1',aret:'ret1',vol20:'vol20',sess:null};
const CMPCLK=(HK||GC)?[]:GCLK.filter(c=>!TWO||TEN||c.id==='vol'||c.id==='tv');
const CMPLN={};
/* v22.22 — C · fenêtre de temps (Éric, voix, 31 déc. 2026, 15 h 07 ; écrit 15 h 00). C compare A avec n'importe quelle analyse choisie ;
   la fenêtre de temps est facultative : sans fenêtre, C lit la fenêtre de A (T₀ → T₁), comme avant. Les autres fenêtres viennent de la
   série quotidienne de l'étage (Yahoo, essai NC) : le fichier A (2 janv. 2026 → dernière séance) joint à son fichier C (2025,
   window.UM_CFRAMES[étage], chargé par engine/fin-daily.js), donc toute fenêtre du 2 janv. 2025 à la dernière séance.
   Semaine, mois, trimestre précédents : les deux dates reculent ensemble (5, 21, 63 séances ; « two dates have to be rolling
   simultaneously »). Même fenêtre un an plus tôt : chaque date recule d'une année civile (la séance de ce jour ou la précédente).
   Personnalisée : T₀′ et T₁′ au choix. Sans analyse choisie, C prend l'analyse de A (la même analyse sur une autre fenêtre).
   Chaque objet de C va de sa valeur à T₀′ à sa valeur à T₁′ sur la demi-arche cycloïdale (gain : départ rapide, arrivée douce ;
   perte : départ lent, fin abrupte), au pas de la lecture de A : A et C se lisent côte à côte selon la même loi. Les dix analyses de
   base se recalculent sur la fenêtre (mêmes formules que plus haut, origine = T₀′) ; Fourier et Kobayashi Maru restent dans la fenêtre de A. */
const CFRAMES=[['','Fenêtre de A (T₀ → T₁)'],['yr','Même fenêtre, un an plus tôt'],['w','Semaine précédente (5 séances)'],['m','Mois précédent (21 séances)'],['q','Trimestre précédent (63 séances)'],['cust','Personnalisée (T₀′ → T₁′)']];
const CFSHIFT={w:5,m:21,q:63};
const CFBASE={ytd:1,vol20:1,tv20:1,tv1:1,ret1:1,ret5:1,mom20:1,dd:1,lprice:1,lvol:1};
S.cfr=S.cfr||{};S.cfc=S.cfc||{};
let CFTL=null;const CFCACHE=new Map();
function cfTimeline(){
  if(CFTL)return CFTL;
  if(TEN){const w=window.UM_WORLD_CF;if(!w)return {dates:DATA.dates.slice(),P:0,ok:false,ext:false}; /* not loaded yet: asked again at the next paint */
    const nan=w.dates.map(()=>NaN),f0=x=>x.map(y=>y==null?NaN:y),i0=w.dates.findIndex(d=>d>='2026-01-01');
    const c=TK.map(t=>{const q=!t.c1&&w.f[t.floor];return q?f0(q.c):nan}),v=TK.map(t=>{const q=!t.c1&&w.f[t.floor];return q?f0(q.v):nan});
    CFTL={dates:w.dates,P:i0,ok:true,ext:true,c,v,i0,i1:w.dates.length-1};return CFTL}
  if(HK||GC||TWO){CFTL={dates:DATA.dates.slice(),P:0,ok:false,ext:false};return CFTL}
  const ext=window.UM_CFRAMES&&window.UM_CFRAMES[SYS.id],ed=(ext&&ext.data&&ext.data.dates)||[];
  let P=0;while(P<ed.length&&ed[P]<DATA.dates[0])P++;
  const dates=ed.slice(0,P).concat(DATA.dates),L=dates.length,exBy={};
  if(ext&&P)ext.data.t.forEach(t=>{exBy[t.s]=t});
  const c=new Array(N1),v=new Array(N1);
  for(let i=0;i<N1;i++){const C=new Float64Array(L).fill(NaN),V=new Float64Array(L).fill(0),e=exBy[TK[i].s],t=TK[i];
    if(e)e.c.forEach((x,k)=>{const d=e.o+k;if(d<P&&Number.isFinite(x)&&x>0){C[d]=x;V[d]=+e.v[k]||0}});
    t.c.forEach((x,k)=>{const d=P+t.o+k;if(Number.isFinite(x)&&x>0){C[d]=x;V[d]=+t.v[k]||0}});
    let last=NaN;for(let d=0;d<L;d++){if(Number.isFinite(C[d]))last=C[d];else if(Number.isFinite(last))C[d]=last} /* a hole keeps the previous close, volume 0 = absence */
    c[i]=C;v[i]=V}
  CFTL={dates,P,ok:true,ext:P>0,c,v};return CFTL;
}
function cfVal(id,i,d0,d){
  const T=CFTL,c=T.c[i],v=T.v[i];let o=d0;while(o<=d&&!Number.isFinite(c[o]))o++;
  if(o>d||!Number.isFinite(c[d]))return NaN;const cd=c[d];
  switch(id){
    case 'ytd':return cd/c[o]-1;
    case 'ret1':return d>o?cd/c[d-1]-1:0;
    case 'ret5':return cd/c[Math.max(o,d-5)]-1;
    case 'mom20':return cd/c[Math.max(o,d-20)]-1;
    case 'dd':{let hi=-Infinity;for(let e=o;e<=d;e++)hi=Math.max(hi,c[e]);return cd/hi-1}
    case 'lprice':return Math.log10(cd);
    case 'lvol':return Math.log10(Math.max(1,v[d]));
    case 'tv1':return Math.log10(Math.max(1,cd*v[d]));
    case 'tv20':{let s=0,k=0;for(let e=Math.max(o,d-19);e<=d;e++){s+=c[e]*v[e];k++}return Math.log10(Math.max(1,s/k))}
    case 'vol20':{const rs=[];for(let e=Math.max(o+1,d-19);e<=d;e++)rs.push(Math.log(c[e]/c[e-1]));if(rs.length<2)return NaN;
      const m=rs.reduce((a,b)=>a+b,0)/rs.length;return Math.sqrt(rs.reduce((a,b)=>a+(b-m)*(b-m),0)/(rs.length-1)*252)}
  }
  return NaN;
}
function cfRange(k){
  const f=S.cfr[k]||'',T=cfTimeline(),P=T.P;let a=P+S.T0,b=P+S.T1;if(T.i1!=null){a=S.T0?T.i1:T.i0;b=S.T1?T.i1:T.i0}
  if(!f)return {f,a,b,ok:true};
  if(!T.ok)return {f,a,b,ok:false,why:'série quotidienne absente (deux séances seulement)'};
  if(CFSHIFT[f]){a-=CFSHIFT[f];b-=CFSHIFT[f]}
  else if(f==='yr'){const back=s=>{const y=String(+s.slice(0,4)-1).padStart(4,'0')+s.slice(4);let x=-1;for(let q=0;q<T.dates.length&&T.dates[q]<=y;q++)x=q;
      if(x<0&&T.dates.length&&Date.parse(T.dates[0])-Date.parse(y)<=7*864e5)x=0; /* a 1 January session (India, Pakistan…) has none on or before 1 Jan of the year before: the first session of the file, within a week */
      return x};
    if(!T.ext)return {f,a,b,ok:false,why:'fichier C (année précédente) pas encore chargé'};a=back(T.dates[a]);b=back(T.dates[b])}
  else if(f==='cust'){const cc=S.cfc[k]||{};if(cc.a!=null)a=cc.a;if(cc.b!=null)b=cc.b}
  if(a<0||b<0||b<=a||b>=T.dates.length)return {f,a,b,ok:false,why:'fenêtre hors des données ('+T.dates[0]+' → '+T.dates[T.dates.length-1]+')'};
  return {f,a,b,ok:true};
}
function cfLine(id,r){ /* the analysis recomputed on the frame: values at T₁′ (B) and T₀′ (B0), in the slots of A's T₁ */
  const key=id+'|'+r.a+'|'+r.b;if(CFCACHE.has(key))return CFCACHE.get(key);
  const B=new Float64Array(NF).fill(NaN),B0=new Float64Array(NF).fill(NaN),base=id==='aret'?'ret1':id;
  for(let i=0;i<N1;i++){let x1=cfVal(base,i,r.a,r.b),x0=cfVal(base,i,r.a,r.a);
    if(id==='aret'){x1=Math.abs(Math.log(1+x1));x0=Math.abs(Math.log(1+x0))}
    B[i*F+S.T1]=x1;B0[i*F+S.T1]=x0}
  const out={B,B0};if(CFCACHE.size>48)CFCACHE.clear();CFCACHE.set(key,out);return out;
}
function cmpLine(id,k){
  if(!id)return null;const r=k!=null?cfRange(k):{f:'',ok:true};
  if(id.slice(0,4)!=='clk:'){if(!LN[id])return null;
    if(r.f&&r.ok&&CFBASE[id]){const L=cfLine(id,r);return {B:L.B,B0:L.B0,f:id,label:LINEINFO[id].label,fr:r}}
    return {B:LN[id],f:id,label:LINEINFO[id].label,fr:r.f?Object.assign({},r,{ok:false,why:r.ok?'analyse calculée seulement dans la fenêtre de A':r.why}):null}}
  const c=id.slice(4),g=CMPCLK.find(x=>x.id===c);if(!g)return null;const src=CMPSRC[c];
  if(c==='aret'&&!CMPLN.aret)CMPLN.aret=LN.ret1.map(x=>Math.abs(Math.log(1+x)));
  if(c==='sess'&&!CMPLN.sess)CMPLN.sess=new Float64Array(NF).fill(1);
  if(r.f&&r.ok&&(c==='aret'||CFBASE[src])){const L=cfLine(c==='aret'?'aret':src,r);return {B:L.B,B0:L.B0,f:src,label:g.label,fr:r}}
  return {B:CMPLN[c]||LN[src],f:src,label:g.label,fr:r.f?Object.assign({},r,{ok:false,why:r.ok?'analyse calculée seulement dans la fenêtre de A':r.why}):null};
}
function cmpId(k){const x=S.cmp[k]!==undefined?S.cmp[k]:CMPCLK.some(c=>c.id===S.gclk)?'clk:'+S.gclk:null;return x||(S.cfr[k]?eff(k):x)} /* v22.22: a frame with no analysis chosen = A's own analysis on that frame */
S.cmp=S.cmp||{};let cmpStats='',CMPLAST=null;const CMPCOL='#7fd8ff';
function cmpDraw(){
  cmpStats='';CMPLAST=null;if(S.gmode!=='C'||!gGeom)return;const k=S.open,cl=cmpLine(cmpId(k),k);if(!cl)return;const id=cl.f,me=eff(k),A=LN[me],B=cl.B,CF=x=>id?fmt(id,x):String(x);
  const fr=cl.fr&&cl.fr.ok?cl.fr:null,B0=cl.B0||null,TL=fr?cfTimeline():null;
  /* v22.22: each object's C value travels from T₀′ to T₁′ on the cycloidal half-arch, at the pace of A's play; at rest, T₁′ */
  const pr=S.prog,live=(S.playing||pr>0)&&pr<1,at=(b0,b1)=>live&&Number.isFinite(b0)?CY(b0,b1,pr):b1;
  const vals=[],pairs=[],shown=[];for(let i=0;i<N1;i++){const j=i*F+S.T1;if(!PRES[j])continue;const b=B[j];if(!Number.isFinite(b))continue;vals.push(b);
    const b0=B0?B0[j]:B[i*F+S.T0];shown.push(at(b0,b));if(Number.isFinite(b0)&&live)vals.push(b0);const a=A[j];if(Number.isFinite(a))pairs.push([a,b])}
  if(!shown.length||shown.length<2){cmpStats=fr?'Aucune valeur de cette analyse à T₁′ pour ces objets.':'Aucune valeur de cette analyse à T₁ pour ces objets.';return}
  vals.sort((x,y)=>x-y);const lo=quant(vals,.005),hi=quant(vals,.995),span=(hi-lo)||1,{L,w,T,h}=gGeom,NB=40,bins=new Array(NB).fill(0);
  shown.forEach(v=>{const b=Math.min(NB-1,Math.max(0,Math.floor((v-lo)/span*NB)));bins[b]++});const mx=Math.max(...bins)||1;
  gx.save();gx.strokeStyle=CMPCOL;gx.lineWidth=2;gx.beginPath();bins.forEach((c,b)=>{const x=L+(b+.5)/NB*w,y=T+h-c/mx*h*.92;b?gx.lineTo(x,y):gx.moveTo(x,y)});gx.stroke();
  gx.fillStyle=CMPCOL;gx.font='600 14px system-ui, sans-serif';gx.textAlign='left';gx.fillText('C · '+CF(lo),L,T+14);gx.textAlign='right';gx.fillText(CF(hi),L+w,T+14);gx.restore();
  const rk=a=>{const o=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]),r=new Array(a.length);let i=0;while(i<o.length){let j=i;while(j+1<o.length&&o[j+1][0]===o[i][0])j++;const m=(i+j)/2;for(let t=i;t<=j;t++)r[o[t][1]]=m;i=j+1}return r};
  let rho=null;if(pairs.length>2){const ra=rk(pairs.map(p=>p[0])),rb=rk(pairs.map(p=>p[1])),n=pairs.length,ma=(n-1)/2;let sab=0,saa=0,sbb=0;for(let t=0;t<n;t++){const da=ra[t]-ma,db=rb[t]-ma;sab+=da*db;saa+=da*da;sbb+=db*db}rho=saa&&sbb?sab/Math.sqrt(saa*sbb):null}
  const v1=[];for(let i=0;i<N1;i++){const j=i*F+S.T1;if(PRES[j]&&Number.isFinite(B[j]))v1.push(B[j])}v1.sort((x,y)=>x-y);
  const win=fr?` · fenêtre ${TL.dates[fr.a]} → ${TL.dates[fr.b]}`:'',t1=fr?'T₁′':'T₁';
  CMPLAST={id:cmpId(k),line:id,frame:fr?fr.f:'',from:fr?TL.dates[fr.a]:DATA.dates[S.T0],to:fr?TL.dates[fr.b]:DATA.dates[S.T1],n:v1.length,median:quant(v1,.5),rho,live,prog:pr};
  cmpStats=`<span style="color:${CMPCOL}">${esc(cl.label)}</span>${win} · n ${v1.length} à ${t1} · médiane ${CF(quant(v1,.5))}`+(rho==null?'':` · corrélation de rang avec ${esc(ATTR[k].name)} (Spearman, ${pairs.length} objets) : <b>${rho.toFixed(2)}</b>`)+
    (cl.fr&&!cl.fr.ok?` · <span class="inc">fenêtre ${esc(CFRAMES.find(x=>x[0]===cl.fr.f)[1])} : ${esc(cl.fr.why)} — fenêtre de A gardée</span>`:'');
}
function benchOf(k){const z=S.trapZ,b=trapAxis(z,k);if(b)return {lo:b.lo,hi:b.hi,set:true};const P=POOL[k]||[];return P.length?{lo:quant(P,.4),hi:quant(P,.6),set:false}:null}
function benchDraw(){
  bGeom=null;if(S.gmode!=='B'||S.open>2||!gGeom)return;const k=S.open,b=benchOf(k);if(!b)return;
  const {X,T,h}=gGeom,cu=S.cut[k],cl=x=>Math.max(cu.lo-(cu.hi-cu.lo)*.04,Math.min(cu.hi+(cu.hi-cu.lo)*.04,x));
  const a=X(cl(b.lo)),c=X(cl(b.hi)),l=Math.min(a,c),r=Math.max(a,c);
  gx.save();gx.fillStyle=BENCHCOL+(b.set?'33':'18');gx.fillRect(l,T,r-l,h);
  gx.strokeStyle=BENCHCOL;gx.lineWidth=2;if(!b.set)gx.setLineDash([4,3]);
  [a,c].forEach(px=>{gx.beginPath();gx.moveTo(px,T-6);gx.lineTo(px,T+h);gx.stroke();gx.beginPath();gx.moveTo(px-6,T-12);gx.lineTo(px+6,T-12);gx.lineTo(px,T-4);gx.closePath();gx.fillStyle=BENCHCOL;gx.fill()});
  gx.restore();bGeom={a,c};
}
function trapCaught(z){let t0=0,t1=0;for(let i=0;i<N1;i++){if(TRAPZ[i*F+S.T0]===z)t0++;if(TRAPZ[i*F+S.T1]===z)t1++}return [t0,t1]}
function gmodePaint(){
  const box=$('gModeBox');if(!box)return;const m=S.gmode,k=S.open;
  document.querySelectorAll('#gModes [data-gmode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gmode===m?'true':'false'));
  if(m===null){box.innerHTML='<b>Aucun mode</b> — la fenêtre se lit seulement ; choisissez A, B, C ou D pour agir sur la courbe.';return}
  if(m==='D'){box.innerHTML='';return}
  if(m==='A'){box.innerHTML='<b>A · Analyse</b> — choisissez ci-dessus la ligne de données de '+esc(ATTR[k].name)+'.';return}
  if(m==='C'){ /* v21.51 add-on (Éric, voice, 8 Dec 2026, 0 h 16): « in the C window you can already assign the same analysis list that
     you have in the A window, so I can process some tests of comparison between data ». The rest of C stays a placeholder. */
    const a=$('asel'),cur=cmpId(k)||'',own=a?[...a.options].map(o=>`<option value="${esc(o.value)}"${o.value===cur?' selected':''}>${esc(o.textContent)}</option>`).join(''):'';
    const top='<b>C · Analyse comparative</b> — comparer avec :<div class="gm-row"><select id="gCmp" aria-label="Analyse de comparaison" style="flex:1;min-width:0"><option value="">— choisir une analyse —</option>'+
      (CMPCLK.length?'<optgroup label="Horloge">'+CMPCLK.map(c=>`<option value="clk:${c.id}"${'clk:'+c.id===cur?' selected':''}>${esc(c.label)}</option>`).join('')+'</optgroup><optgroup label="Toutes les analyses">'+own+'</optgroup>':own)+'</select></div>';
    const T=cfTimeline(),fsel=S.cfr[k]||'',rr=cfRange(k);
    const fopts=CFRAMES.map(([v,l])=>{const tst=(()=>{if(!v)return true;const keep=S.cfr[k];S.cfr[k]=v;const q=cfRange(k);S.cfr[k]=keep;return q.ok})();
      return `<option value="${v}"${v===fsel?' selected':''}${tst?'':' disabled'}>${esc(l)}${tst?'':' — indisponible'}</option>`}).join('');
    let ftop='<div class="gm-row"><span>fenêtre de temps (facultative) :</span><select id="gCfr" aria-label="Fenêtre de temps de C" style="flex:1;min-width:0">'+fopts+'</select></div>';
    if(fsel==='cust'&&T.ok){const o=(sel)=>T.dates.map((d,q)=>`<option value="${q}"${q===sel?' selected':''}>${d}</option>`).join('');
      ftop+='<div class="gm-row"><span>T₀′</span><select id="gCf0" aria-label="T₀ de C">'+o(rr.a)+'</select><span>T₁′</span><select id="gCf1" aria-label="T₁ de C">'+o(rr.b)+'</select></div>'}
    const fnote=!T.ok?'<div><span class="inc">[INCOMPLET]</span> autres fenêtres de temps : il faut la série quotidienne de l’étage (essai Yahoo, tirage de Grok) ; ici, deux séances seulement.</div>'
      :!T.ext?'<div><span class="inc">[INCOMPLET]</span> fenêtres de '+T.dates[0].slice(0,4)+' seulement : le fichier C (année précédente) de cet étage n’est pas chargé.</div>'
      :'<div>Fenêtres disponibles : du '+T.dates[0]+' au '+T.dates[T.dates.length-1]+' ('+T.dates.length+' séances). Chaque objet de C suit la demi-arche cycloïdale de T₀′ à T₁′.</div>';
    const st=(cur&&cmpStats?cmpStats:'');
    /* v22.19: while the sequence plays the window repaints at every session; the open list must not be rebuilt under the hand */
    const top2=top+ftop+fnote;
    if(box._cTop===top2&&$('gCmp')&&$('gCmpSt')){if(box._cSt!==st){$('gCmpSt').innerHTML=st;box._cSt=st}return}
    box.innerHTML=top2+'<div id="gCmpSt">'+st+'</div>';box._cTop=top2;box._cSt=st;
    const g=$('gCmp');if(g)g.addEventListener('change',()=>{S.cmp[k]=g.value||null;
      if(g.value.slice(0,4)==='clk:'){S.gclk=g.value.slice(4);window.__umGclk=S.gclk;if(!TWO){buildGhost();syncGhostUI();renderFiche()}dirty=true}
      drawGauss()});
    const gf=$('gCfr');if(gf)gf.addEventListener('change',()=>{const v=gf.value||'';if(v==='cust'&&!S.cfc[k]){const q=cfRange(k);S.cfc[k]={a:q.a,b:q.b}}S.cfr[k]=v;drawGauss()});
    [['gCf0','a'],['gCf1','b']].forEach(([el,w])=>{const e=$(el);if(e)e.addEventListener('change',()=>{const q=cfRange(k);S.cfc[k]=Object.assign({a:q.a,b:q.b},S.cfc[k]||{},{[w]:+e.value});drawGauss()})});
    return}
  const lam=[1,3].map(z=>`<button type="button" data-tz="${z}" aria-pressed="${S.trapZ===z}">${C3SYM[z]}</button>`).join('');
  const axes=[0,1,2].map(kk=>`<button type="button" data-tk="${kk}" aria-pressed="${k===kk}">${['X','Y','Z'][kk]} ${trapAxis(S.trapZ,kk)?'✓':'—'}</button>`).join('');
  let html=`<b>B · Benchmark</b> · piège <span class="gm-row" style="display:inline-flex">${lam}</span><div class="gm-row">${axes}</div>`;
  if(k>2)html+='<div>Le piège λ se règle par deux bornes sur X, Y et Z : choisissez un axe.</div>';
  else{const b=benchOf(k),id=eff(k);
    html+=b?`<div>${['X','Y','Z'][k]} · ${esc(LINEINFO[id].label)} : ${fmt(id,Math.min(b.lo,b.hi))} → ${fmt(id,Math.max(b.lo,b.hi))} ${b.set?'(fixé)':'(proposé : glissez les deux bornes dorées ou fixez)'}</div>`:'';
    html+=`<div class="gm-row"><button type="button" id="gbFix"${S.session||!b||b.set?' disabled':''}>Fixer sur ${['X','Y','Z'][k]}</button><button type="button" id="gbClr"${S.session?' disabled':''}>Effacer le piège ${C3SYM[S.trapZ]}</button></div>`}
  const on=trapOn(S.trapZ),c=on?trapCaught(S.trapZ):null;
  html+=on?`<div>Piège ${C3SYM[S.trapZ]} armé : ${c[0]} contenus à T₀, ${c[1]} à T₁ — présents dans le piège, exclus de la renormalisation ; ${C3SYM[S.trapZ]} compte pour un élément de la renormalisation.</div>` /* v21.66 */
    :`<div><span class="inc">[INCOMPLET]</span> ${C3SYM[S.trapZ]} reste un placeholder tant que X, Y et Z n’ont pas leurs deux bornes.</div>`;
  box.innerHTML=html;
  box.querySelectorAll('[data-tz]').forEach(b=>b.addEventListener('click',()=>{S.trapZ=+b.dataset.tz;drawGauss()}));
  box.querySelectorAll('[data-tk]').forEach(b=>b.addEventListener('click',()=>setGMode('B',{k:+b.dataset.tk,force:true})));
  const fx=$('gbFix');if(fx)fx.addEventListener('click',()=>{const b=benchOf(k);if(b)setTrap(S.trapZ,k,b.lo,b.hi)});
  const cr=$('gbClr');if(cr)cr.addEventListener('click',()=>setTrap(S.trapZ,null));
}
function setTrap(z,k,lo,hi){
  if(S.session||!(z===1||z===3))return false;
  if(k==null){TRAP[z]=[null,null,null]}else{if(!(k>=0&&k<=2)||!Number.isFinite(lo)||!Number.isFinite(hi))return false;TRAP[z][k]={lo:Math.min(lo,hi),hi:Math.max(lo,hi),line:eff(k)}}
  rebuild();syncControls();drawGauss();renderFiche();if(window.__umObsSync)window.__umObsSync();return true;
}
gc.addEventListener('pointerdown',e=>{
  if(S.gmode==='D')return; /* v21.51: the four discriminant thresholds move in D only */
  if(S.gmode!=='B'||S.session||!bGeom||S.open>2){e.stopImmediatePropagation();return}const px=gPick(e),da=Math.abs(px-bGeom.a),dc=Math.abs(px-bGeom.c);
  if(Math.min(da,dc)>12){e.stopImmediatePropagation();return}bDrag=da<=dc?0:1;gc.setPointerCapture(e.pointerId);e.stopImmediatePropagation();
},true);
gc.addEventListener('pointermove',e=>{
  if(bDrag<0)return;e.stopImmediatePropagation();const k=S.open,b=benchOf(k),v=gGeom.inv(gPick(e));
  const lo=bDrag?b.lo:v,hi=bDrag?v:b.hi;TRAP[S.trapZ][k]={lo,hi,line:eff(k)};drawGauss();
},true);
const bEnd=e=>{if(bDrag<0)return;e.stopImmediatePropagation();bDrag=-1;const k=S.open,b=TRAP[S.trapZ][k];if(b)setTrap(S.trapZ,k,b.lo,b.hi)};
gc.addEventListener('pointerup',bEnd,true);gc.addEventListener('pointercancel',bEnd,true);
function lambdaOpen(z){
  if(!(z===1||z===3))return;S.trapZ=z;
  APPEL.classList.remove('noL');const tl=$('tgL');if(tl)tl.setAttribute('aria-pressed','true');
  setGMode('B',{k:S.open<=2?S.open:0,force:true});
}
window.__umCmp=function(id){const k=S.open;if(id!==undefined){S.cmp[k]=id;drawGauss()}return {id:cmpId(k),stats:cmpStats}};
window.__umCFrame=function(f,a,b){const k=S.open;if(f!==undefined){S.cfr[k]=f||'';if(f==='cust'){const T=cfTimeline(),ix=x=>typeof x==='string'?T.dates.indexOf(x):x;S.cfc[k]={a:ix(a),b:ix(b)}}drawGauss()} /* v22.22 test hook */
  const T=cfTimeline(),r=cfRange(k);return {frame:S.cfr[k]||'',ok:r.ok,why:r.why||'',from:T.dates[r.a],to:T.dates[r.b],first:T.dates[0],lastSession:T.dates[T.dates.length-1],sessions:T.dates.length,ext:!!T.ext,daily:!!T.ok,
    frames:CFRAMES.map(([v])=>{const keep=S.cfr[k];S.cfr[k]=v;const q=cfRange(k);S.cfr[k]=keep;return [v,q.ok]}),cmp:CMPLAST,avail:AVAIL.length,F}};
window.__umGMode=function(m,k){if(m)setGMode(m,k!=null?{k}:null);return {mode:S.gmode,open:S.open,trapZ:S.trapZ,boxShown:!!($('gModeBox')&&$('gModeBox').innerHTML)}};
window.__umTrap=function(z,k,lo,hi){if(z!=null&&k!==undefined)setTrap(z,k,lo,hi);const o={};[1,3].forEach(zz=>{o[zz]={on:trapOn(zz),caught:trapCaught(zz),listed:[c3Pop(zz,0).length,c3Pop(zz,1).length],axes:[0,1,2].map(kk=>trapAxis(zz,kk))}});
  o.n1=[0,1].map(t=>{let n=0;for(let i=0;i<N1;i++)if(RN(i*F+(t?S.T1:S.T0)))n++;return n});o.vis=[0,1].map(t=>{let n=0;for(let i=0;i<N1;i++)if(PRES[i*F+(t?S.T1:S.T0)])n++;return n}); /* v21.66: n1 = renormalised population; vis = present (caught takes included) */o.pool=[0,1,2].map(kk=>(POOL[kk]||[]).length);o.cut=[0,1,2].map(kk=>S.cut[kk].c.slice());return o}; /* v21.50 test hook */
window.__umC3Move=function(z){const m=c3Move(z);return {entered:m.entered,exited:m.exited,scene:MOVE?[...MOVE.entries()]:[]}}; /* v21.50 test hook */
window.__umGaussEnds=function(){const cu=S.cut[S.open];return gGeom?{lo:+gGeom.X(cu.lo).toFixed(1),hi:+gGeom.X(cu.hi).toFixed(1),pol:cu.pol===-1?-1:1}:null}; /* v21.48 consolidated test hook: which value lies at which end */
window.__umPolarity=function(k,p){if(p!=null)setPol(k,p);return {k,pol:S.cut[k].pol,t0:zoneCounts(k,S.T0),t1:zoneCounts(k,S.T1),all:ATTR.map((_,kk)=>zoneCounts(kk,S.T1))}}; /* v21.47 test hook */
window.__umPalette=function(id){if(id)applyPal(id);return {id:window.__umPalId,col:ZCOL.slice(),lv:ATTR[5].levels.slice(),zrgb:ZRGB.map(c=>c.map(x=>+x.toFixed(4)))}}; /* v21.47 test hook */

/* ---------------- UI: header controls ---------------- */
const scrub=$('scrub');
function setProg(p){S.prog=Math.max(0,Math.min(1,p));scrub.value=Math.round(S.prog*1000)}
$('play').addEventListener('click',()=>{if(!S.playing&&S.prog>=1)setProg(0);S.playing=!S.playing;updPlay()});
function updPlay(){$('play').textContent=S.playing?'❚❚':'▶';$('play').setAttribute('aria-label',S.playing?'Pause':'Lecture')}
scrub.addEventListener('input',()=>{S.playing=false;updPlay();S.prog=+scrub.value/1000});
$('dur').addEventListener('change',e=>S.dur=+e.target.value);
function fillTakes(){const o=DATA.dates.map((d,i)=>`<option value="${i}">${d}</option>`).join('');$('selT0').innerHTML=o;$('selT1').innerHTML=o;$('selT0').value=S.T0;$('selT1').value=S.T1}
function setTake(which,v){
  if(S.session)return;
  if(which===0)S.T0=Math.min(v,S.T1-1);else S.T1=Math.max(v,S.T0+1);
  $('selT0').value=S.T0;$('selT1').value=S.T1;setProg(0);rebuild();drawGauss();renderFiche();
}
$('selT0').addEventListener('change',e=>setTake(0,+e.target.value));
$('selT1').addEventListener('change',e=>setTake(1,+e.target.value));
let spT=null;
function scheduleSpacing(lazy){ /* while the knob turns, the spacing is recomputed at most every 140 ms; on release, at once */
  if(lazy){if(!spT)spT=setTimeout(()=>{spT=null;spacingTakes();microSpacing();buildShortGhost();dirty=true},140);return}
  if(spT){clearTimeout(spT);spT=null}spacingTakes();microSpacing();buildShortGhost();
}
function applyMeshVol(){
  WORLD.scale.setScalar(1);
  const a=S.volAll,c1=a*(S.volC1||1),c=a*(S.volC2||1);
  O1.forEach(o=>{o.root.scale.setScalar(c1*objMul(1,o.idx,'ov')*selVolOf(1,o.idx)*(o.ntag?SPORTDOOR:1));if(o.hit)o.hit.scale.setScalar(1)});
  O2.forEach(o=>{o.root.scale.setScalar(c*objMul(2,o.idx,'ov')*selVolOf(2,o.idx)*(sportCard(o.idx)?SPORTC2:1));if(o.hit)o.hit.scale.setScalar(1)}); /* v21.49: a sport Class 2 at the Sport objects' size */
  C3.forEach(g=>g.scale.setScalar(a*(S.volC3||1)));core.scale.setScalar(a);
  if(typeof C4O!=='undefined'&&C4O.orient)C4O.orient.scale.setScalar(S.volC4||1); /* v22.22: Classe 4 size (core.scale is the microcosm gain, kept) */
  const gs=gUSize(); /* v22.02: ghost volume no longer scales ghost size; v22.22: Fantôme › Taille does (S.gSize), on its own */
  if(typeof REP!=='undefined'&&REP.U)REP.U.uSize.value=gs;
  if(typeof SGREP!=='undefined'&&SGREP.U)SGREP.U.uSize.value=gs;
  if(typeof publishGhostMetrics==='function')publishGhostMetrics();
  const f4=v=>+(v||1).toFixed(4);
  window.__umVol={all:+a.toFixed(4),c1:+c1.toFixed(4),c2:+c.toFixed(4),c3:f4(a*(S.volC3||1)),c4:f4(S.volC4),gSize:f4(S.gSize),props:vpActive(),
    lum:{all:f4(S.lumAll),c1:f4(S.lumC1),c2:f4(S.lumC2),c3:f4(S.lumC3),c4:f4(S.lumC4),sel:f4(S.selLum),ghost:f4(S.gAll)},gAll:+S.gAll.toFixed(4),gC1:+(S.gC1||1).toFixed(4),gC2:+S.gC2.toFixed(4),scope:S.volScope,gScope:S.gScope,targets:vtActive(),selVol:+S.selVol.toFixed(4),selGhost:+S.selGhost.toFixed(4)};
}
window.__umVolApply=function(){applyMeshVol();if(TWO)buildShortGhost();else if(S.ghost)buildGhost();dirty=true};
window.__umSportTags=function(){return O1.concat(O2).filter(o=>o.ntag).map(o=>({kind:o.kind,idx:o.idx,name:o.kind===1?TK[o.idx].s:CARDS[o.idx].name,floor:o.kind===1?TK[o.idx].floor:class2Floor(o.idx),col:o.ntagCol,shown:!!o.ntag.visible}))}; /* v21.46 test hook; v21.49: the sport Class 2 tags */
window.__umObjScale=function(kind,idx){const o=(kind===1?O1:O2)[idx];return o&&o.root?+o.root.scale.x.toFixed(4):0};
/* v21.30 (Éric, voice, 2 Dec 2026 01:01): ONE volume control. The selector beside it (Classe 1, Classe 2, Fantôme, Sélection, Tout)
   says what the − / + (× 1.25 per step, 0.05 – 1000) and the slider tweak; any of them may be pressed together. Tout = the volume of
   everything (volAll); Fantôme = the luminous intensity of the ghosts (gAll; v22.02, the ghost keeps the size of its object); Sélection = the Class 2 selection (selVol, plus its ghost selGhost when
   Fantôme is pressed with it). The separate per-class volumes, the « Volume du fantôme » control and the per-row volumes are gone. */
const VOL_LIM=v=>Math.max(.05,Math.min(1000,v));
/* v22.22 (Éric, voix, 31 déc. 2026, 12 h 06 – 12 h 08): « one button for size, one button for brightness, one button for one, two, three,
   four, ghost and selection ». The one volume stays as it is; the targets are Classe 1, 2, 3, 4 (4 adjustable even where it is not drawn
   yet), Fantôme, Sélection and Tout; Taille and Luminosité say which of the two the − / + and the slider tweak, each one alone or both.
   Neither pressed = the standard default of today: size for the classes, Tout and the Sélection (with its ghosts), light for Fantôme.
   Every target and every property holds its own value; the step stays × 1.25 and the limits 0,05 – 1000. */
const VTK=['c1','c2','c3','c4','ghost','sel','all'];
const VT={c1:false,c2:false,c3:false,c4:false,ghost:false,sel:false,all:true};
const VP={size:false,lum:false};
function selCount(){let n=0;if(S.pickSet)S.pickSet.forEach(k=>{const c=k.charAt(0);if(c==='1'||c==='2')n++});return n}
function vtActive(){const a=VTK.filter(k=>VT[k]&&(k!=='sel'||selCount()>0));return a.length?a:['all']}
function vpActive(){return ['size','lum'].filter(p=>VP[p])}
const VKEY={size:{c1:'volC1',c2:'volC2',c3:'volC3',c4:'volC4',ghost:'gSize',sel:'selVol',all:'volAll'},
  lum:{c1:'lumC1',c2:'lumC2',c3:'lumC3',c4:'lumC4',ghost:'gAll',sel:'selLum',all:'lumAll'}};
function vtProps(k){const p=vpActive();return p.length?p:[k==='ghost'?'lum':'size']}
function vtPairs(){const out=[];vtActive().forEach(k=>vtProps(k).forEach(p=>out.push([p,k])));return out}
function vpGet(p,k){const v=S[VKEY[p][k]];return v==null?1:v||1}
function vpSet(p,k,v){S[VKEY[p][k]]=v}
function vtGet(k){const p=vtProps(k)[0];return vpGet(p,k)}
function vtSet(k,v){vtProps(k).forEach(p=>vpSet(p,k,v))}
const VFMT=v=>'×'+(v>=10?v.toFixed(1):v.toFixed(2));
const VTN={c1:'Classe 1',c2:'Classe 2',c3:'Classe 3',c4:'Classe 4',ghost:'Fantôme',sel:'Sélection',all:'Tout'},VPN={size:'Taille',lum:'Luminosité'};
function paintVol(fromSlider){
  const pr=vtPairs(),v=vpGet(pr[0][0],pr[0][1]);
  document.querySelectorAll('#volSel [data-vt]').forEach(b=>{const k=b.dataset.vt;b.setAttribute('aria-pressed',VT[k]?'true':'false');if(k==='sel')b.hidden=selCount()===0});
  document.querySelectorAll('#volProp [data-vp]').forEach(b=>b.setAttribute('aria-pressed',VP[b.dataset.vp]?'true':'false'));
  const sl=$('vol');if(sl&&!fromSlider)sl.value=Math.round(Math.max(-200,Math.min(400,Math.log2(v)*100)));
  const nm=$('volNum');if(nm)nm.value=v>=10?v.toFixed(1):v.toFixed(2);
  const vf=$('volScopeFactor');if(vf){vf.textContent=VFMT(v);vf.title='Règle : '+pr.map(([p,k])=>VTN[k]+' · '+VPN[p]).join(' + ')}
}
function finishVol(fromSlider,heavy){
  S.exp=S.volAll;window.__umExp=S.volAll;
  applyMeshVol();
  if(heavy){if(TWO)buildShortGhost();else if(S.ghost)buildReplicas();buildShortGhost()} /* v22.02: multi-session systems refresh the bounded copies' per-object size too */
  try{localStorage.setItem('um.volume',String(S.volAll))}catch(e){}
  paintVol(fromSlider);dirty=true;
}
function scaleTargets(r,fromSlider){
  const pr=vtPairs(),dflt=!vpActive().length;
  pr.forEach(([p,k])=>vpSet(p,k,VOL_LIM(vpGet(p,k)*r)));
  /* the selection's ghosts: by default they follow the selection (v22.19, one value); Luminosité lights them with the selection; Taille alone
     sizes the selection, and its ghosts keep their object's size by themselves */
  if(VT.sel&&selCount()>0&&(dflt||VP.lum))S.selGhost=VOL_LIM((S.selGhost||1)*r);
  finishVol(fromSlider,pr.some(([p,k])=>!(p==='size'&&k==='all')));
}
function stepVol(dir){scaleTargets(dir>0?1.25:1/1.25)}
function setExp(E,fromSlider){
  E=VOL_LIM(+E||1);
  const pr=vtPairs(),cur=vpGet(pr[0][0],pr[0][1]);
  scaleTargets(E/cur,fromSlider);
}
$('vol').addEventListener('input',e=>setExp(Math.pow(2,+e.target.value/100),true));
$('vol').addEventListener('change',e=>setExp(Math.pow(2,+e.target.value/100)));
$('volNum').addEventListener('change',e=>setExp(e.target.value));
$('volMinus').addEventListener('click',()=>stepVol(-1));
$('volPlus').addEventListener('click',()=>stepVol(1));
document.querySelectorAll('#volSel [data-vt]').forEach(b=>b.addEventListener('click',()=>{
  const k=b.dataset.vt;VT[k]=!VT[k];
  if(VT[k]){if(k==='all')VTK.forEach(x=>{if(x!=='all')VT[x]=false});else VT.all=false} /* v22.19: Tout stayed pressed under Sélection and moved everything */
  if(!VTK.some(x=>VT[x]))VT.all=true;
  paintVol();
}));
document.querySelectorAll('#volProp [data-vp]').forEach(b=>b.addEventListener('click',()=>{VP[b.dataset.vp]=!VP[b.dataset.vp];paintVol()})); /* v22.22: each alone, both, or neither (= the default) */
window.__umVolTarget=function(targets,props){
  if(Array.isArray(targets)){VTK.forEach(k=>VT[k]=targets.indexOf(k)>=0);if(!VTK.some(x=>VT[x]))VT.all=true}
  if(Array.isArray(props)){VP.size=props.indexOf('size')>=0;VP.lum=props.indexOf('lum')>=0}
  paintVol();return {targets:vtActive(),props:vpActive(),pairs:vtPairs().map(x=>x.join(':'))};
}; /* v22.22 test hook */
window.__umLumOf=function(kind,idx){const o=kind===1?O1[idx]:kind===2?O2[idx]:kind===3?C3O[idx]:kind===4?C4O:null;
  return {L:+lumOf(kind,idx|0).toFixed(4),face:o&&o.faceMat?+o.faceMat.opacity.toFixed(4):null,edge:o&&o.edgeMat?+o.edgeMat.opacity.toFixed(4):null,
    rgb:o&&o.faceMat?[o.faceMat.color.r,o.faceMat.color.g,o.faceMat.color.b].map(x=>+x.toFixed(4)):null,scale:kind===3&&C3[idx]?+C3[idx].scale.x.toFixed(4):kind===4?+C4O.orient.scale.x.toFixed(4):null}}; /* v22.22 test hook */
function paintScope(){paintVol()}
/* Zoom fix (Claude, 1 Jan 2027, read-only check asked by Éric, voice, 1 Jan, 3 h 15 UTC: « horizontal reading »): this Volume scope function
   was also named setScope, the same name as the zoom (line ~174) in the same scope, so it replaced the zoom and the fiche's
   « Réécrire le système à ce niveau » button did nothing. Renamed setVolScope; the zoom keeps setScope. Nothing else changes. */
function setVolScope(k){
  if(k!=='all'&&k!=='c1'&&k!=='c2')return;
  S.volScope=k;S.gScope=k;finishVol(false,true);
  const p=$('vol-scope-panel');if(p)p.hidden=true;
  paintScope();
}
function openChoix(){
  let p=$('vol-scope-panel');
  if(!p){p=document.createElement('div');p.id='vol-scope-panel';document.body.appendChild(p)}
  const rows=CARDS.filter(c=>c.ty==='sec'||c.ty==='cty'||c.ty==='ind'||!c.ty).map((c,i)=>c);
  const list=CARDS.map((c,ci)=>({ci,name:c.name,floor:typeof class2Floor==='function'?class2Floor(ci):''})).filter(x=>x.name);
  const btn=$('vol-scope-pick'),r=btn?btn.getBoundingClientRect():{left:8,bottom:40};
  p.style.left=Math.max(8,r.left)+'px';p.style.top=(r.bottom+6)+'px';
  p.hidden=false;
  p.innerHTML='<header><b>Classe 2 · '+list.length+'</b><span><button type="button" id="vol-scope-allon">Tout cocher</button> <button type="button" id="vol-scope-alloff">Tout décocher</button> <button type="button" id="vol-scope-x">Fermer</button></span></header>'
    +list.map(v=>'<label><input type="checkbox" data-ci="'+v.ci+'"'+(S.gOn[v.ci]?' checked':'')+'>'+esc(v.name)+(v.floor?' · '+esc(v.floor):'')+'</label>').join('');
  p.querySelector('#vol-scope-x').onclick=()=>{p.hidden=true};
  p.querySelector('#vol-scope-allon').onclick=()=>{list.forEach(v=>{S.gOn[v.ci]=true});openChoix();paintScope()};
  p.querySelector('#vol-scope-alloff').onclick=()=>{S.gOn={};openChoix();paintScope();if(S.ghost)buildReplicas()};
  p.querySelectorAll('input').forEach(inp=>inp.onchange=()=>{S.gOn[inp.dataset.ci]=inp.checked;if(!inp.checked)delete S.gPick[inp.dataset.ci];paintScope();if(S.ghost)buildReplicas()});
}
['all','c1','c2'].forEach(k=>{const b=$('vol-scope-'+k);if(b)b.addEventListener('click',()=>setVolScope(k))});
const sysSel=$('sys');if(sysSel)sysSel.addEventListener('change',()=>{S.gOn={};S.gPick={}});
/* v21.27 — selection strip, under the top bar, while at least one Class 2 is selected: the selected Class 2 (× removes one),
   Volume de la sélection, Fantôme de la sélection, Réinitialiser. Same step (× 1.25) and limits as the top bar. */
const SELF=v=>'×'+(v>=10?v.toFixed(1):v.toFixed(2));
function selRefresh(){applyMeshVol();if(TWO)buildShortGhost();else if(S.ghost)buildReplicas();buildShortGhost();dirty=true}
let SELSIG; /* v21.72 (Éric, voix, 14 déc. 2026, ~3 h 35): the brown selection strip (#selStrip) is deleted from the Hub; only the engine state follows the selection */
let VTKEEP=null; /* v22.19: what the volume held before a selection took it */
function paintSel(force){
  const ids=[];if(S.pickSet)S.pickSet.forEach(k=>{const c=k.charAt(0);if(c==='1'||c==='2')ids.push(k)});
  const sig=SYS.id+'|'+ids.join(',');
  if(force!==true&&SELSIG===sig)return;
  const was=SELSIG;SELSIG=sig;
  if(!ids.length){if(VTKEEP){if(VT.sel)Object.assign(VT,VTKEEP);VTKEEP=null}if(S.selVol!==1||S.selGhost!==1||S.selLum!==1){S.selVol=1;S.selGhost=1;S.selLum=1}if(was&&was!==sig)selRefresh();paintVol();return}
  if(!VTKEEP){VTKEEP=Object.assign({},VT);VTK.forEach(x=>VT[x]=false);VT.sel=true} /* v22.19: a selection takes the one volume by itself; released, the volume returns to what it held */
  paintVol();
  if(was!==sig)selRefresh(); /* membership changed: sizes and lit copies follow the selection */
}
/* v21.41 (Éric, voice, 4 Dec 2026, 22 h 32: in selection mode the visibility layer sits on the Variations bar): the selection's own volume, stepped from there (same × 1.25 and limits). */
window.__umRestI=function(r){if(r!=null){const top=1/RESTDIM;S.restI=Math.max(.05,Math.min(top,(S.restI==null?1:S.restI)*r));dirty=true}return S.restI==null?1:S.restI}; /* v21.53 */
window.__umRestDim=restDim;
window.__umSelLit=function(kind,idx){return selOn()&&selLit(kind,idx)}; /* v21.54 */
window.__umVolShown=function(idx){const o=O2[idx];if(!o||!o.body)return false;for(const ch of o.body.children)if(ch.isMesh&&ch.visible)return true;return false}; /* v21.54: the Class 2 volume as drawn */
window.__umSelVol=function(r){if(r!=null&&selCount()){S.selVol=S.selGhost=VOL_LIM((S.selVol||1)*r);selRefresh();paintVol()}return S.selVol||1};
window.__umSelObs=function(){const ids=[];if(S.pickSet)S.pickSet.forEach(k=>{if(k.charAt(0)==='2')ids.push(+k.slice(2))});return {on:ids.length>0,c2:ids,vol:S.selVol,ghost:S.selGhost}};
window.__umInSel=function(kind,idx){return inSelObs(kind,idx)};
paintVol();
function setMode(m){if(S.session||(TWO&&m==='fourier'))return;S.mode=m;rebuild();syncControls();drawGauss();renderFiche();hoverAnaRefresh()}
const mF=$('mFourier'),mFr=$('mFree'),kmEl=$('km');
if(mF)mF.addEventListener('click',()=>setMode('fourier'));
if(mFr)mFr.addEventListener('click',()=>setMode('free'));
if(kmEl)kmEl.addEventListener('change',e=>{S.km=e.target.checked;dirty=true;});
function syncControls(){
  if(mF){mF.setAttribute('aria-pressed',S.mode==='fourier');mF.disabled=!!TWO;mF.title=TWO?'Ce système n\'a que deux prises.':'';}
  if(mFr){mFr.setAttribute('aria-pressed',S.mode==='free');mFr.disabled=false;}
  if(kmEl){kmEl.checked=!!S.km;kmEl.disabled=false;}
  refreshRack();
}

/* Layers */
const FINLAY=[['c1','Classe 1 · titres'],['sec','Classe 2 · secteurs'],['cty','Classe 2 · pays'],['ind','Classe 2 · industries'],['c3','Classe 3 · conteneurs'],['c4','Classe 4 · objet central'],['bounds','Bornes et cadran'],['trails','Traînées des cardinaux'],['ghost','Fantômes · copies de l\'objet'],['tlabels','Symbole dans l\'objet (Classe 1)'],['gpaths','Fantôme · lignes de trajectoire'],['labels','Étiquettes'],['spacing','Espacement (canon des tailles)'],['z0','Fil Z0 · moyenne de tout'],['z0c2','Z0 compte la Classe 2'],['z0c3','Z0 compte la Classe 3']];
const LAY0=HK?HKLAY:GC?[['c1','Classe 1 · '+UN],...Object.keys(CTYPE).map(ty=>[ty,'Classe 2 · '+CTYPE[ty].plural])].concat(FINLAY.filter(x=>!['c1','sec','cty','ind'].includes(x[0]))):(SYS.sportClass2?FINLAY.map(x=>x[0]==='ind'?['ind','Classe 2 · sports']:x):FINLAY); /* v21.49 */
const LAY=(CTYPE.mine&&!LAY0.some(x=>x[0]==='mine'))?(()=>{const a=LAY0.slice();let k=-1;a.forEach((x,i)=>{if(/^Classe 2/.test(x[1]))k=i});a.splice(k+1,0,['mine','Classe 2 · mes créations ✦']);return a})():LAY0; /* v21.56 */
if(!LAY.some(x=>x[0]==='c4v'))LAY.push(['c4v','Classe 4 · vecteurs depuis Z0(τ)']);
if(!LAY.some(x=>x[0]==='c3d'))LAY.push(['c3d','Classe 3 · diagonale Ω–Σ–α']);
if(CTYPE.cardw&&!LAY.some(x=>x[0]==='cardw')){let k=-1;LAY.forEach((x,i)=>{if(/^Classe 2/.test(x[1]))k=i});LAY.splice(k+1,0,['cardw','Classe 2 · cardinaux ⚖'])} /* v21.89 */
if(!LAY.some(x=>x[0]==='micro'))LAY.push(['micro','Classe 4 · microcosme (lecture relative)']);
if(!LAY.some(x=>x[0]==='c4gh'))LAY.push(['c4gh','Classe 4 · fantôme de trajectoire (microcosme)']);
/* v21.84 (Éric, voix, 16 déc. 2026 : « all guns out ») : à l'ouverture d'un étage, toutes les familles de Classe 2 présentes sont cochées
   (industries comprises). Exception gardée : l'étage Sport (v21.48/49, ordre d'Éric) garde ses enveloppes Sport/Sports décochées. */
if(!SYS.sportClass2)CTYS.forEach(t=>{if(CARDS.some(c=>c&&c.ty===t))S.layers[t]=true});
$('layers').innerHTML=LAY.map(([k,l])=>`<label class="chk"><input type="checkbox" id="ly-${k}" ${S.layers[k]?'checked':''}> ${esc(l)}</label>`).join('');
LAY.forEach(([k])=>$('ly-'+k).addEventListener('change',e=>{S.layers[k]=e.target.checked;G.bounds.visible=S.layers.bounds;G.c3.visible=S.layers.c3;G.c4.visible=S.layers.c4;
  if(['z0c2','z0c3','sec','cty','ind','c1',...CTYS].includes(k))rebuild(); /* push and pull: the set of Z0 and the weights of the throw change */
  dirty=true}));

/* Legend */
function drawLegend(){
  let h=[4,3,2,1,0].map(z=>`<span><span class="sw" style="background:${ZCOL[z]}"></span>${ZN[z]} ${esc(ATTR[3].levels[z])}</span>`).join('')+`<span>· taille : Classe 1 = 0,1 · Classe 2 = 0,2 · Classe 3 = 0,3 · objet central (Classe 4) = quatre fois la Classe 1, sans enveloppe</span>`;
  if(S.layers.micro)h+=`<span class="brk"></span><span>objet central dans le microcosme : il parcourt la progression Z0 transposée (T₀ → T₁) ; forme, couleur, étirement et angles suivent le collapse</span>`;
  if(S.layers.c4gh&&S.layers.micro)h+=`<span class="brk"></span><span>fantôme court de l'objet central : 5 copies par défaut (0 à 10), 22,5 % du parcours, derrière T₁ le long de la courbe, sans fondu exponentiel ; les marques T₀ et T₁ restent ; caché sans dérive</span>`;
  if(S.layers.c4)h+=`<span class="brk"></span><span>singularité : point sombre, liseré clair, au centre exact du système, où l'on plonge vers l'infini</span>`;
  if(S.ghost)h+=`<span class="brk"></span><span>fantômes : copies de l'objet${N1>150?', déployées pour le titre ou le cardinal choisi':''} ; secteurs :</span>`+CARDS.filter(c=>c.ty==='sec').map(c=>`<span><span class="gl" style="background:${secCol(c.name)}"></span>${esc(c.name)}</span>`).join('')+`<span>· à la taille du canon, sans symbole · horloge : ${esc((GCLKL[S.gclk]||'').toLowerCase())}, un fantôme par médiane cumulée du titre ; elle règle seulement l'espacement${GHOST.ruler?` · règle du système : bord à bord (×1) au plus serré → ×${GHOST.ruler.max.toFixed(0)} au plus large · ${GHOST.ruler.n.toLocaleString('fr-CA')} fantômes, dont ${GHOST.ruler.out.toLocaleString('fr-CA')} creux : sur la paroi, hors bornes, hors règle`:''}</span>`;
  if(HK)h+=HKLEG;
  $('legend').innerHTML=h;
}
drawLegend();
/* Ghost controls (v21.97: closed 0..10 count, default 5) */
const gBtn=$('ghost');
function syncGhostUI(){
  const n=clampGhostCount(S.gCount);
  const ghostOn=n>0&&(TWO?!!S.sghost:!!S.ghost)&&!GCSNAP;
  if(gBtn){gBtn.setAttribute('aria-pressed',ghostOn?'true':'false');gBtn.disabled=TWO&&GCSNAP;}
  if(gBtn)gBtn.title=!GCSNAP?'Fantôme borné sur la courbe cycloïdale F : '+n+' objet'+(n>1?'s':'')+' derrière chaque objet (0 = aucun, 5 = défaut, 10 = max), interpolant position, couleur, forme, étirement et angles (touche F)':'Ce système n\'a qu\'un instantané (T₀ = T₁).';
  const gcBox=$('gCountBox'),gcInp=$('gCount'),gcVal=$('gCountVal'),gcDec=$('gCountDec'),gcInc=$('gCountInc');
  if(gcBox)gcBox.hidden=!!GCSNAP;
  if(gcInp){gcInp.value=String(n);gcInp.disabled=!!GCSNAP}
  if(gcVal)gcVal.textContent=String(n);
  if(gcDec)gcDec.disabled=!!GCSNAP||n<=SG.min;
  if(gcInc)gcInc.disabled=!!GCSNAP||n>=SG.max;
  const aggGhost=!!(window.__umAgg&&__umAgg.any&&__umAgg.any('ghost'));
  if($('gvol'))$('gvol').value=String(Math.round(Math.log2(S.gvol)*100));
  if($('gvolN'))$('gvolN').textContent='×'+fmtGV(S.gvol);
  if($('sub'))$('sub').textContent='le corps · Universal Metaphor · moteur v2 · rév. 23.17 + relatif 23.20 · '+(ghostOn?'fantôme · '+n+' slots cycloïdal F':(String(SYS.id).indexOf('travel')===0&&!GCSNAP?'deux prises · deux trimestres':HK||(GC&&!GCSNAP)?'deux prises · deux saisons':GC?'un instantané · T₀ = T₁':'deux prises'));
  drawLegend();
}
function setGhostCount(val){
  if(GCSNAP)return 0;
  const n=clampGhostCount(val);
  S.gCount=n;
  if(n>0)S.gCountPrev=n;
  window.__umGhostCount=n;
  try{localStorage.setItem('um.fantomeCount',String(n))}catch(e){}
  if(TWO){
    S.sghost=n>0;
    try{localStorage.setItem('um.fantomeCourt',S.sghost?'1':'0')}catch(e){}
    buildShortGhost();syncGhostUI();dirty=true;
    return n;
  }
  const wasGhost=!!S.ghost;
  S.ghost=n>0;window.__umGhost=S.ghost;
  try{localStorage.setItem('um.fantome',S.ghost?'1':'0')}catch(e){}
  if(S.ghost)ensureTL();
  if(wasGhost!==S.ghost){rebuild();drawGauss();renderFiche()}
  else buildShortGhost();
  syncGhostUI();dirty=true;
  return n;
}
function setGhost(on){
  if(GCSNAP)return;
  const curOn=(S.gCount|0)>0&&(TWO?!!S.sghost:!!S.ghost);
  const want=on==null?!curOn:!!on;
  setGhostCount(want?(S.gCountPrev||SG.n):0);
}
if(gBtn)gBtn.addEventListener('click',()=>setGhost());
window.__umSetGhostCount=setGhostCount;
window.__umGetGhostCount=()=>S.gCount|0;
window.__umSetProg=function(p){setProg(p);buildShortGhost();dirty=true;return S.prog};
window.__umGhostInspect=function(kind,idx){
  const list=_sgLastL||[];
  let k=kind,id=idx;
  if(k==null||id==null){
    if(list.length){k=list[0].kind;id=list[0].idx}
    else{k=1;id=0}
  }
  const slots=list.filter(r=>r.kind===k&&r.idx===id).sort((a,b)=>a.k-b.k).map(r=>({
    k:r.k,t:+r.day.toFixed(5),pos:r.pos.map(x=>+x.toFixed(5)),
    col:r.col.map(x=>+x.toFixed(5)),stretch:+r.s.toFixed(5),shape:r.shape,
    rot:r.rot.map(x=>+x.toFixed(5)),quat:r.q.map(x=>+x.toFixed(5)),org:+r.org.toFixed(5),ta:r.ta==null?null:+r.ta.toFixed(5)
  }));
  const zones=SGREP.zones.map((Z,zi)=>({zone:zi,instances:Z.objs[0]?Z.objs[0].geometry.instanceCount:0}));
  return {sys:SYS.id,two:TWO,count:S.gCount|0,prog:+(S.prog||0).toFixed(4),span:+_sgLastSpan.toFixed(5),visible:!!SGREP.group.visible,totalInstances:SGREP.n|0,zones,target:{kind:k,idx:id},slots};
};
function onEl(id,ev,fn){const el=$(id);if(el)el.addEventListener(ev,fn)}
onEl('gvol','input',e=>{if($('gvolN'))$('gvolN').textContent='×'+fmtGV(Math.pow(2,+e.target.value/100))});
onEl('gvol','change',e=>{S.gvol=Math.pow(2,+e.target.value/100);window.__umGvol=S.gvol;buildGhost();if(TWO&&S.sghost)buildShortGhost();renderFiche();dirty=true});
/* v21.72 (Éric, voix, 14 déc. 2026 : un seul volume) : « Volume au contact » (#gContact), second chemin vers le volume, retiré. */

/* ---------------- Picking: hover, click, double-click ---------------- */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),tip=$('tip');
let hover=null,downAt=null;
function pickAt(e){
  const r=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=-(e.clientY-r.top)/r.height*2+1;
  ray.setFromCamera(mouse,camera);
  const vis=HITS.filter(m=>{let p=m;while(p){if(!p.visible)return false;p=p.parent}return true});
  const h=ray.intersectObjects(vis,false);if(!h.length)return null;
  h.sort((a,b)=>a.distance-b.distance);
  /* Exact hover (Éric, v20.2): a Class 1 object answers first, even inside a Class 2, 3 or 4 object or the Z0 marker. */
  const f=h[0];
  const kd=x=>x.object.userData.ref?x.object.userData.ref.kind:null;
  const perp=x=>{const c=x.object.getWorldPosition(new THREE.Vector3());return ray.ray.distanceSqToPoint(c)};
  const c1=h.filter(x=>kd(x)===1);
  if(c1.length){ /* v21.92 (YB-141): among the Class 1 hit-spheres crossed by the ray, the one whose centre is closest to the ray */
    c1.sort((a,b)=>perp(a)-perp(b)||a.distance-b.distance);return c1[0].object.userData.ref}
  if(f.object.userData.ref.kind!==1){const c=f.object.getWorldPosition(new THREE.Vector3()),rr=f.object.geometry.parameters.radius*f.object.getWorldScale(new THREE.Vector3()).x;
    const o1=h.find(x=>kd(x)===1&&x.object.getWorldPosition(new THREE.Vector3()).distanceTo(c)<=rr);if(o1)return o1.object.userData.ref}
  /* v21.92 (YB-141, Éric 20 déc. 2026 16 h 16 : « it's never very precise ») : in a dense bunch, the oversized Class 2 hit-spheres (1.55·R)
     overlap; the sphere whose outer boundary is nearest the camera is often a neighbour. Among the Class 2 hit-spheres crossed by the ray,
     answer with the one whose centre is closest to the ray (smallest perpendicular ray-to-centre distance). */
  if(kd(f)===2){const c2=h.filter(x=>kd(x)===2);c2.sort((a,b)=>perp(a)-perp(b)||a.distance-b.distance);return c2[0].object.userData.ref}
  return f.object.userData.ref;
}
let hovKey='';
/* v22.11 (Éric, voix, 27 déc. 2026, ~0 h 42) : le survol d'un objet dans la scène 3D allume cet objet et ce qui lui est relié à 100 %,
   tout le reste à 5 % ; à la sortie du survol, l'état de surbrillance précédent (sélection comprise) est remis tel quel. */
let hovHLSaved=null, hovHLOn=false;
function hoverHL(ref){
  const ok=ref&&(ref.kind===1||ref.kind===2)&&!ref.side;
  if(ok){
    if(!hovHLOn){hovHLSaved={mode:HL.mode,c1:HL.c1,c2:HL.c2};hovHLOn=true}
    const c1=new Set(),c2=new Set();
    if(ref.kind===1){c1.add(ref.idx);CARDS.forEach((c,ci)=>{if(c.mset&&c.mset.has(ref.idx))c2.add(ci)})}
    else{c2.add(ref.idx);const c=CARDS[ref.idx];if(c&&c.members)c.members.forEach(m=>c1.add(m))}
    if(S.pickSet)S.pickSet.forEach(k=>{const q=k.split(':'),kd=+q[0],ix=+q[1];if(kd===1)c1.add(ix);else if(kd===2){c2.add(ix);const c=CARDS[ix];if(c&&c.members)c.members.forEach(m=>c1.add(m))}});
    HL.mode='set';HL.c1=c1;HL.c2=c2;HL.key='';dirty=true;
  } else if(hovHLOn){
    hovHLOn=false;const st=hovHLSaved;hovHLSaved=null;
    if(st){HL.mode=st.mode;if(st.mode==='set'){HL.c1=st.c1;HL.c2=st.c2}}
    /* v22.11 : une sélection faite pendant le survol (clic) reste allumée à la sortie du survol */
    if(HL.mode!=='set'&&S.sel&&(S.sel.kind===1||S.sel.kind===2)&&!S.sel.side&&((S.pickSet&&S.pickSet.size)||HL.mode==='rel'))HL.mode='rel';
    HL.key='';dirty=true;
  }
}
function hoverSync(ref){const k=ref&&ref.kind!=null?ref.kind+':'+(ref.idx==null?0:ref.idx):'';if(k===hovKey)return;hovKey=k;try{hoverHL(ref&&(ref.kind===1||ref.kind===2)&&!ref.side?ref:null)}catch(er){}if(window.__umHoverSync)try{window.__umHoverSync(ref&&(ref.kind===1||ref.kind===2)&&!ref.side?{kind:ref.kind,idx:ref.idx}:null)}catch(er){}}
window.__umHoverRef=function(ref){hoverSync(ref);return hovKey}; /* v21.63.4 test hook: the same path as the pointer */
window.__umHoverKey=function(){return hovKey};
renderer.domElement.addEventListener('pointermove',e=>{
  const ref=pickAt(e);hover=ref;hoverSync(ref); /* v21.63.4: hover lights the list entry */
  if(PIN){renderer.domElement.style.cursor=ref?'pointer':'';return} /* v21.66: a pinned card stays where it is */
  if(!ref){tip.style.display='none';renderer.domElement.style.cursor='';return}
  renderer.domElement.style.cursor='pointer';
  showCard(ref,false,e.clientX,e.clientY);
});
renderer.domElement.addEventListener('pointerleave',()=>{if(!PIN)tip.style.display='none';hoverSync(null)});
/* v21.66 (Éric, voix, 12 déc. 2026, 18 h 23 – 18 h 41): the hover card. Hockey is the template; the same card on every floor.
   Class 1: the rink and its position (hockey), the ten attributes (icon, analysis of the current line, strength 0–100 %, coloured
   by zone) and the category. Class 2: the same, plus its members. Class 3 container: what it holds now (memberOf / boxOf at the
   current take, never precomputed), the Class 2 found in it first, then the Class 1, alphabetical, the first 10 + « + N autres ».
   A click pins the card (pointer-events on); « + N autres » then opens the whole list inside the card, scrolling, no cap.
   A click elsewhere or Escape unpins. Placed beside the cursor, never over the object, kept inside the view.
   The former tip lines follow, unchanged, under the card (nothing removed). */
let PIN=null,CEXP={};
const CARDN=10,CSORT=(a,b)=>a.name.localeCompare(b.name,'fr',{sensitivity:'base'});
const pc100=v=>Math.round((Math.max(-1,Math.min(1,v))+1)/2*100);
/* v21.97 (Éric, voix, 21 déc. 2026, 14 h 39) : dans la fenêtre de survol, chaque ligne porte le nom de l'analyse affectée à l'attribut (eff(k) → LINEINFO),
   pas le nom de l'attribut — l'icône identifie déjà l'attribut. Nom court = libellé sans ses parenthèses ni sa source après « · » ; le libellé complet reste dans title avec l'attribut. */
const HOVER_ABBR={ /* v21.97: abréviations courtes lisibles pour tenir sur une ligne (libellé complet dans title) */
  'Rendement depuis janvier':'Rend. depuis janvier','Volatilité 20 séances, annualisée':'Volatilité 20 séances','Valeur échangée, moyenne 20 séances':'Valeur éch. moy. 20 s',
  'Temps de glace par match':'Glace/m','Âge au 1er octobre de la saison':'Âge',
  'Offensive yards per game':'Off. yards/g','Defensive plays per game':'Def. plays/g','Points produced per game':'Points prod./g','Return yards per game':'Return yds/g','Fantasy points per game':'Fantasy pts/g',
  'Runs produced per game':'Runs prod./g','Outs recorded as a pitcher per game':'Pitcher outs/g','Fielding chances per game':'Fielding ch./g','Strikeouts thrown per game':'K thrown/g','Earned runs allowed per game':'ER allowed/g',
  'Différence de buts par match':'Diff. buts/m','Buts marqués par match':'Buts marqués/m','Buts encaissés par match':'Buts encaissés/m',
  'Total rebounds per game':'Rebounds/g','3-Pointers made per game':'3PM/g',
  'Test Caps at tournament':'Test caps','Nation Test points scored / match':'Nat. pts scored/m','Nation Test points conceded / match':'Nat. pts conceded/m','Nation Test point differential / match':'Nat. pt diff./m','Caps per year since age 18':'Caps/an depuis 18',
  'Expected points added per game':'EPA/g','Tackles for loss per game':'TFL/g','Kobayashi Maru · collapse des neuf D₄ contre Z-ZERO':'K. Maru',
  'Age at tournament':'Age','Nation Test points scored / match':'Pts scored/m','Nation Test points conceded / match':'Pts conceded/m','Nation Test win rate':'Nat. win rate','Caps per year since age 18':'Caps/an','Career Test tries':'Career tries','Career Test points':'Career pts',
  'Batting strike rate':'Bat. strike rate','Bowling economy':'Bowl. economy','Bowling dot-ball %':'Dot-ball %',
  'Boundaries per match':'Boundaries/m',
  'Kobayashi Maru':'K. Maru','Rang final normalisé':'Rang final norm.','Pts conceded/m':'Pts conc./m','Nation Test points conceded / match':'Pts conc./m',
  'Objects held in the collection':'Objects held','Median creation year of the objects':'Median creation yr','Objects with at least one citation':'Objects cited',
  'Works held by the MoMA':'MoMA works','Median height of the artist’s works':'Median height','Median acquisition year of the artist’s works':'Median acq. year',
  "Median height of the artist's works":'Median height',"Median acquisition year of the artist's works":'Median acq. year',
  'Life expectancy at birth, both sexes':'Life exp. (both sexes)','Life expectancy at birth, females':'Life exp. (females)','Life expectancy at birth, males':'Life exp. (males)','Adult obesity, BMI ≥ 30, age-standardised':'Adult obesity','Median age of the population':'Median age',
  'Average fare per passenger':'Avg fare/pax','Passenger-miles per day':'Pax-miles/d',"Cheapest flow: fare per passenger of the airport's cheapest market":'Cheapest flow',"Richest flow: share of the airport's money paid going to its richest market":'Richest flow','Change of fare per passenger T₀ → T₁':'Δ fare/pax T₀→T₁','Change of fare per mile T₀ → T₁':'Δ fare/mile T₀→T₁',
  'Valence, humeur positive':'Valence','Intensité sonore moyenne':'Intensité sonore'
};
function hoverAna(k){
  const id=eff(k),li=LINEINFO[id],full=li&&li.label?String(li.label):(id?String(id):'[INCOMPLET]');
  const parts=full.replace(/\s*\([^)]*\)/g,'').split(' · ').map(x=>x.trim()).filter(Boolean);
  let s=parts[0]||'';
  const ax=parts.slice(1).find(x=>/^axe\s/i.test(x));if(ax)s+=' · '+ax; /* Fourier court/long · axe X/Y/Z restent distincts */
  if(HOVER_ABBR[s])s=HOVER_ABBR[s];
  else s=s.replace(/\s+per game\b/gi,'/g').replace(/\s+(per match|par match)\b/gi,'/m').replace(/\s+per day\b/gi,'/d').replace(/\s+\/ match\b/gi,'/m');
  s=s.replace(/\s+/g,' ').trim();
  if(!s)s=full;
  return {id,full,short:s};
}
function hoverAnaRefresh(){ /* la carte épinglée (ou affichée au survol) suit aussitôt une réaffectation */
  try{const tip=$('tip');if(!tip||tip.style.display==='none')return;
    if(PIN){showCard(PIN.ref,true,PIN.x,PIN.y);return}
    if(typeof hover!=='undefined'&&hover&&tip.classList.contains('um-card')){const b=tip.getBoundingClientRect();showCard(hover,false,b.left,b.top)}}catch(er){}
}
function cardAttrs(v){
  if(!v)return '<div class="ck">[INCOMPLET] aucune valeur à cette prise</div>';
  return '<div class="cattr">'+ATTR.map((A,k)=>{const id=eff(k),li=LINEINFO[id],ok=Number.isFinite(v[k]),z=ok?zoneOf(v[k]):2,lab=li?li.label:'[INCOMPLET]';
    const HA=hoverAna(k);return `<div class="ca" data-ana="${esc(HA.id)}" title="${esc(HA.full+' ('+A.name+')')}"><img src="${ICO[k]}" alt="${esc((k+1)+'. '+A.name)}" title="${esc(A.name)}"><span class="cn">${esc(HA.short)}</span><b style="color:${ok?ZCOL[z]:'#9aa3b8'}">${ok?pc100(v[k])+' %':'[INCOMPLET]'}</b></div>`}).join('')+'</div>';
}
function cardList(key,title,items,pinned){
  const all=items.slice().sort(CSORT),full=!!(pinned&&CEXP[key]),show=full?all:all.slice(0,CARDN),rest=all.length-show.length;
  return `<div class="cg"><div class="ch">${esc(title)} · ${all.length}</div>${all.length?`<div class="cm${full?' cfull':''}">${show.map(x=>`<span>${esc(x.name)}</span>`).join('')}</div>`:''}${rest>0?`<button type="button" class="cmore" data-more="${key}"${pinned?'':' tabindex="-1"'}>+ ${rest} autres</button>`:''}</div>`;
}
function c2In(z,d){ /* the Class 2 shown now whose place falls in the container's box; a set λ holds only what it caught (memberOf) */
  if(z===1||z===3)return [];const out=[]; /* v21.66 (18 h 55): an unarmed λ is empty; an armed λ holds only what it caught */
  for(let c=0;c<NC;c++){const o=O2[c];if(!o||!o.root.visible)continue;const q=c*F+d;if(!CP[q])continue;if(boxOf(CV[q*10],CV[q*10+1],CV[q*10+2])===z)out.push(c)}
  return out;
}
/* v21.69 (Éric, voix, 13 déc. 2026, 17 h 04): the hover card is a small horizontal ice rink. Left half: who / what it is and its classes
   (name, category, position rink, members or contents); right half: the icons, the analysis names and the results (the ten attributes,
   then the former tip lines). Same data, same order inside each half; nothing removed; each half scrolls inside itself. */
/* v21.71 (Éric, voix, 13 déc. 2026, 18 h 47): the rink is one instance of the « terrain » template (terrain.js): one shared renderer for
   every sport and field, same two halves; the terrain of the current floor (and, on the Sports floor, of the sport) is set on the card. */
function cardRink(L,R,X){return window.UM_TERRAIN?window.UM_TERRAIN.render(L,R,X):'<div class="crk-l">'+L+'</div><div class="crk-r">'+R+'</div>'}
function cardTerrain(ref){try{return window.UM_TERRAIN?window.UM_TERRAIN.of(SYS.id,{kind:ref.kind,name:ref.kind===2&&CARDS[ref.idx]?CARDS[ref.idx].name:''}):''}catch(er){return ''}}
/* v21.72-fields (Éric, voix, 14 déc. 2026, 15 h 12): the sport's own field with the object's nominal position lit, as hkRink does for hockey.
   Position = the object's own Class 2 « pos » card from the dataset; nothing added. Empty when the floor has no field or no position. */
function FSC(){try{return !!(window.UM_TERRAIN&&UM_TERRAIN.fs&&UM_TERRAIN.fs(SYS.id))}catch(er){return false}} /* Finance and sports only (Éric: art and health parked, zero changes) */
function cardField(ref,t){try{if(!window.UM_TERRAIN||!t||!FSC())return '';let code='';
  if(HK)code=t.pos;else if(GC&&t.c2)t.c2.forEach(ci=>{const c=CARDS[ci];if(c&&c.ty==='pos'&&!code)code=c.name});
  return code?window.UM_TERRAIN.field(cardTerrain(ref),code):''}catch(er){return ''}}
/* v21.72 (Éric, voix, 14 déc. 2026, 17 h 11): outside hockey, the top of the card gives the Class 2 categories the hovered object belongs to
   (Finance: sector, industry, country; other fields: the dataset's own Class 2 columns); the right half keeps the icons, analysis and results.
   The same Class 2 line is no longer repeated lower in the right half. Hockey: unchanged (« perfect for hockey »). */
/* v21.73 (Éric, voix, 14 déc. 2026, 19 h 33 – 19 h 52): the Class 2 of the hovered object goes back to the Contexte panel (top of the right column), not the card; the card keeps the entity and the icons. cardC2 kept, no longer called. */
function cardC2(t){try{if(HK||!t||!FSC())return '';let rows=[];
  if(GC&&t.c2)rows=t.c2.map(ci=>CARDS[ci]).filter(c=>c&&CTYPE[c.ty]).map(c=>[CTYPE[c.ty].label,c.name]);
  else ['sec','ind','cty'].forEach(ty=>{if(CTYPE[ty]&&t[CTYPE[ty].key]!=null&&t[CTYPE[ty].key]!=='')rows.push([CTYPE[ty].label,t[CTYPE[ty].key]])});
  return rows.length?'<div class="cc2">'+rows.map(r=>`<div><em>${esc(r[0])}</em> · ${esc(String(r[1]))}</div>`).join('')+'</div>':''}catch(er){return ''}}
/* v21.83 (Éric, voix, 15 déc. 2026, 14 h 01 – 14 h 08): in the Art universe the object window shows the artwork itself, linked from the museum,
   as soon as the work is selected (the click that pins the card); one address per artwork; where it hangs does not matter. art-works.js
   draws it under the name, inside the left half of the 460 × 196 card (the card keeps its size; the category and the former lines follow
   under the work, in the half's own scroll). Empty on every other floor and on a plain hover: nothing else on the card changes. */
function cardArt(t,pinned){try{return window.UM_ARTWORK?window.UM_ARTWORK.panel(SYS.id,t,pinned):''}catch(er){return ''}}
/* v21.92 (Éric, voix, 20 déc. 2026, 16 h 17) : fenêtre de survol verticale, compacte, SANS défilement : l'en-tête (logement du logo +
   symbole) et les 10 résultats des 10 attributs, tous visibles d'un coup. Rien d'autre au survol simple. */
function vtipHTML(ref,v,pinned){
  let sym='',nm='',logo='';
  if(ref.kind===1){const t=TK[ref.idx];if(!t)return '';sym=t.s;nm=t.n||t.name||'';logo=t.logo||''}
  else if(ref.kind===2){const c=CARDS[ref.idx];if(!c)return '';sym=c.ty==='mine'?'★ '+c.name:c.name;nm='Classe 2 · '+(CTYPE[c.ty]?CTYPE[c.ty].label.toLowerCase():'')}
  else return '';
  const mono=String(sym).replace(/[^A-Za-z0-9]/g,'').slice(0,2).toUpperCase()||'·';
  const lg=logo?`<img class="um-vlogo" src="${esc(logo)}" alt="">`:`<span class="um-vlogo um-vmono" aria-hidden="true">${esc(mono)}</span>`;
  let rows='';
  rows=ATTR.map((A,k)=>{const ok=v&&Number.isFinite(v[k]),z=ok?zoneOf(v[k]):2,pc=ok?pc100(v[k]):0;
    const HA=hoverAna(k);return `<div class="um-vr" data-ana="${esc(HA.id)}" title="${esc(HA.full+' ('+A.name+')')}"><img src="${ICO[k]}" alt="${esc((k+1)+'. '+A.name)}" title="${esc(A.name)}"><span class="um-vn">${esc(HA.short)}</span><span class="um-vb"><i style="width:${pc}%;background:${ok?ZCOL[z]:'#9aa3b8'}"></i></span><b style="color:${ok?ZCOL[z]:'#9aa3b8'}">${ok?pc+' %':'—'}</b></div>`}).join('');
  return `<div class="um-vtip"><div class="um-vhd">${lg}<b class="um-vtk">${esc(sym)}</b>${nm&&nm!==sym?`<span class="um-vnm">${esc(nm)}</span>`:''}<button type="button" class="um-vx" title="Dégeler / fermer (Échap)" aria-label="Dégeler la fenêtre" onpointerdown="event.preventDefault();event.stopPropagation();if(window.__umCardUnpin)window.__umCardUnpin()">×</button></div><div class="um-vrows">${rows}</div></div>`;
}
function cardHTML(ref,pinned){
  if(!ref||ref.side||!(ref.kind===1||ref.kind===2||ref.kind===3))return tipHTML(ref);
  const d=curD(),body=h=>h.replace(/^<div class="t">[\s\S]*?<\/div>/,'');
  if(ref.kind===3){const z=ref.idx;
    const c1=boxMembers(z,d).filter(i=>!NZ(i)).map(i=>({name:TK[i].s})),c2=c2In(z,d).map(c=>({name:CARDS[c].name}));
    return cardRink(`<div class="t">${esc(C3SYM[z])} · ${esc(ZNL[z])}</div><div class="ck">${lamEmpty(z)?'Classe 3 · λ non armé':'Conteneur de Classe 3'}${C3ON[z]?'':' · non activé'} · ${HK?'saison':GC?'prise':'séance du'} ${esc(DATA.dates[d])}</div>`
      +cardList('c2','Classe 2',c2,pinned)+cardList('c1','Classe 1',c1,pinned),`<div class="cold">${body(tipHTML(ref))}</div>`);}
  const v=vals(ref,d);
  const _tk=cardTerrain(ref);
  const _isSportTerr=!!(window.UM_TERRAIN&&UM_TERRAIN.isSport?UM_TERRAIN.isSport(_tk):(_tk==='rink'||_tk==='gridiron'||_tk==='diamond'||_tk==='pitch'||_tk==='court'||_tk==='rugby'||_tk==='oval'));
  if(!_isSportTerr){const vt=vtipHTML(ref,v,pinned);if(vt)return vt} /* v21.94: sport terrains render field+position card; non-sport universes keep vertical zero-scroll hover window (Semantic-Relevance Gate) */
  if(ref.kind===1){const i=ref.idx,j=i*F+d,t=TK[i],zb=v?boxOf(v[0],v[1],v[2]):null,tz=TRAPZ[j];
    const cat='Classe 1 · '+(HK?'joueur':GC?'objet':'titre')+(zb!=null?' · '+ZNL[zb]:'')+(tz>=0?' · dans le piège '+C3SYM[tz]:'');
    return cardRink(`<div class="t">${esc(t.s)}</div>${cardArt(t,pinned)}<div class="ck">${esc(cat)}</div><div class="cold">${HK||!FSC()?body(tipHTML(ref)):body(tipHTML(ref)).replace(/^<div class="k">Classe 1 · [\s\S]*?<\/div>/,"")}</div>`,cardAttrs(v),cardField(ref,t));} /* v21.72: the basic information (former tip lines) sits on the left half, under the Class 2 line (outside hockey; the repeated « Classe 1 » line is dropped in Finance and sports); the ten lines alone on the right; the sport field frame carries the position (Claude patch 13ZamAIW) */
  const c=CARDS[ref.idx],zb=v?boxOf(v[0],v[1],v[2]):null;
  const cat='Classe 2 · '+CTYPE[c.ty].label.toLowerCase()+(zb!=null?' · '+ZNL[zb]:'');
  const _c2fld=(_isSportTerr&&c.ty==='pos'&&window.UM_TERRAIN)?window.UM_TERRAIN.field(_tk,c.name):'';
  return cardRink(`<div class="t">${esc(c.name)}</div><div class="ck">${esc(cat)}</div>`+cardList('m','Membres',c.members.map(i=>({name:TK[i].s})),pinned)+`<div class="cold">${body(tipHTML(ref))}</div>`,cardAttrs(v),_c2fld); /* v21.94: sport Class 2 pos lights its spot on the field */
}
const V84=new THREE.Vector3();
function umV84Pts(r){ /* v21.84: screen positions (relative to the card's area r) of the Class 1 and 2 objects drawn now */
  const cr=renderer.domElement.getBoundingClientRect(),out=[];
  const add=o=>{if(!o||!o.root||!o.root.visible)return;o.root.getWorldPosition(V84);V84.project(camera);if(V84.z>1)return;
    out.push((V84.x+1)/2*cr.width+cr.left-r.left,(1-V84.y)/2*cr.height+cr.top-r.top)};
  O1.forEach(add);O2.forEach(add);return out}
function placeCard(cx,cy){
  const CARD=tip.classList.contains('um-card'); /* v21.72: the card takes the height of its content (no inner scroll) and is position:fixed — across the scene's width, down the whole window's height */
  const sr=stage.getBoundingClientRect(),G=26;let r=sr;tip.style.maxHeight=CARD?'':Math.max(160,Math.min(r.height,innerHeight-r.top)-8)+'px';
  if(CARD){tip.style.maxWidth=Math.max(300,Math.round(sr.width)-8)+'px';r={left:sr.left,top:sr.top,width:sr.width,height:innerHeight-sr.top}; /* below the top bar, down to the window's bottom */
    if(tip.offsetHeight>r.height-8){tip.style.maxWidth=Math.min(680,innerWidth-8)+'px';r={left:0,top:sr.top,width:innerWidth,height:innerHeight-sr.top}} /* too tall in a narrow scene (phone): widen over the window */
    if(tip.offsetHeight>r.height-8)r={left:r.left,top:0,width:r.width,height:innerHeight}} /* still too tall: the whole window's height */
  const w=tip.offsetWidth,h=tip.offsetHeight,px=cx-r.left,py=cy-r.top,W=Math.min(r.width,innerWidth-r.left);
  let x=px+G;if(x+w>W-4)x=px-G-w; /* beside the cursor, right or left: never over the object */
  let y=py-Math.min(40,h/2);
  if(x<4){x=Math.max(4,Math.min(W-w-4,px-w/2));y=py+G;if(y+h>r.height-4)y=py-G-h} /* too narrow: above or below */
  y=Math.max(4,Math.min(y,r.height-h-4));
  /* v21.84 (Éric, voix, 16 déc. 2026, 1 h 18) : la carte va dans la région la plus vide de l'écran, jamais sur l'objet survolé.
     Candidats : 9 ancrages de la zone (coins, milieux des bords, centre) + les 4 places à côté du curseur. On compte les objets
     de Classe 1 et 2 dessinés sous chaque place ; la moins peuplée gagne (à égalité, la plus proche du curseur). Taille et contenu inchangés. */
  {const pts=umV84Pts(r),Hh=r.height,cl=(v,a,b)=>Math.max(a,Math.min(v,b));
   const fwq=(()=>{const f=document.getElementById('um-fiche-win');if(!f||f.hidden||!f.getClientRects().length)return null;const q=f.getBoundingClientRect();return {l:q.left-r.left,t:q.top-r.top,r:q.right-r.left,b:q.bottom-r.top}})();
   const C=[];[4,(W-w)/2,W-w-4].forEach(a=>[4,(Hh-h)/2,Hh-h-4].forEach(b=>C.push([a,b])));
   C.push([px+G,py-Math.min(40,h/2)],[px-G-w,py-Math.min(40,h/2)],[px-w/2,py+G],[px-w/2,py-G-h]);
   let best=null,bs=Infinity;
   for(const c of C){const a=cl(c[0],4,Math.max(4,W-w-4)),b=cl(c[1],4,Math.max(4,Hh-h-4));
     if(px>=a-G&&px<=a+w+G&&py>=b-G&&py<=b+h+G)continue; /* never over the hovered object */
     let n=0;for(let k=0;k<pts.length;k+=2){const u=pts[k],v=pts[k+1];if(u>=a&&u<=a+w&&v>=b&&v<=b+h)n++}
     const fh=fwq&&a<fwq.r&&a+w>fwq.l&&b<fwq.b&&b+h>fwq.t?1e9:0;
     const s=fh+n*1e4+Math.hypot(a+w/2-px,b+h/2-py);if(s<bs){bs=s;best=[a,b]}}
   if(best){x=best[0];y=best[1]}
   window.__umV84Card={x:Math.round(x+r.left),y:Math.round(y+r.top),w:w,h:h,pts:pts.length/2};}
  /* v21.67 (Éric, voix, 12 déc. 2026, 21 h 07): in the Vue pleine with the Fiche open, the card sits beside the cursor but never under the Fiche
     (the card lives inside the scene, the Fiche floats above it: a card under it would be hidden). Only when both are on screen; elsewhere unchanged. */
  const fw=(CARD||document.body.classList.contains('um-vue'))?document.getElementById('um-fiche-win'):null; /* v21.72: the fixed card can reach the Fiche in the normal view too */
  if(fw&&!fw.hidden&&fw.getClientRects().length){
    const q=fw.getBoundingClientRect(),F={l:q.left-r.left,t:q.top-r.top,r:q.right-r.left,b:q.bottom-r.top};
    const hit=(a,b)=>a<F.r&&a+w>F.l&&b<F.b&&b+h>F.t,cl=v=>Math.max(4,Math.min(v,r.height-h-4));
    if(hit(x,y)){
      const C=[[px+G,cl(py-Math.min(40,h/2))],[px-G-w,cl(py-Math.min(40,h/2))],[Math.max(4,Math.min(W-w-4,px-w/2)),py-G-h],[Math.max(4,Math.min(W-w-4,px-w/2)),py+G],[F.l-w-4,cl(py-Math.min(40,h/2))],[F.r+4,cl(py-Math.min(40,h/2))],[F.l-w-4,4],[F.r+4,4],[4,cl(F.b+4)],[4,cl(F.t-h-4)]]; /* v21.72: beside the Fiche as a last resort */
      const c=C.find(([a,b])=>a>=4&&a+w<=W-4+.5&&b>=3.5&&b+h<=r.height-3.5&&!hit(a,b)&&!(px>=a&&px<=a+w&&py>=b&&py<=b+h));
      if(c){x=c[0];y=c[1]}
      else if(CARD){ /* v21.72: the card is wider now; if the scene leaves no room beside the Fiche, look across the whole window (below the top bar) */
        const VW=innerWidth,VT=sr.top,VH=innerHeight,hitV=(a,b)=>a<q.right&&a+w>q.left&&b<q.bottom&&b+h>q.top;
        const C2=[[q.left-w-4,VT+4],[q.right+4,VT+4],[q.left-w-4,VH-h-4],[q.right+4,VH-h-4],[4,q.bottom+4],[VW-w-4,q.bottom+4],[4,q.top-h-4],[VW-w-4,q.top-h-4],[4,VT+4],[VW-w-4,VT+4]];
        const c2=C2.find(([a,b])=>a>=4&&a+w<=VW-4&&b>=Math.min(VT,4)&&b+h<=VH-3.5&&!hitV(a,b));if(c2){x=c2[0]-r.left;y=c2[1]-r.top}
        else for(const side of [q.left-12,VW-q.right-12]){if(side<300)continue; /* still no room: narrow the card to the free side of the Fiche (it grows taller) */
          tip.style.maxWidth=Math.round(side)+'px';const w2=tip.offsetWidth,h2=tip.offsetHeight,a=side===q.left-12?4:q.right+4,b=Math.max(VT+4<VH-h2-4?VT+4:4,Math.min(py+r.top-Math.min(40,h2/2),VH-h2-4));
          if(b>=4&&b+h2<=VH-3.5&&!(a<q.right&&a+w2>q.left&&b<q.bottom&&b+h2>q.top)){x=a-r.left;y=b-r.top;break}}}
    }
  }
  tip.style.left=Math.round(x+(CARD?r.left:0))+'px';tip.style.top=Math.round(y+(CARD?r.top:0))+'px';
}
function showCard(ref,pinned,cx,cy){
  let h;try{h=cardHTML(ref,pinned)}catch(er){h=tipHTML(ref)}
  const card=!!(ref&&!ref.side&&(ref.kind===1||ref.kind===2||ref.kind===3));
  const tk=card?cardTerrain(ref):'';if(tk)tip.dataset.terrain=tk;else delete tip.dataset.terrain;
  tip.classList.toggle('um-card',card);tip.classList.toggle('pinned',!!pinned);tip.innerHTML=h;
  tip.classList.toggle('um-vtip-on',/^<div class="um-vtip">/.test(h));if(!pinned){tip.style.width='';tip.style.height=''}
  tip.style.display='block';placeCard(cx,cy); /* v21.72: the position is a layer (.cpos) inside the card's own frame, built in cardHTML (Claude patch 13ZamAIW): one mechanism */
  return
}
function pinCard(ref,cx,cy){PIN={ref:{kind:ref.kind,idx:ref.idx},x:cx,y:cy};CEXP={};showCard(PIN.ref,true,cx,cy);tip.scrollTop=0}
function unpinCard(){if(!PIN)return;PIN=null;CEXP={};tip.classList.remove('pinned');tip.style.display='none'}
tip.addEventListener('click',e=>{const m=e.target.closest('[data-more]');if(m&&PIN){CEXP[m.dataset.more]=1;showCard(PIN.ref,true,PIN.x,PIN.y)}e.stopPropagation()});
addEventListener('pointerdown',e=>{if(!PIN)return;const t=e.target;if(t===renderer.domElement||(t.closest&&t.closest('#tip')))return;unpinCard()},true); /* v21.72: the #um-ix-vol exception went with the slider */
addEventListener('keydown',e=>{if(e.key==='Escape'&&PIN)unpinCard()});
/* v21.70 test and outer-layer hooks: the Class 2 a reference lights (same rule as hlNow: a Class 1 → every Class 2 that holds it; a Class 2 → itself),
   every Class 2 of the floor, and the intersected filter of the picked Class 2 */
window.__umRelC2=function(ref){if(!ref)return [];const out=[];const one=ci=>{const c=CARDS[ci];if(c)out.push({idx:ci,ty:c.ty,tyl:CTYPE[c.ty]?CTYPE[c.ty].label:c.ty,name:c.ty==='mine'?'★ '+c.name:c.name})};
  if(ref.kind===1)CARDS.forEach((c,ci)=>{if(c.mset&&c.mset.has(ref.idx))one(ci)});else if(ref.kind===2)one(ref.idx);return out};
window.__umC2All=function(){return CARDS.map((c,ci)=>({idx:ci,ty:c.ty,tyl:CTYPE[c.ty]?CTYPE[c.ty].label:c.ty,name:c.ty==='mine'?'★ '+c.name:c.name,n:c.members?c.members.length:0}))};
window.__umC2Filter=function(){const f=c2PickSet();return f?[...f]:null};
window.__umCardPin=function(){if(!PIN)return null;const r=PIN.ref;return {kind:r.kind,idx:r.idx,name:r.kind===1?TK[r.idx].s:r.kind===2?CARDS[r.idx].name:C3SYM[r.idx]}};
window.__umCardUnpin=unpinCard;
window.__umCard=function(ref,pin,x,y){const r=stage.getBoundingClientRect();x=x==null?r.left+r.width/2:x;y=y==null?r.top+r.height/2:y;if(pin)pinCard(ref,x,y);else{PIN=null;showCard(ref,false,x,y)}const b=tip.getBoundingClientRect();return {html:tip.innerHTML,rect:{x:b.left,y:b.top,w:b.width,h:b.height},pinned:!!PIN}}; /* v21.66 test hook: the same card as the pointer */
window.__umCardMore=function(key){if(!PIN)return false;CEXP[key]=1;showCard(PIN.ref,true,PIN.x,PIN.y);return true};
/* v21.66: the title's ghost volume (S.gvolI), now set by the single volume slider of the right column */
window.__umGvolI=function(i,v){if(i==null||!TK[i])return null;if(typeof v==='number'&&v>0){S.gvolI[i]=Math.max(.25,Math.min(4,v));try{buildGhost()}catch(er){}dirty=true}return {idx:i,name:TK[i].s,v:S.gvolI[i]||1}};
/* The central object is painted after everything else, so a click on its
   picture is a click on it even when a title sits in front along the ray. */
function class4OnTop(e){
  if(!G.c4.visible||!core.parent) return false;
  const r=renderer.domElement.getBoundingClientRect();
  const p=core.getWorldPosition(new THREE.Vector3());
  const sc=core.getWorldScale(new THREE.Vector3()).x||1;
  const dist=Math.max(.2,camera.position.distanceTo(p));
  const px=r.height/(2*Math.tan(camera.fov*Math.PI/360)*dist);
  const rad=Math.max(22,C4O.R*sc*px*1.25);
  p.project(camera);
  if(p.z>1) return false;
  const sx=(p.x*.5+.5)*r.width+r.left, sy=(-p.y*.5+.5)*r.height+r.top;
  return Math.hypot(e.clientX-sx,e.clientY-sy)<=rad;
}
function goParent(){
  const parent=window.UM_FLOOR_BY&&UM_FLOOR_BY[SYS.id]&&UM_FLOOR_BY[SYS.id].parent;
  switchSys(parent||'world');
}
/* A Class 2 names a floor when that floor is the current system's child,
   was built from this system, or is the zone whose name the card carries. */
function class2Floor(idx){
  const c=CARDS[idx];
  if(c&&SPORTC2SYS&&c.ty==='ind'){const fl=[...new Set(c.members.map(i=>TK[i]&&TK[i].floor).filter(Boolean))];return fl.length===1&&LIB.some(x=>x.id===fl[0]&&x.data)?fl[0]:''} /* v21.49: a sport dives into its own floor */
  if(!c||!window.UM_FLOORS) return '';
  if(GC&&DATA.c2f){const f=DATA.c2f[c.cid];return f&&UM_FLOOR_BY[f]?f:''} /* v20.85: football cards name their own floor */
  if(SYS.id==='world'&&c.ty==='sec'){
    const z=UM_FLOORS.find(f=>f.level==='zone'&&f.name===c.name);
    if(z) return z.id;
  }
  const want=c.ty==='sec'?'sector':c.ty==='cty'?'country':c.ty==='ind'?'industry':'';
  if(!want) return '';
  function under(id){
    let f=UM_FLOOR_BY[id], n=0;
    while(f&&n++<8){ if(f.id===SYS.id) return true; f=UM_FLOOR_BY[f.parent]; }
    return false;
  }
  const hits=UM_FLOORS.filter(f=>f.level===want&&f.name===c.name&&(f.parent===SYS.id||f.source===SYS.id||under(f.id)));
  if(!hits.length) return '';
  hits.sort((a,b)=>(a.parent===SYS.id?-1:0)-(b.parent===SYS.id?-1:0)||(b.n||0)-(a.n||0));
  return hits[0].id;
}
/* v20.81 click grammar (Éric, 18 Nov 2026; Claude 1AFT7v9g, 1o6sRwg0, 1SDM1lTC): one click = focus (casts the net,
   engages an actor); two clicks = drill. Two clicks on a Class 2 (or on a door) dive into it; two clicks on the central
   object climb one level with the cousins; on Finance they open the next bloom layer, and once Finance is complete one
   more pair of clicks returns to the HUB home. Two clicks on an actor engaged before them disengage it. The central
   object is a Class 4, never an actor (ACT holds Class 1 indices only), so the two rules never meet. */
function climbC4(){
  if(SYS.id!=='world'){netAscend();return}
  const b=window.UM_BLOOM|0,m=window.UM_BLOOM_MAX||0;
  if(m&&b<m&&window.UM_BLOOM_STEP){UM_BLOOM_STEP();return}
  if(window.UM_HUB_HOME)UM_HUB_HOME();else switchSys('world');
}
window.__umClimb=climbC4;
function hitInfo(e){
  const ref=pickAt(e);let top=class4OnTop(e);
  /* a Class 1 whose picture is nearer the pointer than the central object's answers first (focus camera close to it) */
  if(top&&ref&&ref.kind===1&&window.__umRingAt){const a=__umRingAt(1,ref.idx),b=__umRingAt(4,0);
    if(a&&b&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<Math.hypot(e.clientX-b.x,e.clientY-b.y))top=false}
  const rr=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-rr.left)/rr.width*2-1;mouse.y=-(e.clientY-rr.top)/rr.height*2+1;
  ray.setFromCamera(mouse,camera);
  const vis=HITS.filter(m=>{let p=m;while(p){if(!p.visible)return false;p=p.parent}return true});
  const onC4=ray.intersectObjects(vis,false).some(h=>h.object.userData.ref&&h.object.userData.ref.kind===4);
  return {ref,top,onC4,t:performance.now()};
}
/* v21.79 : lecture seule, rien ne change : vrai si le point n’est ni sur un objet ni sur l’objet central (le fond de la galaxie). Lu par hub-v2179.js. */
window.__umBgAt=function(e){try{return !pickAt(e)&&!class4OnTop(e)}catch(er){return false}};
/* The first click of a pair focuses and the camera starts to fly, so the pair is read where the first click landed. */
let FIRST=null;
function umAct(cmd){
  cmd=cmd||{};
  if(cmd.action==='more'){
    const text=window.__umMoreText?window.__umMoreText(cmd.id||'all'):'';
    return {action:'more',id:cmd.id||'all',text:text,sys:SYS.id};
  }
  if(cmd.action==='fold'){
    if(SYS.id!=='world')climbC4();else goParent();
    return {action:'fold',sys:SYS.id};
  }
  const clicks=cmd.clicks||(cmd.action==='plunge'||cmd.action==='layer'?2:1);
  let ref=cmd.ref||null;
  if(!ref&&cmd.kind!=null)ref={kind:+cmd.kind,idx:cmd.idx!=null?+cmd.idx:0,side:cmd.side||''};
  if(cmd.action==='identify'){
    const focused=umAct({clicks:1,ref:ref});
    if(window.__umMoreText)window.__umMoreText('fiche');
    return {action:'identify',kind:focused.kind,idx:focused.idx,sys:SYS.id};
  }
  if(clicks>=2){
    const top=!!cmd.top,onC4=!!cmd.onC4;
    window.__umLastPair={ref:ref&&{kind:ref.kind,idx:ref.idx,side:ref.side||''},top:top,onC4:onC4,was:ACTWAS};
    if(top||(ref&&ref.kind===4&&!ref.side)){climbC4();return {action:'layer',kind:4,sys:SYS.id}}
    if(!ref)return {action:'none',sys:SYS.id};
    /* v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 12): two clicks on a Class 1 move it to its place in the open roster / portfolio
       window; where no such window takes it (__umPlace answers null), two clicks keep their meaning (dive, focus). */
    if(ref.kind===1&&!ref.side&&typeof window.__umPlace==='function'){let pr=null;try{pr=window.__umPlace(ref.idx)}catch(er){pr=null}
      if(pr)return {action:'place',kind:1,idx:ref.idx,sys:SYS.id,result:pr}}
    if(ref.side){switchSys(ref.side);return {action:'plunge',id:ref.side,kind:ref.kind,sys:SYS.id}}
    if(ref.kind===2){const id=class2Floor(ref.idx);if(id){switchSys(id);return {action:'plunge',id:id,kind:2,idx:ref.idx,sys:SYS.id}}}
    if(ref.kind===1){const id=TK[ref.idx]&&TK[ref.idx].floor;if(id){switchSys(id);return {action:'plunge',id:id,kind:1,idx:ref.idx,sys:SYS.id}}}
    if(ref.kind===1&&ACT.has(ref.idx)&&ACTWAS&&ACTWAS.idx===ref.idx&&ACTWAS.was){ACT.delete(ref.idx);netUI();dirty=true;return {action:'release',kind:1,idx:ref.idx,sys:SYS.id}}
    if(onC4&&ref.kind===3&&SYS.id!=='world'){climbC4();return {action:'layer',kind:3,sys:SYS.id}}
    select(ref);
    if(ref.kind===4)enterPlan();else if(ref.kind===1||ref.kind===2)observedFull(ref);
    return {action:'focus',kind:ref.kind,idx:ref.idx,sys:SYS.id};
  }
  if(cmd.toggle){
    const target=ref&&ref.kind!=null?ref:{kind:4,idx:0};
    /* v22.11 (Éric, voix, 26 déc. 2026, ~15 h 24) : un seul clic plonge / sélectionne et ne désengage JAMAIS ; seul le double-clic remonte d'un pas */
    if(pickHas(target))focusSel(target);else togglePick(target);
    const on=pickHas(target);
    if(target.kind===1){if(on)ACT.add(target.idx);else ACT.delete(target.idx);netUI()}
    if(on&&(target.kind===1||target.kind===2))observedFull(target);
    if(target.kind===2)observeC2(target.idx);
    if(target.kind===3){observeC3(target.idx);observedFull(target);if(target.idx===1||target.idx===3)lambdaOpen(target.idx)} /* v21.48: the control object's population in the right panel; v21.50: a λ opens B */
    return {action:'focus',kind:target.kind,idx:target.idx==null?0:target.idx,sys:SYS.id};
  }
  if(!ref||ref.kind===4){select({kind:4,idx:0});return {action:'focus',kind:4,sys:SYS.id}}
  select(ref);
  if(ref.kind===2)observeC2(ref.idx);
  if(ref.kind===3){observeC3(ref.idx);if(!cmd.list)observedFull(ref);if(ref.idx===1||ref.idx===3)lambdaOpen(ref.idx)} /* v21.48; v21.50: a λ opens B */
  if((ref.kind===1||ref.kind===2)&&!cmd.list)observedFull(ref); /* v21.27: a click in the panel list keeps the panels (Éric, 29 Nov 23 h 40) */
  if(ref.kind===1){ACT.add(ref.idx);netUI()}
  return {action:'focus',kind:ref.kind,idx:ref.idx,sys:SYS.id};
}
window.__umAct=function(cmd){const out=umAct(cmd);window.__umLastAct=out;return out};
function ascendOrEnter(e){
  const H=(FIRST&&performance.now()-FIRST.t<800)?FIRST:hitInfo(e);FIRST=null;
  window.__umAct({clicks:2,ref:H.ref,top:H.top,onC4:H.onC4});
}
let tapMark=null,ACTWAS=null;
renderer.domElement.addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!downAt)return;const moved=Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1]);downAt=null;
  if(moved>(e.pointerType==='touch'?14:5))return;
  const fresh0=!tapMark||e.timeStamp-tapMark.t>520;
  if(fresh0)FIRST=hitInfo(e);
  const ref=fresh0?FIRST.ref:pickAt(e);
  /* v20.81: one click only focuses. The second click is the same dispatcher as a panel double-click. */
  if(fresh0){
    if(ref&&ref.kind===1)ACTWAS={idx:ref.idx,was:ACT.has(ref.idx)};
    const hit=FIRST.top&&!(ref&&(ref.kind===1||ref.kind===2))?{kind:4,idx:0}:ref;
    window.__umAct({clicks:1,ref:hit||null,top:FIRST.top,toggle:!!hit});
    if(hit&&hit===ref&&!ref.side&&(ref.kind===1||ref.kind===2||ref.kind===3)){if((ref.kind===1||ref.kind===2)&&!pickHas(ref))unpinCard(); /* v21.92: re-click destacks and unfreezes */else pinCard(ref,e.clientX,e.clientY)}else unpinCard(); /* v21.66: a click pins the card; a click on nothing unpins */
  }
  const now=e.timeStamp,prev=tapMark;tapMark={t:now,x:e.clientX,y:e.clientY,type:e.pointerType||'mouse'};
  if(!prev||prev.type!==tapMark.type||now-prev.t<40||now-prev.t>520)return;
  if(Math.hypot(e.clientX-prev.x,e.clientY-prev.y)>28)return;
  lastTouchNav=performance.now();ascendOrEnter(e);
});
/* A finger double-tap never becomes a dblclick: the orbit handler cancels the touch. Mouse keeps dblclick. */
renderer.domElement.addEventListener('dblclick',e=>{if(lastTouchNav&&performance.now()-lastTouchNav<700)return;ascendOrEnter(e)});
function boxMembers(z,d){const m=[];for(let i=0;i<N1;i++){const j=i*F+d;if(memberOf(j)===z)m.push(i)}return m} /* v21.50: a set λ holds what it caught */
/* The leading object carries its information inside itself: its symbol always; when chosen, a short card. Ghosts carry none. */
let CARD=null;
function infoCard(lines,col){
  const c=document.createElement('canvas'),g=c.getContext('2d'),fs=lines.map((t,i)=>i?28:52),font=i=>`${i?400:500} ${fs[i]}px "IBM Plex Mono", ui-monospace, monospace`;
  let w=0;lines.forEach((t,i)=>{g.font=font(i);w=Math.max(w,g.measureText(t).width)});
  c.width=Math.ceil(w)+40;c.height=Math.ceil(fs.reduce((a,b)=>a+b*1.28,0))+26;
  g.fillStyle='rgba(5,8,13,.82)';g.beginPath();if(g.roundRect)g.roundRect(0,0,c.width,c.height,20);else g.rect(0,0,c.width,c.height);g.fill();
  let y=14;g.textBaseline='top';lines.forEach((t,i)=>{g.font=font(i);g.fillStyle=i?'#cfe0f0':col;g.fillText(t,20,y);y+=fs[i]*1.28});
  const tx=new THREE.CanvasTexture(c);tx.minFilter=THREE.LinearFilter;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,depthTest:false}));sp.renderOrder=11;sp.userData.asp=c.width/c.height;return sp;
}
function setCard(ref){
  if(CARD){CARD.o.root.remove(CARD.sp);CARD.o.card=null;try{CARD.sp.material.map.dispose();CARD.sp.material.dispose()}catch(e){}CARD=null}
  if(!ref||(ref.kind!==1&&ref.kind!==2))return;
  const o=(ref.kind===1?O1:O2)[ref.idx];let lines,col;
  if(ref.kind===1&&HK){const r=hkCardLines(ref.idx);lines=r[0];col=r[1]}
  else if(ref.kind===1&&GC){const t=TK[ref.idx];col='#a6dcff';lines=[t.s,t.a,t.g.join(' · ')]}
  else if(ref.kind===1){const t=TK[ref.idx],j=ref.idx*F+S.T1;col=secCol(t.sec);
    lines=[t.s,t.ind,PRES[j]?DATA.dates[S.T1]+' · '+fmt('lprice',LN.lprice[j])+' · '+(LN.ytd[j]>=0?'+':'')+(LN.ytd[j]*100).toFixed(1)+' %':t.sec]}
  else if(CARDS[ref.idx].ty==='cardw'){const c=CARDS[ref.idx],w=c.cardw,pc=x=>(x*100).toFixed(1).replace('.',',')+' %';col=w.side==='+'?'#5fd690':'#ff6b6b';
    lines=[w.tag+' · '+w.target,'Classe 2 · cardinal · '+pc(w.share)+' du poids',c.members.length+' membres · '+pc(c.members.length/w.N)+' du nombre']} /* v21.89 */
  else{const c=CARDS[ref.idx];col=c.ty==='mine'?'#ffd54a':'#a6dcff';lines=[c.ty==='mine'?'★':c.name,'Classe 2 · '+CTYPE[c.ty].label.toLowerCase(),c.members.length+' membres']} /* v21.63.4: the star, not the name, in the galaxy */
  const sp=infoCard(lines,col),wv=1.9*o.R;sp.scale.set(wv,wv/sp.userData.asp,1);o.root.add(sp);o.card=sp;CARD={o,sp};
  if(o.label)o.label.visible=false;
}
function pk(ref){return ref.kind+':'+(ref.idx==null?0:ref.idx)}
function pickHas(ref){return !!(ref&&ref.kind!=null&&S.pickSet&&S.pickSet.has(pk(ref)))}
function pickAdd(ref){if(ref&&ref.kind!=null&&!ref.side)S.pickSet.add(pk(ref))}
function pickDel(ref){if(ref&&ref.kind!=null)S.pickSet.delete(pk(ref))}
function focusSel(ref){
  const prev=CARD&&CARD.o;S.sel=ref;setCard(ref);HL.mode='rel';HL.key='';
  if(prev&&prev.label&&prev.kind===2)prev.label.visible=S.layers.labels;
  buildTrail();if(S.ghost&&N1>150){buildReplicas();THR.d=-1}updThrSel();renderFiche();drawGauss();dirty=true;
  if(window.__umPickSync)window.__umPickSync();
}
function select(ref){if(ref&&ref.kind!=null&&!ref.side)pickAdd(ref);focusSel(ref)}
function markAct(ref,on){if(!ref||ref.kind!==1)return;if(on)ACT.add(ref.idx);else ACT.delete(ref.idx)}
function restFocus(){
  const rest=[...S.pickSet];
  if(!rest.length)focusSel(null);
  else{const p=rest[rest.length-1].split(':');focusSel({kind:+p[0],idx:+p[1]})}
}
function setPick(ref,on){
  if(!ref||ref.kind==null)return;
  on=!!on;
  if(pickHas(ref)===on)return;
  if(on)pickAdd(ref);else pickDel(ref);
  markAct(ref,on);
  if(on)focusSel(ref);
  else if(S.sel&&pk(S.sel)===pk(ref))restFocus();
  else{dirty=true;if(window.__umPickSync)window.__umPickSync()}
  if(ref.kind===1)netUI();
}
function togglePick(ref){setPick(ref,!pickHas(ref))}
function setMany(refs,on){
  if(!refs||!refs.length)return;
  on=!!on;
  let changed=false;
  refs.forEach(r=>{if(!r||r.kind==null||pickHas(r)===on)return;if(on)pickAdd(r);else pickDel(r);markAct(r,on);changed=true});
  if(!changed)return;
  if(on)focusSel(refs[refs.length-1]);
  else if(!S.sel||!pickHas(S.sel))restFocus();
  else{dirty=true;if(window.__umPickSync)window.__umPickSync()}
  netUI();
}
function gCur(){return S.T0+S.prog*(S.T1-S.T0)}
function curD(){return S.ghost?Math.round(gCur()):(S.prog<.5?S.T0:S.T1)}
/* v21.38: Class 2 weighted values table (column systems whose c2 carry agg {t0:{…}, t1:{…}}) */
function aggBlock(c){
  const a0=c.agg.t0||{},a1=c.agg.t1||{},ks=Object.keys(Object.assign({},a0,a1)).filter(k=>LINEINFO[k]);
  if(!ks.length)return '';
  const f=(k,v)=>Number.isFinite(v)?fmt(k,v):'—';
  const FCM=window.UM_FARE_CHANGE&&window.UM_FARE_CHANGE.mode?window.UM_FARE_CHANGE.mode():'pct'; /* v21.39 (Éric, voice, 4 Dec 2026): the fare change in % (default) or in $, chosen on the Voyage floor */
  const dl=(k)=>{const x=a0[k],y=a1[k];if(!Number.isFinite(x)||!Number.isFinite(y)||!x)return '';const r=100*(y-x)/x,col='color:'+(r>0?'#f08a7a':r<0?'#7fd19a':'#9aa3b8');
    if(FCM==='usd'&&(k==='fare_pax'||k==='fare_mile'))return ' <span style="'+col+'">('+(y-x>0?'+':'')+fmt(k,y-x)+' $)</span>';
    return ' <span style="'+col+'">('+(r>0?'+':'')+r.toFixed(1).replace('.',',')+' %)</span>'};
  const placed=[0,1,2].map(k=>eff(k)).filter(k=>ks.includes(k)),tl=(n,x)=>String(x).indexOf(n)===0?String(x):n+' · '+x,tk0=tl('T₀',DATA.dates[0]),tk1=tl('T₁',DATA.dates[1]);
  return `<h2 style="margin-top:10px">Ratio pondéré de la Classe 2 <span>la valeur de l'ensemble, pas la moyenne des membres</span></h2>
    <table style="width:100%;border-collapse:collapse;font-size:12.5px"><tr><th style="text-align:left"></th><th style="text-align:right">${esc(tk0)}</th><th style="text-align:right">${esc(tk1)}</th></tr>${ks.map(k=>`<tr><td>${esc(LINEINFO[k].label)}</td><td style="text-align:right">${f(k,a0[k])}</td><td style="text-align:right">${f(k,a1[k])}${dl(k)}</td></tr>`).join('')}</table>
    <p class="note">${placed.length?'Placée dans l\'espace par ce ratio sur '+placed.map(k=>esc(LINEINFO[k].label.split(' (')[0])).join(', ')+' ; les autres attributs restent le collapse de ses membres.':'Les axes actuels ne portent pas ces valeurs : la Classe 2 reste le collapse de ses membres.'}</p>`;
}
function vals(ref,d){
  if(ref.kind===1){const j=ref.idx*F+d;return PRES[j]?Array.from(V.subarray(j*10,j*10+10)):null}
  if(ref.kind===2){const q=ref.idx*F+d;return CP[q]?Array.from(CV.subarray(q*10,q*10+10)):null}
  return null;
}
function tipHTML(ref){
  const d=curD();
  if(ref.side)return `<div class="t">${esc(ref.label)}</div><div class="k">Classe 4 · à côté de Finance · hors de la galaxie</div><div class="k" style="margin-top:4px">${esc(ref.note||'')}</div>`;
  if(ref.kind===5)return `<div class="t">Z0 · moyenne de tout</div><div class="k">placeholder : moyennes · fil linéaire de Z0(T₀) à Z0(T₁)</div><div class="k" style="margin-top:5px">Z0(T₀) <b>${z0txt(Z0A)}</b> · ${Z0N[0]} points<br>Z0(T₁) <b>${z0txt(Z0B)}</b> · ${Z0N[1]} points</div><div class="k" style="margin-top:4px">dérive |Δ| <b>${Math.hypot(Z0B[0]-Z0A[0],Z0B[1]-Z0A[1],Z0B[2]-Z0A[2]).toFixed(5)}</b> · ancre des vecteurs de la Classe 4 vivante</div>`;
  if(ref.kind===4){
    const o0=zoneCounts(S.open,S.T0),o1=zoneCounts(S.open,S.T1);
    return `<div class="t">Classe 4 · objet central</div><div class="k">${esc(SYS.name)} · ancre de la chambre en [0, 0, 0] · dans le microcosme, progression Z0 transposée</div><div class="k" style="margin-top:4px">dérive de Z0 |Δ| <b>${Math.hypot(Z0B[0]-Z0A[0],Z0B[1]-Z0A[1],Z0B[2]-Z0A[2]).toFixed(5)}</b> · ${C4N[0]} → ${C4N[1]} ${UN} · microcosme contenu (gain ${MCG.sens.toFixed(3)})</div>
    <div class="k" style="margin-top:5px">Z-ZERO(T₀) ${DATA.dates[S.T0]} <b>${f8(ZZ[S.T0])}</b><br>Z-ZERO(T₁) ${DATA.dates[S.T1]} <b>${f8(ZZ[S.T1])}</b><br>ΔZ <b>${(ZZ[S.T1]-ZZ[S.T0]>=0?'+':'')+f8(ZZ[S.T1]-ZZ[S.T0])}</b></div>
    <div class="k" style="margin-top:5px">${esc(ATTR[S.open].name)} · T₀ ${[4,3,2,1,0].map(z=>ZN[z]+' '+o0[z]).join(' ')}<br>${esc(ATTR[S.open].name)} · T₁ ${[4,3,2,1,0].map(z=>ZN[z]+' '+o1[z]).join(' ')}</div>`;
  }
  if(ref.kind===3){const z=ref.idx,c=boxMembers(z,d).length;
    if(!C3ON[z])return `<div class="t">Classe 3 · piège ${C3SYM[z]} · non activé</div><div class="k">Champ ${ZN[z]} · (X, Y, Z) = ${c3xyz(z)}</div><div class="k" style="margin-top:4px">Prêt à être conditionné pour recevoir sa cible. Champ ouvert : ${c} ${UN} y passent sans être contenus (${HK?'saison':GC?'prise':'séance du'} ${DATA.dates[d]}).</div>`;
    if(z===1||z===3){const tr=trapOn(z),tc=tr?trapCaught(z):null;return `<div class="t">Classe 3 · piège ${C3SYM[z]}</div><div class="k">${esc(ZNL[z])} · ${C3ROLE[z]}</div><div class="k" style="margin-top:4px">${tr?`Piège ${C3SYM[z]} armé : ${tc[0]} contenus à T₀, ${tc[1]} à T₁ — présents dans le piège, exclus de la renormalisation ; ${C3SYM[z]} compte pour un élément de la renormalisation.`:`Classe 3 · λ non armé · frontière médiane du champ ${ZN[z]} en (X, Y, Z) = ${c3xyz(z)} · vide · compte pour un élément de la renormalisation. Placeholder [INCOMPLET] : réglez ses deux bornes avec B sur X, Y et Z pour l’armer.`}</div>`} /* v21.50 */
    return `<div class="t">Classe 3 · conteneur ${C3SYM[z]}</div><div class="k">${esc(ZNL[z])} · ${C3ROLE[z]} · piège fixe actif en (X, Y, Z) = ${c3xyz(z)}</div><div class="k" style="margin-top:4px">${c} ${UN} contenus ${(HK||GC)?'en':'à la séance du'} ${DATA.dates[d]}</div>${(()=>{const v=c3v(z,1)||c3v(z,0);return v?`<div class="k" style="margin-top:4px">manifeste à T₁ : ${esc(ATTR[3].levels[zoneOf(v[3])])} · ${esc(ATTR[5].levels[zoneOf(v[5])])} · rotation ${esc(ATTR[7].levels[zoneOf(v[7])])}</div>`:''})()}`}
  const v0=vals(ref,S.T0),v1=vals(ref,S.T1);
  const ti=ref.kind===1&&S.ghost&&S.thr?thrInfo(ref.idx):null;
  const head=ref.kind===1?`<div class="t">${esc(TK[ref.idx].s)}</div><div class="k">Classe 1 · ${HK?hkTipLine(ref.idx):GC?esc(TK[ref.idx].a)+' · '+esc(TK[ref.idx].g.join(', ')):esc(TK[ref.idx].sec)+' · '+esc(TK[ref.idx].cty)}</div>`+(S.ghost?ghostTip(ref.idx,d):'')+(ti?`<div class="k" style="margin-top:4px">lancer ${ti.h} séances : ${ti.act?'habileté <b>'+pct(1-ti.e/Math.max(1e-9,ti.e0))+'</b> contre l\'immobile':'point lancé, réel pas encore connu'}</div>`:'')
    :`<div class="t">${esc(CARDS[ref.idx].name)}</div><div class="k">Classe 2 · cardinal ${esc(CTYPE[CARDS[ref.idx].ty].label.toLowerCase())} · ${CN[ref.idx*F+d]} membres</div>`;
  if(!v0&&!v1)return head+`<div class="k" style="margin-top:4px">Hors du champ aux deux prises.</div>`;
  const zs=v=>v?v.map(zoneOf):null,a=zs(v0),b=zs(v1),L=b||a,arw=k=>(a?ZN[a[k]]:'·')+' → '+(b?ZN[b[k]]:'·');
  const dv=(v,d)=>v?TAU*(1+v.slice(0,9).reduce((x,y)=>x+y,0)/9)-ZZ[d]:null,e0=dv(v0,S.T0),e1=dv(v1,S.T1),rel=(e0!=null&&e1!=null)?e1-e0:null;
  return head+`<div class="k" style="margin-top:5px">T₀ → T₁ · X ${arw(0)} · Y ${arw(1)} · Z ${arw(2)}<br>à T₁ : ${esc(ATTR[3].levels[L[3]])} · ${esc(ATTR[5].levels[L[5]])} · ${esc(ATTR[9].levels[L[9]])}<br>${rel!=null?`mouvement relatif <b>${(rel>=0?'+':'')+rel.toFixed(5)}</b> · ${rel>=0?'gagne':'perd'} contre son système`:'présent à une seule prise'}</div>`;
}

function ghostTip(i,d){const j=i*F+d,t=TK[i];if(!PRES[j]||!(RVOL[j]>0))return '';
  return `<div class="k" style="margin-top:4px"><span style="color:${secCol(t.sec)}">●</span> séance du ${DATA.dates[d]} · volume ${qty(t.v[d-t.o])} titres · ×${RVOL[j].toFixed(2)} sa médiane · horloge ${esc((GCLKL[S.gclk]||'').toLowerCase())} : ${(CLK[S.gclk]||RVOL)[j].toFixed(2).replace('.',',')} fantôme(s) sur ce pas</div>`}
/* Camera moves */
let tween=null;
function flyTo(p,t,ms){tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:p.clone(),t1:t.clone(),s:performance.now(),ms:ms||700}}
function enterFocus(ref){
  S.focus=ref;S.plan=false;const o=(ref.kind===1?O1:O2)[ref.idx];const p=o.root.position.clone();
  const out=new THREE.Vector3(p.x,0,p.z).normalize();const dist=ref.kind===1?1.3:2.1;
  flyTo(p.clone().add(out.multiplyScalar(dist)).add(new THREE.Vector3(0,dist*.55,0)),p);
  banner('Mode Focus · '+(ref.kind===1?TK[ref.idx].s:CARDS[ref.idx].name)+' · la caméra suit l\'objet');dirty=true;
}
/* 28 nov 00:02 : l'objet observé occupe la vue pleine déjà définie par .noL et .noR. Pas de nouveau bouton. */
function observeC2(idx){
  const n=idx==null||idx<0?null:idx|0;
  if(n!=null)S.obsC3=null; /* v21.48: one observed object at a time in the right panel */
  if(S.obsC2===n)return;
  S.obsC2=n;dirty=true;
  if(window.__umObsSync)window.__umObsSync();
}
/* v21.48 (YB1 for Éric, 7 Dec 2026, 17 h 20): a click on a control object (α, λ⁻/φ⁻, Σ, λ⁺/φ⁺, Ω) lists its population in the right
   panel, with the same buttons as a Class 2. The population is what the container holds at T₁: the Class 1 objects present at T₁
   whose X, Y, Z fall in its box (boxOf, the same rule as containers()). Every universe. */
function observeC3(z){
  const n=z==null||z<0||z>4?null:z|0;
  if(n!=null)S.obsC2=null;
  S.obsC3=n;dirty=true;moveSync();
  if(window.__umObsSync)window.__umObsSync();
}
function c3Pop(z,take){
  const d=take===0?S.T0:S.T1,out=[];
  if(z==null||z<0||z>4||!C3ON[z])return out;
  for(let i=0;i<N1;i++){const j=i*F+d;if(NZ(i))continue;if(memberOf(j)===z)out.push(i)} /* v21.50: memberOf */
  return out;
}
/* v21.50 (Éric, voice, 7 Dec 2026, 20 h 47): « when we do a review I want to see objects enter or exit one of the controls — the
   head, the belly, the tail, or the λ ». Entered: held at T₁, not at T₀. Exited: held at T₀, not at T₁. Listed in the right panel;
   in the scene, while a control object is observed, an entering object's edges take that control's colour, an exiting one's red. */
function c3Move(z){const a=new Set(c3Pop(z,0)),bl=c3Pop(z,1),b=new Set(bl);return {entered:bl.filter(i=>!a.has(i)),exited:[...a].filter(i=>!b.has(i))}}
var MOVE=null,MOVEOUT=new THREE.Color('#ff6b6b');
function moveSync(){MOVE=null;const z=S.obsC3;if(z==null)return;const m=c3Move(z);MOVE=new Map();m.entered.forEach(i=>MOVE.set(i,1));m.exited.forEach(i=>MOVE.set(i,-1));MOVE.col=new THREE.Color(ZCOL[z])}
window.__umObserveC3=observeC3;
window.__umObservedC3=function(){return S.obsC3};
window.__umC3Pop=function(z,take){const zz=z==null?S.obsC3:z;if(zz==null)return null;const m=c3Pop(zz,take);
  const mv=c3Move(zz),nm=i=>({idx:i,name:TK[i].s}),lam=zz===1||zz===3;
  return {z:zz,sym:C3SYM[zz],name:ZNL[zz],on:!!C3ON[zz],take:take===0?'T₀':'T₁',date:DATA.dates[take===0?S.T0:S.T1],members:m.map(nm),
   entered:mv.entered.map(nm),exited:mv.exited.map(nm),dates:[DATA.dates[S.T0],DATA.dates[S.T1]],
   trap:lam?{on:trapOn(zz),axes:[0,1,2].map(k=>{const b=trapAxis(zz,k);return b?{lo:b.lo,hi:b.hi,txt:fmt(eff(k),b.lo)+' → '+fmt(eff(k),b.hi)}:null})}:null}};
window.__umObserveC2=observeC2;
window.__umObservedC2=function(){return S.obsC2};
function observedFull(ref){
  if(ref.kind!==3)enterFocus(ref);
  const app=document.querySelector('.app'); if(!app)return;
  /* v21.48 (Éric, voice, 7 Dec 2026, 17 h 22): a click on a Class 2 (or a control object) shows its constituents in the right panel,
     as buttons that lead straight to them; the right panel stays open for it. A Class 1 keeps the full view (v21.27). */
  const vue=!!(window.__umVue&&window.__umVue.on&&window.__umVue.on()); /* in the Vue pleine nothing comes back by itself (v21.44, v21.45) */
  const keepR=(ref.kind===1||ref.kind===2||ref.kind===3)&&!vue; /* v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 13): one click on an object opens its information window (Fiche, right panel); it stays open */
  /* v21.48 (Éric, voice, 7 Dec 2026, 20 h 01): « panels have to be hideable and we click on them when we want to dispose of them »:
     a Class 2 or control-object click no longer hides the left panel; the person hides it with its own button ([). */
  if(!keepR) app.classList.add('noL'); app.classList.toggle('noR',!keepR);
  const bL=$('tgL'), bR=$('tgR');
  if(bL) bL.setAttribute('aria-pressed',app.classList.contains('noL')?'false':'true');
  if(bR) bR.setAttribute('aria-pressed',keepR?'true':'false');
}
function enterPlan(){S.focus=null;S.plan=true;flyTo(new THREE.Vector3(0,10.5,.01),new THREE.Vector3(0,0,0));banner('Mode Plan · cadran vu d\'en haut, midi en haut')}
function exitModes(){S.focus=null;S.plan=false;$('banner').style.display='none';flyTo(HOME.p.clone(),HOME.t.clone());dirty=true}
function banner(t){$('bannerTxt').textContent=t;$('banner').style.display='flex'}
$('bannerExit').addEventListener('click',exitModes);
addEventListener('keydown',e=>{const typing=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName);if(!typing&&(e.key==='+'||e.key==='=')){e.preventDefault();stepVol(1)}if(!typing&&(e.key==='-'||e.key==='_')){e.preventDefault();stepVol(-1)}if(!typing&&(e.key==='f'||e.key==='F')&&!e.metaKey&&!e.ctrlKey){e.preventDefault();setGhost()}if(e.key==='Escape'&&(S.focus||S.plan))exitModes();if(e.key===' '&&e.target===document.body){e.preventDefault();$('play').click()}});

/* ---------------- Fiche (reading card) ---------------- */
const fiche=$('fiche');
function statusBlock(){
  return `<ul class="status">${HK?hkStatus():''}
  <li><span class="st v">VERIFIED</span>τ = √(φ² + 5) = ${TAU.toFixed(10)} ; τ² − φ = ${(TAU*TAU-PHI).toFixed(10)}</li>
  <li><span class="st g">GOVERNANCE</span>Lecture en deux prises : T₀ et T₁, chacune un état constitué complet, jointes par une seule transition cycloïdale par axe (G-1, G-3), sans les séances intermédiaires.</li>
  <li><span class="st g">GOVERNANCE</span>Conteneurs actifs : α en (+1, +1, +1), la tête du serpent, en haut, à l'intérieur, à 11 h 59 ; Ω en (−1, −1, −1), la queue, en bas, à l'extérieur, à 12 h 01 ; Σ en (0, 0, 0), le ventre, à 6 h. Z : +1 à l'intérieur, −1 à l'extérieur. Chaque conteneur actif manifeste les attributs physiques et angulaires du collapse de ses contenus. Les objets de Classe 1 sont solides. Volume : les positions restent fixes ; seuls les maillages des objets et des fantômes grossissent ou rétrécissent autour de leur point. Le facteur multiplie la taille du canon et de la hiérarchie. Espacement selon le canon des tailles : 0,1 · 0,2 · 0,3 · 0,4, grille calibrée pour 1 234 objets, aucun chevauchement. Pièges λ⁻ (champ φ⁻, entre Ω et Σ) et λ⁺ (champ φ⁺, entre Σ et α) actifs, un λ par champ, même appartenance que α, Σ et Ω. D'autres λ peuvent s'ajouter au champ. +1 à 11 h 59, −1 à 12 h 01. Quatre classes ; cinq zones, quatre bornes 20 / 40 / 60 / 80, fixées à l'ouverture de la session ; chaîne H → V → T par prise ; saturation = 10ᵉ résultat, le collapse (G-4 ; nom fixé par Éric le 6 nov.) ; tout cardinal est Classe 2 (G-5).</li>
  <li><span class="st g">GOVERNANCE</span>Ordre fixe des dix attributs (Éric, 6 nov.) : X, Y, Z ; forme, étirement-écrasement, couleur ; avant-arrière, rotation, centre-extérieur (les trois moments triangulaires, sur X, Y, Z) ; saturation. Chaque case porte son icône : sept icônes Fleur de vie (UM Investor Deck v11, diapo 10) et trois dessins d'Éric (étirement-écrasement, avant-arrière, centre-extérieur), tels quels.</li>
  <li><span class="st g">GOVERNANCE</span>Objet central (Éric, 10 nov., 22 h 51 et 23 h 17 ; YB1 v20.21, « in the core, everywhere ») : la Classe 4 est un seul objet. Sa position dans l'espace n'est pas établie : il se tient dans son espace réservé, le centre creux de la chambre (rayon &lt; 1, où aucun objet de Classe 1, 2 ou 3 ne va), et ne fait que réagir. Son corps manifeste le collapse des attributs physiques et angulaires de tout le système, sur le même ensemble que Z0 (un seul ensemble, une seule moyenne). Il n'a pas d'enveloppe : ce corps est l'objet central, quatre fois la taille d'un objet de Classe 1, dessiné par-dessus tout (Éric, 11 nov., 5 h 32) ; il porte Z-ZERO. Le système est contenu dans sa borne ; les objets de Classe 2 y portent leur propre jeu de tensions. Les vecteurs or partent de Z0(τ), la moyenne de tout (marqueur or sur le fil), pas de lui. Rien ne le chevauche. Un seul chemin dans le cœur du moteur : toutes les ancres et tous les étages futurs le portent. Rév. 23.18 (Éric, 15 nov.) : dans son microcosme, la Classe 4 occupe désormais une place, le collapse du choc micro − macro ; dans la chambre extérieure, elle garde son espace réservé.</li>
  <li><span class="st g">GOVERNANCE</span>Vue d'ouverture (Éric, 11 nov., 13 h 38) : seulement les objets et l'environnement, aucune ligne entre les objets. Vecteurs depuis Z0(τ), traînées des cardinaux, liens club ↔ club, traînée du transfert (LNH) et diagonale Ω–Σ–α attendent dans Couches ; les liens de la chaîne n'apparaissent qu'au choix d'un objet (v21.63.4 : retirés, sur ordre d'Éric ; la surbrillance montre la relation). Tous les liens de la page restent.</li>
  <li><span class="st g">GOVERNANCE</span>Panneaux déplaçables ou effaçables (Éric, 11 nov., 15 h 14) : rien ne doit cacher le moteur. La fenêtre gaussienne, seul panneau posé sur la chambre, se déplace par sa barre de titre (double clic : retour près de son icône) et s'efface par × ou Échap. La fiche s'efface par son ×, par Fiche ◨ ou la touche ] ; la colonne d'icônes par ◧ Attributs ou [ ; Vue pleine (\) efface les deux. Le HUB ne fait que relier le moteur réel ; chaque nouvel étage du HUB devient un nouvel objet du moteur.</li>
  <li><span class="st g">GOVERNANCE</span>Société · Musique (rév. 23.16, ancre #music ; Éric, 11 nov. : « as we build the hub, it's just gonna be another new object in the engine ») : le fichier Spotify 2021 de Gary Kivenko devient un système de Classe 4 du moteur, même squelette que la LNH. Un seul instantané (T₀ = T₁) : aucun mouvement, dérive [INCOMPLET]. Classe 1 montrée : 10 titres les plus populaires par genre (PROPOSED) ; Classe 2 : genres, tonalités, modes, contenu, mesures ; poids égal.</li>
  <li><span class="st g">GOVERNANCE</span>Z-ZERO relatif (Éric, 15 nov. 2026, vocal) : la référence est le point d'entrée du drill-down. Ouvert depuis World, tout se lit par rapport à World ; ouvert depuis Europe, Europe devient le zéro. Un système ouvert seul garde son propre Z-ZERO. La lecture du haut vers le bas ne vaut que si la même mesure court partout : sinon le sous-système se lit seul. La lecture relative est un ratio, Z-ZERO de l'élément lu avec la mesure du point d'entrée / Z-ZERO du point d'entrée, et les seuils la règlent. Le Z-ZERO absolu du système ne change pas.</li>
  <li><span class="st g">GOVERNANCE</span>Microcosme (Éric, 15 nov. 2026, vocal ; rév. 23.18) : le microcosme porte la lecture relative, la chambre extérieure la lecture absolue ; côte à côte, elles montrent les tensions et servent au réglage. Chaque élément du microcosme manifeste ses dix attributs. La Classe 4 y occupe une place : le collapse du choc entre les deux systèmes, micro et macro. À l'ouverture : seulement des objets, aucune ligne, toutes les classes jusqu'à la Classe 1 (le fil Z0 devient une couche à allumer).</li>
  <li><span class="st p">PROPOSED</span>Lecture de la règle (rév. 23.18) : l'élément est lu avec les lignes et les seuils à cinq zones publiés par le point d'entrée ; le choc est, attribut par attribut, micro − macro sur l'ensemble de Z0 (Classe 1 présente ; Classe 2 et Classe 3 selon les cases de Z0), moyenné et borné à ±1 ; la Classe 4 du microcosme se place en Σ + ce choc et en prend les dix attributs (sans choc : un cube vert, droit, immobile, en Σ). Microcosme : rayon 1 → 3 ramené à 0,50 → 0,74, hauteur × 0,3, tailles × 0,24, jamais de chevauchement. Lignes Fourier d'un point d'entrée : recalculées sur les axes lus avec sa mesure.</li>
  <li><span class="st g">GOVERNANCE</span>Confinement du microcosme (rév. 23.19) : le mouvement de l'objet central — fil Z0, dérive, choc micro − macro, espacement — reste dans le volume intérieur de son microcosme. Ce qui dépasserait est repris par un seul gain, lisse, sur tout le déplacement (et sur la taille seulement si le corps est plus grand que le volume). Rien ne sort dans la chambre. Le fantôme de trajectoire est une couche (« Classe 4 · fantôme de trajectoire ») : passé fidèle et très effacé, lancer vers l'avant (Fantôme ou Fourier) doux puis plus ferme, caché quand aucune trajectoire ne s'applique. L'objet central reste premier ; le fil Z0 n'est pas couvert.</li>
  <li><span class="st g">GOVERNANCE</span>Progression Z0 transposée (rév. 23.20) : dans le microcosme, l'objet central parcourt le fil Z0 replié de T₀ à T₁. Sa position relative change avec la séquence, en même temps que la forme, la couleur, l'étirement-écrasement et les angles. L'ancre de la chambre reste en [0, 0, 0]. Le gain lisse garde le corps à l'intérieur de la paroi (0,74). Le fantôme de trajectoire suit cette position vivante.</li>
  <li><span class="st o">OPEN</span>Espace provisoire (Éric, 10 nov., 23 h 20) : c'est du microcosme qu'on projettera un espace provisoire. La règle de projection n'est pas encore donnée ; rien n'est projeté.</li>
  <li><span class="st g">GOVERNANCE</span>Canon Z0 (Éric, 5 nov.) : Z0 est la moyenne de tout, calculée comme un seul ensemble (Classe 1 ; Classe 2 des niveaux actifs si la case est cochée ; conteneurs de Classe 3 actifs si la case est cochée). Fil Z0 linéaire de Z0(T₀) à Z0(T₁) ; chaque objet, chaque fantôme = fil + écart, et l'écart suit la demi-arche cycloïdale axe par axe : montée c(t) = (πt − sin πt)/π, descente 1 − c(1 − t), axe inchangé immobile. Les couleurs suivent la même règle, canal par canal. Pousser et tirer : cocher ou décocher recalcule aussitôt le fil, les positions, les fantômes et les lancers.</li>
  <li><span class="st g">GOVERNANCE</span>Axe de rotation des formes (Éric) : par les sommets, jamais par les faces. Dodécaèdre α de sommet à sommet opposé ; merkaba Ω de pointe à pointe ; tétraèdre φ⁺ sommet en haut, il roule sur sa base ; octaèdre φ⁻ de sommet à sommet ; cube Σ, seule exception, posé à plat sur une face. Survol exact : un objet de Classe 1 répond d'abord, même à l'intérieur d'une Classe 2.</li>
  <li><span class="st g">GOVERNANCE</span>Fantômes réels (Éric, 9 nov.) : un fantôme est une copie de l'objet, avec sa forme, sa couleur, sa saturation, son étirement et ses inclinaisons à ce point du trajet, à la taille du canon. Le volume règle la densité de leur présence le long de la ligne, jamais leur taille. Les fantômes ne portent ni symbole ni information : seul l'objet de tête les porte. Les fantômes lancés sont creux. « Volume au contact » écarte l'environnement jusqu'à ce que, au plus serré, deux fantômes d'une traîne se touchent bord à bord.</li>
  <li><span class="st g">GOVERNANCE</span>Volume du fantôme (spécification Grok, 9 nov.) : un cadran distinct du Volume du système, jamais fusionné ; il règle ensemble la densité de l'écho (plus de fantômes par pas médian, même règle) et sa clarté, globalement et pour chaque titre (fiche). Gradient : l'objet de tête est le plus lumineux, la lumière décroît jusqu'à l'origine, la marque la plus faible encore visible ; c'est le contrôle intégré de la transposition Z0. Icônes révision 2 (jeu préféré d'Éric) : cases 5, 7 et 9 redessinées dans le style Fleur de vie.</li>
  <li><span class="st g">GOVERNANCE</span>Information dans l'objet (règle commune 1, 6 nov.) : chaque objet de Classe 1 porte son symbole en lui ; chaque objet de Classe 2 porte son nom en lui ; l'objet choisi montre en lui sa fiche courte. Même structure pour tout système lu : pour la LNH, la photo du joueur et sa courte description iront dans l'objet. Interface (Éric, 9 nov.) : un clic sur une icône ouvre, dans le même panneau, le choix de l'analyse et les bornes de sa gaussienne ; chaque panneau latéral se masque et revient (touches [ et ]).</li>
  <li><span class="st p">PROPOSED</span>Formes opératoires : écartement minimal des positions affichées (rayons additionnés × 1,06 ; les cardinaux bougent huit fois moins que les titres ; les valeurs des fiches restent celles des données) ; collapse des conteneurs pondéré par la valeur échangée ; bornes calculées sur l'union des deux prises ; D₄ local = τ·(1 + v), soit la diagonale du cuboïde φd × √2d × √3d ; V = moyenne des neuf ; T = moyenne sur tous les points ; Fourier court 5 séances, long 63 ; cardinaux pondérés par la valeur échangée ; conteneur d'un titre = zone de sa projection sur la diagonale ; λ⁻ et λ⁺ posés à ∓0,4 ; échelles de couleur, d'étirement, de rotation et d'inclinaison.</li>
  <li><span class="st g">GOVERNANCE</span>Fantôme v19 (5 nov., Éric, de vive voix), règle universelle : le fantôme va du point de départ (T₀) au point d'arrivée (l'objet à la séance courante). La colonne choisie, le volume d'abord, règle seulement la fréquence d'apparition entre les deux : un fantôme à chaque pas égal de sa grandeur cumulée, et non à chaque séance. Elle ne touche jamais la taille ni l'intensité : tous les fantômes ont la même taille. Deux fantômes ne se chevauchent jamais. La distance entre fantômes exprime l'ampleur du changement ; les grands espaces aux extrêmes sont voulus, l'espace est un attribut de sens. La règle vaut pour chaque colonne.</li>
  <li><span class="st g">GOVERNANCE</span>Bornes de la règle (Éric) : au plus serré du système, les fantômes se touchent bord à bord (×1) ; au plus large, l'écart est le plus long atteint dans le système. Tout tient dans tout avec les mêmes bornes ; ce qui ne répond pas à la règle est nommé hors règle, et c'est une anomalie à lire, pas à corriger.</li>
  <li><span class="st p">PROPOSED</span>Pas de l'horloge = une médiane du titre sur la fenêtre [T₀ du titre, T₁] (médiane standard : moyenne des deux valeurs centrales quand leur nombre est pair ; recalculée quand T₀ ou T₁ bouge ; |rendement du jour| = |rendement log|, comme la volatilité 20 séances, et une séance plate compte dans sa médiane ; un volume nul est une absence et n'y compte pas ; alignée sur le prototype v19 de Grok, note du 5 nov., 20 h 15) (volume du jour ÷ volume médian du titre ; idem pour la valeur échangée, le |rendement du jour| et la volatilité 20 séances) ; « séance » sert de témoin. Le pas de la séance d+1 règle les fantômes du trajet d → d+1, posés en ligne droite dans l'espace des attributs. Diamètre commun = plus courte distance entre deux fantômes d'une même traîne, dans tout le système, hors paroi ; un fantôme posé sur la paroi (au-delà des bornes 0,5 % / 99,5 %) est hors règle : il est dessiné creux, compté, et ne règle pas la règle ; le Volume (F3) dilate l'espacement et le diamètre ensemble. Les copies sont à la taille du canon ; tant que le Volume ne les écarte pas, elles peuvent se chevaucher au plus serré : c'est le Volume au contact qui rétablit le bord à bord. Couleur = secteur. Mémoire : toute la période par défaut (5, 20 ou 63 séances en option). Couche « Fantôme · lignes de trajectoire » : traînées des cardinaux et chemin du titre choisi. En mode Fantôme, Fourier est calculé à chaque séance ; l'espacement des prises ne s'applique pas.</li>
  <li><span class="st o">OPEN</span>Chevauchements entre traînes de titres différents : la règle est appliquée à l'intérieur de chaque traîne ; deux titres au même état se superposent et ce n'est pas corrigé. Placement : Grok pose les titres sur le plan rendement cumulé × volatilité ; ici, la chambre toroïdale ajoute la valeur échangée sur 20 séances en profondeur.</li>
  <li><span class="st p">PROPOSED</span>Lancer devant l'objet réel (rév. 22) : depuis la séance sous le curseur, chaque titre lance h fantômes (5, 10 ou 20), même taille, un par pas médian (l'horloge future, inconnue, compte un pas par séance), sur la demi-arche cycloïdale. Les objets de Classe 2 portent le poids : déplacement lancé = moyenne pondérée des déplacements de ses cardinaux des niveaux actifs (secteur, pays, industrie) sur les h séances précédentes ; poids = valeur échangée du cardinal, ou égal. Précision : quand la séance d + h existe, point lancé contre point réel et contre l'immobile ; habileté = 1 − erreur ÷ erreur de l'immobile. C'est ici que l'âme (ESTHER, Esmeralda, CLAVIS) se branchera : l'écart entre fantômes lancés et fantômes passés est leur terrain.</li>
  <li><span class="st o">OPEN</span>Appariement montée/descente : tranché par Éric le 31 déc. 2026 — un gain part vite et arrive doucement, une perte part lentement et s'écrase (13 sept., END GAME G-3) ; le moteur suit ce sens. Icônes X et Y : posées selon les définitions d'Éric (X la diagonale, Y la verticale), alors que les fichiers « case 01 » et « case 02 » de Grok sont dans l'ordre inverse : à confirmer.</li>
  <li><span class="st o">OPEN</span>Pouvoir discriminant au-delà des coordonnées brutes ; seuil d'émergence des Poppers ; source du résidu GEP de 99 % ; pont avec l'âme (CLAVIS) non branché.</li></ul>`;
}
function attrRows(v0,v1,raw0,raw1,ks){
  const sg=x=>(x>=0?'+':'')+x.toFixed(5);
  return ATTR.map((A,k)=>{
    if(ks&&!ks.includes(k))return '';
    const z0=v0?zoneOf(v0[k]):null,z1=v1?zoneOf(v1[k]):null,zl=z1!=null?z1:z0;
    const c0=v0?TAU*(1+v0[k])-ZZ[S.T0]:null,c1=v1?TAU*(1+v1[k])-ZZ[S.T1]:null;
    const chip=z=>z==null?'<span class="z" style="background:var(--line-2);color:var(--muted)">·</span>':`<span class="z" style="background:${ZCOL[z]}">${ZN[z]}</span>`;
    const rawTxt=(raw0||raw1)?`${raw0?esc(raw0(k)):'—'} → ${raw1?esc(raw1(k)):'—'}`:'collapse des membres';
    return `<div class="row"><span class="a"><img class="ico" src="${ICO[k]}" alt="${k+1}">${esc(A.name)} · <span style="color:var(--muted)">${esc(A.levels[zl])}</span></span><span class="zz">${chip(z0)}<i>→</i>${chip(z1)}</span>
    <span class="n">${esc(LINEINFO[eff(k)].label)} : ${rawTxt} · v ${v0?sgn(v0[k]):'—'} → ${v1?sgn(v1[k]):'—'} · D₄ − Z-ZERO ${c0!=null?sg(c0):'—'} → ${c1!=null?sg(c1):'—'}${c0!=null&&c1!=null?' · relatif '+sg(c1-c0):''}</span></div>`;
  }).join('');
}
/* v21.63 — Fiche lines (YB1 → Claude, 10 Dec 2026, 11 h 20: the wage lines were in the analysis list but not on the country Fiche).
   On every column floor (Santé, Villes, Art, Sport, Voyage), the Class 1 Fiche lists every line of the floor that is not on one of the
   ten attributes, T₀ → T₁, as given. An empty cell stays empty and is said [INCOMPLET]; nothing is imputed. Geometry unchanged. */
function ficheLines(j0,j1){
  if(!GC||!DATA.lines)return '';
  const on={};for(let k=0;k<ATTR.length;k++)on[eff(k)]=1;
  const L=DATA.lines.filter(l=>!on[l.id]&&LN[l.id]);if(!L.length)return '';
  const cell=(id,j,p)=>p&&Number.isFinite(LN[id][j])?esc(fmt(id,LN[id][j])):'<span class="fl-gap">[INCOMPLET]</span>';
  let gaps=0;
  const rows=L.map(l=>{const a=PRES[j0]&&Number.isFinite(LN[l.id][j0]),b=PRES[j1]&&Number.isFinite(LN[l.id][j1]);if(!a&&!b)gaps++;
    return `<div class="row fl${!a&&!b?' fl-empty':''}"><span class="n">${esc(l.label)} : ${cell(l.id,j0,PRES[j0])} → ${cell(l.id,j1,PRES[j1])}</span></div>`}).join('');
  return `<details class="flines" open><summary><h2 style="display:inline;margin:0">Lignes de Fiche <span>${L.length} hors des axes${gaps?' · '+gaps+' vides [INCOMPLET]':''}</span></h2></summary><div class="rows">${rows}</div></details>`;
}
(function(){const st=document.createElement('style');st.textContent='#fiche details.flines{margin-top:12px}#fiche details.flines>summary{cursor:pointer;list-style:none}#fiche .row.fl .n{white-space:normal}#fiche .fl-gap{color:#e8c872}#fiche .row.fl-empty{opacity:.62}';document.head.appendChild(st)})();
function curveTxt(v0,v1){
  if(!v0||!v1)return 'Présent à une seule prise : il entre ou sort du champ pendant la transition.';
  const ax=['X','Y','Z'].map((n,a)=>{const d=v1[a]-v0[a];return {n,s:d>0?1:d<0?-1:0}});
  const t=ax.map(o=>o.n+' '+(o.s>0?'monte, c(t)':o.s<0?'descend, 1 − c(1 − t)':'immobile')).join(' · ');
  const straight=ax.every(o=>o.s===ax[0].s&&o.s!==0);
  return 'Courbe F, une par axe, lue contre le fil Z0 : '+t+(straight?'. Trajectoire droite : les trois axes suivent la même courbe, signal d\'anomalie (13 sept.).':'.');
}
function drawSpark(series,cuts,label){
  const c=$('spark');if(!c)return;const g=c.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;
  c.width=W*dpr;c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
  const fin=series.filter(Number.isFinite);if(!fin.length)return;
  let lo=Math.min(...fin,...(cuts||[])),hi=Math.max(...fin,...(cuts||[]));if(hi===lo)hi=lo+1;
  const X=d=>2+d/(F-1)*(W-4),Y=y=>H-4-(y-lo)/(hi-lo)*(H-14);
  (cuts||[]).forEach((c0,z)=>{g.strokeStyle=ZCOL[z+1]+'66';g.beginPath();g.moveTo(0,Y(c0));g.lineTo(W,Y(c0));g.stroke()});
  g.strokeStyle='#a6dcff';g.lineWidth=1.3;g.beginPath();let st=false;
  series.forEach((y,d)=>{if(!Number.isFinite(y)){st=false;return}st?g.lineTo(X(d),Y(y)):g.moveTo(X(d),Y(y));st=true});g.stroke();
  [[S.T0,'T₀'],[S.T1,'T₁'],[curD(),'']].forEach(([d,t])=>{g.strokeStyle=t?'#5c6a82':'#ffffff';g.beginPath();g.moveTo(X(d),8);g.lineTo(X(d),H);g.stroke();if(t){g.fillStyle='#8b98ad';g.font='9px "IBM Plex Mono", monospace';g.fillText(t,X(d)+2,9)}});
  g.fillStyle='#5c6a82';g.font='9px "IBM Plex Mono", monospace';g.textAlign='right';g.fillText(label,W-2,9);
}
/* Rev. 23.10: the central object holds its reserved space, the hollow centre. Nothing is projected there yet (Éric, 10 Nov., 23 h 20). */
function c4Place(){
  return `<dl class="kv"><dt>Place</dt><dd>espace réservé · centre creux de la chambre (rayon &lt; 1)</dd>
    <dt>Position dans l'espace</dt><dd>non établie · ancre de la chambre en [0, 0, 0]</dd>
    <dt>Microcosme</dt><dd>lecture relative 23.18 conservée · position relative vivante sur la progression Z0 transposée (T₀ → T₁, rév. 23.20) · gain ${MCG.sens.toFixed(3)} · paroi ${MCG.wall.toFixed(2)} · fantôme synchronisé · projection d'un espace provisoire : pas encore</dd></dl>
    <p class="note"><span class="st g">GOVERNANCE</span>Éric, 15 nov. : le microcosme et la couche extérieure forment le gabarit pour comparer les deux lectures, tracer les tensions et ajuster le réglage. <span class="st o">OPEN</span>La projection d'un espace provisoire depuis le microcosme (Éric, 10 nov.) n'a toujours pas de règle.</p>`;
}
function c4Block(){
  const D=[0,1,2].map(a=>Z0B[a]-Z0A[a]),mod=Math.hypot(D[0],D[1],D[2]),sg=x=>(x>=0?'+':'')+x.toFixed(5);
  const dir=mod>0?'('+D.map(x=>(x>=0?'+':'')+(x/mod).toFixed(3)).join(', ')+')':'0 · aucune dérive';
  const z=(ti,k)=>C4N[ti]?ATTR[k].levels[zoneOf(C4V[ti*10+k])]:'—';
  return `<h2 style="margin-top:12px">Objet central · Classe 4 vivante · dérive-comme-signal <span>${C4N[0]} → ${C4N[1]} ${UN}</span></h2>
    <dl class="kv"><dt>Dérive de Z0 · Δ (X, Y, Z)</dt><dd>(${D.map(sg).join(', ')})</dd><dt>Module</dt><dd class="big">${mod.toFixed(5)}</dd><dt>Direction</dt><dd>${dir}</dd>
    <dt>Ensemble de Z0 · Classe ${['1',S.layers.z0c2?'2':'',S.layers.z0c3?'3':''].filter(Boolean).join(' + ')}</dt><dd>${Z0N[0]} → ${Z0N[1]}</dd>
    <dt>Centre-extérieur (distance moyenne à Z0)</dt><dd>${Number.isFinite(C4CE[0])?C4CE[0].toFixed(4):'—'} → ${Number.isFinite(C4CE[1])?C4CE[1].toFixed(4):'—'}</dd></dl>
    <table class="zt">${ATTR.map((A,k)=>`<tr><td><img class="ico" src="${ICO[k]}" alt="${k+1}"> ${esc(A.name)}</td><td>${esc(z(0,k))} → ${esc(z(1,k))}</td></tr>`).join('')}</table>
    <p class="note">L'objet central est la Classe 4 elle-même. Sa position dans l'espace n'est pas établie (Éric, 10 nov., 23 h 17) : il se tient dans son espace réservé, au centre creux de la chambre, et ne fait que réagir. Son corps manifeste le collapse des attributs physiques et angulaires de tout le système à chaque prise — forme, étirement-écrasement, couleur, avant-arrière, rotation, centre-extérieur, avec la saturation — sur le même ensemble que Z0 (un seul ensemble, une seule moyenne). Il passe de T₀ à T₁ par la demi-arche cycloïdale. Pas d'enveloppe autour de lui : ce corps est l'objet central, quatre fois la taille d'un objet de Classe 1, dessiné par-dessus tout. X, Y, Z effondrés sont Z0 lui-même : ils se lisent ici, ils ne placent pas l'objet. Les vecteurs or partent de Z0(τ), la moyenne de tout (marqueur or sur le fil), vers chaque objet rendu (couche « vecteurs depuis Z0(τ) »).</p>
    ${c4Place()}`;
}
function zoneBand(v,z,thr){const e=[-1,-.6,-.2,.2,.6,1];if(z===0)return v<e[1]+thr;if(z===4)return v>=e[4]-thr;return v>=e[z]-thr&&v<e[z+1]+thr}
function axesNow(i){const p0=PRES[i*F+S.T0],p1=PRES[i*F+S.T1];if(!p0&&!p1)return null;const A=(i*F+(p0?S.T0:S.T1))*10,B=(i*F+(p1?S.T1:S.T0))*10,u=S.prog;return [0,1,2].map(k=>CY(V[A+k],V[B+k],u))}
function zoneListHTML(z){
  const thr=S.zoneThr||(S.zoneThr={0:0,1:0,2:0});
  const rows=[];
  for(let i=0;i<N1;i++){const ax=axesNow(i);if(!ax)continue;if(!zoneBand(ax[0],z,+thr[0]||0)||!zoneBand(ax[1],z,+thr[1]||0)||!zoneBand(ax[2],z,+thr[2]||0))continue;rows.push({i,name:TK[i].s,w:wOf(i*F+(PRES[i*F+S.T1]?S.T1:S.T0)),ax})}
  rows.sort((a,b)=>b.w-a.w);
  const gap=rows.length<3?' <span class="um-gap-badge" style="display:inline-block;background:#e0533f;color:#fff;font:700 10px/1.2 system-ui,sans-serif;padding:1px 5px;border-radius:3px">LACUNE / GAP</span>':'';
  const defs='α +1 · Σ 0 · Ω −1 · λ⁺ entre 0 et +1 · λ⁻ entre −1 et 0';
  const sl=(ax,lab)=>`<label style="display:flex;gap:6px;align-items:center;margin:2px 0">${lab} <input data-zthr="${ax}" type="range" min="-0.35" max="0.35" step="0.01" value="${(+thr[ax]||0).toFixed(2)}" aria-label="Seuil ${lab}"></label>`;
  return `<p class="note"><b>${esc(ZNL[z])}</b> · ${defs}. Seuils sur X, Y, Z déjà normalisés par les bornes gaussiennes (S.cut, 20/40/60/80), au T du curseur. <button type="button" id="zone-close">Fermer</button></p>
    <div>${sl(0,'X')}${sl(1,'Y')}${sl(2,'Z')}</div>
    <h2 style="margin-top:10px">Contenu <span id="zone-n">${rows.length}</span>${gap}</h2>
    ${rows.length>20?'<input id="zone-q" type="search" placeholder="Filtrer" aria-label="Filtrer le contenu" style="width:100%;margin:4px 0">':''}
    <div class="members" id="zone-members">${rows.map(r=>`<button type="button" data-zmem="${r.i}">${esc(r.name)} <em>Classe 1</em> <em>${r.ax.map(x=>x.toFixed(2)).join(' ')}</em></button>`).join('')}</div>`;
}
/* v21.94: Universal structured diagnostics for all non-Hockey universes (Finance, NFL, MLB, Football, Art, Santé, Voyage) */
function univDiag4(k,migr){
  let n0=0,n1=0,nb=0,s0=0,s1=0;
  const deltas=[];
  for(let i=0;i<N1;i++){
    const a=i*F+S.T0,b=i*F+S.T1,p0=!!PRES[a],p1=!!PRES[b];
    if(p0){n0++;const x=V[a*10+k];if(Number.isFinite(x))s0+=x;}
    if(p1){n1++;const y=V[b*10+k];if(Number.isFinite(y))s1+=y;}
    if(p0&&p1){nb++;const x=V[a*10+k],y=V[b*10+k];if(Number.isFinite(x)&&Number.isFinite(y))deltas.push([i,y-x,x,y]);}
  }
  const cov=N1?((100*nb/N1).toFixed(1)):'0.0';
  const m0=n0?(s0/n0):NaN,m1=n1?(s1/n1):NaN,dm=(Number.isFinite(m0)&&Number.isFinite(m1))?(m1-m0):NaN;
  deltas.sort((u,v)=>v[1]-u[1]);
  const up=deltas.slice(0,3),dn=deltas.slice(-3).reverse();
  const chip=r=>'<button class="chip" type="button" data-sel="1:'+r[0]+'"><span>'+esc(TK[r[0]].s)+'</span><em>'+(r[1]>=0?'+':'')+r[1].toFixed(2)+'</em></button>';
  return '<h2 style="margin-top:12px">Diagnostics T₀ → T₁ <span>'+esc(ATTR[k].name)+'</span></h2>'
  +'<dl class="kv"><dt>Couverture T₀ ∩ T₁</dt><dd>'+nb+' / '+N1+' ('+cov+' %)</dd>'
  +'<dt>Effectifs T₀ → T₁</dt><dd>'+n0+' → '+n1+' '+esc(UN)+'</dd>'
  +'<dt>Classes 2 actives</dt><dd>'+CARDS.length+' ('+Object.keys(CTYPE).length+' familles)</dd>'
  +'<dt>Migration de zone</dt><dd>'+migr+' / '+nb+' ('+(nb?(100*migr/nb).toFixed(1):'0.0')+' %)</dd>'
  +'<dt>Moyenne '+esc(ATTR[k].name)+'</dt><dd>'+(Number.isFinite(m0)?m0.toFixed(3):'—')+' → '+(Number.isFinite(m1)?m1.toFixed(3):'—')+(Number.isFinite(dm)?' ('+(dm>=0?'+':'')+dm.toFixed(3)+')':'')+'</dd></dl>'
  +(up.length?'<div class="chain" style="margin-top:4px">'+up.map(chip).join('')+dn.filter(x=>!up.includes(x)).map(chip).join('')+'</div>':'');
}
function univDiag2(ci,k){
  const c=CARDS[ci]; if(!c) return '';
  let n0=0,n1=0,nb=0;
  const vals1=[];
  for(const i of c.members){
    const a=i*F+S.T0,b=i*F+S.T1,p0=!!PRES[a],p1=!!PRES[b];
    if(p0)n0++; if(p1){n1++;const y=V[b*10+k];if(Number.isFinite(y))vals1.push([i,y]);}
    if(p0&&p1)nb++;
  }
  vals1.sort((u,v)=>v[1]-u[1]);
  const med=vals1.length?vals1[vals1.length>>1][1]:NaN;
  const mn=vals1.length?vals1[vals1.length-1][1]:NaN,mx=vals1.length?vals1[0][1]:NaN;
  const cov=c.members.length?((100*n1/c.members.length).toFixed(1)):'0.0';
  const top=vals1.slice(0,3),bot=vals1.slice(-3).reverse();
  const chip=r=>'<button class="chip" type="button" data-sel="1:'+r[0]+'"><span>'+esc(TK[r[0]].s)+'</span><em>'+r[1].toFixed(2)+'</em></button>';
  return '<h2 style="margin-top:10px">Diagnostics · '+esc(CTYPE[c.ty]?CTYPE[c.ty].label:'Classe 2')+' <span>'+esc(ATTR[k].name)+'</span></h2>'
  +'<dl class="kv"><dt>Membres présents (T₀ → T₁)</dt><dd>'+n0+' → '+n1+' / '+c.members.length+' ('+cov+' %)</dd>'
  +'<dt>Communs T₀ ∩ T₁</dt><dd>'+nb+'</dd>'
  +'<dt>Médiane T₁ ('+esc(ATTR[k].name)+')</dt><dd>'+(Number.isFinite(med)?med.toFixed(3):'—')+'</dd>'
  +'<dt>Étendue [min · max]</dt><dd>'+(Number.isFinite(mn)?mn.toFixed(2)+' · '+mx.toFixed(2):'—')+'</dd></dl>'
  +(top.length?'<div class="chain" style="margin-top:4px">'+top.map(chip).join('')+bot.filter(x=>!top.includes(x)).map(chip).join('')+'</div>':'');
}
function renderFiche(){
  const s=S.sel||{kind:4},d=curD(),k=S.open,id=eff(k);
  if(s.side){
    fiche.innerHTML=`<div class="cls">Classe 4 · à côté de Finance</div><h3>${esc(s.label)}</h3><div class="meta">${esc(s.note||'')}</div><p class="note">Hors de la galaxie finance : ni agrégat, ni zone, ni dérive de Finance. Double-clic pour entrer. La Classe 4 de cet étage remonte à Finance.</p>`;
    return;
  }
  let h='';
  if(s.kind===5){
    h=`<div class="cls">Z0 · moyenne de tout · placeholder</div><h3>Fil Z0</h3>
    <div class="meta">Un seul ensemble, une seule valeur par prise. Le vrai Z0, produit d'un triple effondrement, n'est pas calculable aujourd'hui. Z0 n'est pas Z-ZERO (sortie scalaire de la chaîne H → V → T), ni la place de l'objet central de Classe 4 : sa position dans l'espace n'est pas établie (Éric, 10 nov., 23 h 17). Z0(τ) est l'ancre des vecteurs or ; Z-ZERO est la valeur que porte l'objet central.</div>
    <dl class="kv"><dt>Z0(T₀) · ${DATA.dates[S.T0]}</dt><dd>${z0txt(Z0A)}</dd><dt>Z0(T₁) · ${DATA.dates[S.T1]}</dt><dd>${z0txt(Z0B)}</dd>
    <dt>Ensemble</dt><dd>${Z0N[0]} → ${Z0N[1]} points</dd><dt>Classe 2</dt><dd>${S.layers.z0c2?'comptée · niveaux '+CTYS.filter(t=>S.layers[t]).map(t=>CTYPE[t].label.toLowerCase()).join(', '):'non comptée'}</dd><dt>Classe 3</dt><dd>${S.layers.z0c3?'comptée (conteneurs actifs habités)':'non comptée'}</dd></dl>
    <p class="note">Pousser et tirer : dans Couches, « Z0 compte la Classe 2 », « Z0 compte la Classe 3 » et les niveaux de Classe 2 changent l'ensemble. Le fil, les positions, les fantômes et les lancers se recalculent aussitôt. Le fil est droit en coordonnées (X, Y, Z) ; dans la chambre toroïdale, il se courbe avec le cadran.</p>`;
  } else if(s.kind===4){
    const o0=zoneCounts(k,S.T0),o1=zoneCounts(k,S.T1);
    const M=[0,1,2,3,4].map(()=>[0,0,0,0,0]);let migr=0;
    for(let i=0;i<N1;i++){const a=i*F+S.T0,b=i*F+S.T1;if(PRES[a]&&PRES[b]){const za=zoneOf(V[a*10+k]),zb=zoneOf(V[b*10+k]);M[za][zb]++;if(za!==zb)migr++}}
    const mx=Math.max(1,...M.flat());
    h=`<div class="cls">Classe 4 · système contenu et borné</div><h3>${esc(SYS.name)}</h3>${SPORTPH.length?`<p class="note">Visibles : ${esc((SYS.visibleSports||[]).join(' · '))}. Placeholders [INCOMPLET], sans donnée : ${esc(SPORTPH.map(p=>p.name).join(' · '))}.</p>`:''}${SYS.empty?`<p class="note" style="color:#e8c872">[INCOMPLET] ${esc(SYS.name)} est vide : aucun étage ni donnée pour l'instant, rien n'est inventé. Deux clics sur l'objet central ramènent à l'accueil du HUB.</p>`:''}
    <div class="meta">${HK?hkMeta4():GC?`${N1} ${UN} · `+Object.keys(CTYPE).map(ty=>CARDS.filter(c=>c.ty===ty).length+' '+CTYPE[ty].plural).join(' · '):`${N1} titres · ${CARDS.filter(c=>c.ty==='sec').length} secteurs · ${CARDS.filter(c=>c.ty==='cty').length} pays · ${CARDS.filter(c=>c.ty==='ind').length} industries`} · 5 conteneurs actifs (Ω, λ⁻, Σ, λ⁺, α) · singularité au centre du système</div>
    <dl class="kv"><dt>Z-ZERO(T₀) · ${DATA.dates[S.T0]}</dt><dd>${f8(ZZ[S.T0])}</dd><dt>Z-ZERO(T₁) · ${DATA.dates[S.T1]}</dt><dd>${f8(ZZ[S.T1])}</dd>
    <dt>ΔZ</dt><dd class="big">${(ZZ[S.T1]-ZZ[S.T0]>=0?'+':'')+f8(ZZ[S.T1]-ZZ[S.T0])}</dd></dl>
    ${relBlock()}
    <dl class="kv"><dt>Z0(T₀) · fil</dt><dd>${z0txt(Z0A)}</dd><dt>Z0(T₁) · fil</dt><dd>${z0txt(Z0B)}</dd></dl>
    <p class="note">singularité : au centre exact du système, un point sombre à liseré clair, où l'on plonge vers l'infini. Le fantôme de l'objet central est le fantôme court : 5 copies par défaut (0 à 10), sur 22,5 % du parcours, derrière T₁ le long de la courbe. Les marques T₀ et T₁ restent. L'objet central se tient dans son espace réservé, au centre creux de la chambre ; sa position dans l'espace n'est pas établie. Il porte Z-ZERO, sortie scalaire de la chaîne. Le fil Z0 (or pointillé, marqueur or à l'instant) est le repère des mouvements et l'ancre des vecteurs : trois choses distinctes. Pousser et tirer : dans Couches, « Z0 compte la Classe 2 », « Z0 compte la Classe 3 » et les niveaux de Classe 2 changent l'ensemble ; le corps de l'objet central, le fil, les positions, les fantômes et les lancers se recalculent aussitôt.</p>
    ${c4Block()}
    ${S.ghost&&S.thr?thrBlock4():''}${HK?hkBlock4():univDiag4(k,migr)}
    <h2 style="margin-top:12px">Bibliothèque de Classe 4 <span>${esc(SYS.silo)} · ${LIB.filter(x=>x.data&&x.silo===SYS.silo).length} / ${LIB.filter(x=>x.silo===SYS.silo).length}</span></h2>
    <div class="chain">${LIB.filter(x=>x.silo===SYS.silo).map(x=>`<button class="chip" type="button" data-sys="${x.id}" ${x.data?'':'disabled'}><span>${esc(x.name)}</span><em>${x.id===SYS.id?'affiché':x.data?'chargé · ouvrir':'en attente de YB1'}</em></button>`).join('')}</div>
    <h2 style="margin-top:12px">Migration T₀ → T₁ <span>${esc(ATTR[k].name)}</span></h2>
    <table class="mig"><tr><th>T₀╲T₁</th>${[0,1,2,3,4].map(z=>`<th style="color:${ZCOL[z]}">${ZN[z]}</th>`).join('')}<th>T₀</th></tr>
    ${[0,1,2,3,4].map(a=>`<tr><th style="color:${ZCOL[a]}">${ZN[a]}</th>${[0,1,2,3,4].map(b=>`<td style="background:${a===b?'#14202f':'rgba(166,220,255,'+(M[a][b]/mx*.35).toFixed(2)+')'}">${M[a][b]||''}</td>`).join('')}<td>${o0[a]}</td></tr>`).join('')}
    <tr><th>T₁</th>${o1.map(x=>`<td>${x}</td>`).join('')}<td></td></tr></table>
    <p class="note">${migr} ${UN} changent de zone. Vers les pôles : volée de corneilles ; retour vers les champs φ : murmuration. Aucun Popper n'est déclaré tant que son seuil reste OPEN.</p>
    <h2 style="margin-top:12px">Relevé de lecture</h2>
    <p class="note">${S.session?`Session ouverte le ${S.session.ouverte.replace('T',' ').slice(0,16)} UTC, mode ${S.session.mode}. Bornes fixées pour les dix attributs.`:'Aucune session ouverte : les bornes restent déplaçables. Ouvrez la session pour les fixer et créer le relevé.'} ${S.records.length} relevé(s) dans cette visite.</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button id="copyState" type="button">Copier l'état pour l'âme (JSON)</button></div>
    <div id="dumpBox"></div>
    <h2 style="margin-top:12px">Statuts</h2>${statusBlock()}`;
  } else if(s.kind===3){
    const z=s.idx,rows=ATTR.map((A,kk)=>`<div class="row"><span class="a"><img class="ico" src="${ICO[kk]}" alt="${kk+1}">${esc(A.name)}</span><span class="z" style="background:${ZCOL[z]}">${zoneCounts(kk,S.T0)[z]} → ${zoneCounts(kk,S.T1)[z]}</span></div>`).join('');
    const mem=boxMembers(z,S.T1);
    h=(C3ON[z]?`<div class="cls">Classe 3 · conteneur fixe actif</div><h3>${esc(ZNL[z])}</h3><div class="meta">${C3ROLE[z]} · piège fixe en (X, Y, Z) = ${c3xyz(z)} · rayon 0,3 · T₀ ${DATA.dates[S.T0]} → T₁ ${DATA.dates[S.T1]}</div>
      <h2 style="margin-top:10px">Manifeste le collapse de ses contenus <span>${C3N[z*2]} → ${C3N[z*2+1]} ${UN}</span></h2>
      <p class="note">Forme, étirement-écrasement, couleur, avant-arrière, rotation et centre-extérieur du conteneur : collapse des ${UN} qu'il contient à chaque prise, ${HK?'pondéré par les matchs joués':GC?'à poids égal':'pondéré par la valeur échangée'} comme pour les cardinaux.</p>
      <div class="rows">${attrRows(c3v(z,0),c3v(z,1),null,null,[3,4,5,6,7,8])}</div>`
      :`<div class="cls">Classe 3 · piège <span style="text-transform:none">λ</span> · non activé</div><h3>${C3SYM[z]} · champ ${ZN[z]}</h3><div class="meta">En attente en (X, Y, Z) = ${c3xyz(z)} · rayon 0,3 · T₀ ${DATA.dates[S.T0]} → T₁ ${DATA.dates[S.T1]}</div><p class="note">Prêt à être conditionné pour recevoir sa cible. L'activation est un acte humain : tant qu'il n'est pas activé, le champ ${ZN[z]} reste ouvert et les ${UN} qui y passent ne sont pas contenus.</p>`)+`
    <p class="note">Nombre de ${UN} dans la zone ${ZN[z]}, attribut par attribut, de T₀ à T₁ :</p><div class="rows">${rows}</div>
    ${zoneListHTML(z)}`;
  } else if(s.kind===1&&HK){
    h=hkFiche1(s);
  } else if(s.kind===1&&GC){
    const t=TK[s.idx],j0=s.idx*F+S.T0,j1=s.idx*F+S.T1,v0=vals(s,S.T0),v1=vals(s,S.T1);
    const vz=v1||v0,z0=vz?boxOf(vz[0],vz[1],vz[2]):2;
    h=`<div class="cls">Classe 1 · point de données</div><h3>${esc(t.s)}</h3><div class="meta">${esc(t.a)}${t.al?' · '+esc(t.al):''} · ${esc(DATA.dates[S.T1])}</div>
    <div class="chain">${t.c2.map(ci=>`<button class="chip" type="button" data-sel="2:${ci}"><span>${esc(CARDS[ci].name)}</span><em>Classe 2 · ${esc(CTYPE[CARDS[ci].ty].label.toLowerCase())}</em></button>`).join('')}
      <button class="chip" type="button" data-sel="3:${z0}"><span style="color:${ZCOL[z0]}">${C3ON[z0]?esc(ZNL[z0]):'champ '+ZN[z0]+' ouvert · '+C3SYM[z0]+' non activé'}</span><em>${C3ON[z0]?'Classe 3 · conteneur':'Classe 3 · aucun'}</em></button>
      <button class="chip" type="button" data-sel="4:0"><span>${esc(SYS.name)}</span><em>Classe 4 · système</em></button></div>`;
    if((SYS.id==='travel-us'||SYS.id==='travel-us-fares')&&window.UM_TRAVEL_FARECARD){const fc=window.UM_TRAVEL_FARECARD.card(t.s),k=h.indexOf('<div class="chain">');h=k>=0?h.slice(0,k)+fc+h.slice(k):h+fc} /* v21.38 (Éric, voice, 4 Dec 2026): the common denominators first */
    if(SYS.id==='travel-us'&&window.UM_TRAVEL_DAYS)h+=window.UM_TRAVEL_DAYS.card(t.s); /* v21.34 (Éric, 3 Dec 2026): flight days on the airport's fiche */
    if(!v0&&!v1)h+=`<p class="note">Hors du champ.</p>`;
    else{const r0=PRES[j0]?k2=>fmt(eff(k2),LN[eff(k2)][j0]):null,r1=PRES[j1]?k2=>fmt(eff(k2),LN[eff(k2)][j1]):null;
      h+=`<dl class="kv"><dt>D₄ vertical (÷ 9)</dt><dd>${PRES[j1]?f8(VI[j1]):'—'}</dd><dt>Contre Z-ZERO</dt><dd class="big">${PRES[j1]?((VI[j1]-ZZ[S.T1]>=0?'+':'')+(VI[j1]-ZZ[S.T1]).toFixed(8)):'—'}</dd></dl>
      <p class="note">${GCSNAP?'Un seul instantané : T₀ = T₁, aucun mouvement.':'Deux prises : '+esc(String(DATA.dates[S.T0]).indexOf('T₀')===0?DATA.dates[S.T0]:'T₀ '+DATA.dates[S.T0])+' → '+esc(String(DATA.dates[S.T1]).indexOf('T₁')===0?DATA.dates[S.T1]:'T₁ '+DATA.dates[S.T1])+'.'} ${SYS.id==='travel-us'?'IATA':String(SYS.id).indexOf('travel')===0?'Marché':'Identifiant Spotify'} ${esc(t.id)}.</p><div class="rows">${attrRows(v0,v1,r0,r1)}</div>`}
    h+=ficheLines(j0,j1); /* v21.63 (YB1 → Claude, 10 Dec 2026, 11 h 20; Éric, 8 Dec: every modification applies everywhere): every line of the floor not on an axis, on the Fiche */
  } else if(s.kind===1){
    const t=TK[s.idx],j0=s.idx*F+S.T0,j1=s.idx*F+S.T1,v0=vals(s,S.T0),v1=vals(s,S.T1);
    const cs=['sec','cty','ind'].map(ty=>cardOf(s.idx,ty));
    const vz=v1||v0,z0=vz?boxOf(vz[0],vz[1],vz[2]):2;
    h=`<div class="cls">Classe 1 · point de données</div><h3>${esc(t.s)}</h3><div class="meta">${esc(t.ind)} · T₀ ${DATA.dates[S.T0]} → T₁ ${DATA.dates[S.T1]}${t.o>0?' · coté depuis le '+DATA.dates[t.o]:''}</div>
    <div class="chain">
      <button class="chip" type="button" data-sel="2:${cs[0]}"><span>${esc(t.sec)}</span><em>Classe 2 · secteur</em></button>
      <button class="chip" type="button" data-sel="2:${cs[1]}"><span>${esc(t.cty)}</span><em>Classe 2 · pays</em></button>
      <button class="chip" type="button" data-sel="2:${cs[2]}"><span>${esc(t.ind)}</span><em>Classe 2 · industrie</em></button>
      <button class="chip" type="button" data-sel="3:${z0}"><span style="color:${ZCOL[z0]}">${C3ON[z0]?esc(ZNL[z0]):'champ '+ZN[z0]+' ouvert · '+C3SYM[z0]+' non activé'}</span><em>${C3ON[z0]?'Classe 3 · conteneur à T₁':'Classe 3 · aucun'}</em></button>
      <button class="chip" type="button" data-sel="4:0"><span>${esc(SYS.name)}</span><em>Classe 4 · système</em></button>
      ${LIB.filter(x=>x.data&&x.id!==SYS.id&&x.silo===SYS.silo&&x.tickers&&x.tickers.has(t.s)).map(x=>`<button class="chip" type="button" data-sys="${x.id}" data-tk="${esc(t.s)}"><span>aussi dans ${esc(x.name)}</span><em>Classe 4 · ouvrir</em></button>`).join('')}
    </div>`;
    if(S.ghost&&GHOST.ruler){const st=GHOST.stk&&GHOST.stk[s.idx],R=GHOST.ruler,x=v=>(v/R.dg).toFixed(v/R.dg<10?2:0).replace('.',',');
      h+=`<h2 style="margin-top:10px">${esc(GCLKL[S.gclk]||'')} séance par séance <span>×1 = médiane du titre = un fantôme</span></h2><canvas id="vbars" class="vbars" aria-label="Colonne d'horloge de chaque séance rapportée à la médiane du titre"></canvas>`;
      /* v21.66 (Éric, voix, 12 déc. 2026, 18 h 37): the per-title ghost volume moved to the single volume slider of the right column (S.gvolI kept) */
      if(S.thr)h+=thrBlock1(s.idx);
      if(st&&R&&st.n>1)h+=`<p class="note">${st.n} fantômes de T₀ à T₁ · écart le plus serré ×${x(st.min)} · le plus large ×${x(st.max)}${st.out?` · ${st.out} creux, sur la paroi : hors règle`:''} · règle du système : ×1 (bord à bord) → ×${R.max.toFixed(0)}</p>`}
    if(!v0&&!v1)h+=`<p class="note">Hors du champ aux deux prises.</p>`;
    else{
      const e0=PRES[j0]?VI[j0]-ZZ[S.T0]:null,e1=PRES[j1]?VI[j1]-ZZ[S.T1]:null,rel=e0!=null&&e1!=null?e1-e0:null;
      const r0=PRES[j0]?k2=>fmt(eff(k2),LN[eff(k2)][j0]):null,r1=PRES[j1]?k2=>fmt(eff(k2),LN[eff(k2)][j1]):null;
      h+=`<dl class="kv"><dt>Clôture</dt><dd>${PRES[j0]?fmt('lprice',LN.lprice[j0]):'—'} → ${PRES[j1]?fmt('lprice',LN.lprice[j1]):'—'}</dd>
      <dt>D₄ vertical (÷ 9)</dt><dd>${PRES[j0]?f8(VI[j0]):'—'} → ${PRES[j1]?f8(VI[j1]):'—'}</dd>
      <dt>Mouvement relatif</dt><dd class="big">${rel!=null?((rel>=0?'+':'')+rel.toFixed(8)):'—'}</dd></dl>${relRow1(s.idx)}
      <p class="note">${rel!=null?(rel>=0?'Il gagne contre son propre système entre les deux prises.':'Il perd contre son propre système entre les deux prises.')+' ':''}${curveTxt(v0,v1)}</p>
      <div class="rows">${attrRows(v0,v1,r0,r1)}</div>`;
    }
  } else {
    const c=CARDS[s.idx],v0=vals(s,S.T0),v1=vals(s,S.T1),q0=s.idx*F+S.T0,q1=s.idx*F+S.T1;
    const mem=HK?hkSortMembers(c.members):GC?c.members.slice().sort((a,b)=>(LN[DATA.cols[0]][b*F+S.T1]||0)-(LN[DATA.cols[0]][a*F+S.T1]||0)):c.members.slice().sort((a,b)=>(LN[WL][b*F+S.T1]||0)-(LN[WL][a*F+S.T1]||0));
    h=`<div class="cls">Classe 2 · cardinal · ${esc(CTYPE[c.ty].label.toLowerCase())}</div><h3>${esc(c.name)}</h3>
    <div class="meta">Membres dans le champ : ${CN[q0]} à T₀ → ${CN[q1]} à T₁ · poids ${HK?Math.round(CW[q0]).toLocaleString('fr-CA')+' → '+Math.round(CW[q1]).toLocaleString('fr-CA')+' matchs joués':GC?'égal (un '+UN.replace(/s$/,'')+' = un)':usd(CW[q0])+' → '+usd(CW[q1])+' échangés '+(TWO?'le jour même':'par séance (moyenne 20)')}</div>
    <p class="note">Super-instanciateur : collapse pondéré de tous les résultats spatiaux, physiques et angulaires de ses membres, à chaque prise. Il mène la danse. ${curveTxt(v0,v1)}</p>
    <div class="chain"><button class="chip" type="button" data-sel="4:0"><span>${esc(SYS.name)}</span><em>Classe 4 · système</em></button></div>${HK?hkFiche2(s.idx):univDiag2(s.idx,k)}`;
    if(GC&&c.agg)h+=aggBlock(c); /* v21.38: the Class 2's own weighted values (the ratio, not the mean of its members) */
    if(S.ghost&&S.thr&&THR.nowR){const r=THR.nowR.filter(x=>c.mset.has(x.i)),sm=summarize(r);
      h+=`<h2 style="margin-top:10px">Lancers de ses membres <span>${S.thr} séances depuis le ${DATA.dates[THR.d]}</span></h2><p class="note">${sm?`${sm.n} titres mesurés · habileté médiane <b>${pct(sm.med)}</b> · ${pc0(sm.beat)} battent l'immobile.`:'Pas encore mesurables : la séance d + h n\'existe pas dans les données.'}</p>`}
    if(v0||v1)h+=`<div class="rows">${attrRows(v0,v1,null,null)}</div>`;else h+=`<p class="note">Aucun membre dans le champ aux deux prises.</p>`;
    h+=`<h2 style="margin-top:10px">Membres${HK&&c.tk?' (T₀ ∪ T₁)':''} <span>${c.members.length}</span></h2><div class="members">${mem.map(i=>`<button type="button" data-sel="1:${i}">${esc(TK[i].s)}</button>`).join('')}</div>`;
  }
  fiche.innerHTML=h;

  if(S.ghost&&s.kind===1)drawVBars(s.idx);
  fiche.querySelectorAll('[data-sel]').forEach(b=>{
    const go=clicks=>{const [kd,ix]=b.dataset.sel.split(':').map(Number);window.__umAct({clicks:clicks,kind:kd,idx:ix})};
    b.addEventListener('click',()=>go(1));
    b.addEventListener('dblclick',ev=>{ev.preventDefault();go(2)});
  });
  fiche.querySelectorAll('[data-zthr]').forEach(inp=>inp.addEventListener('input',()=>{S.zoneThr[inp.dataset.zthr]=+inp.value;if(S.sel&&S.sel.kind===3)renderFiche()}));
  fiche.querySelectorAll('[data-zmem]').forEach(b=>b.addEventListener('click',()=>{const idx=+b.dataset.zmem;S.sel={kind:1,idx};setCard(S.sel);enterFocus({kind:1,idx});dirty=true;fiche.querySelectorAll('[data-zmem]').forEach(x=>x.style.outline=x===b?'2px solid #e8c872':'')}));
  const zq=fiche.querySelector('#zone-q');if(zq)zq.addEventListener('input',()=>{const q=zq.value.toLowerCase();fiche.querySelectorAll('[data-zmem]').forEach(b=>{b.style.display=b.textContent.toLowerCase().indexOf(q)>=0?'':'none'})});
  const zc=fiche.querySelector('#zone-close');if(zc)zc.addEventListener('click',()=>{S.sel={kind:4};renderFiche()});
  const cp=$('copyState');if(cp)cp.addEventListener('click',copyState);
  fiche.querySelectorAll('[data-scope]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>setScope(+b.dataset.scope),0)));
  fiche.querySelectorAll('[data-sys]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.sys!==SYS.id)setTimeout(()=>switchSys(b.dataset.sys,{tk:b.dataset.tk||null}),0)}));
}
const fmtGV=x=>(x>=10?x.toFixed(0):x.toFixed(2)).replace('.',',').replace(/,?0+$/,'');
function thrBlock1(i){
  const t=thrInfo(i);if(!t)return `<p class="note">Lancer : aucun cardinal actif ne couvre les ${S.thr} séances avant le ${DATA.dates[Math.max(0,THR.d)]||'—'}.</p>`;
  const w=t.ws.map(([c,x])=>`${esc(CARDS[c].name)} ${pc0(x)}`).join(' · ');
  return `<h2 style="margin-top:10px">Lancer devant l'objet <span>${t.h} séances depuis le ${DATA.dates[t.d]}</span></h2>
  <dl class="kv"><dt>Poids des Classe 2</dt><dd>${w}</dd><dt>Déplacement lancé</dt><dd>${v3(t.D)}</dd><dt>Départ</dt><dd>${v3(t.start)}</dd><dt>Point lancé</dt><dd>${v3(t.end)}</dd>
  <dt>Réel · ${t.act?DATA.dates[t.d+t.h]:'à venir'}</dt><dd>${v3(t.act)}</dd>${t.act?`<dt>Erreur · immobile</dt><dd>${t.e.toFixed(3)} · ${t.e0.toFixed(3)}</dd><dt>Habileté</dt><dd class="big">${pct(1-t.e/Math.max(1e-9,t.e0))}</dd>`:''}</dl>
  <p class="note">${t.act?'Copies creuses (arêtes seules) : les fantômes lancés. Losange blanc : où le titre est vraiment allé ; le pointillé blanc mesure l\'erreur.':'La séance d + h n\'existe pas encore dans les données : le lancer attend sa mesure.'} Unités : celles des axes, de −1 à +1.</p>`;
}
function thrBlock4(){
  const a=THR.now,b=THR.win,f=x=>x.toFixed(3).replace('.',',');
  return `<h2 style="margin-top:12px">Lancers pondérés par la Classe 2 <span>${S.thr} séances · poids ${S.thrW==='eq'?'égal':'valeur échangée'}</span></h2>
  <div class="rows"><div class="row"><span class="a">Depuis le ${DATA.dates[Math.max(0,THR.d)]||'—'} · ${a?a.n+' titres':'à mesurer'}</span><span class="big">${a?pct(a.med):'—'}</span><span class="n">${a?pc0(a.beat)+' battent l\'immobile · erreur '+f(a.err)+' contre '+f(a.err0):(THR.d-S.thr<0?'Il faut '+S.thr+' séances avant le lancer pour peser les cardinaux.':'La séance d + h n\'existe pas encore dans les données.')}</span></div>
  <div class="row"><span class="a">Fenêtre T₀ → T₁ · ${THR.winD} séances · ${b?b.n.toLocaleString('fr-CA')+' lancers':'—'}</span><span class="big">${b?pct(b.med):'—'}</span><span class="n">${b?pc0(b.beat)+' battent l\'immobile · erreur '+f(b.err)+' contre '+f(b.err0):'—'}</span></div></div>
  <p class="note">Grand chiffre : habileté médiane, 1 − erreur ÷ erreur de l'immobile. Positive : le poids des cardinaux a mieux placé le titre que de le laisser sur place. Erreurs en unités d'axe (−1 à +1). Mesure de la règle, pas une prévision de marché.</p>`;
}
function drawVBars(i){
  const c=$('vbars');if(!c)return;const g=c.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;
  c.width=W*dpr;c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  const t=TK[i],cd=curD(),lo=-2,hi=3,span=Math.max(1,S.T1-S.T0);
  const Y=r=>H-18-(Math.max(lo,Math.min(hi,Math.log2(r)))-lo)/(hi-lo)*(H-38),X=d=>3+(d-S.T0)/span*(W-6),bw=Math.max(1,(W-6)/(span+1)-.4),y1=Y(1),col=secCol(t.sec);
  g.strokeStyle='#2b3c55';g.lineWidth=1;g.beginPath();g.moveTo(0,y1);g.lineTo(W,y1);g.stroke();
  const WC=CLK[S.gclk]||RVOL;for(let d=S.T0;d<=S.T1;d++){const j=i*F+d,r=WC[j];if(!(r>0))continue;const y=Y(r);g.globalAlpha=d<=cd?.85:.13;g.fillStyle=col;g.fillRect(X(d)-bw/2,Math.min(y,y1),bw,Math.max(1,Math.abs(y1-y)))}
  g.globalAlpha=1;g.strokeStyle='#ffffff';g.beginPath();g.moveTo(X(cd),18);g.lineTo(X(cd),H-17);g.stroke();
  g.font='500 14px system-ui, sans-serif';g.fillStyle='#8FA3C2';g.textAlign='left';g.fillText('×1',2,y1-3);g.fillText(DATA.dates[S.T0],2,H-2);
  g.textAlign='right';g.fillText(DATA.dates[S.T1],W-2,H-2);
  const j=i*F+cd;if(WC[j]>0){g.fillStyle='#F4F8FD';g.fillText(DATA.dates[cd]+' · ×'+WC[j].toFixed(2),W-2,14)}
}
function copyState(){
  const d=curD();
  const out={projet:'Manifestation',systeme:SYS.name,corps:'Universal Metaphor · moteur v2 · rév. 23.17 + relatif 23.20',ame:'CLAVIS × Esmeralda · pont non branché',volume:+S.exp.toFixed(4),transition:'T₀ → T₁, courbe F cycloïdale par axe',mode:S.mode,kobayashi:S.km||S.mode==='fourier',fantome:{actif:S.ghost,horloge:GCLKL[S.gclk],regle:'v20 : un fantôme par médiane cumulée du titre (médiane standard sur la fenêtre [T₀ du titre, T₁]) ; même taille pour tous ; espacement seulement ; bord à bord (×1) au plus serré → écart le plus long du système',diametre:GHOST.ruler?+GHOST.ruler.dg.toPrecision(6):null,ecartMax:GHOST.ruler?+GHOST.ruler.max.toFixed(2):null,fantomes:GHOST.ruler?GHOST.ruler.n:0,horsRegle:GHOST.ruler?GHOST.ruler.out:0,memoire:S.gtau||'toute la période'},
    z0:{T0:Z0A.map(x=>+x.toFixed(6)),T1:Z0B.map(x=>+x.toFixed(6)),ensemble:Z0N.slice(),classe2:S.layers.z0c2,classe3:S.layers.z0c3,regle:'moyenne de tout, un seul ensemble ; fil linéaire ; écart cycloïdal par axe'},
    lancer:{horizon:S.thr,poids:S.thrW,seance:THR.d>=0?DATA.dates[THR.d]:null,maintenant:THR.now,fenetre:THR.win},
    session:S.session,prises:{T0:{date:DATA.dates[S.T0],zzero:+ZZ[S.T0].toFixed(8)},T1:{date:DATA.dates[S.T1],zzero:+ZZ[S.T1].toFixed(8)},dZ:+(ZZ[S.T1]-ZZ[S.T0]).toFixed(8)},
    attributs:ATTR.map((A,k)=>({k:k+1,nom:A.name,ligne:eff(k),bornes:S.cut[k].c.map(x=>+x.toPrecision(8)),sens:S.cut[k].pol===-1?'−':'+'})),palette:window.__umPalId,
    classe1:TK.map((t,i)=>{const a=vals({kind:1,idx:i},S.T0),b=vals({kind:1,idx:i},S.T1),pk=v=>v?{v:v.map(x=>+x.toFixed(4)),zones:v.map(x=>ZN[zoneOf(x)])}:null;return HK?{s:t.s,id:t.id,position:t.pos,nationalite:t.nat,clubs:t.cl,T0:pk(a),T1:pk(b)}:GC?{s:t.s,artistes:t.a,album:t.al,id:t.id,genres:t.g,T0:pk(a),T1:pk(b)}:{s:t.s,secteur:t.sec,pays:t.cty,industrie:t.ind,T0:pk(a),T1:pk(b)}}),
    classe2:CARDS.map((c,ci)=>{const a=vals({kind:2,idx:ci},S.T0),b=vals({kind:2,idx:ci},S.T1);return {type:c.ty,nom:c.name,membres:c.members.length,T0:a?a.map(x=>+x.toFixed(4)):null,T1:b?b.map(x=>+x.toFixed(4)):null}})};
  const txt=JSON.stringify(out,null,1);
  const show=()=>{$('dumpBox').innerHTML='<textarea class="dump" readonly></textarea>';const ta=$('dumpBox').firstChild;ta.value=txt;ta.focus();ta.select()};
  try{navigator.clipboard.writeText(txt).then(()=>{const b=$('copyState');if(b)b.textContent='Copié'},show)}catch(e){show()}
}

const pointerDrift=window.UM_CREATE_POINTER_DRIFT({camera,controls,element:renderer.domElement,hover:()=>!!hovKey,paused:()=>!!tween});
window.__umPointerDrift=pointerDrift;
pointerDrift.camera=()=>({p:camera.position.toArray(),q:camera.quaternion.toArray(),target:controls.target.toArray(),t:performance.now()});

/* ---------------- Main loop ---------------- */
let dirty=true,lastD=-1,lastF=0,last=performance.now(),firstFull=0,alive=true;
function computeFirstFull(){for(let d=0;d<F;d++){let n=0;for(let i=0;i<N1;i++)if(PRES[i*F+d])n++;if(n>=.9*N1)return d}return 0}
function tick(now){
  if(!alive)return;
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(tween){const u=Math.min(1,(now-tween.s)/tween.ms),e=1-(1-u)*(1-u);camera.position.lerpVectors(tween.p0,tween.p1,e);controls.target.lerpVectors(tween.t0,tween.t1,e);if(u>=1)tween=null}
  if(S.playing&&!window.__umRFFrozen){setProg(S.prog+dt/S.dur);if(S.prog>=1){S.playing=false;updPlay()}}
  const d0=S.T0,d1=S.T1,t=S.prog;
  if(!window.__umRFFrozen){
  c4Frame(S.ghost?tauOf(gCur()):t); /* the central object holds its reserved space; its state is exposed first */
  if(C3DIAG)C3DIAG.visible=!!S.layers.c3d;
  if(S.ghost){const c=gCur(),dA=Math.min(S.T1,Math.floor(c)),dB=Math.min(S.T1,dA+1),tt=c-dA;
    O1.forEach(o=>applyObj(o,dA,dB,tt,dt));O2.forEach(o=>applyObj(o,dA,dB,tt,dt));applyC3(t,dt);relax();containAll();}
  else{O1.forEach(o=>applyObj(o,d0,d1,t,dt));O2.forEach(o=>applyObj(o,d0,d1,t,dt));applyC3(t,dt);if(t>0&&t<1)relax();containAll();}
  }
  ghostFrame(gCur());sgFrame();
  z0Frame(S.ghost?tauOf(gCur()):t);applyC4(t,dt);vecFrame(S.ghost?tauOf(gCur()):t);microFrame(S.ghost?tauOf(gCur()):t,dt);
  if(S.ghost&&S.thr){const dI=Math.min(S.T1,Math.floor(gCur()));if(dI!==THR.d)buildThrowFrame(dI);
    const U=THRREP.U;U.uSize.value=gUSize();if(U.uLum)U.uLum.value=ghostLum();if(U.uRest)U.uRest.value=S.restI==null?1:S.restI;U.uAll.value=1;U.uGain.value=.35; /* rev. 23.17: the secondary layer stays much softer */U.uSel.value=S.sel&&S.sel.kind===1?S.sel.idx:-1;
    THRREP.group.visible=S.layers.ghost;THR.pts.visible=false;}
  else{THR.pts.visible=false;THRREP.group.visible=false;THR.err.visible=false;THR.land.visible=false;if(THR.d!==-1&&(!S.ghost||!S.thr))THR.d=-1}
  applyTrails();applyLinks();applyXfer();applyPTrail();
  yearPath.visible=!!(S.sel&&(S.sel.kind===1||S.sel.kind===2))&&pathGeo.drawRange.count>1&&(!S.ghost||S.layers.gpaths);
  if(S.focus&&!tween){const o=(S.focus.kind===1?O1:O2)[S.focus.idx];if(o.root.visible){const dlt=o.root.position.clone().multiplyScalar(S.exp).sub(controls.target).multiplyScalar(.12);controls.target.add(dlt);camera.position.add(dlt)}}
  if(S.ghost){const c=gCur(),dA=Math.floor(c),dB=Math.min(S.T1,dA+1);$('date').textContent=DATA.dates[Math.round(c)];$('zzNow').textContent=f8(ZZ[dA]+(ZZ[dB]-ZZ[dA])*(c-dA))}
  else{$('date').textContent=Math.round(t*100)+' %';$('zzNow').textContent=f8(ease(ZZ[d0],ZZ[d1],t))}
  const near=S.ghost?Math.round(gCur()):(t<.5?d0:d1);
  if(near!==lastD||dirty){refreshZbars(near);drawGauss();renderFiche();paintSel();lastD=near;dirty=false}
  pointerDrift.update();
  controls.update();coreTop();
  requestAnimationFrame(tick);
}

/* ---------------- Start ---------------- */
rebuild();
firstFull=computeFirstFull();S.T0=firstFull;rebuild();
fillTakes();syncControls();
ensureTL();syncGhostUI();
netArrive();netApply();netUI(); /* v20.76 net and dance */
{S.volAll=S.exp;finishVol(false,false);} /* the volume survives a change of system */
setProg(REDUCED?1:0);
renderFiche();drawGauss();refreshZbars(S.T0);
requestAnimationFrame(tick);
if(!REDUCED&&!(keep&&keep.st))setTimeout(()=>{if(alive){S.playing=true;updPlay()}},700);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{drawGauss();renderFiche()});
addEventListener('resize',()=>{drawGauss();renderFiche()});
/* Hypercube (Claude, 1 Jan 2027; Éric, voice, 31 Dec 2026): this run hands its state to um/hypercube/hypercube.js, which adds the
   Hypercube option to the X, Y and Z windows only. Nothing else in the engine changes. UM_HC_BRIDGE */
(function(){const api={sysId:SYS.id,S,LN,LINEINFO,LINES,AVAIL,N1,F,V,PRES,ZCOL,ZN,rebuild,refreshRack,drawGauss,renderFiche,TRAP};
  const q=window.__umHCQ=window.__umHCQ||[];q.push(api);if(q.length>2)q.shift();if(window.__umHCBridge)window.__umHCBridge(api)})();
/* Black Box Buster · Risk-Field Observer bridge (Éric, voix, 2 janv. 2027, 2 h 38) — inert when closed */
(function(){const rf={sysId:SYS.id,sysName:SYS.name,S,THREE,WORLD,scene,camera,controls,renderer,O1,O2,TK,CARDS,N1,NC,F,V,CV,PRES,CP,CW,CN,Z0A,Z0B,Z0N,C3N,C3ON,C3T,C4O,core,z0Mark,AZ,YST,DMIN,clamp1,w3v,wOf,containXYZ,gCur,setProg,updPlay,select,hoverSync,setDirty:v=>{dirty=!!v}};
  window.__umRF=rf;if(window.__umRFInit)window.__umRFInit(rf)})();
BOOT.destroy=()=>{if(window.__umRFDestroy)window.__umRFDestroy();pointerDrift.destroy();alive=false;S.playing=false;BOOT.ac.abort();ro.disconnect();try{renderer.dispose();renderer.forceContextLoss()}catch(e){}renderer.domElement.remove();$('tip').style.display='none';$('banner').style.display='none'};
if(keep&&keep.tk){const i=TK.findIndex(t=>t.s===keep.tk);if(i>=0)select({kind:1,idx:i})}
if(keep&&keep.st){const k=keep.st; /* v21.89: see __umRemanifest({keep:true}) */
  if(Array.isArray(k.assign)&&k.assign.length===S.assign.length)S.assign=k.assign.slice();
  if(k.mode&&k.mode!==S.mode&&!(TWO&&k.mode==='fourier'))S.mode=k.mode;
  if(Number.isInteger(k.T0)&&Number.isInteger(k.T1)&&k.T0>=0&&k.T1<F&&k.T0<k.T1){S.T0=k.T0;S.T1=k.T1}
  if(Number.isInteger(k.open)&&k.open>=0&&k.open<ATTR.length)S.open=k.open;
  rebuild();fillTakes();syncControls();refreshRack();
  if(Number.isFinite(k.prog))setProg(k.prog);S.playing=!!k.playing;updPlay();
  const refs=[];(k.picks||[]).forEach(p=>{if(p.kind===2){let i=p.cid&&CIX[p.cid]!=null?CIX[p.cid]:-1;if(i<0&&!p.cid)i=CARDS.findIndex(c=>c.ty===p.ty&&c.name===p.name);if(i>=0)refs.push({kind:2,idx:i})}
    else if(p.kind===1&&TK[p.idx]&&TK[p.idx].s===p.name)refs.push({kind:1,idx:p.idx})});
  if(refs.length)setMany(refs,true);if(k.obsC3!=null)observeC3(k.obsC3);
  drawGauss();renderFiche();dirty=true}
window.__umRefreshColumns=function(ids){ /* v21.39: the data of some columns changed in place (fare change % <-> $): reload them, keep the scene */
  if(!GC)return false;gcFill();
  for(let k=0;k<ATTR.length;k++)if((ids||[]).includes(eff(k)))S.cut[k].auto=true;
  rebuild();syncControls();drawGauss();renderFiche();
  if(window.__umBoardPaint)try{window.__umBoardPaint()}catch(e){}
  return true};
window.__umC2Label=function(idx){const o=O2[idx];if(!o)return null;return {txt:o.label?o.label.userData.txt:null,shown:!!(o.label&&o.label.visible&&o.root.visible),card:o.card?(CARDS[idx].ty==='mine'?'★':CARDS[idx].name):null,ty:CARDS[idx].ty,name:CARDS[idx].name,mine:CARDS[idx].mine||null}}; /* v21.63.4 */
window.__umLines=function(){const n=linkGeo.drawRange.count;return {links:(n===Infinity?0:n),linksLayer:!!document.getElementById('ly-links'),xfer:!!(xLines.visible||xHi.visible),ptrail:!!(ptLines.visible||ptHi.visible)}}; /* v21.63.4 */
window.__umSelect=select; /* hook for the soul (CLAVIS) bridge and for tests */
window.__umTogglePick=togglePick;
window.__umSetPick=setPick;
window.__umSetMany=setMany;
window.__umPicked=pickHas;
window.__umRefForSys=function(id){
  if(!id||id===SYS.id) return {kind:4,idx:0};
  for(let i=0;i<CARDS.length;i++) if(class2Floor(i)===id) return {kind:2,idx:i};
  for(let i=0;i<TK.length;i++) if(TK[i]&&TK[i].floor===id) return {kind:1,idx:i};
  return null;
};
window.__umAggregates=function(){
  return {
    c1:N1,
    c1Items:TK.map((t,i)=>({idx:i,name:t.s})),
    c4:SYS&&SYS.name||'',
    c3:(typeof C3SYM!=='undefined'?C3SYM.slice():[]),
    c2:CARDS.map((c,i)=>({idx:i,name:c.name,ty:c.ty,cid:c.cid||null,mine:c.mine||null,members:(c.members||[]).slice()})) /* v21.56: cid, mine */
  };
};
/* v21.56: what the creation container reads — the current multi-selection (list and scene), each Class 1 with its stable key */
window.__umPickList=function(){const out=[];S.pickSet.forEach(k=>{const p=k.split(':'),kind=+p[0],idx=+p[1];if(kind===1&&TK[idx])out.push({kind:1,idx,name:TK[idx].s,key:TK[idx].id!=null?String(TK[idx].id):TK[idx].s,sys:SYS.id});
  else if(kind===2&&CARDS[idx])out.push({kind:2,idx,name:CARDS[idx].name,cid:CARDS[idx].cid||null,sys:SYS.id,members:CARDS[idx].members.filter(i=>TK[i]).map(i=>({kind:1,idx:i,name:TK[i].s,key:TK[i].id!=null?String(TK[i].id):TK[i].s,sys:SYS.id}))})});return out};
window.__umCardCV=function(i){if(!CARDS[i])return null;return [S.T0,S.T1].map(d=>{const q=i*F+d;return CP[q]?Array.from(CV.subarray(q*10,q*10+10)).map(v=>+v.toFixed(6)):null})}; /* v21.56 test hook */
/* v21.87 (Éric, voix, 16 déc. 2026, 20 h 49) : lecture seule pour les cardinaux convoqués — la valeur brute de l'analyse ouverte (S.open, ou k) pour chaque Classe 1, à la prise T₁ ; rien n'est calculé ni modifié ici */
window.__umAnaVals=function(k){k=k==null?S.open:k|0;const id=eff(k),L=LN[id];if(!L)return null;const d=S.T1,v=new Array(N1);for(let i=0;i<N1;i++){const j=i*F+d;const x=L[j];v[i]=PRES[j]&&Number.isFinite(x)?x:null}return {k:k,id:id,label:(LINEINFO[id]&&LINEINFO[id].label)||id,attr:ATTR[k].name,take:d,pol:S.cut[k]&&S.cut[k].pol===-1?-1:1,v:v}};
window.__umMineCard=function(id){const i=CARDS.findIndex(c=>c.mine===id);return i<0?null:{idx:i,n:CARDS[i].members.length,cv:[S.T0,S.T1].map(d=>{const q=i*F+d;return CP[q]?Array.from(CV.subarray(q*10,q*10+3)).map(v=>+v.toFixed(5)):null})}};
/* v21.56: re-read the creations and boot the same floor again, same takes, so a new or changed creation manifests at once */
/* v21.90 pilote Fourier (YB1) : lecture seule pour précalculer les images d'une séquence — pour chaque date, CV (10 attributs), présence, poids et effectif
   de chaque Classe 2, et la lecture Fourier fs0..2 / fl0..2 (moyenne sur les membres présents). Les lignes Fourier sont calculées ici sur toutes les séances
   (même formule que fourier(), sans le filtre « deux prises ») dans des tableaux à part : LN n'est pas modifié. Rien n'est exposé hors des étages pilotes. */
if(SYS.id==='ndx100'||SYS.id==='sp500y'){window.__umPilotRead=function(cardIdxs){
  const FL={};const W=[5,63];
  for(let ax=0;ax<3;ax++)for(let w=0;w<2;w++){const out=new Float64Array(N1*F).fill(NaN);FL[(w?'fl':'fs')+ax]=out;const Wn=W[w];
    for(let i=0;i<N1;i++){const u=[];for(let d=0;d<F;d++){const j=i*F+d;if(!PRES[j]){u.length=0;continue}u.push(V[j*10+ax]);if(u.length>Wn)u.shift();
      const n=u.length;if(n<3){out[j]=0;continue}let im=0;const sn=SINT[n];for(let m=0;m<n;m++)im-=u[m]*sn[m];out[j]=2*im/n}}}
  const ids=(cardIdxs||[]).filter(ci=>CARDS[ci]);
  const cards=ids.map(ci=>{const c=CARDS[ci];const per=[];for(let d=0;d<F;d++){const q=ci*F+d;const fo=[0,0,0,0,0,0];let fn=0;
      for(const i of c.members){const j=i*F+d;if(!PRES[j])continue;fn++;['fs0','fs1','fs2','fl0','fl1','fl2'].forEach((k,z)=>{const x=FL[k][j];fo[z]+=Number.isFinite(x)?x:0})}
      per.push({cp:CP[q],cv:Array.from(CV.subarray(q*10,q*10+10)),w:CW[q],n:CN[q],f:fo.map(x=>fn?x/fn:null)})}
    return {ci,cid:c.cid||null,name:c.name,ty:c.ty,members:c.members.slice(),per}});
  return {sys:SYS.id,mode:S.mode,F,dates:DATA.dates.slice(),T0:S.T0,T1:S.T1,cards};
};window.__umPilotRead.calls=0;const _pr=window.__umPilotRead;window.__umPilotRead=function(a){window.__umPilotRead.calls++;return _pr(a)};}
else if(window.__umPilotRead){try{delete window.__umPilotRead}catch(e){window.__umPilotRead=undefined}}
window.__umRemanifest=function(o){let k={}; /* v21.89: with {keep:true} (the cardinal window), the reading survives the re-manifest: analyses, mode, takes,
   open attribute, place in the replay, selection (Class 2 by cid, else type + name; Class 1 by index + symbol), observed control object */
  if(o&&o.keep){const picks=[];S.pickSet.forEach(key=>{const p=key.split(':'),kind=+p[0],idx=+p[1];
      if(kind===2&&CARDS[idx])picks.push({kind,cid:CARDS[idx].cid||null,ty:CARDS[idx].ty,name:CARDS[idx].name});else if(kind===1&&TK[idx])picks.push({kind,idx,name:TK[idx].s})});
    k={st:{assign:S.assign.slice(),mode:S.mode,T0:S.T0,T1:S.T1,open:S.open,prog:S.prog,playing:!!S.playing,obsC3:S.obsC3,picks}}}
  switchSys(SYS.id,k)};
window.__umAggRefresh=function(){dirty=true;if(TWO)buildShortGhost();};
window.__umAggSys=function(){return SYS.id;};
window.__umShowAllC2=window.__umShowAllC2||{};
window.__umActivateC2=function(){
  window.__umShowAllC2[SYS.id]=true;
  let turned=false;
  LAY.forEach(function(pair){
    if(String(pair[1]).indexOf('Classe 2')!==0) return;
    if(!S.layers[pair[0]]) turned=true;
    S.layers[pair[0]]=true;
    const el=$('ly-'+pair[0]); if(el) el.checked=true;
  });
  if(turned) rebuild();
  dirty=true;
  if(TWO) buildShortGhost();
};
if(window.__umShowAllC2[SYS.id]) window.__umActivateC2();
window.__umGhostClass={
  get:function(){return {on:{1:S.gHostK[1]!==false,2:S.gHostK[2]!==false,4:S.gHostK[4]!==false},vol:{1:S.gvolK[1]||1,2:S.gvolK[2]||1,4:S.gvolK[4]||1},master:S.gvol};},
  setOn:function(k,v){S.gHostK[k]=!!v;if(k===4)S.layers.c4gh=!!v;buildShortGhost();syncGhostUI();dirty=true;},
  setVol:function(k,v){S.gvolK[k]=Math.max(.05,Math.min(16,v));buildShortGhost();dirty=true;}
};
/* v21.44: how lit an object is (1 = fully; the rest of a selection stands at 1 ÷ 1.3, every universe since v21.45), and whether a lazy route is called */
window.__umDimOf=function(kind,idx){const o=kind===1?O1[idx]:kind===2?O2[idx]:null;return o?{dim:+focusDim(o).toFixed(4),shown:!!o.root.visible,lazy:LAZY1}:null};
window.__umProbe=function(){
  const vis=[];
  const pack=(o,name,floor)=>{
    if(!o||!o.rings||!o.rings.h.visible) return;
    const root=o.root;
    if(root&&!root.visible) return;
    vis.push({name:name, kind:o.kind, idx:o.idx, door:!!o.rings.v, n:o.rings.v?2:1, r:+o.R.toFixed(4), floor:floor||'', col:'#'+o.faceMat.color.getHexString()});
  };
  O1.forEach(o=>pack(o, TK[o.idx].s, TK[o.idx].floor||''));
  O2.forEach(o=>pack(o, CARDS[o.idx].name, class2Floor(o.idx)||''));
  C3O.forEach((o,z)=>{ if(o) pack(o, C3SYM[z], ''); });
  pack(C4O, SYS.name, '');
  const sides=(window.__umSides||[]).filter(s=>s.group.visible&&s.rings.h.visible).map(s=>({name:s.name, id:s.id, kind:4, door:!!s.rings.v, n:s.rings.v?2:1, r:+s.R.toFixed(4), col:'#'+s.rings.h.material.color.getHexString()}));
  let c2vol=0;O2.forEach(o=>{if(!o.root.visible)return;for(let i=0;i<o.body.children.length;i++)if(o.body.children[i].isMesh&&o.body.children[i].visible){c2vol++;return}});
  return {sg:SGREP.n, sghost:!!S.sghost, two:TWO, sys:SYS.id, z0:+ZZ[S.T0].toFixed(8), z1:+ZZ[S.T1].toFixed(8), focus:S.focus?{kind:S.focus.kind,idx:S.focus.idx}:null, sel:S.sel?{kind:S.sel.kind,idx:S.sel.idx,side:S.sel.side||''}:null, obsC2:S.obsC2, c2vol:c2vol, bloom:bloomLevel, canon:{c1:+(.1*DENS).toFixed(4), c2:+(.2*DENS).toFixed(4), c4:+C4O.R.toFixed(4)}, visible:vis, sides:sides};
};
window.__umRingAt=function(kind, idx){
  let obj=null, pos=null;
  if(kind===1) obj=O1[idx];
  else if(kind===2) obj=O2[idx];
  else if(kind===4) obj=C4O;
  else if(kind==='side'){
    const s=(window.__umSides||[]).find(x=>x.id===idx);
    if(!s) return null;
    pos=s.group.getWorldPosition(new THREE.Vector3());
  }
  if(!pos&&obj) pos=(obj.root||core).getWorldPosition(new THREE.Vector3());
  if(!pos) return null;
  pos.project(camera);
  const r=renderer.domElement.getBoundingClientRect();
  return {x:r.left+(pos.x*.5+.5)*r.width, y:r.top+(-pos.y*.5+.5)*r.height, z:pos.z};
};
})();
}
/* Side panels (Éric, 9 Nov.): either side can be cleared for a full view of the metaphor and brought back. */
(function(){
  const app=document.querySelector('.app');
  const btn=id=>document.getElementById(id);
  const set=(c,on)=>{if(!app)return;app.classList.toggle(c,!on);const b=btn(c==='noL'?'tgL':'tgR');if(b)b.setAttribute('aria-pressed',on?'true':'false');try{localStorage.setItem('um.'+c,on?'1':'0')}catch(e){}};
  const get=c=>{try{return localStorage.getItem('um.'+c)!=='0'}catch(e){return true}};
  const syncV=()=>{const b=btn('tgV');if(b&&app)b.setAttribute('aria-pressed',app.classList.contains('noL')&&app.classList.contains('noR')?'true':'false')};
  if(app){set('noL',get('noL'));set('noR',get('noR'));syncV();
    if(!btn('tgL'))app.classList.remove('noL');
    if(!btn('tgR'))app.classList.remove('noR');
    if(!btn('tgV')&&app.classList.contains('noL')&&app.classList.contains('noR')){app.classList.remove('noL');app.classList.remove('noR')}
  }
  let back={l:true,r:true};
  const tgV=btn('tgV'),tgL=btn('tgL'),tgR=btn('tgR');
  if(tgV)tgV.addEventListener('click',()=>{const l=!app.classList.contains('noL'),r=!app.classList.contains('noR');
    if(l||r){back={l,r};set('noL',false);set('noR',false)}else{set('noL',back.l||!back.r);set('noR',back.r||!back.l)}syncV()});
  [tgL,tgR].forEach(b=>{if(b)b.addEventListener('click',()=>setTimeout(syncV,0))});
  if(tgL)tgL.addEventListener('click',()=>set('noL',app.classList.contains('noL')));
  if(tgR)tgR.addEventListener('click',()=>set('noR',app.classList.contains('noR')));
  const rX=btn('rX');if(rX&&tgR)rX.addEventListener('click',()=>{if(!app.classList.contains('noR'))tgR.click()});
  const fold=()=>{if(app)app.classList.remove('gOpen');document.querySelectorAll('#rack .tile').forEach(b=>b.setAttribute('aria-expanded','false'))};
  const gClose=btn('gClose');if(gClose)gClose.addEventListener('click',fold);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&app&&app.classList.contains('gOpen'))fold()});
  addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;if(e.key==='['&&tgL){e.preventDefault();tgL.click()}if(e.key===']'&&tgR){e.preventDefault();tgR.click()}if(e.key==='\\'&&tgV){e.preventDefault();tgV.click()}});
})();
/* Library selector and #hash routing (#ndx100, #sp500y, #djia, #sp500, #ibov, #n225, #hsi, #asx200, #sti, #ftse100, #dax, #cac40, #sx5e, #tasi, #nhl), one group per silo */
(function(){
  const sel=$o('sys');
  sel.innerHTML=[...new Set(LIB.map(x=>x.silo))].map(s=>`<optgroup label="${esco(s)}">`+LIB.filter(x=>x.silo===s).map(x=>`<option value="${x.id}"${x.data?'':' disabled'}>${esco(x.name)}${x.data?'':' · en attente de YB1'}</option>`).join('')+'</optgroup>').join('');
  sel.addEventListener('change',()=>switchSys(sel.value));
  const hub=document.getElementById('hubHome'); if(hub) hub.addEventListener('click',()=>switchSys('world'));
  function rawHash(){return (location.hash||'').replace(/^#/,'').replace(/^\//,'');}
  function resolved(raw){
    if(window.UM_RESOLVE) return window.UM_RESOLVE(raw);
    if(!raw||raw==='world') return 'world';
    return LIB.some(x=>x.id===raw&&x.data)?raw:'';
  }
  /* v21.09 — a blank menu until a universe is chosen. #/finance, #/art, #/sante, #/sport open directly. */
  const arrived=rawHash();
  const menu=!arrived||arrived==='menu'||arrived==='accueil';
  if(menu) document.body.classList.add('um-menu');
  else {
    const id=resolved(arrived);
    if(id) switchSys(id);
    else { document.body.classList.add('um-menu'); window.__umUnknown=arrived; }
  }
})();


/* v21.92 (YB-141) — Éric, voix, 20 déc. 2026, 16 h 16 – 16 h 32 (Toronto). Couche extérieure, dans engine.js.
   (1) Fenêtre de diagnostic (#fiche) : elle revient DANS la colonne droite, en tête, collante ; elle ne disparaît plus quand on observe
       une Classe 2 / Classe 3 (v21.48 la masquait). Le bouton existant « Fiche ▣ » la montre / la masque. Aucune fenêtre flottante sur la scène.
   (2) Bande « Empilés » en tête de la colonne droite : tout ce qui est empilé (S.pickSet), un clic sur un élément le désempile.
   (3) Plus de saut de la colonne droite au survol : le survol n'y fait défiler rien ; elle ne change que sur un clic voulu.
   (4) Recherche / listes : un clic empile, un re-clic désempile (même bascule que la scène).
   (5) Fenêtre de survol verticale sans défilement ; au clic elle se fige, se redimensionne (agrandir / réduire), × la dégèle. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const R=$('right'); if(!R) return;
  const css=document.createElement('style'); css.id='um-v92-css';
  css.textContent=[
    /* vertical hover window */
    '#tip.um-card.um-vtip-on{width:auto!important;height:auto!important;max-width:calc(100vw - 8px)!important;max-height:none!important;overflow:visible!important;padding:0!important;border:1px solid #9fb3c8!important;border-radius:10px!important;background:rgba(9,14,22,.96)!important;box-sizing:border-box}',
    '#tip.um-card.um-vtip-on .um-vtip{box-sizing:border-box;width:256px;min-width:200px;padding:6px 8px 7px;display:flex;flex-direction:column;gap:4px;overflow:visible}',
    '#tip.um-card.um-vtip-on .um-vhd{display:flex;align-items:center;gap:7px;min-height:26px;border-bottom:1px solid rgba(159,179,200,.35);padding-bottom:4px}',
    '#tip.um-card.um-vtip-on .um-vlogo{flex:0 0 auto;width:24px;height:24px;border-radius:6px;object-fit:contain}',
    '#tip.um-card.um-vtip-on .um-vmono{display:inline-flex;align-items:center;justify-content:center;font:700 10px/1 var(--f-mono,monospace);color:#e8c872;background:#141c2b;border:1px dashed rgba(232,200,114,.55)}',
    '#tip.um-card.um-vtip-on .um-vtk{font:700 17px/1.1 var(--f-display,system-ui);color:#f2f5fa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#tip.um-card.um-vtip-on .um-vnm{font:11px/1.1 system-ui,sans-serif;color:#9aa3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '#tip.um-card.um-vtip-on .um-vx{display:none;margin-left:auto;flex:0 0 auto;width:22px;height:22px;padding:0;border:1px solid rgba(232,200,114,.6);border-radius:6px;background:transparent;color:#e8c872;font:700 14px/1 system-ui;cursor:pointer}',
    '#tip.um-card.um-vtip-on.pinned .um-vx{display:inline-flex;align-items:center;justify-content:center}',
    '#tip.um-card.um-vtip-on .um-vrows{display:flex;flex-direction:column;gap:1px}',
    '#tip.um-card.um-vtip-on .um-vr{display:grid;grid-template-columns:16px minmax(0,1fr) 44px 40px;align-items:center;gap:5px;font-size:12px;line-height:1.25;min-height:18px}',
    '#tip.um-card.um-vtip-on .um-vr img{width:16px;height:16px;opacity:.9}',
    '#tip.um-card.um-vtip-on .um-vn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#dbe3ee}',
    '#tip.um-card .crk-r .ca .cn{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}', /* v21.97: analysis name on one line */
    '#tip.um-card.um-vtip-on .um-vb{display:block;height:5px;border-radius:3px;background:rgba(159,179,200,.18);overflow:hidden}',
    '#tip.um-card.um-vtip-on .um-vb i{display:block;height:100%}',
    '#tip.um-card.um-vtip-on .um-vr b{font:600 12px var(--f-mono,monospace);text-align:right}',
    '#tip.um-card.um-vtip-on.pinned .um-vtip{resize:both;overflow:auto;scrollbar-width:none;max-width:calc(100vw - 8px);max-height:calc(100vh - 8px);min-height:120px}',
    '#tip.um-card.um-vtip-on.pinned .um-vtip::-webkit-scrollbar{display:none}',
    /* right panel: diagnostic dock + stack strip */
    '#um-fiche-win{display:none!important}',
    '#right>#um-diag-dock{position:relative;z-index:2;order:-3000!important;flex:0 0 auto;border:1px solid #2c3448;border-radius:8px;background:#0a1019;padding:4px 8px 6px}',
    '#um-diag-dock.um-diag-fold>.um-diag-b{display:none!important}',
    '#um-diag-dock>.um-diag-h{display:flex;align-items:center;justify-content:space-between;cursor:pointer;user-select:none}',
    '#um-diag-dock>.um-diag-h{font:700 12px/1.4 system-ui,sans-serif;color:#ffe9a8;margin:0 0 2px}',
    '#um-diag-dock>.um-diag-b{max-height:30vh;overflow:auto;overscroll-behavior:contain}',
    '#um-diag-dock #fiche{display:block!important;border:0;margin:0;padding:0;background:transparent}',
    '#um-diag-dock[hidden]{display:none!important}',
    '#right>#um-stack-strip{position:sticky;top:0;z-index:7;order:-4000!important;flex:0 0 auto;border:1px solid #e8c872;border-radius:8px;background:#0a1019;padding:4px 8px 6px}',
    '#um-stack-strip[hidden]{display:none!important}',
    '#um-stack-strip .um-st-h{font:700 12px/1.4 system-ui,sans-serif;color:#e8c872}',
    '#um-stack-strip .um-st-l{display:flex;flex-wrap:wrap;gap:3px;margin-top:2px}',
    '#um-stack-strip button{font:600 12px/1.2 system-ui,sans-serif;padding:2px 7px;border:1px solid #e8c872;border-radius:999px;background:#1a1608;color:#ffe9a8;cursor:pointer}',
    '#um-stack-strip button .k{opacity:.7;font-weight:400;margin-right:3px}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- (1) diagnostic dock ---------- */
  let dock=null, diagOff=false;
  function dockDiag(){
    const f=$('fiche'); if(!f) return;
    if(!dock){ dock=document.createElement('section'); dock.id='um-diag-dock'; dock.classList.add('um-cr-keep'); dock.setAttribute('aria-label','Fenêtre de diagnostic');
      dock.innerHTML='<div class="um-diag-h" role="button" tabindex="0" aria-expanded="true"><span>Diagnostic · Fiche</span><span class="um-diag-chv">▾</span></div><div class="um-diag-b"></div>';
      const hd=dock.querySelector('.um-diag-h');
      const tog=()=>{ const f=dock.classList.toggle('um-diag-fold'); hd.setAttribute('aria-expanded',String(!f)); const ch=hd.querySelector('.um-diag-chv'); if(ch)ch.textContent=f?'▸':'▾'; };
      hd.addEventListener('click',tog); hd.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();tog();} }); }
    if(dock.parentNode!==R) R.insertBefore(dock,R.firstChild);
    const b=dock.querySelector('.um-diag-b'); if(f.parentNode!==b) b.appendChild(f);
    if(!dock.__mo){ dock.__mo=new MutationObserver(()=>{ const bb=dock.querySelector('.um-diag-b'); const ff=$('fiche'); if(ff&&bb&&ff.parentNode!==bb) bb.appendChild(ff); });
      dock.__mo.observe(document.body,{childList:true,subtree:true}); } /* v21.92: hub-v2141 re-adopts #fiche every 600 ms; bring it straight back */
    const w=$('um-fiche-win'); if(w&&!w.hidden) w.hidden=true;
    dock.hidden=diagOff;
    const tg=$('um-fiche-tg'); if(tg) tg.setAttribute('aria-pressed',diagOff?'false':'true');
  }
  document.addEventListener('click',e=>{ const t=e.target&&e.target.closest?e.target.closest('#um-fiche-tg'):null; if(!t) return;
    e.preventDefault(); e.stopImmediatePropagation(); diagOff=!diagOff; dockDiag(); },true);

  /* ---------- (2) stack strip ---------- */
  let strip=null, stripSig='';
  function stackList(){ try{ return (window.__umPickList?window.__umPickList():[]).filter(p=>p.kind===1||p.kind===2); }catch(e){ return []; } }
  function drawStrip(){
    if(!strip){ strip=document.createElement('section'); strip.id='um-stack-strip'; strip.classList.add('um-cr-keep'); strip.setAttribute('aria-label','Empilés · ce que je regarde');
      strip.addEventListener('click',e=>{ const b=e.target.closest('button[data-k]'); if(!b) return; const [k,i]=b.dataset.k.split(':').map(Number);
        if(window.__umSetPick) window.__umSetPick({kind:k,idx:i},false); setTimeout(drawStrip,0); }); }
    if(strip.parentNode!==R) R.insertBefore(strip,R.firstChild);
    const L=stackList(), sig=L.map(p=>p.kind+':'+p.idx+':'+p.name).join('|');
    if(sig===stripSig && strip.childNodes.length) { return; } stripSig=sig;
    strip.hidden=!L.length;
    const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    strip.innerHTML='<div class="um-st-h">Empilés · ce que je regarde · '+L.length+'</div><div class="um-st-l">'+L.map(p=>'<button type="button" data-k="'+p.kind+':'+p.idx+'" title="Cliquer : désempiler"><span class="k">C'+p.kind+'</span>'+esc(p.name)+' ×</button>').join('')+'</div>';
  }

  /* ---------- (3) no right-panel scroll on hover ---------- */
  function scrollers(){ const out=[R]; R.querySelectorAll('*').forEach(e=>{ if(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1) out.push(e); }); return out; }
  function wrapHover(){
    const prev=window.__umHoverSync; if(prev&&prev.__umV92) return;
    const fn=function(ref){
      const sc=scrollers().map(e=>[e,e.scrollTop,e.scrollLeft]);
      const siv=Element.prototype.scrollIntoView, sif=Element.prototype.scrollIntoViewIfNeeded;
      Element.prototype.scrollIntoView=function(){}; if(sif) Element.prototype.scrollIntoViewIfNeeded=function(){};
      try{ if(typeof prev==='function') prev(ref); }
      finally{ Element.prototype.scrollIntoView=siv; if(sif) Element.prototype.scrollIntoViewIfNeeded=sif;
        sc.forEach(([e,t,l])=>{ if(e.scrollTop!==t) e.scrollTop=t; if(e.scrollLeft!==l) e.scrollLeft=l; }); }
    };
    fn.__umV92=true; window.__umHoverSync=fn;
  }

  /* ---------- (4) search / list re-click destacks ---------- */
  const ITEM='.um-pf-sug[data-i],.um-pf-pl[data-i],.um-pf-hn[data-i],.um-roster-sug[data-i],.um-roster-pl[data-i],#um-u-c2 button[data-c1],#um-mine-q ~ * [data-i]';
  let pend=null;
  function itemRef(t){
    if(!t||!t.closest) return null;
    const c2=t.closest('#um-u-c2 [data-c2]'); if(c2 && !t.closest('.um-c2-exp,[data-exp]')) return null; /* Class 2 rows already toggle via __umAct toggle */
    const el=t.closest(ITEM); if(!el) return null;
    const i=+(el.dataset.i!=null?el.dataset.i:el.dataset.c1); if(isNaN(i)) return null;
    return {kind:1,idx:i};
  }
  _addEL.call(document,'pointerdown',e=>{ const r=itemRef(e.target); pend=r?{ref:r,had:!!(window.__umPicked&&window.__umPicked(r))}:null; },true);
  _addEL.call(document,'click',e=>{ const r=itemRef(e.target); if(!r||!pend||pend.ref.kind!==r.kind||pend.ref.idx!==r.idx) return; const had=pend.had; pend=null;
    if(!had) return;
    setTimeout(()=>{ if(window.__umPicked&&window.__umPicked(r)&&window.__umSetPick){ window.__umSetPick(r,false); drawStrip(); } },0);
  },false);

  /* ---------- (5) frozen tip: close × ---------- */
  function tick(){ dockDiag(); drawStrip(); wrapHover(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',tick); else tick();
  setInterval(tick,400);
  window.__umV92={dock:()=>dock&&!dock.hidden, stack:stackList};
})();

/* v21.93: a search suggestion that is already held by the portfolio leaves the pool; keep stacked/held matches visible so a re-click can destack. */
(function(){
  function mirror(){
    const q=document.getElementById('um-pf-q'), sg=document.getElementById('um-pf-sug');
    if(!q||!sg) return;
    const n=(q.value||'').trim().toUpperCase(); if(!n) return;
    const held=[...document.querySelectorAll('#um-portfolio .um-pf-hn[data-i]')];
    held.forEach(h=>{
      const sym=(h.textContent||'').trim().split(/\s/)[0].toUpperCase();
      if(!sym||sym.indexOf(n)<0) return;
      if(sg.querySelector('.um-pf-sug[data-i="'+h.dataset.i+'"]')) return;
      const b=document.createElement('button'); b.type='button'; b.className='um-pf-sug um-pf-sug-held'; b.dataset.i=h.dataset.i;
      b.textContent=sym+' · empilé · re-clic = désempiler';
      b.setAttribute('onclick',"event.preventDefault();event.stopPropagation();var r={kind:1,idx:"+(+b.dataset.i)+"};if(window.__umPicked&&window.__umPicked(r)){if(window.__umSetPick)window.__umSetPick(r,false)}else if(window.__umSetPick)window.__umSetPick(r,true)");
      sg.appendChild(b);
    });
  }
  _addEL.call(document,'input',e=>{ if(e.target&&e.target.id==='um-pf-q') setTimeout(mirror,0); },true);
  setInterval(mirror,500);
})();
