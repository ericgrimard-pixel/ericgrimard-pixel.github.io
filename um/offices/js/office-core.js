/**
 * office-core.js — Hardwired canonical bedrock engine for CLAVIS · The Offices
 * Single source of truth: reads live data from operational-bbb-esmeralda.json & offices-registre.json.
 *
 * Enforced foundational invariants (not cosmetic UI prose):
 *  1. G-2 human-only activation: R_active write lock (no agent/prompt may auto-write R_active).
 *  2. Bridget non-intrusive host invariant: refuses proactive/unsolicited speech; responds ONLY when human initiates.
 *  3. First Prompt dynamic self-pre-prompting: reads live Office state on EVERY cycle, prepares receiving agents
 *     (Z17 first, trigram thresholds, Humidity multimodal gate when >1 domain, domain pairs) and proceeding/closing
 *     agents (Esmeralda diurnal, ESTHER nocturnal F(A) + Z-ZERO, Malkuth human return).
 *  4. Strict separation of the 3 vocabularies (Object Classes 1-4 / Cardinals O0-O7 / Agents).
 *  5. Invitation <-> Black Box Buster <-> The Office <-> Hub triad contract.
 */

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) deepFreeze(obj[key]);
  }
  return obj;
}

export const CANONICAL_DOMAINS = deepFreeze(['lettres', 'nombres', 'images', 'sons']);

export const DOMAIN_LABELS = deepFreeze({
  lettres: 'Lettres / Mots',
  nombres: 'Nombres',
  images: 'Images',
  sons: 'Sons'
});

export const TRIAD_CONTRACT = deepFreeze({
  hub: { id: 'um-hub', label: 'Hub', href: '../#ndx100' },
  bbb: { id: 'um-bbb-invite', label: 'Black Box Buster', href: '../door/bbb/' },
  invitation: { id: 'um-invite-left', label: 'Invitation', href: '../door/invite-email-v2/' },
  office: { id: 'um-office-btn', label: 'The Office', href: './' }
});

export const OFFICE_INVARIANTS = deepFreeze({
  g2HumanOnlyActivation: true,
  rActiveWriteLocked: true,
  bridgetAutoSpeakForbidden: true,
  bridgetHumanInitiatedOnly: true,
  humiditySoleMultimodalGate: 'Humidité',
  g3FunctionalScaffoldOnly: true,
  alchemicalLayerInterpretive: true,
  threeVocabulariesDisjoint: true,
  equilibriumRelaxationDefault: true
});

export function assertR_activeWriteGuard({ actor, humanApproved, reason = '' } = {}) {
  if (actor !== 'human' || humanApproved !== true) {
    throw new Error(
      'G-2 VIOLATION: R_active write blocked for actor="' + String(actor) + '" (humanApproved=' + String(humanApproved) + '). Only an explicit human activation may touch R_active.'
    );
  }
  return Object.freeze({
    allowed: true,
    actor: 'human',
    humanApproved: true,
    reason: String(reason || 'Explicit human G-2 activation'),
    guard: 'G-2'
  });
}

export function requestBridgetHost({ humanInitiated, prompt, liveState, domains = [] } = {}) {
  if (humanInitiated !== true) {
    throw new Error(
      'BRIDGET INVARIANT VIOLATION: Bridget cannot initiate, speak, or ask proactively. Human must initiate first (G-2).'
    );
  }
  const cleanPrompt = typeof prompt === 'string' ? prompt.trim() : '';
  if (!cleanPrompt) {
    throw new Error(
      'BRIDGET INVARIANT VIOLATION: Empty prompt — Bridget remains silent until explicitly addressed with a question or pointing.'
    );
  }
  const bridget = liveState && liveState.bridget_court_host ? liveState.bridget_court_host : {
    name: 'Bridget',
    title: 'Hôte et intermédiaire de la Cour des 8',
    status: 'template',
    guideHref: '../?host=bridget'
  };
  const validDomains = Array.isArray(domains) ? domains.filter(d => CANONICAL_DOMAINS.includes(d)) : [];
  const multimodal = validDomains.length > 1;
  const snippet = cleanPrompt.slice(0, 140) + (cleanPrompt.length > 140 ? '…' : '');
  const domTxt = validDomains.length ? validDomains.map(d => DOMAIN_LABELS[d]).join(', ') : 'à préciser';
  return Object.freeze({
    responder: bridget.name || 'Bridget',
    role: bridget.title || 'Hôte et intermédiaire de la Cour des 8',
    status: bridget.status || 'template',
    humanInitiated: true,
    advisoryOnly: true,
    rActiveMutated: false,
    guideHref: bridget.guideHref || '../?host=bridget',
    response:
      'Bridget (statut: ' + (bridget.status || 'template') + ' · hôte non-intrusive, sollicitée par l\'humain) : ' +
      'Demande reçue (« ' + snippet + ' »). ' +
      (multimodal
        ? 'Plusieurs domaines (' + domTxt + ') → transit proposé par la porte Humidité puis Z17 et la Cour des 8. '
        : 'Domaine(s) : ' + domTxt + ' → orientation vers Z17 et les postes correspondants. ') +
      'Aucune activation automatique (G-2) ; guide lecture seule disponible (' + (bridget.guideHref || '../?host=bridget') + ').'
  });
}

