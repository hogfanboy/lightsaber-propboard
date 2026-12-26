# Decisions before the 5-board test order (2026-12-26)

Extra ideas looked at after the hardware review ([PR 1](https://github.com/hogfanboy/lightsaber-propboard/pull/1)), and what the designer chose.
Live status is in PROGRESS.md. Prices are estimates from JLCPCB's listed fees, before shipping and tax.

| Idea | Decision | Why |
|---|---|---|
| USB sensing: 100k + 100k from VBUS to GPIO3 to GND, sensor interrupt disconnected | **Add** | The saber can charge with blade and sound off. Under $0.01 a board. Firmware reads the sensor by polling |
| Resettable fuse, 1206, 1.1 A hold, between VSW and the blade plug | **Add** | A solder bridge on the blade could overheat D1 on USB. About $3.10 per order plus $0.03 a board |
| 3-pin blade plug | **No**, keep 4-pin with two data wires | Joining the middle pads of the two back-to-back strips was too hard for students. Colour-mark the blade plug and socket instead |
| Motion sensor with a gyro (LSM6DS3TR-C) | **No** | Needs Standard assembly and X-ray: about $12 more a board at 5, $2.30 at 50. Swing sounds will be triggered, not follow the hand |
| Empty holes for add-ons | **No** | Mainly meant for trying a gyro |

## Free checks at ordering time
- Look at pin 1 of every chip and the direction of every diode in JLCPCB's placement preview.
- Before the first USB plug-in of each blade, check power to ground with a multimeter.

## First power-up
The empty connector holes already reach battery, 3V3, VSW, ground, button, button LED, blade data and speaker,
so a spring-pin jig can test a bare board without test pads.

## Later (not in this order)
- Printed dummy board and cradle, so students can design hilts before the boards arrive.
- Settings page over USB in the browser. Try it on a school laptop early, because school IT rules can block it.
- Wi-Fi or Bluetooth: needs an antenna, so a V2 layout.
- 8 MB chip ESP32-C3FH8X (C53432654): zero stock at JLCPCB on 2026-12-26.

## Sources
[JLCPCB assembly fees](https://jlcpcb.com/help/article/pcb-assembly-price), [LSM6DS3TR-C](https://jlcpcb.com/partdetail/STMicroelectronics-LSM6DS3TRC/C967633),
[fuse C143975](https://www.lcsc.com/product-detail/C143975.html), [ESP32-C3 datasheet](https://documentation.espressif.com/esp32-c3_datasheet_en.html). Read 2026-12-26, some as stored copies from late 2026.
