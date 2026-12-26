# PROGRESS

## Current target
PropBoard V1 ready to order from JLCPCB. No rush: the club builds it in fall 2027.

## Working state (2026-12-26)
- The hardware review fixes are in EasyEDA and saved ([docs/HARDWARE-REVIEW.md](docs/HARDWARE-REVIEW.md), items 1 to 7):
  R8 5.1k, D1 M7, R7 5.1k, C2 10uF, C16/C17 next to U3, VSW Q3 to LDO1 widened to 30 mil with a second via, silkscreen faults.
- Import Changes applied, GND pours rebuilt, **DRC: 0 errors** (the old netlist message is gone). All 226 pins match the schematic.
- Battery is now 550 mAh. R7 at 5.1k suits it (about 235 mA, 0.43C).
- Backups: `propboard-review\backups\PropBoard_V1_20261226-before-fixes.epro2` and `...-after-fixes.epro2`. Fresh Gerber/BOM/CPL in `propboard-review\final\`.
- Nothing ordered. Nothing measured on real hardware yet.

## Active problem
None in the design. The latch, charger and sound still need a first test on real boards.

## Next steps
1. Designer is deciding on a few small extra board changes (plugs, USB detect, blade fuse, spare holes). After any change: pour rebuild + DRC, expect 0.
2. Designer: delete the old floating blade net labels in the schematic (API cannot reach them).
3. Check the chosen 550 mAh cell: protected, 2C (1.1 A) or more, fits the pipe, plug + and - match the board labels.
4. Open Quote & Order so Gerbers/BOM/CPL regenerate. Leave SPK1, BAT2, PWR_BTN, BLADE1 out of assembly.
   Optional saving: U4 -> SC7A20HTR (C19274408) if the quote shows no X-ray.
5. Order 5 boards (about $61 plus shipping and tax), run the review's test list, then order 40 to 50 in summer 2027.
6. Firmware: follow the starting plan in the review, self-test sketch first.

## Key decisions
- No on-board battery protection for now: protected cells only (option in IDEAS.md).
- The $24.72 fee is 8 Extended part types with no Preferred versions, so it cannot be cut by swapping.
