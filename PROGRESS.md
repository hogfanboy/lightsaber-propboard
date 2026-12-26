# PROGRESS

## Current target
PropBoard V1 ready to order from JLCPCB. No rush: the club builds it in fall 2027.

## Working state (2026-12-26)
- Full hardware review done: [docs/HARDWARE-REVIEW.md](docs/HARDWARE-REVIEW.md). **Its fixes are not applied in EasyEDA yet.**
- Live board backed up (`backups\PropBoard_V1_20261226-before-review.epro2`), GND pours rebuilt after the D5 change.
- DRC: 0 spacing, track or pour errors. 1 message, "PCB and schematic netlist does not match", but all 226 pins match. Clear it with Import Changes.
- Silkscreen: labels, logo and version are in. Three small faults left (review item 7).
- Real quote for 50 Economic: $258.86. The $24.72 fee is 8 Extended part types with no Preferred versions, so it cannot be cut by swapping.

## Active problem
R8 (100k) is too weak against D1 leakage: the saber can switch itself on when warm (calculated, not measured).

## Next steps
1. Designer decides on the review fixes and on battery protection.
2. In EasyEDA, same pads: R8 -> 5.1k (C23186), D1 -> M7 (C95872), R7 -> 5.1k (C23186), C2 -> 10uF (C19702).
   Optional: U4 -> SC7A20HTR (C19274408) if the quote shows no X-ray.
3. Layout: C16/C17 next to U3 pin 6, second via on VSW near x = 49 mm, widen the 17 mil VSW part, silkscreen faults.
   Designer: delete the old floating blade net labels in the schematic (API cannot reach them).
4. Import Changes, pour rebuild, DRC (`v6/drcrun.js`), expect 0.
5. Re-open Quote & Order so Gerbers/BOM/CPL regenerate. Leave SPK1, BAT2, PWR_BTN, BLADE1 out of assembly.
6. Order 5 boards (about $61 plus shipping and tax), run the review's test list, then order 40 to 50 in summer 2027.
7. Firmware: follow the starting plan in the review, self-test sketch first.