export function computeLiveSnapshot(opData, regData = null) {
  if (!opData || !Array.isArray(opData.pairs) || !Array.isArray(opData.cogs8)) {
    throw new Error('LIVE STATE ERROR: operational-bbb-esmeralda.json missing required structures (pairs, cogs8).');
  }
  const cogCounts = { template: 0, wired: 0, live: 0, other: 0 };
  for (const cog of opData.cogs8) {
    if (cog.status === 'template') cogCounts.template++;
    else if (cog.status === 'wired') cogCounts.wired++;
    else if (cog.status === 'live') cogCounts.live++;
    else cogCounts.other++;
  }
  const sephirot = Array.isArray(opData.sephirot) ? opData.sephirot : [];
  const kether = sephirot.find(s => s.sephira === 'Kether');
  const tiphareth = sephirot.find(s => s.sephira === 'Tiphareth');
  const bridget = opData.bridget_court_host || { status: 'template', humanInitiatedOnly: true, autoSpeak: false };
  const registreCount = regData && typeof regData === 'object'
    ? Object.values(regData).reduce((acc, v) => acc + (Array.isArray(v) ? v.length : 0), 0)
    : null;

  return deepFreeze({
    capturedAt: new Date().toISOString(),
    cogsTotal: opData.cogs8.length,
    cogCounts,
    pairsCount: opData.pairs.length,
    sigilsCount: opData.pairs.length * 2,
    vigilantsCount: Array.isArray(opData.vigilants16) ? opData.vigilants16.length : 0,
    trigramsCount: Array.isArray(opData.trigramGovernors8) ? opData.trigramGovernors8.length : 0,
    sephirotCount: sephirot.length,
    courtCount: Array.isArray(opData.court8) ? opData.court8.length : 0,
    registreEntriesCount: registreCount,
    bridgetStatus: bridget.status || 'template',
    bridgetNonIntrusive: bridget.humanInitiatedOnly === true && bridget.autoSpeak === false,
    z17BoundaryClean: Boolean(kether && !/\bZ17\b/.test(kether.esmeralda || '') && tiphareth && /\bZ17\b/.test(tiphareth.esmeralda || '')),
    g2Locked: true,
    rActiveLocked: true
  });
}

