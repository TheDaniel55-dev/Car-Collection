# Data format

`data/manifest.json`: `{ version, built, total, shards:[{y,file,hash,size,n}], source:{name,url,license,licenseUrl}, seed }`
`data/y{YYYY}.json`: `{ y, rows:[[id,name,toy,col,ser,y,ty,num,base,tp,wh,cy], ...] }`

| Field | Meaning |
|---|---|
| id | unique variant id (stable across rebuilds if possible) |
| name | casting name |
| toy | toy / card code (e.g. HLH72) |
| col | colour as written on the wiki |
| ser | series name |
| y | release year (shard key; `0` = unknown, used by starter data) |
| ty | type: m, ex, p, th, cv, rlc, sth, er (factory error). The app refines it on load (`refineType`): rubber tyres → p, a Treasure Hunt with rubber tyres since 2007 → sth, "N-Pack" series → mp |
| num | number in series / mainline number |
| base | casting code on the car's underside (often empty: wiki lists toy numbers; the app learns base codes when you add cars) |
| tp, wh | tampo/deco, wheels |
| cy | casting year (©) |

The app downloads `manifest.json` (network-first), compares each shard `hash` with what is installed, and downloads only changed shards as `data/yYYYY.json?h=<hash>`.
`seed: true` means the starter examples only; run **Actions → Refresh database** once to fetch the real catalogue.

## Saved cars (on the phone, IndexedDB store `owned`)

`{ id, pid, vid, snap, qty, prod, loc, st, note, photo, added, bm?, src?, ask?, hold? }`

| Field | Meaning |
|---|---|
| vid | id of the catalogue row it was added from; `null` for a car added by hand. Row ids can change between databases, so `src/relink.js` finds the row again from `snap` |
| snap | frozen description (name, colour, series, codes ...); stays valid whatever happens to the catalogue |
| bm | base material marked by the user: `metal`, `plastic` or missing. The catalogue does not have it yet |
| src | catalogue values last written to `snap`. `snap[f]` equal to `src[f]` = untouched, may follow the database; different = typed by the user, never overwritten |
| ask | questions already answered with "keep mine" (`{ pick, diff }`), so they are not repeated |
| hold | the user undid the changes: the car is left alone until "Update cars" is pressed |

`src`, `ask` and `hold` are optional: cars saved before 29 Dec 2026 do not have them, and older app versions ignore them.
Name, colour, quantity, batch, place, note, photo, status and base material are never changed by a database update.

Settings kept in the `meta` store: `fixes` (corrections to catalogue rows, tied to model + card code + colour, never to the row id),
`refreshSeen:<profile>`, `refreshUndo:<profile>`, `known:<profile>` (versions that existed before the last update).

`opts.codes` in the profile: `car` (default), `box` or `both` - which code the user reads. Both codes stay stored: `snap.base` is the one
under the car (the same on every version of a model, never replaced by the database once set), `snap.toy` the one on the box.
