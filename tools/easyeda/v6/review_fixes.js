// Layout part of the 2026-12-26 hardware review fixes (docs/HARDWARE-REVIEW.md items 5 to 7). Run ONCE.
// Moves the amp capacitors next to U3 pin 6, widens VSW from Q3 to LDO1 to 30 mil, adds a second VSW via, fixes silkscreen.
// Checks every old primitive first and changes nothing if one is missing. Afterwards: rebuild pours + DRC (drcrun.js).
await eda.dmt_EditorControl.openDocument("b3a6afff1e9d1cad"); await new Promise(r=>setTimeout(r,1500));
const proj = await eda.dmt_Project.getCurrentProjectInfo();
if (!proj || proj.uuid !== "2c96b9a5e03d487b8063b09d3826f9d7") return {stop: "wrong project", uuid: proj && proj.uuid};
const delLines = [
  ["b479f5e59472486a", "VSW", 1085.159, -177.598],
  ["ab9f8d8a73ee5732", "VSW", 1025.317, -237.44],
  ["adec9c14fa185b2c", "GND", 1020, -292.6],
  ["1086f4e3139a1a9c", "GND", 1020, -167.6],
  ["277587dae8f925a5", "$1N25", 1559.961, 187.598],
  ["bb386272859d73dc", "$1N25", 1599.961, 227.598],
  ["97c37b67eb67d8f2", "$1N25", 1599.961, 246.122],
  ["17578332fc1d908d", "VSW", 1561.233, 227.401],
  ["353904fdf763767d", "VSW", 1442.324, 227.401],
  ["885fa1af8076ccf3", "VSW", 1591.233, 197.401],
  ["fa6f1168a78d2b1f", "VSW", 1591.233, 107.401],
  ["6f53d69a65a55dd5", "VSW", 1621.233, 77.401],
  ["a0406d2f6c74ff2a", "VSW", 1784.579, 77.401],
  ["bba07c44ef088dd7", "VSW", 1801.232, 77.401],
  ["c4b94e8b8ce71a0f", "VSW", 1833.759, 44.875],
  ["60745945619c5762", "VSW", 1833.759, 20.322],
  ["31a3cb086ef37644", "VSW", 1816.036, 2.598],
  ["3cc5fb7eda6fe3bd", "VSW", 1784.579, 2.598],
  ["b0de73b9934dd711", "VSW", 1817.559, -30.382],
  ["a43cbe48bd4a62d1", "VSW", 1817.559, -110.0]
];
const delVias = [
  ["747d1cf68c9657ae", "$1N25", 1599.961, 227.598],
  ["85d3c63e944b7ab3", "GND", 1755.5, 107.1]
];
const addVias = [
  ["GND", 622, -228],
  ["GND", 675, -75],
  ["$1N25", 1613, 241],
  ["GND", 1755, 124],
  ["VSW", 1914, -301]
];
const addLines = [
  ["VSW", 1, 660, -180, 720.499, -180, 24],
  ["GND", 1, 660, -235.2, 629, -235.2, 12],
  ["GND", 1, 629, -235.2, 622, -228, 12],
  ["GND", 1, 660, -235.2, 720.5, -230, 16],
  ["GND", 1, 707.4, -75, 675, -75, 16],
  ["VSW", 1, 762.6, -75, 818.057, -82.441, 30],
  ["$1N25", 2, 1559.961, 187.598, 1613, 241, 10],
  ["$1N25", 1, 1613, 241, 1613, 259.16, 10],
  ["$1N25", 1, 1613, 259.16, 1640, 286.161, 10],
  ["VSW", 1, 1434.726, 235.0, 1568.5, 235.0, 30],
  ["VSW", 1, 1568.5, 235.0, 1597, 206.5, 30],
  ["VSW", 1, 1597, 206.5, 1597, 108, 30],
  ["VSW", 1, 1597, 108, 1623, 82, 30],
  ["VSW", 1, 1623, 82, 1784.579, 82, 30],
  ["VSW", 1, 1784.579, 82, 1807, 82, 30],
  ["VSW", 1, 1784.579, 77.401, 1784.579, 82, 17.36],
  ["VSW", 1, 1807, 82, 1830, 59, 30],
  ["VSW", 1, 1830, 59, 1830, 2.598, 30],
  ["VSW", 1, 1830, 2.598, 1830, -5, 30],
  ["VSW", 1, 1830, -5, 1820.5, -14.5, 30],
  ["VSW", 1, 1820.5, -14.5, 1820.5, -110.0, 30],
  ["VSW", 1, 1820.5, -110.0, 1820.0, -112.441, 30],
  ["VSW", 1, 1784.579, 2.598, 1830, 2.598, 17.36],
  ["VSW", 1, 1880.0, -289.661, 1914, -301, 24],
  ["VSW", 2, 1914, -301, 1924.043, -267.598, 24]
]; // net, layer, x0, y0, x1, y1, width (mil)
const moves = [ // designator, x, y, rotation
  ["C17", 660, -207.6, 90],
  ["C16", 735, -75, 0]
];
const near = (a, b) => Math.abs(a - b) < 0.1;
const missing = [];
const lines = new Map((await eda.pcb_PrimitiveLine.getAll()).map(p => [p.getState_PrimitiveId(), p]));
const vias = new Map((await eda.pcb_PrimitiveVia.getAll()).map(p => [p.getState_PrimitiveId(), p]));
for (const [id, net, x, y] of delLines) { const p = lines.get(id); if (!p || p.getState_Net() !== net || !near(p.getState_StartX(), x) || !near(p.getState_StartY(), y)) missing.push(["line", id]); }
for (const [id, net, x, y] of delVias) { const p = vias.get(id); if (!p || p.getState_Net() !== net || !near(p.getState_X(), x) || !near(p.getState_Y(), y)) missing.push(["via", id]); }
const comps = await eda.pcb_PrimitiveComponent.getAll();
const byRef = ref => comps.find(c => c.getState_Designator() === ref);
for (const m of moves) if (!byRef(m[0])) missing.push(["part", m[0]]);
if (missing.length) return {stop: "board differs from the plan, nothing changed", missing};

