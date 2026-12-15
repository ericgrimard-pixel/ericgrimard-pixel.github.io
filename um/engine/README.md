# MANIFESTATION ENGINE — Hub v21.72

Canonical lineage: `v20.99 -> v21.00 -> v21.01 -> v21.02 -> v21.03 -> v21.04 -> v21.05 -> v21.06 -> v21.07 -> v21.08 -> v21.09 -> v21.10 -> v21.11 -> v21.12 -> v21.13 -> v21.14 -> v21.15 -> v21.16 -> v21.17 -> v21.18 -> v21.19 -> v21.20 -> v21.21 -> v21.22 -> v21.23 -> v21.24 -> v21.25 -> v21.26 -> v21.27 -> v21.28 -> v21.29 -> v21.30 -> v21.31 -> v21.32 -> v21.33 -> v21.34 -> v21.35 -> v21.36 -> v21.37 -> v21.38 -> v21.39 -> v21.40 -> v21.41 -> v21.42 -> v21.43 -> v21.44 -> v21.45 -> v21.46 -> v21.47 -> v21.48 -> v21.49 -> v21.50 -> v21.51 -> v21.52 -> v21.53 -> v21.54 -> v21.55 -> v21.56 -> v21.57 -> v21.58 -> v21.59 -> v21.60 -> v21.61 -> v21.62 -> v21.63 -> v21.63.1 -> v21.63.2 -> v21.63.3`. Next free number: `v21.64` (already used by Claude's unpushed v21.64 + v21.65 package, to be rebased on v21.63.3).


## Ce qui est nouveau en v21.72 (Éric, voix, 14 déc 2026, 3 h 30 – 3 h 43 ; local, non poussé)

- hub-interaction.js : le curseur #um-ix-vol (v21.66) est retiré : construction, peinture, __umIxVolPaint et son CSS. Les volumes du moteur (__umHLVol, um.hlvol) restent.
- index.html + terrain.js + engine.js : la carte au survol = le cadre terrain, transparent (les lignes seulement), 680 px de large, hauteur du contenu ; les moitiés sont dans le flux (plus de position absolue ni de défilement) ; .crink (petite patinoire) retirée ; informations de base à gauche, dix lignes à droite. UM_TERRAIN.of : repli = neutre (Finance comprise). La carte est en position:fixed : largeur de la scène, hauteur de toute la fenêtre ; si elle reste trop haute (téléphone), elle s’élargit sur la fenêtre ; elle évite la Fiche aussi en vue normale. Seule la liste complète déroulée (▸, des milliers de noms possibles) garde son propre défilement.
- index.html, engine.js (paintSel réduit à l’état du moteur ; gestionnaires selGhostBtn / selReset retirés), hub-v2141.js (selControls / paintSelV retirés ; la règle qui cachait la cible « Sélection » du volume de l’en-tête est levée), hub-nav.js (keepSS retiré), hub-v2151-design.css (règles #selStrip retirées) : la bande brune #selStrip n’existe plus.
- hub-v2170.js : #um-v70-ctx entre une fois dans #um-c2-pin, sans cadre ; la ligne #um-v72-ctxh dit le nom survolé (galaxie ou entrée de la colonne) ; clic = déroule / enroule (content-visibility) ; __umV70.ctxOpen.
- seed/hub-v2172.browser.test.cjs (nouveau) ; tests ajustés : hub-interaction, hub-v2170, hub-v2141, volume-menu, hub-v2171, hub-v2169.

## Ce qui est nouveau en v21.71 (Éric, voix, 13 déc 2026, 18 h 47 : le gabarit « terrain » de la carte au survol)

- engine/terrain.js (nouveau) : window.UM_TERRAIN = { registry, of(sysId, {kind, name}), render(L, R), css(), keys }. Registre : clé → { label, svg (viewBox 200 × 85), bg, border, radius, zones { top, bottom, L { left, right }, R { left, right } }, icol, base }. Le CSS de chaque terrain est généré dans <style id="um-terrain-css"> ; la patinoire (base: true) garde le CSS de v21.69 dans index.html, sans règle générée.
- Terrains : rink (patinoire), pitch (soccer), gridiron (football américain), diamond (baseball), court (basketball), rugby, oval (cricket), galerie (art), piste (voyage), neutre.
- Câblage (of) : nhl → rink ; nfl → gridiron ; mlb → diamond ; football et fb-* → pitch ; sports → le sport de la Classe 2 (LNH, FIFA, NFL, MLB), sinon neutre ; art, music, moma, cleveland → galerie ; health et sante-* → neutre ; travel* → piste ; Finance et le reste → rink (repli). — v21.72, 4 h 35 : Finance (étage world) → « nu » : AUCUN actif visuel de contexte (ni patinoire, ni terrain, ni cadre neutre, ni SVG de zones) ; « nu » n’est pas un terrain du registre.
- engine.js : cardRink appelle UM_TERRAIN.render ; showCard pose data-terrain sur #tip (cardTerrain). index.html : la balise de terrain.js, um-build v21.71.
- seed/hub-v2171.browser.test.cjs (nouveau). seed/hub-v2169.browser.test.cjs : seule la vérification du numéro de version accepte v21.69 ou plus récent.
- hub-v2170.js (correctif, rien de retiré) : une règle CSS ajoutée, .app.noR #right #um-v70-ctx{display:none!important}. Fenêtre de droite fermée (#right en display:contents), les fentes de contexte de v21.70 (display:flex!important en couche) battaient la règle .app.noR #right>:not(#um-drawer){display:none!important} et devenaient une rangée de la grille .app qui faisait glisser la scène (hub-v2143 : « × Données de ciblage », clic non stable). Les fentes reviennent avec la fenêtre de droite.
- Rien de retiré.

## Ce qui est nouveau en v21.70 (Éric, voix, 13 déc 2026, 18 h 43 – 18 h 49 : sélection roster et planches contractées ; sur v21.69)

- engine.js : c2PickSet — les Classe 2 prises sont groupées par dimension ; union à l’intérieur d’une dimension, intersection entre dimensions (inSelObs, hlNow, repAllow). Crochets __umRelC2, __umC2All, __umC2Filter.
- hub-roster.js : main en toutes lettres sur chaque entrée (.um-hand) ; tous les postes inclus d’office ; fente « Sélection » (#um-v70-sel) et fente « Déroulé » (#um-v70-unr) côte à côte sous le gabarit ; sous-groupes repliés (nom seul, bouton .um-v70-gh) ; filtres empilés qui s’intersectent ; la liste du poste désigné s’ouvre dans la fente Déroulé.
- hub-v2170.js (nouveau) : fentes de contexte fixes (#um-v70-ctx), rangée de référence Classe 2 (#um-v70-c2row), repli de « Classe 2 · objets », « Agrégats » et « Couches » (Couches repliée par content-visibility, pas display:none).
- seed/hub-v2170.browser.test.cjs (nouveau). v21.64 et v21.65 restent réservés au paquet art.

## Ce qui est nouveau en v21.69 (Éric, voix, 13 déc 2026, 17 h 04 : la patinoire sur la carte au survol ; v21.68 retirée de la Fiche ; sur v21.68)

- Retour de la Fiche à v21.67 (eb3ee1a) : engine.js, hub-v2143.js et index.html repris de v21.67 (placeCard v21.67 : à côté du curseur, jamais sous la Fiche en Vue pleine ; layout de la Fiche en colonne) ; hub-v2168.js, sa balise script et seed/hub-v2168.browser.test.cjs retirés. Le correctif Voyage de v21.68 n'existait que pour la patinoire de la Fiche : il part avec elle.
- engine.js, cardHTML : la carte (Classe 1, 2 et 3) est rangée en deux moitiés (cardRink) : .crk-l = nom, catégorie / classe, mini-patinoire de position (hockey), listes Membres / Classe 2 / Classe 1 ; .crk-r = les dix attributs (icône, nom de l'analyse, résultat ou [INCOMPLET]) puis les lignes T₀ → T₁ de l'ancienne info-bulle. Mêmes données, même ordre dans chaque moitié.
- index.html : #tip.um-card est une patinoire de 460 × 196 au plus (bandes arrondies 14 % / 33 %, ligne rouge centrale, deux lignes bleues, deux lignes de but, creases, cercles, en SVG de fond) ; chaque moitié défile en elle-même, rien ne dépasse les bandes ; icônes entre la ligne centrale et la ligne bleue ; texte ≥ 14 px (étiquette d'analyse 12 px sous le nom) ; bordure or quand la carte est épinglée ; z-index 40 pour passer devant les petites fenêtres de la scène.
- seed/hub-v2169.browser.test.cjs (nouveau). Aucun test existant modifié.
- Rien d'ajouté ni de retiré (données, boutons, champs). v21.64 et v21.65 restent réservés au paquet art.

## Ce qui est nouveau en v21.68 (Éric, voix, 13 déc 2026 : la Fiche en patinoire horizontale ; sur v21.67)

- hub-v2168.js (nouveau) : la fenêtre Fiche (#um-fiche-win) est une patinoire (bandes arrondies, ligne centrale rouge, deux lignes bleues, deux lignes de but, creases, cercles) ; le moteur écrit #fiche comme avant (renderFiche inchangé) ; le fichier range ce qu’il écrit en deux moitiés (.um-rk-L personne : gauche → ligne centrale ; .um-rk-R analyses : icônes entre la ligne centrale et la ligne bleue droite, noms et résultats entre la ligne bleue droite et la ligne de but droite). Les nœuds sont déplacés, pas copiés : leurs écouteurs restent. Une zone trop pleine défile à l’intérieur.
- hub-v2143.js, layout : avec la patinoire, la Fiche ne prend plus une colonne à côté de la scène ; elle se pose en bande sous la scène, aussi large qu’elle (Vue pleine : bande au bas de l’écran). Sans hub-v2168.js : comme avant.
- engine.js, placeCard : la carte au survol n’utilise que la scène au-dessus de la patinoire quand celle-ci la recouvre (Vue pleine) ; hauteur max comptant aussi le remplissage et la bordure de la carte.
- seed/hub-v2168.browser.test.cjs (nouveau) ; aucun test existant modifié.
- Rien d’ajouté ni de retiré (données, boutons, champs). v21.64 et v21.65 restent réservés au paquet art.

## Ce qui est nouveau en v21.67 (Éric, voix, 12 déc 2026, 21 h 07 : la carte au survol reste accessible en ⛶ Vue pleine avec la Fiche ouverte ; sur v21.66)

- index.html : une règle CSS, `body.um-vue #tip.um-card[data-um-float][style*="display: block"]{display:block!important}` — la règle de hub-v2144 (`body.um-vue [data-um-float]:not([data-um-asked]){display:none!important}`) cachait la bulle #tip, donc la carte, en Vue pleine ; seule la carte affichée par le moteur y reste visible. Les autres bulles restent cachées comme avant.
- engine.js, `placeCard` : en Vue pleine avec la Fiche (#um-fiche-win) à l’écran, si la carte tomberait sous la Fiche, elle passe à droite, à gauche, au-dessus ou en dessous du curseur (le premier emplacement libre, jamais sur l’objet). Hors Vue pleine ou Fiche fermée : inchangé.
- hub-v2141.js, `autoOpen` : un clic sur une Classe 1 (hors Voyage) ne referme plus une Fiche ouverte (v21.66 la mettait de côté, par effet de bord : `k23` avait été étendu à la Classe 1). `k23` redevient `/^[23]:/` ; un cas `k1` ne fait rien (ni ouvrir, ni fermer). La Fiche ne s’ouvre toujours pas d’elle-même (ordre de 18 h 41).
- Rien d’ajouté ni de retiré. v21.64 et v21.65 restent réservés au paquet art.

## Ce qui est nouveau en v21.66 (Éric, voix, 12 déc 2026, 18 h 23 – 18 h 56 : carte hockey au survol + correction du piège λ ; sur v21.63.4)

- engine.js : carte au survol (`cardHTML`, `showCard`, `placeCard`, `pinCard`, `unpinCard`) dans #tip ; joueur : patinoire (`hkRink`, déplacée de la Fiche), dix attributs (icône, analyse `eff(k)`/`LINEINFO`, force = round((v+1)/2×100) %, couleur de zone `ZCOL`), catégorie ; Classe 2 : idem + membres ; conteneur de Classe 3 : contenu dynamique (`boxMembers`/`memberOf`, Classe 2 visibles par `boxOf`), Classe 2 d’abord, ordre alphabétique, 10 premiers + « + N autres » ; clic = sélection + épinglage ; « + N autres » ouvre toute la liste ; clic ailleurs / Échap = libère. Les lignes de l’ancienne bulle suivent sous la carte (rien retiré).
- engine.js, piège λ : drapeau de présence (PRES) séparé de l’inclusion dans la renormalisation (`RN`) ; les prises capturées restent présentes et visibles, exclues des réservoirs/coupes/bornes, de Z-ZERO (`collapse`), de Z0, de `c4live` et de la population relative (`relCompute`). Textes : « Piège λ armé : N contenus à T₀, M à T₁ — présents dans le piège, exclus de la renormalisation ; λ compte pour un élément de la renormalisation. »
- engine.js, λ non armé (18 h 55) : `C3T` [−1, −0,4, 0, 0,4, 1] → [−1, −0,5, 0, 0,5, 1] ; `memberOf` : un λ non armé est vide ; `z0Compute`/`c4live` : il compte pour un élément par sa place (X, Y, Z) ; aucune autre valeur inventée.
- engine.js : le curseur « Volume du fantôme » de chaque titre est retiré de la Fiche (ordre d’Éric) ; `__umGvolI` porte `S.gvolI` pour le curseur unique.
- hub-interaction.js : un seul curseur de volume en tête de la colonne droite, au-dessus de la liste des Classe 2, avec son mot (« Volume : fantôme de X / sélection / hors sélection ») et « ↺ Défauts » ; fine poignée `#um-r-tab` au bord droit.
- hub-v2141.js : la Fiche ne s’ouvre plus d’elle-même au clic d’une Classe 1.
- index.html : styles de la carte (texte ≥ 14 px).

## Ce qui est nouveau en v21.63.4 (Éric, voix, 12 déc 2026, 14 h 12 – 14 h 19 : interaction sans lignes ; sur v21.63.3)

- engine.js (crochets seulement) : les liens de la chaîne ne sont plus tracés et leur case « Liens de la chaîne » est retirée de Couches (ordre 14 h 12) ; surbrillance par lumière : un clic → l'objet et ses objets liés à 100 % solides, le reste au minimum 6 % (__umHL, __umSetHL) ; deux volumes dans / hors sélection (__umHLVol, localStorage um.hlvol) ; double clic sur une Classe 1 → __umPlace (sinon sens d'avant) ; survol → __umHoverSync ; un clic sur une Classe 1 garde le panneau de droite (la fiche) ouvert (ordre 14 h 13) ; une Classe 2 « mine » porte ★ au lieu de son nom dans la galaxie (ordre 14 h 15) ; crochets de test __umLines, __umC2Label, __umHoverRef, __umHoverKey.
- hub-roster.js : placement par double clic (plus par clic simple), place propre (poste désigné s'il convient, sinon premier poste ouvert de sa position), avance automatique au rôle suivant avec ses admissibles allumés, équipe allumée à la fin ; nom tapé allumé puis placé (nom complet unique : sans Entrée), ambigu → suggestions, inconnu → avis ; champ de saisie offert même sans poste désigné.
- hub-portfolio.js : ajout par double clic dans la galaxie quand « ＋ Ajouter des titres » est désigné ; pas d'avance automatique (pas de rôles).
- hub-interaction.js (nouveau) : survol → entrée de liste allumée et amenée à la vue ; les deux volumes en tête de la fiche.
- Test : um/seed/hub-interaction.browser.test.cjs ; hub-roster, hub-roster-sports, hub-portfolio mis à jour (double clic ; place propre).

## Ce qui est nouveau en v21.63.3 (Éric, voix, 11 déc 2026, 22 h 14 : portefeuille idéal, Finance ; sur v21.63.2)

- hub-portfolio.js (nouveau, couche extérieure, moteur inchangé ; structure propre, pas un clone de l'alignement) : fenêtre « Portefeuille idéal » sur chaque étage financier d'actions (silo Finance…, objets avec cours c ; pas l'étage monde). Titres pondérés (Σ = 100 %) en poches par secteur (champ sec). Ajout désigné par « ＋ Ajouter des titres » : liste (filtres sec et cty), symbole tapé (sans accents ni casse), clic dans la galaxie (chaîne __umPickSync). Pondération par défaut égale 1/N [INCOMPLET : pas de pondération ni de capitalisation dans les données] ; poids manuels ; un titre ajouté en mode manuel vient à 0 %. Rendement pondéré = Σ wᵢ·(c_T₁ / c_T₀ − 1), première et dernière clôture de dates[].
- Langue du Hub : en-tête .um-u-h et cadre de « Mes créations » ; nom de poche = sélectionne ses titres sans dérouler ; bouton rond .um-unroll = déroule ; nom de titre = sélection ; __umSelBtn (○/●) et __umGhostBtn (◌) sur chaque titre.
- « Accepter » : chemin de création existant (#um-mine-* → um.myClass2.v1, kindName « Portfolio » → carte « mine ») ; pondérations gardées dans localStorage um.portfolio.v1 (clé = id de la création ; schéma, T₀, T₁, poids, rendement).
- Test : um/seed/hub-portfolio.browser.test.cjs (cac40 et sp500, 1440 et 390 px).

## Ce qui est nouveau en v21.63.2 (Éric, voix, 11 déc 2026, 20 h 48 : Équipe de rêve multi-sport ; sur v21.63.1)

- hub-roster.js devient un cœur d'alignement générique + une configuration par sport (CFG : étage, postes [code, libellés, nombre, codes acceptés de la source], gabarit [INCOMPLET], ligne d'objet, filtres). Un état par sport. Mêmes identifiants d'éléments (#um-roster…) ; window.__umRoster ajoute sport(), positions() avec les codes acceptés, accepts(), source().
- LNH : inchangé (2/6/4/4/4, division, club). NFL (lib-nfl.js, colonne position) : 24 partants QB1 RB1{RB,FB} WR3 TE1 OT2{OT,OL} G2{G,OL} C1{C,OL} DE2{DE,DL} DT2{DT,NT,DL} LB3{LB,ILB,MLB,OLB} CB2{CB,DB} S2{S,FS,SAF,DB} K1 P1 ; filtre équipe (sg) ; division/conférence [INCOMPLET]. MLB (lib-mlb.js, colonne POS) : C 1B 2B 3B SS, LF/CF/RF {OF}, DH {C,1B,2B,3B,SS,OF}, SP5 {P}, RP8 {P} ; filtres ligue (lg) et équipe (sg) ; division [INCOMPLET]. Football (football, fb-*) : GK1 D4 M4 F2 affichés, [INCOMPLET] aucun joueur (Classe 1 = club, silos.js) : club refusé, Accepter fermé.
- « Accepter » : même chemin de création (#um-mine-* → um.myClass2.v1 → carte « mine »), kindName « Dream team », parts du seul étage.
- Audit de cohérence (Éric, voix, 22 h 17) : `details` / `summary` remplacé par div.um-u-row + span.um-u-h (en-tête de « Mes créations ») + bouton rond .um-unroll (▸ / ▾) qui enroule / déroule ; cadre aligné sur #um-u-mine (fond #0a1019, bordure du haut, padding-top 3px, gap 8px). Le nom ne déroule rien (règle v21.53). Tests ajoutés (nom contre rond).
- Cricket : objet témoin seulement (silos.js placeholders), aucune donnée de joueurs : [INCOMPLET], aucune configuration ajoutée.
- Note : un clic sur un objet de Classe 1 dans la galaxie ferme les deux panneaux (.app.noL.noR, règle existante v21.27 / v21.53) ; la fenêtre d'alignement est dans le panneau de droite et se rouvre avec #tgR. Comportement du Hub inchangé.
- Tests : seed/hub-roster.browser.test.cjs (LNH) et seed/hub-roster-sports.browser.test.cjs (NFL, MLB, football ; 1440 et 390 px).

## Ce qui est nouveau en v21.63.1 (Éric, voix, 11 déc 2026 : alignement hockey, décisions de 19 h 35 ; sur v21.63)

- hub-roster.js (nouveau, couche extérieure, moteur inchangé) : fenêtre « Alignement · LNH » sous « Mes créations · Classe 2 », visible sur l'étage LNH seulement. 20 postes, ouverts par poste (gabarit LNH standard 2 G, 6 D, 4 C, 4 AG, 4 AD, [INCOMPLET] : absent des données). Clic sur un poste : sous lui, les joueurs du poste (champ pos), filtres division et club (dernier club de la prise la plus récente, champ cl), champ de nom tapé (sans accents ni casse, suggestions du poste désigné). Assignation par la liste, le nom tapé ou un clic dans la galaxie (chaîne __umPickSync) : même objet du moteur (__umSelect). Autre poste refusé avec message ; poste suivant désigné ; poste rempli redésignable. « Accepter » : chemin de création existant (#um-mine-new → #um-mine-add → #um-mine-name → #um-mine-go → um.myClass2.v1 → __umRemanifest → carte « mine »). Retiré (ordre d'Éric) : le filtre pays d'origine de la version locale non poussée.
- Test : um/seed/hub-roster.browser.test.cjs.

## Ce qui est nouveau en v21.63 (YB1 → Claude, 10 déc 2026, 11 h 20 : salaire dans la liste d'analyses, pas sur la fiche pays ; sur v21.62)

- engine.js : ficheLines(j0, j1) ajoute à la fiche de Classe 1 de tout étage à colonnes un bloc « Lignes de Fiche » (déplié) : chaque ligne de DATA.lines qui n'est pas sur un des dix attributs, T₀ → T₁, formatée par fmt(). Case vide = [INCOMPLET] (or), ligne vide aux deux prises atténuée. Rien d'imputé ; axes et géométrie inchangés. Vaut partout : Santé · Countries (PIB, GES, CO₂, énergie, universités, salaire), Villes (x_), MLB (b_), MoMA, Cleveland, Voyage.
- Test : um/seed/hub-v2163.browser.test.cjs.

## Ce qui est nouveau en v21.62 (Éric, voix, 10 déc 2026, 17 h 16 : rien de santé sur les musées, de l'information sur les œuvres à la place ; sur v21.61)

- lib-country-birth.js : aucun étage dont le silo commence par « Art » ne reçoit de lignes pays (retire les 24 lignes `b_` de MoMA). MLB inchangé.
- data/build_art_lines.py : lit les fichiers bruts des musées (um/data/art) et écrit les lignes de Fiche sur les œuvres (MoMA 12, Cleveland 11), par Classe 1 et par prise. build_moma.py et build_cleveland.py prennent ce fichier en troisième argument ; lib-moma.js et lib-cleveland.js reconstruits (reproduits deux fois à l'octet). Jamais sur un axe ; engine.js inchangé.

## Ce qui est nouveau en v21.61 (Éric, voix, 10 déc 2026, 11 h 15 : le Cleveland Museum of Art dans Art, sur v21.60)

- data/lib-cleveland.js (construit par data/build_cleveland.py depuis cleveland-art_collections_2025-2026.csv, SHA-256 d112a6f3…6e65) : étage `cleveland` sous `art`. Classe 1 = collection (195) ; X objets, Y année médiane de création, Z % cités ; T₀ 2025 / T₁ 2026 ; Classe 2 department, clé `div` (couche que le moteur montre à l'ouverture ; engine.js inchangé). silos.js : Art porte Musique, MoMA, Cleveland. floors.js : enfant `cleveland`.

## Ce qui est nouveau en v21.60 (Éric, voix, 10 déc 2026, 11 h 13 : le MoMA va dans l'étage Art, sur v21.59)

- data/lib-moma.js (construit par data/build_moma.py depuis moma-art_artists_2020-2026.csv, SHA-256 5b0073fa…805d) : étage `moma` sous `art`, à côté de `music`. Classe 1 = artiste ; X œuvres détenues, Y hauteur médiane (cm), Z année médiane d'acquisition ; T₀ 2020 / T₁ 2026 ; Classe 2 Nationality (`cty`) et Gender (`gen`). [PROPOSITION] 1 677 artistes à au moins 15 œuvres à une prise. silos.js : la Classe 4 Art porte Musique et MoMA. floors.js : enfant `moma`. lib-country-birth.js : noms de nationalité MoMA rattachés aux pays ; étiquette prise de la colonne (Nationality / Birth country) ; un étage sans aucun pays rattaché ne reçoit rien. engine.js inchangé.

## Ce qui est nouveau en v21.59 (Éric, voix, 9 déc 2026, 21 h 55 : toute la transversalité possible, sur v21.58)

- Pays de naissance : data/lib-country-birth.js (écrit à la main : table de noms + boucle, aucune donnée propre). Tout étage à colonnes dont une Classe 2 est de type `cty` (MLB birthCountry) reçoit, préfixe `b_`, les lignes de window.UM_COUNTRY et window.UM_COUNTRY_WAGES à la valeur de 2024, aux deux prises. 1 756 / 1 798 joueurs ; [INCOMPLET] ABW, CUW, GUM, PRI, TWN ; [À VÉRIFIER] England → GBR. Jamais assignées : engine.js, floors.js et la géométrie inchangés. Chargé après lib-country-wages.js.

## Ce qui est nouveau en v21.58 (Éric, voix, 10 déc 2026, 0 h 24, sur v21.57)

- Salaire moyen par pays : data/lib-country-wages.js (construit par data/build_country_wages.py depuis ILOSTAT EAR_EMTA_SEX_CUR_NB_A, SHA-256 5d663565…d0e7), quatre lignes de Fiche (deux sexes $ PPA et $ US ; femmes, hommes $ PPA), années exactes 1990 / 2024, rien d'imputé (29 / 76 pays sur 191, [INCOMPLET] ailleurs). Ajoutées à `sante-pays` et, préfixe `x_`, à tout étage déjà marqué transversal `sante-pays` (Villes). Jamais assignées : engine.js, floors.js et la géométrie inchangés. Chargé après lib-sante-transversal.js.

## Ce qui est nouveau en v21.57 (Éric, voix, 9 déc 2026, 21 h 51, sur v21.56)

- Santé · Pays : étage `sante-pays` (data/lib-sante-pays.js, construit par data/build_sante_pays.py), kind `cols`, deux prises 1990 → 2024, 191 pays sur les 196 du paquet Santé (MCO, SMR, TCA, VGB, XKX sans obésité OMS : laissés hors de l'étage, [INCOMPLET]). Trois analyses, une par axe : X mortalité des moins de 5 ans (UN IGME), Y espérance de vie à la naissance (Banque mondiale), Z obésité adulte IMC ≥ 30 (OMS) — les trois du paquet um/data/sante/xyz (v21.00), plus fin de la diagonale. Autres attributs : WPP 2024 (espérance de vie F et H, mortalité infantile, fécondité, mortalité brute, âge médian ; km = population). Classe 2 = colonnes des jeux de données seulement : zone (6) et ParentID WPP, sous-région ONU (22 ; 918 gardé tel quel, sans ligne nommée dans le fichier [À VÉRIFIER]) ; `layersOn` les allume. Premier enfant de l'étage Santé, avant Villes et Provinces. Revenu : PIB par habitant (Banque mondiale, PIB ÷ population) en ligne de Fiche, colonne non entière [INCOMPLET]. Transversalité : data/lib-sante-transversal.js ajoute ces colonnes pays (lignes de Fiche, jamais assignées) à tout étage `cols` dont la Classe 1 est un code ISO3 aux prises 1990 et 2024 (aujourd'hui sante-villes, 177/179) ; `window.UM_COUNTRY` expose la table. Lignes de Fiche en plus (10 déc) : PIB total, GES, CO₂ et énergie par personne (Our World in Data), universités recensées (Hipo, T₁ seulement). engine.js non touché. Rien retiré.

## Ce qui est nouveau en v21.56 (Éric, voix, 9 déc 2026, 14 h 15 – 14 h 23, poussé sur v21.55)

- ＋ Créer : contenant vide nommé par univers (Équipe de rêve · Sport, Portefeuille · Finance), rempli par la sélection multiple (liste ou scène) ; enregistré, il devient une carte de Classe 2 de type `mine` lue au boot depuis `um.myClass2.v1` (MINE, mineCards avant NC), effondrement de ses membres par `cardinals()` comme toute carte, donc renormalisé par les mêmes coupes ; `S.layers.mine` allumée ; couche « Classe 2 · mes créations ✦ ». Crochets : `__umPickList`, `__umMineCard`, `__umCardCV`, `__umRemanifest`. CTYPE est désormais une copie (rien n'est ajouté aux données). Rien retiré.

## Ce qui est nouveau en v21.55 (Éric, voix, 8 déc 2026, 23 h 44 et 23 h 52, poussé sur v21.54)

- MLB : étage `mlb` (data/lib-mlb.js, construit par data/build_mlb.py depuis le paquet R Lahman 14.0-0, CC-BY-SA 3.0 ; data/rdata_read.py lit les .RData sans R, bibliothèque standard seulement, contrôlé contre le CSV 2015 du même paquet : 1 486 lignes, 0 écart), kind `cols`, deux prises 2024 → 2025, 1 798 joueurs (1 121 aux deux prises), Classe 2 = colonnes du jeu de données seulement : teamID, lgID, POS, bats, throws, birthCountry ; X points produits par match (R + RBI − HR), Y retraits comme lanceur par match, Z chances en défensive par match. Quatrième sport visible ; l'espace réservé Baseball quitte la liste (entrée gardée, filtrée quand `mlb` existe) ; couleurs des espaces réservés fixées par sport. Rien retiré.

## Ce qui est nouveau en v21.54 (Éric, voix, 8 déc 2026, 23 h 50, poussé sur v21.53)

- NFL : étage `nfl` (data/lib-nfl.js, construit par data/build_nfl.py depuis nflverse stats_player_reg_2024/2025, CC-BY 4.0), kind `cols`, deux prises 2024 → 2025, 2 479 joueurs, Classe 2 = colonnes du jeu de données seulement : recent_team (32 équipes), position_group, position ; X verges offensives, Y jeux défensifs, Z points produits, par match. Troisième sport visible de l'univers Sport (silos.js, floors.js). Chargé avant world.js (qui fusionne window.LIB). Rien retiré.

- Sélection, volume et estompage liés (Éric, voix, 9 déc 2026, 11 h 36 – 11 h 37) : en mode observation, tout ce qui n'est pas lié à la sélection s'estompe ; une Classe 2 sélectionnée montre son volume et reste pleinement visible. Un seul état pilote les deux (`selLitC2`, `selLit`, `selOn` dans engine.js) : `focusDim()` estompe ce que `selLit` laisse dehors, le volume d'une Classe 2 s'affiche exactement quand `selLitC2` est vrai. Avant, le volume suivait seulement la dernière Classe 2 observée (`S.obsC2`) : avec deux Classes 2 sélectionnées, une seule avait son volume. Relâcher la sélection retire les deux ensemble. Sondes `__umSelLit`, `__umVolShown`. Test `seed/hub-v2154-dim.browser.test.cjs`. Rien retiré.

- Voyage · aéroports (Éric, voix, 9 déc 2026, 14 h 11) : SEA, RSW et MIA se superposaient à l'écran (4,9 / 2,6 / 3,4 px), si bien qu'un vrai clic sur SEA tombait sur un voisin. Un seul facteur sur un seul axe : la hauteur (Y) des objets de l'étage `travel-us-fares` est multipliée par 3 (`yStretch` dans `data/lib-travel-us-fares.js`, lu par `posOf` dans engine.js ; défaut 1 pour tous les autres systèmes). Écarts mesurés après : 70,8 / 38,9 / 32,1 px ; paires d'aéroports à moins de 6 px : 35 → 16. X et Z inchangés. Le test `seed/verify-v2143.cjs` vise en plus le point vivant de l'aéroport et ne clique que là où l'infobulle du moteur nomme cet aéroport. Rien retiré.

## Ce qui est nouveau en v21.53 (Éric, voix, 8 déc 2026, 22 h 08, poussé sur v21.52)

- Rail des attributs : l'icône de chaque bouton a la taille des boutons ronds du panneau de droite (`--d-ic`), dans un carré à coins arrondis avec une marge sur les quatre côtés, en relief ; actif = cerné d'or, ouvert = or plus fort ; nom sous le carré, 14 px. Les dix tuiles tiennent sans défiler à 1440×900 ; sous cette hauteur, le rail défile dans son panneau. Feuille `hub-v2153.css`, chargée après `hub-v2151-design.css`, même couche.
- Panneau de droite, chaque sous-groupe, tous les univers : le grand bouton du nom sélectionne tout ce que le groupe contient sans le dérouler (un autre clic relâche, deux clics plongent) ; le premier bouton rond `.um-unroll` (▸ / ▾) déroule la liste pour une sous-sélection multiple. Une Classe 2 observée depuis la scène s'ouvre toujours dans la liste (v21.27 / v21.48). `hub-nav.js`.
- Volume de la sélection (Éric, voix, 22 h 08 – 22 h 12 : « we don't want to erase the selection ») : les − / + de la bande Sélection baissent ou remontent l'intensité de tout ce qui n'est pas sélectionné (`S.restI`, × 1,25 par pas ; objets via `restDim()` dans `focusDim`, fantômes via `uRest`), jusqu'à 100 % ; la sélection garde sa taille (`S.selVol` inchangé). Réinitialiser remet 1. `engine.js`, `hub-v2141.js`. Architecture du moteur inchangée.
- Design unifié, tous les boutons et tous les cadres, tous les univers, ordinateur et téléphone (Éric, chat, 8 déc 2026, 22 h 48) : même bord sur les quatre côtés (1 px #8FA3C2 en haut, à gauche et à droite ; bas sombre #05080D lu comme 3 px), même anneau extérieur, même relief (lumière intérieure .28, ombre intérieure basse, ombre portée), marges de 4 px ou plus entre boutons. Feuille `hub-v2153-unify.css`, chargée après `hub-v2153.css`, même couche ; aucune taille changée (en-tête 32 / 40 px, lignes d'attributs 24 px, ronds 44 px, carrés du rail 44 px) ; les cadres gardent leur fond sombre pour le contraste ≥ 7:1.
- Rien retiré.

## Ce qui est nouveau en v21.52 (Éric, voix, 8 déc 2026, 0 h 15 – 0 h 16, poussé sur v21.51)

- A · B · C · D quittent le haut du rail des attributs : ils sont dans la fenêtre gaussienne, sous sa ligne de titre. Un clic sur le mode actif le quitte (aucun mode). Les quatre bornes discriminantes ne bougent qu'en D ; un clic sur un λ ouvre toujours B.
- C · Comparative : la même liste d'analyses que A ; l'analyse choisie est tracée sur la courbe (contour bleu clair), avec n et médiane à T₁ et la corrélation de rang de Spearman avec l'attribut (objets présents à T₁). Le reste de C reste [INCOMPLET].
- Texte de la fenêtre des modes et étiquettes de C à 14 px (design v21.51). Fichiers : engine.js, seed/hub-v2150.browser.test.cjs. Rien retiré.
- Bandeau du haut restructuré (Éric, voix, 8 déc 2026, 10 h 50 : « rends sa hauteur à la scène ») : mêmes commandes, regroupées en rangées serrées (boutons 32 px bureau, 40 px téléphone) ; sur téléphone, chaque groupe est une bande qui défile à l'horizontale. Une enveloppe `.mstrip` (sans effet visuel) regroupe Mode et Fantôme. Boutons de la fenêtre gaussienne (A·B·C·D, − / +, ×, rétablir) à 24 px (Éric, 10 h 51 : « boutons d'attribut plus petits »), textes de la fenêtre à 14 px ; les tuiles du rail sont à 24 px, icône (16 px, 18 px téléphone) à côté du nom, dessins des icônes d'origine v21.50 (Éric, 13 h 42) Fichiers : hub-v2151-design.css (§16 à §18), index.html. Rien retiré, aucune commande ajoutée.

## Ce qui est nouveau en v21.51 (morceau Claude de 21 h 45 + design « pimpé et homogène », poussés sur v21.50)

Éric, chat, 7 déc 2026, 21 h 00 (Toronto) : « Oublie pas le design pimpé et homogène ». 21 h 53 : « push it when you have coherent design ». Une seule poussée sur v21.50 : les deltas du morceau de Claude `hub-v21.50.patch` (21 h 45) absents de v21.50, puis le design de la spec « Panneau droit », section 3. Les − / + de la courbe gaussienne, le panneau de gauche qui reste visible et les enveloppes Sport / Sports éteintes sont gardés tels quels.

Morceau Claude (Éric, voix, 7 déc 2026, 20 h 41 – 20 h 50) :

- Panneau de droite (20 h 41, tous les univers) : ce qui vient d'être cliqué est en haut de la liste, ses constituants juste en dessous, et la colonne défile jusque-là. Un clic sur α, λ⁻, Σ, λ⁺ ou Ω liste sa population.
- A · B · C · D (20 h 45 – 20 h 49), tout en haut du panneau des attributs : A Analyse ; B Benchmark (deux bornes dorées) ; C Comparative ([INCOMPLET]) ; D Discriminant (mode par défaut).
- Pièges λ (20 h 42 – 20 h 48) : un λ est défini par les deux bornes B sur X, Y et Z ; un clic sur λ⁻ ou λ⁺ ouvre B sur X ; ce qui tombe dans le λ sort du système à cette prise, la population est renormalisée, le λ compte pour un objet. `TRAP`, `applyTraps()`, `memberOf()` ; crochets `__umTrap`, `__umGMode`.
- Entrées et sorties (20 h 47) : chaque objet de contrôle liste les entrés (↘) et les sortis (↗) entre T₀ et T₁ ; la scène les colore pendant qu'il est observé. Crochet `__umC3Move`.
- Tests : `hub-v2150` (nouveau) ; `hub-v2148` suit (en haut de la liste, sortis à part).

Design (style seulement : aucun bouton, panneau ni fonction ajouté, retiré, caché ou déplacé ; vérifié élément par élément sur neuf vues, bureau et téléphone) :

- `hub-v2151-design.css` (nouveau, chargé en dernier, une seule couche CSS `hubdesign`) : tout bouton, sélecteur, tuile et ligne cliquable fait au moins 44 px de haut au bureau et 48 px au téléphone ; ○ ● ◌ × − + A B C D sont des carrés ou des dômes de 44 × 44 / 48 × 48 ; cases à cocher 24 × 24, toute la ligne cliquable. Type 20 / 16 / 15 / 14 px, rien sous 14 px (en-tête, bande de sélection, Variations, panneau de droite, fenêtre gaussienne, Fiche, badges). Un seul rayon de bouton (10 px) et un seul rayon de panneau (14 px). Relief v21.30 partout : dégradé #3D5373 → #2A3B55 → #162033, bord bas 3 px, ombre 0 4 px 10 px ; enfoncé : 1 px plus bas. Sélection : or #F6DD94 → #E8C872 → #CF9F3C, texte #1A1204, bord #FFE9A8. Contour #8FA3C2 (7,8 : 1) ; textes secondaires #8FA3C2 ; anneau de focus 3 px blanc. Badges RÉEL / CONFIGURABLE / MANQUANT / LACUNE : plaque sombre, bord rouge, texte blanc.
- `engine.js` : fenêtre gaussienne et barres de volume dessinées en 14 px (les % des bornes passent sur une deuxième ligne quand ils se touchent ; bas de courbe sur trois lignes) ; téléphone (H15) : sur une scène étroite, le champ vertical s'élargit pour que les étiquettes de côté (« Basketball · [INCOMPLET] ») restent dans le cadre ; au bureau, la caméra de 40° est inchangée.
- Densité : plafond `setPixelRatio` laissé à 2 ([INCOMPLET] : plafond exact à confirmer par Éric ; le relever ne toucherait que les téléphones à densité 3).
- Non tranché (structure, contradictions ouvertes) : doublons de commandes (H12, C10) et superpositions sur la scène (H13, C9) gardés tels quels ; au téléphone, la scène arrive plus bas, sous un en-tête plus haut.


### Bandeau fusionné (Éric, chat, 7 déc 2026, 23 h 45)

**Bandeau fusionné** (Éric, chat, 7 déc 2026, 23 h 45 : « Fusionne les commandes en double du bandeau pour réduire ses lignes ») : « Fantôme Classe 1 », « Fantôme Classe 2 », « Fantôme Classe 4 » deviennent une seule légende « Fantôme · Classe » suivie des trois cases 1 · 2 · 4 (mêmes cases, mêmes noms lus à voix haute) ; les groupes du bandeau s’enchaînent au lieu d’ouvrir chacun une ligne pleine largeur ; Outils rejoint la ligne des univers. Aucune fonction retirée : chacune reste joignable une fois. Volume et sélection restent dans le bandeau. Scène à 1280 × 800 : 208 → 405 px (Finance) ; 1440 × 900 : 416 → 509 px ; 1920 × 1080 : 596 → 737 px. Ω du tableau gaussien écrit en couleur de texte, sa couleur de zone sur une pastille (6,3 : 1 → 17 : 1) ; menu « poids » plus coupé ; × du panneau des objets toujours visible au bas de sa colonne.

## Ce qui est nouveau en v21.50 (deltas du morceau Claude « v21.48 une seule poussée » du 7 déc 20 h 35, portés sur v21.49)

Éric, chat, 7 déc 2026, 20 h 58 (Toronto) : « Oui » — appliquer ce morceau sur v21.49 en v21.50. Le morceau Classe 2 → panneau de droite et l'univers Sport en Classes 2 (17 h 54) étaient déjà en ligne en v21.49 ; seuls les deltas ci-dessous sont ajoutés.

Éric, voix, 7 déc 2026, 20 h 01 (Toronto) : une seule poussée avec tout. « The Class 4 object is called Sports, and inside the galaxy we just have the various ones. » « It's FIFA, so we can distinguish it from football. » « Two buttons at the end of the Gaussian curve with a plus and minus, by default plus on the right; we can switch it so the smallest will come to the right and become the best; for every attribute. » « Panels have to be hideable, and we click on them when we want to dispose of them; we don't put useless things. » « When you click on a bigger Class 2 you have its constituents right underneath; we apply this logic everywhere. »

- `engine.js` (étage Sport) : les enveloppes de Classe 2 « Sport » et « Sports » sont éteintes à l'ouverture (couches `sec` et `cty`) ; la galaxie ne montre que les six sports ; elles restent dans Couches (rien n'est retiré).
- `engine.js` (fenêtre gaussienne, tous les attributs, tous les univers) : deux boutons sous les deux bouts de la courbe, − à gauche et + à droite ; le bout droit est toujours le meilleur (α). Un clic sur l'un ou l'autre change le sens : en sens −, l'axe est retourné, les plus petites valeurs viennent à droite et deviennent les meilleures. Données, bornes et comptes de zones ne bougent pas. Crochet `window.__umGaussEnds()`.
- `engine.js` (tous les univers) : un clic sur une Classe 2 ou un objet de contrôle ne cache plus le panneau de gauche ; la personne le cache avec son bouton (touche [). Une Classe 1 garde la vue pleine.
- Tests : `hub-v2147` (boutons − / +, axe retourné, enveloppes éteintes et présentes dans Couches), `hub-v2148` (panneau de gauche laissé tel quel), `attr-parity` (même règle).


## Ce qui est nouveau en v21.49

Éric, voix, 7 déc 2026, 17 h 17 – 17 h 20 (Toronto), relayé par YB1 (note version 3, 1NktzwoipmhOuqh1tnVuuLarYvH7RJ8Q7roHfL-f_utM, qui prévaut sur 16 h 21) : Sport est l'objet de Classe 4 ; dans l'application Sport, tous les objets sauf l'objet central sont des objets de Classe 2. LNH, FIFA, cricket, baseball, basketball et rugby sont chacun un objet de Classe 2, tous de taille égale ; la hiérarchie est sport, puis équipes, puis joueurs. Aucune Classe 1 tant que la totalité des joueurs n'est pas disponible [INCOMPLET]. Les enveloppes « Sport » et « Sports » restent.

- `silos.js` (entrée `sports`) : `sportClass2:true` ; le champ `ind` des deux lignes porte le sport (`LNH`, `FIFA`), ce qui en fait leurs Classes 2 (avant : « Points moyens · matchs joués », « Points par match moyens · matchs joués »). Les mesures ne changent pas.
- `engine.js` (étage Sport seulement) : les cartes `ind` sont les sports (type « Sport », rangée « Classe 2 · sports », visibles dès l'ouverture) ; chacune plonge dans son étage (LNH → nhl, FIFA → football ; deux anneaux) ; dessinées à 2 × le rayon de Classe 2, soit 0,4, la taille qu'avaient déjà les objets Sport en v21.46–v21.47 et celle des quatre placeholders ; une étiquette de couleur au-dessus de chacune (v21.46). Les lignes de Classe 1 portent toujours la mesure mais ne sont pas dessinées. Les quatre placeholders prennent l'aspect d'une Classe 2 (faces translucides). Crochets `window.__umSportC2()`, `window.__umTypeLabel(ty)` ; `window.__umSportTags()` couvre aussi les Classes 2.
- `hub-nav.js` : la rangée de type prend le nom donné par l'étage (`__umTypeLabel`).
- Tests : `hub-v2146` et `hub-v2147` lisent maintenant LNH et FIFA comme Classes 2 (la décision d'Éric remplace la vérification des portes de Classe 1 de v21.46–v21.47) ; « Sport » et « Sports » restent vérifiées.
- Retraits : aucun objet, aucune donnée. Le dessin des Classes 1 de l'étage Sport est suspendu jusqu'à l'arrivée de tous les joueurs.

## Ce qui est nouveau en v21.48

Éric, voix, 7 déc 2026, 17 h 22 (Toronto), et note de YB1 de 17 h 20 (version 3, point 3) :

1. « Quand je clique sur un objet de catégorie 2, je veux voir dans mon panneau de droite tous les boutons qui me donnent directement accès à ces constituants. Et ça dans tous les environnements. » Un clic sur une Classe 2 dans la scène garde le panneau de droite ouvert (`observedFull` n'ajoute plus `noR` pour une Classe 2) ; ses constituants s'y ouvrent, sous son nom, dans « Classe 2 · objets », avec les mêmes boutons que la liste (nom, sélection, fantôme) ; un clic sur un bouton mène droit à l'objet. La fenêtre Fiche ne s'ouvre plus par-dessus l'environnement pour une Classe 2 ou un objet de contrôle, et une Fiche ouverte s'efface ; Fiche ▣ la rappelle à la demande (`hub-v2141.js`, `autoOpen`). Sur ordinateur, le bloc ouvert est amené dans la vue du panneau ; sur téléphone, le panneau reste sous la scène et la page ne saute pas.
2. Objets de contrôle α, λ⁻ (φ⁻), Σ, λ⁺ (φ⁺), Ω (Classe 3) : un clic affiche leur population dans le panneau de droite, avec les mêmes boutons. La population est ce que le conteneur tient à T₁ : les objets de Classe 1 présents à T₁ dont X, Y, Z tombent dans sa boîte (`boxOf`, même règle que `containers()`). × ferme la liste. Tous les univers.

- `engine.js` : `S.obsC3`, `observeC3`, `c3Pop` ; crochets `window.__umObserveC3`, `window.__umObservedC3`, `window.__umC3Pop(z, prise)`.
- `hub-nav.js` : bloc `#um-c3pop` en tête de « Classe 2 · objets » ; `__umC2RowSync` amène le bloc ouvert dans la vue.
- En Vue pleine (⛶), rien ne revient de soi-même (v21.44, v21.45) : le panneau de droite ne s'ouvre pas au clic.
- Tests : `seed/hub-v2148.browser.test.cjs` (nouveau). Deux lignes existantes suivent la nouvelle règle : `attr-parity` (une Classe 2 cliquée garde le panneau de droite ; une Classe 1 garde la vue pleine) et `hub-v2141` (une Classe 2 choisie ouvre ses constituants à droite, sans fenêtre Fiche ; avant : « selection opens the fiche »).
- Retraits : aucun. Une Classe 1 garde la vue pleine (v21.27).

## Ce qui est nouveau en v21.47

Éric, voix, 7 déc 2026, 16 h 21 (clarification, note 1XNjq9tq…, qui prévaut sur la note du 6 déc. 20 h 17) et 16 h 23 (ordre de pousser si tous les tests passent), Toronto.

1. **Sport — six objets uniques, sans Classe 2.** La LNH et FIFA (Football · 13 ligues), inchangés depuis v21.46, et quatre sports placeholders : cricket, baseball, basketball, rugby. Chacun est un objet visible (corps octaédrique, un anneau horizontal, son nom et « [INCOMPLET] » au-dessus, dans sa couleur), sans donnée, hors de tout agrégat, non sélectionnable, placé au hasard dans la galaxie (positions tirées une fois, fixes d'une ouverture à l'autre) en attendant des données réelles [INCOMPLET]. `silos.js` (entrée `sports`) : `placeholders` = ces quatre sports. `engine.js` : groupe `sport-placeholders`, crochet `window.__umSportPlaceholders()`. Les 14 noms pâles de la première lecture de Claude (football américain, tennis, golf…) ne sont pas repris : absents de la liste d'Éric du 7 déc.
2. **Sens ± de chaque attribut** (préparé par Claude sous le nom v21.48) : à côté de la courbe gaussienne, un interrupteur ± (`#gPol`) échange les deux bouts : sens + (défaut), la plus grande valeur s'exprime en α ; sens −, la plus petite. Données, courbe et bornes ne bougent pas ; la lecture est renversée (`normFn`, `pol`).
3. **Daltonisme** (préparé par Claude sous le nom v21.48) : dans la fenêtre Couleur seulement, ligne Palette (`#gPal`) : Standard (défaut, toujours celui de l'ouverture d'une visite neuve), Okabe–Ito, Paul Tol. Repeint la langue des zones, aucune mesure.

- Tests : `seed/hub-v2147.browser.test.cjs` (réécrit : les cinq points).
- Retraits : aucun par rapport à v21.46.


## Ce qui est nouveau en v21.46

Éric, voix, 6 déc 2026, 16 h 58 – 16 h 59 (Toronto), relayé par Grok : « Les deux options de l'univers Sport sont FIFA et la Ligue nationale de hockey (LNH). Dans la vue galaxie, ces deux objets sont presque invisibles. » Demandé : quand on ouvre Sport, FIFA et LNH nettement visibles et faciles à distinguer.

- **Sport seulement** (`engine.js`, `SPORTSYS`, `SPORTDOOR` = 4, `SPORTTAG`) : chaque objet-porte de Classe 1 de l'étage Sport (LNH, Football · 13 ligues) est dessiné 4 fois plus grand (taille de la Classe 4 centrale) dans `applyMeshVol` ; `R` du canon inchangé (affichage seulement, la sonde rapporte toujours 0,1). Chacun porte une étiquette de nom au-dessus de lui (`o.ntag`), toujours lisible, dans sa couleur propre (LNH `#a6dcff`, Football `#9be39b`) ; ses arêtes prennent la même couleur, sauf quand il est sélectionné (l'or de la sélection garde la priorité). Faces : couleur des données, inchangée.
- Crochet de test `window.__umSportTags()`.
- Tests : `seed/hub-v2146.browser.test.cjs` (nouveau).

## Ce qui est nouveau en v21.45

Éric, voix, 6 déc 2026, 16 h 39 (Toronto) : « when we click on full view we should have the full screen with the system, and the only visible layer on top is the volume and the classes of objects and the variation panel. We need to minimalize when we go in full view, to only have access to what is directly a way to tweak the system. » Puis : « make sure that the latest adjustments were implemented on all levels, in all environments. »

- **⛶ Vue pleine minimale** (`hub-v2145.js`, nouveau ; `hub-v2144.js` inchangé) : en Vue pleine, la scène prend tout l'écran (`#stage` fixe, plein écran) et la seule couche au-dessus est : la rangée **Volume** (Classe 1 · Classe 2 · Fantôme · Tout, − / curseur / + / facteur), le panneau **Variations** (`#um-varbar` : classes d'objets, ○ sélection, fantômes, Classe 4) et le bouton **⛶** pour revenir (touche `` aussi). Tout le reste de l'en-tête (univers, Invitation, titre et menu de système, transport T₀ / T₁, rangée Fourier · Libre · Fantôme, Outils, Attributs / Objets / Fiche, lectures, bande de sélection, état de la graine) est caché le temps de la Vue pleine et revient tel quel au second appui. Règle par CSS seulement, sous `body.um-vue`, la même dans tous les univers (Finance, Art, Santé, Sport, Voyage). Rien n'est retiré.
- **Sélection 30 % plus visible dans tous les univers** (`engine.js`, `SEL30`) : la règle de v21.44 (`RESTDIM` = 1 ÷ 1,3 au lieu de 0,12 ; membres du focus pleinement allumés ; filet à 1 ÷ 1,3 au lieu de 0,16) vaut maintenant pour Finance, Art, Santé, Sport et Voyage. `TRAVELSYS` est gardé.
- Les « routes en Classe 1 sur sélection » (`DATA.lazyC1`) restent propres à l'étage Voyage · routes : ce sont des données de trajets ; un autre étage le prend en posant `lazyC1` dans ses données.
- Tests : `seed/hub-v2145.browser.test.cjs` (nouveau, cinq univers) ; `seed/hub-v2144.browser.test.cjs` ajusté pour cliquer par le DOM les boutons que la Vue pleine minimale cache (le mécanisme v21.44 reste vérifié tel quel).

## Ce qui est nouveau en v21.44

Éric, voix, 5 déc 2026, 14 h 39 : « some panels refuse to go away when we want to clear to have a view of the system […] it's very important to be able to see the system when we are pushing buttons to see what is the reactivity […] remove all panels that appear wherever, but they cannot stay in the view. » 14 h 47 : « the routes, from one destination to the other: this is precisely our basic Class 1 object […] only called and made obvious once the selection is done, because this extra layer is too heavy to be constantly displayed. » 14 h 48 : « 30 % more obvious than the rest […] so the user can observe the various airlines and routes he can move across. »

- **Cause trouvée** : `engine.js` rattache tout écouteur ajouté pendant qu'un système tourne au `BOOT.ac` de ce système et le retire au changement de système. Les écouteurs de `hub-v2141.js` (Fiche ▣, ↺ Fenêtres, ×, déplacement de la Fiche, Masquer / Volume de la sélection) et de `hub-v2143.js` (codes d'aéroport, Trajets, rangement au clic, au clavier et au redimensionnement) mouraient au premier changement d'univers. Ils portent maintenant leur propre signal (`KEEP`). Aucune autre ligne de `hub-v2143.js` n'est changée.
- **⛶ Vue pleine** (`hub-v2144.js`, bouton à côté de Fiche ▣, touche ``) : un appui efface tous les panneaux et fenêtres, par une règle générique (tout ce qui flotte sur ou à côté de la scène, y compris une fenêtre future). Les barres de commande restent ; la scène prend la largeur libérée. Pendant la Vue pleine, rien ne revient tout seul. Le bouton propre d'un panneau (Attributs, Objets ◨, Fiche ▣, Outils, Créer) ramène ce panneau seul. Un second appui rend exactement ce qui était là ; ↺ Fenêtres quitte aussi la Vue pleine. Une fenêtre flottante sans fermeture reçoit un × (`__umWin.add`).
- **Fermé reste fermé** (`hub-v2141.js`) : la Fiche fermée par × ne se rouvre plus à la sélection suivante ; Fiche ▣ ou ↺ Fenêtres la ramènent. Une nouvelle page s'ouvre comme avant (première ouverture de la Fiche sur Voyage, v21.43).
- **Étage `travel-us-routes`** (`data/lib-travel-us-routes.js`, construit par `tools/build_travel_routes.py` à partir de `travel-us-fares-routes.js`, `lib-travel-us-501.js`, `travel-us-airline-names.js`) : 2 213 routes en Classe 1 (1 963 aux deux prises) ; Classe 2 = les deux aéroports de la route (151), son plus gros transporteur (16), son transporteur au plus bas tarif (18), au ratio pondéré. Totaux des aéroports identiques à l'étage des aéroports : 271 prises sur 271. Branché sous Voyage (`floors.js`).
- **Classe 1 appelée à la sélection** (`engine.js`, `DATA.lazyC1`) : une route n'est dessinée, espacée et fantômée que si une sélection l'appelle (route choisie ou en focus, aéroport ou compagnie choisi, en focus ou observé, filet, danse). Cumulatif ; relâcher retire. La mathématique compte toujours toutes les routes. Démarrage de l'étage ~0,9 s. `DATA.layersOn` nomme les familles de Classe 2 montrées à l'entrée (les aéroports). Complète les « Trajets · Classe 1 » de la Fiche (v21.43), qui ne sont pas touchés.
- **Voyage : la sélection 30 % plus visible** (`RESTDIM` = 1 ÷ 1,3 sur les étages `travel*`, au lieu de 0,12) ; les membres du focus pleinement allumés. Finance, Art, Santé, Sport gardent 0,12 (v21.27). `window.__umDimOf(kind, idx)` pour les tests.
- Rien n'est retiré. Tests : `seed/hub-v2144.browser.test.cjs`, `seed/travel-routes-c1.browser.test.cjs`.

## Ce qui est nouveau en v21.43

Éric, voix, 5 déc 2026, 14 h 42 – 14 h 46 (Toronto). Un fichier : `hub-v2143.js` (plus de petites retouches de `travel-route.js`, `travel-fares.js`, `hub-v2141.js`).

- **Fermeture** : deux défauts mesurés (Chromium sans tête, 1440×900, 1280×800, 390×844) — le × de la Fiche était couvert par le tiroir Outils (z-index 65) ; sur téléphone, le tiroir Outils, posé sous l'en-tête (plus haut que l'écran), s'ouvrait sous l'écran. Les autres panneaux (panneau des objets, Couches, Agrégats, tiroir, Créer, fenêtre gaussienne, Départ → Arrivée, Variation, ciblage, aide, graine, Santé) se fermaient déjà ; le test le vérifie. Échap ne ferme que la fenêtre gaussienne (inchangé). Le panneau « Classe 2 » du volume (`#vol-scope-panel`) n'a plus de bouton d'ouverture depuis v21.30 : rien à fermer.
- **Plus de recouvrement** : la Fiche (360 px, 320 sous 1380 px), le tiroir Outils (largeur de la colonne des objets) et la fenêtre gaussienne (320 px, sous la barre du haut, à gauche de la scène) sont rangés à côté de la scène (`#stage`), dont les marges se règlent à l'ouverture. Si la scène devient trop étroite : colonne des objets à 280 px, Fiche à 300, fenêtre gaussienne à 280. Un panneau déplacé à la main reste où on l'a mis. Téléphone : la Fiche et le tiroir sont des feuilles en bas de l'écran, la page garde de la place sous la scène.
- **Départ / Arrivée en haut de la Fiche** : les mêmes éléments (`#um-travel-route` : Départ, Arrivée, ⇄, Relâcher) sont la première ligne de la Fiche, `#um-fare-change` (% / $) la deuxième. Plus de fenêtre en bas à gauche. La Fiche s'ouvre une fois à l'arrivée sur un étage Voyage ; × la ferme, Fiche ▣ la rappelle. Chaque code d'aéroport de la Fiche (carte du trajet, flux de l'aéroport, « Vers », trajets) mène à son objet dans la scène ; l'objet choisi dans la scène allume ses entrées dans la Fiche.
- **Trajets · Classe 1** : un trajet = un marché DOT entre deux aéroports (`UM_TRAVEL_FARES`). Rien n'est construit, listé ou dessiné par défaut. Depuis un aéroport (Départ, ou choisi dans la scène) : cinq au plus, classés par tarif au mille T₁ croissant (`fare_mile_t1`). Entre 2 ou 3 aéroports choisis : leurs marchés communs. Plus de trois aéroports choisis : rien n'est calculé. Avec Départ et Arrivée : les escales, étape par étape, classées par somme croissante des tarifs T₁ des deux segments (`fare_t1`), détour (milles des deux segments ÷ milles du direct) affiché ; cinq au plus ; un segment sans le champ n'est pas classé et est compté sous [INCOMPLET]. La somme de deux tarifs moyens n'est pas un tarif de bout en bout. API : `UM_TRAVEL_JOURNEYS` (`fromAirport`, `between`, `stopovers`, `stats`).
- Tests : `seed/hub-v2143.browser.test.cjs`.

## Ce qui est nouveau en v21.42

Correction d'Éric, voix, 5 déc 2026, 0 h 07 (Toronto) : « ✉ Invitation » est déplacé — non retiré — à droite de la barre du haut (`#um-universes`, aligné à droite). Il n'est plus au-dessus de la colonne des icônes. La copie dans Outils · Portes (`#um-invite-first`) reste. Poussé sur v21.41 (main 8f2f269e). Pas d'autre changement.

## Ce qui est nouveau en v21.41

Éric, voix, 4 déc. 2026, 22 h 32 : « il devrait y avoir une seule fiche unifiée. Puis la couche de visibilité, une fois en mode sélection, devrait être dans la barre de variation. Sinon, dans la première barre supérieure, ce sont seulement les modifications sur le système avant sélection particulière. […] tout ce qui est superflu est éliminé. Il ne doit plus y avoir aucun doublon et chaque fenêtre qui apparaît doit être effaçable. On ne doit pas avoir de fenêtre permanente. On doit être capable de manipuler, de naviguer. »

- **Une seule fiche** (`hub-v2141.js`) : la fiche du moteur (`#fiche`) quitte Outils · Lecture pour sa propre fenêtre « Fiche », qui reçoit aussi la carte du trajet ✈ Départ → Arrivée. Elle s'ouvre à la sélection d'un objet ou d'un trajet, se ferme par ×, se déplace par sa barre de titre ; le bouton « Fiche ▣ » la rappelle. « Fiche ◨ » s'appelle maintenant « Objets ◨ » (il a toujours ouvert le panneau des objets). Santé : question à part, ses cartes ne sont pas touchées.
- **Sélection sur la barre Variations** : la bande de sélection (puces, Fantôme, Masquer la sélection, Volume de la sélection − / +, Réinitialiser) est dans la barre Variations. La barre du haut ne règle que le système : « Sélection » quitte le sélecteur du volume.
- **Chaque fenêtre s'efface** : un × sur chaque fenêtre (état de la graine, Données de ciblage, aide de navigation, Variation T₀ → T₁, Départ → Arrivée, Fiche) ; « ↺ Fenêtres (n) », en haut, n'apparaît que si une fenêtre est fermée et les rappelle toutes. Le ✕ du trajet devient « Relâcher » (il relâche le trajet).
- **Aucun doublon** : « Fantôme toute la Classe 2 » et « Masquer toute la Classe 2 » répétaient l'interrupteur Classe 2 à côté (visible · fantôme · masqué), qui règle maintenant toute la Classe 2 ; la copie « ✉ Invitation » du panneau de gauche est cachée (elle reste dans Outils · Portes) ; « Fiche · lecture » n'existe plus dans le tiroir. Rien n'est effacé du code. (La copie de gauche est ensuite déplacée en v21.42, ordre d'Éric du 5 déc 0 h 07.)
- Tests : `seed/hub-v2141.browser.test.cjs` (25 vérifications) ; `panel-access` et `volume-menu` suivent le nouvel ordre.

## Ce qui est nouveau en v21.40

Éric, chat, 4 déc. 2026, 22 h 06 : « Please add miles per Day as an observable variable that collapses on all levels and erase all doublons in panels. »

- **Passagers-milles par jour** (`pmiles`, Σ passagers par jour × milles sans escale) sur les trois étages Voyage (`lib-travel-us-501.js`, `lib-travel-us-fares.js`, `lib-travel-us-fares-cities.js`) : dans la liste d'analyse et assignable à un axe. Classe 1 : chaque marché qui touche l'aéroport ou la ville. Classe 2 : valeur de l'ensemble (`agg.pmiles`, marché compté une fois ; compagnie = sa part du marché), comme passagers et total payé. Classes 3 et 4 : collapse du moteur. Identité gardée : total payé ÷ passagers-milles = tarif au mille. Sources : DOT Table 1a filtrée (SHA-256 5d8d6d90…3130) et Table 1 (7fa16d67…8e99) ; script `add_pmiles.py` qui recalcule d'abord passagers, total payé et marchés publiés et s'arrête au moindre écart (0 écart).
- **Doublons des panneaux** : Classe 1, chaque type de Classe 2 et Classe 4 avaient deux interrupteurs (Variations / Agrégats et « Couches »), qui pouvaient se contredire. Un seul reste (Variations / Agrégats, visible · fantôme · masqué) ; il pilote aussi la couche (masqué = couche éteinte) et montre l'état réel. La copie dans « Couches » est cachée (classe `um-dup`, code et identifiants gardés). Les autres couches restent dans « Couches ».
- Rien d'autre n'est retiré. Index Bridget non touché ; Brigitte reste sur l'étagère.

## Ce qui est nouveau en v21.39

Éric, voice, 4 Dec 2026, 14 h 35 (Toronto): the open question on the T₀ → T₁ fare change is decided — both formats, chosen by the user, % by default.

- **Added (ordered):** `window.UM_FARE_CHANGE` (`mode()`, `set('pct'|'usd')`) and a toggle « Variation T₀ → T₁ · % / $ » (bottom left) on the three Voyage floors (`travel-us`, `travel-us-fares`, `travel-us-fares-cities`), in `travel-fares.js`.
- **What it changes:** the values of the attributes `d_fare_pax` and `d_fare_mile` (% as delivered, or $ = T₁ fare − T₀ fare read from `fare_pax` / `fare_mile` of the same rows; the delivered % are kept and restored), through the new engine hook `window.__umRefreshColumns` (reloads the columns, resets the automatic cuts of the attributes concerned, keeps the scene); the route card (`travel-route.js`: fare per passenger and per mile show −4,9 % or −26,23 $ for JFK → LAX); the two fare rows of the airport fiche; the weighted Class 2 change (`aggBlock`, fare per passenger and fare per mile only). Other values keep their %.
- **Label:** `[PROPOSITION : % plutôt que $]` lifted from the two attribute labels (decided by Éric); the labels now say % or USD.
- **Tests:** `travel-route.browser.test.cjs` (default %, then $), new `travel-fare-change.browser.test.cjs`, `travel-fares.test.mjs` (mode API, % ↔ $ consistency on the three floors).
- **Removed:** nothing. Bridget index not touched.

## Ce qui est nouveau en v21.38

Éric, voice, 4 Dec 2026, 12 h 16, 12 h 18 and 12 h 22 (Toronto): « the common denominator … the only value we can observe on all of the airports, the transporters and the flights themselves »; « make sure next push makes all of those common denominators available. There were more than one. » The four (YB1, 12 h 22): fare per passenger, fare per mile, the ratio applied to the Class 2, the cheapest flow against the richest flow per airport; all at T₀ and T₁. Green light: Éric, voice, 4 Dec 2026. Plan: YB1's note « POUR CLAUDE — v21.37 Voyage · tarifs » (a to d). Code and data by Claude.

- **(b) engine.js — the gap named in v21.36:** a column-system Class 2 carrying `c2[].agg` (Σ paid ÷ Σ passengers, Σ paid ÷ Σ passenger-miles) stands at that weighted value on each attribute that has one, through the same cuts as the Class 1, instead of the simple mean of its members; its fiche shows « Ratio pondéré de la Classe 2 » T₀ → T₁. All three fares floors.
- **(a) airports floor (new `data/lib-travel-us-fares.js`, floor `travel-us-fares` already known by floors.js):** DOT Table 1a (airport pairs), YB1's filtered file 5d8d6d90…3130, built with `build_fares.py` v3 (94de38cd…f035): 142 airports (129 at both takes), Class 2 regions, states, sizes, airlines, cheapest / richest flows, each with its weighted ratio. Ten airports recomputed by hand from the raw lines: identical (ATL ORD DFW DEN LAX JFK SEA MIA BOS PVD). Routes: `data/travel-us-fares-routes.js` (window.UM_TRAVEL_FARES, 2,213 airport-pair markets), read by the route card.
- **All denominators in the analysis list:** fare_pax, fare_mile, pax, rev, markets, miles, fare_low, fare_cheap, rich_share, + rich_paid (money per day of the richest flow), + (c) d_fare_pax and d_fare_mile (change T₀ → T₁ in %, same value at both takes) `[PROPOSITION : % plutôt que $, À TRANCHER PAR ÉRIC]`, on the airports floor, the cities floor and the 501 (main Voyage floor, airport level, same numbers as the airports floor; X Y Z = fare per passenger, fare per mile, departing routes).
- **(d) sizes:** large / medium airport are Class 2 on the airports floor (and keep their weighted ratio on the 501).
- **Cards:** `travel-fares.js` (new): the airport fiche opens on « Dénominateurs communs » (every value T₀ → T₁, cheapest and richest flow, busiest markets). `travel-route.js`: gap per take, market named by its airports.
- **Gaps shown:** `[INCOMPLET : tarif]` airports without a Table 1a market (359 of the 501, not placed while a fare is on an axis); `[INCOMPLET : jour de la semaine]`.
- **Tests:** `um/seed/travel-fares.test.mjs` (node, 7 ok, with the ten hand-recomputed airports); `travel-route.browser.test.cjs` (32 ok); `travel-fares-cities.browser.test.cjs` (10 ok).
- **Removed:** nothing. Bridget index not touched.

## Ce qui est nouveau en v21.37

Éric, voice, 4 Dec 2026, 12 h 22 (Toronto): the four-step plan, step 4 (airline names), and the push order. Data by Claude: `travel-us-airline-names.csv` (Drive 1UGA0uvv…, SHA-256 985f114e…6912) and `travel-us-airline-names-supplement.csv` (Drive 1tOO5vSa…, SHA-256 341b2f0b…0f69).

- **Added:** `um/engine/data/travel-us-airline-names.js` (new; 26 codes → names, `window.UM_AIRLINE_LABEL(code)` gives « Name (CODE) »), one script tag in `um/index.html`. Wherever a carrier code was shown, it now reads « Name (CODE) » and the code is kept: the airport days card (`travel-days.js`, airline column), the route card (`travel-route.js`, days table and carriers), and the airlines Class 2 of the fares floor (SY named Sun Country Airlines in `lib-travel-us-fares-cities.js`).
- **Gaps shown:** CO `[À VÉRIFIER]`; MX, XP `[INCOMPLET : nom]`. A code absent from the table stays a bare code.
- **Removed:** nothing. Bridget index (`um/bridget/index.json`) not touched; Brigitte stays on the shelf.

## Ce qui est nouveau en v21.36

Éric, voix, 3 Dec 2026, 20 h 08: « fare per unit and fare per mile are the two independent analyses that really have to be usable as our attributes »; 4 Dec 2026, 2 h 33: « You have to make sure that the common denominator for the travel environment is implemented ». Push ordered by Éric, voice, 4 Dec 2026, 12 h 22 (Toronto). Code by Claude (patch `hub-v21.36-fares-cities.patch`, SHA-256 d9337114…45e5, `git am` on d33078f, tree 8dde305f…).

- **Added:** `um/engine/data/lib-travel-us-fares-cities.js` (new; DOT Consumer Airfare Report Table 1, 127 US city markets, T₀ 2025 Q4, T₁ 2026 Q1), five lines in `um/engine/floors.js` (fares floors under Voyage: `travel-us-fares-cities` now, `travel-us-fares` when the airport lib exists), one script tag in `um/index.html`, and `um/seed/travel-fares-cities.browser.test.cjs`. X = fare per passenger, Y = fare per mile, Z = passengers per day; Class 2 = regions, states, airlines, cheapest and richest flows.
- **Gaps shown:** `[INCOMPLET : niveau aéroport]` (Table 1a, v21.37), `[INCOMPLET : marchés hors top 1 000]`, `[INCOMPLET : jour de la semaine]`. The Class 2 weighted value (`agg`) is in the data but not yet displayed by the engine. The route card still shows `[INCOMPLET : tarifs]` until `travel-us-fares-routes.js` exists.
- **Test:** `um/seed/travel-fares-cities.browser.test.cjs` (browser).
- **Removed:** nothing. Bridget index (`um/bridget/index.json`) not touched; Brigitte stays on the shelf.

## Ce qui est nouveau en v21.35

Éric, voix, 3 Dec 2026, 20 h 06: « kind of an option where you leave and where you land, just like something like an option, so we can observe how the system responds to that ». Push ordered by Éric, chat, 3 Dec 2026, 20 h 20 (Toronto). Code by Claude (patch `hub-v21.35-travel-route.patch`, SHA-256 719fbe6d…8976, `git am` on 95aa885, tree 1343599f…).

- **Added:** `um/engine/travel-route.js` (new) and `um/engine/data/travel-us-days-more.js` (new; flight days for SEA and PDX 2014, IAH and HOU 2011, 444 rows; ACTUAL departure times, never labelled « programmé »), two script tags in `um/index.html`, and `um/seed/travel-route.browser.test.cjs`. On the Voyage floor only: a small « ✈ Départ → Arrivée » option; choosing both airports highlights them in the scene and shows a route card (distance, fare per passenger and per mile T₀/T₁, passengers/day, largest carrier, flight days where a days file has the pair).
- **Gaps shown:** the fares are not wired yet; the card shows `[INCOMPLET : tarifs]` until the fares lib exists (v21.36). Airline names are not wired either.
- **Test:** `um/seed/travel-route.browser.test.cjs` (browser).
- **Removed:** nothing. No engine file touched. Bridget index (`um/bridget/index.json`) not touched; Brigitte stays on the shelf.

## Ce qui est nouveau en v21.34

Éric, chat, 3 Dec 2026, 11 h 42: « Mets les jours dans une fiche sur l'aéroport ». Push ordered by Éric, 3 Dec 2026, 10 h 27 (Toronto).

- **Added:** `um/engine/data/travel-us-nyc-days.js` (generated from Claude's `travel-us-nyc-routes-days-2013-2023.csv`, 1 031 rows, SHA-256 8a7507b8…584e; BTS on-time data via nycflights13 / nycflights23, CC0) and `um/engine/travel-days.js`: on the Voyage floor, the Class 1 fiche of an airport gets « Jours de vol · lun.–dim. » (engine.js: one line in the column-system Class 1 fiche calls `UM_TRAVEL_DAYS.card(iata)`). EWR, JFK, LGA: every route that leaves, 2013 and 2023, days Monday to Sunday (flights per day in the tooltip) and first · median · last scheduled departure. Destinations served from NYC (116 of the 501): the routes that arrive from EWR / JFK / LGA. Selecting an airport opens Outils · Lecture · Fiche once for that airport.
- **Gaps shown on the card:** the 498 other airports carry `[INCOMPLET : jours de vol]` (days and times exist only for EWR, JFK, LGA departures); `[À VÉRIFIER]` PBI and MVY are served from New York but missing from the 501 (SJU, STT, BQN, PSE: territories outside the US in OurAirports, expected).
- **Test:** `um/seed/travel-days.test.mjs` (node, no browser).
- **Removed:** nothing. Bridget index (`um/bridget/index.json`) not touched; Brigitte stays on the shelf.

## Ce qui est nouveau en v21.33

Éric, voice, 2 Dec 2026: « Make sure Grok prepares the button in the entry page for travel. On top, like with the other fields, with the other universals. » Push ordered by Éric, 2 Dec 2026, 22 h 49 (Toronto). Airline client-targeting checklist ordered by Éric, chat, 2 Dec 2026.

- **Added:** `um/engine/data/lib-travel-us-501.js` (Claude, 501 US airports, id `travel-us`, SHA-256 aba8cbe6…a241), loaded in `um/index.html` before `world.js`. Voyage button (`data-universe="travel"`) in `#um-universes` after Sport; `#/travel` opens the travel-us floor (floors.js, aliases travel / voyage; engine.js hubHash `/travel`, regions layer on; bloom.js and hub-nav.js keep travel-us out of the Finance aggregate). Claude's patch 2/2 applied; universe-bar.js keeps main 007374d.
- **Added:** `um/engine/travel-targeting.js`: mandatory « Données de ciblage » checklist (8 categories) on the Voyage floor, `window.UM_TRAVEL_TARGETING`; 0/8 covered, 3 partial (behavior, competitor, operational), 5 [INCOMPLET]; privacy (GDPR/CCPA), OTA scraping ToS, scraped-data accuracy, profiling ethics, price-sensitive segments.
- **Not loaded:** the starter `um/engine/data/lib-travel-us.js` (same id, not engine format). Not deleted.
- **Créer:** not removed, not moved. The Créer button and its « En construction » panel stay as they were.
- **Removed:** nothing. Bridget index (`um/bridget/index.json`) not bumped; Brigitte stays on the shelf.

## Ce qui est nouveau en v21.32

Éric, voice, 1 Dec 2026 (23 h 54, Toronto): list and scene must react both ways; a second click releases. Éric, voice, 2 Dec 2026 (~0 h 30, Toronto): « Those buttons in the right panel are ugly, ugly, ugly. We need 3D, we need volume. » Éric, voice, 1 Dec 2026 (~23 h 45): big flat buttons and a panel that hides the environment.

- **Added:** `um/engine/hub-v2129.js` + `hub-v2129.css`, and `um/engine/hub-v2130.css`, loaded from `um/index.html`. One click on a Class 2 / Class 1 name in the right panel puts the object in evidence in the scene; a second click releases it; several names stay in evidence together. A click in the scene lights the matching name in the list (half-light if its Class 2 is closed). Selection buttons are small; scene cards (Santé / skeleton) stay compact in the top-left corner; on a narrow screen the scene stays pinned at the top. Right-panel and selection-strip buttons have a bevelled 3D relief; a picked item glows gold.
- **Also restyled (not moved, not removed):** the top-bar compact outline of Activer / Fantôme / Masquer toute la Classe 2 and Plus de texte; `#selStrip` buttons; `#layers` selection buttons.
- **Not included:** the Voyage button (Claude asked for it; it is not in the v21.32 patches). Bridget index (`um/bridget/index.json`) is not bumped; Brigitte stays on the shelf.
- **Removed:** nothing. `engine.js` and `hub-nav.js` are untouched.

## Ce qui est nouveau en v21.31

Éric, voice, 2 Dec 2026 (01 h 02, Toronto): extend the ghost (fantôme) to every place where a ghost can structurally exist.

- **Added:** a ghost button (`.um-gh`, ◌, `aria-pressed`) beside the selection button of every Class 2 object in `#um-u-c2`, every Class 1 member unfolded under it, and every creation (`#um-u-mine`, `data-gh="mine:<id>"`); same visible / ghost states as Agrégats through `window.__umAggState` (`get`, `set`, `toggleGhost`), which `__umAgg.of(kind, idx)` already feeds to the scene. A ghosted object stays in the list (italic) so the same button brings it back. `#selGhostBtn` « Fantôme de la sélection » in the selection strip ghosts / restores every selected Class 2 object (`__umSelGhostSync`).
- **Already ghost-capable, unchanged:** Variations row (Class 1 / 2 / 4, Activer / Fantôme / Masquer toute la Classe 2, Fantôme Classe 1 · 2 · 4), Agrégats rows, main Fantôme button, volume selector target « Fantôme ».
- **Structurally impossible, no ghost added:** Class 3 containers / zones (fixed structure, no T0 → T1 motion echo), hub navigation buttons, non-object layers (labels, dial, vectors), Modèle, Lecture, Portes · légende.
- **Removed:** nothing. v21.30 single volume kept. Brigitte stays on the shelf.

## Ce qui est nouveau en v21.30

Éric, voice, 2 Dec 2026 (00 h 59 and 01 h 01, Toronto): the right panel is only a pick-and-choose tool for deeper levels; one volume only.

- **Removed (ordered by Éric):** Volumes par classe remplacés par un seul volume + sélecteur (Éric, vocal, 2 déc 2026 01:01): the separate Classe 1 / Classe 2 / Fantôme volumes of the top bar, the « Volume des fantômes » group of Agrégats, the « Volume du fantôme » control (`#gvol`) and the per-row volumes are gone.
- **One volume** (`#volMinus`, `#vol`, `#volPlus`, `#volNum`) and its selector `#volSel` (Classe 1, Classe 2, Fantôme, Sélection when a selection exists, Tout; several at once). Same × 1.25 step and 0.05 – 1000 limits. Code: `engine.js` (`vtActive`, `scaleTargets`, `setExp`).
- **Top bar, moved:** `#um-varbar` « Variations » (Classe 1 / 2 / 4 rows with their selection buttons, Activer / Fantôme / Masquer toute la Classe 2, Fantôme Classe 1 · 2 · 4); the selection strip keeps the chips and Réinitialiser. `#um-tools` « Outils » opens `#um-drawer`: Modèle, Lecture (Plus de texte, Santé · lacunes, Fiche · lecture), Portes · légende (doors, Autres / More, invitation, Guest).
- **Right panel, only multi-choice:** Classe 2 · objets (`#um-u-c2`, sub-classes unfold in place), Agrégats (types, creations), Mes créations, Couches, Pôles · zones · systèmes.
- Nothing else removed. Bridget stays on the shelf.

## Ce qui est nouveau en v21.29

Éric, voice, 30 Nov 2026 (19 h 41 and 19 h 49) and « Go pour finir le panneau de droite », 2 Dec 2026, 00 h 03 (Toronto): finish the right panel. Only `um/engine/hub-nav.js` changes (plus the version strings and the tests).

- « Classe 2 · objets » (`#um-u-c2`) is now the first entry of the right column, above Agrégats. Same element, same click rules (one click selects and opens / closes, two clicks dive, subclasses unfold in place under their object). Only its place moves (`pinHost()`).
- Agrégats (`#um-agg`) is compact: collapsed by default, one click on its title line (`#um-agg-tg`) opens everything it held (ghost volumes, Class 1, Class 2, the three « toute la Classe 2 » buttons, types, creations, Class 4). Nothing removed.
- The column is locked left: rows start at the left edge, the selection buttons sit right next to their label, the « toute la Classe 2 » buttons keep their own width.
- Rien retiré. Bridget stays on the shelf (`SHELVED v21.28` untouched).

## Ce qui est nouveau en v21.28

Éric, voice, 1 Dec 2026: « We have to unplug Bridget from the interface … as long as she's not able to know her name, she's not going to be plugged. Unplug her right now. Keep her on the shelf. »

- `um/index.html` and `um/engine/manifestation-engine.html`: the Brigitte button and the two scripts `bridget-hub.js` / `bridget-demo.js` are wrapped in a `SHELVED v21.28` comment. No button, no panel, no greeting, no listening.
- Nothing is deleted: `um/bridget/`, `engine/bridget-demo.js`, `seed/bridget-hub.mjs` and their tests stay. To plug her back, remove the two comment wrappers in each page.
- Tests: `panel-access` and `attr-parity` now check that she is absent; `bazaar-create` (Bridget in the scene) is out of the CI run, file kept.

## Ce qui est nouveau en v21.27 (à démontrer)

Éric, voice, 30 Nov 2026: « We need the volumes. For ghost, class 1 and 2 objects, on the top bar. But once we are in observation mode with the selections, we can actually tweak the volume and the ghost of our multiple selections in class 2 […] We need to be able to distinguish better what is selected from the rest. » Same evening: the right panel holds only what is useful, reactive with the scene, no endless lists.

1. Top bar: Classe 1, Classe 2 and Fantôme each have their own − value + (× 1.25 per step, 0.05 – 1000, the engine's existing step and limits). The slider stays the volume of everything (« Tous »). The scope switch Tous / Classe 1 / Classe 2 is replaced by these three controls; `manifestation-engine.html` keeps its own bar unchanged.
2. Selection strip (`#selStrip`), the last line of the top bar, while at least one Class 2 object is selected: the selected Class 2 (× removes one), Volume de la sélection, Fantôme de la sélection, Réinitialiser. The selection is the picked objects plus the Class 1 members of every picked Class 2. Its factors multiply the top-bar values for those objects only; positions never move. An empty selection resets them to × 1.
3. Emphasis: while a Class 2 is selected, the selection and its members stay at full emphasis and the rest steps back to the observed-Class 2 level (0.12, as v21.22). Their short-ghost copies are lifted by the existing multi-selection shader path; the others fade as before.
4. Right panel: the Agrégats block no longer draws one row per Class 2 of the system nor « Sans Classe 2 ». Its states, ghost volumes, type rows, Mes créations and Classe 4 stay. « Classe 2 · objets » (`#um-u-c2`, the v20.91 row) lists only the Class 2 the scene shows, in engine order; a click selects and opens / closes; open, the Class 1 members the scene shows sit under it with their selection buttons; a double-click dives. Opening observes the object (v21.22 volume); a Class 2 observed from the scene opens there too. Rows stay draggable into ＋ Créer.
5. Hooks: `window.__umSelObs()` → `{on, c2, vol, ghost}`; `window.__umInSel(kind, idx)`; `window.__umVol` adds `selVol`, `selGhost`.

## Ce qui est nouveau en v21.25 (à démontrer)

1. Bridget connects to the shared knowledge bank before she takes an instruction. In Create mode, inside the scene, she asks in English for whatever a data file does not already say, then builds an environment the engine can open.

## Ce qui est nouveau en v21.24 (à démontrer)

1. In the right menu, the per-row Volume slider is on Class 1 rows and on the selected Class 2 only. Ghost volume for Classe 1, Classe 2 and Classe 4 sits together under « Volume des fantômes ».

## Ce qui est nouveau en v21.23 (à démontrer)

1. The real Class 4 object orbits the singularity. Its place is micro(Z0(τ)) minus micro(Z0(T₀)). The smaller stand-in that crossed the centre is not drawn. The short ghost, 8 copies over 35 %, follows that same path.

## Ce qui est nouveau en v21.22 (à démontrer)

1. Le volume d'un objet de Classe 2 apparaît quand on clique cet objet, dans le panneau ou dans la scène. Ses constituants restent en évidence. Les autres objets de Classe 2 n'ont pas ce volume. Les curseurs de volume déjà là, objets et fantômes, restent.

## Ce qui est nouveau en v21.21 (à démontrer)

1. Le panneau de droite est une seule colonne que l'on fait défiler. Les objets de Classe 2 sont en haut. Un clic ouvre les objets de Classe 1 de cet objet, en retrait dessous. La longue liste plate n'est plus là. Rien ne se recouvre.

## Ce qui est nouveau en v21.20 (à démontrer)

1. L'objet central a le même fantôme court que les objets de Classe 1 et de Classe 2 : 8 copies, 35 % du déplacement, en ligne droite derrière T₁, sans fondu exponentiel. Les marques T₀ et T₁ restent. La longue ligne, sa rampe de couleur et ses 5 points ne sont plus là.

## Ce qui est nouveau en v21.19 (à démontrer)

1. Plusieurs objets restent sélectionnés ensemble. Le bouton du panneau et le clic dans la scène ajoutent ou retirent un objet sans effacer les autres. Leurs copies restent vives pendant T₀ → T₁.

## Ce qui est nouveau en v21.18 (à démontrer)

1. Le fantôme court de T₀ vers T₁ reprend la recette v20.83 : 8 copies, 35 % du déplacement, en ligne derrière T₁, sans fondu exponentiel. Le volume de la Classe 1 et de la Classe 2 garde cette même recette.

## Ce qui est nouveau en v21.17 (à démontrer)

1. Chaque ligne du panneau de droite a un bouton de sélection. On peut en garder plusieurs. Un clic dans la scène ajoute ou retire le même objet.

## Ce qui est nouveau en v21.16 (à démontrer)

1. Le bouton à côté de Finance, Art, Santé et Sport s'appelle Créer. Il ouvre un panneau : « En construction — c'est ici que l'univers sera construit. » Fermer le referme. Rien n'est construit.

## Ce qui est nouveau en v21.15 (à démontrer)

1. Fourier et Libre sont côte à côte. Kobayashi Maru est dans la fenêtre, et ne règle que la transparence : les neuf résultats de l'objet se replient en une seule opacité. La session n'est plus là. L'invitation et la porte sont visibles. La porte ouvre les pages déjà publiées sous /um/door/, sans envoi.

## Ce qui est nouveau en v21.14 (à démontrer)

1. Un seul bouton Brigitte ouvre la conversation. Le micro est appuyé pour parler, puis relâché. Elle répond à voix haute. La voix féminine se choisit dans la liste et reste dans ce navigateur. Sans reconnaissance vocale, la page dit « entrée vocale indisponible » et le texte reste.
2. Volume − / + a les portées Tous, Classe 1 et Classe 2. Fantôme − / + a les mêmes portées. Choix n'est plus là. ＋ Créer reste.

## Ce qui est nouveau en v21.13 (à démontrer)

1. Une Classe 2 créée avec « ＋ Créer » garde le nom saisi. Elle apparaît dans « Classe 2 · objets » et dans la liste Agrégats de la Classe 2, avec ✦, la case à trois états et les deux volumes. Elle reste aussi sous Mes créations, et après rechargement.

## Ce qui est nouveau en v21.12 (à démontrer)

1. Les cases à trois états et « ＋ Créer » sont en tête du panneau de droite. Sur un écran étroit, le même bloc reste à l'écran.
2. « Activer toute la Classe 2 », dans ce bloc et dans « Classe 2 · objets », passe chaque objet de Classe 2 et chaque création ✦ à visible, et les dessine. Le fantôme de la classe ne change pas. L'état suit les cases : il reste propre à l'univers ouvert, et il ne survit pas à un rechargement.
3. Chaque objet de Classe 1 et de Classe 2, et chaque création ✦, a son volume d'objet et son volume de fantôme, à ×1,00. Le volume d'objet multiplie la taille du maillage (Volume de la barre : Classe 1 = volAll, Classe 2 = volAll × volC2). Le volume du fantôme multiplie la densité des copies (maître #gvol × classe × objet). La liste de Classe 1 s'ouvre par ▸, toujours visible. Rien de cela ne survit à un rechargement.

## Ce qui est nouveau en v21.11 (à démontrer)

1. « ＋ Créer » au bas de la rangée Classe 2, comme en v20.91.1. On choisit des objets réels de Classe 1 et de Classe 2, on nomme, on enregistre. La création reste sous « Mes créations · Classe 2 », avec ✦, après rechargement.

## Ce qui est nouveau en v21.10 (à démontrer)

1. Volume sur les fantômes de Classe 1 et de Classe 2. Ouvrir `/um/#/sante`. Avancer le curseur vers le milieu pour que les objets aient bougé. Les copies derrière les objets de Classe 1 et de Classe 2 grossissent avec Volume (Tous, puis Classe 2), comme les objets de cette portée. Fantôme + les grossit encore, sans changer les objets. Le curseur « Volume du fantôme » (`#gvol`) change le nombre de copies et leur clarté.
2. Attributs. Dans un univers, cliquer une tuile de `#rack` ouvre `#gauss` (distribution et quatre bornes déplaçables). `#thr` et `#thrW` (Lancer) suivent le bouton Fantôme. « ◧ Attributs » (`#tgL`, `[`) et « Fiche ◨ » (`#tgR`, `]`) sont visibles. Le sélecteur `#sys` reste dans la barre.

## Ce qui est nouveau en v21.09 (à démontrer)

1. Crochet modèle chargé. Ouvrir https://ericgrimard-pixel.github.io/um/ . Dans le panneau de droite, bloc Modèle, la ligne doit dire « Crochet modèle : chargé ».
2. Réglage du modèle. Dans ce même bloc, le menu est « aucun ». Cliquer Tester. La réponse visible est le texte « [aucun modèle] … ». Pour un modèle réel : choisir Ollama local, compatible OpenAI ou HTTP générique, remplir l'adresse, Enregistrer, puis Tester. La réponse ou l'erreur typée s'affiche. La clé API reste dans le navigateur (localStorage), masquée, jamais écrite dans le dépôt. Une page GitHub Pages en https qui appelle un Ollama local en http peut être bloquée par CORS ou le contenu mixte. Sur la machine d'Ollama : `OLLAMA_ORIGINS=https://ericgrimard-pixel.github.io`, puis redémarrer Ollama.
3. Barre sans onglets. La bande Fourier / Libre, Kobayashi, Ouvrir la session, et les boutons Attributs / Fiche / Vue pleine ne sont plus dans la page. Restent Brigitte, le sélecteur, les tuiles, lecture, T₀, le curseur, T₁, la durée, Fantôme, Volume avec Tous / Classe 2 / Choix, Fantôme − / +, Z-ZERO, le résidu, les badges de lacune, et le bloc Modèle.
4. Menu des univers. Ouvrir https://ericgrimard-pixel.github.io/um/ sans ancre. L'écran est vide, sauf la barre Finance, Art, Santé, Sport, dans cet ordre. Cliquer Finance (`/um/#/finance`) ouvre la galaxie finance, sans les objets Art, Sports et Santé dans la scène. Cliquer Art (`/um/#/art`) ouvre la musique Spotify 2021. Cliquer Sport (`/um/#/sport`) ouvre la LNH et le football. Cliquer Santé (`/um/#/sante`) ouvre l'étage Santé : sa série propre est vide, le badge « Univers vide — à remplir » est visible ; les coupes réelles (villes, provinces) restent dans le sélecteur. Menu ramène à l'écran vide. Dans un univers, la même barre reste, l'univers courant est surligné, et le bloc Modèle est dans le panneau de droite.

## v21.08

The ghost seed (`um/seed/`) plugs a host in with `seed.activate(adapter)`. There is no server inside the seed. A missing hook falls back to a local stand-in. Claude's model hook is `adapter.model = createModelHook({ provider })`. With no provider the result is `[aucun modèle]`, and `describe()` lists `model` only when that hook is real. No provider is connected: the host chooses one. The Class 4 ghost is option B: it starts on the object and runs toward T₁, with no side line, and it stays put when the object is still. The Z0 path stays centred on the singularité.

Real: local seed, fallbacks, ghost option B, singularité. Stub: no real model (`no model`). Missing: no mother node, and no signing key (the original APK key is lost).

## v21.07 changelog

Minimal bar: the system selector, the tiles, T₀/T₁, Fantôme, Volume − / +, the Tous / Classe 2 / Choix scope, and Fantôme − / + stay on screen. Session, Fourier / Libre, filet and acteurs stay in the DOM because `engine.js` binds them, and are not shown. Volume − / + scales only the meshes of objects and ghosts around fixed positions. The factor multiplies each object's canon size and its hierarchy size. Tous and Classe 2 keep separate factors. Fantôme − / + uses the same scopes plus Choix. Gap badges stay. One Brigitte button opens listening (fr-CA mic and a focused field). « j’ai besoin de … » answers and shows the section in the same step. `escalate` stays off. λ⁻ and λ⁺ are active containers. The Class 4 trajectory ghost is the Z0 path recentred on the singularité.

## v21.06 changelog

The live Hub (`/um/`, `engine.js`) is moteur v2 · rév. 23.17 + relatif 23.20. The standalone page is `/um/engine/manifestation-engine.html` (paroi du microcosme 0,94 ; the Hub engine folds the same chamber to 0,74). Both keep the central object on the transposed Z0 path, anchor `[0, 0, 0]`, and containment `skin < 1`. `engine.js` is unchanged in v21.06 (same bytes as v21.05).

Brigitte stays the single top entry. Questions go through `um/bridget/bridget-hub.js` (`Bridget.createEngine` / `Bridget.load`) and `um/bridget/index.json`, built by `um/bridget/build-index.mjs`. The index covers the left rack, the Gaussian window, the fiche, and the two new health cuts. An answer cites its section and offers « Montre-moi », which uses the v21.05 command layer. Voice (fr-CA) stays: Éric ordered it for this Hub; Claude’s note had reserved voice for the phone. `escalate` stays off. No Drive, mail, or contacts.

Two Class-2 health systems, same `LIB` path as the other systems, `engine.js` untouched:

| System | Data |
|---|---|
| Santé — Villes du monde (WUP 2025, T₀ 1990 → T₁ 2024) | `um/data/sante/villes-wup2025/` · CSV SHA-256 `11fb42ead42163c32f54ab998cddebdd78b86162cc5aee17a64fc92b84defdf5` · 2 024 403 bytes. Class 1 in the engine is the country median (one mesh per object). All 16 768 cities stay in the CSV and `cities.json`. |
| Santé — Provinces du Canada (StatCan 13-10-0114, espérance de vie) | `um/data/sante/provinces-canada-statcan-13-10-0114/` · CSV SHA-256 `f9c1c9163bc32ab18c01f8406ba42e7168d187b6daf944e4f6ba75bacf0f962a` · 20 205 bytes. |

Visible gaps: [INCOMPLET] 4 790 cities with no reading and 5 164 with one; 15 territories not in the 196; coverage 179/196. [INCOMPLET] Î.-P.-É. and the territories absent; [À VÉRIFIER] T₁ centred on 2023 rather than 2024; coverage 9/13. `um/data/sante/xyz/` is byte-identical.

Regenerate the derived files with `python3 um/tools/build-sante-coupes.py`. Regenerate the Bridget index with `node um/bridget/build-index.mjs ./um https://ericgrimard-pixel.github.io/um/ ./um/bridget/index.json`. GitHub Actions checks that `index.json` matches, and does not commit.

Brigitte (Miriamphobots) is the single entry at the top of the Hub and of the standalone engine. Motto: `One seed, infinite roots, perpetual harvest.` On open she says « Je suis Brigitte, je suis là pour toutes tes questions. » `#/world`, `?host=bridget`, `?from=world` and a `.world` arrival open that same panel. She reads `rules.json`, acts through `bridget-demo.js` (`window.BridgetDemo`, alias `window.BrigitteDemo`), and is checked by `bridget-manifest.json` (ETag and SHA-256, no APK reinstall, shown inside her panel). The one-tap portal is `/um/bridget/`. The minimal seed on Éric's two phones (`eric.grimard@universalmetaphor.ca`, `grimeric13@gmail.com`) has no 4 GB sandbox and no agent crystals; those arrive only with extensions.

## v21.05 changelog

Document access points removed from the Hub UI. The files themselves stay in the repo. `um/data/` is untouched.

| File | Element / label | Target |
|---|---|---|
| `um/engine/hub-nav.js` | `#um-door-turniton` — TURN IT ON — PDF ↗ | `https://drive.google.com/file/d/1TVyS9q9Pt88BS8aoKTCYGbYGn28FWHYp/view` |
| `um/engine/hub-nav.js` | `#um-turniton` — TURN IT ON — PDF ↗ | `https://drive.google.com/file/d/1TVyS9q9Pt88BS8aoKTCYGbYGn28FWHYp/view` |
| `um/engine/hub-nav.js` | `#um-door-bp-en` — TURN IT ON — Board Paper (EN) ↗ | `https://drive.google.com/file/d/1Xv-SpOGl5q6UUL9W12KLGbk3nVpOv7V5/view` |
| `um/engine/hub-nav.js` | `#um-door-wp-en` — TURN IT ON — White Paper (EN) v2 ↗ | `https://drive.google.com/file/d/1TVyS9q9Pt88BS8aoKTCYGbYGn28FWHYp/view` |
| `um/engine/hub-nav.js` | `#um-bp-en` — TURN IT ON — Board Paper (EN) ↗ | `https://drive.google.com/file/d/1Xv-SpOGl5q6UUL9W12KLGbk3nVpOv7V5/view` |
| `um/engine/hub-nav.js` | `#um-wp-en` — TURN IT ON — White Paper (EN) v2 ↗ | `https://drive.google.com/file/d/1TVyS9q9Pt88BS8aoKTCYGbYGn28FWHYp/view` |
| `um/derniere-version.html` | card — TURN IT ON — Executive White Paper — v2 | `https://drive.google.com/file/d/1TVyS9q9Pt88BS8aoKTCYGbYGn28FWHYp/view` |
| `um/derniere-version.html` | card — Board Paper (English) — v2 | `https://drive.google.com/file/d/1Xv-SpOGl5q6UUL9W12KLGbk3nVpOv7V5/view` |
| `um/derniere-version.html` | card — Dossier du kit d’allumage mobile | `https://drive.google.com/drive/folders/16GFRMOAuK05lgdfcVMk3T-eS4RVU8o_a` |
| `um/derniere-version.html` | card — origin-kit-allumage-mobile-2026-11-24.zip | `https://drive.google.com/file/d/1le0v8SKByZthHxW0TYl_EAh-yzWb2A0F/view` |
| `um/derniere-version.html` | card — Origin Tesseract — Mobile Spark v3 | `https://drive.google.com/file/d/1AgxckBv0EwzGnVUFplWBABMIDYDNi1-_/view` |

Kept: the Drive link `bridget-seed-0.1.0.apk` (`https://drive.google.com/file/d/19wzqeus-_oJweHWvDFmOr-2VjlgU0KLo/view`) on `/um/bridget/` and on `um/derniere-version.html`. It is the installable seed app, not a document.

Brigitte: one top button, greeting on open, one panel (transcript, text input, mic in fr-CA when the browser has it, four mode chips). Local French commands drive `window.BridgetDemo` and `window.__umSelect` / `#sys` / `switchSys` / panel toggles / Gaussian window / play / hash. Each executed step is said, shown with the cursor, then compared before/after. She asks « Est-ce que c'est clair pour toi ? » with Oui / Réexplique. Stop and Escape interrupt. `prefers-reduced-motion` skips the cursor animation. ETag and SHA-256 stay inside the panel.

The notes below are the original rev. 23.16 handoff. They stay. The running code has moved forward with the lineage; 23.16 is not the live revision.

---

# MANIFESTATION ENGINE — real source for the Hub (rev. 23.16)

Handed to Grok (YB1), 2026-11-12, at Éric's request. This is the full source of the engine that runs in the "Moteur Manifestation" page, rev. 23.16, split so it fits Drive and ports straight into the Hub. The CLAVIS page link was removed. The only outbound link is the HUB button.

Tested as split, in Chromium (three.js r128): 16 systems load and nothing errors in the console. The S&P 500 year control value is unchanged: Z-ZERO(2026-01-06) = 1.86345827.

## Files (keep these paths)

| Path | What it is |
|---|---|
| `manifestation-engine.html` | Engine: markup, CSS, all the engine code (about 210 KB). Loads the data files below through `<script src>` |
| `data/icons.js` | `window.ICO`: the ten attribute icons (revision 2), in Éric's fixed order, as PNG data URIs |
| `data/lib-<id>.js` | One file per Class 4 system. Each file does `window.LIB.push({...})` |

The systems are ndx100, sp500y, djia, sp500, n225, hsi, ftse100, dax, cac40, sx5e, asx200, ibov, sti, tasi, nhl and music. sp500y is 1.7 MB, so on Drive it comes in parts. Join `lib-sp500y.js.part1` and `.part2` byte for byte, in order, and check the SHA-256 in the upload note.

External dependencies: `three.min.js` r128 and `examples/js/controls/OrbitControls.js` 0.128.0, both loaded from CDN. You can vendor them if the Hub must stay offline.

## Porting into the Hub

1. Copy `manifestation-engine.html` and `data/` into the Hub, for example at `/um/engine/`. Load the data files before the engine `<script>`. Order matters only for `icons.js` and for at least one `lib-*.js`.
2. To load a floor's own system only, load just that `lib-<id>.js`. The selector and the routing follow whatever is in `window.LIB`.
3. Routing: `#<id>` opens a system (for example `#sp500y`, `#nhl`, `#music`), and `hashchange` switches live. From a Hub floor, inline the engine and call `switchSys('<id>')`.
4. Keep the Hub navigation layer outside the engine, as Éric ruled. Inside the engine, double-click means: on Class 4 (the central object), Plan mode (dial seen from above); on Class 1 or 2, focus on that object (`enterFocus`). Escape leaves. Floor-to-floor navigation must not use these handlers.

## Input contract: one Class 4 system

```
{ id, name, silo ("Finance · Amériques" by default), cur (optional currency sign), source (HTML text),
  kind: absent = finance | "hockey" | "cols",
  data: ... }
```

- **Finance** (`kind` absent): `data.dates[]` holds the session dates (ISO). `data.t[]` holds one Class 1 object per entry: `{ s: symbol, sec: sector, ind: industry, cty: country, o: index of first session, c: [adjusted closes from o], v: [volumes from o] }`. T₀ and T₁ are chosen among `dates`. The sessions in between feed only vol20 and Fourier 5/63. Class 2 cardinals are derived (sector, industry, country), so there is nothing to send for them.
- **Hockey** (`kind:"hockey"`): `data.dates` = the seasons, `data.cols` = the player stat columns, `data.clubs{ABBR:{name,div,conf,pts[],w[],gf[],ga[],full[]}}`, plus the players. See `lib-nhl.js`.
- **Columns** (`kind:"cols"`): a single snapshot, so T₀ = T₁. `data.cols`, `lines[{id,label,fmt}]`, `assign` (the attribute → column mapping), `ctype` and `c2[]` (Class 2 families), and `t[{s,a,al,id,g[],st[],c2[]}]`. See `lib-music.js`.

## Output: what a floor shows when the engine runs

- A toroidal cuboid chamber: radius 1 to 3, height −1 to +1. X is the phase on the dial (0 to 6 h, midday boundary), Y is elevation, and Z is +1 inside and −1 outside. Five zones Ω φ⁻ Σ φ⁺ α at 20/40/60/80 %. The shapes are α dodecahedron, φ⁺ tetrahedron, Σ cube, φ⁻ octahedron and Ω merkaba, and they rotate through their vertices.
- Class 3 containers Ω (−1,−1,−1), Σ (0,0,0) and α (+1,+1,+1) are active. The λ⁻ and λ⁺ traps are drawn dotted and are not active.
- Class 1 objects are solid, at the size canon 0.1/0.2/0.3/0.4 with no overlaps. Class 2 cardinals lead. The central object carries Z-ZERO, and the Z0 thread runs linearly from T₀ to T₁.
- The T₀ → T₁ transition is cycloidal per axis and per colour channel, over 10 s, 30 s or 1 min.
- The ghost is made of real copies of the object, with density set by the chosen clock and by the ghost volume. The weighted throw comes from Class 2.
- A vertical strip of the ten icons sits on the left. A click opens the analysis and the movable Gaussian window, and × or Escape folds it. The fiche (reading card) is on the right. Keys `[ ] ` hide the side panels and toggle full view.
- Modes: Fourier with 3 inputs, Free, and Kobayashi Maru (saturation = the collapse of every result, G-4). Environment Volume (F3), sessions, and the GEP 99 % residue are always visible.

## What the current Hub renderer gets wrong (drop it when swapping)

- A 2D "year renderer" with an n=8 ghost, instead of real 3D copies whose density follows the clock.
- Fourier and Kobayashi shown as an [INCOMPLET] tag. Here they are real modes.
- No four classes, no Class 3 containers, no shape canon and no rotation through vertices.
- No Z0 thread, and no Z-ZERO computed as one single set (Éric's canon of 5 Nov.).
- No Gaussian window per attribute and no movable bounds.

The Music field, Pandemonium and NHL in the Hub stay as they are. The NHL in this engine is the same one Éric validated (#nhl).
