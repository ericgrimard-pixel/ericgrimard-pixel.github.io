/* v21.71 (Éric, voix, 13 déc. 2026, 18 h 47) — le gabarit « terrain » de la carte au survol. YB1.
   La patinoire de v21.69 devient une instance d'un cadre « terrain » : chaque sport ou champ a sa propre surface comme bordure de la
   carte, avec la même structure (gauche : nom, catégorie, classe, position, membres ; droite : les 10 attributs, icône, analyse,
   résultat, [INCOMPLET] quand absent ; clic = épingle à bordure or ; Échap ou clic ailleurs = libère). Aucune liste ouverte.
   Registre : clé → { label, svg (marquages, viewBox 0 0 200 85, preserveAspectRatio none), bg, border, radius,
   zones:{top,bottom,L:{left,right},R:{left,right}}, icol (colonne des icônes, en % de la moitié droite), base }.
   base:true = la patinoire : son CSS reste celui de v21.69 (index.html), inchangé ; rien n'est généré pour elle.
   Rendu partagé : UM_TERRAIN.render(L,R) → les deux moitiés (.crk-l / .crk-r) ; UM_TERRAIN.of(sysId,{kind,name}) → la clé du terrain.
   Aucune donnée n'est inventée : le terrain ne dépend que de l'étage et, sur l'étage Sports, du nom du sport déjà affiché. */
