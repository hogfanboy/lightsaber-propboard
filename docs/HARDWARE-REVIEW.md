# Hardware review, 2026-12-26

A full check of PropBoard V1 before the first order. Nothing was ordered.
**Update, same day:** the designer approved the fixes. Items 1 to 8 are done in EasyEDA (C20 stays 10uF), and the battery is now 550 mAh.
Also added: USB sensing on GPIO3 (R22/R23, sensor INT1 no longer connected) and a resettable blade fuse F1 (C89654). F1 is a ninth Extended part type, so the assembly fee rises by $3.09 per order. The text below describes the board as it was found.
Checked: the live EasyEDA schematic (69 parts, 226 pins), the board file, the exported Gerbers, datasheets, live JLCPCB stock and prices,
and a computer model of the power circuit (`tools/sim/power_latch.c`).
**Nothing here was measured on real hardware.** [calc] = worked out or simulated. [datasheet] = read from the maker's document.

## Verdict
The board is close. The pin connections are right, the ground is solid, and the design check found no spacing or track errors.
Fix the power-circuit values below, then order **5 test boards**, not 50. Four of the fixes are plain part-value swaps on the same pads.

## Critical: fix before any order

### 1. R8: the saber can switch itself on, or refuse to stay off
D1 (SS34) leaks a little current backwards from the battery side into the USB side. R8 (100k) is meant to drain it, but it is too weak.
The USB side then rises, and D3 passes that voltage to the power latch as if a USB cable were plugged in.
- About 13 to 38 uA of leakage is enough, depending on Q2 [calc]. The SS34 is only guaranteed to stay under 500 uA at 25 C (at 40 V), and leakage climbs with heat [datasheet].
  D1 sits next to the charger, so the likely moment is right after charging.
- **Fix: R8 100k -> 5.1k (C23186, already on the board).** Now it takes 183 uA or more [calc].
- Bonus: after USB is unplugged, the battery switch Q1 turns fully on in about 20 ms instead of 250 ms [calc].

### 2. D1: the USB supply is too high for the 3.3 V signals
On USB, VSW is about 4.7 V. The NS4168 amp needs its audio signals above 0.7 x VDD, which is 3.29 V, and the ESP32 sends 3.3 V [datasheet].
There is no margin, so sound can crackle or fail on USB. The WS2812 strips have the same known problem. The amp's table also lists 5.0 V as its absolute maximum.
- **Fix: D1 SS34 -> M7 (C95872, Basic, same SMA pads).** Its larger voltage drop puts VSW near 4.1 to 4.2 V, where about 2.9 V is enough [calc].
  This fixes sound and blade data together, with no level shifter. It also leaks 5 uA at most, which removes the cause of item 1.
- Cost: M7 is rated for 1 A, so the whole saber must stay under that on USB. The 0.7 A blade limit in item 6 covers it.
- Firmware can no longer tell USB from a full battery by the VSW voltage. The new USB sensing on GPIO3 solves that.

### 3. Use only protected cells, and match the charge current to the cell
There is no battery protection on the board, and R7 (3k) charges at 400 mA. That suits a 500 mAh cell but is 1.7 times the capacity of the old 230 mAh cells.
- **Fix: R7 3k -> 5.1k (same part as R8), about 235 mA.** Safe for 230 to 550 mAh (0.43C for the chosen 550 mAh cell), runs cooler, and 550 mAh takes roughly 3 to 3.5 hours.
- Many small LiPo cells allow only 1C discharge (550 mA), and the blade at 0.7 A plus sound can pass 1 A. Pick a cell rated for at least 2C, or lower the blade limit to about 0.3 A.
- Buy only cells with a protection board, and write that on the parts list. See "Decisions" for adding protection to the board.

## Should fix before the first order

### 4. C2: a quick tap does not switch the saber on, and any reset switches it off
The button must be held until the ESP32 starts (about 0.3 s, estimate). A reset or voltage dip during play turns the saber off.
- **Fix: C2 10nF -> 10uF (C19702, already on the board, same pads).** It holds power on for about a second [calc].

| Model result, 27 part and battery combinations each | As designed | R8 + D1 | R8 + D1 + C2 |
|---|---|---|---|
| 0.1 s tap switches on | 9 | 0 | **27** |
| Firmware can switch off | 27 | 27 | **27** |
| Keeps running after a reset | 9 | 0 | **27** |
| Stays off when D1 leaks 60 uA | 0 | 27 | **27** |
| USB pulled out with the blade lit, no reset | 27 | 27 | **27** |

