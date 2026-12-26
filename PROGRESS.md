# PROGRESS

## Current target
PropBoard V1 ready to order from JLCPCB. No rush: the club builds it in fall 2027.

## Working state (2026-12-26)
- The hardware review fixes are in EasyEDA and saved ([docs/HARDWARE-REVIEW.md](docs/HARDWARE-REVIEW.md), items 1 to 7):
  R8 5.1k, D1 M7, R7 5.1k, C2 10uF, C16/C17 next to U3, VSW Q3 to LDO1 widened to 30 mil with a bigger via, silkscreen faults.
- Added at the designer's choice: USB sensing (R22/R23 on GPIO3, sensor INT1 disconnected) and blade fuse F1 (C89654) before BLADE1 pin 1.
- Import Changes applied, GND pours rebuilt, **DRC: 0 errors** (the old netlist message is gone). All pins of the 72 parts match the schematic.
- Battery is now 550 mAh. R7 at 5.1k suits it (about 235 mA, 0.43C).
- Backups: `propboard-review\backups\PropBoard_V1_20261226-after-usb-fuse.epro2` (newest), older ones beside it. Fresh Gerber/BOM/CPL in `propboard-review\final2\`.
- Nothing ordered. Nothing measured on real hardware yet.

## Active problem
None in the design. The latch, charger and sound still need a first test on real boards.

## Next steps
1. Designer: delete the old floating blade net labels in the schematic (API cannot reach them).
2. Check the chosen 550 mAh cell: protected, 2C (1.1 A) or more, fits the pipe, plug + and - match the board labels.
3. Open Quote & Order so Gerbers/BOM/CPL regenerate. Leave SPK1, BAT2, PWR_BTN, BLADE1 out of assembly.
   Optional saving: U4 -> SC7A20HTR (C19274408) if the quote shows no X-ray.
4. Order 5 boards (about $64 plus shipping and tax), run the review's test list, then order 40 to 50 in summer 2027.
5. Firmware: follow the starting plan in the review, self-test sketch first.

## Key decisions
- No on-board battery protection for now: protected cells only (option in IDEAS.md).
- Hardware list is settled: BLADE1 stays 4-pin with two data wires, the motion sensor stays, no gyro and no add-on holes.
- Assembly fee: 9 Extended part types at $3.09 (F1 added one). No Preferred versions, so it cannot be cut by swapping.
