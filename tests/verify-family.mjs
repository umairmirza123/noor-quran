// Checks the family tree data: run with  node tests/verify-family.mjs
import { readFileSync } from "node:fs";
const url = "data:text/javascript;base64," + Buffer.from(readFileSync(new URL("../src/familyData.js", import.meta.url), "utf8")).toString("base64");
const { PEOPLE, BLOOD, MARRIED, WALK, ALSO, WIVES, CHILDREN, ORDER, AUNTS, TRUNK, GROUPS } = await import(url);
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? "PASS" : "FAIL", what); };
const all = Object.values(PEOPLE), has = (i) => !!PEOPLE[i];
check(all.every((p) => p.src.length && GROUPS[p.group]), `all ${all.length} people name a source and a group`);
check(all.every((p) => p.src.every((s) => !/^[BMDTQ] /.test(s) || /^([BDT] \d+|M \d+[a-z]?|Q \d+:\d+)$/.test(s))), "every reference is written correctly");
check([...BLOOD, ...MARRIED].every(([a, b]) => has(a) && has(b)), "every line joins two known people");
check(all.every((p) => !p.meets || has(p.meets)) && Object.entries(ALSO).every(([k, l]) => has(k) && l.every(([, w]) => has(w))) && WALK.every((w) => w.at.every(has) && w.src.length), "every button leads to a known person");
const seen = new Set(["muhammad"]); for (let n = 0; n !== seen.size;) { n = seen.size; [...BLOOD, ...MARRIED].forEach(([a, b]) => { if (seen.has(a)) seen.add(b); else if (seen.has(b)) seen.add(a); }); }
check(seen.size === all.length, "everyone is joined to the tree");
check(WIVES.length === 12 && CHILDREN.length === 7 && ORDER.length === 9 && AUNTS.length === 6, "eleven wives and Mariyah, seven children, nine uncles, six aunts");
check(TRUNK.length === 22 && TRUNK[0] === "adnan" && TRUNK.at(-1) === "muhammad", "21 forefathers from Adnan to Abdullah");
check(TRUNK.slice(1, 16).every((id, i) => !/(\d+)/.test(PEOPLE[id].rel) || Number(PEOPLE[id].rel.match(/\d+/)[0]) === 21 - i - 1), "forefathers are numbered in order");
const wife = WIVES.filter((w) => w !== "khadijah" && w !== "mariyah");
check(wife.every((w) => { const d = PEOPLE[w].died || PEOPLE[w].tag, y = (d.match(/\d+/g) || []); return d.startsWith("d. ") && y.length && y.every((n) => new RegExp(`\\{${n}[:}]`).test(PEOPLE[w].dates.replace(/Married[^.;]*[.;]/, w === "zaynabkh" ? "" : ""))); }), "the year of death beside each wife matches her card");
process.exit(bad ? 1 : 0);
