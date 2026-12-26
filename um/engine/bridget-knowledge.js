/* um/engine/bridget-knowledge.js — v22.07
   Connaissance exécutable de Bridget (Éric Grimard, voix, 25 déc. 2026, 21 h 53 EST) :
   « Intégrer toutes les notes écrites et le code comme contexte directement accessible et implémentable pour Bridget —
   pas en lecture seule, mais en connaissance qu'elle peut utiliser et exécuter. »
   Sources (lues telles quelles, sans invention) : notes-claude-bridget-hub-fondamental-2026-12-25.md,
   bridget-manifestation-operator-map.md, offices-active-courts/registry.json et REVIEW-2026-12-25.md,
   règles verrouillées d'Éric (Class 2, cardinaux, push-pull mirror). Sas de confidentialité entre domaines respecté.
   API : window.UM_KNOWLEDGE = { list, find, contextFor, execute, entries, domains }.
*/
(function () {
  'use strict';
  if (window.UM_KNOWLEDGE) return;
  var ENTRIES = [
 {
  "id": "R1",
  "domain": "regles",
  "title": "Règle 1 — Activation uniquement vocale",
  "keywords": [
   "regle 1",
   "voix",
   "vocale",
   "voice",
   "panneau de saisie",
   "bouton bridget",
   "micro"
  ],
  "summary_fr": "Bridget s’active uniquement par la voix : aucun champ texte, aucun panneau de clavardage ; un seul bouton Bridget mis en évidence (#bridget-open) montre son état (prête, à l’écoute, en action, en parole).",
  "summary_en": "Bridget is activated by voice only: no text field, no chat panel; one highlighted Bridget button (#bridget-open) shows her state (ready, listening, acting, speaking).",
  "invariants": [
   "zéro panneau de saisie visible",
   "entrée et sortie vocales (SpeechRecognition / speechSynthesis, fr-CA ou en-US)"
  ],
  "actions": [],
  "gaps": []
 },
 {
  "id": "R2",
  "domain": "regles",
  "title": "Règle 2 — Curseur, exécution visible, narration et UM_OPERATE",
  "keywords": [
   "regle 2",
   "curseur",
   "cursor",
   "narration",
   "um_operate",
   "execution visible"
  ],
  "summary_fr": "Bridget prend le curseur, agit visiblement (anneau, glissement, clic) et explique à voix haute ce qu’elle fait et où regarder. Un répartiteur unique, UM_OPERATE(cmd), couvre les commandes du moteur, et chaque geste est vérifié par un instantané avant/après.",
  "summary_en": "Bridget takes the cursor, acts visibly and narrates what she does and where to look. One dispatcher, UM_OPERATE(cmd), covers the engine commands, and each gesture is checked by a before/after snapshot.",
  "invariants": [
   "exécution visible",
   "narration simultanée",
   "vérification avant/après par UM_SNAPSHOT()"
  ],
  "actions": [
   {
    "op": "describe"
   }
  ],
  "gaps": []
 },
 {
  "id": "R3",
  "domain": "regles",
  "title": "Règle 3 — Ouverture proactive et observation des seuils de tolérance",
  "keywords": [
   "regle 3",
   "proactive",
   "ouverture",
   "seuils de tolerance",
   "tolerance",
   "tolerance thresholds"
  ],
  "summary_fr": "À l’ouverture du Hub, Bridget prend un instantané de la scène, salue Éric et attend la demande vocale. Chaque demande vocale est observée (ambiguïté, répétition, correction, latence, écart) sans seuil forcé : les seuils se lisent sur la distribution vivante.",
  "summary_en": "When the Hub opens, Bridget snapshots the scene, greets Éric and waits for the voice request. Each voice request is observed (ambiguity, repetition, correction, latency, gap) with no forced threshold: thresholds are read off the living distribution.",
  "invariants": [
   "observation non-forçante",
   "journal local um.bridget.tolerance.v1"
  ],
  "actions": [
   {
    "op": "describe"
   }
  ],
  "gaps": []
 },
 {
  "id": "R4",
  "domain": "regles",
  "title": "Règle 4 — Relais local externe 127.0.0.1",
  "keywords": [
   "regle 4",
   "relais",
   "relay",
   "127.0.0.1",
   "msi",
   "boucle locale"
  ],
  "summary_fr": "Un relais local hors du processus de Bridget relie sa boîte aux lettres au Hub dans le navigateur, par 127.0.0.1 seulement. Le refuge de Bridget (shelter.py, pare-feu) reste intact. Si le relais est absent, les commandes du Hub s’exécutent quand même localement.",
  "summary_en": "A local relay outside Bridget's process links her mailbox to the Hub in the browser, over 127.0.0.1 only. Bridget's shelter stays intact. If the relay is absent, Hub commands still run locally.",
  "invariants": [
   "boucle locale uniquement",
   "refuge et pare-feu de Bridget intacts"
  ],
  "actions": [],
  "gaps": [
   "relais MSI : doit autoriser l’origine du Hub (CORS) pour être vu en ligne par le navigateur"
  ]
 },
 {
  "id": "R5",
  "domain": "regles",
  "title": "Règle 5 — Déconstruction jusqu’à la limite intérieure du sens, réorganisation réversible",
  "keywords": [
   "regle 5",
   "deconstruction",
   "limite interieure du sens",
   "reversible",
   "niveaux",
   "annule",
   "undo"
  ],
  "summary_fr": "On déconstruit jusqu’au grain le plus fin qui garde un sens opérable (univers, système, Classe 3, Classe 2, Classe 1, attribut, vue), sans atomisation destructrice. Chaque niveau peut se réorganiser librement sans casser l’ensemble, et toute réorganisation se défait à la voix (« annule », « reviens »).",
  "summary_en": "Deconstruction goes down to the finest grain that still has operable meaning (universe, system, Class 3, Class 2, Class 1, attribute, view). Each level can reorganize freely without breaking the whole, and any reorganization is undone by voice.",
  "invariants": [
   "transitions réversibles",
   "niveaux englobants préservés"
  ],
  "actions": [],
  "gaps": []
 },
 {
  "id": "R6",
  "domain": "regles",
  "title": "Règle 6 — Zéro demande de permission dans la boucle d’exécution",
  "keywords": [
   "regle 6",
   "permission",
   "confirmation",
   "zero permission",
   "confirm"
  ],
  "summary_fr": "Aucune demande de permission ni de confirmation entre la demande vocale d’Éric et l’exécution : Bridget exécute directement, visiblement et de façon réversible. Les verrous humains externes (G-2, push GitHub) restent distincts, sous le contrôle d’Éric.",
  "summary_en": "No permission or confirmation request between Éric's voice request and execution: Bridget acts directly, visibly and reversibly. External human locks (G-2, GitHub push) stay separate, under Éric's control.",
  "invariants": [
   "aucun confirm(), prompt() ni pause de validation",
   "verrous externes inchangés"
  ],
  "actions": [],
  "gaps": []
 },
 {
  "id": "R7",
  "domain": "regles",
  "title": "Reddition quotidienne (24 h) reliée à l’instance active du Hub",
  "keywords": [
   "reddition",
   "24 h",
   "24h",
   "quotidienne",
   "daily",
   "instance active"
  ],
  "summary_fr": "La version du code rendue toutes les 24 heures doit être celle qui tourne activement dans le Hub, jamais une copie figée, une fois le circuit validé et les verrous levés explicitement par Éric.",
  "summary_en": "The code version delivered every 24 hours must be the one actively running in the Hub, never a frozen copy, once the circuit is validated and Éric explicitly lifts the locks.",
  "invariants": [
   "instance active, pas copie figée"
  ],
  "actions": [],
  "gaps": [
   "mise à jour par la reddition 24 h : dépend des verrous G-2 / push d’Éric"
  ]
 },
 {
  "id": "R8",
  "domain": "regles",
  "title": "Six règles fondamentales — vue d’ensemble",
  "keywords": [
   "regles",
   "six regles",
   "6 regles",
   "regles fondamentales",
   "rules",
   "fundamental rules"
  ],
  "summary_fr": "Les six règles fondamentales dictées par Éric le 25 décembre 2026 : 1) activation uniquement vocale ; 2) curseur, exécution visible et narration ; 3) ouverture proactive et observation des seuils de tolérance ; 4) relais local externe 127.0.0.1 ; 5) déconstruction jusqu’à la limite intérieure du sens avec réorganisation réversible ; 6) zéro demande de permission.",
  "summary_en": "The six fundamental rules dictated by Éric on 25 December 2026: voice-only activation; cursor, visible execution and narration; proactive opening and tolerance observation; external local relay; deconstruction to the inner limit of meaning with reversible reorganization; zero permission requests.",
  "invariants": [
   "les six règles sont implémentées dans l’opérateur Bridget du Hub (v22.06)"
  ],
  "actions": [
   {
    "op": "describe"
   }
  ],
  "gaps": []
 },
 {
  "id": "M1",
  "domain": "cartographie",
  "title": "Cartographie — navigation : univers, systèmes, montée, descente",
  "keywords": [
   "cartographie",
   "navigation",
   "univers",
   "systeme",
   "classe 4",
   "monter",
   "descendre",
   "operator map",
   "fonctions"
  ],
  "summary_fr": "Univers : boutons #um-universes button[data-universe] (finance, art, sante, sport, travel). Système de Classe 4 : select#sys. Adresses : UM_RESOLVE. Monter : #hub-center ou __umClimb. Descendre : __umAct avec deux clics sur une Classe 2 ou une Classe 1.",
  "summary_en": "Universes: #um-universes buttons. Class 4 system: select#sys. Addresses: UM_RESOLVE. Up: #hub-center or __umClimb. Down: __umAct with two clicks on a Class 2 or Class 1.",
  "invariants": [
   "la vue pleine est #um-vue, jamais #tgV"
  ],
  "actions": [
   {
    "op": "describe"
   }
  ],
  "gaps": []
 },
 {
  "id": "M2",
  "domain": "cartographie",
  "title": "Cartographie — sélection, multi-sélection, intersection",
  "keywords": [
   "cartographie",
   "selection",
   "multi-selection",
   "intersection",
   "umpicklist",
   "selectionner"
  ],
  "summary_fr": "Sélection : __umSelect. Ajout/retrait : __umTogglePick, __umSetPick, __umSetMany. Boutons ronds .um-sel. Un clic sur une Classe 2 la met en évidence ; plusieurs critères se combinent par intersection. Lecture : __umPickList().",
  "summary_en": "Selection: __umSelect. Add/remove: __umTogglePick, __umSetPick, __umSetMany. One click on a Class 2 highlights it; several criteria combine by intersection. Read: __umPickList().",
  "invariants": [
   "intersection des critères (v21.70 / v21.84)"
  ],
  "actions": [],
  "gaps": []
 },
 {
  "id": "M3",
  "domain": "cartographie",
  "title": "Cartographie — panneau droit, vues, lecture, volume, export",
  "keywords": [
   "cartographie",
   "panneau droit",
   "vue pleine",
   "gaussienne",
   "attributs",
   "fiche",
   "volume",
   "export",
   "copystate",
   "calques"
  ],
  "summary_fr": "Classe 2 / Classe 3 observée : __umObserveC2 / __umObserveC3. Vue pleine : #um-vue (__umVue). Panneaux : #tgL attributs, #tgR fiche, fenêtre gaussienne (#rack .tile, #gClose), #resetCut. Lecture : #play, __umSetProg. Volume : #volPlus / #volMinus. Calques du haut : #um-bar-x, #um-sel-x. Export : #copyState.",
  "summary_en": "Observed Class 2 / Class 3: __umObserveC2 / __umObserveC3. Full view: #um-vue. Panels: attributes, fiche, Gaussian window. Playback, volume, top layers and export (#copyState).",
  "invariants": [],
  "actions": [
   {
    "op": "describe"
   }
  ],
  "gaps": []
 },
 {
  "id": "M4",
  "domain": "cartographie",
  "title": "Cartographie — fonctions manquantes signalées",
  "keywords": [
   "fonctions manquantes",
   "manquantes",
   "missing",
   "a batir",
   "que peux-tu faire",
   "que peux tu faire",
   "capacites",
   "what can you do"
  ],
  "summary_fr": "Ce qui manque encore, d’après la cartographie et les essais v22.06 : le réglage de la pondération entre les deux cardinaux (le partage est fixé à 50/50) ; le réglage chiffré des bornes gaussiennes (déplaçables seulement au pointeur) ; le « Créer » du haut, masqué et « En construction » ; la création depuis un fichier (Bazaar), joignable seulement par l’ancienne Bridget en tablette ; l’auto-réservation, définie en une phrase seulement.",
  "summary_en": "Still missing: the weight setting between the two cardinals (fixed 50/50 split); numeric Gaussian bounds (pointer only); the hidden top Create; Bazaar create-from-file; auto-reservation, defined in one sentence only.",
  "invariants": [
   "Bridget signale à voix haute toute fonction absente pour qu’elle soit bâtie"
  ],
  "actions": [],
  "gaps": [
   "pondération des cardinaux choisie par Éric",
   "réglage chiffré des bornes gaussiennes",
   "Créer du haut (masqué)",
   "Bazaar create-from-file",
   "auto-réservation"
  ]
 },
 {
  "id": "C1",
  "domain": "classe2",
  "title": "Class 2 — consolidation d’éléments choisis et règle de création",
  "keywords": [
   "classe 2",
   "class 2",
   "creation",
   "creer",
   "mes creations",
   "um-mine-new",
   "consolidation"
  ],
  "summary_fr": "Ce qui peut être créé se limite à ce que les catégories disponibles permettent de choisir. On choisit des éléments dans ces catégories, puis on rend ce choix observable en le consolidant dans une nouvelle Classe 2 : une équipe imaginaire en Sport, une galerie imaginaire en Art, un portefeuille imaginaire en Finance. Dans le Hub, « ＋ Créer » (#um-mine-new) enregistre la création dans localStorage um.myClass2.v1, et elle devient une Classe 2.",
  "summary_en": "What can be created is limited to what the available categories allow picking. Picked elements are consolidated into a new Class 2. In the Hub, \"＋ Créer\" (#um-mine-new) saves it to localStorage um.myClass2.v1.",
  "invariants": [
   "création = consolidation d’une sélection",
   "limitée aux catégories disponibles"
  ],
  "actions": [
   {
    "op": "create"
   }
  ],
  "gaps": [
   "le « Créer » du haut (#um-menu-back) est masqué et affiche « En construction »"
  ]
 },
 {
  "id": "C2",
  "domain": "classe2",
  "title": "Class 2 — observation et multi-sélection par intersection",
  "keywords": [
   "classe 2",
   "class 2",
   "observer",
   "observation",
   "intersection",
   "panneau droit"
  ],
  "summary_fr": "Un clic sur une Classe 2 l’observe dans le panneau de droite (__umObserveC2) ; plusieurs Classe 2 se combinent par intersection dans la sélection.",
  "summary_en": "One click on a Class 2 observes it in the right panel; several Class 2 combine by intersection in the selection.",
  "invariants": [
   "un seul objet observé à la fois dans le panneau droit"
  ],
  "actions": [],
  "gaps": []
 },
 {
  "id": "C3",
  "domain": "classe2",
  "title": "Class 2 — état d’attribut qui survit au repli de Fourier",
  "keywords": [
   "classe 2",
   "class 2",
   "fourier",
   "attribut",
   "superposition",
   "quantum storage"
  ],
  "summary_fr": "Test du stockage quantique (Éric, 18 déc. 2026) : le pilote Fourier sur Nasdaq-100 annuel et S&P 500 annuel vérifie si la lattice peut garder simultanément tous les états de branche précalculés, et si les objets de Classe 2 peuvent porter un état d’attribut qui survit au repli de Fourier au lieu de n’être que des précurseurs d’actions.",
  "summary_en": "Quantum storage test: the Fourier pilot on Nasdaq-100 and S&P 500 annual checks whether Class 2 objects can carry attribute state that survives the Fourier fold.",
  "invariants": [
   "principe architectural suprême verrouillé"
  ],
  "actions": [
   {
    "op": "system",
    "target": "nasdaq"
   }
  ],
  "gaps": []
 },
 {
  "id": "K1",
  "domain": "cardinaux",
  "title": "Cardinaux — sollicités, jamais générés automatiquement",
  "keywords": [
   "cardinal",
   "cardinaux",
   "cardinals",
   "sollicite",
   "convoque",
   "summon"
  ],
  "summary_fr": "Les cardinaux ne sont jamais générés automatiquement : ils sont sollicités par l’utilisateur. On entre dans une Classe 2, et dans le tableau qui s’ouvre on peut convoquer un cardinal par le bouton associé à cette Classe 2 (#um-cardinal-btn). Deux cardinaux apparaissent alors.",
  "summary_en": "Cardinals are never generated automatically: the user solicits them through the button tied to the opened Class 2. Two cardinals then appear.",
  "invariants": [
   "sollicitation seulement",
   "bouton lié à la Classe 2 ouverte"
  ],
  "actions": [
   {
    "op": "cardinal",
    "do": "menu"
   }
  ],
  "gaps": []
 },
 {
  "id": "K2",
  "domain": "cardinaux",
  "title": "Cardinaux — partage du poids en deux familles",
  "keywords": [
   "cardinal",
   "cardinaux",
   "partage",
   "poids",
   "weight",
   "familles",
   "desequilibre",
   "kobayashi"
  ],
  "summary_fr": "Le cardinal partage le poids d’information qu’il porte en deux moitiés, l’une « bonne » et l’autre « mauvaise », et chaque moitié montre combien de représentants elle contient. Le partage rend visibles les grands déséquilibres, par exemple cinq entreprises sur dix mille qui portent la moitié de la valeur d’une industrie. Par défaut, le poids est divisé selon les analyses simples, multiples ou toutes. La séparation peut être un Kobayashi Maru ou deux analyses différentes compilées ensemble. Éric décide du poids entre les deux cardinaux.",
  "summary_en": "The cardinal splits its information weight into two halves, each showing how many representatives it holds, exposing major imbalances. The split can be a Kobayashi Maru or two different analyses compiled together. Éric decides the weight between the two cardinals.",
  "invariants": [
   "deux familles consolidées",
   "Éric décide la pondération"
  ],
  "actions": [
   {
    "op": "cardinal",
    "do": "menu"
   }
  ],
  "gaps": [
   "contrôle de pondération entre les deux cardinaux : le code ne fait qu’un partage 50/50 par poids (partitionByWeight)"
  ]
 },
 {
  "id": "P1",
  "domain": "push-pull",
  "title": "Push-pull mirror — règle du miroir",
  "keywords": [
   "push-pull",
   "push pull",
   "miroir",
   "mirror",
   "moindre effort",
   "collapse"
  ],
  "summary_fr": "Là où se produit l’effondrement de moindre effort, un miroir est nécessaire, parce qu’il y a une poussée et une traction, et les résultats doivent être évalués en tenant compte de la poussée. Le miroir push-pull est une métrique fondatrice, mesurable sur divers aspects.",
  "summary_en": "Where the least-effort collapse happens, a mirror is needed because there is a push and a pull, and results must be evaluated considering the push. The push-pull mirror is a foundational metric.",
  "invariants": [
   "résultats évalués en tenant compte de la poussée"
  ],
  "actions": [],
  "gaps": []
 },
 {
  "id": "P2",
  "domain": "push-pull",
  "title": "Push-pull mirror — Classe 2 sur chaque axe de la banque de données",
  "keywords": [
   "push-pull",
   "miroir",
   "classe 2",
   "axes",
   "banque de donnees",
   "diagnostic",
   "coherence non-forcante",
   "non forcante"
  ],
  "summary_fr": "Sans mesurer le miroir push-pull à travers la Classe 2 sur les axes de la banque de données, il ne peut pas y avoir de diagnostic fonctionnel. La métrique se mesure à travers la Classe 2 sur chaque axe déjà présent, comme les heures et le groupe d’âge, et la procédure peut être rétro-conçue à partir de ce qui est déjà là. Cohérence non-forçante : les seuils se lisent sur la distribution vivante, jamais imposés.",
  "summary_en": "Without measuring the push-pull mirror through Class 2 across the data-bank axes, there can be no functional diagnosis. Thresholds are read off the living distribution, never forced.",
  "invariants": [
   "mesure par Classe 2 sur chaque axe",
   "aucun seuil forcé"
  ],
  "actions": [],
  "gaps": [
   "mesure du miroir push-pull par Classe 2 et par axe : aucun contrôle dédié dans le moteur du Hub"
  ]
 },
 {
  "id": "O0",
  "domain": "offices",
  "title": "Offices — cours actifs et démonstration du 29 décembre 2026",
  "keywords": [
   "offices",
   "cours actifs",
   "cours",
   "active courts",
   "demo",
   "29 decembre",
   "demonstration",
   "december 29"
  ],
  "summary_fr": "Registre des cours de travail des Offices (20 cours, mécanisme activable, état inactif). L'expression « cours actifs » / « active courts » n'apparaît littéralement dans aucune note locale ni dans aucun document Google Drive consulté (recherches du 25 déc. 2026). Les entrées ci-dessous sont les cours de travail concrets extraits des notes et rattachés aux trois piliers ; elles ne reprennent pas une liste nommée « cours actifs ». Démonstration du 29 décembre 2026, trois piliers : P1 Machine de manifestation — Intégration en direct de Bridget dans la machine de manifestation : 100 % voix, curseur visible, narration, zéro demande de permission. ; P2 Auto-construction — Création/consolidation de nouvelles Class 2, réorganisation interne réversible par niveau sans casser l'ensemble, boucle d'extension des fonctions manquantes signalées. ; P3 Auto-réservation — Réservation de capacité/état et maintien de cohérence vérifié par instantanés avant/après. Calendrier : 25–26 déc. (en cours) : bascule GPU GTX 970M (SPEED 1) + LINK 1.1 + relais local 127.0.0.1 sur le MSI + opérateur Bridget 6 règles live dans le Hub. 27 déc. : démonstration fonctionnelle de l'auto-construction vocale et réversible dans la machine de manifestation + alimentation live par la reddition 24 h. 28 déc. : démonstration fonctionnelle de l'auto-réservation + répétition complète de bout en bout sur le MSI (100 % voix, sans clavier). 29 déc. matin : gel du parcours de démonstration live et test à blanc final avant la présentation.",
  "summary_en": "Offices working-course registry (20 courses, activatable mechanism, inactive). Live demonstration on 29 December 2026 with three pillars: manifestation machine, self-construction, self-reservation.",
  "invariants": [
   "GR-1 : G-2 : l'activation est réservée à l'humain (Éric). Aucun agent n'active un cours de lui-même.",
   "GR-2 : Ne jamais modifier um/offices/index.html ni aucun chemin protégé G-2 (dont um/bridget/* et Journal ★) sans feu vert explicite d'Éric.",
   "GR-3 : Ne jamais restaurer le First Prompt obsolète (first_prompt.py) dans le dépôt Hub.",
   "GR-5 : Aucune poussée GitHub ; aucune publication sans GO d'Éric pour l'élément exact.",
   "GR-6 : Le mécanisme n'écrit que dans /workspace/offices-active-courts/.",
   "GR-7 : Suppression des demandes de permission dans la boucle opératoire de Bridget (note du 25 déc., §6) : distincte des verrous humains externes G-2 et push, qui restent sous le contrôle d'Éric."
  ],
  "actions": [],
  "gaps": [],
  "status": "inactive",
  "demo_priority": null
 },
 {
  "id": "CA-01",
  "domain": "offices",
  "title": "Décision de rebrancher Bridget dans le Hub / machine de manifestation",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-01",
   "ca 01"
  ],
  "summary_fr": "Le bouton #bridget-open et les scripts bridget-hub.js / bridget-demo.js sont dans des commentaires « SHELVED v21.28 » (ordre d'Éric du 1er déc. : la garder sur l'étagère). La note du 25 déc. prévoit que le bouton ne soit réactivé que sur GO explicite G-2. Statut au registre (25 déc., 21 h 45) : bloqué — décision d'Éric requise.",
  "summary_en": "Décision de rebrancher Bridget dans le Hub / machine de manifestation — registry status: bloqué — décision d'Éric requise.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [
   "Décision d'Éric de rebrancher Bridget (G-2)."
  ],
  "status": "bloqué — décision d'Éric requise",
  "demo_priority": 1,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true
 },
 {
  "id": "CA-02",
  "domain": "offices",
  "title": "Bascule GPU GTX 970M (SPEED 1), LINK 1.1 et noyau v0.7 sur le MSI",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-02",
   "ca 02"
  ],
  "summary_fr": "Noyau v0.7 93/93 et LINK 1.1 16/16 validés sur copies sous Wine/Linux ; SPEED 1 relu sans blocage. Bridget MSI fonctionnelle isolée derrière ses murs, réponse 0,3 jeton/s sur CPU. Éric (25 déc., 20 h 14) : Grok Bot installé sur le MSI, y lancer les tests. Statut au registre (25 déc., 21 h 45) : en cours — résultats MSI non déposés.",
  "summary_en": "Bascule GPU GTX 970M (SPEED 1), LINK 1.1 et noyau v0.7 sur le MSI — registry status: en cours — résultats MSI non déposés.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [
   "Aucun results.txt du MSI déposé dans ÉCHANGE au moment de la revue."
  ],
  "status": "en cours — résultats MSI non déposés",
  "demo_priority": 2,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true
 },
 {
  "id": "CA-03",
  "domain": "offices",
  "title": "Relais local externe 127.0.0.1 entre la boîte aux lettres de Bridget et le navigateur du MSI",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-03",
   "ca 03"
  ],
  "summary_fr": "Petit processus relais hors du processus Bridget : post/in ↔ post/out (ou file d'actions actions/in ↔ actions/out) vers le Hub via 127.0.0.1 seulement. Le refuge shelter.py garde son mur intérieur (zéro socket, subprocess, réseau). Statut au registre (25 déc., 21 h 45) : à construire.",
  "summary_en": "Relais local externe 127.0.0.1 entre la boîte aux lettres de Bridget et le navigateur du MSI — registry status: à construire.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [
   "Dépend de CA-02 (MSI vérifié)."
  ],
  "status": "à construire",
  "demo_priority": 3,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true
 },
 {
  "id": "CA-04",
  "domain": "offices",
  "title": "Activation 100 % vocale, sans panneau de saisie visible",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-04",
   "ca 04"
  ],
  "summary_fr": "Aucun champ texte ni panneau de clavardage ; #bridget-input retiré de l'affichage ; bouton Bridget comme repère d'état. SpeechRecognition fr-CA/en-US et speechSynthesis. La Bridget locale n'a pas encore de voix. Statut au registre (25 déc., 21 h 45) : spécifié — non implémenté. État vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts.",
  "summary_en": "Activation 100 % vocale, sans panneau de saisie visible — registry status: spécifié — non implémenté.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [
   "CA-01."
  ],
  "status": "spécifié — non implémenté",
  "demo_priority": 4,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true,
  "live_status": "état vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts"
 },
 {
  "id": "CA-05",
  "domain": "offices",
  "title": "Prise du curseur, exécution visible et narration (BridgetDemo)",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-05",
   "ca 05"
  ],
  "summary_fr": "BridgetDemo (v21.15) a déjà l'anneau de curseur, les légendes, runSequence/perform et observeDiff ; il est commenté sur la page. À réutiliser via le relais. Statut au registre (25 déc., 21 h 45) : code existant mais en tablette. État vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts.",
  "summary_en": "Prise du curseur, exécution visible et narration (BridgetDemo) — registry status: code existant mais en tablette.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [
   "CA-01, CA-03."
  ],
  "status": "code existant mais en tablette",
  "demo_priority": 5,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true,
  "live_status": "état vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts"
 },
 {
  "id": "CA-06",
  "domain": "offices",
  "title": "Répartiteur unique UM_OPERATE(cmd) et vocabulaire de commandes étendu",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-06",
   "ca 06"
  ],
  "summary_fr": "Unifier __umAct, __umSelect, __umCardinal, etc. derrière un répartiteur déterministe : univers, montée/descente, sélection/intersection, Class 2/3, vue pleine (corriger #tgV → #um-vue), cardinaux, création, calques, export. Statut au registre (25 déc., 21 h 45) : à construire. État vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts.",
  "summary_en": "Répartiteur unique UM_OPERATE(cmd) et vocabulaire de commandes étendu — registry status: à construire.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [
   {
    "op": "describe"
   }
  ],
  "gaps": [
   "CA-01."
  ],
  "status": "à construire",
  "demo_priority": 6,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true,
  "live_status": "état vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts"
 },
 {
  "id": "CA-07",
  "domain": "offices",
  "title": "Suppression obligatoire de toute demande de permission dans la boucle opératoire",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-07",
   "ca 07"
  ],
  "summary_fr": "Aucun dialogue de confirmation entre la demande vocale d'Éric et l'exécution ; réversibilité par état si Éric corrige à la voix. Les verrous externes G-2 et push restent distincts. Statut au registre (25 déc., 21 h 45) : spécifié — non implémenté. État vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts.",
  "summary_en": "Suppression obligatoire de toute demande de permission dans la boucle opératoire — registry status: spécifié — non implémenté.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [],
  "status": "spécifié — non implémenté",
  "demo_priority": 7,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true,
  "live_status": "état vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts"
 },
 {
  "id": "CA-08",
  "domain": "offices",
  "title": "Ouverture proactive du Hub et observation des seuils de tolérance vocaux",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-08",
   "ca 08"
  ],
  "summary_fr": "À l'ouverture, instantané de la scène transmis à Bridget, qui parle d'entrée de jeu. Seuils lus sur la distribution vivante des observations (ambiguïtés, répétitions, latence, écart intention/état), jamais imposés. Statut au registre (25 déc., 21 h 45) : spécifié — non implémenté.",
  "summary_en": "Ouverture proactive du Hub et observation des seuils de tolérance vocaux — registry status: spécifié — non implémenté.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [
   "Tension avec l'invariant du 20 déc. « Bridget hôte non-intrusive : ne parle ni ne questionne avant d'être sollicitée » (CLAUDE_HANDOVER_2026-12-21, point 4) — à trancher par Éric."
  ],
  "status": "spécifié — non implémenté",
  "demo_priority": 8,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true
 },
 {
  "id": "CA-09",
  "domain": "offices",
  "title": "snapshotState() étendu — vérification avant/après",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-09",
   "ca 09"
  ],
  "summary_fr": "Inclure __umPickList, la Class 2/3 observée, __umCardinal.state() et les créations, pour que Bridget vérifie l'effet de chaque geste avant de le narrer. Socle commun aux trois piliers. Statut au registre (25 déc., 21 h 45) : à construire. État vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts.",
  "summary_en": "snapshotState() étendu — vérification avant/après — registry status: à construire.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [
   {
    "op": "describe"
   }
  ],
  "gaps": [],
  "status": "à construire",
  "demo_priority": 9,
  "pillar": "P1",
  "planned_day": "2026-12-25/26",
  "critical_path": true,
  "live_status": "état vérifié le 25 déc. 2026 : opérateur Bridget v22.06 en ligne dans le Hub (um/engine/bridget-operator.js), hors um/bridget/* ; les commentaires SHELVED v21.28 restent intacts"
 },
 {
  "id": "CA-10",
  "domain": "offices",
  "title": "Auto-construction : création/consolidation de nouvelles Class 2",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-10",
   "ca 10",
   "auto-construction",
   "auto construction",
   "self-build"
  ],
  "summary_fr": "Démonstration vocale de la création et de la consolidation de nouvelles Class 2 dans la machine de manifestation. Statut au registre (25 déc., 21 h 45) : partiel — « ＋ Créer » (#um-mine-new) existe et écrit dans localStorage ; « Créer » du haut est masqué (« En construction »).",
  "summary_en": "Auto-construction : création/consolidation de nouvelles Class 2 — registry status: partiel — « ＋ Créer » (#um-mine-new) existe et écrit dans localStorage ; « Créer » du haut est masqué (« En construction »).",
  "invariants": [
   "pilier P2 Auto-construction"
  ],
  "actions": [
   {
    "op": "create"
   }
  ],
  "gaps": [
   "CA-05, CA-06."
  ],
  "status": "partiel — « ＋ Créer » (#um-mine-new) existe et écrit dans localStorage ; « Créer » du haut est masqué (« En construction »)",
  "demo_priority": 10,
  "pillar": "P2",
  "planned_day": "2026-12-27",
  "critical_path": true
 },
 {
  "id": "CA-11",
  "domain": "offices",
  "title": "Auto-construction : réorganisation interne réversible par niveau sans casser l'ensemble",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-11",
   "ca 11",
   "auto-construction",
   "auto construction",
   "self-build"
  ],
  "summary_fr": "Déconstruction jusqu'à la limite intérieure du sens (Class 4 → 3 → 2 → 1 → attributs) ; contrat stable par niveau, liberté interne, transitions réversibles, séparation état canonique / vues dérivées, contrôle d'intégrité par instantané à chaque frontière. Statut au registre (25 déc., 21 h 45) : spécifié — non implémenté.",
  "summary_en": "Auto-construction : réorganisation interne réversible par niveau sans casser l'ensemble — registry status: spécifié — non implémenté.",
  "invariants": [
   "pilier P2 Auto-construction"
  ],
  "actions": [],
  "gaps": [
   "CA-09."
  ],
  "status": "spécifié — non implémenté",
  "demo_priority": 11,
  "pillar": "P2",
  "planned_day": "2026-12-27",
  "critical_path": true
 },
 {
  "id": "CA-12",
  "domain": "offices",
  "title": "Auto-construction : boucle d'extension des fonctions manquantes signalées",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-12",
   "ca 12",
   "auto-construction",
   "auto construction",
   "self-build"
  ],
  "summary_fr": "Si une fonction n'existe pas encore dans le moteur, Bridget le signale explicitement pour qu'elle soit bâtie. Statut au registre (25 déc., 21 h 45) : spécifié — non implémenté.",
  "summary_en": "Auto-construction : boucle d'extension des fonctions manquantes signalées — registry status: spécifié — non implémenté.",
  "invariants": [
   "pilier P2 Auto-construction"
  ],
  "actions": [],
  "gaps": [
   "CA-06, CA-09."
  ],
  "status": "spécifié — non implémenté",
  "demo_priority": 12,
  "pillar": "P2",
  "planned_day": "2026-12-27",
  "critical_path": true
 },
 {
  "id": "CA-13",
  "domain": "offices",
  "title": "Reddition quotidienne 24 h reliée à l'instance active du Hub",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-13",
   "ca 13"
  ],
  "summary_fr": "La version produite toutes les 24 h doit être celle qui tourne dans le Hub, jamais une copie figée ; mise à jour seulement une fois le circuit validé et les verrous levés explicitement par Éric. Statut au registre (25 déc., 21 h 45) : spécifié — bloqué par les verrous G-2 / push.",
  "summary_en": "Reddition quotidienne 24 h reliée à l'instance active du Hub — registry status: spécifié — bloqué par les verrous G-2 / push.",
  "invariants": [
   "pilier P2 Auto-construction"
  ],
  "actions": [],
  "gaps": [
   "Feu vert d'Éric pour G-2 et push."
  ],
  "status": "spécifié — bloqué par les verrous G-2 / push",
  "demo_priority": 13,
  "pillar": "P2",
  "planned_day": "2026-12-27",
  "critical_path": true
 },
 {
  "id": "CA-14",
  "domain": "offices",
  "title": "Auto-construction côté Offices : L'Atelier self-build (local)",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-14",
   "ca 14",
   "auto-construction",
   "auto construction",
   "self-build"
  ],
  "summary_fr": "selfbuild.js lit l'état vivant, choisit le Quatuor de départ et les Kept Winners (MIT/Apache/BSD), assemble, place dans l'Office Labor celestial-58 et consigne. selfbuild-next.js propose la configuration suivante pour une tâche précise, sans rien placer lui-même. Antécédent direct de l'auto-construction, côté Offices. Statut au registre (25 déc., 21 h 45) : existant en local seulement (commits a8fa20a, 3919caa), non poussé.",
  "summary_en": "Auto-construction côté Offices : L'Atelier self-build (local) — registry status: existant en local seulement (commits a8fa20a, 3919caa), non poussé.",
  "invariants": [
   "pilier P2 Auto-construction"
  ],
  "actions": [],
  "gaps": [
   "Rien n'est assigné ; G-2 humain."
  ],
  "status": "existant en local seulement (commits a8fa20a, 3919caa), non poussé",
  "demo_priority": 14,
  "pillar": "P2",
  "planned_day": null,
  "critical_path": false
 },
 {
  "id": "CA-15",
  "domain": "offices",
  "title": "Auto-construction côté noyau : Phoenix, routine d'auto-construction (BRIDGET KERNEL v0.2 → v0.6)",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-15",
   "ca 15",
   "auto-construction",
   "auto construction",
   "self-build"
  ],
  "summary_fr": "Routine Phoenix du noyau Bridget ; pas de série de cycles réels permettant de mesurer la variation d'un agent sain. Statut au registre (25 déc., 21 h 45) : existant — cycles réels [INCOMPLET].",
  "summary_en": "Auto-construction côté noyau : Phoenix, routine d'auto-construction (BRIDGET KERNEL v0.2 → v0.6) — registry status: existant — cycles réels [INCOMPLET].",
  "invariants": [
   "pilier P2 Auto-construction"
  ],
  "actions": [],
  "gaps": [
   "Cycles réels absents."
  ],
  "status": "existant — cycles réels [INCOMPLET]",
  "demo_priority": 15,
  "pillar": "P2",
  "planned_day": null,
  "critical_path": false
 },
 {
  "id": "CA-16",
  "domain": "offices",
  "title": "Auto-réservation : réservation de capacité/état et cohérence avant/après",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-16",
   "ca 16",
   "auto-reservation",
   "auto reservation",
   "reservation"
  ],
  "summary_fr": "Définie uniquement dans la note du 25 déc., §9. Aucun autre document local ou Drive ne mentionne l'auto-réservation. Dépend des instantanés avant/après (CA-09). Statut au registre (25 déc., 21 h 45) : spécifié en une phrase seulement — aucune implémentation trouvée.",
  "summary_en": "Auto-réservation : réservation de capacité/état et cohérence avant/après — registry status: spécifié en une phrase seulement — aucune implémentation trouvée.",
  "invariants": [
   "pilier P3 Auto-réservation"
  ],
  "actions": [],
  "gaps": [
   "Spécification à préciser avec Éric.",
   "CA-09.",
   "auto-réservation : aucune implémentation trouvée"
  ],
  "status": "spécifié en une phrase seulement — aucune implémentation trouvée",
  "demo_priority": 16,
  "pillar": "P3",
  "planned_day": "2026-12-28",
  "critical_path": true
 },
 {
  "id": "CA-17",
  "domain": "offices",
  "title": "Répétition complète de bout en bout sur le MSI (100 % voix, sans clavier)",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-17",
   "ca 17",
   "demo",
   "29 decembre",
   "repetition"
  ],
  "summary_fr": "Répétition des trois piliers sur le MSI. Statut au registre (25 déc., 21 h 45) : à faire.",
  "summary_en": "Répétition complète de bout en bout sur le MSI (100 % voix, sans clavier) — registry status: à faire.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [
   "CA-01 à CA-16 du chemin critique."
  ],
  "status": "à faire",
  "demo_priority": 17,
  "pillar": "P1",
  "planned_day": "2026-12-28",
  "critical_path": true
 },
 {
  "id": "CA-18",
  "domain": "offices",
  "title": "Gel du parcours de démonstration et test à blanc final",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-18",
   "ca 18",
   "demo",
   "29 decembre",
   "repetition"
  ],
  "summary_fr": "Gel du parcours live et test à blanc avant la présentation. Statut au registre (25 déc., 21 h 45) : à faire.",
  "summary_en": "Gel du parcours de démonstration et test à blanc final — registry status: à faire.",
  "invariants": [
   "pilier P1 Machine de manifestation"
  ],
  "actions": [],
  "gaps": [
   "CA-17."
  ],
  "status": "à faire",
  "demo_priority": 18,
  "pillar": "P1",
  "planned_day": "2026-12-29 matin",
  "critical_path": true
 },
 {
  "id": "CA-19",
  "domain": "offices",
  "title": "Cour du premier Office : « Populate the court »",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-19",
   "ca 19"
  ],
  "summary_fr": "court-populated.json : T01 Esmeralda, T02 Esther réservés ; T03–T16 agents du catalogue admis en essai local, tous acceptés par guard.js ; g2 = « not claimed — G-2 is human-only (Éric) ». Claude : la cour assise dans 17e6d3d est un essai d'Esmeralda, pas une décision d'Éric. Correspondance agent → trône toujours [À TRANCHER PAR ÉRIC]. Statut au registre (25 déc., 21 h 45) : essai local — décision d'Éric en attente.",
  "summary_en": "Cour du premier Office : « Populate the court » — registry status: essai local — décision d'Éric en attente.",
  "invariants": [
   "pilier P2 Auto-construction"
  ],
  "actions": [],
  "gaps": [
   "Décision d'Éric sur la composition de la cour."
  ],
  "status": "essai local — décision d'Éric en attente",
  "demo_priority": 19,
  "pillar": "P2",
  "planned_day": null,
  "critical_path": false
 },
 {
  "id": "CA-20",
  "domain": "offices",
  "title": "Trois verrous démontrables et garde locale d'admission",
  "keywords": [
   "offices",
   "cours actifs",
   "ca-20",
   "ca 20"
  ],
  "summary_fr": "Verrous : activation G-2 humaine, licences copyleft/peu claires en attente d'Éric, rien de publié. guard.js : liste fermée MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause ; refuse MIT-NC, Commons Clause, source vide, Bridget sur un trône, doublons. Statut au registre (25 déc., 21 h 45) : existant en local (commits e469d15, 278a560).",
  "summary_en": "Trois verrous démontrables et garde locale d'admission — registry status: existant en local (commits e469d15, 278a560).",
  "invariants": [
   "pilier P2 Auto-construction"
  ],
  "actions": [],
  "gaps": [],
  "status": "existant en local (commits e469d15, 278a560)",
  "demo_priority": 20,
  "pillar": "P2",
  "planned_day": null,
  "critical_path": false
 }
];

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[’'`]/g, ' ').replace(/[^a-z0-9\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function fr() {
    var l = '';
    try { l = localStorage.getItem('um_lang') || ''; } catch (e) {}
    if (!l) l = document.documentElement.lang || 'fr';
    return !/^en/i.test(l);
  }
  var DOMAINS = ['regles', 'cartographie', 'classe2', 'cardinaux', 'push-pull', 'offices'];

  function list(domain) {
    var d = domain ? norm(domain) : '';
    return ENTRIES.filter(function (e) { return !d || norm(e.domain) === d; }).map(function (e) { return e; });
  }
  function score(e, q) {
    var s = 0;
    var title = norm(e.title), id = norm(e.id);
    if (q === id) s += 20;
    if (e.id === 'O0' && /\bdemo\b|29 decembre|december 29|cours actifs/.test(q.replace(/-/g, ' '))) s += 8;
    (e.keywords || []).forEach(function (k) {
      var nk = norm(k);
      if (!nk) return;
      if (q === nk) s += 10;
      else if ((' ' + q + ' ').indexOf(' ' + nk + ' ') >= 0) s += 4 + Math.min(4, nk.split(' ').length);
      else if (nk.length >= 4 && q.indexOf(nk) >= 0) s += 3;
    });
    if (title && q.indexOf(title) >= 0) s += 6;
    var words = q.split(' ').filter(function (w) { return w.length >= 4; });
    var hay = norm([e.title, (e.keywords || []).join(' '), e.summary_fr, e.summary_en].join(' '));
    words.forEach(function (w) { if (hay.indexOf(w) >= 0) s += 1; });
    return s;
  }
  function find(query, max) {
    var q = norm(query);
    if (!q) return [];
    return ENTRIES.map(function (e) { return { entry: e, score: score(e, q) }; })
      .filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score || ((a.entry.demo_priority || 99) - (b.entry.demo_priority || 99)); })
      .slice(0, max || 8);
  }
  function summaryOf(e) { return fr() ? e.summary_fr : (e.summary_en || e.summary_fr); }
  function contextFor(query, maxItems) {
    var hits = find(query, maxItems || 3);
    return hits.map(function (h) {
      var e = h.entry;
      var line = '[' + e.id + ' · ' + e.domain + '] ' + e.title + ' — ' + e.summary_fr;
      if (e.status) line += ' (statut : ' + e.status + ')';
      if (e.actions && e.actions.length) line += ' Actions : ' + e.actions.map(function (a) { return JSON.stringify(a); }).join(', ') + '.';
      if (e.gaps && e.gaps.length) line += ' Manques : ' + e.gaps.join(' ; ') + '.';
      return line;
    }).join('\n');
  }
  function say(text) {
    if (window.UM_OPERATE && typeof window.UM_OPERATE.say === 'function') return window.UM_OPERATE.say(text);
    try {
      var u = new SpeechSynthesisUtterance(text); u.lang = fr() ? 'fr-CA' : 'en-US';
      speechSynthesis.speak(u);
    } catch (e) {}
    return Promise.resolve(true);
  }
  async function execute(idOrQuery, opts) {
    opts = opts || {};
    var hits = find(idOrQuery, 3);
    var exact = ENTRIES.filter(function (e) { return norm(e.id) === norm(idOrQuery); })[0];
    var e = exact || (hits[0] && hits[0].entry);
    if (!e) {
      var miss = fr() ? 'Je n’ai pas de connaissance enregistrée pour « ' + idOrQuery + ' ».' : 'I have no recorded knowledge for "' + idOrQuery + '".';
      if (!opts.silent) await say(miss);
      return { ok: false, entry: null, say: miss, results: [] };
    }
    var text = e.title + '. ' + summaryOf(e);
    if (!opts.silent) await say(text);
    var results = [];
    if (opts.runActions !== false && window.UM_OPERATE) {
      for (var i = 0; i < (e.actions || []).length; i++) {
        var a = Object.assign({ silent: false }, e.actions[i]);
        try { results.push(await window.UM_OPERATE(a)); } catch (err) { results.push({ ok: false, error: String(err && err.message || err) }); }
      }
    }
    var gaps = (e.gaps || []).slice();
    results.forEach(function (r) { if (r && r.missing && gaps.indexOf(r.missing) < 0) gaps.push(r.missing); });
    if (gaps.length && !opts.silent) {
      await say((fr() ? 'À bâtir ou à trancher : ' : 'To build or decide: ') + gaps.join(' ; ') + '.');
    }
    return { ok: true, entry: e, say: text, results: results, gaps: gaps, alternatives: hits.slice(1).map(function (h) { return h.entry.id; }) };
  }

  window.UM_KNOWLEDGE = {
    version: '22.07',
    domains: DOMAINS.slice(),
    entries: ENTRIES,
    list: list,
    find: function (q) { return find(q).map(function (h) { var o = Object.assign({}, h.entry); o.score = h.score; return o; }); },
    contextFor: contextFor,
    execute: execute
  };
})();
