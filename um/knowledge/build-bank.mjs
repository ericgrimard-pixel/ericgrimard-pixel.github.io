/* Rebuild um/knowledge/bank.json from the repo. Run: node um/knowledge/build-bank.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rules = JSON.parse(fs.readFileSync(path.join(root, 'um/engine/rules.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'um/derniere-version.html'), 'utf8');
const latest = [];
const re = /<span class="k">v(21\.\d+)<\/span><span class="d">([^<]+)<\/span>/g;
let m;
while ((m = re.exec(html))) latest.push('v' + m[1] + ' — ' + m[2].trim());

const fromRules = (rules.invariants || []).map(function (text, i) {
  return { id: 'invariant-' + i, source: 'um/engine/rules.json#invariants[' + i + ']', text: text };
});

const added = [
  {
    id: 'volume-observed-class-2',
    source: 'um/engine/engine.js S.obsC2 (v21.22)',
    text: 'A Class 2 volume is drawn only for the Class 2 the user is observing. Its Class 1 members stay at full emphasis. Other Class 2 volumes are not drawn. The existing per-object volume sliders still set size.'
  },
  {
    id: 'short-ghost',
    source: 'um/engine/engine.js SG (v21.18)',
    text: 'The short ghost is 8 copies over 35% of the straight T0 to T1 move, behind T1, with tau 0 and no exponential fade. Class 4 uses the same recipe.'
  },
  {
    id: 'voice-first',
    source: 'Éric, 30 Nov 2026, 00:57 Toronto',
    text: 'When Bridget opens in the manifestation engine, the user can speak and ask for anything directly. No click and no menu navigation is required. Voice is enough from the moment she opens. Menus stay; voice is an added path.'
  },
  {
    id: 'knowledge-bank-first',
    source: 'Éric, 30 Nov 2026, 00:56 Toronto',
    text: 'Bridget must connect to this shared knowledge bank before she accepts or executes an instruction. If the bank does not load, she refuses.'
  },
  {
    id: 'create-in-scene',
    source: 'Éric, 30 Nov 2026, 00:59 Toronto',
    text: 'Create mode happens inside the manifestation engine scene, not in a separate panel. Bridget asks in English for whatever is still needed, and the environment takes shape in the scene.'
  },
  {
    id: 'three-analyses',
    source: 'Éric, 30 Nov 2026, 01:01 and 01:02 Toronto',
    text: 'A data point is valid only when X, Y and Z each have at least one analysis and the three analyses are different. The coverage mark shows which axes are backed, for example X✓ Y✓ Z✗ · 2/3. Points without three analyses stay visible and are counted in the gaps.'
  },
  {
    id: 'no-silent-removal',
    source: 'family practice',
    text: 'Do not remove an existing control or behaviour unless Éric asked for that removal. The family name is Miriamphobots.'
  }
];

const bank = {
  version: rules.hub_version || 'v21.23',
  family: rules.family || 'Miriamphobots',
  motto: rules.motto || 'One seed, infinite roots, perpetual harvest.',
  metaphor: {
    summary: 'The Universal Metaphor reads any set of things as one space. Class 4 is the central object of the system. Class 2 objects are aggregates. Class 1 objects are the members. Time runs from T0 to T1. A short ghost is the trail of that move. Volume puts the observed Class 2 and its members in evidence.',
    classes: [
      { class: 4, role: 'Central object of the whole system.' },
      { class: 2, role: 'An aggregate. Its members are Class 1 objects.' },
      { class: 1, role: 'One thing in the file: a row, a city, a title, a club.' }
    ],
    time: 'T0 and T1 are the two takes. The short ghost plays along the move between them.',
    volume: 'Only the observed Class 2 shows a filled volume. Its Class 1 members stay bright.'
  },
  syntax: {
    commands: [
      { say: 'create', does: 'Enter Create mode in the scene.' },
      { say: 'create mode', does: 'Enter Create mode in the scene.' },
      { say: 'the file is <url>', does: 'Load a CSV or JSON file from a URL.' },
      { say: 'local file', does: 'Open the browser file chooser. This is the only extra UI.' },
      { say: 'group by <column>', does: 'Set the Class 2 grouping field.' },
      { say: 'size is <column>', does: 'Set the measure field.' },
      { say: 'time is <t0> and <t1>', does: 'Set the T0 and T1 columns.' },
      { say: 'skip', does: 'Skip the optional slot being asked.' },
      { say: 'yes', does: 'Build after the plan has been read back.' },
      { say: 'build it', does: 'Build after the plan has been read back.' },
      { say: 'open finance', does: 'Open the Finance environment. Same for art, health, sports, or a built name.' },
      { say: 'open class two <name>', does: 'Expand that Class 2 and show its volume.' },
      { say: 'collapse class two', does: 'Clear the observed Class 2 volume.' },
      { say: 'select <name>', does: 'Add the object to the selection. Deselect removes it.' },
      { say: 'play', does: 'Play T0 to T1.' },
      { say: 'what are the rules?', does: 'Read the rules in this bank.' },
      { say: 'what version is live?', does: 'Read the version in this bank.' },
      { say: 'what is a class two?', does: 'Read the metaphor in this bank.' },
      { say: 'is this point valid?', does: 'Read the three-analysis rule in this bank.' }
    ],
    slots: [
      { id: 'source', required: true, ask: 'What is the data file? Say a URL, or say local file.' },
      { id: 'class1', required: true, ask: 'Which column is the Class 1 item?' },
      { id: 'class2', required: true, ask: 'Which column groups Class 2?' },
      { id: 'size', required: true, ask: 'Which column is the size?' },
      { id: 't0', required: true, ask: 'Which column is T0 and which is T1?' },
      { id: 't1', required: true, ask: 'Which column is T0 and which is T1?' },
      { id: 'name', required: false, ask: 'What should the environment be called? Say skip to keep the file name.' },
      { id: 'colour', required: false, ask: 'Which column is the colour? Say skip if there is none.' },
      { id: 'axes', required: true, ask: 'Which column backs X, which backs Y, and which backs Z? Say none if no column is an analysis.' }
    ]
  },
  rules: fromRules.concat(added),
  happening: {
    version: rules.hub_version || 'v21.23',
    latest: latest.slice(-6),
    environments: ['Finance', 'Art', 'Santé', 'Sports']
  }
};

const out = path.join(root, 'um/knowledge/bank.json');
fs.writeFileSync(out, JSON.stringify(bank, null, 2) + '\n');
console.log('bank', bank.version, 'rules', bank.rules.length, 'latest', bank.happening.latest.length);