const done = {}, bad = [];
const step = async (name, fn) => { try { const r = await fn(); if (r === undefined || r === false || r === null) bad.push([name, String(r)]); else done[name.split(" ")[0]] = (done[name.split(" ")[0]] || 0) + 1; } catch (e) { bad.push([name, String(e)]); } };
await step("delLines", () => eda.pcb_PrimitiveLine.delete(delLines.map(l => l[0])));
await step("delVias", () => eda.pcb_PrimitiveVia.delete(delVias.map(v => v[0])));
for (const [ref, x, y, rotation] of moves) await step("move " + ref, () => eda.pcb_PrimitiveComponent.modify(byRef(ref).getState_PrimitiveId(), {x, y, rotation}));
for (const [net, x, y] of addVias) await step("via " + net + x, () => eda.pcb_PrimitiveVia.create(net, x, y, 12, 24)); // vias before tracks
for (const [net, layer, x0, y0, x1, y1, w] of addLines) await step("line " + net + x0 + "," + y0, () => eda.pcb_PrimitiveLine.create(net, layer, x0, y0, x1, y1, w, false));
// Silkscreen
await step("silkMirror SPK", () => eda.pcb_PrimitiveString.modify("43394dba188e7cec", {mirror: false}));
await step("silkMirror 3V3", () => eda.pcb_PrimitiveString.modify("7c045ada01aea019", {mirror: false}));
await step("silkPlus front", () => eda.pcb_PrimitiveString.modify("e54ece70797d01bd", {x: 573, y: 222}));
await step("silkPlus back", () => eda.pcb_PrimitiveString.modify("7e25ccc25c4a140b", {x: 573, y: 222}));
await step("silkDelete strays", () => eda.pcb_PrimitiveString.delete(["26fac57b7d366804", "019d3a0774836fe3", "367d27a1436e54c0"]));
return {done, bad}; // not saved yet: check the result, then eda.pcb_Document.save()