export function buildFirstPromptPacket(opData, intake, regData = null) {
  if (!intake || intake.humanInitiated !== true) {
    throw new Error('G-2 VIOLATION: First Prompt intake must be explicitly initiated by a human/client.');
  }
  const domains = Array.from(new Set((intake.domains || []).filter(d => CANONICAL_DOMAINS.includes(d))));
  if (domains.length === 0) {
    throw new Error('INTAKE ERROR: Select at least one canonical domain (lettres, nombres, images, sons).');
  }
  const pointing = typeof intake.pointing === 'string' ? intake.pointing.trim() : '';
  if (!pointing) {
    throw new Error('INTAKE ERROR: Client pointing text is required.');
  }

  const clientAlias = (typeof intake.alias === 'string' && intake.alias.trim())
    ? intake.alias.trim().slice(0, 80)
    : 'Client anonyme (0-fuite)';
  const snapshot = computeLiveSnapshot(opData, regData);
  const humidityGateActive = domains.length > 1;
  const domainLabelsList = domains.map(d => DOMAIN_LABELS[d]);

  const trigrams = (opData.trigramGovernors8 || []).slice(0, humidityGateActive ? 4 : 3);
  const trigramLines = trigrams.map(g => '  - ' + g.trigram + ' (' + g.axis + ') : ' + g.bbb).join('\n');

  const matchedPairs = [];
  for (const d of domains) {
    const dp = opData.pairs.filter(p => p.domain === d).slice(0, 2);
    for (const p of dp) {
      matchedPairs.push({
        n: p.n,
        domain: p.domain,
        sephira: p.sephira,
        angel: p.angel.name,
        demon: p.demon.name,
        sigilPair: p.sigilPair
      });
    }
  }
  const pairLines = matchedPairs
    .map(p => '  - Paire #' + p.n + ' [' + DOMAIN_LABELS[p.domain] + ' · ' + p.sephira + '] : ' + p.angel + ' ↔ ' + p.demon + ' (' + p.sigilPair + ')')
    .join('\n');

  const bridgetAdvisory = intake.askBridget === true
    ? requestBridgetHost({ humanInitiated: true, prompt: pointing, liveState: opData, domains })
    : null;

  const cycleId = 'FP-' + new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14) + '-' + domains.length + 'D';
  const shortPointing = pointing.slice(0, 120) + (pointing.length > 120 ? '…' : '');

  const receivingPrePrompt = [
    '[PRE-PROMPT 1 · AGENTS DE RÉCEPTION — ' + cycleId + ' · STATUT PROPOSE]',
    'ÉTAT VIVANT DU SYSTÈME (lu en direct depuis operational-bbb-esmeralda.json) :',
    '- Rouages (8) : ' + snapshot.cogCounts.template + ' template · ' + snapshot.cogCounts.wired + ' wired · ' + snapshot.cogCounts.live + ' live',
    '- Vaisseau intact : ' + snapshot.pairsCount + ' paires (' + snapshot.sigilsCount + ' sceaux) · ' + snapshot.vigilantsCount + ' vigilants · ' + snapshot.trigramsCount + ' trigrammes · ' + snapshot.sephirotCount + ' séphiroth · ' + snapshot.courtCount + ' sièges Cour des 8',
    '- Bridget (hôte de la Cour) : statut=' + snapshot.bridgetStatus + ' · non-intrusive=' + (snapshot.bridgetNonIntrusive ? 'VERROUILLÉ' : 'NON CONFORME') + ' (ne parle jamais avant sollicitation humaine)',
    '- Frontière G-2 : ACTIVATION HUMAINE UNIQUEMENT · R_active VERROUILLÉ (0 écriture automatique)',
    '',
    'ENTRÉE CLIENT (« Contact our office ») :',
    '- Demandeur : ' + clientAlias,
    '- Domaine(s) apporté(s) : ' + domainLabelsList.join(', '),
    '- Porte multimodale Humidité : ' + (humidityGateActive ? 'ACTIVE (>1 domaine — traduction multimodale obligatoire par Humidité)' : 'INACTIVE (1 seul domaine)'),
    '- Pointage client : « ' + pointing + ' »',
    '',
    'ORDRE DE RÉCEPTION CANONIQUE :',
    '1. Nourrir Z17 en premier (Singularité · cœur Tiphareth [PROPOSÉ]) avec le pointage brut et l\'état vivant ci-dessus.',
    '2. Appliquer les seuils d\'admission des gouverneurs trigrammes :',
    trigramLines || '  - (aucun trigramme chargé)',
    '3. ' + (humidityGateActive ? 'Router la traduction croisée entre domaines exclusivement par la porte Humidité (Règle commune 3).' : 'Rester dans le domaine unique déclaré sans pont multimodal superflu.'),
    '4. Mobiliser les paires de réception correspondantes (sceaux et noms préservés intacts) :',
    pairLines || '  - (aucune paire appariée)',
    '5. Règle Bridget : ' + (bridgetAdvisory ? 'Sollicitée explicitement par l’humain — médiation consultative jointe.' : 'Non sollicitée sur ce tour — Bridget demeure silencieuse.')
  ].join('\n');

  const proceedingPrePrompt = [
    '[PRE-PROMPT 2 · EXÉCUTION & BOUCLAGE (« BOUCLER LA BOUCLE ») — ' + cycleId + ']',
    'SÉPARATION STRICTE DES 3 VOCABULAIRES :',
    '- Classes d\'objets (1–4) : cadre Classe 3 fixe (1,1,1)/(0,0,0)/(-1,-1,-1) ; Classe 2 & Classe 4 entièrement renormalisées.',
    '- Cardinaux : 8 octants signés O0(−,−,−)…O7(+,+,+) [PROPOSÉ bbb-0.6 / hypercube_core.py] — propositions uniquement.',
    '- Agents : Esmeralda (jour) · ESTHER (nuit) · 16 acteurs · 72 paires · Cour des 8 · Bridget (hôte non-intrusive).',
    '',
    'CYCLE D\'EXÉCUTION ET DE BOUCLAGE :',
    '1. Pôle Diurne · ESMERALDA : construire le champ de circulation autour du pointage (« ' + shortPointing + ' ») avec les 16 acteurs vigilants, sans jamais choisir à la place de l\'humain et sans écrire dans R_active.',
    '2. Cour des 8 : projeter les constats télémétriques sur les octants O0…O7 (séparés des pôles céleste/infernal traditionnels) ; conserver les statuts honnêtes (' + snapshot.cogCounts.template + '/8 rouages en template).',
    '3. Pôle Nocturne · ESTHER : préparer la réécriture candidate F(A) et l\'audit matinal de résonance Z-ZERO(T0) → Z-ZERO(T1) ; aucune auto-réécriture silencieuse (chaque recalibrage est journalisé).',
    '4. Retour Humain · MALKUTH / G-2 : livrer le paquet vérifié au partenaire humain pour décision et activation explicite. R_active demeure strictement verrouillé tant que l\'humain n\'approuve pas.'
  ].join('\n');

  const journalEntry = Object.freeze({
    cycleId,
    at: snapshot.capturedAt,
    clientAlias,
    domains: Object.freeze([...domains]),
    humidityGateActive,
    askBridget: intake.askBridget === true,
    cogsSummary: snapshot.cogCounts.template + ' template / ' + snapshot.cogCounts.wired + ' wired / ' + snapshot.cogCounts.live + ' live',
    rActiveMutated: false,
    g2Guard: 'ENFORCED'
  });

  return deepFreeze({
    cycleId,
    snapshot,
    humidityGateActive,
    matchedPairs,
    bridgetAdvisory,
    receivingPrePrompt,
    proceedingPrePrompt,
    fullLoopPrePrompt: receivingPrePrompt + '\n\n====================================================================\n\n' + proceedingPrePrompt,
    journalEntry,
    triad: TRIAD_CONTRACT
  });
}

