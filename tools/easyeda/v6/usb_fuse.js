// Board part of two additions: USB sensing (R22/R23 on GPIO3) and the blade fuse F1. Run ONCE, after the new schematic
// parts were brought in with Import Changes. Checks every old primitive first and changes nothing if one is missing.
// Afterwards: rebuild pours + DRC (drcrun.js). Does not save.
await eda.dmt_EditorControl.openDocument("b3a6afff1e9d1cad"); await new Promise(r=>setTimeout(r,1500));
const proj = await eda.dmt_Project.getCurrentProjectInfo();
if (!proj || proj.uuid !== "2c96b9a5e03d487b8063b09d3826f9d7") return {stop: "wrong project", uuid: proj && proj.uuid};
const delLines = [
  ["dcfeba99e47f3c9e", 2288.901, -97.539, 2368.901, -97.539],
  ["1748baafe2a5e931", 2368.901, -97.539, 2398.901, -127.539],
  ["3624042271626332", 2398.901, -127.539, 2408.901, -117.539],
  ["dc1a924992a84e42", 2408.901, -117.539, 2528.901, -117.539],
  ["bd504e90e85bd7ed", 2528.901, -117.539, 2538.9, -127.539],
  ["d2a11edbc3d797d3", 2538.9, -127.539, 2672.632, -127.539],
  ["13688740dacbc9cd", 2672.632, -127.539, 2774.932, -25.24],
  ["fefcbb7c94fd201d", 2774.932, -25.24, 2759.53, -9.839],
  ["ce7a0343ae3f2dad", 2759.53, -9.839, 2749.53, -9.839],
  ["2cd8b1d6a7737309", 2206.0, -269.0, 2140.0, -335.0],
  ["e37bc85673fb67a4", 2140.0, -335.0, 2058.0, -335.0],
  ["3e60720a76397735", 2058.0, -335.0, 2022.558, -299.558],
  ["27fd605a46e383dc", 2186.0, -227.0, 2206.0, -247.0],
  ["2c3f95ee2b7301ad", 2206.0, -247.0, 2206.0, -269.0],
  ["e2d536b854cd06b9", 2164.043, -297.598, 2134.043, -267.598],
  ["31ff5a758ca6fa66", 2134.043, -267.598, 2104.043, -267.598],
  ["a48ea1777d9b0536", 2104.043, -267.598, 2044.043, -207.598],
  ["c89446337e4f2850", 2181.098, -257.539, 2221.098, -257.539],
  ["efe52657687966bc", 2221.098, -257.539, 2311.098, -167.539],
  ["617eb23689cca5ef", 2249.531, -97.539, 2249.531, -277.807],
  ["f6d052f5fe11ed8b", 2341.999, -250.338, 2269.208, -177.547],
  ["5cc32d6f4e484b07", 3394.041, -147.598, 3334.041, -207.598],
  ["58672ed20b2886a7", 3334.041, -207.598, 3094.041, -207.598],
  ["e3a0a71a6c21b828", 3094.041, -207.598, 2944.041, -57.598],
  ["2ad804a15462b0c6", 2944.041, 140.716, 2944.041, 201.484],
  ["d7a7df75b59c287c", 2944.041, 201.484, 2944.998, 202.44],
  ["6c45af2a6233acde", 2945.0, 257.6, 2960.588, 266.6]
];
const delVias = [
  ["18c4bfe659d83f47", 2960.588, 266.6],
  ["d26319af7e69cdd5", 2398.901, -127.539],
  ["6a436b1193d3a771", 2774.932, -25.24]
];
const addVias = [
  ["GND", 2925.0, 292.0],
  ["VSW", 2944.041, 172.0],
  ["VSW", 2972.0, 141.0],
  ["USB_SENSE", 2228.0, -234.0],
  ["USB_SENSE", 2294.0, -196.0]
];
const addLines = [
  ["VSW", 2, 2044.043, -207.598, 2134.043, -297.598, 22],
  ["VSW", 2, 2134.043, -297.598, 2164.043, -297.598, 22],
  ["3V3", 2, 2311.098, -167.539, 2318.0, -174.5, 10],
  ["3V3", 2, 2318.0, -174.5, 2318.0, -214.0, 10],
  ["3V3", 2, 2318.0, -214.0, 2275.0, -257.539, 10],
  ["3V3", 2, 2275.0, -257.539, 2181.098, -257.539, 10],
  ["IO-02", 1, 2249.531, -97.539, 2249.531, -183.0, 10],
  ["IO-02", 1, 2249.531, -183.0, 2252.0, -185.5, 10],
  ["IO-02", 1, 2252.0, -185.5, 2252.0, -275.3, 10],
  ["IO-02", 1, 2252.0, -275.3, 2249.531, -277.807, 10],
  ["EN", 1, 2269.208, -177.547, 2269.208, -210.0, 10],
  ["EN", 1, 2269.208, -210.0, 2303.0, -243.792, 10],
  ["EN", 1, 2303.0, -243.792, 2341.999, -250.338, 10],
  ["GND", 1, 2925.0, 257.6, 2925.0, 292.0, 16],
  ["VSW", 2, 2944.041, 140.716, 2944.041, 172.0, 30],
  ["VSW", 2, 2944.041, 140.716, 2972.0, 141.0, 30],
  ["VSW", 1, 2944.041, 140.716, 2972.0, 141.0, 24],
  ["VSW", 1, 2972.0, 141.0, 2972.0, 165.11, 30],
  ["VSW", 1, 2972.0, 165.11, 3003.0, 165.11, 30],
  ["VSW", 1, 2944.041, 140.716, 2944.041, 172.0, 24],
  ["VSW", 1, 2944.041, 172.0, 2972.0, 165.11, 30],
  ["VSW", 1, 2944.041, 172.0, 2944.041, 183.4, 30],
  ["VSW", 1, 2944.041, 183.4, 2925.0, 202.4, 30],
  ["VBLADE", 1, 3003.0, 278.89, 3029.11, 305.0, 50],
  ["VBLADE", 1, 3029.11, 305.0, 3470.0, 305.0, 50],
  ["VBLADE", 1, 3470.0, 305.0, 3498.0, 277.0, 50],
  ["VBLADE", 1, 3498.0, 277.0, 3498.0, -119.6, 50],
  ["VBLADE", 1, 3498.0, -119.6, 3470.0, -147.6, 50],
  ["VBLADE", 1, 3470.0, -147.6, 3394.0, -147.6, 50],
  ["VBUS", 1, 1640.001, -286.161, 1646.5, -315.0, 15.748],
  ["VBUS", 1, 1646.5, -315.0, 1675.3, -315.0, 15.748],
  ["USB_SENSE", 1, 1734.7, -315.0, 1755.7, -336.0, 10],
  ["USB_SENSE", 1, 1755.7, -336.0, 2138.0, -336.0, 10],
  ["USB_SENSE", 1, 2138.0, -336.0, 2228.0, -246.0, 10],
  ["USB_SENSE", 1, 2228.0, -246.0, 2228.0, -234.0, 10],
  ["USB_SENSE", 2, 2228.0, -234.0, 2256.0, -234.0, 10],
  ["USB_SENSE", 2, 2256.0, -234.0, 2294.0, -196.0, 10],
  ["USB_SENSE", 1, 2294.0, -196.0, 2294.0, -186.0, 10],
  ["USB_SENSE", 1, 2294.0, -186.0, 2286.0, -178.0, 10],
  ["USB_SENSE", 1, 2286.0, -178.0, 2286.0, -158.0, 10],
  ["USB_SENSE", 1, 2286.0, -158.0, 2286.0, -105.0, 10],
  ["USB_SENSE", 1, 2286.0, -105.0, 2288.9, -97.539, 10],
  ["USB_SENSE", 1, 2286.0, -158.0, 2316.0, -128.0, 10],
  ["USB_SENSE", 1, 2316.0, -128.0, 2330.3, -128.0, 10],
  ["GND", 1, 2389.7, -128.0, 2405.0, -128.0, 12],
  ["GND", 1, 2405.0, -128.0, 2423.812, -146.6, 12]
]; // net, layer, x0, y0, x1, y1, width (mil)
const moves = [ // designator, x, y, rotation, expected pad nets by pad number
  ["F1", 3003, 222, 90, {1: "VSW", 2: "VBLADE"}],
  ["R22", 1705, -315, 0, {1: "VBUS", 2: "USB_SENSE"}],
  ["R23", 2360, -128, 0, {1: "USB_SENSE", 2: "GND"}],
  ["C20", 2925, 230, 90, {1: "VSW", 2: "GND"}]
];
const near = (a, b) => Math.abs(a - b) < 0.1;
const missing = [];
const lines = new Map((await eda.pcb_PrimitiveLine.getAll()).map(p => [p.getState_PrimitiveId(), p]));
const vias = new Map((await eda.pcb_PrimitiveVia.getAll()).map(p => [p.getState_PrimitiveId(), p]));
for (const [id, x0, y0, x1, y1] of delLines) { const p = lines.get(id); if (!p || !near(p.getState_StartX(), x0) || !near(p.getState_StartY(), y0) || !near(p.getState_EndX(), x1) || !near(p.getState_EndY(), y1)) missing.push(["line", id]); }
for (const [id, x, y] of delVias) { const p = vias.get(id); if (!p || !near(p.getState_X(), x) || !near(p.getState_Y(), y)) missing.push(["via", id]); }
const comps = await eda.pcb_PrimitiveComponent.getAll();
const byRef = ref => comps.find(c => c.getState_Designator() === ref);
for (const [ref, , , , nets] of moves) {
  const c = byRef(ref); if (!c) { missing.push(["part", ref]); continue; }
  for (const pin of await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId()))
    if (nets[pin.getState_PadNumber()] !== pin.getState_Net()) missing.push(["pad net", ref, pin.getState_PadNumber(), pin.getState_Net()]);
}
if (missing.length) return {stop: "board differs from the plan, nothing changed", missing};

const done = {}, bad = [];
const step = async (name, fn) => { const k = name.split(" ")[0]; try { const r = await fn(); if (r === undefined || r === false || r === null) bad.push([name, String(r)]); else done[k] = (done[k] || 0) + 1; } catch (e) { bad.push([name, String(e)]); } };
await step("delLines", () => eda.pcb_PrimitiveLine.delete(delLines.map(l => l[0])));
await step("delVias", () => eda.pcb_PrimitiveVia.delete(delVias.map(v => v[0])));
for (const [ref, x, y, rotation] of moves) await step("move " + ref, () => eda.pcb_PrimitiveComponent.modify(byRef(ref).getState_PrimitiveId(), {x, y, rotation}));
for (const [net, x, y] of addVias) await step("via " + net + " " + x, () => eda.pcb_PrimitiveVia.create(net, x, y, 12, 24)); // vias before tracks
for (const [net, layer, x0, y0, x1, y1, w] of addLines) await step("line " + net + " " + x0 + "," + y0, () => eda.pcb_PrimitiveLine.create(net, layer, x0, y0, x1, y1, w, false));
return {done, bad};
