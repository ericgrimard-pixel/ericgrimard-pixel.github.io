# Bridget builds an environment inside the scene

Hub v21.23. Create mode is a mode of the manifestation engine, not a separate panel. The existing « Créer » overlay stays as it was in v21.16. Bridget asks in English, by voice, and the scene is the workspace.

## How Finance, Santé and Sport are built today

The engine boots one record from `LIB`. `switchSys(id)` finds that record and calls `boot`.

- **Finance** (`id: world`) is a market. Class 1 is a listed title. Class 2 cards are sector, country and industry. The two takes are T0 and T1. The first three assigned lines are the position: price, volume, traded value. The file is the long market library under `um/engine/lib.js` and the market shards.
- **Santé** (`id: health`, and the cuts such as `sante-villes`, `sante-provinces`) is a column system (`kind: "cols"`). Each Class 1 row carries `st`: one array of numbers per take. `c2` is the list of Class 2 cards. Each row lists the card indexes it belongs to. Dates are the two takes. Sources (UN IGME, UN DESA WUP, StatCan) are named on the system, not as three per-point analyses.
- **Sport** (`id: sports`, football, hockey) uses the same idea. Football is `kind: "cols"` with two seasons. X, Y, Z are points per match, normalised rank, and goal difference. The source is one Wikipedia reading of the final tables, not a separate analysis per axis.

A column system the engine already understands has:

- `dates`: two labels, so the short ghost can run
- `cols` and `lines`: the numeric measures
- `assign`: ten lines, the last being `km`
- `c2`: Class 2 cards `{id, ty, name, short}`
- `t[]`: `{s, id, st:[[...T0], [...T1]], c2:[card index]}`
- `ctype`: labels for the Class 2 kinds

The short ghost, multi-select, the right-hand hierarchy and the v21.22 volume rule then apply by themselves, because they live in the engine.

## Generic pipeline

Data file (CSV or JSON) → column detection → Bridget asks only for the slots she cannot infer → mapping:

| Slot | Role |
|---|---|
| Class 1 column | The row name |
| Class 2 column | The group |
| Size column | The measure |
| T0 and T1 columns | The two takes of that measure |

Then the same `cols` record is pushed onto `LIB`, stored in `localStorage` (`um.bazaar.envs.v1`), added beside Finance, Art, Santé and Sport, and opened with `switchSys`. As soon as Class 1, Class 2 and a measure are known, a preview is drawn in the scene. When T0 and T1 are known, the short ghost can play.

## Knowledge bank

`um/knowledge/bank.json` is rebuilt by `node um/knowledge/build-bank.mjs`. It has four sections: metaphor, syntax (commands and required slots), rules copied from `rules.json` plus the voice and volume rules, and what is happening (version, recent deliveries, the four environments). Bridget fetches `/um/knowledge/bank.json` and refuses instructions if it does not validate. She says `Knowledge bank connected — vX, N rules` before she listens.

## Voice

Speech recognition is `en-US`. She listens when she is opened, including by `/um/?bridget=1` or the existing `?host=bridget` path. After each utterance she listens again. Typed text still works, in the existing conversation line or by calling the same `ask`.

Browsers often block the microphone until a gesture. If `start()` fails with `not-allowed`, she says so and waits for one key or one tap. Headless tests do not start the microphone.

## Create mode

Saying `create` or `create mode` does not open a new panel. Bridget speaks, and a single line sits on the scene. She asks for a URL, or `local file` opens the browser file chooser and nothing else. She then asks, one question at a time, or T0 and T1 together, only for slots that are still empty. `skip` is only for optional slots (name is taken from the file, colour). `actually, group by …` changes an earlier answer. When the required slots are filled she reads the plan, including the volume rule, and waits for `yes` or `build it`.

## Not yet

Android APK voice, a local language model, syncing the bank to ÉCHANGE, bazaar hosting and fees. None of those are in this version.