(The 9s in the first column only work because the item 1 fault is holding the power on.)
- Side effect: real power-off comes 0.5 to 3 s after firmware turns everything dark [calc]. The user sees it go off at once.
- Test on the first boards: tap on, long-press off, and the button contacts, because each press now empties a bigger capacitor.
- Rejected: a 10k pull-up on the button line. It fixes the tap but the saber can then never switch off (0 of 27).

### 5. Amp capacitors are on the wrong side of the chip
C16 and C17 sit 7.7 mm from the amp's power pin. The datasheet wants them as close as possible. Move both next to U3 pin 6.

### 6. Blade power path
- The narrowest part is **17 mil for 11 mm** at Q3 and LDO1, not the 19 to 23 mil in the old notes. That is about 1.3 A for a 10 C rise [calc].
- All blade current goes through one via near x = 49 mm. Add a second one beside it.
- Copper from battery to blade and back is 110 mOhm, of which ground is only 11.5. The three AO3401A add up to about 180 mOhm. So 1 A costs about 0.3 V, plus the cell [calc].
- **Answer to the open question: the tracks are good enough for 1 A in total.** Limit the blade to 0.7 A in firmware, which is still full brightness for one pure colour.
  Widen the 17 mil part if there is room.
- Full white on 60 LEDs could draw about 2.2 A by the LED datasheet. On a half-empty battery that pulls the ESP32 below its 3.0 V minimum. So the limit is required, and a white "clash" flash is the worst case.
- If C20 is moved anyway, make it 100uF 1206 (C15008, Basic, $0.09).

### 7. Silkscreen
Most of the cleanup is already done. Still wrong:
- Back: **"SPK" and "3V3" are printed backwards.** Turn off Mirror on both.
- Back: "+" at BAT2 is on the solder pad and will be cut off. Move it off the pad.
- Leftovers to delete: "-" on the front near R21, and "-" and "BATT" on the back, hidden in the logo.

### 8. The one design check message
The check reports one line: "PCB and schematic netlist does not match". It was there before and after the ground copper was rebuilt.
All 226 pins have the same nets on both sides, and part numbers and footprints match, so it is not a wiring fault.
**Cleared 2026-12-26: Import Changes applied, the check now shows 0.**
Open the PCB, use Design > Import Changes, read what it lists, and apply it. Then re-run the check. It should show 0.

### 9. Harness and speaker notes
- The button LED has no resistor on the board. Use a button with one built in ("3-6 V" types), or put about 100 ohm in the wire.
- No speaker is specified. Use 4 or 8 ohm, 2 W or more. Expect about 1.2 W at 3.6 V into 4 ohm [datasheet].
- BTN and BLADE use the same plug. A swap should not destroy anything, but it will not work and can switch the board on. Colour-code the plugs.

## Nice to have
- **Accelerometer:** the MSKSEMI part has the pins and registers of the Silan SC7A20. The SC7A20HTR (C19274408) is $0.24 instead of $0.45 at 50 boards, with 121,803 in stock instead of 1,778.
  Same pads. It saves about $12 on 50 boards, and ready-made drivers exist. Check in the quote that it needs no X-ray, and read WHO_AM_I = 0x11 on the first board.
- Tie U4 pin 4 to GND, as the SC7A20 datasheet shows. It works either way.
- The crystal, USB and I2S routing are fine for this board. Radio is unused, so leave Wi-Fi and Bluetooth off: the antenna pin is not connected.
- ESP32-C3FH4 is still active with 22,224 in stock. Espressif recommends the newer C3FH4X, but it costs more today. No change needed.

## Checked and correct
USB-C resistors and data pairs, both ESD chips, charger wiring, battery reverse-polarity switch, load sharing direction, strapping pins (GPIO2, 8, 9),
EN delay, crystal capacitors, ESP32 decoupling, amp channel select, I2C pull-ups and address, battery divider range, LED polarity,
heat vias (9 under U1, 6 under U2, 6 under U3), and copper to board edge (0.36 mm or more).

## Cost
**The $24.72 fee cannot be cut by swapping parts.** It is 8 Extended part types at $3.09: U1, U2, U3, U4, LDO1, USB1, X1 and the USBLC6.
None of them is Preferred, and neither were the alternatives found. Every swap pays the same fee, so drop that task.

