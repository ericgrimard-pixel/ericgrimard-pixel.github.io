/* um/engine/data/lib-country-birth.js — Hub v21.59 — Claude, 10 Dec 2026. Éric, voice, 9 Dec 2026, 21 h 55: data that fill a whole column for every country are good everywhere, with all the transversality possible. Hand-written (a name table and a loop; no data of its own).
   Every column floor whose Class 2 has a country column (type "cty", e.g. MLB birthCountry from the Lahman People table) receives, for each Class 1 member, the Fiche lines of its country taken from window.UM_COUNTRY (lib-sante-transversal.js) and window.UM_COUNTRY_WAGES (lib-country-wages.js), prefix b_, label "<the Class 2 country column's own label> · … (2024)" (Birth country for MLB). v21.62: never on an Art floor (Éric, 10 Dec 2026, 17 h 16).
   The country tables have the takes 1990 and 2024; a floor whose takes are other years (MLB 2024 → 2025) receives the 2024 value, stated in the label, at both of its takes. Never assigned to an axis: the floor's geometry is unchanged. A Class 2 country card collapses its members like any card, so it shows its country's values.
   Names are the dataset's own spellings, kept as they are. [INCOMPLET] Aruba, Curaçao, Guam, Puerto Rico (P.R.), Taiwan: not among the 191 countries of the table, empty values. [À VÉRIFIER] England → GBR (United Kingdom). Load after lib-country-wages.js. */
