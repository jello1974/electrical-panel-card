# Electrical Panel Card

🇬🇧 English · [🇷🇴 Română](README.ro.md)

[![hacs_badge](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://github.com/hacs/integration)
[![Validate](https://github.com/jello1974/electrical-panel-card/actions/workflows/validate.yaml/badge.svg)](https://github.com/jello1974/electrical-panel-card/actions/workflows/validate.yaml)

A realistic **electrical panel** card for Home Assistant. Your breakers, RCDs, main switch and meter are drawn in SVG on DIN rails, with moving handles, LCD readouts and a **full visual editor** — no YAML required.

![Preview](docs/preview.svg)

<details><summary>Light theme</summary>

![Preview light](docs/preview-light.svg)

</details>

## Features

- 🧰 **Visual editor**: add rows, add/move/duplicate/delete modules, pick entities — all from the UI.
- 🔌 **Module models**: 1P / 2P / 3P / 4P circuit breakers, RCBO, 2P / 4P RCD, main switch, meter display, blank cover.
- 🕹️ **Live handles**: the lever moves and the LED changes colour with the switch state (on / off / unavailable).
- 📟 **LCD per module**: power (W / kW) or current (A), plus a usage bar that turns yellow / red.
- ⚡ **Optional sensors** per module: voltage, current, temperature and leakage current — shown only when set.
- 🚨 **Fault indication**: with a fault sensor the breaker turns **OrangeRed** with a warning badge, the LCD shows a readable error message (known codes are translated; add your own), with optional blinking.
- 📈 **History in one tap**: tap a reading on the LCD (power, voltage, current, temperature, leakage, energy, or the fault message) to open that sensor's details with its history graph – or the History page.
- 🔔 **Notifications**: the editor generates a Home Assistant automation that notifies phones (iOS / Android), Alexa Media Player, HASS.Agent, any `notify.*` service and speakers (Google Nest, Sonos…) when a breaker reports a fault or switches off.
- 🔎 **Auto-fill from a device**: pick a Home Assistant device in the editor and the switch, power, voltage, current, temperature, leakage and fault entities are filled in for you.
- 🧮 **Automatic limits**: max power is computed from *voltage × current rating* (×√3 for 3-phase) — or set your own thresholds.
- 🛡️ **Safety**: optional confirmation dialog before switching (globally or per breaker), read-only mode, long-press for details.
- 🌍 **English (default), Romanian and French.** Force one with `language:` or use `language: auto` to follow your Home Assistant language.
- 🎨 Dark and light panel themes; responsive SVG that scales with the card.
- 📦 No dependencies (no button-card, no card-mod).

## Installation

### HACS (recommended)

[![Open in My Home Assistant](docs/hacs-button.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jello1974&repository=electrical-panel-card&category=plugin)

1. Open HACS in Home Assistant, search for **Electrical Panel Card**, and click **Download** (or click the **Open in My Home Assistant** button above).
2. Reload your browser (hard refresh).

<details><summary>Fallback: Manual installation via Custom Repository</summary>

If the card does not appear in HACS search yet:

1. Open **HACS → ⋮ → Custom repositories**.
2. Add `https://github.com/jello1974/electrical-panel-card` with category **Dashboard** (also called *Lovelace*).
3. Search for **Electrical Panel Card**, click **Download**, then reload your browser (hard refresh).

</details>

> HACS adds the dashboard resource automatically. If you use YAML mode for resources, add:
> ```yaml
> resources:
>   - url: /hacsfiles/electrical-panel-card/electrical-panel-card.js
>     type: module
> ```

### Manual

1. Download `electrical-panel-card.js` from the [latest release](https://github.com/jello1974/electrical-panel-card/releases/latest) and copy it to `/config/www/`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/electrical-panel-card.js`, type **JavaScript module**.
3. Hard-refresh the browser. To bypass the cache after an update use `/local/electrical-panel-card.js?v=2`, `?v=3`, …

## Usage

**Edit dashboard → Add card → “Electrical Panel Card”** and use the visual editor:

1. In **General settings** choose title, theme, language, LCD mode and options.
2. Add a **row**, give it a label, then **+ Add module** and pick a model.
3. Click a module in the strip to edit it: name, current rating, voltage, curve, switch entity, consumption sensor, optional voltage / current / temperature sensors, thresholds.
   Tip: you do not have to search for the device – **pick any entity of it** (for example the switch) and the card finds that entity's device and fills the fields that are still empty (switch, power, voltage, current, temperature, leakage current, fault, and the name). You can also choose a **Device** directly. The button **Fill missing entities from this device** completes an existing module (it detects the device from the entities already set), and **Fill again (overwrite)** replaces the already-set ones. The result lists what was filled and what was not found.

4. **Rearrange**: drag a module onto another position to reorder it, or onto another row to move it (a blue marker shows where it will land; drop on an empty area of a row to put it at the end). On touch screens use the ◀ ▶ buttons and **↑ row / ↓ row**. Add a **Blank cover** module to leave a gap on the rail.

Everything is also available in YAML — see [`examples/example.yaml`](examples/example.yaml).

```yaml
type: custom:electrical-panel-card
language: en              # en | ro | fr | auto (auto = Home Assistant language)
theme: dark               # dark | light
columns: 5                # modules per rail (empty = auto)
confirm: false            # ask before switching any breaker
rows:
  - label: Main · Kitchen
    modules:
      - model: rcd2
        name: Main RCD
        entity: switch.main_rcd
        power: sensor.house_power
        amps: 40
        sensitivity: 30
        voltage: 230
        confirm_off: true
      - model: mcb1
        name: Kitchen sockets
        entity: switch.kitchen_sockets
        power: sensor.kitchen_sockets_power
        curve: C
        amps: 16
        voltage: 230
        voltage_sensor: sensor.kitchen_voltage   # optional
        current_sensor: sensor.kitchen_current   # optional
        temp_sensor: sensor.kitchen_breaker_temp # optional
        leak_sensor: sensor.kitchen_leakage      # optional (mA)
        fault_sensor: sensor.kitchen_fault       # optional (e.g. a fault code/DP)
```

## Options

### Card

| Option | Default | Description |
|---|---|---|
| `rows` | – | **Required.** List of rows (see below). |
| `title` | translated | Title on the top plate. |
| `language` | `en` | `en`, `ro`, `fr`, or `auto` (follow the Home Assistant language). |
| `theme` | `dark` | `dark` or `light`. |
| `columns` | auto | Modules per rail. Auto = longest row. |
| `max` | `6000` | Default max power (W) for modules without a current rating. |
| `display` | `power` | LCD mode: `power` (W/kW) or `current` (A). |
| `show_title` | `true` | Show the title plate. |
| `show_ducts` | `true` | Draw cable ducts between rails. |
| `sensor_tap` | `more-info` | What a tap on an LCD reading does: `more-info` (details dialog with the history graph), `history` (opens the History page for that sensor) or `none`. |
| `show_lcd` | `true` | Show the LCD window on each module. |
| `show_ratings` | `true` | Show the rating text (e.g. `C16`). |
| `fill_blanks` | `true` | Fill incomplete rails with blank covers. |
| `readonly` | `false` | Tap opens details instead of switching. |
| `confirm` | `false` | Ask for confirmation before switching (all breakers). |
| `fault_blink` | `false` | Blink breakers while their fault is active. |
| `fault_text` | `true` | Show the fault message on the LCD while a fault is active. |

### Row

| Option | Description |
|---|---|
| `label` | Engraved caption above the rail. |
| `modules` | List of modules. |

### Module

| Option | Description |
|---|---|
| `model` | `mcb1`, `mcb2`, `mcb3`, `mcb4`, `rcbo`, `rcd2`, `rcd4`, `main`, `meter`, `blank`. |
| `device` | Device chosen in the editor. Only used to auto-fill the entities – the card itself does not read it. |
| `name` | Text on the label plate (`\n` for a new line). |
| `entity` | Entity to switch (`switch`, `light`, `input_boolean`, `fan`). |
| `power` | Consumption sensor (W or kW). For `meter`: total power. |
| `energy` | *(meter)* Energy sensor shown under the power. |
| `voltage_sensor` / `current_sensor` / `temp_sensor` | Optional sensors, shown in the LCD only when set. |
| `curve` | Trip curve `B`, `C` or `D`. |
| `amps` | Current rating (A). Drives rating text and max power. |
| `voltage` | Nominal voltage (V). Default 230 (400 for 3P/4P). |
| `sensitivity` | *(RCD/RCBO)* Residual current (mA). |
| `poles` / `slots` | Override the number of poles / slots occupied. |
| `rating` | Override the rating text. |
| `max`, `yellow`, `red` | Override max power and warning thresholds (W). |
| `temp_yellow`, `temp_red` | Temperature thresholds (°C). Default 60 / 80. |
| `leak_sensor` | Optional leakage-current sensor (A, mA or µA). Shown in mA on the LCD. |
| `leak_yellow`, `leak_red` | Leakage thresholds (mA). Default: 50 % / 80 % of `sensitivity` for RCD/RCBO, otherwise 15 / 30. |
| `fault_sensor` | Optional fault sensor. While a fault is active the breaker turns OrangeRed, shows a warning badge and the LCD shows the message. |
| `fault_state` | Exact state that means “fault” (otherwise see *How faults are detected*). |
| `fault_ok` | Comma-separated states that mean “no fault” (e.g. `idle, normal`). |
| `fault_attribute` | Read the fault code(s) from this attribute instead of the state. |
| `fault_map` | Your own messages: `{ '4': Overload, short_circuit_alarm: Short circuit }`. |
| `fault_blink` | `true` / `false` – override the card-level blinking. |
| `notify` | `false` – no notifications for this module. |
| `display` | Override the LCD mode for this module. |
| `sensor_tap` | Override what a tap on a reading does for this module (`more-info`, `history`, `none`). |
| `handle_color` | Lever colour (hex). |
| `tap_action` | `toggle` (default), `more-info` or `none`. |
| `confirm` | `true` / `false` – override the card-level confirmation. |
| `confirm_off` | `true` – ask only when turning **off**. |

### Models

| Model | Description | Slots |
|---|---|---|
| `mcb1` / `mcb2` / `mcb3` / `mcb4` | Circuit breaker 1P / 2P / 3P / 4P | 1 / 2 / 3 / 4 |
| `rcbo` | RCBO (1P+N) with TEST button | 2 |
| `rcd2` / `rcd4` | Residual-current device 2P / 4P | 2 / 4 |
| `main` | Main switch (orange handle) | 2 |
| `meter` | Large LCD with total power and optional energy | 2 |
| `blank` | Blank cover | 1 |

## How limits and colours work

- **Max power** = `voltage × amps` (×√3 for 3P/4P). Without `amps` the card-level `max` is used. Override with `max`.
- **Usage bar / colour**: green below 60 %, yellow from 60 %, red from 80 % of max — or your own `yellow` / `red`.
- **Voltage** turns yellow at ±10 % and red at ±15 % from nominal.
- **Current** turns yellow at 80 % and red at 100 % of `amps`.
- **Temperature** turns yellow at 60 °C and red at 80 °C by default (°F and K sensors are converted).
- **Leakage current** turns yellow at 50 % and red at 80 % of the RCD/RCBO `sensitivity` (15 / 30 mA without one). Temperature and leakage share the second LCD line.

### How faults are detected

- `binary_sensor`, `input_boolean`, `switch`: a fault when the state is `on`, `true`, `fault`, `problem`, `tripped`, `alarm` or `triggered`.
- `sensor`, `text`, `select`: **any value that is not “ok”** is a fault. “Ok” values: empty, `none`, `normal`, `ok`, `off`, `false`, `no`, `clear`, `0`.
- Override with `fault_state` (exact match) or `fault_ok` (your list of “no fault” states). `unavailable` / `unknown` never count as a fault.
- **Message**: your `fault_map` first, then built-in translations of common codes (e.g. `short_circuit_alarm`, `overload_alarm`, `ov_cr`, `leakagecurr_alarm`, `miss_phase_alarm` – EN/RO/FR), then a numeric code as “Error N”, otherwise the code itself, prettified. Several codes (comma-separated or in `fault_attribute`) are joined with “·”. The tooltip shows the raw code.
- Without a power sensor, **1P/2P** modules compute power as *voltage sensor × current sensor*.
- Rows where any module has extra sensors get a taller LCD; content is vertically centred.

## History of a reading

Tap a value on the LCD and the card opens the history of **that** sensor:

- the power line → the consumption sensor (while a fault is shown on the LCD, the fault sensor);
- voltage and current → their sensors (left and right half of the line); temperature and leakage → the same, on the next line;
- the energy line of a meter → the energy sensor.

By default this opens the sensor's details dialog, which starts with the history graph. Set `sensor_tap: history` to go to the History page instead, or `none` to turn it off (card level, or per module). Hovering a reading highlights it. Tapping the lever or the name plate still switches the breaker (long press: details of the switch), and `readonly` does not affect readings.

## Notifications

A card only runs while a dashboard is open, so it cannot reliably notify you. Instead, the editor (**Notifications** section) **generates a Home Assistant automation** that runs on the server and notifies you even when no dashboard is open.

1. Open **Notifications**, choose what to watch – **a fault sensor reports a fault** and, optionally, **a breaker switches off** – and where to send:
   - **Notify services**: any `notify.*` service – phones (`notify.mobile_app_…`, iOS and Android), Alexa Media Player (`notify.alexa_media_…`, spoken as an announcement), HASS.Agent, …
   - **Speakers**: Google Nest, Sonos or any `media_player`, together with a **TTS engine** (uses `tts.speak`).
   - **Persistent notification** in Home Assistant, and **Critical alert** for phones (iOS critical alert, Android alarm channel).
2. Press **Create / update the automation** (needs an administrator). The card writes an automation called *Electrical Panel Card notifications (…)* and reloads the automations. After changing the card, press the button again – the editor tells you when the automation is out of date. **Copy YAML** gives you the automation to paste yourself, **Remove the automation** deletes it.
3. On a module you can switch the notifications off (**Notifications for this module → Off**, `notify: false`).

The message names the breaker and the fault: known codes are translated and your `fault_map` is used; several codes are joined with “·”. Changes coming from `unavailable` / `unknown` (for example after a restart) never notify.

| Option (`notify:` on the card) | Default | Description |
|---|---|---|
| `on_fault` | `true` | Notify when a module's fault sensor reports a fault. |
| `on_trip` | `false` | Notify when a module's switch goes from `on` to `off` (this also happens when you switch it off yourself). |
| `services` | `[]` | Notify services, e.g. `notify.mobile_app_iphone`, `notify.alexa_media_echo`. |
| `speakers` | `[]` | `media_player` entities that speak the message (needs `tts`). |
| `tts` | – | `tts.*` entity used for the speakers. |
| `persistent` | `true` | Also create a persistent notification. |
| `critical` | `false` | iOS critical alert / Android alarm channel on `notify.mobile_app_*`. |
| `title`, `message` | – | Optional templates; variables `name` and `text` are available. |
| `automation_id`, `automation_hash` | – | Written by the editor. |

## Troubleshooting

- **“Visual editor not supported”** – the browser still has an old copy of the file. Hard-refresh, or add `?v=N` to the resource URL. The console should print `ELECTRICAL-PANEL-CARD v1.x`.
- **Card not found / “Custom element doesn't exist”** – the resource is missing; check **Settings → Dashboards → Resources**.
- **Entity picker shows a plain text field** – it falls back to a text input with suggestions; typing the entity id works the same.

## Translations

Translations live in the `I18N` object at the top of [`dist/electrical-panel-card.js`](dist/electrical-panel-card.js). To add a language, copy the `en` block, translate the values (keep the keys), run `node scripts/check-i18n.js`, and open a pull request. The language appears automatically in the editor.

Thanks to [@Nono01360](https://github.com/Nono01360) for the French translation.

## Development

```bash
node scripts/check-i18n.js        # translation key parity
node scripts/generate-preview.js  # regenerate docs/preview*.svg
```

Releases: bump `VERSION` in the JS and `CHANGELOG.md`, commit, then `git tag v1.0.1 && git push --tags` — the *Release* workflow publishes the file for HACS.

## License

MIT — see [LICENSE](LICENSE).