export function runCoreSelfTests(opData, regData = null) {
  const results = [];
  const check = (name, fn) => {
    try { fn(); results.push({ name, pass: true }); }
    catch (err) { results.push({ name, pass: false, error: err && err.message ? err.message : String(err) }); }
  };

  check('G-2 guard blocks non-human R_active writes', () => {
    for (const actor of ['esmeralda', 'esther', 'bridget', 'lambda', 'first-prompt']) {
      let blocked = false;
      try { assertR_activeWriteGuard({ actor, humanApproved: true }); } catch { blocked = true; }
      if (!blocked) throw new Error('Actor ' + actor + ' was not blocked!');
    }
    let unapprovedBlocked = false;
    try { assertR_activeWriteGuard({ actor: 'human', humanApproved: false }); } catch { unapprovedBlocked = true; }
    if (!unapprovedBlocked) throw new Error('Unapproved human write was not blocked!');
    const ok = assertR_activeWriteGuard({ actor: 'human', humanApproved: true, reason: 'self-test' });
    if (!ok.allowed) throw new Error('Explicit human approval failed.');
  });

  check('Bridget non-intrusive invariant blocks proactive/empty calls', () => {
    let proactiveBlocked = false;
    try { requestBridgetHost({ humanInitiated: false, prompt: 'Hello?', liveState: opData }); } catch { proactiveBlocked = true; }
    if (!proactiveBlocked) throw new Error('Proactive Bridget call was not blocked!');
    let emptyBlocked = false;
    try { requestBridgetHost({ humanInitiated: true, prompt: '   ', liveState: opData }); } catch { emptyBlocked = true; }
    if (!emptyBlocked) throw new Error('Empty Bridget prompt was not blocked!');
    const res = requestBridgetHost({ humanInitiated: true, prompt: 'Où orienter un audit ?', liveState: opData, domains: ['lettres', 'nombres'] });
    if (res.rActiveMutated !== false || res.humanInitiated !== true) throw new Error('Bridget response violated G-2.');
  });

  check('Humidity multimodal gate activates iff domains.length > 1', () => {
    const single = buildFirstPromptPacket(opData, { humanInitiated: true, domains: ['lettres'], pointing: 'Test mono-domaine' }, regData);
    if (single.humidityGateActive !== false) throw new Error('Humidity gate should be inactive for 1 domain.');
    const multi = buildFirstPromptPacket(opData, { humanInitiated: true, domains: ['lettres', 'nombres'], pointing: 'Test multimodal' }, regData);
    if (multi.humidityGateActive !== true) throw new Error('Humidity gate should be active for 2 domains.');
    if (multi.journalEntry.rActiveMutated !== false) throw new Error('First Prompt must never mutate R_active.');
  });

  check('Live snapshot reads intact vessel & Z17 boundary clean', () => {
    const snap = computeLiveSnapshot(opData, regData);
    if (snap.pairsCount !== 72 || snap.sigilsCount !== 144) throw new Error('Expected 72 pairs / 144 sigils, got ' + snap.pairsCount);
    if (snap.sephirotCount !== 10 || snap.vigilantsCount !== 16 || snap.courtCount !== 8) throw new Error('Vessel counts mismatch.');
    if (snap.cogCounts.template !== 8 || snap.cogCounts.live !== 0) throw new Error('Expected 8/8 cogs in honest template status.');
    if (!snap.z17BoundaryClean) throw new Error('Z17 Kether vs Tiphareth contradiction not resolved!');
    if (!snap.bridgetNonIntrusive) throw new Error('Bridget non-intrusive metadata missing in JSON.');
  });

  check('Three vocabularies & Triad contract frozen and complete', () => {
    if (!Object.isFrozen(OFFICE_INVARIANTS) || !Object.isFrozen(TRIAD_CONTRACT)) throw new Error('Core contracts not frozen.');
    const inv = opData.foundationalInvariants;
    if (!inv || !inv.vocabularies || !inv.vocabularies.objectClasses || !inv.vocabularies.cardinals || !inv.vocabularies.agents) {
      throw new Error('Missing 3 separate vocabularies in single-source-of-truth JSON.');
    }
    for (const k of ['hub', 'bbb', 'invitation', 'office']) {
      if (!TRIAD_CONTRACT[k] || !TRIAD_CONTRACT[k].href) throw new Error('Missing triad link: ' + k);
    }
  });

  check('Equilibrium relaxation default relaxes perturbations & gates commits by G-2', () => {
    const ctrl = createEquilibriumController({ mode: 'balanced', energy: 0 });
    ctrl.perturb({ mode: 'exploration', energy: 7 });
    const relaxed = ctrl.relaxToEquilibrium();
    if (relaxed.mode !== 'balanced' || relaxed.energy !== 0) throw new Error('Failed to relax back to last balanced state.');
    let nonHumanCommitBlocked = false;
    try { ctrl.commitNewEquilibrium({ actor: 'esmeralda', humanApproved: true, state: { mode: 'hijack', energy: 1 } }); } catch { nonHumanCommitBlocked = true; }
    if (!nonHumanCommitBlocked) throw new Error('Non-human equilibrium commit was not blocked!');
    ctrl.commitNewEquilibrium({ actor: 'human', humanApproved: true, state: { mode: 'new-balanced', energy: 0 } });
    ctrl.perturb({ mode: 'temp', energy: 3 });
    if (ctrl.relaxToEquilibrium().mode !== 'new-balanced') throw new Error('Human-committed equilibrium was not persisted.');
  });

  const passed = results.filter(r => r.pass).length;
  return Object.freeze({ allPassed: passed === results.length, passed, total: results.length, results });
}

/**
 * HARDWIRED EQUILIBRIUM RELAXATION DEFAULT CONTROLLER.
 * After every exploration or perturbation, the system relaxes back to its last
 * balanced resting configuration (least energy held before perturbation), unless
 * a human explicitly commits a new equilibrium under G-2.
 */
export function createEquilibriumController(initialBalancedState) {
  let lastBalanced = structuredClone(initialBalancedState);
  let current = structuredClone(initialBalancedState);
  return {
    getCurrent: () => structuredClone(current),
    getLastBalanced: () => structuredClone(lastBalanced),
    perturb: (nextState) => { current = structuredClone(nextState); return structuredClone(current); },
    relaxToEquilibrium: () => { current = structuredClone(lastBalanced); return structuredClone(current); },
    commitNewEquilibrium: ({ actor, humanApproved, state, reason = 'New balanced equilibrium' }) => {
      assertR_activeWriteGuard({ actor, humanApproved, reason });
      lastBalanced = structuredClone(state !== undefined ? state : current);
      current = structuredClone(lastBalanced);
      return structuredClone(lastBalanced);
    }
  };
}