(function(){
  var L = (typeof LIB !== 'undefined' && LIB) ? LIB : (window.LIB || []);
  var NAME = {"USA":"USA","CAN":"CAN","D.R.":"DOM","Venezuela":"VEN","Cuba":"CUB","México":"MEX","Mexico":"MEX","Japan":"JPN","Colombia":"COL","Panama":"PAN","South Korea":"KOR","Australia":"AUS","Nicaragua":"NIC","Brazil":"BRA","Germany":"DEU","Italy":"ITA","Bahamas":"BHS","Honduras":"HND","Peru":"PER","Portugal":"PRT","South Africa":"ZAF","England":"GBR",
    "Aruba":"ABW","Curaçao":"CUW","Guam":"GUM","P.R.":"PRI","Taiwan":"TWN",
    /* v21.60: MoMA Nationality (demonyms as written in Artists.csv). Historical states, peoples and regions are not mapped: Czechoslovakian, Yugoslav(ian), Persian, Catalan, Coptic, Caribbean, Sahrawi, Native American, Canadian Inuit, Hopi, Tlingit, Oneida, Chippewa, Six Nations, Spirit Lake Dakota, Inuvialuk, Anmatyerr, Kalaaleq, Ivatan, Hmong, Nationality unknown [INCOMPLET]; Congolese (COD or COG) not mapped [À VÉRIFIER]. */
    "American":"USA","German":"DEU","French":"FRA","British":"GBR","English":"GBR","Scottish":"GBR","Welsh":"GBR","Italian":"ITA","Japanese":"JPN","Swiss":"CHE","Dutch":"NLD","Russian":"RUS","Austrian":"AUT","Canadian":"CAN","Brazilian":"BRA","Mexican":"MEX","Spanish":"ESP","Argentine":"ARG","Polish":"POL","Swedish":"SWE","Danish":"DNK","Chinese":"CHN","Belgian":"BEL","Czech":"CZE","Israeli":"ISR","Chilean":"CHL","South African":"ZAF","Venezuelan":"VEN","Cuban":"CUB","Australian":"AUS","Colombian":"COL","Finnish":"FIN","Hungarian":"HUN","Indian":"IND","Norwegian":"NOR","Peruvian":"PER","Korean":"KOR","South Korean":"KOR","Croatian":"HRV","Turkish":"TUR","Irish":"IRL","Uruguayan":"URY","Iranian":"IRN","Romanian":"ROU","Serbian":"SRB","New Zealander":"NZL","Haitian":"HTI","Nigerian":"NGA","Slovenian":"SVN","Greek":"GRC","Ukrainian":"UKR","Portuguese":"PRT","Puerto Rican":"PRI","Icelandic":"ISL","Lebanese":"LBN","Senegalese":"SEN","Egyptian":"EGY","Slovak":"SVK","Georgian":"GEO","Palestinian":"PSE","Moroccan":"MAR","Bosnian":"BIH","Guatemalan":"GTM","Vietnamese":"VNM","Algerian":"DZA","Ecuadorian":"ECU","Zimbabwean":"ZWE","Nicaraguan":"NIC","Thai":"THA","Kenyan":"KEN","Ghanaian":"GHA","Bulgarian":"BGR","Taiwanese":"TWN","Pakistani":"PAK","Ivorian":"CIV","Iraqi":"IRQ","Macedonian":"MKD","Filipino":"PHL","Bangladeshi":"BGD","Bolivian":"BOL","Panamanian":"PAN","Albanian":"ALB","Malaysian":"MYS","Singaporean":"SGP","Luxembourger":"LUX","Luxembourgish":"LUX","Sudanese":"SDN","Latvian":"LVA","Lithuanian":"LTU","Malian":"MLI","Kazakhstani":"KAZ","Mozambican":"MOZ","Syrian":"SYR","Estonian":"EST","Costa Rican":"CRI","Paraguayan":"PRY","Tanzanian":"TZA","Tunisian":"TUN","Ethiopian":"ETH","Azerbaijani":"AZE","Bahamian":"BHS","Namibian":"NAM","Kyrgyz":"KGZ","Kyrgyzstani":"KGZ","Cameroonian":"CMR","Indonesian":"IDN","Dominican":"DOM","Sri Lankan":"LKA","Salvadoran":"SLV","Trinidad and Tobagonian":"TTO","Kuwaiti":"KWT","Uzbekistani":"UZB","Jamaican":"JAM","Cypriot":"CYP","Tajik":"TJK","Cambodian":"KHM","Afghan":"AFG","Ugandan":"UGA","Mauritanian":"MRT","Saudi Arabian":"SAU","Rwandan":"RWA","Burkinabe":"BFA","Burkinabé":"BFA","Jordanian":"JOR","Angolan":"AGO","Central African":"CAF","Beninese":"BEN","Sierra Leonean":"SLE","Emirati":"ARE","Nepali":"NPL"};
  var SRC = [window.UM_COUNTRY, window.UM_COUNTRY_WAGES].filter(function (x) { return x && x.t && x.cols; });
  if (!SRC.length) return;
  function row(iso) {
    var out = [], any = false;
    SRC.forEach(function (S) { var r = S.t[iso], d = S.takes.indexOf('2024'), v = r && d >= 0 ? r[d] : null;
      S.cols.forEach(function (c, k) { var x = v ? v[k] : null; if (x != null) any = true; out.push(x == null ? null : x); }); });
    return any ? out : null;
  }
  L.forEach(function (s) {
    if (!s || s.kind !== 'cols' || !s.data || !Array.isArray(s.data.t) || !Array.isArray(s.data.c2)) return;
    if (/^Art\b/.test(s.silo || '')) return; /* v21.62 (Éric, voice, 10 Dec 2026, 17 h 16): no health or country rows on the museum floors — they have nothing to do with art */
    var D = s.data; if (D.cols.indexOf('b_' + SRC[0].cols[0]) >= 0) return;
    var cty = {}; D.c2.forEach(function (c, i) { if (c && c.ty === 'cty') cty[i] = NAME[c.name] || null; });
    if (!Object.keys(cty).length) return;
    var lab = (D.ctype && D.ctype.cty && D.ctype.cty.label) || 'Birth country';
    var R = D.t.map(function (o) { var iso = null; (o.c2 || []).forEach(function (i) { if (i in cty) iso = cty[i]; }); return iso ? row(iso) : null; });
    var hit = R.filter(Boolean).length; if (!hit) return;
    SRC.forEach(function (S) { S.cols.forEach(function (c, k) { D.cols.push('b_' + c); D.lines.push({id: 'b_' + c, label: lab + ' · ' + S.lines[k].label + ' (2024)', fmt: S.lines[k].fmt}); }); });
    var NUL = D.cols.slice(D.cols.indexOf('b_' + SRC[0].cols[0])).map(function () { return null; });
    D.t.forEach(function (o, j) { var r = R[j]; o.st = o.st.map(function (v) { return v ? v.concat(r || NUL) : v; }); });
    s.transversal = (s.transversal || []).concat(['country-birth: ' + hit + '/' + D.t.length + ' members with a country row']);
  });
})();
