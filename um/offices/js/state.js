/** Shared selection / filter state for Vaisseau ↔ Répertoire */
export const state = {
  data: null,
  selected: null, // { kind:'pair'|'court', n?, name?, domain?, ... }
  filterDomain: 'all',
  filterChoir: 'all',
  filterRank: 'all',
  seek: '',
  pole: 'night', // night=Esther, day=Esmeralda
  mode: 'vessel', // vessel | repertoire
  listeners: new Set(),
};

export function subscribe(fn) {
  state.listeners.add(fn);
  return () => state.listeners.delete(fn);
}

export function emit() {
  state.listeners.forEach((fn) => {
    try { fn(state); } catch (e) { console.warn(e); }
  });
}

export function setMode(mode) {
  state.mode = mode;
  emit();
}

export function setPole(pole) {
  state.pole = pole;
  emit();
}

export function setFilterDomain(d) {
  state.filterDomain = d;
  emit();
}

export function setSeek(q) {
  state.seek = q;
  emit();
}

export function setChoir(c) {
  state.filterChoir = c;
  emit();
}

export function setRank(r) {
  state.filterRank = r;
  emit();
}

export function selectPair(pair) {
  state.selected = {
    kind: 'pair',
    n: pair.n,
    domain: pair.domain,
    choir: pair.choir,
    angel: pair.angel,
    demon: pair.demon,
    labour: pair.labour,
    opposition: pair.opposition,
    label: `${pair.n}. ${pair.angel.name} · ${pair.demon.name}`,
  };
  emit();
}

export function selectCourt(c) {
  state.selected = {
    kind: 'court',
    name: c.name,
    pole: c.pole,
    quarter: c.quarter,
    kerub: c.kerub,
    vacant: c.vacant,
    domain: 'court',
    label: `Cour · ${c.name}`,
  };
  emit();
}

export function clearSelection() {
  state.selected = null;
  emit();
}

export function pairMatchesFilters(p) {
  if (state.filterDomain !== 'all' && p.domain !== state.filterDomain) return false;
  if (state.filterChoir !== 'all' && p.choir !== state.filterChoir) return false;
  if (state.filterRank !== 'all') {
    const ranks = (p.demon && p.demon.ranks) || [];
    if (!ranks.includes(state.filterRank)) return false;
  }
  const q = (state.seek || '').trim().toLowerCase();
  if (!q) return true;
  const hay = [
    String(p.n),
    p.angel?.name,
    p.demon?.name,
    p.choir,
    p.domain,
    ...(p.demon?.aka || []),
    ...(p.angel?.offices || []),
    ...(p.demon?.offices || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}
