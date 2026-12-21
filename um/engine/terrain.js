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
    tableau:{paint:1,label:'Tableau noir (translucide)',border:'#8fa197',radius:'2%/5%',icol:'14%',extra:'-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)',
      zones:{top:12,bottom:12,L:{left:'calc(4% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'4%'}},
      svg:SV("<g id='t-tableau' fill='none' stroke='#e9efe9'><line id='divider' x1='100' y1='7' x2='100' y2='78' stroke-opacity='.22' stroke-width='.5'/><path id='chalk-tray' d='M3 82.2h194' stroke-opacity='.18' stroke-width='.9'/><path id='smudge' d='M14 20c18-3 30 2 44-1M126 64c20 2 36-2 54 1' stroke-opacity='.05' stroke-width='5' stroke-linecap='round'/></g>"),
      bg:'radial-gradient(ellipse at 30% 35%,rgba(255,255,255,.05) 0%,rgba(255,255,255,0) 55%),linear-gradient(160deg,rgba(34,50,43,.95) 0%,rgba(26,40,34,.95) 60%,rgba(20,32,27,.97) 100%)'},
    neutre:{label:'Cadre neutre',border:'#9fb3c8',radius:'6%/14%',icol:'14%',
      zones:{top:12,bottom:12,L:{left:'calc(4% + 4px)',right:'calc(50% + 5px)'},R:{left:'50%',right:'4%'}},
      svg:SV("<g id='t-neutre' fill='none' stroke='#9fb3c8'><line id='divider' x1='100' y1='6' x2='100' y2='79' stroke-opacity='.35' stroke-width='.6'/><rect id='inset' x='5' y='4' width='190' height='77' rx='9' ry='9' stroke-opacity='.18' stroke-width='.5'/></g>"),
      bg:'radial-gradient(ellipse at 50% 50%,#17222f 0%,#111a25 62%,#0b121b 100%)'}
  };
  /* étage → terrain (sports : le sport ; champs : un cadre thématique ou neutre ; Finance : aucun cadre (nu) depuis v21.72) */
  var FLOOR={nhl:'rink',nfl:'gridiron',mlb:'diamond',football:'pitch',nba:'court',rugby:'rugby',cricket:'oval'};
  function root(id){var by=window.UM_FLOOR_BY||{},x=id,n=0;while(x&&n++<40){if(x==='art'||x==='music'||x==='moma'||x==='cleveland')return 'art';if(x==='health'||String(x).indexOf('sante')===0)return 'health';if(String(x).indexOf('travel')===0)return 'travel';if(x==='sports')return 'sports';if(x==='world')return 'world';var f=by[x];if(!f||!f.parent)break;x=f.parent}return ''}
  function sportByName(n){n=String(n||'');
    if(/\b(LNH|NHL)\b|hockey/i.test(n))return 'rink';if(/\bNFL\b|football am[ée]ricain/i.test(n))return 'gridiron';if(/\b(FIFA)\b|^football|soccer/i.test(n))return 'pitch';
    if(/\bMLB\b|baseball/i.test(n))return 'diamond';if(/\bNBA\b|basket/i.test(n))return 'court';if(/rugby/i.test(n))return 'rugby';if(/\bIPL\b|cricket/i.test(n))return 'oval';return ''}
  function of(sysId,ref){sysId=String(sysId||'');
    if(FLOOR[sysId])return FLOOR[sysId];if(sysId.indexOf('fb-')===0)return 'pitch';
    var r=root(sysId);
    if(r==='world')return 'tableau'; /* v21.72 (Éric, voix, 14 déc. 2026, 17 h 11, remplace l'ordre de 4 h 35 « Finance sans cadre ») : Finance = tableau noir translucide */
    if(r==='sports'){return (ref&&ref.kind===2&&sportByName(ref.name))||'neutre'}
    if(r==='art')return 'galerie';if(r==='health')return 'neutre';if(r==='travel')return 'piste';
    return 'neutre'} /* v21.72 (Éric, voix, 14 déc. 2026, 17 h 11) : « in finance, we have a blackboard, like translucent blackboard. We don't have an ice rink. » Finance : le tableau noir translucide ; la patinoire reste au hockey seul. Tout le reste (hors art, santé, voyage, sports, déjà nommés plus haut) : inchangé, cadre neutre. */

  /* v21.72-fields (Éric, voix, 14 déc. 2026, 15 h 12) : « find and prepare the hovering window for the football American and soccer European …
     a basketball field with the positions ». Comme la patinoire (hkRink) : le terrain du sport, chaque position nominale marquée, celle de
     l'objet allumée. Positions = les seules valeurs déjà dans les données du Hub (NFL : colonne position de nflverse ; MLB : POS de Lahman).
     Soccer et basket : positions préparées, aucune donnée de joueurs dans le Hub [INCOMPLET]. Schéma nominal, pas un suivi en match.
     Sens : propre but / panier / marbre à gauche. */
  var POS={
    rink:{spots:{L:[100,21,'ailier gauche'],C:[100,42.5,'centre'],R:[100,64,'ailier droit'],D:[66,42.5,'défenseur'],G:[16,42.5,'gardien']},alias:{LW:'L',RW:'R',F:'C',CENTRE:'C','AILIER GAUCHE':'L','AILIER DROIT':'R','DÉFENSEUR':'D',DEFENSEUR:'D',GARDIEN:'G'}},
    gridiron:{spots:{QB:[86,42.5,'quart-arrière'],RB:[75,42.5,'demi offensif'],FB:[80.5,49,'arrière'],C:[96.5,42.5,'centre'],G:[96.5,35.5,'garde'],OT:[96.5,28.5,'bloqueur'],TE:[96.5,20,'ailier rapproché'],WR:[96.5,7,'receveur éloigné'],
      DT:[103.5,38.5,'plaqueur'],NT:[103.5,45,'plaqueur nez'],DE:[103.5,27,'ailier défensif'],LB:[114,42.5,'secondeur'],OLB:[114,26,'secondeur extérieur'],CB:[105,7,'demi de coin'],S:[132,42.5,'maraudeur'],DB:[124,20,'demi défensif'],
      K:[78,66,'botteur'],P:[66,62,'dégageur'],LS:[96.5,56,'centre-arrière']},
      alias:{OL:'C',DL:'DT',ILB:'LB',MLB:'LB',SAF:'S',FS:'S',SS:'S'}},
    diamond:{spots:{P:[38,42.5,'lanceur'],C:[8,42.5,'receveur'],'1B':[42,66,'premier but'],'2B':[61,53,'deuxième but'],SS:[61,32,'arrêt-court'],'3B':[42,19,'troisième but'],OF:[128,42.5,'voltigeur'],DH:[16,52,'frappeur désigné']},alias:{LF:'OF',CF:'OF',RF:'OF'}},
    pitch:{spots:{GK:[6,42.5,'gardien'],DF:[30,42.5,'défenseur'],MF:[60,42.5,'milieu'],FW:[86,42.5,'attaquant']},alias:{G:'GK',D:'DF',M:'MF',F:'FW',GOA:'GK',DEF:'DF',MID:'MF',FWD:'FW'}},
    court:{spots:{PG:[64,42.5,'meneur'],SG:[46,14,'arrière'],SF:[46,71,'ailier'],PF:[28,62,'ailier fort'],C:[18,42.5,'pivot']},alias:{G:'SG',F:'SF'}},
    rugby:{spots:{PROP:[94,30,'pilier'],HOOKER:[94,42.5,'talonneur'],LOCK:[82,42.5,'deuxième ligne'],'BACK ROW':[74,56,'troisième ligne'],'SCRUM-HALF':[66,42.5,'demi de mêlée'],'FLY-HALF':[58,34,'demi d\'ouverture'],CENTRE:[46,24,'centre'],WING:[40,74,'ailier'],FULLBACK:[24,42.5,'arrière']},alias:{PR:'PROP',HK:'HOOKER',LK:'LOCK',FL:'BACK ROW',FLANKER:'BACK ROW','NUMBER 8':'BACK ROW',N8:'BACK ROW',SH:'SCRUM-HALF',FH:'FLY-HALF',CT:'CENTRE',WG:'WING',FB:'FULLBACK'}},
    oval:{spots:{BAT:[92,42.5,'batteur'],BWL:[116,42.5,'lanceur'],AR:[104,24,'polyvalent'],WK:[78,42.5,'gardien de guichet']},alias:{BATTER:'BAT',BOWLER:'BWL','ALL-ROUNDER':'AR','WICKET-KEEPER':'WK'}}
  };
  function posKey(key,code){var P=POS[key];if(!P||!code)return '';code=String(code).toUpperCase();return P.spots[code]?code:(P.alias[code]||'')}
  /* 14 déc. 2026, 15 h 15 – 15 h 22 (Éric, carte de choix) : le point de position va « on the rink frame itself », pas dans une boîte.
     Même règle partout : une couche posée sur le cadre de la carte (même viewBox 200 × 85 que le fond, preserveAspectRatio none), sous le texte. */
  function field(key,code){var P=POS[key],t=T[key];if(!P||!t)return '';var k=posKey(key,code);if(!k)return '';var lab=P.spots[k][2];
    var dots=Object.keys(P.spots).map(function(c){var p=P.spots[c];return c===k?"<circle cx='"+p[0]+"' cy='"+p[1]+"' r='7' fill='#a6dcff' opacity='.25'/><circle cx='"+p[0]+"' cy='"+p[1]+"' r='3.2' fill='#eaf6ff'/>":"<circle cx='"+p[0]+"' cy='"+p[1]+"' r='2.2' fill='none' stroke='#c9d6e6' stroke-opacity='.5' stroke-width='.6'/>"}).join('');
    return "<div class='cpos' data-pos='"+k+"'><svg viewBox='0 0 200 85' preserveAspectRatio='none' role='img' aria-label='"+t.label+" : position nominale, "+lab+"'>"+dots+"</svg></div>"}
  function label(key,code){var k=posKey(key,code);return k?POS[key].spots[k][2]:''}
  function render(L,R,X){return (X||'')+'<div class="crk-l">'+L+'</div><div class="crk-r">'+R+'</div>'}
  function enc(s){return encodeURIComponent(s).replace(/'/g,'%27')}
  /* v21.72: the card grows with its content; the corners keep the size they had on the 460 × 196 card (percent → px), so no text falls outside the boards */
  /* v21.73: the card is back to 460 × 196 (Éric, 14 déc. 19 h 33); corners return to percent so they shrink with the card on a phone, as in v21.71 */
  function rad(v){return v}
  function radPx(v){var h=String(v).split('/'),x=h[0].trim().split(/\s+/),y=(h[1]||h[0]).trim().split(/\s+/);var px=function(a,full){return /%$/.test(a)?Math.round(parseFloat(a)/100*full)+'px':a};
    return x.map(function(a){return px(a,460)}).join(' ')+' / '+y.map(function(a){return px(a,196)}).join(' ')}
  /* v21.77 (Éric, voix, 15 déc. 2026, 17 h 05) : fond de la carte +5 points d’opacité. Les terrains de sport n’avaient aucun fond (alpha 0 depuis v21.72) : ils passent à 0,05 ; le tableau noir de Finance passe de 0,80 / 0,80 / 0,82 à 0,85 / 0,85 / 0,87. */
  var SPORT={pitch:1,gridiron:1,diamond:1,court:1,rugby:1,oval:1};
  function css(){var o=[];Object.keys(T).forEach(function(k){var t=T[k];if(t.base)return;var s='#tip.um-card[data-terrain="'+k+'"]',z=t.zones;
      /* v21.72 (Éric, voix, 14 déc. 2026): transparent frame (the lines only; t.bg stays in the registry, unpainted) ; seul le tableau noir de Finance (t.paint) peint son fond translucide (Éric, 14 déc. 17 h 11) ; the halves sit in the flow */
      o.push(s+'{border-color:'+t.border+';border-radius:'+rad(t.radius)+';background:url("data:image/svg+xml,'+enc(t.svg)+'") center/100% 100% no-repeat'+(t.paint?','+t.bg+(t.extra?';'+t.extra:''):'')+(SPORT[k]?';background-color:rgba(9,14,22,.15)':'')+';padding:'+z.top+'px 0 '+z.bottom+'px}');
      o.push(s+' .crk-l{margin-left:'+z.L.left+';width:calc(100% - ('+z.L.left+') - ('+z.L.right+'))}');
      o.push(s+' .crk-r{margin-left:calc(('+z.R.left+') + ('+z.L.right+') - 100%);width:calc(100% - ('+z.R.left+') - ('+z.R.right+'))}');
      o.push(s+' .crk-r .ca{grid-template-columns:'+t.icol+' minmax(0,1fr) auto}');
      o.push(s+' .crk-r>.ck,'+s+' .crk-r>.cold{margin-left:'+t.icol+'}')});
    o.push('#tip.um-card .cpos{position:absolute;inset:0;pointer-events:none;z-index:-1}#tip.um-card .cpos svg{display:block;width:100%;height:100%}#tip.um-card .cc2{font:14px/1.3 var(--f-mono);color:#dbe3ee}#tip.um-card .cc2 em{font-style:normal;color:#9aa3b8}');
    o.push('#tip.um-card[data-terrain].pinned{border-color:#e8c872;box-shadow:0 0 0 1px #e8c872,0 6px 24px rgba(0,0,0,.55)}');return o.join('\n')}
  function install(){if(document.getElementById('um-terrain-css'))return;var st=document.createElement('style');st.id='um-terrain-css';st.textContent=css();(document.head||document.documentElement).appendChild(st)}
  install();
  /* fs : Finance et sports seulement (ordre d'Éric : art et santé parqués, zéro changement) */
  function fs(sysId){sysId=String(sysId||'');if(FLOOR[sysId]||sysId.indexOf('fb-')===0)return true;var r=root(sysId);return r==='world'||r==='sports'}
  function isSport(k){return k==='rink'||!!SPORT[k];}
  window.UM_TERRAIN={registry:T,of:of,render:render,css:css,keys:Object.keys(T),positions:POS,field:field,posLabel:label,fs:fs,isSport:isSport};
})();