Estimated boards plus assembly, before shipping, import tax and hand-soldered connectors (about $0.15 a board). The same method gives $255 for the real $258.86 quote at 50.

| Boards | As designed | With the fixes and the SC7A20HTR | Each |
|---|---|---|---|
| 5 | $63 | $61 | $12.25 |
| 10 | $87 | $84 | $8.39 |
| 20 | $134 | $129 | $6.45 |
| 50 | $255 | $243 | $4.87 |

**Order 5 first.** The latch, charger and sound have never run on real hardware. The build is in fall 2027, so there is time: test 5 in spring, order 40 to 50 in summer.
Look for import tax at checkout. JLCPCB's US rate was read as 35% in an earlier project and is not in the numbers above.

## Decisions for the designer
1. ~~Apply items 1 to 7 in EasyEDA?~~ Yes, done 2026-12-26.
2. Battery protection on the board? One XB5350D0 (C2760002, $0.08 plus one more $3.09 fee) trips at about 3.3 A.
   It would guard against someone fitting a bare cell. It needs a split battery ground, so it means re-routing near BAT2. Not required if every cell is protected.

## Tests for the first 5 boards
1. Before the battery: USB in, check 3V3 and VSW (expect about 4.1 V). Charge current about 235 mA, and charging stops at 4.2 V.
2. Off current on battery, cold and right after charging. Leave it off overnight and check that it stays off.
3. Tap on, long-press off, pull USB with the blade lit, press RST on battery (should restart, not die).
4. Accelerometer WHO_AM_I = 0x11. Sound on battery and on USB. Blade on USB with no flicker.
5. Blade at the firmware limit for 5 minutes: feel Q1, Q3, Q4, U2 and F1. The blade must not dim (F1 must not trip).
6. USB sensing: GPIO3 reads about 2.5 V with USB in and near 0 V on battery.

## Firmware starting plan
Build in this order, one small sketch at a time, so each part is proven before the next:
1. **Power:** first line of `setup()` is `pinMode(1, INPUT_PULLUP)`. That holds the power on and still lets the pin read the button (LOW = pressed). Never drive GPIO1 HIGH.
2. **Switch off:** long press, then blade dark, amp muted (GPIO2 LOW), remember "switching off" in RTC memory, then `pinMode(1, OUTPUT)` and write LOW.
   Still running after 5 s means USB is feeding the board: go back to `INPUT_PULLUP` and wait for a press.
   At start-up after a brown-out with that flag set, do not hold the power on.
3. **Battery:** `analogReadMilliVolts(0) * 2`, averaged. Dim early, switch off at about 3.3 V with the blade lit.
4. **Blade:** GPIO20, both strips show the same 30 pixels. Add a current budget in code: 0.7 A normally, 0.2 A when a computer is on the USB port
   (a basic port gives 0.5 A and charging takes 0.235 A). GPIO3 above 1.5 V (`analogReadMilliVolts(3)`) means USB is plugged in; the ESP32's USB block tells a computer from a wall charger.
   While charging, keep blade and sound off and pulse the button light.
5. **Motion:** I2C on 4/5, address 0x19, read by polling (no interrupt line), about 400 Hz, +-16 g so clashes do not clip. Without a gyro, swing sound has to come from changes in acceleration.
6. **Sound:** I2S on 6/7/10, same audio on both channels. Files in LittleFS. IMA ADPCM packs about 4 times more sound into the 4 MB flash than plain 16-bit.
7. Turn on the watchdog, so a frozen saber restarts.
8. Put a **self-test sketch** on the web flasher first: LED, button, sensor, beep and blade colours. Students can check their soldering before any effects exist.

## Sources
- [NS4168](https://atta.szlcsc.com/upload/public/pdf/source/20240722/6A2F478F91F6E02E759B805C93276334.pdf),
  [AO3401A](https://aosmd.com/sites/default/files/res/data_sheets/AO3401A.pdf), [SS34 C8678](https://www.lcsc.com/product-detail/C8678.html),
  [M7 C95872](https://jlcpcb.com/partdetail/MDD-M7/C95872), [WS2812B-V5](https://learn.watterott.com/kb/ws281x/WS2812B-v5.pdf)
- [ESP32-C3](https://documentation.espressif.com/esp32-c3_datasheet_en.pdf), [SC7A20](https://download.robotclass.ru/spec/SC7A20.pdf),
  [JLCPCB assembly fees](https://jlcpcb.com/help/article/pcb-assembly-price). Stock and prices read 2026-12-26.
