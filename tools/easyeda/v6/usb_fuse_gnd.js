// Follow-up to usb_fuse.js: gives the ground around C14, C15, C21, C9 and C11 its way back to the main ground.
// C21 turns 180 degrees, and one bigger VSW via (20 mil hole) replaces the two small ones near R19. Run ONCE, does not save.
await eda.dmt_EditorControl.openDocument("b3a6afff1e9d1cad"); await new Promise(r=>setTimeout(r,1500));
const proj = await eda.dmt_Project.getCurrentProjectInfo();
if (!proj || proj.uuid !== "2c96b9a5e03d487b8063b09d3826f9d7") return {stop: "wrong project", uuid: proj && proj.uuid};
const delLines = [
  ["VSW", 1, 1880.0, -289.661, 1914.0, -301.0],
  ["VSW", 2, 1914.0, -301.0, 1924.043, -267.598],
  ["GND", 1, 2022.558, -299.558, 1980.0, -257.0],
  ["GND", 1, 2025.7, -305.0, 2022.558, -299.558],
  ["GND", 1, 2022.558, -299.558, 2016.7, -289.412],
  ["VSW_ADC", 1, 2080.819, -165.295, 2080.819, -304.999],
  ["VSW_ADC", 1, 2060.819, -219.661, 1940.819, -219.661]
]; // net, layer, x0, y0, x1, y1
const delVias = [
  ["VSW", 1914.0, -301.0],
  ["VSW", 1924.043, -267.598],
  ["GND", 2016.7, -289.412]
];
const addVias = [["VSW", 1924.043, -267.598, 20, 32]]; // net, x, y, hole, diameter
const addLines = [
  ["VSW_ADC", 1, 2060.819, -219.661, 2005.0, -219.661, 10],
  ["VSW_ADC", 1, 2005.0, -219.661, 1940.819, -219.661, 10],
  ["VSW_ADC", 1, 2005.0, -219.661, 2005.0, -284.3, 10],
  ["VSW_ADC", 1, 2005.0, -284.3, 2025.7, -305.0, 10],
  ["GND", 1, 2080.8, -305.0, 2050.588, -256.6, 16],
  ["GND", 1, 2050.588, -256.6, 2104.412, -226.6, 16]
]; // net, layer, x0, y0, x1, y1, width (mil)
const near = (a, b) => Math.abs(a - b) < 0.1;
const missing = [], lineIds = [], viaIds = [];
const lines = await eda.pcb_PrimitiveLine.getAll(), vias = await eda.pcb_PrimitiveVia.getAll();
for (const d of delLines) {
  const hit = lines.filter(p => { const a = [p.getState_StartX(), p.getState_StartY()], b = [p.getState_EndX(), p.getState_EndY()];
    const same = (u, v) => near(u[0], d[2]) && near(u[1], d[3]) && near(v[0], d[4]) && near(v[1], d[5]);
    return p.getState_Net() === d[0] && p.getState_Layer() === d[1] && (same(a, b) || same(b, a)); });
  if (hit.length !== 1) missing.push(["line", d, hit.length]); else lineIds.push(hit[0].getState_PrimitiveId());
}
for (const d of delVias) {
  const hit = vias.filter(p => p.getState_Net() === d[0] && near(p.getState_X(), d[1]) && near(p.getState_Y(), d[2]));
  if (hit.length !== 1) missing.push(["via", d, hit.length]); else viaIds.push(hit[0].getState_PrimitiveId());
}
const c21 = (await eda.pcb_PrimitiveComponent.getAll()).find(c => c.getState_Designator() === "C21");
if (!c21) missing.push(["part", "C21"]);
if (missing.length) return {stop: "board differs from the plan, nothing changed", missing};

const done = {}, bad = [];
const step = async (name, fn) => { const k = name.split(" ")[0]; try { const r = await fn(); if (r === undefined || r === false || r === null) bad.push([name, String(r)]); else done[k] = (done[k] || 0) + 1; } catch (e) { bad.push([name, String(e)]); } };
await step("delLines", () => eda.pcb_PrimitiveLine.delete(lineIds));
await step("delVias", () => eda.pcb_PrimitiveVia.delete(viaIds));
await step("turn C21", () => eda.pcb_PrimitiveComponent.modify(c21.getState_PrimitiveId(), {rotation: (c21.getState_Rotation() + 180) % 360}));
for (const [net, x, y, hole, dia] of addVias) await step("via " + net, () => eda.pcb_PrimitiveVia.create(net, x, y, hole, dia));
for (const [net, layer, x0, y0, x1, y1, w] of addLines) await step("line " + net + " " + x0 + "," + y0, () => eda.pcb_PrimitiveLine.create(net, layer, x0, y0, x1, y1, w, false));
return {done, bad};