(function(){
  var W="stroke='#ffffff'",SV=function(b){return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 85' preserveAspectRatio='none'>"+b+"</svg>"};
  var T={
    rink:{label:'Patinoire',base:true,border:'#c9d6e6',radius:'14%/33%',icol:'28.1%',
      zones:{top:14,bottom:14,L:{left:'calc(5.5% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'5.5%'}},
      svg:SV("<g id='t-rink'><line x1='100' y1='0' x2='100' y2='85' stroke='#d3333f'/><line x1='75' y1='0' x2='75' y2='85' stroke='#2f6fd6'/><line x1='125' y1='0' x2='125' y2='85' stroke='#2f6fd6'/><line x1='11' y1='3' x2='11' y2='82' stroke='#d3333f'/><line x1='189' y1='3' x2='189' y2='82' stroke='#d3333f'/></g>"),bg:''},
    pitch:{label:'Terrain de football (soccer)',border:'#d9eedd',radius:'3%/7%',icol:'13%',
      zones:{top:12,bottom:12,L:{left:'calc(4% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'4%'}},
      svg:SV("<g id='t-pitch' fill='none' "+W+" stroke-opacity='.55' stroke-width='.7'><line id='halfway' x1='100' y1='0' x2='100' y2='85'/><circle id='centre' cx='100' cy='42.5' r='12'/><circle cx='100' cy='42.5' r='.9' fill='#ffffff'/>"
        +"<rect id='box-l' x='0' y='17.3' width='31.4' height='50.4'/><rect id='box-r' x='168.6' y='17.3' width='31.4' height='50.4'/><rect x='0' y='31' width='10.5' height='23'/><rect x='189.5' y='31' width='10.5' height='23'/>"
        +"<path d='M31.4 35a9 9 0 0 1 0 15'/><path d='M168.6 35a9 9 0 0 0 0 15'/><circle cx='21' cy='42.5' r='.8' fill='#ffffff'/><circle cx='179' cy='42.5' r='.8' fill='#ffffff'/>"
        +"<rect id='goal-l' x='0' y='38' width='2.5' height='9' fill='#ffffff' fill-opacity='.35'/><rect id='goal-r' x='197.5' y='38' width='2.5' height='9' fill='#ffffff' fill-opacity='.35'/>"
        +"<path d='M0 3a3 3 0 0 0 3-3M197 0a3 3 0 0 0 3 3M0 82a3 3 0 0 1 3 3M197 85a3 3 0 0 1 3-3'/></g>"),
      bg:'repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 10%,rgba(0,0,0,0) 10% 20%),radial-gradient(ellipse at 50% 50%,#1b3a26 0%,#12291b 62%,#0c1d13 100%)'},
    gridiron:{label:'Terrain de football américain',border:'#e2ecdf',radius:'2%/5%',icol:'20%',
      zones:{top:12,bottom:12,L:{left:'calc(8.33% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'8.33%'}},
      svg:SV("<g id='t-gridiron' "+W+" stroke-opacity='.3'><rect id='endzone-l' x='0' y='0' width='16.67' height='85' fill='#2f6fd6' fill-opacity='.22' stroke='none'/><rect id='endzone-r' x='183.33' y='0' width='16.67' height='85' fill='#d3333f' fill-opacity='.22' stroke='none'/>"
        +"<line id='goal-l' x1='16.67' y1='0' x2='16.67' y2='85' stroke-width='1.1'/><line id='goal-r' x1='183.33' y1='0' x2='183.33' y2='85' stroke-width='1.1'/>"
        +[25,33.33,41.67,50,58.33,66.67,75,83.33,91.67,108.33,116.67,125,133.33,141.67,150,158.33,166.67,175].map(function(x){return "<line x1='"+x+"' y1='0' x2='"+x+"' y2='85' stroke-width='"+(Math.round((x-16.67)/8.333)%2?'.35':'.6')+"'/>"}).join('')
        +"<line id='midfield' x1='100' y1='0' x2='100' y2='85' stroke-width='1'/><path d='M0 30h200M0 55h200' stroke-dasharray='.5 7.83' stroke-width='2'/></g>"),
      bg:'radial-gradient(ellipse at 50% 50%,#1c3a24 0%,#132a19 62%,#0d1e12 100%)'},
    diamond:{label:'Losange de baseball',border:'#e6dcc8',radius:'4% 20% 20% 4% / 9% 50% 50% 9%',icol:'19%',
      zones:{top:14,bottom:14,L:{left:'calc(4% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'10.5%'}},
      svg:SV("<g id='t-diamond'><path id='infield' d='M12 42.5L39.4 15.1L66.8 42.5L39.4 69.9Z' fill='#7a5a3a' fill-opacity='.28' stroke='#ffffff' stroke-opacity='.55' stroke-width='.6'/>"
        +"<path id='foul-lines' d='M12 42.5L54.5 0M12 42.5L54.5 85' stroke='#ffffff' stroke-opacity='.5' stroke-width='.6'/><circle id='mound' cx='38' cy='42.5' r='3' fill='#7a5a3a' fill-opacity='.45'/>"
        +"<rect x='38.3' y='14' width='2.2' height='2.2' fill='#ffffff' fill-opacity='.7'/><rect x='65.7' y='41.4' width='2.2' height='2.2' fill='#ffffff' fill-opacity='.7'/><rect x='38.3' y='68.8' width='2.2' height='2.2' fill='#ffffff' fill-opacity='.7'/><path d='M10.6 41.4h2.8v2.2l-1.4 1-1.4-1z' fill='#ffffff' fill-opacity='.8'/>"
        +"<path id='grass-arc' d='M105.8 0A103 103 0 0 1 105.8 85' fill='none' stroke='#ffffff' stroke-opacity='.3' stroke-width='.5' stroke-dasharray='2 2'/><path id='warning-track' d='M186.9 0A180 180 0 0 1 186.9 85' fill='none' stroke='#b08a5a' stroke-opacity='.55' stroke-width='3'/></g>"),
      bg:'radial-gradient(ellipse at 15% 50%,#1e3b25 0%,#14301b 55%,#0d2013 100%)'},
    court:{label:'Terrain de basketball',border:'#e9d6b8',radius:'2%/5%',icol:'12.8%',
      zones:{top:10,bottom:10,L:{left:'calc(3% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'3%'}},
      svg:SV("<g id='t-court' fill='none' "+W+" stroke-opacity='.5' stroke-width='.6'><line id='halfway' x1='100' y1='0' x2='100' y2='85'/><circle id='centre' cx='100' cy='42.5' r='12'/>"
        +"<rect id='key-l' x='0' y='28.6' width='41.4' height='27.8' fill='#c0632a' fill-opacity='.2'/><rect id='key-r' x='158.6' y='28.6' width='41.4' height='27.8' fill='#c0632a' fill-opacity='.2'/><circle cx='41.4' cy='42.5' r='10'/><circle cx='158.6' cy='42.5' r='10'/>"
        +"<path id='three-l' d='M0 4.5H11.25A38 38 0 0 1 11.25 80.5H0'/><path id='three-r' d='M200 4.5H188.75A38 38 0 0 0 188.75 80.5H200'/>"
        +"<circle cx='8' cy='42.5' r='1.6' stroke='#e07b39' stroke-opacity='.9'/><circle cx='192' cy='42.5' r='1.6' stroke='#e07b39' stroke-opacity='.9'/></g>"),
      bg:'repeating-linear-gradient(90deg,rgba(255,255,255,.02) 0 3%,rgba(0,0,0,.03) 3% 6%),radial-gradient(ellipse at 50% 50%,#3a2a1a 0%,#2c1f13 62%,#20160d 100%)'},
    rugby:{label:'Terrain de rugby',border:'#dbeed6',radius:'2%/5%',icol:'20%',
      zones:{top:12,bottom:12,L:{left:'calc(8.33% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'8.33%'}},
      svg:SV("<g id='t-rugby' fill='none' "+W+" stroke-opacity='.5' stroke-width='.6'><rect id='ingoal-l' x='0' y='0' width='16.67' height='85' fill='#ffffff' fill-opacity='.05' stroke='none'/><rect id='ingoal-r' x='183.33' y='0' width='16.67' height='85' fill='#ffffff' fill-opacity='.05' stroke='none'/>"
        +"<line id='try-l' x1='16.67' y1='0' x2='16.67' y2='85' stroke-width='1'/><line id='try-r' x1='183.33' y1='0' x2='183.33' y2='85' stroke-width='1'/><line id='l22-l' x1='53.3' y1='0' x2='53.3' y2='85'/><line id='l22-r' x1='146.7' y1='0' x2='146.7' y2='85'/>"
        +"<line id='halfway' x1='100' y1='0' x2='100' y2='85' stroke-width='.9'/><line x1='83.3' y1='0' x2='83.3' y2='85' stroke-dasharray='3 3'/><line x1='116.7' y1='0' x2='116.7' y2='85' stroke-dasharray='3 3'/><line x1='25' y1='0' x2='25' y2='85' stroke-dasharray='1.5 4'/><line x1='175' y1='0' x2='175' y2='85' stroke-dasharray='1.5 4'/>"
        +"<path id='posts' d='M16.67 38.5v8M183.33 38.5v8M14.5 38.5h4.3M181.2 38.5h4.3' stroke-opacity='.8' stroke-width='.9'/></g>"),
      bg:'radial-gradient(ellipse at 50% 50%,#1d3a22 0%,#142b18 62%,#0d1f11 100%)'},
    oval:{label:'Terrain de cricket',border:'#dbe8cf',radius:'18%/50%',icol:'14.8%',
      zones:{top:14,bottom:14,L:{left:'calc(9.5% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'9.5%'}},
      svg:SV("<g id='t-oval' fill='none'><ellipse id='boundary' cx='100' cy='42.5' rx='95' ry='40' stroke='#ffffff' stroke-opacity='.45' stroke-width='.6' stroke-dasharray='2 1.5'/><ellipse id='inner-circle' cx='100' cy='42.5' rx='52' ry='30' stroke='#ffffff' stroke-opacity='.3' stroke-width='.5' stroke-dasharray='1.5 2'/>"
        +"<rect id='strip' x='88' y='38' width='24' height='9' fill='#b89a6a' fill-opacity='.3' stroke='none'/><path id='creases' d='M90.5 37v11M109.5 37v11M88 39.5v6M112 39.5v6' stroke='#ffffff' stroke-opacity='.6' stroke-width='.5'/></g>"),
      bg:'radial-gradient(ellipse at 50% 50%,#1f3d22 0%,#152d18 60%,#0e2010 100%)'},
    galerie:{label:'Galerie (diptyque)',border:'#8c7a5b',radius:'2%/4%',icol:'20%',
      zones:{top:12,bottom:12,L:{left:'calc(3% + 6px)',right:'calc(51.5% + 5px)'},R:{left:'51.5%',right:'3%'}},
      svg:SV("<g id='t-galerie' fill='none' stroke='#c9a96a'><rect id='canvas-l' x='5' y='5' width='92' height='75' stroke-opacity='.55' stroke-width='.8'/><rect id='canvas-r' x='103' y='5' width='92' height='75' stroke-opacity='.55' stroke-width='.8'/>"
        +"<line id='mat' x1='121.2' y1='8' x2='121.2' y2='77' stroke-opacity='.25' stroke-width='.4'/><path id='wire' d='M30 5L51 1L72 5M128 5L149 1L170 5' stroke-opacity='.3' stroke-width='.4'/></g>"),
      bg:'radial-gradient(ellipse at 50% 40%,#2a241d 0%,#1e1a15 62%,#15120e 100%)'},
    piste:{label:'Piste (aéroport)',border:'#cfd6de',radius:'3%/7%',icol:'20%',
      zones:{top:12,bottom:12,L:{left:'calc(7% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'7%'}},
      svg:SV("<g id='t-piste' "+W+"><path id='edges' d='M0 5h200M0 80h200' stroke-opacity='.5' stroke-width='.6'/><line id='centreline' x1='16' y1='42.5' x2='184' y2='42.5' stroke-opacity='.45' stroke-width='.7' stroke-dasharray='6 5'/>"
        +"<path id='threshold-l' d='M4 10h9M4 17h9M4 24h9M4 61h9M4 68h9M4 75h9' stroke-opacity='.45' stroke-width='2.4'/><path id='threshold-r' d='M187 10h9M187 17h9M187 24h9M187 61h9M187 68h9M187 75h9' stroke-opacity='.45' stroke-width='2.4'/>"
        +"<path id='aiming' d='M40 30h12M40 55h12M148 30h12M148 55h12' stroke-opacity='.2' stroke-width='3'/></g>"),
      bg:'radial-gradient(ellipse at 50% 50%,#262b31 0%,#1c2025 62%,#14171b 100%)'},
    neutre:{label:'Cadre neutre',border:'#9fb3c8',radius:'6%/14%',icol:'14%',
      zones:{top:12,bottom:12,L:{left:'calc(4% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'4%'}},
      svg:SV("<g id='t-neutre' fill='none' stroke='#9fb3c8'><line id='divider' x1='100' y1='6' x2='100' y2='79' stroke-opacity='.35' stroke-width='.6'/><rect id='inset' x='5' y='4' width='190' height='77' rx='9' ry='9' stroke-opacity='.18' stroke-width='.5'/></g>"),
      bg:'radial-gradient(ellipse at 50% 50%,#17222f 0%,#111a25 62%,#0b121b 100%)'}
  };
  /* étage → terrain (sports : le sport ; champs : un cadre thématique ou neutre ; Finance : la patinoire, comme en v21.69) */
  var FLOOR={nhl:'rink',nfl:'gridiron',mlb:'diamond',football:'pitch'};
  function root(id){var by=window.UM_FLOOR_BY||{},x=id,n=0;while(x&&n++<40){if(x==='art'||x==='music'||x==='moma'||x==='cleveland')return 'art';if(x==='health'||String(x).indexOf('sante')===0)return 'health';if(String(x).indexOf('travel')===0)return 'travel';if(x==='sports')return 'sports';if(x==='world')return 'world';var f=by[x];if(!f||!f.parent)break;x=f.parent}return ''}
  function sportByName(n){n=String(n||'');
    if(/\b(LNH|NHL)\b|hockey/i.test(n))return 'rink';if(/\bNFL\b|football am[ée]ricain/i.test(n))return 'gridiron';if(/\b(FIFA)\b|^football|soccer/i.test(n))return 'pitch';
    if(/\bMLB\b|baseball/i.test(n))return 'diamond';if(/basket/i.test(n))return 'court';if(/rugby/i.test(n))return 'rugby';if(/cricket/i.test(n))return 'oval';return ''}
  function of(sysId,ref){sysId=String(sysId||'');
    if(FLOOR[sysId])return FLOOR[sysId];if(sysId.indexOf('fb-')===0)return 'pitch';
    var r=root(sysId);
    if(r==='sports'){return (ref&&ref.kind===2&&sportByName(ref.name))||'neutre'}
    if(r==='art')return 'galerie';if(r==='health')return 'neutre';if(r==='travel')return 'piste';
    return 'rink'} /* Finance et tout le reste : la patinoire (repli, identique à v21.69) */
  function render(L,R){return '<div class="crk-l">'+L+'</div><div class="crk-r">'+R+'</div>'}
  function enc(s){return encodeURIComponent(s).replace(/'/g,'%27')}
  function css(){var o=[];Object.keys(T).forEach(function(k){var t=T[k];if(t.base)return;var s='#tip.um-card[data-terrain="'+k+'"]',z=t.zones;
      o.push(s+'{border-color:'+t.border+';border-radius:'+t.radius+';background:url("data:image/svg+xml,'+enc(t.svg)+'") center/100% 100% no-repeat,'+t.bg+'}');
      o.push(s+' .crk-l{left:'+z.L.left+';right:'+z.L.right+';top:'+z.top+'px;bottom:'+z.bottom+'px}');
      o.push(s+' .crk-r{left:'+z.R.left+';right:'+z.R.right+';top:'+z.top+'px;bottom:'+z.bottom+'px}');
      o.push(s+' .crk-r .ca{grid-template-columns:'+t.icol+' minmax(0,1fr) auto}');
      o.push(s+' .crk-r>.ck,'+s+' .crk-r>.cold{margin-left:'+t.icol+'}')});
    o.push('#tip.um-card[data-terrain].pinned{border-color:#e8c872;box-shadow:0 0 0 1px #e8c872,0 6px 24px rgba(0,0,0,.55)}');return o.join('\n')}
  function install(){if(document.getElementById('um-terrain-css'))return;var st=document.createElement('style');st.id='um-terrain-css';st.textContent=css();(document.head||document.documentElement).appendChild(st)}
  install();
  window.UM_TERRAIN={registry:T,of:of,render:render,css:css,keys:Object.keys(T)};
})();
