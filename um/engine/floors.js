/* Floors on the real engine. Each new system is a subset of one library:
   the same date array and the same constituent objects. No price, name,
   country, industry or sector is invented. */
(function(){
  const ZONES=[
    {id:'sp500y', key:'na', name:'Amérique du Nord', libs:['sp500y','ndx100','djia','sp500'], cardinal:'W', heading:-Math.PI/2},
    {id:'sx5e', key:'eur', name:'Europe', libs:['sx5e','ftse100','dax','cac40'], cardinal:'N', heading:0},
    {id:'n225', key:'apac', name:'Asie-Pacifique', libs:['n225','hsi','sti','asx200'], cardinal:'E', heading:Math.PI/2},
    {id:'tasi', key:'mea', name:'Moyen-Orient et Afrique', libs:['tasi'], cardinal:'S', heading:Math.PI},
    {id:'ibov', key:'latam', name:'Amérique latine', libs:['ibov'], cardinal:'SW', heading:Math.PI*1.25}
  ];
  const ZONE_OF={
    sp500y:'sp500y', ndx100:'sp500y', djia:'sp500y', sp500:'sp500y',
    sx5e:'sx5e', ftse100:'sx5e', dax:'sx5e', cac40:'sx5e',
    n225:'n225', hsi:'n225', sti:'n225', asx200:'n225',
    tasi:'tasi', ibov:'ibov'
  };
  const MIC={
    XNYS:['na','United States'], XNAS:['na','United States'], BATS:['na','United States'],
    XLON:['eur','United Kingdom'], XPAR:['eur','France'], XETR:['eur','Germany'], XWAR:['eur','Poland'], XBRU:['eur','Belgium'], XOSL:['eur','Norway'], XWBO:['eur','Austria'], XCSE:['eur','Denmark'], XHEL:['eur','Finland'], XLIS:['eur','Portugal'], XDUB:['eur','Ireland'],
    XTKS:['apac','Japan'], XHKG:['apac','Hong Kong'], XSES:['apac','Singapore'],
    XASX:['apac','Australia'], XBKK:['apac','Thailand'], XNZE:['apac','New Zealand'], XTAI:['apac','Taiwan'], XKLS:['apac','Malaysia'], XIDX:['apac','Indonesia'], XSTC:['apac','Vietnam'],
    XSAU:['mea','Saudi Arabia'], XTAE:['mea','Israel'], DSMD:['mea','Qatar'], XCAI:['mea','Egypt'], XIST:['mea','Turkey'],
    XB3:['latam','Brazil'], XBOG:['latam','Colombia'], XBUE:['latam','Argentina'], XSGO:['latam','Chile']
  };
  function sys(id){ return LIB.find(x=>x.id===id); }
  function slug(s){
    return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')||'x';
  }
  function esc(s){ return String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }
  const floors=[];
  const by={};
  function addFloor(f){ floors.push(f); by[f.id]=f; if(!f.children) f.children=[]; }
  addFloor({id:'world', name:'Finance', level:'world', parent:null, children:ZONES.map(z=>z.id)});
  ZONES.forEach(z=>addFloor({id:z.id, name:z.name, level:'zone', parent:'world', children:[], n:(sys(z.id)&&sys(z.id).data.t.length)||0, source:z.id}));
  ['ndx100','djia','sp500','ftse100','dax','cac40','hsi','sti','asx200'].forEach(id=>{
    const s=sys(id); if(!s) return;
    addFloor({id:id, name:s.name, level:'index', parent:ZONE_OF[id], children:[], n:s.data.t.length, source:id});
    const z=by[ZONE_OF[id]];
    if(z&&!z.children.includes(id)) z.children.unshift(id);
  });
  const seen=new Set(LIB.map(x=>x.id));
  function addSys(meta, sourceId, rows){
    if(seen.has(meta.id)||!rows.length) return;
    const src=sys(sourceId);
    LIB.push({
      id:meta.id, name:meta.name, silo:meta.silo, cur:src.cur,
      source:esc(meta.name)+' — '+rows.length+' titres réels de <code>'+esc(sourceId)+'</code>. Même calendrier, mêmes clôtures, mêmes pays, industries et secteurs. Rien n’est inventé.',
      data:{dates:src.data.dates, t:rows}
    });
    seen.add(meta.id);
    addFloor(meta);
  }
  ZONES.forEach(z=>{
    const best={};
    z.libs.forEach(lid=>{
      const s=sys(lid); if(!s||!s.data||!s.data.t) return;
      const g={};
      s.data.t.forEach(t=>{
        if(!t||!t.cty||t.cty==='n/d') return;
        (g[t.cty]||(g[t.cty]=[])).push(t);
      });
      Object.keys(g).forEach(cty=>{
        if(!best[cty]||g[cty].length>best[cty].rows.length) best[cty]={lib:lid, rows:g[cty]};
      });
    });
    Object.keys(best).sort().forEach(cty=>{
      const pack=best[cty];
      if(pack.rows.length<2) return;
      const cid='cty-'+z.key+'-'+slug(cty);
      addSys({id:cid, name:cty, level:'country', parent:z.id, children:[], n:pack.rows.length, source:pack.lib, silo:'Finance · '+z.name, zone:z.key, cty:cty}, pack.lib, pack.rows);
      by[z.id].children.push(cid);
      by[z.id].children.sort((a,b)=>by[b].n-by[a].n);
      const bySec={};
      pack.rows.forEach(t=>{ if(t.sec) (bySec[t.sec]||(bySec[t.sec]=[])).push(t); });
      Object.keys(bySec).sort().forEach(sec=>{
        const rs=bySec[sec];
        if(rs.length<8) return;
        const sid='sec-'+z.key+'-'+slug(cty)+'-'+slug(sec);
        addSys({id:sid, name:sec, level:'sector', parent:cid, children:[], n:rs.length, source:pack.lib, silo:'Finance · '+z.name, zone:z.key, cty:cty, sec:sec}, pack.lib, rs);
        by[cid].children.push(sid);
        const byInd={};
        rs.forEach(t=>{ if(t.ind) (byInd[t.ind]||(byInd[t.ind]=[])).push(t); });
        const inds=Object.keys(byInd).filter(ind=>byInd[ind].length>=6 && byInd[ind].length<rs.length).sort((a,b)=>byInd[b].length-byInd[a].length);
        inds.slice(0,1).forEach(ind=>{
          const rows=byInd[ind];
          const iid='ind-'+z.key+'-'+slug(cty)+'-'+slug(ind);
          addSys({id:iid, name:ind, level:'industry', parent:sid, children:[], n:rows.length, source:pack.lib, silo:'Finance · '+z.name, zone:z.key, cty:cty, sec:sec, ind:ind}, pack.lib, rows);
          by[sid].children.push(iid);
        });
      });
    });
  });
  /* Countries that sit on a deposited index outside the original zone
     libraries. An existing country floor is left untouched. */
  const EXTRA=[
    ['tasi','ta35'],['tasi','qe'],['tasi','bist30'],['tasi','jse40'],
    ['ibov','ipc'],['ibov','colcap'],['ibov','merval'],['ibov','ipsa'],
    ['sx5e','atx'],['sx5e','omxc25'],['sx5e','omxh25'],['sx5e','psi'],['sx5e','iseq20'],['sx5e','bel20'],['sx5e','obx'],['sx5e','wig20'],
    ['n225','set50'],['n225','tw50'],['n225','klci'],['n225','lq45'],['n225','vn30'],['n225','nzx50']
  ];
  const ZONE_BY_ID={}; ZONES.forEach(z=>{ ZONE_BY_ID[z.id]=z; });
  EXTRA.forEach(([zid,lid])=>{
    const z=ZONE_BY_ID[zid]; const s=sys(lid); if(!z||!s||!s.data||!s.data.t) return;
    const g={};
    s.data.t.forEach(t=>{
      if(!t||!t.cty||t.cty==='n/d'||String(t.cty).indexOf('INCOMPLET')>=0) return;
      (g[t.cty]||(g[t.cty]=[])).push(t);
    });
    Object.keys(g).sort().forEach(cty=>{
      const rows=g[cty];
      if(rows.length<8) return;
      const cid='cty-'+z.key+'-'+slug(cty);
      if(by[cid]) return;
      addSys({id:cid, name:cty, level:'country', parent:z.id, children:[], n:rows.length, source:lid, silo:'Finance · '+z.name, zone:z.key, cty:cty}, lid, rows);
      by[z.id].children.push(cid);
      const bySec={};
      rows.forEach(t=>{ if(t.sec && String(t.sec).indexOf('INCOMPLET')<0 && t.sec!=='n/d') (bySec[t.sec]||(bySec[t.sec]=[])).push(t); });
      Object.keys(bySec).sort().forEach(sec=>{
        const rs=bySec[sec];
        if(rs.length<8) return;
        const sid='sec-'+z.key+'-'+slug(cty)+'-'+slug(sec);
        if(by[sid]) return;
        addSys({id:sid, name:sec, level:'sector', parent:cid, children:[], n:rs.length, source:lid, silo:'Finance · '+z.name, zone:z.key, cty:cty, sec:sec}, lid, rs);
        by[cid].children.push(sid);
        const byInd={};
        rs.forEach(t=>{ if(t.ind && String(t.ind).indexOf('INCOMPLET')<0 && t.ind!=='n/d') (byInd[t.ind]||(byInd[t.ind]=[])).push(t); });
        const inds=Object.keys(byInd).filter(ind=>byInd[ind].length>=6 && byInd[ind].length<rs.length).sort((a,b)=>byInd[b].length-byInd[a].length);
        inds.slice(0,1).forEach(ind=>{
          const irows=byInd[ind];
          const iid='ind-'+z.key+'-'+slug(cty)+'-'+slug(ind);
          if(by[iid]) return;
          addSys({id:iid, name:ind, level:'industry', parent:sid, children:[], n:irows.length, source:lid, silo:'Finance · '+z.name, zone:z.key, cty:cty, sec:sec, ind:ind}, lid, irows);
          by[sid].children.push(iid);
        });
      });
    });
  });
  /* One country floor per real country in a zone. Members are merged across
     every deposited index of that zone and deduped by ticker. A large floor
     already on a long calendar is left as it is. */
  const ZID={}; ZONES.forEach(z=>{ ZID[z.name]=z.id; });
  const PAIRS=[['2026-01-02','2026-11-04'],['2026-01-05','2026-11-04'],['2026-01-04','2026-11-04'],['2026-01-02','2026-11-03']];
  function countryOf(t){
    if(t&&t.cty&&t.cty!=='n/d'&&String(t.cty).indexOf('INCOMPLET')<0) return t.cty;
    if(t&&t.s&&/\.CA$/.test(t.s)) return 'Egypt';
    return '';
  }
  function zoneIdOf(s){
    if(s.zone&&ZID[s.zone]) return ZID[s.zone];
    const f=by[s.id];
    if(f&&by[f.parent]&&by[f.parent].level==='zone') return f.parent;
    return '';
  }
  function at(s,t,day){
    const i=s.data.dates.indexOf(day);
    if(i<0||!t.c||!(t.c[i]>0)) return null;
    const v=t.v&&t.v[i];
    return {c:+t.c[i], v:v>0?+v:0};
  }
  const bag={};
  LIB.forEach(s=>{
    if(!s||!s.data||!s.data.t||!s.data.dates) return;
    if(s.silo==='Art'||s.silo==='Sports'||s.kind==='hockey'||s.kind==='cols') return;
    if(/^cty-|^sec-|^ind-/.test(s.id)||s.id==='world') return;
    const zid=zoneIdOf(s); if(!zid) return;
    s.data.t.forEach(t=>{
      const cty=countryOf(t); if(!cty||!t.s) return;
      const key=zid+'|'+cty;
      (bag[key]||(bag[key]=[])).push({s:s, t:t});
    });
  });
  Object.keys(bag).sort().forEach(key=>{
    const zid=key.slice(0,key.indexOf('|')), cty=key.slice(key.indexOf('|')+1);
    const z=ZONE_BY_ID[zid]; if(!z) return;
    const copies=bag[key];
    let pair=null, bestN=-1;
    PAIRS.forEach(p=>{
      const seen={}; let n=0;
      copies.forEach(c=>{ if(seen[c.t.s]) return; if(at(c.s,c.t,p[0])&&at(c.s,c.t,p[1])){ seen[c.t.s]=1; n++; } });
      if(n>bestN){ bestN=n; pair=p; }
    });
    if(!pair||bestN<8) return;
    const taken={}; const rows=[];
    const curs={};
    copies.forEach(c=>{
      if(taken[c.t.s]) return;
      const a=at(c.s,c.t,pair[0]), b=at(c.s,c.t,pair[1]);
      if(!a||!b) return;
      taken[c.t.s]=1;
      curs[c.s.cur||'$']=(curs[c.s.cur||'$']||0)+1;
      const sec=c.t.sec&&String(c.t.sec).indexOf('INCOMPLET')<0&&c.t.sec!=='n/d'?c.t.sec:'[INCOMPLET] secteur non publié';
      const ind=c.t.ind&&String(c.t.ind).indexOf('INCOMPLET')<0&&c.t.ind!=='n/d'?c.t.ind:'[INCOMPLET] industrie non publiée';
      rows.push({s:c.t.s, sec:sec, ind:ind, cty:cty, o:0, c:[a.c,b.c], v:[a.v,b.v]});
    });
    if(rows.length<8) return;
    let topCur='$'; let topN=0;
    Object.keys(curs).forEach(k=>{ if(curs[k]>topN){ topN=curs[k]; topCur=k; } });
    const cid='cty-'+z.key+'-'+slug(cty);
    const gap=pair[0]==='2026-01-02'?'':'[INCOMPLET] T₀ = '+pair[0]+', pas 2026-01-02. ';
    const source=cty+' — '+rows.length+' titres fusionnés des indices déposés de '+z.name+', dédoublonnés par symbole. Séances communes : T₀ = '+pair[0]+' et T₁ = '+pair[1]+'. '+gap+'Secteur et industrie repris quand le champ déposé est réel.';
    const prev=by[cid];
    if(!prev){
      LIB.push({id:cid, name:cty, silo:'Finance · '+z.name, cur:topCur, source:source, data:{dates:pair.slice(), t:rows}});
      seen.add(cid);
      addFloor({id:cid, name:cty, level:'country', parent:z.id, children:[], n:rows.length, source:'merge', silo:'Finance · '+z.name, zone:z.key, cty:cty});
      by[z.id].children.push(cid);
      return;
    }
    const host=LIB.find(x=>x.id===cid);
    if(!host) return;
    if(host.data.dates.length>2&&prev.n>=8) return;
    if(prev.n>=40||rows.length<=prev.n) return;
    host.data={dates:pair.slice(), t:rows};
    host.cur=topCur;
    host.source=source;
    prev.n=rows.length;
  });
  const redir={
    'floor/WF':'world', 'floor/world':'world', 'world':'world',
    'floor/AMF':'sp500y', 'floor/EUF':'sx5e', 'floor/ASF':'n225', 'floor/MEF':'tasi', 'floor/OCF':'',
    'floor/AMF/index/SPX':'sp500y', 'floor/AMF/index/NDX':'ndx100', 'floor/AMF/index/DJIA':'djia', 'floor/AMF/index/IBOV':'ibov',
    'floor/EUF/index/SX5E':'sx5e', 'floor/EUF/index/FTSE100':'ftse100', 'floor/EUF/index/DAX':'dax', 'floor/EUF/index/CAC40':'cac40',
    'floor/ASF/index/N225':'n225', 'floor/ASF/index/HSI':'hsi', 'floor/ASF/index/STI':'sti', 'floor/ASF/index/TASI':'tasi',
    'floor/MEF/index/TASI':'tasi', 'floor/OCF/index/ASX200':'asx200',
    'floor/AFF':'jse40', 'floor/AFF/index/JSE40':'jse40', 'floor/MEF/index/JSE40':'jse40',
    'floor/EUF/index/WIG20':'wig20',
    'floor/ASF/index/SET50':'set50', 'floor/ASF/index/TW50':'tw50',
    'floor/ASF/index/NZX50':'nzx50', 'floor/OCF/index/NZX50':'nzx50',
    'floor/AMF/index/COLCAP':'colcap', 'floor/AMF/index/MERVAL':'merval', 'floor/AMF/index/IPSA':'ipsa',
    'floor/AMF/index/IBRX50':'ibrx50', 'floor/AMF/index/SMLL':'smll', 'floor/AMF/index/IFNC':'ifnc', 'floor/AMF/index/IMOB':'imob', 'floor/AMF/index/IDIV':'idiv',
    'floor/AMF/index/SP100':'sp100', 'floor/AMF/index/DJCOMP':'djcomp', 'floor/AMF/index/ICON':'icon', 'floor/AMF/index/MLCX':'mlcx',
    'floor/AMF/index/SPX-TECH':'spx-tech', 'floor/AMF/index/SPX-IND':'spx-ind', 'floor/AMF/index/SPX-FIN':'spx-fin', 'floor/AMF/index/SPX-HLTH':'spx-hlth', 'floor/AMF/index/SPX-CYC':'spx-cyc',
    'floor/MEF/index/TA35':'ta35', 'floor/MEF/index/QE':'qe', 'floor/MEF/index/EGX30':'egx30', 'floor/MEF/index/BIST30':'bist30',
    'floor/MEF/index/TASI-MAT':'tasi-mat', 'floor/MEF/index/TASI-FIN':'tasi-fin', 'floor/MEF/index/TASI-IND':'tasi-ind', 'floor/MEF/index/TASI-RE':'tasi-re', 'floor/MEF/index/TASI-CYC':'tasi-cyc',
    'floor/ASF/index/KLCI':'klci',
    'floor/EUF/index/BEL20':'bel20', 'floor/EUF/index/OBX':'obx',
    'floor/EUF/index/ATX':'atx', 'floor/EUF/index/OMXC25':'omxc25', 'floor/EUF/index/OMXH25':'omxh25', 'floor/EUF/index/PSI':'psi', 'floor/EUF/index/ISEQ20':'iseq20',
    'floor/ASF/index/LQ45':'lq45', 'floor/ASF/index/VN30':'vn30',
    'floor/ASF/index/N225-IND':'n225-ind', 'floor/ASF/index/N225-CYC':'n225-cyc', 'floor/ASF/index/N225-TECH':'n225-tech',
    'floor/NSF':'', 'floor/EWF':''
  };
  const ocf=floors.find(f=>f.level==='country'&&f.zone==='apac'&&f.cty==='Australia');
  if(ocf) redir['floor/OCF']=ocf.id;
  Object.keys(MIC).forEach(mic=>{
    const hit=floors.find(f=>f.level==='country'&&f.zone===MIC[mic][0]&&f.cty===MIC[mic][1]);
    ['floor/AMF/ex/','floor/EUF/ex/','floor/ASF/ex/','floor/OCF/ex/','floor/MEF/ex/','floor/AFF/ex/'].forEach(p=>{
      redir[p+mic]=hit?hit.id:'';
    });
  });
  const nhl=sys('nhl'), music=sys('music');
  addFloor({id:'art', name:'Art', level:'silo', parent:'world', children:(music?['music']:[]).concat(sys('moma')?['moma']:[]).concat(sys('cleveland')?['cleveland']:[]), n:1}); /* v21.60: MoMA under Art; v21.61: Cleveland Museum of Art */
  const fbs=LIB.filter(x=>x.fbParent&&x.data); /* v20.85 SPORT 02: football floors, parent chain from the data */
  addFloor({id:'sports', name:'Sports', level:'silo', parent:'world', children:(nhl?['nhl']:[]).concat(sys('football')?['football']:[]).concat(sys('nfl')?['nfl']:[]).concat(sys('mlb')?['mlb']:[]).concat(sys('nba')?['nba']:[]).concat(sys('rugby')?['rugby']:[]).concat(sys('cricket')?['cricket']:[]), n:1}); /* v21.95: NBA, Rugby, Cricket */
  const santeKids=['sante-pays','sante-villes','sante-provinces'].filter(id=>sys(id)&&sys(id).data); /* v21.57 (Éric, voice, 9 Dec 2026, 21 h 51): Santé · Countries, three analyses X / Y / Z, built like MLB */
  addFloor({id:'health', name:'Santé', level:'silo', parent:'world', children:santeKids.slice(), n:santeKids.length}); /* v21.06 : deux coupes Classe 2 sous Santé */
  santeKids.forEach(id=>{ const s=sys(id); addFloor({id:id, name:s.name, level:'index', parent:'health', children:[], n:(s.data.t&&s.data.t.length)||0, source:id}); });
  if(music) addFloor({id:'music', name:music.name, level:'index', parent:'art', children:[], n:music.data.t.length, source:'music'});
  if(sys('moma')) addFloor({id:'moma', name:sys('moma').name, level:'index', parent:'art', children:[], n:sys('moma').data.t.length, source:'moma'}); /* v21.60 (Éric, voice, 10 Dec 2026, 11 h 13) */
  if(sys('cleveland')) addFloor({id:'cleveland', name:sys('cleveland').name, level:'index', parent:'art', children:[], n:sys('cleveland').data.t.length, source:'cleveland'}); /* v21.61 (Éric, voice, 10 Dec 2026, 11 h 15) */
  if(nhl) addFloor({id:'nhl', name:nhl.name, level:'index', parent:'sports', children:[], n:nhl.data.t.length, source:'nhl'});
  fbs.forEach(s=>addFloor({id:s.id, name:s.name, level:'index', parent:s.fbParent, children:fbs.filter(c=>c.fbParent===s.id).map(c=>c.id), n:s.data.t.length, source:s.id}));
  if(by.world&&!by.world.children.includes('art')) by.world.children.push('art');
  if(by.world&&!by.world.children.includes('sports')) by.world.children.push('sports');
  if(by.world&&!by.world.children.includes('health')) by.world.children.push('health');
  const trav=sys('travel-us'); /* v21.33 (Éric, voice, 2 Dec 2026): Travel, a Class 4 beside Finance, Art, Sports, Santé */
  if(trav&&trav.data){ addFloor({id:'travel-us', name:'Voyage', level:'silo', parent:'world', children:[], n:trav.data.t.length, source:'travel-us'}); if(!by.world.children.includes('travel-us')) by.world.children.push('travel-us'); }
  /* v21.36 (Éric, voice, 3–4 Dec 2026: « the common denominator for the travel environment … it's the only thing »): fares floors under Voyage,
     placed by fare per passenger (X), fare per mile (Y), passengers per day (Z). Cities now (DOT Table 1); airports when lib-travel-us-fares.js is loaded (DOT Table 1a). */
  /* v21.44 (Éric, voice, 5 Dec 2026, 14 h 47): the routes, Class 1 of Voyage, a floor under Voyage beside the airports and the cities */
  ['travel-us-fares-cities','travel-us-fares','travel-us-routes'].forEach(function(fid){ const tf=sys(fid); if(!tf||!tf.data||!by['travel-us']) return;
    addFloor({id:fid, name:tf.name, level:'index', parent:'travel-us', children:[], n:tf.data.t.length, source:fid});
    if(!by['travel-us'].children.includes(fid)) by['travel-us'].children.push(fid); });
  /* v22.22 (Éric, voix, 31 déc. 2026, 15 h 23) : la Noosphère, une Classe 4 à côté de Finance, Art, Sports, Santé et Voyage ; un étage, sa scène */
  const noo=sys('noosphere');
  if(noo&&noo.data){ addFloor({id:'noosphere', name:'Noosphère', level:'silo', parent:'world', children:[], n:noo.data.t.length, source:'noosphere'}); if(!by.world.children.includes('noosphere')) by.world.children.push('noosphere'); }
  const ZONE_NAME={
    'Amérique du Nord':'sp500y','Europe':'sx5e','Asie-Pacifique':'n225',
    'Moyen-Orient et Afrique':'tasi','Moyen-Orient':'tasi','Amérique latine':'ibov'
  };
  LIB.forEach(s=>{
    if(!s.market||by[s.id]) return;
    const parent=ZONE_NAME[s.zone]||'world';
    addFloor({id:s.id, name:s.name, level:'index', parent:parent, children:[], n:(s.data&&s.data.t&&s.data.t.length)||0, source:s.id});
    const p=by[parent];
    if(p&&!p.children.includes(s.id)) p.children.unshift(s.id);
  });
  const cardinal={};
  ZONES.forEach(z=>{ cardinal[z.id]={h:z.cardinal, a:z.heading, name:z.name}; });
  window.UM_CARDINAL=cardinal;
  window.UM_FLOORS=floors;
  window.UM_FLOOR_BY=by;
  window.UM_REDIR=redir;
  window.UM_WHY={
    'floor/NSF':'Les bibliothèques n’ont pas d’hémisphère. Mélanger leurs calendriers inventerait une série.',
    'floor/EWF':'Les bibliothèques n’ont pas d’est ni d’ouest. Mélanger leurs calendriers inventerait une série.'
  };
  window.UM_RESOLVE=function(raw){
    if(!raw) return '';
    const alias={finance:'world',world:'world',art:'art',sante:'health','santé':'health',health:'health',sport:'sports',sports:'sports',travel:'travel-us',voyage:'travel-us',noosphere:'noosphere','noosphère':'noosphere',menu:'',accueil:''};
    const head=String(raw).replace(/^#/,'').replace(/^\//,'').split('?')[0].toLowerCase();
    if(Object.prototype.hasOwnProperty.call(alias, head)) return alias[head];
    const key=String(raw).replace(/\/(year|t0t1)$/,'');
    if(Object.prototype.hasOwnProperty.call(redir, key)) return redir[key]||'';
    if(LIB.some(x=>x.id===raw&&x.data)) return raw;
    return '';
  };
})();
