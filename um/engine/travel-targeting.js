/* v21.33 — Voyage: mandatory airline client-targeting checklist (Éric, chat, 2 Dec 2026).
   Every travel floor, door or panel is checked against these eight categories. Gaps are flagged visibly
   ([INCOMPLET]), per the sparse-field rule. Status is what lib-travel-us-501.js actually carries; nothing invented. */
(function () {
  var CATS = [
    { n: 1, id: 'demographics', name: 'Démographie des clients', en: 'Customer demographics',
      what: 'âge, genre, revenu, profession, scolarité, état civil, taille de la famille, lieu, nationalité / résidence',
      sources: 'systèmes de réservation, programmes de fidélité (FFP), IATA Direct Data Solutions (DDS), Cirium (démographie passagers agrégée)',
      status: 'gap', have: '' },
    { n: 2, id: 'behavior', name: 'Comportement de voyage et réservation', en: 'Travel behavior and booking patterns',
      what: 'fréquence, routes / destinations / aéroports préférés, délai de réservation, classe de cabine, sensibilité au prix, canal (direct, OTA, appli)',
      sources: 'CRS / FFP internes, Airline Data Inc. The Hub, Sabre Global Demand Data, OAG, Cirium (réservations en temps réel)',
      status: 'partial', have: 'réseau seulement : routes au départ, destinations distinctes, routes internationales par aéroport (OpenFlights, juin 2014). Aucune donnée passager, aucun délai, aucune classe, aucun canal.' },
    { n: 3, id: 'loyalty', name: 'Programmes de fidélité', en: 'Loyalty program data',
      what: 'palier, points / milles accumulés, échangés, achetés, promotions, carte de crédit co-marquée, partenaires',
      sources: 'bases FFP, Points.com (transactions de fidélité)',
      status: 'gap', have: '' },
    { n: 4, id: 'engagement', name: 'Interactions et engagement', en: 'Customer interaction and engagement',
      what: 'site / appli (pages, recherches, réservations abandonnées), courriels (ouvertures, clics), réseaux sociaux (X, Facebook), service client',
      sources: 'CRM et plateformes courriel, analytique sociale, systèmes de rétroaction',
      status: 'gap', have: '' },
    { n: 5, id: 'preferences', name: 'Préférences et mode de vie', en: 'Passenger preferences and lifestyle',
      what: 'motif (affaires, loisir, visite famille), valeurs (écolo, luxe), services (Wi-Fi, repas, espace), comportement en ligne',
      sources: 'profils FFP, sondages, Points.com (750 M profils), moissonnage de forums / avis / sentiment',
      status: 'gap', have: '' },
    { n: 6, id: 'competitor', name: 'Concurrence et marché', en: 'Competitor and market insights',
      what: 'tarifs et tendances des concurrents, performance des routes, volumes, demande par route, avis sur les concurrents',
      sources: 'OAG (tarifs, horaires), Bright Data (jeux de données aériens), moissonnage OTA, sentiment sur X',
      status: 'partial', have: 'compagnies distinctes par aéroport et Classe 2 « compagnie » (144) : qui dessert quoi. Aucun tarif, aucun volume, aucun avis.' },
    { n: 7, id: 'operational', name: 'Opérations et performance', en: 'Operational and performance data',
      what: 'ponctualité, historique des retards, satisfaction (NPS, notes après vol), type d’appareil et configuration',
      sources: 'OAG (statut, historique), Bright Data (ponctualité), CFS interne, plateformes d’avis',
      status: 'partial', have: 'infrastructure seulement : piste la plus longue, pistes ouvertes, altitude (OurAirports, déc. 2026). Aucune ponctualité, aucun retard, aucune satisfaction.' },
    { n: 8, id: 'financial', name: 'Finances et transactions', en: 'Financial and transactional data',
      what: 'dépense moyenne par réservation, revenus annexes (bagages, siège), modes de paiement, remboursements / annulations',
      sources: 'systèmes internes de réservation et paiement, IATA DDS (ventes agrégées), Points.com (devises de fidélité)',
      status: 'gap', have: '' }
  ];
  var NOTES = [
    'Vie privée : RGPD (GDPR) et CCPA s’appliquent aux huit catégories.',
    'Moissonnage des OTA : source valable mais juridiquement sensible (conditions d’utilisation, vie privée).',
    'Exactitude : les données moissonnées doivent être vérifiées avant usage.',
    'Éthique : le profilage a des limites ; on ne cible pas au-delà de ce qui est consenti.',
    'Risque : ne pas négliger les voyageurs sensibles au prix au profit des clients à forte valeur.'
  ];
  var PROVIDERS = ['OAG', 'Cirium', 'IATA DDS', 'Bright Data', 'Points.com', 'Airline Data Inc.', 'Sabre Global Demand Data'];
  var APPLIES = ['étage Voyage (travel-us)', 'porte travel-us', 'tout panneau Voyage'];
  window.UM_TRAVEL_TARGETING = { categories: CATS, notes: NOTES, providers: PROVIDERS, applies: APPLIES, system: 'travel-us' };

  function count(st) { return CATS.filter(function (c) { return c.status === st; }).length; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]; }); }
  function build() {
    var stage = document.getElementById('stage');
    if (!stage || document.getElementById('um-travel-cible')) return;
    var d = document.createElement('details');
    d.id = 'um-travel-cible';
    d.hidden = true;
    var cov = count('covered'), part = count('partial'), gap = count('gap');
    var html = '<summary>Données de ciblage · ' + cov + '/8 couvertes · ' + part + ' partielles · <span class="um-gap-badge">INCOMPLET</span> ' + gap + '</summary>';
    html += '<p class="lead">Liste obligatoire pour tout étage, porte ou panneau Voyage. S’applique à : ' + esc(APPLIES.join(' · ')) + '.</p><ol>';
    CATS.forEach(function (c) {
      var tag = c.status === 'covered' ? '<span class="ok">COUVERT</span>' : c.status === 'partial' ? '<span class="part">PARTIEL</span>' : '<span class="um-gap-badge">INCOMPLET</span>';
      html += '<li data-cat="' + c.id + '" data-status="' + c.status + '">' + tag + ' <b>' + esc(c.name) + '</b> <i>(' + esc(c.en) + ')</i>' +
        '<br>Cherché : ' + esc(c.what) + '<br>Sources : ' + esc(c.sources) +
        (c.have ? '<br>Ici : ' + esc(c.have) : '<br>Ici : <span class="um-gap-badge">INCOMPLET : aucune donnée</span>') + '</li>';
    });
    html += '</ol><p><b>Fournisseurs à suivre :</b> ' + esc(PROVIDERS.join(' · ')) + '</p><ul class="notes">';
    NOTES.forEach(function (n) { html += '<li>' + esc(n) + '</li>'; });
    html += '</ul>';
    d.innerHTML = html;
    stage.appendChild(d);
  }
  function isTravel() {
    var h = (location.hash || '').replace(/^#/, '').replace(/^\//, '').split('?')[0].toLowerCase();
    if (document.body.classList.contains('um-menu')) return false;
    if (h === 'travel' || h === 'voyage' || h.indexOf('travel-us') === 0) return true;
    var sel = document.getElementById('sys');
    return !!(sel && sel.value === 'travel-us');
  }
  function paint() {
    build();
    var d = document.getElementById('um-travel-cible');
    if (d) d.hidden = !isTravel();
  }
  var keep = { signal: new AbortController().signal };
  addEventListener('hashchange', function () { setTimeout(paint, 50); }, keep);
  document.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#um-universes')) setTimeout(paint, 50); }, keep);
  document.addEventListener('change', function (ev) { if (ev.target && ev.target.id === 'sys') setTimeout(paint, 50); }, keep);
  paint();
})();
