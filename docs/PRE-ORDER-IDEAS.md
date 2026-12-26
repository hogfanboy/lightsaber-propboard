# Ideas before the 5-board test order (2026-12-26)

What else could make PropBoard V1 the best it can be, ranked. Ideas only: **nothing here is applied to the board.**
This adds to the hardware review ([PR 1](https://github.com/hogfanboy/lightsaber-propboard/pull/1)) and does not repeat it.
[netlist] = checked in the exported netlist. [calc] = worked out. [estimate] = judgement, not measured.

## Short version
- The board already does its main job: 4 connectors, 12 solder joints, and the student is done with electronics.
- **Before ordering:** apply the review fixes, prove the pins on a cheap dev board, and test the fit with a 3D-printed dummy.
- **Worth adding to this spin:** 4 small board changes, about $3.30 extra for the whole 5-board order.
- **The biggest gain for hilt design time costs nothing on the board:** a printed dummy board and cradle,
  so students can design hilts before the real boards arrive.

## 1. Must do before the order

| # | What | Why | Cost | Board change |
|---|---|---|---|---|
| 1 | Apply review items 1 to 8 | Power latch, USB sound and silkscreen faults are known | $0 | Small, already planned |
| 2 | Run the pin plan on an ESP32-C3 dev board: LED strip on 20, I2S amp on 6/7/10, any accelerometer on 4/5, web flasher | A pin mistake found on a breadboard is free. On a board it costs a new order | About $10 to $15 [estimate], less if the parts are on hand | None |
| 3 | Fit test: export the 3D model (STEP) from EasyEDA, print it, slide it into the real pipe with plugs, battery, speaker and button wires | Plugs and wire bends take more room than the board. Nothing on file shows this was tried | Filament | None, unless it does not fit |
| 4 | Mark the test boards **V1.1 TEST** on the silkscreen | Five look-alike boards will sit next to the final ones later | $0 | Text only |
| 5 | Check every chip's pin 1 and every diode in JLCPCB's placement preview | A rotated part ruins all 5 boards the same way | $0 | None |

## 2. Worth it in this spin (the 4 board changes)

### A. Blade plug with 3 pins instead of 4
BTN and BLADE are the same 4-pin plug, side by side, so students will swap them.
Both blade data pins already come from the same chip pin (GPIO20) [netlist], so the two strips always show the same thing.
One data pin is enough: power, data, ground. The 4-pin button plug then cannot go into the blade socket, and there is one joint and one wire less.
- Cost: $0. Part: JST XH 3-pin, B3B-XH-A (C144394), same family. Board: swap one connector and re-route 3 pins.
- Trade-off: the two strips' data wires are joined at the blade, and they can never be driven separately.
- Do not fix this with a smaller PH plug on the button: then a battery plug could be pushed into the button socket.
- Still test the other way round (blade plug pushed into the button socket) on the first boards.

### B. Let the chip see the USB cable
After review item 2, firmware can no longer tell USB from a full battery. Plugging in USB also always switches the saber on.
GPIO3 is wired to the motion sensor's interrupt pin, which this design does not need: the sensor is unpowered when the saber is off,
so it can never wake it [netlist], and firmware can simply read it 400 times a second.
- Change: disconnect the sensor from GPIO3. Add two 100k resistors (C25803, already used) from VBUS to GPIO3 to GND. It reads about 2.5 V with USB in [calc].
- Gain: a proper charging mode (blade and sound off, button light breathing) and an automatic lower blade limit on USB.
- Cost: under $0.01. Board: 2 resistors and one track.
- It does not show "battery full". The green LED on the board does.

### C. Resettable fuse on blade power
The likeliest student fault is a solder bridge on the blade. On battery, the protected cell cuts off.
On USB, only the charger limits the current, and diode D1 (1 A part after the review fix) could carry up to 3 A: about 3 W of heat in a closed tube [estimate].
- Change: a 1.1 A resettable fuse, 1206 size, between VSW and the blade plug. It holds 1.1 A and trips at 2.2 A. Example: C143975, about $0.03, 3,920 at LCSC. Check JLCPCB stock.
- It costs 0.03 to 0.15 V at the 0.7 A blade limit [calc].
- Cost: about $3.10 per order (one more Extended part) plus $0.03 a board. Board: the hardest of the four, because the tip end is full.
- Free backup either way: students check power to ground with a multimeter before the first plug-in.

### D. Four empty holes for add-ons: 3V3, GND, SDA, SCL, plus one pad on GPIO21
This is not a test pad for repairs. It is how V1 can try things without a new board:
- **A gyro** (see section 3), a small screen, or any other I2C sensor.
- GPIO21 is the only free pin. It could run separate hilt accent lights. It sends start-up text at power-on, so lights there may blink once.
- Cost: $0, no parts fitted. Board: the strip between the BOOT button and the blade parts (x = 66 to 74 mm, top edge) has no parts on it,
  enough for 4 holes at 2 mm spacing. Tracks there would need to move.

### Free silkscreen extras
- A white **NAME** box on the back. Forty identical boards in one classroom get mixed up.
- A QR code to the student guide, about 12 mm square. Print it on paper at that size first and check that a phone reads it.
- "+" and "-" beside the blade pins in the same style as RED and BLK.

## 3. The big question: motion sensor without a gyro
The old board had an MPU6050, with a gyro. This one only measures acceleration. Clashes and "a swing happened" work well.
The smooth swing hum of commercial sabers follows how fast the blade turns, which normally comes from a gyro. An accelerometer can only approximate it.

**A gyro does not fit the cheap assembly today.** JLCPCB part pages, 2026-12-26:

| Part | Assembly | X-ray | Price |
|---|---|---|---|
| LSM6DS3TR-C (C967633) | Standard only | Required | $1.32, or $0.98 at 30+ |
| QMI8658A (C3021082) | Standard only | Required | $1.98, or $1.55 at 30+ |
| QMI8658C (C2842151) | Economic allowed | Required | Out of stock |
| ICM-42670-P, BMI270, LSM6DSL | Standard only | Required | Not compared |

Standard assembly adds about $50 per order. With X-ray and the dearer chip, a gyro costs about **$12 more per board at 5** and **$2.40 more at 50** [calc].

**Recommendation:** keep the accelerometer for the 5 test boards. Plug a gyro module into the holes from D on one of them, compare the swing sound, and decide before the summer order.

## 4. Things that need no board change

### More hilt time (the point of the project)
- **Dummy board and cradle.** Publish the 3D model, a printable dummy and a printed cradle that holds board, battery and speaker.
  The cradle also ties down the blade and button wires, so swinging pulls on plastic and not on solder joints.
- **One-page hilt drawing:** pipe size, slot, USB opening, button hole, and where the speaker needs air holes.
- **Accent or "crystal" lights for free:** one or two WS2812 LEDs wired beside the blade (same power, data and ground) copy the first blade pixels. Try it on the breadboard first.
- **Ready-crimped JST XH leads.** Crimping is slow and fails often.

### First power-up and test jig
**No test pads are needed.** The empty connector holes already reach battery, 3V3, VSW, ground, button, button LED, blade data and speaker [netlist].
A small jig with spring pins in those holes plus a USB cable can test a bare board before any student solders. Decide A first, because it moves the holes.
1. Multimeter: no short from VSW, 3V3 or battery to ground.
2. USB in through a cheap USB power meter. Check 3V3, then VSW.
3. Load the self-test sketch: LED, button, sensor, beep, blade colours, battery voltage, one PASS or FAIL line in the browser.
4. Then the review's own test list. Add one test: battery connected backwards with USB plugged in, using a current-limited supply, not a cell.
   Q4 should hold it to the charger's trickle current [calc], but this has never been tried.

### Programming access
USB covers flashing and the serial monitor, and BOOT and RST are on the board. Nothing to add.
**Test the web flasher on a real school laptop early.** Web Serial works in Chrome, Edge and, since 2026, Firefox on desktop, but a school's IT policy can block it.

### Battery safety
- Buy protected cells only, from one seller, with the plug already fitted.
- **JST battery plugs have no standard polarity.** Check each new batch with a meter against the RED and BLK labels. Q4 is the backup, not the plan.
- Keep screws and sharp print edges away from the cell, and charge where someone can see it.

## 5. Later, not in this order

| Idea | Why not now |
|---|---|
| Settings by phone, two sabers reacting to each other (Wi-Fi or Bluetooth) | The antenna pin is not connected. It needs an antenna and a copper-free area, so it is a V2 layout. A settings page over USB gives colours, sounds and volume without radio |
| Wireless updates | Same antenna problem, and two copies of the program would halve the sound space |
| 8 MB chip ESP32-C3FH8X (C53432654) | Zero stock at JLCPCB on 2026-12-26. With 4 MB, compressed sound (ADPCM) gives about 4 minutes instead of 1 [calc] |
| Battery protection on the board | See the review. Protected cells do the job without re-routing the battery ground |
| Factory-fitted connectors | Adds a hand-solder fee, and these 12 joints are the soldering lesson |
| Panels | Against the project's own rule, and no saving was found at 5 to 50 boards |
| "Battery full" signal to the chip | It would use GPIO21, the last free pin |

## 6. Plan
1. **Now:** decide on A to D. Start the dev-board sketches in the order from the review's firmware plan. Print the dummy.
2. **When the pins and fit are proven:** apply the changes, run DRC, order 5.
3. **Spring:** test list, gyro comparison, one full saber built by a student who has never seen it, using only the guide. Fix whatever they ask about.
4. **Summer:** final board, order 40 to 50.

**Student guide, one page per step with a photo:** check your board (jig) > solder 4 connectors > check for shorts > self-test over USB > plug in blade, button and speaker > battery last > pick colour and sounds > build it into the hilt.

## Sources
Read 2026-12-26 (some pages were stored copies from October to December 2026). Prices move, so check again when ordering.
- JLCPCB: [assembly fees](https://jlcpcb.com/help/article/pcb-assembly-price), [LSM6DS3TR-C](https://jlcpcb.com/partdetail/STMicroelectronics-LSM6DS3TRC/C967633),
  [QMI8658A](https://jlcpcb.com/partdetail/QST-QMI8658A/C3021082), [QMI8658C](https://jlcpcb.com/partdetail/QST-QMI8658C/C2842151),
  [ICM-42670-P](https://jlcpcb.com/partdetail/ICM-42670-P/C3288646), [BMI270](https://jlcpcb.com/partdetail/BMI270/C2836813), [LSM6DSL](https://jlcpcb.com/partdetail/Stmicroelectronics-LSM6DSLTR/C126672)
- [Fuse C143975](https://www.lcsc.com/product-detail/C143975.html), [XH 3-pin C144394](https://www.lcsc.com/product-detail/C144394.html),
  [ESP32-C3 datasheet](https://documentation.espressif.com/esp32-c3_datasheet_en.html)
- [JST battery polarity](https://community.particle.io/t/why-isnt-battery-polarity-always-the-same-in-jst-pins/44474), [Web Serial in Firefox](https://hacks.mozilla.org/2026/05/web-serial-support-in-firefox/),
  [smooth swing and motion sensors](https://novasaber.com/blogs/guides/why-smooth-swing-matters-proffie-neopixel-lightsaber)
