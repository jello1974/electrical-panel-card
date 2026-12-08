# Changelog

## 1.0.12
- **History in one tap**: the readings on the LCD are now clickable – power, voltage, current, temperature, leakage current, meter energy, and (while a fault is displayed) the fault sensor. A tap opens the details dialog of that sensor, which starts with its history graph.
- New option `sensor_tap` (card level, overridable per module): `more-info` (default), `history` (opens the History page for the sensor) or `none`. Editor selects included (EN / RO / FR).
- Clickable areas follow the layout of the LCD (no overlaps, nothing outside the display); hovering a reading highlights it. Switching the breaker is unchanged.

## 1.0.11
- **Notifications**: new *Notifications* section in the editor. Because a card only runs while a dashboard is open, it **generates a Home Assistant automation** (server side) that notifies when a fault sensor reports a fault and, optionally, when a breaker switches off.
- Targets: any `notify.*` service (phones `notify.mobile_app_*` for iOS / Android, Alexa Media Player as an announcement, HASS.Agent, …), speakers through `tts.speak` (Google Nest, Sonos, …) and a persistent notification. Optional critical alert (iOS critical alert / Android alarm channel).
- Messages name the breaker and the fault (known codes translated EN / RO / FR, `fault_map` respected, several codes joined). Changes from `unavailable` / `unknown` never notify.
- *Create / update*, *Copy YAML* and *Remove* buttons; the editor shows whether the automation is up to date. Per-module switch to turn notifications off (`notify: false`).
- Works with the old and the new (2024.10+) automation syntax.

## 1.0.10
- **Drag & drop in the editor**: drag a module to another position or to another row (blue marker shows the drop position; dropping on an empty area of a row puts it at the end, so empty rows work too). The selection follows the moved module and all its settings are kept.
- New buttons **↑ row / ↓ row** (and the existing ◀ ▶) for touch screens, where browser drag & drop is not available. Keyboard: Enter / Space selects a module.
- A blank cover can be used as a movable spacer to leave gaps on the rail.

## 1.0.9
- **Auto-complete from the entities you already picked**: choose any entity of a device (e.g. the switch) and the card finds its device and fills the still-empty fields. No need to search for the device first.
- New button **Fill missing entities from this device** for existing modules: the device is detected from the entities already set, and only missing fields are completed. The message lists what was filled (`field → entity`) and what was not found.
- Better matching: works on device class, unit and EN / RO / FR keywords; a mA current next to an A current is recognised as leakage; threshold/limit sensors are ignored; Romanian names (“Curent de scurgere”, “Defect”, “Releu”) are understood.

## 1.0.8
- Device auto-fill no longer disappears silently: when Home Assistant does not provide the device registry to the editor, it is now loaded through the websocket API; if that is not possible either, a message explains why.
- The editor shows the card version at the bottom (`Electrical Panel Card v…`), which helps to check which file is actually loaded.

## 1.0.7
- **Auto-fill from a device** (visual editor): pick a Home Assistant device for a module and the card fills the still-empty fields – switch, consumption, voltage, current, temperature, leakage current and fault sensors (and the name if it is empty or the default). Hidden entities, configuration switches (child lock, backlight…), threshold/limit sensors and apparent/reactive power are ignored; leakage current is told apart from normal current; meters get total power and total energy.
- “Fill again (overwrite)” re-applies the device to fields that are already set. Custom names are never replaced.
- The chosen device is stored as `device` (used only by the editor).
- Translations for the new options (EN / RO / FR).

## 1.0.6
- **Leakage current sensor** (`leak_sensor`, `leak_yellow`, `leak_red`): shown in mA on the LCD (A, mA and µA sensors are converted); thresholds follow the RCD/RCBO `sensitivity` (50 % / 80 %) or 15 / 30 mA. Temperature and leakage share the second LCD line.
- Translations for the new options (EN / RO / FR).

## 1.0.5
- **Fault codes**: a fault sensor of type `sensor`/`text`/`select` (e.g. a Tuya fault DP) now works – any value that is not “ok” is a fault. The LCD shows a readable message (known codes translated EN/RO/FR; your own via `fault_map`), numeric codes as “Error N”, tooltip with the raw code.
- New options: `fault_ok`, `fault_attribute`, `fault_map`, and `fault_text` (card level).
- Note: for `sensor`-type fault sensors, any non-“ok” value is now a fault. If you used a sensor with values such as `idle`, list them in `fault_ok`.

## 1.0.4
- Optional fault sensor per module (`fault_sensor`, `fault_state`): the breaker turns OrangeRed and shows a warning badge while the fault is active.
- Optional blinking for faulted breakers (`fault_blink`, global or per module). Disabled automatically when the device prefers reduced motion.
- Translations for the new options (EN / RO / FR).

## 1.0.3
- Card picker description now lists the supported languages (EN / RO / FR).
- Documentation: English is the default language; `language: auto` follows the Home Assistant language. French added to the READMEs.
- README links point to the real repository.
- Installation: HACS first (with the “Open in My Home Assistant” button); the custom-repository steps stay as a collapsed fallback; badge updated.

## 1.0.2
- French translation (thanks to [@Nono01360](https://github.com/Nono01360)).
- `documentationURL` points to the repository.

## 1.0.1
- Maintenance release (see the GitHub release notes).

## 1.0.0
First public release.
- Realistic SVG electrical panel card with DIN rails, cable ducts and engraved row labels.
- Visual editor: rows, modules, models, entities, thresholds.
- Models: 1P/2P/3P/4P breakers, RCBO, 2P/4P RCD, main switch, meter, blank cover.
- Optional voltage, current and temperature sensors per module.
- Automatic max power from voltage × current rating; yellow/red thresholds.
- Confirmation dialog before switching (global / per breaker / only when turning off).
- English and Romanian.
- Dark and light themes.
