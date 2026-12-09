# Build um/engine/data/lib-nfl.js from nflverse stats_player_reg_<season>.csv (CC-BY 4.0). Claude, 9 Dec 2026.
import csv, json, sys, hashlib, os
src=sys.argv[1]; out=sys.argv[2]
T=['2024','2025']
f=lambda r,k: float(r[k]) if r.get(k) not in (None,'','NA') else 0.0
COLS=['yds','defa','pts','epa','fd','tfl','to','ret','fpts','g']
LINES=[('yds','Offensive yards per game (passing + rushing + receiving)','dec2'),('defa','Defensive plays per game (tackles, assists, sacks, passes defended, interceptions)','dec2'),
 ('pts','Points produced per game (6 × touchdowns + 3 × field goals + extra points)','dec2'),('epa','Expected points added per game (passing + rushing + receiving)','dec2'),
 ('fd','First downs per game','dec2'),('tfl','Tackles for loss per game','dec2'),('to','Turnovers per game (interceptions thrown + fumbles lost)','dec2'),
 ('ret','Return yards per game (punts + kickoffs)','dec2'),('fpts','Fantasy points per game (PPR)','dec2'),('g','Games played','int')]
def row(r):
    g=f(r,'games')
    if g<=0: return None
    v={'yds':(f(r,'passing_yards')+f(r,'rushing_yards')+f(r,'receiving_yards'))/g,
       'defa':(f(r,'def_tackles_solo')+f(r,'def_tackle_assists')+f(r,'def_sacks')+f(r,'def_pass_defended')+f(r,'def_interceptions'))/g,
       'pts':(6*(f(r,'passing_tds')+f(r,'rushing_tds')+f(r,'receiving_tds')+f(r,'def_tds')+f(r,'special_teams_tds')+f(r,'fumble_recovery_tds'))+3*f(r,'fg_made')+f(r,'pat_made'))/g,
       'epa':(f(r,'passing_epa')+f(r,'rushing_epa')+f(r,'receiving_epa'))/g,
       'fd':(f(r,'passing_first_downs')+f(r,'rushing_first_downs')+f(r,'receiving_first_downs'))/g,
       'tfl':f(r,'def_tackles_for_loss')/g,
       'to':(f(r,'passing_interceptions')+f(r,'sack_fumbles_lost')+f(r,'rushing_fumbles_lost')+f(r,'receiving_fumbles_lost'))/g,
       'ret':(f(r,'punt_return_yards')+f(r,'kickoff_return_yards'))/g,
       'fpts':f(r,'fantasy_points_ppr')/g,'g':g}
    return [round(v[c],4) if c!='g' else int(g) for c in COLS]
S={};shas={}
for k,t in enumerate(T):
    p=os.path.join(src,f'stats_player_reg_{t}.csv'); shas[t]=hashlib.sha256(open(p,'rb').read()).hexdigest()
    for r in csv.DictReader(open(p,encoding='utf-8')):
        st=row(r)
        if st is None: continue
        d=S.setdefault(r['player_id'],{'s':r['player_display_name'] or r['player_name'],'id':r['player_id'],'tm':[None,None],'pg':[None,None],'po':[None,None],'st':[None,None]})
        d['tm'][k]=r['recent_team']; d['pg'][k]=r['position_group'] or None; d['po'][k]=r['position'] or None; d['st'][k]=st
        d['s']=r['player_display_name'] or d['s']
c2=[];IX={}
def card(cid,ty,name,short):
    if cid not in IX: IX[cid]=len(c2); c2.append({'id':cid,'ty':ty,'name':name,'short':short})
    return IX[cid]
# v21.54 (Éric, voice, 23 h 52): « the Class 2s are only defined by the columns given by the data set » — recent_team, position_group, position; nothing added.
teams=sorted({d['tm'][k] for d in S.values() for k in (0,1) if d['tm'][k]})
for t in teams: card('team:'+t,'team',t,t)
for p in sorted({d['pg'][k] for d in S.values() for k in (0,1) if d['pg'][k]}): card('pg:'+p,'pg',p,p)
for p in sorted({d['po'][k] for d in S.values() for k in (0,1) if d['po'][k]}): card('pos:'+p,'pos',p,p)
rows=[]
for pid,d in sorted(S.items(),key=lambda x:x[1]['s']):
    mem=set()
    for k in (0,1):
        if d['tm'][k]: mem.add(IX['team:'+d['tm'][k]])
        if d['pg'][k]: mem.add(IX['pg:'+d['pg'][k]])
        if d['po'][k]: mem.add(IX['pos:'+d['po'][k]])
    pg=d['pg'][1] or d['pg'][0]
    t0,t1=d['tm']
    rows.append({'s':d['s'],'id':pid,'sg':t1 or t0,'a':(t0 or '—')+' → '+(t1 or '—'),'g':[pg or '[INCOMPLET]'],'st':d['st'],'c2':sorted(mem)})
both=sum(1 for r in rows if r['st'][0] and r['st'][1])
n0=sum(1 for r in rows if r['st'][0]); n1=sum(1 for r in rows if r['st'][1])
source=(f"American football — NFL regular seasons, two takes: T₀ = 2024 ({n0} players), T₁ = 2025 ({n1} players); {len(rows)} players in all, {both} at both takes. "
 f"Source: nflverse-data, release stats_player, files stats_player_reg_2024.csv (SHA-256 <code>{shas['2024'][:8]}…{shas['2024'][-4:]}</code>) and stats_player_reg_2025.csv "
 f"(<code>{shas['2025'][:8]}…{shas['2025'][-4:]}</code>), read by Claude on 9 Dec 2026; licence CC-BY 4.0, © nflverse. Every value is per game played. "
 "Class 2 = the dataset's own columns only: recent_team (32 teams), position_group, position; nothing added. Team of a take = the player's last team that season (a mid-season trade is not split) [À VÉRIFIER]. "
 "Offensive linemen have no counted statistics in the source: their values are 0, not missing [INCOMPLET]. A passing touchdown counts for the passer and the receiver. No logo, no photo: the sign on the object is the team code.")
lib={'id':'nfl','kind':'cols','silo':'Sports · American football','name':'NFL · 2024 → 2025','fbParent':'sports','source':source,
 'data':{'two':True,'sigle':True,'dates':T,'unit':'players','cols':COLS,'lines':[{'id':i,'label':l,'fmt':fm} for i,l,fm in LINES],
  'assign':['yds','defa','pts','epa','fd','tfl','to','ret','fpts','km'],'kmAlt':'g',
  'ctype':{'team':{'label':'Team','plural':'teams'},'pg':{'label':'Position group','plural':'position groups'},'pos':{'label':'Position','plural':'positions'}},
  'c2':c2,'t':rows}}
js='/* um/engine/data/lib-nfl.js — Hub v21.54 — Claude, 9 Dec 2026. Éric, voice, 8 Dec 2026, 23 h 50: American football as its own sport (« the Vikings, the Steelers … it is completely a universe »). Built by build_nfl.py from nflverse (CC-BY 4.0). */\nwindow.LIB = window.LIB || [];\nwindow.LIB.push('+json.dumps(lib,ensure_ascii=False,separators=(',',':'))+');\n'
open(out,'w',encoding='utf-8').write(js)
print('players',len(rows),'T0',n0,'T1',n1,'both',both,'c2',len(c2),'bytes',len(js.encode()))
